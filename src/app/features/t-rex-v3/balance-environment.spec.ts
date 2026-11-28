import { describe, expect, it } from 'vitest';
import {
  ACTIONS,
  ACTION_HZ,
  OBSERVATIONS,
  SUBSTEPS,
  BalanceEnvironment,
  decodeActions,
  measureSupport,
  seededRandom,
} from './balance-environment';
import { BALANCED_STANCE } from './muscle-profile';
import { FallDetector, posturalCommands } from './posture-control';
import { GRAVITY, MASS_KG, PassiveRig, STEP } from './passive-physics';

describe('V3 deterministic balance environment', () => {
  it('provides stable, unique action and observation schemas', () => {
    const env = new BalanceEnvironment();
    const state = env.reset(42, 0);
    expect(state.observation).toHaveLength(OBSERVATIONS.length);
    expect(state.observation?.every(Number.isFinite)).toBe(true);
    expect(new Set(OBSERVATIONS).size).toBe(OBSERVATIONS.length);
    expect(new Set(ACTIONS.map(({ id, axis }) => id + ':' + axis)).size).toBe(ACTIONS.length);
    expect(ACTIONS.some(({ id, axis }) => id === 'left-lower-leg' && axis === 'yaw')).toBe(false);
    expect(() => decodeActions([])).toThrow('Invalid action vector');
    expect(() => decodeActions(ACTIONS.map(() => NaN))).toThrow('Invalid action vector');
    expect(() => decodeActions(ACTIONS.map(() => 2))).toThrow('Invalid action vector');
  });

  it('uses the validated 960 Hz physics at the unchanged 30 Hz control rate', () => {
    expect(STEP).toBe(1 / 960);
    expect(new PassiveRig().timestep).toBe(STEP);
    expect(ACTION_HZ).toBe(30);
    expect(SUBSTEPS).toBe(32);
    const env = new BalanceEnvironment(5);
    const reference = new BalanceEnvironment(5, true, { timestep: 1 / 960, iterations: 100 });
    expect(env.reset(42)).toEqual(reference.reset(42));
    const action = ACTIONS.map(() => 0);
    const transition = env.step(action);
    expect(transition.elapsed).toBeCloseTo(1 / ACTION_HZ, 12);
    expect(transition).toEqual(reference.step(action));
    expect(env.snapshot()).toEqual(reference.snapshot());
  });

  it('replays the same seeded episode independently of previous runs', () => {
    const env = new BalanceEnvironment(0.2);
    const random = seededRandom(17);
    const actions = Array.from({ length: 6 }, () => ACTIONS.map(() => 0.1 * (2 * random() - 1)));
    const run = (seed: number) => {
      const trajectory = [env.reset(seed)];
      for (const action of actions) {
        const last = trajectory[trajectory.length - 1];
        if (last.terminated || last.truncated) break;
        trajectory.push(env.step(action));
      }
      return trajectory;
    };
    const first = run(42);
    const second = run(42);
    expect(second).toEqual(first);
    expect(run(43)[0].observation).not.toEqual(first[0].observation);
    expect(first.length).toBeGreaterThan(1);
    if (first.at(-1)?.terminated || first.at(-1)?.truncated) {
      expect(() => env.step(actions[0])).toThrow('Reset a completed episode');
    }
  }, 30000);

  it('does not terminate on a crouch, tilt or transient tail contact', () => {
    const rig = new PassiveRig(0.002, 0, { initialPose: BALANCED_STANCE });
    const sensors = rig.sense();
    const weight = MASS_KG * GRAVITY;
    const falls = new FallDetector();
    const tail = {
      ...sensors,
      gravityDirection: [1, 0, 0] as const,
      leftFootLoadN: 0.5 * weight,
      rightFootLoadN: 0.5 * weight,
      contacts: {
        'tail-8': { touching: true, groundTouching: true, normalLoadN: 2 * weight },
      },
    };
    for (let i = 0; i < 1000; i++) expect(falls.step(tail, STEP)).toBeUndefined();
    const torso = {
      ...tail,
      contacts: {
        pelvis: { touching: true, groundTouching: true, normalLoadN: weight },
      },
    };
    expect(falls.step(torso, STEP)).toBeUndefined();
    falls.reset();
    let reason: string | undefined;
    for (let i = 0; i < Math.ceil(0.21 / STEP); i++) reason = falls.step(torso, STEP);
    expect(reason).toContain('pelvis');
    falls.reset();
    const unsupported = { ...tail, leftFootLoadN: 0, rightFootLoadN: 0 };
    for (let i = 0; i < Math.ceil(0.51 / STEP); i++) reason = falls.step(unsupported, STEP);
    expect(reason).toContain('tail-8');
    falls.reset();
    expect(falls.step(unsupported, STEP)).toBeUndefined();
  });

  it('uses the reference posture and bounded residual torques', () => {
    const rig = new PassiveRig(0.002, 0, { initialPose: BALANCED_STANCE });
    const reference = rig.sense();
    const resting = rig.restingCommands(true);
    expect(Object.values(resting).some((joint) => Math.abs(joint?.pitch ?? 0) > 0)).toBe(true);
    const commands = posturalCommands(reference, resting, reference, {});
    expect(commands['tail-1']?.pitch).toBeCloseTo(resting['tail-1']?.pitch ?? 0);
    const positive = posturalCommands(reference, resting, reference, { 'tail-1': { pitch: 1 } });
    const negative = posturalCommands(reference, resting, reference, { 'tail-1': { pitch: -1 } });
    expect(positive['tail-1']!.pitch!).toBeGreaterThanOrEqual(commands['tail-1']!.pitch!);
    expect(negative['tail-1']!.pitch!).toBeLessThanOrEqual(commands['tail-1']!.pitch!);
  });

  it.each([0, 37, 42])(
    'validates sustained postural support before locomotion (seed %i)',
    (seed) => {
      const env = new BalanceEnvironment(3);
      let state = env.reset(seed);
      const action = ACTIONS.map(() => 0);
      const axialContact = new Set<string>();
      while (state.reason === 'running') {
        state = env.step(action);
        for (const [id, contact] of Object.entries(env.snapshot().sensors.contacts)) {
          if (
            contact.groundTouching &&
            (id.startsWith('tail-') || id.startsWith('neck-') || id === 'head' || id === 'jaw')
          )
            axialContact.add(id);
        }
      }
      expect(state.reason, JSON.stringify({ state, axialContact: [...axialContact] })).toBe(
        'time-limit',
      );
      expect([...axialContact]).toEqual([]);
      expect(state.supportedSeconds).toBeGreaterThanOrEqual(2);
      expect(state.longestStableSeconds).toBeGreaterThanOrEqual(0.5);
    },
    90000,
  );

  it('cannot count upright airborne time as supported standing', () => {
    const rig = new PassiveRig(2, 0, { initialPose: BALANCED_STANCE });
    const state = rig.snapshot();
    const airborne = measureSupport(state, [0, 0, 0], 0, 0);
    expect(airborne.upright).toBe(true);
    expect(airborne.supported).toBe(false);
    expect(airborne.stable).toBe(false);
    const supported = measureSupport(state, [0, 0, 0], MASS_KG * GRAVITY, 0);
    expect(supported.stable).toBe(true);
    const crouched = measureSupport(
      { ...state, pelvisHeight: 1.5 },
      [0, 0, 0],
      MASS_KG * GRAVITY,
      0,
    );
    expect(crouched.supported).toBe(true);
    const moving = measureSupport(state, [1, 0, 0], MASS_KG * GRAVITY, 0);
    expect(moving.stable).toBe(false);
    const propped = measureSupport(
      state,
      [0, 0, 0],
      0.8 * MASS_KG * GRAVITY,
      0.2 * MASS_KG * GRAVITY,
    );
    expect(propped.supported).toBe(false);
  });
});

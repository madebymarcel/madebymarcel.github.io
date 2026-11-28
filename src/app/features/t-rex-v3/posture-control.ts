import { isFoot } from './biomechanics';
import type { Commands, SensorFrame } from './neuromuscular';
import { signedUnit } from './neuromuscular';
import { GRAVITY, MASS_KG } from './physical-constants';
import { AXES } from './rig';
import type { Axis } from './rig';

// A low-level postural controller, not a gait or an external stabilizing force.
// Zero residual means gravity-compensated reference posture. A learner can
// move every unlocked joint using the remaining signed actuator capacity.
export const RESIDUAL_SCALE = 0.25;

export function posturalCommands(
  reference: SensorFrame,
  resting: Commands,
  current: SensorFrame,
  residual: Commands,
): Commands {
  const commands: Record<string, Partial<Record<Axis, number>>> = {};
  const targets = new Map(reference.joints.map((joint) => [joint.id, joint.axes]));
  for (const joint of current.joints) {
    const target = targets.get(joint.id);
    if (!target) throw new Error('Missing postural reference for ' + joint.id);
    const result: Partial<Record<Axis, number>> = {};
    for (const axis of AXES) {
      const sense = joint.axes[axis];
      if (sense.locked) {
        result[axis] = 0;
        continue;
      }
      const error = target[axis].angle - sense.angle;
      const baseline = signedUnit((resting[joint.id]?.[axis] ?? 0) + 2 * error - 0.3 * sense.rate);
      const action = RESIDUAL_SCALE * signedUnit(residual[joint.id]?.[axis] ?? 0);
      result[axis] = baseline + action * (1 - Math.sign(action) * baseline);
    }
    commands[joint.id] = result;
  }
  return commands;
}

const WEIGHT = MASS_KG * GRAVITY;
const CORE_SUPPORT_SECONDS = 0.2;
const LOST_FOOT_SUPPORT_SECONDS = 0.5;

function isCore(id: string): boolean {
  return (
    id === 'pelvis' ||
    id === 'head' ||
    id === 'jaw' ||
    id.startsWith('spine-') ||
    id.startsWith('neck-')
  );
}

// Contact persistence measures a failed locomotion attempt, not whether
// recovery is physically impossible. Short impacts and crouches are allowed.
export class FallDetector {
  private coreSeconds = 0;
  private unsupportedSeconds = 0;

  reset(): void {
    this.coreSeconds = 0;
    this.unsupportedSeconds = 0;
  }

  step(sensors: SensorFrame, dt: number): string | undefined {
    const loaded = Object.entries(sensors.contacts).filter(
      ([id, contact]) => !isFoot(id) && contact.groundTouching && contact.normalLoadN > 0,
    );
    const core = loaded.filter(([id]) => isCore(id));
    const load = (contacts: typeof loaded) =>
      contacts.reduce((sum, [, contact]) => sum + contact.normalLoadN, 0);
    const feet = sensors.leftFootLoadN + sensors.rightFootLoadN;
    this.coreSeconds =
      load(core) >= 0.15 * WEIGHT ? this.coreSeconds + dt : Math.max(0, this.coreSeconds - dt);
    this.unsupportedSeconds =
      feet < 0.1 * WEIGHT && load(loaded) >= 0.5 * WEIGHT
        ? this.unsupportedSeconds + dt
        : Math.max(0, this.unsupportedSeconds - dt);
    if (this.coreSeconds >= CORE_SUPPORT_SECONDS && core.length) {
      return 'Sustained head or torso support: ' + core.map(([id]) => id).join(', ');
    }
    if (this.unsupportedSeconds >= LOST_FOOT_SUPPORT_SECONDS && loaded.length) {
      return 'Body supported without feet: ' + loaded.map(([id]) => id).join(', ');
    }
    return undefined;
  }
}

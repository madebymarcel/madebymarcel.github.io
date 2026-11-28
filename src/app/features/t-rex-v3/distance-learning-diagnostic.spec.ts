import { describe, expect, it } from 'vitest';
import { ACTIONS, BalanceEnvironment, seededRandom } from './balance-environment';
import { PpoAgent } from './ppo';
import { OBSERVATIONS } from './balance-environment';

describe('V3 independent-exploration baseline', () => {
  it('compares neutral residual, untrained mean policy and stochastic rollout outcomes', () => {
    const results = [];
    for (const mode of ['zero', 'mean', 'explore'] as const) {
      for (const seed of [37, 91, 173]) {
        const env = new BalanceEnvironment(5, true);
        const agent = new PpoAgent(OBSERVATIONS.length, ACTIONS.length, seededRandom(seed));
        let state = env.reset(seed);
        const origin = state.forwardPositionM;
        let steps = 0;
        let maxGap = 0;
        let maxExcess = 0;
        let maxPenetration = 0;
        let maxSupport = 0;
        let lastDistance = 0;
        while (state.reason === 'running' && state.observation && steps < 150) {
          const action =
            mode === 'zero'
              ? ACTIONS.map(() => 0)
              : mode === 'mean'
                ? agent.action(state.observation)
                : agent.sample(state.observation).action;
          state = env.step(action);
          const snapshot = env.snapshot();
          maxGap = Math.max(maxGap, snapshot.jointGap);
          maxExcess = Math.max(maxExcess, snapshot.angleExcess);
          maxPenetration = Math.max(maxPenetration, snapshot.penetration);
          maxSupport = Math.max(maxSupport, state.support.footLoadN);
          if (state.reason !== 'invalid' && state.reason !== 'fall') {
            lastDistance = state.forwardPositionM - origin;
          }
          steps++;
        }
        results.push({
          mode,
          seed,
          steps,
          seconds: state.elapsed,
          reason: state.reason,
          lastDistance,
          maxGap,
          maxExcess,
          maxPenetration,
          maxSupport,
          pelvisHeight: env.snapshot().pelvisHeight,
          supportedSeconds: state.supportedSeconds,
        });
      }
    }
    console.info('V3_ROLLOUT_DIAGNOSTIC ' + JSON.stringify(results));
    expect(results).toHaveLength(9);
  }, 420000);
});

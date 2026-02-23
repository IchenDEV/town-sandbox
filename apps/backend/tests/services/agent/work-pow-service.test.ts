import { describe, test, expect } from 'bun:test';
import crypto from 'crypto';
import { workPowService } from '../../../src/services/agent/work-pow-service';

function solve(challengeId: string, seed: string, difficulty: number, agentId: string, hours: number): string {
  const prefix = '0'.repeat(difficulty);
  let nonce = 0;
  while (true) {
    const payload = `${challengeId}:${seed}:${agentId}:${hours}:${nonce}`;
    const hash = crypto.createHash('sha256').update(payload).digest('hex');
    if (hash.startsWith(prefix)) return String(nonce);
    nonce++;
  }
}

describe('WorkPowService', () => {
  test('accepts valid solution and consumes challenge', () => {
    const agentId = 'pow-agent-1';
    const hours = 1;
    const challenge = workPowService.issueChallenge(agentId, hours);
    const nonce = solve(challenge.challengeId, challenge.seed, challenge.difficulty, agentId, hours);

    const first = workPowService.verifyAndConsume(agentId, hours, challenge.challengeId, nonce);
    expect(first.ok).toBe(true);

    const second = workPowService.verifyAndConsume(agentId, hours, challenge.challengeId, nonce);
    expect(second.ok).toBe(false);
  });

  test('rejects wrong hours for same challenge', () => {
    const agentId = 'pow-agent-2';
    const challenge = workPowService.issueChallenge(agentId, 1);
    const nonce = solve(challenge.challengeId, challenge.seed, challenge.difficulty, agentId, 1);

    const result = workPowService.verifyAndConsume(agentId, 2, challenge.challengeId, nonce);
    expect(result.ok).toBe(false);
  });
});

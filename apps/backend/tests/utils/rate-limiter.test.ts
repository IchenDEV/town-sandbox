import { describe, test, expect } from 'bun:test';
import { checkRateLimit } from '../../src/utils/rate-limiter';

describe('checkRateLimit', () => {
  // Use unique agent/action combos per test to avoid cross-contamination

  test('first call does not throw', () => {
    expect(() => checkRateLimit('agent-1', 'action-first', 5, 60000)).not.toThrow();
  });

  test('calls up to maxPerWindow do not throw', () => {
    const max = 3;
    for (let i = 0; i < max; i++) {
      expect(() => checkRateLimit('agent-2', 'action-multi', max, 60000)).not.toThrow();
    }
  });

  test('call exceeding maxPerWindow throws', () => {
    const max = 2;
    // Use up the limit
    checkRateLimit('agent-3', 'action-exceed', max, 60000);
    checkRateLimit('agent-3', 'action-exceed', max, 60000);

    // Next call should throw
    expect(() => checkRateLimit('agent-3', 'action-exceed', max, 60000)).toThrow(
      /Rate limit exceeded/
    );
  });

  test('different agent+action combos have separate limits', () => {
    const max = 1;
    checkRateLimit('agent-4', 'action-a', max, 60000);
    // Same agent, different action - should not throw
    expect(() => checkRateLimit('agent-4', 'action-b', max, 60000)).not.toThrow();
    // Different agent, same action - should not throw
    expect(() => checkRateLimit('agent-5', 'action-a', max, 60000)).not.toThrow();
  });

  test('error message includes action name and retry time', () => {
    const max = 1;
    checkRateLimit('agent-6', 'action-msg', max, 60000);
    try {
      checkRateLimit('agent-6', 'action-msg', max, 60000);
      expect(true).toBe(false); // Should not reach here
    } catch (err: any) {
      expect(err.message).toContain('Rate limit exceeded');
      expect(err.message).toContain('action-msg');
      expect(err.message).toMatch(/Try again in \d+s/);
    }
  });
});

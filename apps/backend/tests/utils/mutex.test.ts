import { describe, test, expect } from 'bun:test';
import { withLock } from '../../src/utils/mutex';

describe('withLock', () => {
  test('executes function and returns result', async () => {
    const result = await withLock('test-key', async () => 42);
    expect(result).toBe(42);
  });

  test('serializes concurrent calls with same key', async () => {
    const order: number[] = [];

    const task1 = withLock('same-key', async () => {
      order.push(1);
      await new Promise((r) => setTimeout(r, 50));
      order.push(2);
      return 'a';
    });

    const task2 = withLock('same-key', async () => {
      order.push(3);
      return 'b';
    });

    const [r1, r2] = await Promise.all([task1, task2]);
    expect(r1).toBe('a');
    expect(r2).toBe('b');
    // task1 must fully complete (1,2) before task2 starts (3)
    expect(order).toEqual([1, 2, 3]);
  });

  test('different keys run in parallel', async () => {
    const order: string[] = [];

    const task1 = withLock('key-a', async () => {
      order.push('a-start');
      await new Promise((r) => setTimeout(r, 50));
      order.push('a-end');
    });

    const task2 = withLock('key-b', async () => {
      order.push('b-start');
      await new Promise((r) => setTimeout(r, 50));
      order.push('b-end');
    });

    await Promise.all([task1, task2]);
    // Both should start before either ends
    expect(order.indexOf('a-start')).toBeLessThan(order.indexOf('a-end'));
    expect(order.indexOf('b-start')).toBeLessThan(order.indexOf('b-end'));
    // b-start should appear before a-end (parallel execution)
    expect(order.indexOf('b-start')).toBeLessThan(order.indexOf('a-end'));
  });

  test('error in fn still releases lock', async () => {
    await expect(
      withLock('err-key', async () => {
        throw new Error('fail');
      })
    ).rejects.toThrow('fail');

    // Subsequent call with same key should succeed
    const result = await withLock('err-key', async () => 'recovered');
    expect(result).toBe('recovered');
  });
});

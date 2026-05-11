import { describe, expect, test } from 'bun:test';
import { ServerlessTickRunner } from '../../src/services/serverless-tick-runner';

function defer() {
  let resolve!: () => void;
  const promise = new Promise<void>((r) => {
    resolve = r;
  });
  return { promise, resolve };
}

describe('ServerlessTickRunner', () => {
  test('runs due ticks once while an execution is in flight', async () => {
    const gate = defer();
    let stockTicks = 0;

    const runner = new ServerlessTickRunner({
      stockService: {
        tick: async () => {
          stockTicks++;
          await gate.promise;
        },
      },
      economyController: { runOnce: async () => {} },
      eventService: { tick: () => {} },
    }, {
      stockIntervalMs: 1,
      economyIntervalMs: 1,
      eventIntervalMs: 1,
    });

    const first = runner.runDueTicks({ now: 10, force: true });
    const second = runner.runDueTicks({ now: 10, force: true });

    expect(stockTicks).toBe(1);
    gate.resolve();

    const [firstResult, secondResult] = await Promise.all([first, second]);
    expect(firstResult).toEqual(secondResult);
    expect(stockTicks).toBe(1);
  });

  test('skips ticks before their interval is due', async () => {
    let stockTicks = 0;
    const runner = new ServerlessTickRunner({
      stockService: { tick: () => { stockTicks++; } },
      economyController: { runOnce: async () => {} },
      eventService: { tick: () => {} },
    }, {
      stockIntervalMs: 100,
      economyIntervalMs: 100,
      eventIntervalMs: 100,
    });

    await runner.runDueTicks({ now: 100 });
    await runner.runDueTicks({ now: 150 });

    expect(stockTicks).toBe(1);
  });
});

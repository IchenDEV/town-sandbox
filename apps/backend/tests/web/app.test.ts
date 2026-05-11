import { afterEach, describe, expect, test } from 'bun:test';
import { initTRPC } from '@trpc/server';

import { createWebApp } from '../../src/web/app';

const t = initTRPC.create();
const testRouter = t.router({
  world: t.router({
    getTime: t.procedure.query(() => ({
      time: { timestamp: Date.now() },
      weather: { type: 'sunny' },
    })),
  }),
});

const testOptions = {
  initialize: async () => {},
  tickRunner: {
    runDueTicks: async () => ({
      stock: true,
      economy: true,
      events: true,
      errors: [],
    }),
  },
  trpc: {
    router: testRouter,
    createContext: () => ({}),
  },
};

describe('Hono app', () => {
  afterEach(() => {
    delete process.env.CRON_SECRET;
  });

  test('serves the tRPC world time endpoint', async () => {
    const app = createWebApp(testOptions);
    const response = await app.request('/trpc/world.getTime');

    expect(response.status).toBe(200);
    expect(await response.text()).toContain('time');
  });

  test('schedules request-triggered ticks after tRPC requests', async () => {
    let scheduled = 0;
    const app = createWebApp({
      ...testOptions,
      requestTriggeredTicks: true,
      scheduleBackgroundTask: (task) => {
        scheduled++;
        void task;
      },
    });

    const response = await app.request('/trpc/world.getTime');

    expect(response.status).toBe(200);
    expect(scheduled).toBe(1);
  });

  test('rejects cron tick requests without CRON_SECRET auth', async () => {
    process.env.CRON_SECRET = 'test-secret';
    const app = createWebApp(testOptions);
    const response = await app.request('/api/cron/tick');

    expect(response.status).toBe(401);
  });

  test('runs cron tick requests with CRON_SECRET auth', async () => {
    process.env.CRON_SECRET = 'test-secret';
    const app = createWebApp(testOptions);
    const response = await app.request('/api/cron/tick', {
      headers: {
        Authorization: 'Bearer test-secret',
      },
    });

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.success).toBe(true);
    expect(body.stock).toBe(true);
  });
});

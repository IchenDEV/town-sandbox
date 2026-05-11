import { logger } from '../utils/logger';

interface TickDependency {
  tick?: () => void | Promise<void>;
  runOnce?: () => void | Promise<void>;
}

interface ServerlessTickRunnerOptions {
  stockIntervalMs?: number;
  economyIntervalMs?: number;
  eventIntervalMs?: number;
  initialLastTickAt?: number;
}

export interface ServerlessTickResult {
  stock: boolean;
  economy: boolean;
  events: boolean;
  errors: string[];
}

export class ServerlessTickRunner {
  private readonly stockIntervalMs: number;
  private readonly economyIntervalMs: number;
  private readonly eventIntervalMs: number;
  private lastStockTickAt = 0;
  private lastEconomyTickAt = 0;
  private lastEventTickAt = 0;
  private running: Promise<ServerlessTickResult> | null = null;

  constructor(
    private readonly deps: {
      stockService: TickDependency;
      economyController: TickDependency;
      eventService: TickDependency;
    },
    options: ServerlessTickRunnerOptions = {},
  ) {
    this.stockIntervalMs = options.stockIntervalMs ?? 30_000;
    this.economyIntervalMs = options.economyIntervalMs ?? 60_000;
    this.eventIntervalMs = options.eventIntervalMs ?? 60 * 60_000;
    this.lastStockTickAt = options.initialLastTickAt ?? 0;
    this.lastEconomyTickAt = options.initialLastTickAt ?? 0;
    this.lastEventTickAt = options.initialLastTickAt ?? 0;
  }

  async runDueTicks(options: { now?: number; force?: boolean } = {}): Promise<ServerlessTickResult> {
    if (this.running) return this.running;

    const now = options.now ?? Date.now();
    const force = options.force ?? false;
    this.running = this.executeDueTicks(now, force).finally(() => {
      this.running = null;
    });

    return this.running;
  }

  private async executeDueTicks(now: number, force: boolean): Promise<ServerlessTickResult> {
    const result: ServerlessTickResult = {
      stock: false,
      economy: false,
      events: false,
      errors: [],
    };

    if (force || now - this.lastStockTickAt >= this.stockIntervalMs) {
      this.lastStockTickAt = now;
      await this.runTask('stock', result, () => this.deps.stockService.tick?.());
    }

    if (force || now - this.lastEconomyTickAt >= this.economyIntervalMs) {
      this.lastEconomyTickAt = now;
      await this.runTask('economy', result, () => this.deps.economyController.runOnce?.());
    }

    if (force || now - this.lastEventTickAt >= this.eventIntervalMs) {
      this.lastEventTickAt = now;
      await this.runTask('events', result, () => this.deps.eventService.tick?.());
    }

    return result;
  }

  private async runTask(
    name: keyof Omit<ServerlessTickResult, 'errors'>,
    result: ServerlessTickResult,
    task: () => void | Promise<void>,
  ): Promise<void> {
    try {
      await task();
      result[name] = true;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      logger.warn(`Serverless ${name} tick failed:`, error);
      result.errors.push(`${name}: ${message}`);
    }
  }
}

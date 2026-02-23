import crypto from 'crypto';

type PowChallenge = {
  id: string;
  agentId: string;
  hours: number;
  seed: string;
  difficulty: number;
  issuedAt: number;
  expiresAt: number;
};

type VerifyResult = {
  ok: boolean;
  hash?: string;
  status?: 400 | 404 | 409;
  error?: string;
};

const MAX_DAILY_HOURS = 24;

class WorkPowService {
  private readonly challenges = new Map<string, PowChallenge>();
  private readonly dailyHours = new Map<string, { hours: number; day: string }>();
  private readonly ttlMs: number;
  private readonly difficulty: number;

  constructor() {
    this.ttlMs = 60_000; // 60s
    this.difficulty = this.parseDifficulty(process.env.WORK_POW_DIFFICULTY);
  }

  private todayKey(): string {
    return new Date().toISOString().slice(0, 10);
  }

  checkDailyLimit(agentId: string, hours: number): void {
    const today = this.todayKey();
    const entry = this.dailyHours.get(agentId);
    const usedHours = (entry && entry.day === today) ? entry.hours : 0;
    if (usedHours + hours > MAX_DAILY_HOURS) {
      throw new Error(`Daily work limit reached (${usedHours}/${MAX_DAILY_HOURS}h used today)`);
    }
  }

  recordWork(agentId: string, hours: number): void {
    const today = this.todayKey();
    const entry = this.dailyHours.get(agentId);
    const usedHours = (entry && entry.day === today) ? entry.hours : 0;
    this.dailyHours.set(agentId, { hours: usedHours + hours, day: today });
  }

  private parseDifficulty(value: string | undefined): number {
    if (!value) return 4;
    const parsed = Number.parseInt(value, 10);
    if (!Number.isFinite(parsed) || parsed < 2 || parsed > 8) return 4;
    return parsed;
  }

  private cleanupExpired(now: number = Date.now()): void {
    for (const [id, challenge] of this.challenges.entries()) {
      if (challenge.expiresAt <= now) {
        this.challenges.delete(id);
      }
    }
  }

  issueChallenge(agentId: string, hours: number) {
    const now = Date.now();
    this.cleanupExpired(now);

    const id = crypto.randomBytes(12).toString('hex');
    const seed = crypto.randomBytes(16).toString('hex');
    const expiresAt = now + this.ttlMs;

    this.challenges.set(id, {
      id,
      agentId,
      hours,
      seed,
      difficulty: this.difficulty,
      issuedAt: now,
      expiresAt
    });

    return {
      challengeId: id,
      seed,
      difficulty: this.difficulty,
      expiresAt,
      algorithm: 'sha256',
      note: 'Solve sha256(`${challengeId}:${seed}:${agentId}:${hours}:${nonce}`) with leading zeros'
    };
  }

  verifyAndConsume(
    agentId: string,
    hours: number,
    challengeId: string,
    nonce: string | number
  ): VerifyResult {
    this.cleanupExpired();

    if (!challengeId || (typeof nonce !== 'string' && typeof nonce !== 'number')) {
      return { ok: false, status: 400, error: 'pow.challengeId and pow.nonce are required' };
    }

    const challenge = this.challenges.get(challengeId);
    if (!challenge) {
      return { ok: false, status: 404, error: 'PoW challenge not found or expired' };
    }
    if (challenge.agentId !== agentId) {
      return { ok: false, status: 409, error: 'PoW challenge does not belong to this agent' };
    }
    if (challenge.hours !== hours) {
      return { ok: false, status: 409, error: 'PoW challenge hours mismatch' };
    }

    const nonceValue = String(nonce).trim();
    if (!nonceValue || nonceValue.length > 64) {
      return { ok: false, status: 400, error: 'Invalid pow.nonce' };
    }

    const payload = `${challenge.id}:${challenge.seed}:${agentId}:${hours}:${nonceValue}`;
    const hash = crypto.createHash('sha256').update(payload).digest('hex');
    const targetPrefix = '0'.repeat(challenge.difficulty);
    if (!hash.startsWith(targetPrefix)) {
      return { ok: false, status: 400, error: 'Invalid PoW solution' };
    }

    // one-time challenge
    this.challenges.delete(challengeId);
    return { ok: true, hash };
  }
}

export const workPowService = new WorkPowService();

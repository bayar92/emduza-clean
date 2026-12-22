const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES_PER_EMAIL = 5;
const MAX_FAILURES_PER_IP = 30;
const MAX_TRACKED_KEYS = 5000;

type Entry = { count: number; resetAt: number };

class FailureCounter {
  private hits = new Map<string, Entry>();

  constructor(private readonly max: number) {}

  retryAfterSeconds(key: string, now = Date.now()): number {
    const entry = this.hits.get(key);
    if (!entry || now >= entry.resetAt) return 0;
    return entry.count >= this.max ? Math.ceil((entry.resetAt - now) / 1000) : 0;
  }

  recordFailure(key: string, now = Date.now()): void {
    const entry = this.hits.get(key);
    if (!entry || now >= entry.resetAt) {
      if (this.hits.size >= MAX_TRACKED_KEYS) this.prune(now);
      this.hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
      return;
    }
    entry.count += 1;
  }

  reset(key: string): void {
    this.hits.delete(key);
  }

  clear(): void {
    this.hits.clear();
  }

  private prune(now: number): void {
    for (const [key, entry] of this.hits) {
      if (now >= entry.resetAt) this.hits.delete(key);
    }
    for (const key of this.hits.keys()) {
      if (this.hits.size < MAX_TRACKED_KEYS) break;
      this.hits.delete(key);
    }
  }
}

const byEmail = new FailureCounter(MAX_FAILURES_PER_EMAIL);
const byIp = new FailureCounter(MAX_FAILURES_PER_IP);

function emailKey(email: string): string {
  return email.trim().toLowerCase().slice(0, 254);
}

export function getClientIP(req: Request): string {
  const first = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return first || req.headers.get('x-real-ip')?.trim() || 'unknown';
}

export type LoginGate =
  | { allowed: true }
  | { allowed: false; retryAfterSeconds: number; by: 'email' | 'ip' };

export function checkLoginAllowed(ip: string, email: string): LoginGate {
  const emailWait = byEmail.retryAfterSeconds(emailKey(email));
  if (emailWait > 0) return { allowed: false, retryAfterSeconds: emailWait, by: 'email' };

  const ipWait = byIp.retryAfterSeconds(ip);
  if (ipWait > 0) return { allowed: false, retryAfterSeconds: ipWait, by: 'ip' };

  return { allowed: true };
}

export function recordLoginFailure(ip: string, email: string): void {
  byEmail.recordFailure(emailKey(email));
  byIp.recordFailure(ip);
}

export function recordLoginSuccess(ip: string, email: string): void {
  byEmail.reset(emailKey(email));
  byIp.reset(ip);
}

export function resetLoginRateLimit(): void {
  byEmail.clear();
  byIp.clear();
}

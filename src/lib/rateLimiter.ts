const STORAGE_KEY = 'roomsync_auth_rate_limit';
const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION_SECONDS = 60; // 1 minute lockout

interface RateLimitData {
  attempts: number;
  lockoutUntil: number | null; // timestamp in ms
}

function getStoredData(): RateLimitData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { attempts: 0, lockoutUntil: null };
    return JSON.parse(raw);
  } catch {
    return { attempts: 0, lockoutUntil: null };
  }
}

function saveData(data: RateLimitData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage errors
  }
}

export const rateLimiter = {
  /**
   * Check if the user is currently locked out.
   * Returns { isLocked: boolean, remainingSeconds: number, attemptsRemaining: number }
   */
  checkStatus(): {
    isLocked: boolean;
    remainingSeconds: number;
    attemptsRemaining: number;
  } {
    const data = getStoredData();
    const now = Date.now();

    if (data.lockoutUntil && data.lockoutUntil > now) {
      const remainingSeconds = Math.ceil((data.lockoutUntil - now) / 1000);
      return {
        isLocked: true,
        remainingSeconds,
        attemptsRemaining: 0,
      };
    }

    // If lockout expired, reset attempts
    if (data.lockoutUntil && data.lockoutUntil <= now) {
      saveData({ attempts: 0, lockoutUntil: null });
      return {
        isLocked: false,
        remainingSeconds: 0,
        attemptsRemaining: MAX_ATTEMPTS,
      };
    }

    const attemptsRemaining = Math.max(0, MAX_ATTEMPTS - data.attempts);
    return {
      isLocked: false,
      remainingSeconds: 0,
      attemptsRemaining,
    };
  },

  /**
   * Record a failed login attempt.
   * Locks out if maximum attempts reached.
   */
  recordFailure(): {
    isLocked: boolean;
    remainingSeconds: number;
    attemptsRemaining: number;
  } {
    const data = getStoredData();
    const newAttempts = (data.attempts || 0) + 1;

    if (newAttempts >= MAX_ATTEMPTS) {
      const lockoutUntil = Date.now() + LOCKOUT_DURATION_SECONDS * 1000;
      saveData({ attempts: newAttempts, lockoutUntil });
      return {
        isLocked: true,
        remainingSeconds: LOCKOUT_DURATION_SECONDS,
        attemptsRemaining: 0,
      };
    }

    saveData({ attempts: newAttempts, lockoutUntil: null });
    return {
      isLocked: false,
      remainingSeconds: 0,
      attemptsRemaining: MAX_ATTEMPTS - newAttempts,
    };
  },

  /**
   * Reset rate-limiting state on successful authentication.
   */
  reset(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  },
};

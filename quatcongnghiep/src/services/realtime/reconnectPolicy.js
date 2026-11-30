/**
 * Compute exponential backoff delay with symmetric jitter for WebSocket reconnection.
 * @param {number} attempt Zero-based reconnect attempt count
 * @param {{ baseMs?: number, maxMs?: number, jitterRatio?: number, randomFn?: () => number }} [options]
 * @returns {number} Delay in milliseconds
 */
export function computeReconnectDelay(attempt = 0, options = {}) {
  const {
    baseMs = 1000,
    maxMs = 30_000,
    jitterRatio = 0.25,
    randomFn = Math.random,
  } = options;

  const safeAttempt = Math.max(0, Number(attempt) || 0);
  const exponential = Math.min(maxMs, baseMs * 2 ** safeAttempt);
  const jitterOffset = (randomFn() * 2 - 1) * jitterRatio * exponential;
  return Math.max(250, Math.round(exponential + jitterOffset));
}

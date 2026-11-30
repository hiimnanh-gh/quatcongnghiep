import { useEffect, useState } from 'react';

const listeners = new Set();
let sharedIntervalId = null;

function notifyAll() {
  const now = Date.now();
  listeners.forEach((cb) => cb(now));
}

/**
 * Subscribe to a shared periodic timestamp tick to avoid per-component intervals.
 * @param {boolean} enabled
 * @param {number} [intervalMs]
 * @returns {number}
 */
export function useSharedTick(enabled = true, intervalMs = 30000) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!enabled) return undefined;

    const listener = (tickTime) => setNow(tickTime);
    listeners.add(listener);

    if (sharedIntervalId === null) {
      sharedIntervalId = window.setInterval(notifyAll, intervalMs);
    }

    return () => {
      listeners.delete(listener);
      if (listeners.size === 0 && sharedIntervalId !== null) {
        window.clearInterval(sharedIntervalId);
        sharedIntervalId = null;
      }
    };
  }, [enabled, intervalMs]);

  return now;
}

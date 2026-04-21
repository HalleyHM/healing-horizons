/**
 * Simple client-side rate limiter to prevent spam actions.
 * Uses a sliding window approach in memory.
 */
const actionTimestamps = {};

/**
 * Check if an action is allowed based on rate limiting.
 * @param {string} actionKey - A unique key identifying the action (e.g., "post:userId")
 * @param {number} maxActions - Maximum number of allowed actions in the window
 * @param {number} windowMs - Time window in milliseconds (default: 60 seconds)
 * @returns {{ allowed: boolean, retryAfterMs: number }}
 */
export const checkRateLimit = (actionKey, maxActions = 5, windowMs = 60000) => {
  const now = Date.now();

  if (!actionTimestamps[actionKey]) {
    actionTimestamps[actionKey] = [];
  }

  // Remove timestamps outside the current window
  actionTimestamps[actionKey] = actionTimestamps[actionKey].filter(
    ts => now - ts < windowMs
  );

  if (actionTimestamps[actionKey].length >= maxActions) {
    const oldestInWindow = actionTimestamps[actionKey][0];
    const retryAfterMs = windowMs - (now - oldestInWindow);
    return { allowed: false, retryAfterMs };
  }

  actionTimestamps[actionKey].push(now);
  return { allowed: true, retryAfterMs: 0 };
};

/**
 * Basic content sanitizer — strips HTML tags and trims excessive whitespace.
 * NOT a substitute for server-side sanitization, but prevents basic XSS in renders.
 */
export const sanitizeInput = (text) => {
  if (!text) return '';
  return text
    .replace(/<[^>]*>/g, '')     // Strip HTML tags
    .replace(/\s{3,}/g, '  ')   // Collapse excessive whitespace
    .trim()
    .slice(0, 5000);            // Hard character limit
};

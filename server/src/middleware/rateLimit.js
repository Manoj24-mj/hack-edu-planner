/**
 * In-memory sliding-window rate limiter middleware.
 * Protects auth, AI generation, contact, and API endpoints from abuse.
 */
export function createRateLimiter({ windowMs = 15 * 60 * 1000, max = 100, message = 'Too many requests, please try again later.' } = {}) {
  const hits = new Map();

  // Periodic cleanup to prevent unbounded memory growth
  const timer = setInterval(() => {
    const cutoff = Date.now() - windowMs;
    for (const [key, timestamps] of hits.entries()) {
      const active = timestamps.filter((t) => t > cutoff);
      if (active.length === 0) hits.delete(key);
      else hits.set(key, active);
    }
  }, Math.min(windowMs, 5 * 60 * 1000));
  if (timer.unref) timer.unref();

  return (req, res, next) => {
    const key = req.user?.id || req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    const cutoff = now - windowMs;

    const recent = (hits.get(key) || []).filter((t) => t > cutoff);
    recent.push(now);
    hits.set(key, recent);

    const remaining = Math.max(0, max - recent.length);
    res.setHeader('X-RateLimit-Limit', String(max));
    res.setHeader('X-RateLimit-Remaining', String(remaining));

    if (recent.length > max) {
      const retryAfter = Math.ceil((recent[0] + windowMs - now) / 1000);
      res.setHeader('Retry-After', String(Math.max(1, retryAfter)));
      return res.status(429).json({
        success: false,
        message
      });
    }

    next();
  };
}

export const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Too many authentication attempts. Please wait a few minutes before retrying.'
});

export const aiLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 45,
  message: 'AI request rate limit reached. Please pause briefly before sending more requests.'
});

export const contactLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Too many contact submissions from your IP. Please try again later.'
});

export const apiLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: 'Rate limit exceeded. Please slow down requests.'
});

export const discoveryLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: 'External discovery request quota reached. Please pause briefly.'
});

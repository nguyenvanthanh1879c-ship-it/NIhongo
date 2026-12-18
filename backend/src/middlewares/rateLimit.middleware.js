/**
 * Rate limiter trong bộ nhớ không phụ thuộc thư viện ngoài
 */
export const createRateLimiter = ({
  windowMs = 60 * 1000,
  max = 30,
  keyFn = (req) => req.ip || req.socket?.remoteAddress || 'unknown',
  message = 'Quá nhiều yêu cầu, vui lòng thử lại sau.',
  cleanupIntervalMs = Math.max(windowMs, 60 * 1000),
  maxEntries = 5000
} = {}) => {
  const hits = new Map();

  const prune = (now = Date.now()) => {
    for (const [k, entry] of hits.entries()) {
      if (now >= entry.resetAt) {
        hits.delete(k);
      }
    }
  };

  const cleanupTimer = setInterval(() => prune(), cleanupIntervalMs);
  if (typeof cleanupTimer.unref === 'function') {
    cleanupTimer.unref();
  }

  const middleware = (req, res, next) => {
    const now = Date.now();
    if (hits.size > maxEntries) {
      prune(now);
    }

    const key = String(keyFn(req));
    const entry = hits.get(key);

    if (!entry || now >= entry.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (entry.count >= max) {
      const retryAfter = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfter));
      return res.status(429).json({
        success: false,
        message
      });
    }

    entry.count += 1;
    return next();
  };

  middleware._clear = () => hits.clear();
  middleware._prune = prune;
  middleware._size = () => hits.size;
  middleware._stop = () => clearInterval(cleanupTimer);
  return middleware;
};

export const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: 'Quá nhiều lần thử đăng nhập/đăng ký. Vui lòng đợi 15 phút.'
});

export const xpRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 30,
  keyFn: (req) => `xp:${req.user?.id || req.ip || 'unknown'}`,
  message: 'Thao tác cộng XP quá nhanh. Vui lòng thử lại sau ít phút.'
});

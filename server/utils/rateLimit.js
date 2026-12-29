function createRateLimiter(options) {
  const buckets = /* @__PURE__ */ new Map();
  const prefix = options.keyPrefix || "rl";
  const cleanupMs = Math.max(options.windowMs, 6e4);
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [k, b] of buckets.entries()) {
      if (now >= b.resetAt) buckets.delete(k);
    }
  }, cleanupMs);
  if (typeof timer.unref === "function") timer.unref();
  return (req, res, next) => {
    const ip = String(req.ip || req.socket?.remoteAddress || "unknown");
    const key = `${prefix}:${ip}`;
    const now = Date.now();
    const existing = buckets.get(key);
    if (!existing || now >= existing.resetAt) {
      buckets.set(key, { count: 1, resetAt: now + options.windowMs });
      next();
      return;
    }
    existing.count += 1;
    if (existing.count > options.max) {
      const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1e3));
      res.setHeader("Retry-After", String(retryAfterSec));
      res.status(429).json({
        success: false,
        message: options.message || "Too many requests. Please wait a moment and try again."
      });
      return;
    }
    next();
  };
}
export {
  createRateLimiter
};

const REDACTED_KEYS = /(password|passcode|secret|token|authkey|authorization|cookie|hash|otp|api_?key|salt)/i;
function redact(value, depth = 0) {
  if (depth > 4) return "[depth-limit]";
  if (value === null || value === void 0) return value;
  if (typeof value === "string") return value.length > 400 ? `${value.slice(0, 400)}…` : value;
  if (typeof value !== "object") return value;
  if (Array.isArray(value)) return value.slice(0, 20).map((item) => redact(item, depth + 1));
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    out[k] = REDACTED_KEYS.test(k) ? "[REDACTED]" : redact(v, depth + 1);
  }
  return out;
}
function logEvent(level, event, meta) {
  const entry = {
    ts: (/* @__PURE__ */ new Date()).toISOString(),
    level,
    event,
    ...meta ? { meta: redact(meta) } : {}
  };
  const line = JSON.stringify(entry);
  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.log(line);
  }
}
export {
  logEvent
};

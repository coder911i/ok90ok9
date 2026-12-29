import crypto from "node:crypto";
import { isRealEnvValue, parseJwtTtlSeconds } from "./env.js";
function getJwtSigningSecret(store) {
  const envSecret = process.env.JWT_SECRET?.trim();
  if (isRealEnvValue(envSecret) && envSecret.length >= 32) {
    return envSecret;
  }
  const existing = store.getKv("server_jwt_secret", null);
  if (existing?.secret && existing.secret.length >= 32) {
    return existing.secret;
  }
  const generated = crypto.randomBytes(48).toString("base64url");
  store.setKv("server_jwt_secret", { secret: generated });
  return generated;
}
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}
function verifyPassword(password, storedHash) {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, hashHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hashHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}
function signToken(payload, secret, ttlSeconds = parseJwtTtlSeconds(process.env.JWT_EXPIRES_IN)) {
  const fullPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1e3) + ttlSeconds
  };
  const headerB64 = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const bodyB64 = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const signature = crypto.createHmac("sha256", secret).update(`${headerB64}.${bodyB64}`).digest("base64url");
  return `${headerB64}.${bodyB64}.${signature}`;
}
function verifyToken(token, secret) {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [headerB64, bodyB64, sigB64] = parts;
  const expectedSig = crypto.createHmac("sha256", secret).update(`${headerB64}.${bodyB64}`).digest();
  const actualSig = Buffer.from(sigB64, "base64url");
  if (expectedSig.length !== actualSig.length || !crypto.timingSafeEqual(expectedSig, actualSig)) {
    return null;
  }
  try {
    const decoded = JSON.parse(Buffer.from(bodyB64, "base64url").toString("utf8"));
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1e3)) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}
function extractBearerToken(req) {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith("Bearer ")) {
    return auth.slice(7).trim();
  }
  const cookieHeader = req.headers.cookie;
  if (cookieHeader) {
    const match = cookieHeader.split(";").map((p) => p.trim()).find((p) => p.startsWith("als_token="));
    if (match) return decodeURIComponent(match.slice("als_token=".length));
  }
  return null;
}
function requireAuth(store) {
  return (req, res, next) => {
    const token = extractBearerToken(req);
    if (!token) {
      res.status(401).json({ success: false, message: "Authentication required." });
      return;
    }
    const decoded = verifyToken(token, getJwtSigningSecret(store));
    if (!decoded) {
      res.status(401).json({ success: false, message: "Session expired or invalid. Please sign in again." });
      return;
    }
    req.auth = decoded;
    next();
  };
}
function requireStaff(store) {
  const authCheck = requireAuth(store);
  return (req, res, next) => {
    authCheck(req, res, () => {
      if (!req.auth || req.auth.role !== "ADMIN" && req.auth.role !== "SUPPORT") {
        res.status(403).json({ success: false, message: "Admin or Staff access required." });
        return;
      }
      next();
    });
  };
}
function requireAdminOwner(store) {
  const authCheck = requireAuth(store);
  return (req, res, next) => {
    authCheck(req, res, () => {
      if (!req.auth || req.auth.role !== "ADMIN") {
        res.status(403).json({ success: false, message: "Business Owner role required for this operation." });
        return;
      }
      next();
    });
  };
}
export {
  extractBearerToken,
  getJwtSigningSecret,
  hashPassword,
  requireAdminOwner,
  requireAuth,
  requireStaff,
  signToken,
  verifyPassword,
  verifyToken
};

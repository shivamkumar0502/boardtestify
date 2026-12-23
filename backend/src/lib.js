import { createHash, randomBytes } from "node:crypto";
import jwt from "jsonwebtoken";
import { env } from "./config.js";
import { User } from "./models.js";
export class HttpError extends Error {
  status;
  details;
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}
export function assert(value, status, message) {
  if (!value) throw new HttpError(status, message);
}
export const hash = (s) => createHash("sha256").update(s).digest("hex");
export const randomToken = () => randomBytes(32).toString("hex");
export function accessToken(user) {
  return jwt.sign(
    { sub: String(user._id), v: user.authVersion },
    env.JWT_SECRET,
    {
      expiresIn: "15m",
      issuer: "boardtestify",
      audience: "boardtestify-client",
    },
  );
}
// Guests may only browse and take tests. Everything else, results included,
// is denied by default so new endpoints stay private.
const oid = "[a-f0-9]{24}";
const guestRoutes = [
  ["GET", /^\/api\/auth\/me$/],
  ["PATCH", /^\/api\/auth\/me$/],
  ["GET", /^\/api\/billing$/],
  ["GET", new RegExp(`^/api/test-series(/board-guide|/${oid}/tests)?$`)],
  ["POST", new RegExp(`^/api/tests/${oid}/start$`)],
  ["GET", new RegExp(`^/api/attempts/${oid}(/image)?$`)],
  ["PUT", new RegExp(`^/api/attempts/${oid}/answer$`)],
  ["POST", new RegExp(`^/api/attempts/${oid}/(submit|sheets)$`)],
  ["GET", new RegExp(`^/api/attachments/${oid}$`)],
];
export function guestAllowed(method, url) {
  const path = url.split("?")[0];
  return guestRoutes.some(([m, r]) => m === method && r.test(path));
}
// An exam can outlast the access token, so a signed guest token may still
// identify which guest is logging in. It grants no other access.
export function guestIdFrom(req) {
  try {
    return jwt.verify(
      req.headers.authorization?.replace(/^Bearer /, "") || "",
      env.JWT_SECRET,
      {
        algorithms: ["HS256"],
        issuer: "boardtestify",
        audience: "boardtestify-client",
        ignoreExpiration: true,
        maxAge: "7d",
      },
    ).sub;
  } catch {
    return null;
  }
}
export async function auth(req, _, next) {
  try {
    if (req.user) return next();
    const t = req.headers.authorization?.replace(/^Bearer /, "");
    assert(t, 401, "Please sign in");
    let payload;
    try {
      payload = jwt.verify(t, env.JWT_SECRET, {
        algorithms: ["HS256"],
        issuer: "boardtestify",
        audience: "boardtestify-client",
      });
    } catch {
      throw new HttpError(401, "Session expired");
    }
    const user = await User.findById(payload.sub);
    assert(
      user?.active && user.authVersion === payload.v,
      401,
      "Session expired",
    );
    assert(
      !user.guest || guestAllowed(req.method, req.originalUrl),
      403,
      "Log in or create a free account to continue",
    );
    req.user = user;
    next();
  } catch (e) {
    next(e);
  }
}
export const allow =
  (...roles) =>
  (req, _, next) => {
    try {
      assert(roles.includes(req.user.role), 403, "Insufficient permission");
      next();
    } catch (e) {
      next(e);
    }
  };
export const publicUser = (u) => ({
  id: String(u._id),
  name: u.name,
  email: u.email,
  role: u.role,
  classLevel: u.classLevel,
  stream: u.stream,
  phone: u.phone,
  phoneVerified: !!u.phoneVerifiedAt,
  language: u.language || "en",
  ...(u.guest ? { guest: true } : {}),
});

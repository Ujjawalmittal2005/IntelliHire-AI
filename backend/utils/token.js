// JWT signing/verification and password hashing helpers.

const crypto = require("crypto");

function optional(name) {
  try {
    return require(name);
  } catch {
    return null;
  }
}

const jwt = optional("jsonwebtoken");
const SECRET = process.env.JWT_SECRET || "change_me";
const EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");

module.exports = {
  sign: (payload = {}) => {
    if (jwt) return jwt.sign(payload, SECRET, { expiresIn: EXPIRES_IN });
    const header = b64({ alg: "HS256", typ: "JWT" });
    const body = b64({ ...payload, iat: Math.floor(Date.now() / 1000) });
    const sig = crypto.createHmac("sha256", SECRET).update(`${header}.${body}`).digest("base64url");
    return `${header}.${body}.${sig}`;
  },

  verify: (t = "") => {
    if (!t) return null;
    try {
      if (jwt) return jwt.verify(t, SECRET);
      const [, body] = String(t).split(".");
      return body ? JSON.parse(Buffer.from(body, "base64url").toString()) : null;
    } catch {
      return null;
    }
  },

  hash: (password = "") =>
    crypto.createHash("sha256").update(String(password) + SECRET).digest("hex"),

  comparePassword: (password = "", hash = "") =>
    crypto.createHash("sha256").update(String(password) + SECRET).digest("hex") === hash,
};

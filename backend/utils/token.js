const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const crypto = require("node:crypto");

const secret = process.env.JWT_SECRET;
if (!secret || secret === "change_me") throw new Error("Set a private JWT_SECRET before starting the API");

exports.sign = claims => jwt.sign(claims, secret, {
  algorithm: "HS256", expiresIn: process.env.JWT_EXPIRES_IN || "7d", issuer: "IntelliHire-AI"
});

exports.verify = raw => {
  try {
    const claims = jwt.verify(raw, secret, { algorithms: ["HS256"], issuer: "IntelliHire-AI" });
    return claims.sub && claims.role && claims.exp ? claims : null;
  } catch {
    return null;
  }
};

exports.validPassword = value => typeof value === "string" && value.length >= 8 && !bcrypt.truncates(value);
exports.hash = async password => {
  if (!exports.validPassword(password)) throw new Error("Use at least 8 characters and at most 72 UTF-8 bytes");
  return bcrypt.hash(password, 12);
};

exports.checkPassword = async (account, password) => {
  if (!account?.passwordHash || typeof password !== "string" || !password || bcrypt.truncates(password)) return false;
  if (account.passwordHash.startsWith("$2")) return bcrypt.compare(password, account.passwordHash);
  // Upgrade older accounts only after a successful login with the original secret.
  if (!/^[0-9a-f]{64}$/.test(account.passwordHash) || !exports.validPassword(password)) return false;
  const previous = crypto.createHash("sha256").update(password + secret).digest();
  if (!crypto.timingSafeEqual(previous, Buffer.from(account.passwordHash, "hex"))) return false;
  account.passwordHash = await exports.hash(password);
  await account.save();
  return true;
};

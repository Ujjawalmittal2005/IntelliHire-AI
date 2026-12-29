// Verifies the bearer token on protected routes and attaches req.user.

const token = require("../utils/token");

module.exports = function authenticate(req, res, next) {
  const header = req.headers.authorization || "";
  const raw = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!raw) {
    return res.status(401).json({ success: false, message: "No authentication token provided" });
  }

  const claims = token.verify(raw);
  if (!claims) {
    return res.status(401).json({ success: false, message: "Invalid or expired token" });
  }

  req.user = claims;
  next();
};

module.exports.requireRole = function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ success: false, message: "Insufficient permissions" });
    }
    next();
  };
};

module.exports.optional = function optionalAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const raw = header.startsWith("Bearer ") ? header.slice(7) : null;
  req.user = raw ? token.verify(raw) : null;
  next();
};

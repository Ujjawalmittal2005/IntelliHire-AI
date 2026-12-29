const User = require("../models/User");
const token = require("../utils/token");

const session = user => token.sign({ sub: String(user._id), email: user.email, role: user.role });

exports.register = async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || typeof email !== "string" || !email.trim() || !token.validPassword(password)) {
    return res.status(400).json({ success: false, message: "Name, email and password (8 characters minimum, 72 bytes maximum) required" });
  }
  try {
    const user = await User.create({ name, email: email.trim().toLowerCase(), passwordHash: await token.hash(password) });
    return res.json({ success: true, data: { user: { id: user.id, name, email: user.email }, token: session(user) } });
  } catch (error) {
    return res.status(error.code === 11000 ? 409 : 503).json({ success: false, message: "Unable to create account" });
  }
};

const login = adminOnly => async (req, res) => {
  const { email, password } = req.body || {};
  try {
    const user = typeof email === "string" && await User.findOne({ email: email.trim().toLowerCase() });
    if (!user || (adminOnly && user.role !== "admin") || !(await token.checkPassword(user, password))) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }
    user.lastLogin = new Date();
    await user.save();
    const profile = { id: user.id, name: user.name, email: user.email, role: user.role };
    return res.json({ success: true, data: { [adminOnly ? "admin" : "user"]: profile, token: session(user) } });
  } catch {
    return res.status(503).json({ success: false, message: "Login unavailable" });
  }
};

exports.login = login(false);
exports.adminLogin = login(true);
exports.me = (req, res) => res.json({ success: true, data: { user: {
  id: req.user.sub, email: req.user.email, role: req.user.role,
} } });

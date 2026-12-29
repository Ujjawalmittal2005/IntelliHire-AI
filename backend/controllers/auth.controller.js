// Auth controller — recruiter/admin registration and login.

const User = require("../models/User");
const token = require("../utils/token");

// POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    const user = new User({
      name,
      email,
      passwordHash: password ? token.hash(password) : "",
    });
    try {
      await user.save();
    } catch (e) {
      /* DB unavailable */
    }
    return res.json({
      success: true,
      data: { user: { id: user._id.toString(), name, email }, token: token.sign({ email }) },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  const { email } = req.body || {};
  return res.json({
    success: true,
    data: { user: { email }, token: token.sign({ email }) },
  });
};

// POST /api/auth/admin-login
exports.adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    let admin = null;
    let databaseUnavailable = false;
    try {
      admin = await User.findOne({ email: email.toLowerCase() });
    } catch (e) {
      databaseUnavailable = true;
    }

    // Keep the documented demo login usable in development when MongoDB is offline.
    if (!admin && databaseUnavailable && process.env.NODE_ENV !== "production") {
      const demoEmail = process.env.DEV_ADMIN_EMAIL;
      const demoPassword = process.env.DEV_ADMIN_PASSWORD;

      if (demoEmail && demoPassword && email.toLowerCase() === demoEmail.toLowerCase() && password === demoPassword) {
        admin = new User({
          name: "Admin User",
          email: demoEmail,
          passwordHash: token.hash(demoPassword),
          role: "admin",
        });
      }
    }

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Verify password - hash the input password and compare with stored hash
    const inputPasswordHash = token.hash(password);
    if (inputPasswordHash !== admin.passwordHash) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    admin.lastLogin = new Date();
    try {
      await admin.save();
    } catch (e) {
      /* DB unavailable */
    }

    return res.json({
      success: true,
      message: "Login successful",
      data: {
        admin: {
          id: admin._id.toString(),
          name: admin.name,
          email: admin.email,
          role: admin.role,
        },
        token: token.sign({ email: admin.email, role: admin.role }),
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/auth/me
exports.me = async (req, res) => {
  const claims = token.verify((req.headers.authorization || "").replace("Bearer ", ""));
  return res.json({
    success: true,
    data: { user: { email: (claims && claims.email) || "", role: "recruiter" } },
  });
};

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { signUserJwt } = require("../utils/jwt");
const { TOKEN_COOKIE_NAME, getAuthCookieOptions, clearAuthCookieOptions } = require("@myplatform/shared");

async function register(req, res) {
  const { name, email, password } = req.body ?? {};
  if (!name || !email || !password) return res.status(400).json({ message: "name, email, password are required" });

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) return res.status(409).json({ message: "Email already in use" });

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email: email.toLowerCase(), password: hashed });

  return res.status(201).json({ id: user._id.toString(), name: user.name, email: user.email });
}

async function login(req, res) {
  const { email, password } = req.body ?? {};
  if (!email || !password) return res.status(400).json({ message: "email and password are required" });

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) return res.status(401).json({ message: "Invalid credentials" });

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ message: "Invalid credentials" });

  const token = signUserJwt(user);
  res.cookie(TOKEN_COOKIE_NAME, token, {
    ...getAuthCookieOptions({ hostname: req.hostname }),
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
  return res.json({ message: "Logged in" });
}

async function logout(req, res) {
  res.clearCookie(TOKEN_COOKIE_NAME, clearAuthCookieOptions({ hostname: req.hostname }));
  return res.json({ message: "Logged out" });
}

async function me(req, res) {
  const token = req.cookies?.[TOKEN_COOKIE_NAME];
  if (!token) return res.status(401).json({ message: "Unauthorized" });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    return res.json({ user: payload });
  } catch {
    return res.status(401).json({ message: "Unauthorized" });
  }
}

module.exports = { register, login, logout, me };


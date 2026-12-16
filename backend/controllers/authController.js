const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const createError = require('../utils/createError');
const generateToken = require('../utils/generateToken');

const userResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  skills: user.skills,
});

const sendAuthResponse = (res, status, user) => {
  res.status(status).json({ token: generateToken(user._id), user: userResponse(user) });
};

const allStrings = (...values) => values.every((v) => typeof v === 'string');

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    throw createError(400, 'Name, email and password are required');
  }
  if (!allStrings(name, email, password)) {
    throw createError(400, 'Name, email and password must be text');
  }
  if (password.length < 6) {
    throw createError(400, 'Password must be at least 6 characters');
  }

  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) throw createError(409, 'An account with this email already exists');

  const user = await User.create({ name, email, password });
  sendAuthResponse(res, 201, user);
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw createError(400, 'Email and password are required');
  if (!allStrings(email, password)) throw createError(400, 'Email and password must be text');

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    throw createError(401, 'Invalid email or password');
  }
  sendAuthResponse(res, 200, user);
});

// GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  res.json({ user: userResponse(req.user) });
});

module.exports = { register, login, getMe };

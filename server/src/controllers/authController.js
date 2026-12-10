const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const HttpError = require('../utils/httpError');

const COOKIE_NAME = 'tripcast_token';
const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;

function cookieOptions() {
  return {
    httpOnly: true, // JavaScript in the browser cannot read it
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production', // HTTPS only on Render
    maxAge: ONE_WEEK_MS,
  };
}

function setAuthCookie(res, user) {
  const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
  res.cookie(COOKIE_NAME, token, cookieOptions());
}

function validateCredentials(body) {
  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const errors = {};
  if (!/^[a-zA-Z0-9_]{3,40}$/.test(username)) {
    errors.username = 'Username must be 3-40 letters, numbers, or underscores.';
  }
  if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }
  if (Object.keys(errors).length) throw new HttpError(400, 'Invalid input.', errors);
  return { username, password };
}

// POST /api/auth/register
async function register(req, res) {
  const { username, password } = validateCredentials(req.body);
  if (await User.findByUsername(username)) {
    throw new HttpError(409, 'That username is already taken.');
  }
  const hash = await bcrypt.hash(password, 10);
  const user = await User.create(username, hash);
  setAuthCookie(res, user);
  res.status(201).json({ user });
}

// POST /api/auth/login
async function login(req, res) {
  const { username, password } = validateCredentials(req.body);
  const user = await User.findByUsername(username);
  const ok = user && (await bcrypt.compare(password, user.password_hash));
  if (!ok) throw new HttpError(401, 'Incorrect username or password.');
  setAuthCookie(res, user);
  res.json({ user: { id: user.id, username: user.username, created_at: user.created_at } });
}

// POST /api/auth/logout
function logout(req, res) {
  const { maxAge, ...opts } = cookieOptions();
  res.clearCookie(COOKIE_NAME, opts);
  res.status(204).end();
}

// GET /api/auth/me
async function me(req, res) {
  const user = await User.findById(req.user.id);
  if (!user) throw new HttpError(401, 'Your account no longer exists. Please log in again.');
  res.json({ user });
}

module.exports = { register, login, logout, me, COOKIE_NAME };

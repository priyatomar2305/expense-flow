import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createToken(userId) {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured.');
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
}

function safeUser(user) {
  return { id: user._id, name: user.name, email: user.email };
}

export const register = asyncHandler(async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (name.length < 2 || name.length > 60) throw httpError(400, 'Name must be between 2 and 60 characters.');
  if (!emailPattern.test(email) || email.length > 254) throw httpError(400, 'Enter a valid email address.');
  if (password.length < 8 || password.length > 72) throw httpError(400, 'Password must be between 8 and 72 characters.');
  if (await User.exists({ email })) throw httpError(409, 'An account with this email already exists.');
  const user = await User.create({ name, email, password });
  res.status(201).json({ success: true, message: 'Account created successfully.', data: { user: safeUser(user), token: createToken(user.id) } });
});

export const login = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (!emailPattern.test(email) || !password) throw httpError(400, 'Enter a valid email and password.');
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) throw httpError(401, 'Email or password is incorrect.');
  res.json({ success: true, message: 'Signed in successfully.', data: { user: safeUser(user), token: createToken(user.id) } });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: safeUser(req.user) } });
});

export const logout = asyncHandler(async (_req, res) => {
  res.json({ success: true, message: 'Signed out. Remove the token from this device.' });
});

import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const router = Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const signToken = (userId) =>
  jwt.sign({ sub: userId }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email });

function validateCredentials({ email, password }, { strict }) {
  const errors = {};
  if (typeof email !== 'string' || !EMAIL_RE.test(email.trim())) errors.email = 'Enter a valid email address';
  if (typeof password !== 'string' || !password) errors.password = 'Password is required';
  else if (strict && password.length < 8) errors.password = 'Password must be at least 8 characters';
  else if (password.length > 72) errors.password = 'Password must be 72 characters or fewer';
  return errors;
}

router.post('/register', async (req, res, next) => {
  try {
    const errors = validateCredentials(req.body, { strict: true });
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    if (name.length > 60) errors.name = 'Name must be 60 characters or fewer';
    if (Object.keys(errors).length) return res.status(400).json({ message: 'Please fix the highlighted fields', errors });

    const email = req.body.email.trim().toLowerCase();
    if (await User.exists({ email })) return res.status(409).json({ message: 'An account with this email already exists' });

    const passwordHash = await bcrypt.hash(req.body.password, 12);
    const user = await User.create({ name, email, passwordHash });
    res.status(201).json({ token: signToken(user._id.toString()), user: publicUser(user) });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'An account with this email already exists' });
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const errors = validateCredentials(req.body, { strict: false });
    if (Object.keys(errors).length) return res.status(400).json({ message: 'Please fix the highlighted fields', errors });

    const user = await User.findOne({ email: req.body.email.trim().toLowerCase() }).select('+passwordHash');
    const ok = user && (await bcrypt.compare(req.body.password, user.passwordHash));
    if (!ok) return res.status(401).json({ message: 'Incorrect email or password' });

    res.status(200).json({ token: signToken(user._id.toString()), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

export default router;

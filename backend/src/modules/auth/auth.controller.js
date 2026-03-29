// src/modules/auth/auth.controller.js
// -------------------------------------
// Contains the actual logic for:
//   POST /api/v1/auth/register
//   POST /api/v1/auth/login
//   GET  /api/v1/auth/me

const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const db = require('../../config/db');

// ── Helper: generate a signed JWT ────────────────────────────────────────────
const signToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role }, // payload stored inside the token
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
};

// ── Helper: read express-validator errors ────────────────────────────────────
const validate = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(e => ({ field: e.path, message: e.msg }))
    });
    return false; // signal that we already responded
  }
  return true; // validation passed
};

// ── REGISTER ─────────────────────────────────────────────────────────────────
// POST /api/v1/auth/register
// Body: { name, email, password }
const register = async (req, res, next) => {
  try {
    if (!validate(req, res)) return; // stop if validation failed

    const { name, email, password } = req.body;

    // 1. Check email is not already taken
    const [existing] = await db.query(
      'SELECT id FROM users WHERE email = ?', [email]
    );
    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.'
      });
    }

    // 2. Hash the password  (cost factor 10 = ~100ms, good balance of speed vs security)
    const password_hash = await bcrypt.hash(password, 10);

    // 3. Insert new user into DB
    const [result] = await db.query(
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      [name, email, password_hash]
    );

    // 4. Fetch the newly created user to sign the token
    const [rows] = await db.query(
      'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
      [result.insertId]
    );
    const user = rows[0];

    // 5. Sign JWT and respond
    const token = signToken(user);

    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      data: { user, token }
    });

  } catch (err) {
    next(err); // passes to errorHandler middleware
  }
};

// ── LOGIN ─────────────────────────────────────────────────────────────────────
// POST /api/v1/auth/login
// Body: { email, password }
const login = async (req, res, next) => {
  try {
    if (!validate(req, res)) return;

    const { email, password } = req.body;

    // 1. Find user by email
    const [rows] = await db.query(
      'SELECT id, name, email, password_hash, role FROM users WHERE email = ?',
      [email]
    );

    // Use a vague error message — don't reveal whether email or password is wrong
    const INVALID_MSG = 'Invalid email or password.';

    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: INVALID_MSG });
    }

    const user = rows[0];

    // 2. Compare submitted password against the stored hash
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: INVALID_MSG });
    }

    // 3. Sign JWT
    const token = signToken(user);

    // 4. Respond — omit password_hash from the response
    const { password_hash, ...safeUser } = user;

    res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      data: { user: safeUser, token }
    });

  } catch (err) {
    next(err);
  }
};

// ── ME (get current user) ────────────────────────────────────────────────────
// GET /api/v1/auth/me   (requires protect middleware)
const getMe = async (req, res, next) => {
  try {
    // req.user was attached by the protect middleware
    const [rows] = await db.query(
      'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    res.status(200).json({ success: true, data: { user: rows[0] } });

  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, getMe };
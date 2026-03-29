// src/modules/auth/auth.routes.js
// --------------------------------
// Wires URL paths → validators → controller functions
// All routes here are prefixed with /api/v1/auth  (set in app.js)

const express    = require('express');
const router     = express.Router();
const { register, login, getMe } = require('./auth.controller');
const { registerValidator, loginValidator } = require('./auth.validators');
const { protect }     = require('../../middleware/auth');
const { authLimiter } = require('../../middleware/rateLimiter');

// Strict rate limit on login + register to block brute-force
router.post('/register', authLimiter, registerValidator, register);
router.post('/login',    authLimiter, loginValidator,    login);

// Protected route — token required
router.get('/me', protect, getMe);

module.exports = router;
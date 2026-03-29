// src/app.js
// -----------
// Entry point for the Express server.
// Registers all global middleware, mounts route modules, starts listening.

require('dotenv').config();
const express     = require('express');
const cors        = require('cors');
const helmet      = require('helmet');

const authRoutes    = require('./modules/auth/auth.routes');
const productRoutes = require('./modules/products/product.routes');
const errorHandler  = require('./middleware/errorHandler');
const { globalLimiter } = require('./middleware/rateLimiter');

// ── DB connection (runs the test on import) ───────────────────────────────────
require('./config/db');

const app = express();

// ── Security middleware ───────────────────────────────────────────────────────
// helmet sets 11 secure HTTP headers in one call
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }, // allow frontend assets
  contentSecurityPolicy: false // disable CSP here — configure separately if needed
}));

app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));

// Global rate limiter — 100 req / 15 min per IP (auth routes have their own stricter one)
app.use(globalLimiter);

// ── Body parsers ──────────────────────────────────────────────────────────────
app.use(express.json());             // parses application/json bodies
app.use(express.urlencoded({ extended: true })); // parses form data

// ── Health check (no auth needed) ────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ success: true, message: 'Server is running', env: process.env.NODE_ENV });
});

// ── API v1 routes ─────────────────────────────────────────────────────────────
// All routes are namespaced under /api/v1 — easy to add /api/v2 later
app.use('/api/v1/auth',     authRoutes);
app.use('/api/v1/products', productRoutes);

// ── 404 handler — catches any unmatched route ─────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.url} not found.` });
});

// ── Global error handler (must be last) ───────────────────────────────────────
app.use(errorHandler);

// ── Start server ──────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📦 Environment: ${process.env.NODE_ENV}`);
});

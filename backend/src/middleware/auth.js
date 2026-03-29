// src/middleware/auth.js
// ----------------------
// Two middleware functions:
//   1. protect     → checks JWT is valid, attaches user to req.user
//   2. authorise   → checks req.user has the required role(s)
//
// Usage in routes:
//   router.get('/admin-only', protect, authorise('admin'), handler)
//   router.get('/any-user',   protect, handler)

const jwt = require('jsonwebtoken');

// ── 1. protect ────────────────────────────────────────────────────────────────
// Reads the JWT from the Authorization header: "Bearer <token>"
// Verifies it, then attaches the decoded payload to req.user
const protect = (req, res, next) => {
  const authHeader = req.headers['authorization'];

  // Header must exist and start with "Bearer "
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No token provided.'
    });
  }

  const token = authHeader.split(' ')[1]; // extract the token part

  try {
    // jwt.verify throws if the token is expired or tampered with
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, email, role, iat, exp }
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token. Please log in again.'
    });
  }
};

// ── 2. authorise ──────────────────────────────────────────────────────────────
// Call AFTER protect. Checks if the logged-in user has the right role.
// Pass one or more allowed roles: authorise('admin')  or  authorise('admin','manager')
const authorise = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access forbidden. Requires role: ${roles.join(' or ')}.`
      });
    }
    next();
  };
};

module.exports = { protect, authorise };
// src/modules/products/product.routes.js
// ----------------------------------------
// Maps HTTP methods + URLs to validators + controllers.
// Mounted at /api/v1/products in app.js

const express    = require('express');
const router     = express.Router();
const { protect } = require('../../middleware/auth');
const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
} = require('./product.controller');
const {
  createProductValidator,
  updateProductValidator
} = require('./product.validators');

// ── Public routes (no token required) ────────────────────────────────────────
router.get('/',    getAllProducts);    // GET  /api/v1/products
router.get('/:id', getProductById);   // GET  /api/v1/products/:id

// ── Protected routes (token required) ────────────────────────────────────────
// protect middleware runs first — if token is missing/invalid, request stops here.
// Ownership check happens inside the controller via getOwnedProduct().
router.post('/',    protect, createProductValidator, createProduct);   // CREATE
router.put('/:id',  protect, updateProductValidator, updateProduct);   // UPDATE
router.delete('/:id', protect, deleteProduct);                         // DELETE

module.exports = router;
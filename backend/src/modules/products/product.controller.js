// src/modules/products/product.controller.js
// -------------------------------------------
// Handles all 5 CRUD operations for products.
//
// Ownership rule:
//   - Any logged-in user can CREATE a product (it gets linked to their id)
//   - Only the OWNER or an ADMIN can UPDATE or DELETE a product
//   - GET (list & single) is PUBLIC — no token needed

const { validationResult } = require('express-validator');
const db = require('../../config/db');

// ── Helper: read express-validator errors ─────────────────────────────────────
const validate = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(e => ({ field: e.path, message: e.msg }))
    });
    return false;
  }
  return true;
};

// ── Helper: check ownership ───────────────────────────────────────────────────
// Returns the product row if found, or sends a 404/403 response and returns null.
const getOwnedProduct = async (req, res, productId) => {
  const [rows] = await db.query(
    'SELECT * FROM products WHERE id = ?', [productId]
  );

  if (rows.length === 0) {
    res.status(404).json({ success: false, message: 'Product not found.' });
    return null;
  }

  const product = rows[0];

  // Admins bypass ownership check
  if (req.user.role !== 'admin' && product.user_id !== req.user.id) {
    res.status(403).json({
      success: false,
      message: 'Forbidden. You can only modify your own products.'
    });
    return null;
  }

  return product;
};

// ── GET ALL  /api/v1/products ─────────────────────────────────────────────────
// Public. Supports optional ?page and ?limit query params for pagination.
const getAllProducts = async (req, res, next) => {
  try {
    // Simple pagination — defaults to page 1, 10 items per page
    const page  = Math.max(parseInt(req.query.page)  || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 10, 50); // cap at 50
    const offset = (page - 1) * limit;

    // Get products with the creator's name via JOIN
    const [products] = await db.query(
      `SELECT p.id, p.name, p.description, p.price, p.stock,
              p.created_at, p.updated_at,
              u.id AS owner_id, u.name AS owner_name
       FROM products p
       JOIN users u ON u.id = p.user_id
       ORDER BY p.created_at DESC
       LIMIT ? OFFSET ?`,
      [limit, offset]
    );

    // Get total count for pagination metadata
    const [[{ total }]] = await db.query('SELECT COUNT(*) AS total FROM products');

    res.status(200).json({
      success: true,
      data: {
        products,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
      }
    });
  } catch (err) {
    next(err);
  }
};

// ── GET ONE  /api/v1/products/:id ─────────────────────────────────────────────
// Public.
const getProductById = async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT p.id, p.name, p.description, p.price, p.stock,
              p.created_at, p.updated_at,
              u.id AS owner_id, u.name AS owner_name
       FROM products p
       JOIN users u ON u.id = p.user_id
       WHERE p.id = ?`,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    res.status(200).json({ success: true, data: { product: rows[0] } });
  } catch (err) {
    next(err);
  }
};

// ── CREATE  POST /api/v1/products ─────────────────────────────────────────────
// Requires: logged-in user (any role)
const createProduct = async (req, res, next) => {
  try {
    if (!validate(req, res)) return;

    const { name, description = '', price, stock = 0 } = req.body;
    const userId = req.user.id; // injected by protect() middleware

    const [result] = await db.query(
      'INSERT INTO products (user_id, name, description, price, stock) VALUES (?, ?, ?, ?, ?)',
      [userId, name, description, price, stock]
    );

    // Fetch the newly created product to return full data
    const [rows] = await db.query(
      'SELECT * FROM products WHERE id = ?', [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: 'Product created successfully.',
      data: { product: rows[0] }
    });
  } catch (err) {
    next(err);
  }
};

// ── UPDATE  PUT /api/v1/products/:id ─────────────────────────────────────────
// Requires: owner of product OR admin
const updateProduct = async (req, res, next) => {
  try {
    if (!validate(req, res)) return;

    // This checks existence AND ownership in one step
    const product = await getOwnedProduct(req, res, req.params.id);
    if (!product) return; // response already sent inside helper

    const { name, description, price, stock } = req.body;

    // Build dynamic SET clause — only update fields that were actually sent
    const fields = [];
    const values = [];

    if (name        !== undefined) { fields.push('name = ?');        values.push(name); }
    if (description !== undefined) { fields.push('description = ?'); values.push(description); }
    if (price       !== undefined) { fields.push('price = ?');       values.push(price); }
    if (stock       !== undefined) { fields.push('stock = ?');       values.push(stock); }

    if (fields.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields provided to update.'
      });
    }

    values.push(req.params.id); // for the WHERE clause

    await db.query(
      `UPDATE products SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    // Return updated product
    const [rows] = await db.query('SELECT * FROM products WHERE id = ?', [req.params.id]);

    res.status(200).json({
      success: true,
      message: 'Product updated successfully.',
      data: { product: rows[0] }
    });
  } catch (err) {
    next(err);
  }
};

// ── DELETE  DELETE /api/v1/products/:id ──────────────────────────────────────
// Requires: owner of product OR admin
const deleteProduct = async (req, res, next) => {
  try {
    const product = await getOwnedProduct(req, res, req.params.id);
    if (!product) return;

    await db.query('DELETE FROM products WHERE id = ?', [req.params.id]);

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully.',
      data: { deletedId: parseInt(req.params.id) }
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
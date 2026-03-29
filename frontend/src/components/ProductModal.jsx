// src/components/ProductModal.jsx

import { useState, useEffect } from 'react';

const ProductModal = ({ product, onClose, onSubmit, loading }) => {
  const [form, setForm] = useState({ name: '', description: '', price: '', stock: '' });

  useEffect(() => {
    if (product) {
      setForm({
        name:        product.name        || '',
        description: product.description || '',
        price:       product.price       || '',
        stock:       product.stock       || '',
      });
    }
  }, [product]);

  const handleChange = (e) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ ...form, price: parseFloat(form.price), stock: parseInt(form.stock) });
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <h2>{product ? 'Edit Product' : 'Add New Product'}</h2>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          <div className="form-group">
            <label>Product Name *</label>
            <input name="name" value={form.name} onChange={handleChange}
              required placeholder="e.g. Wireless Mouse" />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea name="description" value={form.description}
              onChange={handleChange} rows={3} placeholder="Optional description…" />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Price (₹) *</label>
              <input name="price" type="number" min="0" step="0.01"
                value={form.price} onChange={handleChange} required placeholder="0.00" />
            </div>
            <div className="form-group">
              <label>Stock</label>
              <input name="stock" type="number" min="0"
                value={form.stock} onChange={handleChange} placeholder="0" />
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-save" disabled={loading}>
              {loading ? 'Saving…' : product ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductModal;

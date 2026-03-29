// src/pages/Dashboard.jsx

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import ProductModal from '../components/ProductModal';

const Dashboard = () => {
  const { user } = useAuth();

  const [products,   setProducts]   = useState([]);
  const [pagination, setPagination] = useState({});
  const [page,       setPage]       = useState(1);
  const [loading,    setLoading]    = useState(true);
  const [modalOpen,  setModalOpen]  = useState(false);
  const [editProduct,setEditProduct]= useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/products?page=${page}&limit=9`);
      setProducts(data.data.products);
      setPagination(data.data.pagination);
    } catch {
      toast.error('Failed to load products.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const openCreate = () => { setEditProduct(null); setModalOpen(true); };
  const openEdit   = (p) => { setEditProduct(p);   setModalOpen(true); };
  const closeModal = ()  => { setModalOpen(false);  setEditProduct(null); };

  const handleCreate = async (formData) => {
    setSubmitting(true);
    try {
      await api.post('/products', formData);
      toast.success('Product created!');
      closeModal();
      fetchProducts();
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors?.length) data.errors.forEach(e => toast.error(e.message));
      else toast.error(data?.message || 'Failed to create product.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (formData) => {
    setSubmitting(true);
    try {
      await api.put(`/products/${editProduct.id}`, formData);
      toast.success('Product updated!');
      closeModal();
      fetchProducts();
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors?.length) data.errors.forEach(e => toast.error(e.message));
      else toast.error(data?.message || 'Failed to update product.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product deleted.');
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete product.');
    } finally {
      setDeletingId(null);
    }
  };

  const canModify = (product) =>
    user?.role === 'admin' || product.owner_id === user?.id;

  return (
    <div className="dashboard">
      <Navbar />

      <main className="dashboard-main">
        <div className="dashboard-header">
          <div>
            <h2>Products</h2>
            <p>{pagination.total ?? 0} product{pagination.total !== 1 ? 's' : ''} total</p>
          </div>
          <button className="btn-add" onClick={openCreate}>
            <span>+</span> Add Product
          </button>
        </div>

        {loading && (
          <div className="spinner-wrap">
            <div className="spinner" />
          </div>
        )}

        {!loading && products.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">📦</div>
            <p>No products yet.</p>
            <small>Click "Add Product" to create your first one.</small>
          </div>
        )}

        {!loading && products.length > 0 && (
          <div className="product-grid">
            {products.map(product => (
              <div key={product.id} className="product-card">
                <div className="card-top">
                  <h3>{product.name}</h3>
                  <span className={`stock-badge ${product.stock > 0 ? 'stock-in' : 'stock-out'}`}>
                    {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                  </span>
                </div>

                {product.description && (
                  <p className="card-desc">{product.description}</p>
                )}

                <p className="card-price">₹{parseFloat(product.price).toFixed(2)}</p>
                <p className="card-owner">by {product.owner_name}</p>

                {canModify(product) && (
                  <div className="card-actions">
                    <button className="btn-edit" onClick={() => openEdit(product)}>Edit</button>
                    <button
                      className="btn-delete"
                      onClick={() => handleDelete(product.id)}
                      disabled={deletingId === product.id}
                    >
                      {deletingId === product.id ? 'Deleting…' : 'Delete'}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="pagination">
            <button className="btn-page" disabled={page === 1} onClick={() => setPage(p => p - 1)}>
              ← Prev
            </button>
            <span className="page-info">Page {page} of {pagination.totalPages}</span>
            <button className="btn-page" disabled={page === pagination.totalPages} onClick={() => setPage(p => p + 1)}>
              Next →
            </button>
          </div>
        )}
      </main>

      {modalOpen && (
        <ProductModal
          product={editProduct}
          onClose={closeModal}
          onSubmit={editProduct ? handleUpdate : handleCreate}
          loading={submitting}
        />
      )}
    </div>
  );
};

export default Dashboard;

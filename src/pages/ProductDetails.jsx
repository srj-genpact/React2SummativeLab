import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ArrowLeft, Edit2, Save, X, Trash2, MapPin, Tag, Archive } from 'lucide-react';
import { useFetch } from '../hooks/useFetch';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { updateProduct, deleteProduct, products } = useApp();

  const [product, setProduct] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [editData, setEditData] = useState({
    name: '',
    origin: '',
    price: '',
    category: '',
    stock: '',
    description: '',
  });

  const [errors, setErrors] = useState({});
  const { loading: apiLoading, error: apiError, request } = useFetch();

  // Find or fetch the product
  useEffect(() => {
    const loadProduct = async () => {
      // First try to find in context
      const found = products.find((p) => p.id === id);
      if (found) {
        setProduct(found);
        setEditData({
          name: found.name,
          origin: found.origin,
          price: found.price,
          category: found.category || 'blend',
          stock: found.stock || 0,
          description: found.description,
        });
      } else {
        // Fetch from API direct if refreshed on page
        try {
          const fetched = await request(`http://localhost:5001/products/${id}`);
          setProduct(fetched);
          setEditData({
            name: fetched.name,
            origin: fetched.origin,
            price: fetched.price,
            category: fetched.category || 'blend',
            stock: fetched.stock || 0,
            description: fetched.description,
          });
        } catch (err) {
          console.error(err);
        }
      }
    };

    loadProduct();
  }, [id, products, request]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateEdit = () => {
    const editErrors = {};
    if (!editData.name.trim()) editErrors.name = 'Name is required';
    if (!editData.origin.trim()) editErrors.origin = 'Origin is required';
    
    const priceNum = Number(editData.price);
    if (!editData.price) {
      editErrors.price = 'Price is required';
    } else if (isNaN(priceNum) || priceNum <= 0) {
      editErrors.price = 'Price must be a valid positive number';
    }

    const stockNum = Number(editData.stock);
    if (editData.stock === '') {
      editErrors.stock = 'Stock is required';
    } else if (isNaN(stockNum) || stockNum < 0) {
      editErrors.stock = 'Stock must be a non-negative number';
    }

    if (!editData.description.trim()) editErrors.description = 'Description is required';

    setErrors(editErrors);
    return Object.keys(editErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateEdit()) return;

    try {
      const updated = await updateProduct(id, {
        ...editData,
        price: Number(editData.price),
        stock: Number(editData.stock),
      });
      setProduct(updated);
      setIsEditing(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      alert('Failed to update product: ' + err.message);
    }
  };

  const handleDelete = async () => {
    if (window.confirm(`Are you sure you want to delete "${product.name}"?`)) {
      try {
        await deleteProduct(id);
        alert('Product deleted successfully!');
        navigate('/');
      } catch (err) {
        alert('Failed to delete product: ' + err.message);
      }
    }
  };

  if (apiLoading && !product) {
    return (
      <div className="center-spinner">
        <div className="spinner"></div>
      </div>
    );
  }

  if (apiError || !product) {
    return (
      <div style={{ maxWidth: '680px', margin: '0 auto', textAlign: 'center', padding: '4rem 0' }}>
        <h2 style={{ color: 'var(--color-danger)' }}>Coffee Profile Not Found</h2>
        <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>The product ID does not exist or server is offline.</p>
        <Link to="/" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>Return to Catalog</Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      {/* Back navigation */}
      <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', textDecoration: 'none', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
        <ArrowLeft size={16} /> Back to Catalog
      </Link>

      {success && (
        <div style={{
          padding: '1rem 1.5rem',
          backgroundColor: 'rgba(16, 185, 129, 0.12)',
          color: '#34d399',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          borderRadius: 'var(--radius-sm)',
          marginBottom: '1.5rem',
          fontWeight: 600,
          textAlign: 'center',
          animation: 'fadeIn 0.25s ease-out'
        }}>
          ✨ Product details updated successfully!
        </div>
      )}

      <div className="card-glass" style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
        {/* Detail Header Banner */}
        <div style={{
          height: '160px',
          background: 'linear-gradient(135deg, rgba(217, 119, 6, 0.15) 0%, rgba(59, 130, 246, 0.08) 100%)',
          borderBottom: '1px solid var(--border-light)',
          padding: '2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end'
        }}>
          <div>
            <span className="badge badge-amber" style={{ marginBottom: '0.5rem' }}>{product.category}</span>
            {isEditing ? (
              <input
                type="text"
                name="name"
                value={editData.name}
                onChange={handleInputChange}
                style={{
                  fontSize: '1.75rem',
                  fontWeight: 700,
                  backgroundColor: 'var(--bg-main)',
                  border: '1px solid var(--color-primary)',
                  borderRadius: '4px',
                  color: 'var(--text-primary)',
                  padding: '2px 8px',
                  width: '100%',
                  maxWidth: '400px'
                }}
              />
            ) : (
              <h2 style={{ fontSize: '2rem', fontWeight: 700, lineHeight: 1.1 }}>{product.name}</h2>
            )}
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {isEditing ? (
              <>
                <button onClick={handleSave} className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', gap: '0.25rem' }}>
                  <Save size={14} /> Save
                </button>
                <button onClick={() => setIsEditing(false)} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', gap: '0.25rem' }}>
                  <X size={14} /> Cancel
                </button>
              </>
            ) : (
              <>
                <button onClick={() => setIsEditing(true)} className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', gap: '0.25rem' }}>
                  <Edit2 size={14} /> Edit Profile
                </button>
                <button onClick={handleDelete} className="btn btn-danger" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', gap: '0.25rem' }}>
                  <Trash2 size={14} /> Delete
                </button>
              </>
            )}
          </div>
        </div>

        {/* Content Body */}
        <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Key Product Metadata Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '2rem' }}>
            {/* Origin */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', backgroundColor: 'rgba(255,255,255,0.01)', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)' }}>
              <div className="badge-amber" style={{ padding: '0.5rem', borderRadius: '6px', display: 'flex' }}>
                <MapPin size={20} />
              </div>
              <div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Origin</p>
                {isEditing ? (
                  <input
                    type="text"
                    name="origin"
                    value={editData.origin}
                    onChange={handleInputChange}
                    style={{
                      fontSize: '0.95rem',
                      backgroundColor: 'var(--bg-main)',
                      border: '1px solid var(--border-light)',
                      color: 'var(--text-primary)',
                      padding: '2px 4px',
                      borderRadius: '4px',
                      width: '120px'
                    }}
                  />
                ) : (
                  <h4 style={{ fontSize: '1rem', fontWeight: 600 }}>{product.origin}</h4>
                )}
              </div>
            </div>

            {/* Price */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', backgroundColor: 'rgba(255,255,255,0.01)', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)' }}>
              <div className="badge-blue" style={{ padding: '0.5rem', borderRadius: '6px', display: 'flex' }}>
                <Tag size={20} />
              </div>
              <div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Retail Price</p>
                {isEditing ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                    <span style={{ fontSize: '0.95rem' }}>$</span>
                    <input
                      type="text"
                      name="price"
                      value={editData.price}
                      onChange={handleInputChange}
                      style={{
                        fontSize: '0.95rem',
                        backgroundColor: 'var(--bg-main)',
                        border: '1px solid var(--border-light)',
                        color: 'var(--text-primary)',
                        padding: '2px 4px',
                        borderRadius: '4px',
                        width: '70px'
                      }}
                    />
                  </div>
                ) : (
                  <h4 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-primary)' }}>
                    ${Number(product.price).toFixed(2)}
                  </h4>
                )}
              </div>
            </div>

            {/* Stock */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', backgroundColor: 'rgba(255,255,255,0.01)', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)' }}>
              <div style={{ padding: '0.5rem', borderRadius: '6px', display: 'flex', backgroundColor: 'rgba(16,185,129,0.1)', color: 'var(--color-success)' }}>
                <Archive size={20} />
              </div>
              <div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Stock Level</p>
                {isEditing ? (
                  <input
                    type="number"
                    name="stock"
                    value={editData.stock}
                    onChange={handleInputChange}
                    style={{
                      fontSize: '0.95rem',
                      backgroundColor: 'var(--bg-main)',
                      border: '1px solid var(--border-light)',
                      color: 'var(--text-primary)',
                      padding: '2px 4px',
                      borderRadius: '4px',
                      width: '70px'
                    }}
                  />
                ) : (
                  <h4 style={{ fontSize: '1rem', fontWeight: 600 }}>{product.stock ?? 0} units</h4>
                )}
              </div>
            </div>
          </div>

          {/* Validation Errors */}
          {Object.keys(errors).length > 0 && (
            <div style={{ padding: '1rem', backgroundColor: 'rgba(239, 68, 68, 0.05)', border: '1px solid var(--color-danger)', borderRadius: 'var(--radius-sm)' }}>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-danger)', fontWeight: 600 }}>Please correct the following fields:</p>
              <ul style={{ fontSize: '0.8rem', color: 'var(--color-danger)', paddingLeft: '1.25rem', marginTop: '0.25rem' }}>
                {Object.values(errors).filter(Boolean).map((err, i) => <li key={i}>{err}</li>)}
              </ul>
            </div>
          )}

          {/* Description Copy */}
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '0.75rem' }}>Blend Story & Description</h3>
            {isEditing ? (
              <textarea
                name="description"
                value={editData.description}
                onChange={handleInputChange}
                rows="6"
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  fontSize: '0.95rem',
                  backgroundColor: 'var(--bg-main)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  outline: 'none',
                  resize: 'vertical',
                  lineHeight: 1.5,
                  fontFamily: 'inherit'
                }}
              />
            ) : (
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: '0.95rem', whiteSpace: 'pre-wrap' }}>
                {product.description}
              </p>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

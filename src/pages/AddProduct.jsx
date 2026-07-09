import React, { useState, useEffect, useRef, useId } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ArrowLeft, Save, Plus } from 'lucide-react';

export default function AddProduct() {
  const { addProduct } = useApp();
  const navigate = useNavigate();

  // Create unique IDs for form element labels
  const nameId = useId();
  const originId = useId();
  const priceId = useId();
  const categoryId = useId();
  const stockId = useId();
  const descriptionId = useId();

  // Ref to focus the name input when page loads
  const nameInputRef = useRef(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    origin: '',
    price: '',
    category: 'blend',
    stock: '',
    description: '',
  });

  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // Focus on mount
  useEffect(() => {
    if (nameInputRef.current) {
      nameInputRef.current.focus();
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for this field
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Product name is required';
    if (!formData.origin.trim()) errors.origin = 'Country of origin is required';
    
    const priceNum = Number(formData.price);
    if (!formData.price) {
      errors.price = 'Price is required';
    } else if (isNaN(priceNum) || priceNum <= 0) {
      errors.price = 'Price must be a valid positive number';
    }

    const stockNum = Number(formData.stock);
    if (!formData.stock) {
      errors.stock = 'Stock quantity is required';
    } else if (isNaN(stockNum) || stockNum < 0 || !Number.isInteger(stockNum)) {
      errors.stock = 'Stock must be a non-negative integer';
    }

    if (!formData.description.trim()) {
      errors.description = 'Description is required';
    } else if (formData.description.trim().length < 10) {
      errors.description = 'Description must be at least 10 characters long';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await addProduct({
        ...formData,
        price: Number(formData.price),
        stock: Number(formData.stock),
      });
      setSuccess(true);
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } catch (err) {
      alert('Failed to add product: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto' }}>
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
          ☕ Product created successfully! Redirecting to catalog...
        </div>
      )}
      {/* Back button */}
      <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', textDecoration: 'none', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
        <ArrowLeft size={16} /> Back to Catalog
      </Link>

      <div className="card-glass" style={{ padding: '2rem', borderRadius: 'var(--radius-md)' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '1.5rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.75rem' }}>
          Add New Coffee Product
        </h2>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Product Name */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <label htmlFor={nameId} style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Coffee Blend/Name
            </label>
            <input
              ref={nameInputRef}
              type="text"
              id={nameId}
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. French Roast Extra Bold"
              style={{
                padding: '0.65rem 0.85rem',
                fontSize: '0.95rem',
                backgroundColor: 'var(--bg-main)',
                border: '1px solid',
                borderColor: formErrors.name ? 'var(--color-danger)' : 'var(--border-light)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text-primary)',
                outline: 'none',
              }}
            />
            {formErrors.name && <span style={{ fontSize: '0.75rem', color: 'var(--color-danger)' }}>{formErrors.name}</span>}
          </div>

          {/* Grid for Origin, Category, Price, Stock */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            {/* Origin */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label htmlFor={originId} style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                Country of Origin
              </label>
              <input
                type="text"
                id={originId}
                name="origin"
                value={formData.origin}
                onChange={handleChange}
                placeholder="e.g. Guatemala"
                style={{
                  padding: '0.65rem 0.85rem',
                  fontSize: '0.95rem',
                  backgroundColor: 'var(--bg-main)',
                  border: '1px solid',
                  borderColor: formErrors.origin ? 'var(--color-danger)' : 'var(--border-light)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  outline: 'none',
                }}
              />
              {formErrors.origin && <span style={{ fontSize: '0.75rem', color: 'var(--color-danger)' }}>{formErrors.origin}</span>}
            </div>

            {/* Category */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label htmlFor={categoryId} style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                Category Classification
              </label>
              <select
                id={categoryId}
                name="category"
                value={formData.category}
                onChange={handleChange}
                style={{
                  padding: '0.65rem 0.85rem',
                  fontSize: '0.95rem',
                  backgroundColor: 'var(--bg-main)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                <option value="blend">Blend</option>
                <option value="single-origin">Single-Origin</option>
                <option value="flavored">Flavored</option>
                <option value="decaf">Decaf</option>
              </select>
            </div>

            {/* Price */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label htmlFor={priceId} style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                Retail Price ($)
              </label>
              <input
                type="text"
                id={priceId}
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="0.00"
                style={{
                  padding: '0.65rem 0.85rem',
                  fontSize: '0.95rem',
                  backgroundColor: 'var(--bg-main)',
                  border: '1px solid',
                  borderColor: formErrors.price ? 'var(--color-danger)' : 'var(--border-light)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  outline: 'none',
                }}
              />
              {formErrors.price && <span style={{ fontSize: '0.75rem', color: 'var(--color-danger)' }}>{formErrors.price}</span>}
            </div>

            {/* Stock */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label htmlFor={stockId} style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                Inventory Units
              </label>
              <input
                type="number"
                id={stockId}
                name="stock"
                value={formData.stock}
                onChange={handleChange}
                placeholder="e.g. 50"
                min="0"
                style={{
                  padding: '0.65rem 0.85rem',
                  fontSize: '0.95rem',
                  backgroundColor: 'var(--bg-main)',
                  border: '1px solid',
                  borderColor: formErrors.stock ? 'var(--color-danger)' : 'var(--border-light)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  outline: 'none',
                }}
              />
              {formErrors.stock && <span style={{ fontSize: '0.75rem', color: 'var(--color-danger)' }}>{formErrors.stock}</span>}
            </div>
          </div>

          {/* Description */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <label htmlFor={descriptionId} style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Product Copy / Description
            </label>
            <textarea
              id={descriptionId}
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Provide a compelling description of roast type, tasting notes, profiles..."
              rows="4"
              style={{
                padding: '0.65rem 0.85rem',
                fontSize: '0.95rem',
                backgroundColor: 'var(--bg-main)',
                border: '1px solid',
                borderColor: formErrors.description ? 'var(--color-danger)' : 'var(--border-light)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text-primary)',
                outline: 'none',
                resize: 'vertical',
                fontFamily: 'inherit'
              }}
            />
            {formErrors.description && <span style={{ fontSize: '0.75rem', color: 'var(--color-danger)' }}>{formErrors.description}</span>}
          </div>

          {/* Submit Action */}
          <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary"
              style={{
                padding: '0.75rem 2rem',
                fontSize: '1rem',
                gap: '0.5rem',
                opacity: isSubmitting ? 0.7 : 1,
                cursor: isSubmitting ? 'not-allowed' : 'pointer'
              }}
            >
              <Plus size={18} /> {isSubmitting ? 'Creating...' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

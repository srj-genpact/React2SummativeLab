import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { MapPin, Tag, Archive, ArrowRight, Trash2 } from 'lucide-react';

export default function ProductCard({ product }) {
  const { deleteProduct } = useApp();

  const handleDelete = async (e) => {
    e.preventDefault(); // Prevent navigating to detail page if click bubbling occurs
    if (window.confirm(`Are you sure you want to delete "${product.name}"?`)) {
      try {
        await deleteProduct(product.id);
      } catch (err) {
        alert('Failed to delete product: ' + err.message);
      }
    }
  };

  // Determine badge styling based on category
  const getCategoryBadge = (cat) => {
    switch (cat?.toLowerCase()) {
      case 'blend':
        return 'badge-blue';
      case 'single-origin':
        return 'badge-amber';
      default:
        return 'badge-secondary';
    }
  };

  return (
    <article className="card-glass" style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Decorative Card Header Visual */}
      <div style={{
        height: '120px',
        background: 'linear-gradient(135deg, rgba(217, 119, 6, 0.1) 0%, rgba(59, 130, 246, 0.05) 100%)',
        borderBottom: '1px solid var(--border-light)',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {/* Floating Category Tag */}
        <span className={`badge ${getCategoryBadge(product.category)}`} style={{
          position: 'absolute',
          top: '12px',
          right: '12px'
        }}>
          {product.category || 'Coffee'}
        </span>

        {/* Big subtle coffee logo */}
        <span style={{ fontSize: '3rem', filter: 'drop-shadow(0 0 10px rgba(217,119,6,0.3))' }}>☕</span>
      </div>

      {/* Content Body */}
      <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-primary)', lineBreak: 'anywhere' }}>
              {product.name}
            </h2>
            <span style={{
              fontSize: '1.2rem',
              fontWeight: 700,
              color: 'var(--color-primary)'
            }}>
              ${Number(product.price).toFixed(2)}
            </span>
          </div>

          {/* Origin and Stock Metadata */}
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              <MapPin size={12} style={{ color: 'var(--color-primary)' }} />
              {product.origin}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              <Archive size={12} style={{ color: 'var(--color-accent)' }} />
              Stock: {product.stock ?? 0}
            </span>
          </div>

          <p style={{
            fontSize: '0.85rem',
            color: 'var(--text-secondary)',
            lineHeight: 1.4,
            marginBottom: '1.5rem',
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}>
            {product.description}
          </p>
        </div>

        {/* Actions Row */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingTop: '1rem',
          borderTop: '1px solid var(--border-light)'
        }}>
          <button
            onClick={handleDelete}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0.5rem',
              borderRadius: 'var(--radius-sm)',
              transition: 'all var(--transition-fast)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = 'var(--color-danger)';
              e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--text-muted)';
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
            title="Delete Product"
          >
            <Trash2 size={16} />
          </button>

          <Link
            to={`/product/${product.id}`}
            className="btn btn-secondary"
            style={{
              padding: '0.4rem 0.8rem',
              fontSize: '0.8rem',
              borderRadius: 'var(--radius-sm)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.25rem'
            }}
          >
            Details <ArrowRight size={12} />
          </Link>
        </div>
      </div>
    </article>
  );
}

import React from 'react';
import { useApp } from '../context/AppContext';
import ProductCard from '../components/ProductCard';
import { Sparkles, HelpCircle, Layers } from 'lucide-react';

export default function DashboardHome() {
  const { products, searchQuery, selectedCategory, loading, error } = useApp();

  // Filter products based on search term and category
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.origin?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === 'All' ||
      product.category?.toLowerCase() === selectedCategory.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  return (
    <section>
      {/* Welcome Banner Card */}
      <div className="card-glass" style={{
        padding: '2.5rem',
        marginBottom: '2rem',
        borderRadius: 'var(--radius-md)',
        background: 'linear-gradient(135deg, rgba(22, 28, 45, 0.8) 0%, rgba(14, 19, 34, 0.8) 100%)',
        border: '1px solid var(--border-light)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Abstract glowing backgrounds */}
        <div style={{
          position: 'absolute',
          top: '-10%',
          right: '-5%',
          width: '300px',
          height: '300px',
          background: 'radial-gradient(circle, var(--color-primary-glow) 0%, transparent 70%)',
          pointerEvents: 'none'
        }} />

        <div style={{ maxWidth: '650px', position: 'relative', zIndex: 1 }}>
          <span className="badge badge-amber" style={{ marginBottom: '1rem', gap: '0.25rem' }}>
            <Sparkles size={12} /> Live Inventory Manager
          </span>
          <h2 style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '0.75rem', lineHeight: 1.2 }}>
            Welcome to the Coffee R Us Administration Portal
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '1.25rem' }}>
            This workspace allows you to control the active e-commerce catalog. Add new single-origin profiles or blends, update real-time stock levels, adjust retail pricing via patch requests, and converse with the Ollama-powered AI Assistant to optimize catalog copy.
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.8rem', alignItems: 'center' }}>
            <HelpCircle size={14} />
            <span>Click on any coffee blend's details to adjust its properties.</span>
          </div>
        </div>
      </div>

      {/* Catalog Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 600 }}>Active Coffee Catalog</h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Showing {filteredProducts.length} of {products.length} registered products
          </p>
        </div>
      </div>

      {/* Loading & Error States */}
      {loading && products.length === 0 && (
        <div className="center-spinner">
          <div className="spinner"></div>
        </div>
      )}

      {error && (
        <div className="card-glass" style={{
          padding: '1.5rem',
          textAlign: 'center',
          borderColor: 'var(--color-danger)',
          color: 'var(--color-danger)',
          margin: '2rem 0'
        }}>
          <p style={{ fontWeight: 600 }}>Error loading backend data</p>
          <p style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>{error}</p>
        </div>
      )}

      {/* Product Grid */}
      {!loading && !error && (
        <>
          {filteredProducts.length === 0 ? (
            <div className="card-glass" style={{
              padding: '4rem 2rem',
              textAlign: 'center',
              borderRadius: 'var(--radius-md)',
              color: 'var(--text-secondary)'
            }}>
              <p style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '0.5rem' }}>No coffee matching search filters</p>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                Try adjusting your search criteria or reset the category filter tab to find your beans.
              </p>
            </div>
          ) : (
            <div className="product-grid">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}

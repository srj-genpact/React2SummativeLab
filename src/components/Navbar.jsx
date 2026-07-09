import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Coffee, Plus, Search, DollarSign, Package, MapPin } from 'lucide-react';

export default function Navbar() {
  const {
    products,
    storeInfo,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
  } = useApp();

  const location = useLocation();

  // Categories extracted dynamically from products
  const categories = ['All', ...new Set(products.map((p) => p.category).filter(Boolean))];

  // Calculate statistics for dashboard KPI display
  const totalProducts = products.length;
  const avgPrice = totalProducts
    ? (products.reduce((acc, curr) => acc + Number(curr.price), 0) / totalProducts).toFixed(2)
    : '0.00';
  const uniqueOrigins = [...new Set(products.map((p) => p.origin).filter(Boolean))].length;

  return (
    <header className="card-glass" style={{ margin: '1rem', padding: '1.25rem 2rem', borderRadius: 'var(--radius-md)' }}>
      {/* Brand & KPI Stats Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none' }}>
          <div style={{
            background: 'var(--color-primary)',
            color: '#fff',
            padding: '0.5rem',
            borderRadius: 'var(--radius-sm)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-glow)'
          }}>
            <Coffee size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: '700', lineHeight: 1.1 }}>
              {storeInfo ? storeInfo.name : 'Coffee R Us'}
            </h1>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Admin Dashboard</p>
          </div>
        </Link>

        {/* Dashboard KPIs */}
        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.02)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)' }}>
            <Package size={18} className="badge-blue" style={{ borderRadius: '4px', padding: '2px' }} />
            <div>
              <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total Blends</p>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>{totalProducts}</h3>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.02)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)' }}>
            <DollarSign size={18} className="badge-amber" style={{ borderRadius: '4px', padding: '2px' }} />
            <div>
              <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Avg Price</p>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>${avgPrice}</h3>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.02)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)' }}>
            <MapPin size={18} style={{ color: 'var(--color-success)', background: 'rgba(16,185,129,0.1)', borderRadius: '4px', padding: '2px' }} />
            <div>
              <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Origins</p>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>{uniqueOrigins}</h3>
            </div>
          </div>
        </div>

        {/* Page Nav Links */}
        <nav style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <Link
            to="/"
            className={`btn ${location.pathname === '/' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
          >
            Catalog
          </Link>
          <Link
            to="/add-product"
            className={`btn ${location.pathname === '/add-product' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.5rem 1rem', fontSize: '0.9rem', gap: '0.25rem' }}
          >
            <Plus size={16} /> Add Product
          </Link>
        </nav>
      </div>

      {/* Search & Category Filter Row (Only displayed on Dashboard Catalog view) */}
      {location.pathname === '/' && (
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: '1.25rem',
          paddingTop: '1.25rem',
          borderTop: '1px solid var(--border-light)',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          {/* Search Box */}
          <div style={{ position: 'relative', width: '100%', maxWidth: '400px' }}>
            <Search
              size={18}
              style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
              }}
            />
            <input
              type="text"
              placeholder="Search coffee by name, description, or origin..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '0.6rem 1rem 0.6rem 2.5rem',
                fontSize: '0.9rem',
                backgroundColor: 'var(--bg-main)',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text-primary)',
                outline: 'none',
                transition: 'border-color var(--transition-fast)',
              }}
              onFocus={(e) => (e.target.style.borderColor = 'var(--color-primary)')}
              onBlur={(e) => (e.target.style.borderColor = 'var(--border-light)')}
            />
          </div>

          {/* Categories Filters */}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                style={{
                  padding: '0.4rem 1rem',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  borderRadius: 'var(--radius-full)',
                  border: '1px solid',
                  borderColor: selectedCategory === cat ? 'var(--color-primary)' : 'var(--border-light)',
                  backgroundColor: selectedCategory === cat ? 'var(--color-primary)' : 'transparent',
                  color: selectedCategory === cat ? '#fff' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  textTransform: 'capitalize',
                  transition: 'all var(--transition-fast)',
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

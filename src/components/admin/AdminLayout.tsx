import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Menu, X } from 'lucide-react';

export const AdminLayout: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin/login', { replace: true });
  };

  const closeMobile = () => setMobileMenuOpen(false);

  return (
    <div className="admin-body">
      {/* Mobile Top Bar */}
      <div
        className="mobile-admin-bar lg:hidden"
        style={{
          display: 'none',
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: '56px',
          background: 'var(--bg-sidebar)',
          borderBottom: '1px solid var(--border-gold)',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 1rem',
          zIndex: 999
        }}
      >
        <Link to="/admin/dashboard" className="sidebar-brand" style={{ padding: 0, border: 'none' }}>
          <img src="/assets/images/logo/logo.svg" alt="Rangparia Vision" className="sidebar-logo" style={{ width: 28, height: 32 }} />
          <div>
            <div className="sidebar-brand-title" style={{ fontSize: '1.05rem' }}>RANGPARIA</div>
            <div className="sidebar-brand-sub" style={{ fontSize: '0.52rem' }}>VISION PORTAL</div>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          style={{
            background: 'transparent',
            border: '1px solid var(--border-gold)',
            borderRadius: '4px',
            color: 'var(--gold-primary)',
            padding: '6px'
          }}
          aria-label="Toggle navigation"
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Admin Sidebar matching PHP sidebar.php */}
      <aside className={`admin-sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}>
        <Link to="/admin/dashboard" className="sidebar-brand" onClick={closeMobile}>
          <img src="/assets/images/logo/logo.svg" alt="Rangparia Vision" className="sidebar-logo" />
          <div>
            <div className="sidebar-brand-title">RANGPARIA</div>
            <div className="sidebar-brand-sub">VISION PORTAL</div>
          </div>
        </Link>

        <nav className="sidebar-nav">
          <NavLink
            to="/admin/dashboard"
            end
            onClick={closeMobile}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" stroke="currentColor">
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
            </svg>
            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/admin/products"
            onClick={closeMobile}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" stroke="currentColor">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            <span>Products</span>
          </NavLink>

          <NavLink
            to="/admin/product-import"
            onClick={closeMobile}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" stroke="currentColor">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <span>Import Products (CSV)</span>
          </NavLink>

          <NavLink
            to="/admin/inventory"
            onClick={closeMobile}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" stroke="currentColor">
              <line x1="16.5" y1="9.4" x2="7.5" y2="4.21" />
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
              <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
              <line x1="12" y1="22.08" x2="12" y2="12" />
            </svg>
            <span>Inventory</span>
          </NavLink>

          <NavLink
            to="/admin/orders"
            onClick={closeMobile}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" stroke="currentColor">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            <span>Orders</span>
          </NavLink>

          <NavLink
            to="/admin/categories"
            onClick={closeMobile}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" stroke="currentColor">
              <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
              <line x1="7" y1="7" x2="7.01" y2="7" />
            </svg>
            <span>Categories</span>
          </NavLink>

          <NavLink
            to="/admin/brands"
            onClick={closeMobile}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" stroke="currentColor">
              <circle cx="12" cy="8" r="7" />
              <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
            </svg>
            <span>Brands & Marquee</span>
          </NavLink>

          <NavLink
            to="/admin/banners"
            onClick={closeMobile}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" stroke="currentColor">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
            <span>Hero Banners & Video</span>
          </NavLink>

          <NavLink
            to="/admin/appointments"
            onClick={closeMobile}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" stroke="currentColor">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <span>Appointments</span>
          </NavLink>

          <NavLink
            to="/admin/customers"
            onClick={closeMobile}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" stroke="currentColor">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            <span>Customers</span>
          </NavLink>

          <NavLink
            to="/admin/offers"
            onClick={closeMobile}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" stroke="currentColor">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
            <span>Offers & Coupons</span>
          </NavLink>

          <NavLink
            to="/admin/settings"
            onClick={closeMobile}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" stroke="currentColor">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
            <span>Settings</span>
          </NavLink>

          <Link to="/" target="_blank" className="sidebar-live-link">
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" stroke="currentColor">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              <polyline points="15 3 21 3 21 9" />
              <line x1="10" y1="14" x2="21" y2="3" />
            </svg>
            <span>View Live Store</span>
          </Link>
        </nav>

        <div className="sidebar-footer">
          <div style={{ overflow: 'hidden' }}>
            <div title={user?.email || 'Administrator'}>
              {user?.first_name ? `${user.first_name} ${user.last_name || ''}`.trim() : (user?.email?.split('@')[0] || 'Administrator')}
            </div>
            <div>{(user?.role || 'superadmin').toUpperCase()}</div>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            title="Sign Out"
            className="sidebar-logout"
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="admin-main">
        <Outlet />
      </div>
    </div>
  );
};

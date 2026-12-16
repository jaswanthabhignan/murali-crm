import React from 'react';
import {
  LayoutDashboard,
  MessageCircle,
  Users,
  Truck,
  Wrench,
  ShoppingBag,
  Store,
  Search,
  Plus,
  MapPin,
  Phone,
  Menu,
} from 'lucide-react';

export default function Layout({
  stores,
  selectedStore,
  onSelectStore,
  activeView,
  onNavigate,
  searchQuery,
  onSearchChange,
  counts,
  apiOnline,
  onOpenNewLead,
  onOpenNewTicket,
  onResetDemo,
  mobileNavOpen,
  onToggleMobileNav,
  children,
}) {
  const currentStoreObj = stores.find((s) => s.id === selectedStore);
  const storePhone = currentStoreObj ? currentStoreObj.phone : '+91 861 000 0001';

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'leads', label: 'WhatsApp Leads', icon: MessageCircle, badge: counts.activeLeads, badgeClass: '' },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'orders', label: 'Orders & Installs', icon: Truck, badge: counts.pendingInstalls, badgeClass: 'badge-amber' },
    { id: 'service', label: 'After-Sales Care', icon: Wrench, badge: counts.openTickets, badgeClass: 'badge-rose' },
  ];

  const branchItems = [
    { id: 'catalog', label: 'Product Catalog', icon: ShoppingBag },
    { id: 'stores', label: '4 AP Stores & Team', icon: Store },
  ];

  return (
    <>
      <div className="top-utility-bar">
        <div className="utility-left">
          <span className="utility-label">Your preferred store:</span>
          <div className="store-selector-pill">
            <MapPin size={13} />
            <select
              value={selectedStore}
              onChange={(e) => onSelectStore(e.target.value)}
              aria-label="Filter CRM by store"
            >
              <option value="all">All 4 AP Stores</option>
              {stores.map((store) => (
                <option key={store.id} value={store.id}>
                  {store.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="utility-right">
          <span className="utility-item">
            <Phone size={13} />
            Call Store: {storePhone}
          </span>
          <span className="utility-divider">·</span>
          <span className="utility-item">4 AP Stores · 17 Trusted Brands</span>
          <span className="utility-badge-whatsapp">WhatsApp-First Sales · No Online Payment</span>
        </div>
      </div>

      <header className="main-header">
        <div className="header-left">
          <button
            className="mobile-menu-btn"
            onClick={onToggleMobileNav}
            aria-label="Toggle sidebar menu"
          >
            <Menu size={20} />
          </button>

          <div
            className="brand-lockup"
            onClick={() => onNavigate('dashboard')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && onNavigate('dashboard')}
          >
            <span className="brand-icon-box" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" width="22" height="22">
                <path
                  d="M12 2L14.2 8.8L21 11L14.2 13.2L12 20L9.8 13.2L3 11L9.8 8.8L12 2Z"
                  stroke="#60A5FA"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                  fill="rgba(96,165,250,0.22)"
                />
                <circle cx="18.5" cy="5.5" r="1.2" fill="#93C5FD" />
              </svg>
            </span>
            <span className="brand-text">
              <span className="brand-murali">Murali</span>
              <span className="brand-electronics">Electronics</span>
            </span>
            <span className="brand-crm-tag">CRM</span>
          </div>
        </div>

        <div className="header-search-wrap">
          <Search size={16} className="search-icon" />
          <input
            type="search"
            className="header-search-input"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search leads, customers, phone, SKUs (PAN-S155I), ACs, TVs..."
          />
          {searchQuery && (
            <button
              className="search-clear-btn"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        <div className="header-actions">
          <button className="btn btn-outline btn-sm" onClick={onOpenNewTicket}>
            <Wrench size={15} />
            <span className="hide-sm">Service Ticket</span>
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => onOpenNewLead(null)}>
            <Plus size={15} />
            <span>New WhatsApp Lead</span>
          </button>
        </div>
      </header>

      <div className="app-shell">
        <aside className={`sidebar ${mobileNavOpen ? 'open' : ''}`}>
          <nav className="sidebar-nav" aria-label="Primary Navigation">
            <div className="nav-section-label">Sales &amp; Operations</div>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  className={`nav-item ${activeView === item.id ? 'active' : ''}`}
                  onClick={() => onNavigate(item.id)}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className={`nav-badge ${item.badgeClass}`}>{item.badge}</span>
                  )}
                </button>
              );
            })}

            <div className="nav-section-label">Storefront &amp; Branches</div>
            {branchItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  className={`nav-item ${activeView === item.id ? 'active' : ''}`}
                  onClick={() => onNavigate(item.id)}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="sidebar-footer">
            <div className="store-health-card">
              <div className="health-title">
                <span className={apiOnline ? 'dot-online' : 'dot-offline'} />
                {apiOnline ? 'PostgreSQL API Connected' : 'Backend Disconnected'}
              </div>
              <p className="health-desc">
                FastAPI + PostgreSQL persistence synced with Murali Electronics catalog &amp; 4 AP stores.
              </p>
              <div className="sidebar-footer-actions">
                <button className="btn-link text-danger" onClick={onResetDemo}>
                  Reset Demo Data
                </button>
              </div>
            </div>
          </div>
        </aside>

        {mobileNavOpen && (
          <div className="sidebar-backdrop" onClick={onToggleMobileNav} />
        )}

        <main className="main-content">{children}</main>
      </div>
    </>
  );
}

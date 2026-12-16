import React from 'react';
import {
  MessageCircle,
  IndianRupee,
  CheckCircle2,
  Truck,
  Wrench,
  Sparkles,
} from 'lucide-react';
import { STAGE_MAP, formatINR, getPriorityBadge } from '../utils/format';

export default function DashboardPage({
  dashboard,
  leads,
  orders,
  selectedStore,
  stores,
  onNavigate,
  onSelectLead,
  onOpenNewLead,
}) {
  if (!dashboard) {
    return <div className="empty-state">Loading dashboard analytics from PostgreSQL...</div>;
  }

  const activeStoreName =
    selectedStore === 'all'
      ? 'All 4 Andhra Pradesh Stores'
      : stores.find((s) => s.id === selectedStore)?.name || selectedStore;

  const maxStageCount = Math.max(1, ...dashboard.stage_breakdown.map((s) => s.count));
  const stageColors = {
    new_whatsapp: '#2563eb',
    quote_sent: '#7c3aed',
    store_visit: '#d97706',
    negotiation: '#0ea5e9',
    won: '#16a34a',
  };

  const hotLeads = leads.filter((l) => l.stage !== 'won' && l.stage !== 'lost').slice(0, 5);
  const activeInstalls = orders.filter((o) => o.installation_status !== 'Installed').slice(0, 5);

  return (
    <div>
      <section className="crm-hero-banner">
        <div>
          <div className="hero-pill">
            <Sparkles size={13} />
            4 Stores in Andhra Pradesh · 17 Trusted Brands · {activeStoreName}
          </div>
          <h1 className="hero-title">Storefront &amp; WhatsApp Sales Command Center</h1>
          <p className="hero-desc">
            Track WhatsApp appliance inquiries, issue indicative store quotes, schedule store-team
            deliveries &amp; installations, and manage after-sales warranty care — no online payment,
            real store accountability.
          </p>
        </div>

        <div className="hero-quick-chips">
          <button className="hero-chip" onClick={() => onNavigate('leads')}>
            Open WhatsApp Pipeline
          </button>
          <button className="hero-chip" onClick={() => onNavigate('catalog')}>
            AC &amp; Appliance Catalog
          </button>
          <button className="hero-chip" onClick={() => onOpenNewLead(null)}>
            + Log Store Inquiry
          </button>
        </div>
      </section>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Active WhatsApp Leads</span>
            <span className="kpi-icon-wrap kpi-icon-green">
              <MessageCircle size={17} />
            </span>
          </div>
          <div className="kpi-value">{dashboard.active_leads}</div>
          <div className="kpi-meta">{dashboard.conversion_rate}% lead-to-order conversion</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Open Pipeline Value</span>
            <span className="kpi-icon-wrap kpi-icon-blue">
              <IndianRupee size={17} />
            </span>
          </div>
          <div className="kpi-value">{formatINR(dashboard.pipeline_value)}</div>
          <div className="kpi-meta">Indicative quoted store value</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Confirmed Store Orders</span>
            <span className="kpi-icon-wrap kpi-icon-emerald">
              <CheckCircle2 size={17} />
            </span>
          </div>
          <div className="kpi-value">{dashboard.won_orders_count}</div>
          <div className="kpi-meta">{formatINR(dashboard.confirmed_revenue)} settled at stores</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Pending Installations</span>
            <span className="kpi-icon-wrap kpi-icon-amber">
              <Truck size={17} />
            </span>
          </div>
          <div className="kpi-value">{dashboard.pending_installs}</div>
          <div className="kpi-meta">Store installation teams assigned</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">After-Sales Tickets</span>
            <span className="kpi-icon-wrap kpi-icon-rose">
              <Wrench size={17} />
            </span>
          </div>
          <div className="kpi-value">{dashboard.open_tickets}</div>
          <div className="kpi-meta">Help After You Buy queue</div>
        </div>
      </div>

      <div className="dashboard-grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">WhatsApp Sales Pipeline Funnel</h3>
              <span className="card-subtitle">Live stage breakdown across {activeStoreName}</span>
            </div>
            <button className="btn-link" onClick={() => onNavigate('leads')}>
              View Board →
            </button>
          </div>
          <div className="card-body">
            <div className="funnel-list">
              {dashboard.stage_breakdown.map((item) => {
                const widthPct = Math.round((item.count / maxStageCount) * 100);
                return (
                  <div className="funnel-row" key={item.stage}>
                    <div className="funnel-row-head">
                      <span className="funnel-stage-name">{item.label}</span>
                      <span className="funnel-stage-metrics">
                        {item.count} leads · {formatINR(item.value)}
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${Math.max(widthPct, item.count ? 10 : 0)}%`,
                          background: stageColors[item.stage] || '#2563eb',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Category Demand</h3>
              <span className="card-subtitle">ACs, TVs, Refrigerators &amp; Washers</span>
            </div>
            <button className="btn-link" onClick={() => onNavigate('catalog')}>
              Catalog →
            </button>
          </div>
          <div className="card-body">
            <div className="list-stack">
              {dashboard.category_demand.map((cat) => (
                <div className="list-item-row" key={cat.category}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{cat.category}</div>
                    <div style={{ fontSize: 12, color: 'var(--slate-500)' }}>
                      {cat.leads} inquiries
                    </div>
                  </div>
                  <div style={{ fontWeight: 800, color: 'var(--navy-900)' }}>
                    {formatINR(cat.value)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 18 }}>
        <div className="card-header">
          <div>
            <h3 className="card-title">4 Andhra Pradesh Stores Performance</h3>
            <span className="card-subtitle">Real-time branch pipeline, billing, and installation load</span>
          </div>
          <button className="btn-link" onClick={() => onNavigate('stores')}>
            Manage Stores →
          </button>
        </div>
        <div className="table-wrap">
          <table className="crm-table">
            <thead>
              <tr>
                <th>Store Branch</th>
                <th>Active Leads</th>
                <th>Pipeline Value</th>
                <th>Confirmed Orders</th>
                <th>Store Revenue</th>
                <th>Pending Installs</th>
                <th>Open Tickets</th>
              </tr>
            </thead>
            <tbody>
              {dashboard.store_performance.map((st) => (
                <tr key={st.store_id}>
                  <td>
                    <div style={{ fontWeight: 700 }}>{st.store_name}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--slate-500)' }}>{st.city}</div>
                  </td>
                  <td>
                    <span className="badge badge-blue">{st.active_leads} leads</span>
                  </td>
                  <td style={{ fontWeight: 700 }}>{formatINR(st.pipeline_value)}</td>
                  <td>{st.confirmed_orders}</td>
                  <td style={{ fontWeight: 800, color: 'var(--emerald-600)' }}>
                    {formatINR(st.revenue)}
                  </td>
                  <td>
                    <span className="badge badge-amber">{st.pending_installs} pending</span>
                  </td>
                  <td>
                    <span className="badge badge-rose">{st.open_tickets} open</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="dashboard-grid-equal">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Priority WhatsApp Follow-ups</h3>
            <button className="btn-link" onClick={() => onNavigate('leads')}>
              All Leads →
            </button>
          </div>
          <div className="card-body list-stack">
            {hotLeads.length === 0 ? (
              <div className="empty-state">No open leads in this store view.</div>
            ) : (
              hotLeads.map((lead) => {
                const st = STAGE_MAP[lead.stage] || { label: lead.stage, badge: 'badge-slate' };
                return (
                  <div
                    key={lead.id}
                    className="list-item-row"
                    style={{ cursor: 'pointer' }}
                    onClick={() => onSelectLead(lead)}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontWeight: 700 }}>{lead.customer?.name}</span>
                        <span className={`badge ${getPriorityBadge(lead.priority)}`}>
                          {lead.priority}
                        </span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--slate-500)' }}>
                        {lead.product?.sku || 'General'} · {lead.store?.city} · Follow-up:{' '}
                        {lead.next_followup_at || 'Today'}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 800 }}>{formatINR(lead.quoted_price)}</div>
                      <span className={`badge ${st.badge}`}>{st.label}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Upcoming Store Installations</h3>
            <button className="btn-link" onClick={() => onNavigate('orders')}>
              Installation Tracker →
            </button>
          </div>
          <div className="card-body list-stack">
            {activeInstalls.length === 0 ? (
              <div className="empty-state">All confirmed orders are installed!</div>
            ) : (
              activeInstalls.map((ord) => (
                <div className="list-item-row" key={ord.id}>
                  <div>
                    <div style={{ fontWeight: 700 }}>
                      {ord.customer?.name} · {ord.order_number}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--slate-500)' }}>
                      {ord.product?.name}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--blue-600)', fontWeight: 600 }}>
                      Team: {ord.technician_name} · Date: {ord.installation_date || 'TBD'}
                    </div>
                  </div>
                  <span className="badge badge-amber">{ord.installation_status}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

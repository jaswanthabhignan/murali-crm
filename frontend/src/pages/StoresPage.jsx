import React from 'react';
import { MapPin, Phone, Clock, MessageCircle } from 'lucide-react';
import { formatINR } from '../utils/format';

export default function StoresPage({ stores, dashboard, onSelectStoreScope }) {
  const perfMap = Object.fromEntries(
    (dashboard?.store_performance || []).map((item) => [item.store_id, item])
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">4 Andhra Pradesh Stores &amp; Staff Roster</h1>
          <p className="page-subtitle">
            Real stores, local delivery fleets, installation teams, and WhatsApp store desks.
          </p>
        </div>
      </div>

      <div className="stores-grid">
        {stores.map((store) => {
          const metrics = perfMap[store.id] || {
            active_leads: 0,
            revenue: 0,
            pending_installs: 0,
          };

          return (
            <div className="store-card" key={store.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div>
                  <span className="badge badge-blue" style={{ marginBottom: 6 }}>
                    {store.city} Branch
                  </span>
                  <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>{store.name}</h2>
                </div>
                <button
                  className="btn btn-outline btn-xs"
                  onClick={() => onSelectStoreScope(store.id)}
                >
                  Filter CRM to Store
                </button>
              </div>

              <div style={{ marginTop: 10, fontSize: 13, color: 'var(--slate-600)', display: 'grid', gap: 5 }}>
                <div style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
                  <MapPin size={14} /> {store.address}
                </div>
                <div style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
                  <Phone size={14} /> Store Desk: {store.phone} · Manager: {store.manager_name}
                </div>
                <div style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
                  <Clock size={14} /> {store.timings}
                </div>
              </div>

              <div className="store-stats-row">
                <div>
                  <div className="store-stat-label">Active Leads</div>
                  <div className="store-stat-val">{metrics.active_leads}</div>
                </div>
                <div>
                  <div className="store-stat-label">Store Revenue</div>
                  <div className="store-stat-val" style={{ color: 'var(--emerald-600)' }}>
                    {formatINR(metrics.revenue)}
                  </div>
                </div>
                <div>
                  <div className="store-stat-label">Pending Installs</div>
                  <div className="store-stat-val">{metrics.pending_installs}</div>
                </div>
              </div>

              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--slate-500)', marginBottom: 8 }}>
                Store &amp; Installation Team
              </div>
              <div className="list-stack">
                {(store.staff_roster || []).map((member, idx) => (
                  <div className="list-item-row" key={idx}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13 }}>{member.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--slate-500)' }}>{member.role}</div>
                    </div>
                    <a
                      href={`https://wa.me/${store.whatsapp_number}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-whatsapp btn-xs"
                    >
                      <MessageCircle size={12} />
                      WhatsApp Desk
                    </a>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

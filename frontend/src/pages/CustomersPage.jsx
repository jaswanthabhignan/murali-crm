import React from 'react';
import { Plus, MessageCircle } from 'lucide-react';
import { formatINR } from '../utils/format';

export default function CustomersPage({ customers, stores, onOpenNewCustomer }) {
  const storeNameMap = Object.fromEntries(stores.map((s) => [s.id, s.name]));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Customers Directory</h1>
          <p className="page-subtitle">
            Storefront WhatsApp leads, walk-in buyers, and repeat families across Andhra Pradesh.
          </p>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary btn-sm" onClick={onOpenNewCustomer}>
            <Plus size={15} />
            Add Customer
          </button>
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="crm-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>City &amp; Address</th>
                <th>Preferred Store</th>
                <th>Loyalty Tier</th>
                <th>Orders</th>
                <th>Total Spend</th>
                <th>WhatsApp</th>
              </tr>
            </thead>
            <tbody>
              {customers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="empty-state">
                    No customers found for the current filter.
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{c.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--slate-500)' }}>{c.phone}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{c.city}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--slate-500)' }}>
                        {c.address || '—'}
                      </div>
                    </td>
                    <td>{storeNameMap[c.preferred_store_id] || c.preferred_store_id}</td>
                    <td>
                      <span
                        className={`badge ${
                          c.loyalty_tier === 'VIP Family'
                            ? 'badge-violet'
                            : c.loyalty_tier === 'Repeat Buyer'
                              ? 'badge-emerald'
                              : 'badge-slate'
                        }`}
                      >
                        {c.loyalty_tier}
                      </span>
                    </td>
                    <td>
                      {c.total_orders} orders
                      {c.active_leads_count > 0 && (
                        <span className="badge badge-blue" style={{ marginLeft: 6 }}>
                          {c.active_leads_count} open lead
                        </span>
                      )}
                    </td>
                    <td style={{ fontWeight: 800 }}>{formatINR(c.total_spend)}</td>
                    <td>
                      <a
                        className="btn btn-whatsapp btn-xs"
                        href={`https://wa.me/${c.whatsapp_number}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <MessageCircle size={13} />
                        Chat
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

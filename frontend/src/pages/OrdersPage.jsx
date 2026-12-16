import React, { useState } from 'react';
import { Printer } from 'lucide-react';
import { formatINR } from '../utils/format';

export default function OrdersPage({ orders, onUpdateOrder, onOpenChallan }) {
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = orders.filter((o) =>
    statusFilter === 'all' ? true : o.installation_status === statusFilter
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Confirmed Store Orders &amp; Installation Tracker</h1>
          <p className="page-subtitle">
            Track in-store payments (UPI, Card, EMI) and store-team delivery &amp; installation slots.
          </p>
        </div>
      </div>

      <div className="toolbar-card">
        <div className="filter-pills">
          {['all', 'Scheduled', 'Technician En Route', 'Installed'].map((status) => (
            <button
              key={status}
              className={`filter-pill ${statusFilter === status ? 'active' : ''}`}
              onClick={() => setStatusFilter(status)}
            >
              {status === 'all' ? `All Orders (${orders.length})` : status}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="crm-table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Appliance / SKU</th>
                <th>Store &amp; Settlement</th>
                <th>Delivery Status</th>
                <th>Installation Status</th>
                <th>Technician &amp; Date</th>
                <th>Challan</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="empty-state">
                    No orders match this installation status.
                  </td>
                </tr>
              ) : (
                filtered.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <span className="badge badge-dark">{order.order_number}</span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 700 }}>{order.customer?.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--slate-500)' }}>
                        {order.customer?.phone}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{order.product?.name}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--slate-400)' }}>
                        {order.product?.sku} · Total {formatINR(order.final_price + order.installation_fee)}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{order.store?.city}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--emerald-600)', fontWeight: 600 }}>
                        {order.payment_mode} ({order.payment_status})
                      </div>
                    </td>
                    <td>
                      <select
                        className="select-sm"
                        value={order.delivery_status}
                        onChange={(e) =>
                          onUpdateOrder(order.id, { delivery_status: e.target.value })
                        }
                      >
                        <option>Pending Dispatch</option>
                        <option>Out for Delivery</option>
                        <option>Delivered</option>
                      </select>
                    </td>
                    <td>
                      <select
                        className="select-sm"
                        value={order.installation_status}
                        onChange={(e) =>
                          onUpdateOrder(order.id, { installation_status: e.target.value })
                        }
                      >
                        <option>Unassigned</option>
                        <option>Scheduled</option>
                        <option>Technician En Route</option>
                        <option>Installed</option>
                      </select>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{order.technician_name}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--slate-500)' }}>
                        {order.installation_date || 'Date TBD'}
                      </div>
                    </td>
                    <td>
                      <button
                        className="btn btn-outline btn-xs"
                        onClick={() => onOpenChallan(order)}
                      >
                        <Printer size={13} />
                        Challan
                      </button>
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

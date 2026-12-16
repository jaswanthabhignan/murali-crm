import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { formatDateTime, getPriorityBadge } from '../utils/format';

export default function ServicePage({ tickets, onUpdateTicket, onOpenNewTicket }) {
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = tickets.filter((t) =>
    statusFilter === 'all' ? true : t.status === statusFilter
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">After-Sales Care (&ldquo;Help After You Buy&rdquo;)</h1>
          <p className="page-subtitle">
            Manage post-installation support, preventive AC cleaning, demo requests, and brand warranty claims.
          </p>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary btn-sm" onClick={onOpenNewTicket}>
            <Plus size={15} />
            New Service Ticket
          </button>
        </div>
      </div>

      <div className="toolbar-card">
        <div className="filter-pills">
          {[
            { key: 'all', label: `All Tickets (${tickets.length})` },
            { key: 'open', label: 'Open' },
            { key: 'assigned', label: 'Assigned' },
            { key: 'in_progress', label: 'In Progress' },
            { key: 'resolved', label: 'Resolved' },
          ].map((pill) => (
            <button
              key={pill.key}
              className={`filter-pill ${statusFilter === pill.key ? 'active' : ''}`}
              onClick={() => setStatusFilter(pill.key)}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="crm-table">
            <thead>
              <tr>
                <th>Ticket #</th>
                <th>Customer &amp; Store</th>
                <th>Appliance / Issue</th>
                <th>Priority</th>
                <th>Assigned Technician</th>
                <th>Status</th>
                <th>Resolution Notes</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="empty-state">
                    No service tickets in this filter.
                  </td>
                </tr>
              ) : (
                filtered.map((ticket) => (
                  <tr key={ticket.id}>
                    <td>
                      <span className="badge badge-dark">{ticket.ticket_number}</span>
                      <div style={{ fontSize: 11, color: 'var(--slate-400)', marginTop: 4 }}>
                        {formatDateTime(ticket.created_at)}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 700 }}>{ticket.customer?.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--slate-500)' }}>
                        {ticket.customer?.phone} · {ticket.store?.city}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{ticket.issue_category}</div>
                      <div style={{ fontSize: 12, color: 'var(--slate-600)' }}>
                        {ticket.product?.sku} — {ticket.description}
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${getPriorityBadge(ticket.priority)}`}>
                        {ticket.priority}
                      </span>
                    </td>
                    <td>{ticket.assigned_technician}</td>
                    <td>
                      <select
                        className="select-sm"
                        value={ticket.status}
                        onChange={(e) =>
                          onUpdateTicket(ticket.id, { status: e.target.value })
                        }
                      >
                        <option value="open">Open</option>
                        <option value="assigned">Assigned</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </td>
                    <td style={{ maxWidth: 240, fontSize: 12.5, color: 'var(--slate-600)' }}>
                      {ticket.resolution_notes || 'Pending technician update'}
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

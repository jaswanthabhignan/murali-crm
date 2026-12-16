import React, { useState } from 'react';
import { Plus, MessageCircle } from 'lucide-react';
import { LEAD_STAGES, STAGE_MAP, formatINR, getPriorityBadge } from '../utils/format';

export default function LeadsPage({
  leads,
  onSelectLead,
  onStageChange,
  onOpenNewLead,
}) {
  const [viewMode, setViewMode] = useState('kanban');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [draggedLeadId, setDraggedLeadId] = useState(null);
  const [dragOverStage, setDragOverStage] = useState(null);

  const filteredLeads = leads.filter((l) =>
    priorityFilter === 'all' ? true : l.priority === priorityFilter
  );

  function handleDragStart(leadId) {
    setDraggedLeadId(leadId);
  }

  async function handleDrop(stageKey) {
    setDragOverStage(null);
    if (!draggedLeadId) return;
    const target = leads.find((l) => l.id === draggedLeadId);
    setDraggedLeadId(null);
    if (target && target.stage !== stageKey) {
      await onStageChange(target.id, stageKey);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">WhatsApp Leads &amp; Store Pipeline</h1>
          <p className="page-subtitle">
            Manage storefront WhatsApp inquiries, store demos, and indicative price quotes across AP stores.
          </p>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary btn-sm" onClick={() => onOpenNewLead(null)}>
            <Plus size={15} />
            New WhatsApp Lead
          </button>
        </div>
      </div>

      <div className="toolbar-card">
        <div className="filter-pills">
          {[
            { key: 'all', label: `All Leads (${leads.length})` },
            { key: 'hot', label: 'Hot Leads' },
            { key: 'warm', label: 'Warm' },
            { key: 'normal', label: 'Normal' },
          ].map((pill) => (
            <button
              key={pill.key}
              className={`filter-pill ${priorityFilter === pill.key ? 'active' : ''}`}
              onClick={() => setPriorityFilter(pill.key)}
            >
              {pill.label}
            </button>
          ))}
        </div>

        <div className="toolbar-controls">
          <div className="segmented-toggle">
            <button
              className={`segmented-btn ${viewMode === 'kanban' ? 'active' : ''}`}
              onClick={() => setViewMode('kanban')}
            >
              Kanban Board
            </button>
            <button
              className={`segmented-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
            >
              Table View
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'kanban' ? (
        <div className="kanban-board">
          {LEAD_STAGES.map((stage) => {
            const colLeads = filteredLeads.filter((l) => l.stage === stage.key);
            const colValue = colLeads.reduce((sum, l) => sum + (l.quoted_price || 0), 0);

            return (
              <div
                key={stage.key}
                className={`kanban-col ${dragOverStage === stage.key ? 'drag-over' : ''}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverStage(stage.key);
                }}
                onDragLeave={() => setDragOverStage(null)}
                onDrop={() => handleDrop(stage.key)}
              >
                <div className="kanban-col-header">
                  <div className="kanban-col-title">
                    <span className="stage-dot" style={{ background: stage.color }} />
                    <span>{stage.label}</span>
                  </div>
                  <span className="kanban-col-meta">
                    {colLeads.length} · {formatINR(colValue)}
                  </span>
                </div>

                <div className="kanban-cards">
                  {colLeads.length === 0 ? (
                    <div
                      style={{
                        textAlign: 'center',
                        padding: '24px 10px',
                        fontSize: 12,
                        color: 'var(--slate-400)',
                      }}
                    >
                      Drop lead here
                    </div>
                  ) : (
                    colLeads.map((lead) => (
                      <div
                        key={lead.id}
                        className="lead-card"
                        draggable
                        onDragStart={() => handleDragStart(lead.id)}
                        onClick={() => onSelectLead(lead)}
                      >
                        <div className="lead-card-top">
                          <div>
                            <div className="lead-name">{lead.customer?.name}</div>
                            <div className="lead-sku">{lead.lead_code}</div>
                          </div>
                          <span className={`badge ${getPriorityBadge(lead.priority)}`}>
                            {lead.priority}
                          </span>
                        </div>

                        <div className="lead-product">
                          {lead.product?.name || 'General Appliance Inquiry'}
                        </div>
                        {lead.product && (
                          <div className="lead-sku">SKU {lead.product.sku}</div>
                        )}

                        <div className="lead-price-row">
                          <span className="lead-price">{formatINR(lead.quoted_price)}</span>
                          <span className="lead-store-tag">{lead.store?.city}</span>
                        </div>

                        <div className="lead-card-footer">
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <MessageCircle size={12} color="#16a34a" />
                            {lead.source}
                          </span>
                          <span>{lead.assigned_to}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table className="crm-table">
              <thead>
                <tr>
                  <th>Lead ID</th>
                  <th>Customer</th>
                  <th>Product / SKU</th>
                  <th>Store</th>
                  <th>Stage</th>
                  <th>Quoted Price</th>
                  <th>Priority</th>
                  <th>Executive</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeads.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="empty-state">
                      No matching leads found.
                    </td>
                  </tr>
                ) : (
                  filteredLeads.map((lead) => {
                    const st = STAGE_MAP[lead.stage] || { label: lead.stage, badge: 'badge-slate' };
                    return (
                      <tr
                        key={lead.id}
                        className="clickable-row"
                        onClick={() => onSelectLead(lead)}
                      >
                        <td>
                          <span className="badge badge-dark">{lead.lead_code}</span>
                        </td>
                        <td>
                          <div style={{ fontWeight: 700 }}>{lead.customer?.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--slate-500)' }}>
                            {lead.customer?.phone}
                          </div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{lead.product?.name || '—'}</div>
                          <div style={{ fontSize: 11.5, color: 'var(--slate-400)' }}>
                            {lead.product?.sku || ''}
                          </div>
                        </td>
                        <td>{lead.store?.city}</td>
                        <td>
                          <span className={`badge ${st.badge}`}>{st.label}</span>
                        </td>
                        <td style={{ fontWeight: 800 }}>{formatINR(lead.quoted_price)}</td>
                        <td>
                          <span className={`badge ${getPriorityBadge(lead.priority)}`}>
                            {lead.priority}
                          </span>
                        </td>
                        <td>{lead.assigned_to}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

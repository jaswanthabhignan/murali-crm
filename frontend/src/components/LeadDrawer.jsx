import React, { useEffect, useState } from 'react';
import { MessageCircle, Copy, ExternalLink, CheckCircle2, Trash2, Send } from 'lucide-react';
import {
  LEAD_STAGES,
  buildWhatsAppQuoteText,
  formatDateTime,
  formatINR,
  getPriorityBadge,
} from '../utils/format';

export default function LeadDrawer({
  lead,
  onClose,
  onUpdateLead,
  onAddActivity,
  onConvertLead,
  onDeleteLead,
  onToast,
}) {
  const [stage, setStage] = useState('');
  const [priority, setPriority] = useState('warm');
  const [quotedPrice, setQuotedPrice] = useState(0);
  const [installFee, setInstallFee] = useState(0);
  const [discountNote, setDiscountNote] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [whatsappMsg, setWhatsappMsg] = useState('');
  const [activityType, setActivityType] = useState('call');
  const [activityText, setActivityText] = useState('');
  const [showConvert, setShowConvert] = useState(false);
  const [paymentMode, setPaymentMode] = useState('In-Store UPI');
  const [installDate, setInstallDate] = useState(
    new Date(Date.now() + 86400000).toISOString().slice(0, 10)
  );
  const [technicianName, setTechnicianName] = useState('Store Installation Team');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!lead) return;
    setStage(lead.stage);
    setPriority(lead.priority);
    setQuotedPrice(lead.quoted_price || 0);
    setInstallFee(lead.installation_fee || 0);
    setDiscountNote(lead.discount_note || '');
    setAssignedTo(lead.assigned_to || '');
    setWhatsappMsg(buildWhatsAppQuoteText(lead));
    setShowConvert(false);
  }, [lead]);

  if (!lead) return null;

  const mrp = lead.product?.mrp || 0;
  const savings = mrp > quotedPrice ? mrp - quotedPrice : 0;

  async function handleSaveChanges(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await onUpdateLead(lead.id, {
        stage,
        priority,
        quoted_price: Number(quotedPrice),
        installation_fee: Number(installFee),
        discount_note: discountNote,
        assigned_to: assignedTo,
      });
      onToast('Lead details saved to PostgreSQL');
    } finally {
      setSaving(false);
    }
  }

  async function handleCopyQuote() {
    try {
      await navigator.clipboard.writeText(whatsappMsg);
      onToast('WhatsApp store quote copied to clipboard');
    } catch {
      onToast('Copy failed — please select text manually');
    }
  }

  async function handleOpenWhatsApp() {
    const waNumber = lead.customer?.whatsapp_number || '918610000001';
    const url = `https://wa.me/${waNumber}?text=${encodeURIComponent(whatsappMsg)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    await onAddActivity(lead.id, {
      activity_type: 'whatsapp',
      message: `Sent WhatsApp quote (${formatINR(quotedPrice)}) via Store Desk.`,
      created_by: assignedTo || 'Store Desk',
    });
  }

  async function handleLogActivity(e) {
    e.preventDefault();
    if (!activityText.trim()) return;
    await onAddActivity(lead.id, {
      activity_type: activityType,
      message: activityText.trim(),
      created_by: assignedTo || 'Store Executive',
    });
    setActivityText('');
  }

  async function handleConvertSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await onConvertLead(lead.id, {
        final_price: Number(quotedPrice),
        installation_fee: Number(installFee),
        payment_mode: paymentMode,
        payment_status: paymentMode.includes('EMI') ? 'EMI Approved' : 'Paid at Store',
        installation_date: installDate,
        technician_name: technicianName,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="drawer-overlay" onClick={onClose} />
      <aside className="detail-drawer" aria-label="Lead Details">
        <div className="drawer-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span className="badge badge-dark">{lead.lead_code}</span>
              <span className={`badge ${getPriorityBadge(lead.priority)}`}>
                {lead.priority.toUpperCase()}
              </span>
              <span className="badge badge-slate">{lead.source}</span>
            </div>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>
              {lead.customer?.name}
            </h2>
            <div style={{ fontSize: 12.5, color: 'var(--slate-500)', marginTop: 2 }}>
              {lead.customer?.phone} · {lead.customer?.city} · {lead.store?.name}
            </div>
          </div>
          <button className="close-btn" onClick={onClose} aria-label="Close drawer">
            ×
          </button>
        </div>

        <div className="drawer-body">
          {/* Product & Quote Calculator */}
          <div className="quote-calc-box">
            <div>
              <div className="quote-calc-label">Catalog MRP</div>
              <div className="quote-calc-val">{mrp ? formatINR(mrp) : '—'}</div>
            </div>
            <div>
              <div className="quote-calc-label">Quoted Store Price</div>
              <div className="quote-calc-val" style={{ color: 'var(--blue-600)' }}>
                {formatINR(quotedPrice)}
              </div>
            </div>
            <div>
              <div className="quote-calc-label">Customer Saves</div>
              <div className="quote-calc-val" style={{ color: 'var(--emerald-600)' }}>
                {savings > 0 ? formatINR(savings) : '—'}
              </div>
            </div>
          </div>

          {lead.product && (
            <div className="list-item-row">
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--slate-400)' }}>
                  {lead.product.model_code} · SKU {lead.product.sku}
                </div>
                <div style={{ fontWeight: 700, fontSize: 13.5 }}>{lead.product.name}</div>
              </div>
              <span className="badge badge-blue">{lead.product.brand}</span>
            </div>
          )}

          {/* WhatsApp Quote Composer */}
          <div className="whatsapp-box">
            <div className="whatsapp-box-title">
              <MessageCircle size={15} />
              WhatsApp Store Quote Composer (No Online Payment)
            </div>
            <textarea
              className="whatsapp-preview-text"
              value={whatsappMsg}
              onChange={(e) => setWhatsappMsg(e.target.value)}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-whatsapp btn-xs" onClick={handleOpenWhatsApp}>
                <ExternalLink size={13} />
                Send via WhatsApp
              </button>
              <button type="button" className="btn btn-outline btn-xs" onClick={handleCopyQuote}>
                <Copy size={13} />
                Copy Quote Text
              </button>
            </div>
          </div>

          {/* Edit Lead Form */}
          <form onSubmit={handleSaveChanges} className="form-grid">
            <div className="form-group">
              <label className="form-label">Pipeline Stage</label>
              <select
                className="form-control"
                value={stage}
                onChange={(e) => setStage(e.target.value)}
              >
                {LEAD_STAGES.map((st) => (
                  <option key={st.key} value={st.key}>
                    {st.label}
                  </option>
                ))}
                <option value="lost">Closed Lost</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Priority</label>
              <select
                className="form-control"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="hot">Hot (Immediate)</option>
                <option value="warm">Warm (This Week)</option>
                <option value="normal">Normal</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Quoted Price (₹)</label>
              <input
                type="number"
                className="form-control"
                value={quotedPrice}
                onChange={(e) => setQuotedPrice(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Installation Fee (₹)</label>
              <input
                type="number"
                className="form-control"
                value={installFee}
                onChange={(e) => setInstallFee(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Assigned Executive</label>
              <input
                type="text"
                className="form-control"
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Store Offer / Terms</label>
              <input
                type="text"
                className="form-control"
                value={discountNote}
                onChange={(e) => setDiscountNote(e.target.value)}
              />
            </div>

            <div className="form-group full" style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>

          {/* Convert to Confirmed Store Order */}
          {lead.stage !== 'won' && (
            <div className="card" style={{ borderColor: '#bbf7d0' }}>
              <div className="card-header" style={{ background: 'var(--whatsapp-50)' }}>
                <span className="card-title" style={{ color: '#166534', fontSize: 13.5 }}>
                  Convert to Confirmed Store Order &amp; Installation
                </span>
                <button
                  type="button"
                  className="btn btn-whatsapp btn-xs"
                  onClick={() => setShowConvert((v) => !v)}
                >
                  <CheckCircle2 size={13} />
                  {showConvert ? 'Cancel' : 'Convert Order'}
                </button>
              </div>
              {showConvert && (
                <form onSubmit={handleConvertSubmit} className="card-body form-grid">
                  <div className="form-group">
                    <label className="form-label">In-Store Payment Mode</label>
                    <select
                      className="form-control"
                      value={paymentMode}
                      onChange={(e) => setPaymentMode(e.target.value)}
                    >
                      <option>In-Store UPI</option>
                      <option>In-Store Card</option>
                      <option>Cash on Delivery</option>
                      <option>Bajaj Finserv EMI</option>
                      <option>HDFC EasyEMI</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Installation Date</label>
                    <input
                      type="date"
                      className="form-control"
                      value={installDate}
                      onChange={(e) => setInstallDate(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group full">
                    <label className="form-label">Assigned Store Installation Team</label>
                    <input
                      type="text"
                      className="form-control"
                      value={technicianName}
                      onChange={(e) => setTechnicianName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group full" style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
                    <button type="submit" className="btn btn-whatsapp btn-sm" disabled={saving}>
                      Confirm Order &amp; Schedule Install
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Activity Log */}
          <div>
            <h4 style={{ margin: '0 0 10px', fontSize: 13.5 }}>Activity Timeline</h4>
            <form onSubmit={handleLogActivity} style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
              <select
                className="select-sm"
                value={activityType}
                onChange={(e) => setActivityType(e.target.value)}
              >
                <option value="call">Phone Call</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="store_visit">Store Visit</option>
                <option value="note">Note</option>
              </select>
              <input
                type="text"
                className="form-control"
                style={{ flex: 1 }}
                placeholder="Log customer call, EMI preference, or installation note..."
                value={activityText}
                onChange={(e) => setActivityText(e.target.value)}
              />
              <button type="submit" className="btn btn-dark btn-sm">
                <Send size={13} />
              </button>
            </form>

            <div className="timeline-list">
              {(lead.activities || []).length === 0 ? (
                <div style={{ fontSize: 12.5, color: 'var(--slate-400)' }}>
                  No activity logged yet.
                </div>
              ) : (
                lead.activities.map((act) => (
                  <div key={act.id} className="timeline-item">
                    <div className="timeline-meta">
                      {act.activity_type.toUpperCase()} · {act.created_by} ·{' '}
                      {formatDateTime(act.created_at)}
                    </div>
                    <div className="timeline-text">{act.message}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="drawer-footer">
          <button
            type="button"
            className="btn btn-danger-outline btn-xs"
            onClick={() => onDeleteLead(lead.id)}
          >
            <Trash2 size={13} />
            Delete Lead
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>
            Done
          </button>
        </div>
      </aside>
    </>
  );
}

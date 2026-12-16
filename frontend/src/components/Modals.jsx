import React, { useEffect, useState } from 'react';
import { Printer } from 'lucide-react';
import { formatINR } from '../utils/format';

export function NewLeadModal({
  open,
  stores,
  products,
  customers,
  defaultStore,
  defaultProduct,
  onClose,
  onSubmit,
}) {
  const [customerMode, setCustomerMode] = useState('new');
  const [customerId, setCustomerId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerCity, setCustomerCity] = useState('Nellore');
  const [storeId, setStoreId] = useState('nellore');
  const [productId, setProductId] = useState('');
  const [source, setSource] = useState('WhatsApp Storefront');
  const [priority, setPriority] = useState('hot');
  const [quotedPrice, setQuotedPrice] = useState('');
  const [installFee, setInstallFee] = useState('1200');
  const [assignedTo, setAssignedTo] = useState('Store Desk');
  const [discountNote, setDiscountNote] = useState('Indicative store offer');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    const initialStore = defaultStore && defaultStore !== 'all' ? defaultStore : 'nellore';
    setStoreId(initialStore);
    const stObj = stores.find((s) => s.id === initialStore);
    if (stObj) setCustomerCity(stObj.city);

    const targetProd = defaultProduct || products[0];
    if (targetProd) {
      setProductId(String(targetProd.id));
      setQuotedPrice(String(targetProd.store_price));
      setInstallFee(String(targetProd.default_install_fee || 0));
    }
    if (customers.length > 0) setCustomerId(String(customers[0].id));
  }, [open, defaultStore, defaultProduct, stores, products, customers]);

  if (!open) return null;

  function handleProductChange(idStr) {
    setProductId(idStr);
    const prod = products.find((p) => String(p.id) === idStr);
    if (prod) {
      setQuotedPrice(String(prod.store_price));
      setInstallFee(String(prod.default_install_fee || 0));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        store_id: storeId,
        product_id: productId ? Number(productId) : null,
        source,
        priority,
        quoted_price: Number(quotedPrice || 0),
        installation_fee: Number(installFee || 0),
        discount_note: discountNote,
        assigned_to: assignedTo,
        notes,
        next_followup_at: 'Today 5:00 PM',
      };
      if (customerMode === 'existing' && customerId) {
        payload.customer_id = Number(customerId);
      } else {
        payload.customer_name = customerName;
        payload.customer_phone = customerPhone;
        payload.customer_city = customerCity;
      }
      await onSubmit(payload);
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">New WhatsApp / Store Lead</h3>
          <button className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body form-grid">
            <div className="form-group full">
              <div className="segmented-toggle" style={{ width: 'fit-content' }}>
                <button
                  type="button"
                  className={`segmented-btn ${customerMode === 'new' ? 'active' : ''}`}
                  onClick={() => setCustomerMode('new')}
                >
                  New Customer
                </button>
                <button
                  type="button"
                  className={`segmented-btn ${customerMode === 'existing' ? 'active' : ''}`}
                  onClick={() => setCustomerMode('existing')}
                >
                  Existing Customer
                </button>
              </div>
            </div>

            {customerMode === 'existing' ? (
              <div className="form-group full">
                <label className="form-label">Select Customer</label>
                <select
                  className="form-control"
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.phone}) — {c.city}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <>
                <div className="form-group">
                  <label className="form-label">Customer Name</label>
                  <input
                    className="form-control"
                    required
                    placeholder="e.g. Mahesh Babu"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">WhatsApp / Phone</label>
                  <input
                    className="form-control"
                    required
                    placeholder="+91 98480 00000"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label className="form-label">AP Store Branch</label>
              <select
                className="form-control"
                value={storeId}
                onChange={(e) => setStoreId(e.target.value)}
              >
                {stores.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Lead Source</label>
              <select
                className="form-control"
                value={source}
                onChange={(e) => setSource(e.target.value)}
              >
                <option>WhatsApp Storefront</option>
                <option>Store Walk-in</option>
                <option>Phone Call</option>
                <option>Referral</option>
              </select>
            </div>

            <div className="form-group full">
              <label className="form-label">Product / Model</label>
              <select
                className="form-control"
                value={productId}
                onChange={(e) => handleProductChange(e.target.value)}
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    [{p.sku}] {p.name} — {formatINR(p.store_price)}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Quoted Store Price (₹)</label>
              <input
                type="number"
                className="form-control"
                required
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
              <label className="form-label">Priority</label>
              <select
                className="form-control"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="hot">Hot (Ready to Buy)</option>
                <option value="warm">Warm</option>
                <option value="normal">Normal</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Assign Executive</label>
              <input
                className="form-control"
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
              />
            </div>

            <div className="form-group full">
              <label className="form-label">Store Discount / Notes</label>
              <input
                className="form-control"
                value={discountNote}
                onChange={(e) => setDiscountNote(e.target.value)}
                placeholder="e.g. Festive ₹500 store discount + free copper pipe 3m"
              />
            </div>

            <div className="form-group full">
              <label className="form-label">Customer Requirement</label>
              <textarea
                className="form-control"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Room size, installation timing, EMI inquiry..."
              />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Creating...' : 'Create Lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function NewCustomerModal({ open, stores, defaultStore, onClose, onSubmit }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Nellore');
  const [address, setAddress] = useState('');
  const [preferredStoreId, setPreferredStoreId] = useState('nellore');
  const [loyaltyTier, setLoyaltyTier] = useState('Standard');

  useEffect(() => {
    if (!open) return;
    const st = defaultStore && defaultStore !== 'all' ? defaultStore : 'nellore';
    setPreferredStoreId(st);
    const stObj = stores.find((s) => s.id === st);
    if (stObj) setCity(stObj.city);
  }, [open, defaultStore, stores]);

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    await onSubmit({
      name,
      phone,
      email: email || null,
      city,
      address,
      preferred_store_id: preferredStoreId,
      loyalty_tier: loyaltyTier,
    });
    setName('');
    setPhone('');
    setEmail('');
    setAddress('');
    onClose();
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">Add Customer Profile</h3>
          <button className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body form-grid">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-control" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Phone / WhatsApp</label>
              <input className="form-control" required value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Preferred AP Store</label>
              <select
                className="form-control"
                value={preferredStoreId}
                onChange={(e) => setPreferredStoreId(e.target.value)}
              >
                {stores.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">City</label>
              <input className="form-control" required value={city} onChange={(e) => setCity(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Loyalty Tier</label>
              <select className="form-control" value={loyaltyTier} onChange={(e) => setLoyaltyTier(e.target.value)}>
                <option>Standard</option>
                <option>Repeat Buyer</option>
                <option>VIP Family</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Email (Optional)</label>
              <input className="form-control" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="form-group full">
              <label className="form-label">Delivery Address</label>
              <input className="form-control" value={address} onChange={(e) => setAddress(e.target.value)} />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Customer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function NewTicketModal({ open, stores, customers, products, onClose, onSubmit }) {
  const [customerId, setCustomerId] = useState('');
  const [storeId, setStoreId] = useState('nellore');
  const [productId, setProductId] = useState('');
  const [issueCategory, setIssueCategory] = useState('Installation Follow-up');
  const [priority, setPriority] = useState('normal');
  const [assignedTech, setAssignedTech] = useState('Ramesh & Babu');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (!open) return;
    if (customers[0]) setCustomerId(String(customers[0].id));
    if (products[0]) setProductId(String(products[0].id));
  }, [open, customers, products]);

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    await onSubmit({
      customer_id: Number(customerId),
      store_id: storeId,
      product_id: Number(productId),
      issue_category: issueCategory,
      priority,
      assigned_technician: assignedTech,
      description,
    });
    setDescription('');
    onClose();
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">New After-Sales Service Ticket</h3>
          <button className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body form-grid">
            <div className="form-group">
              <label className="form-label">Customer</label>
              <select className="form-control" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.city})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Store Branch</label>
              <select className="form-control" value={storeId} onChange={(e) => setStoreId(e.target.value)}>
                {stores.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group full">
              <label className="form-label">Appliance / SKU</label>
              <select className="form-control" value={productId} onChange={(e) => setProductId(e.target.value)}>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    [{p.sku}] {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Issue Category</label>
              <select
                className="form-control"
                value={issueCategory}
                onChange={(e) => setIssueCategory(e.target.value)}
              >
                <option>Installation Follow-up</option>
                <option>Cooling / Performance</option>
                <option>Free Preventive Service</option>
                <option>Warranty Claim</option>
                <option>Wall Mount / Demo</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select className="form-control" value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="normal">Normal</option>
              </select>
            </div>
            <div className="form-group full">
              <label className="form-label">Assigned Store Technician</label>
              <input
                className="form-control"
                value={assignedTech}
                onChange={(e) => setAssignedTech(e.target.value)}
              />
            </div>
            <div className="form-group full">
              <label className="form-label">Issue Description</label>
              <textarea
                className="form-control"
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe customer issue, warranty claim, or service request..."
              />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Create Ticket
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function EditProductModal({ product, stores, onClose, onSave }) {
  const [storePrice, setStorePrice] = useState(0);
  const [mrp, setMrp] = useState(0);
  const [isPriceDrop, setIsPriceDrop] = useState(false);
  const [stockByStore, setStockByStore] = useState({});

  useEffect(() => {
    if (!product) return;
    setStorePrice(product.store_price);
    setMrp(product.mrp);
    setIsPriceDrop(Boolean(product.is_price_drop));
    setStockByStore({ ...(product.stock_by_store || {}) });
  }, [product]);

  if (!product) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    await onSave(product.id, {
      store_price: Number(storePrice),
      mrp: Number(mrp),
      is_price_drop: isPriceDrop,
      stock_by_store: stockByStore,
    });
    onClose();
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">Edit Store Pricing &amp; Stock — {product.sku}</h3>
          <button className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body form-grid">
            <div className="form-group full">
              <div style={{ fontWeight: 700 }}>{product.name}</div>
            </div>
            <div className="form-group">
              <label className="form-label">Indicative Store Price (₹)</label>
              <input
                type="number"
                className="form-control"
                value={storePrice}
                onChange={(e) => setStorePrice(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">MRP (₹)</label>
              <input
                type="number"
                className="form-control"
                value={mrp}
                onChange={(e) => setMrp(e.target.value)}
              />
            </div>
            <div className="form-group full">
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={isPriceDrop}
                  onChange={(e) => setIsPriceDrop(e.target.checked)}
                />
                <span className="form-label">Show green &ldquo;Price Drop&rdquo; storefront badge</span>
              </label>
            </div>
            {stores.map((st) => (
              <div className="form-group" key={st.id}>
                <label className="form-label">Stock — {st.city}</label>
                <input
                  type="number"
                  min={0}
                  className="form-control"
                  value={stockByStore[st.id] ?? 0}
                  onChange={(e) =>
                    setStockByStore((prev) => ({
                      ...prev,
                      [st.id]: Number(e.target.value || 0),
                    }))
                  }
                />
              </div>
            ))}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Update Storefront Catalog
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ChallanModal({ order, onClose }) {
  if (!order) return null;
  const totalPayable = (order.final_price || 0) + (order.installation_fee || 0);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header no-print">
          <h3 className="modal-title">Store Order &amp; Installation Challan</h3>
          <button className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="modal-body">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 18, fontWeight: 800 }}>
                Murali <span style={{ color: 'var(--blue-600)' }}>Electronics</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--slate-500)' }}>{order.store?.name}</div>
              <div style={{ fontSize: 12, color: 'var(--slate-500)' }}>{order.store?.phone}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span className="badge badge-dark">{order.order_number}</span>
              <div style={{ fontSize: 12, color: 'var(--slate-500)', marginTop: 4 }}>
                Install Date: {order.installation_date || 'Scheduled'}
              </div>
            </div>
          </div>

          <div className="list-item-row" style={{ marginBottom: 14 }}>
            <div>
              <div style={{ fontWeight: 700 }}>{order.customer?.name}</div>
              <div style={{ fontSize: 12, color: 'var(--slate-600)' }}>
                {order.customer?.phone} · {order.customer?.address || order.customer?.city}
              </div>
            </div>
            <span className="badge badge-green">{order.payment_mode}</span>
          </div>

          <table className="crm-table" style={{ marginBottom: 14 }}>
            <thead>
              <tr>
                <th>Item &amp; SKU</th>
                <th>Warranty</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <div style={{ fontWeight: 700 }}>{order.product?.name}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--slate-500)' }}>
                    SKU: {order.product?.sku} · Serial: {order.serial_number || 'Assign on Dispatch'}
                  </div>
                </td>
                <td style={{ fontSize: 12 }}>{order.product?.warranty_summary}</td>
                <td style={{ textAlign: 'right', fontWeight: 700 }}>
                  {formatINR(order.final_price)}
                </td>
              </tr>
              <tr>
                <td colSpan={2}>Store Team Delivery &amp; Installation ({order.technician_name})</td>
                <td style={{ textAlign: 'right', fontWeight: 700 }}>
                  {order.installation_fee > 0 ? formatINR(order.installation_fee) : 'FREE'}
                </td>
              </tr>
              <tr>
                <td colSpan={2} style={{ fontWeight: 800 }}>
                  Total Store Settlement ({order.payment_status})
                </td>
                <td style={{ textAlign: 'right', fontWeight: 800, fontSize: 16 }}>
                  {formatINR(totalPayable)}
                </td>
              </tr>
            </tbody>
          </table>

          <div style={{ fontSize: 11.5, color: 'var(--slate-500)' }}>
            Murali Electronics — Genuine Brands · Real Store Support · Help After You Buy.
          </div>
        </div>
        <div className="modal-footer no-print">
          <button className="btn btn-outline" onClick={onClose}>
            Close
          </button>
          <button className="btn btn-primary" onClick={() => window.print()}>
            <Printer size={15} />
            Print Challan
          </button>
        </div>
      </div>
    </div>
  );
}

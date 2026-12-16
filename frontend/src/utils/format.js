export const LEAD_STAGES = [
  { key: 'new_whatsapp', label: 'New WhatsApp', color: '#2563eb', badge: 'badge-blue' },
  { key: 'quote_sent', label: 'Quote Sent', color: '#7c3aed', badge: 'badge-violet' },
  { key: 'store_visit', label: 'Store Visit / Demo', color: '#d97706', badge: 'badge-amber' },
  { key: 'negotiation', label: 'Discount & EMI', color: '#0ea5e9', badge: 'badge-blue' },
  { key: 'won', label: 'Confirmed Order', color: '#16a34a', badge: 'badge-green' },
];

export const STAGE_MAP = Object.fromEntries(LEAD_STAGES.map((s) => [s.key, s]));

export function formatINR(amount) {
  const num = Number(amount || 0);
  return '₹' + num.toLocaleString('en-IN');
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function buildWhatsAppQuoteText(lead) {
  const customerName = lead.customer?.name || 'Sir/Madam';
  const storeName = lead.store?.name || 'Murali Electronics';
  const storePhone = lead.store?.phone || '+91 861 000 0001';
  const productName = lead.product?.name || 'Home Appliance';
  const sku = lead.product?.sku || '';
  const mrp = lead.product?.mrp ? formatINR(lead.product.mrp) : '';
  const quoted = formatINR(lead.quoted_price);
  const installText =
    lead.installation_fee > 0
      ? `${formatINR(lead.installation_fee)} (standard store team installation)`
      : 'Free installation by our store team';

  return (
    `Hello ${customerName}, greetings from Murali Electronics (${storeName})!\n\n` +
    `Thank you for your inquiry on *${productName}*${sku ? ` (SKU: ${sku})` : ''}.\n` +
    `• Store Offer Price: *${quoted}*${mrp ? ` (MRP ${mrp})` : ''}\n` +
    `• Installation: ${installText}\n` +
    `• Note: ${lead.discount_note || 'No online payment needed — pay at store via UPI / Card / EMI'}\n\n` +
    `Visit us or reply here to book your delivery & installation slot. Store Desk: ${storePhone}`
  );
}

export function getPriorityBadge(priority) {
  if (priority === 'hot' || priority === 'urgent') return 'badge-rose';
  if (priority === 'warm' || priority === 'high') return 'badge-amber';
  return 'badge-slate';
}

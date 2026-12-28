const express = require('express');
const crypto = require('crypto');
const QRCode = require('qrcode');
const db = require('../db');

const router = express.Router();

// STUB: replace for production with WhatsApp Business API (Meta Cloud API or Twilio).
// Real integration requires an approved WhatsApp business account, a verified
// number, and either a template message or a session message within the 24h window.
async function sendWhatsAppMessage(phone, qrDataUrl, ticketId) {
  console.log(`[MOCK WHATSAPP] Would send ticket QR to ${phone} (ticket ${ticketId})`);
  console.log(`[MOCK WHATSAPP] QR payload length: ${qrDataUrl.length} chars (data URL PNG)`);
}

// Registration + create pending ticket row.
router.post('/pay', (req, res) => {
  const { name, phone, amount } = req.body;
  if (!name || !phone) {
    return res.status(400).json({ error: 'name and phone are required' });
  }
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  db.prepare(`
    INSERT INTO tickets (id, registration_name, phone_number, amount_paid, payment_status, ticket_status, created_at)
    VALUES (?, ?, ?, ?, 'pending', 'unused', ?)
  `).run(id, name, phone, Number(amount) || 0, createdAt);
  res.json({ ticketId: id });
});

// STUB: this endpoint stands in for a real payment gateway webhook.
// In production, a gateway (Razorpay/Cashfree/Stripe) POSTs here after a successful
// charge, and you must verify the request signature (HMAC over the raw body using
// a shared webhook secret) before trusting it. Do not update payment_status without
// signature verification in a real deployment.
router.post('/payment-webhook', async (req, res) => {
  const { ticketId } = req.body;
  const ticket = db.prepare('SELECT * FROM tickets WHERE id = ?').get(ticketId);
  if (!ticket) return res.status(404).json({ error: 'ticket not found' });

  if (ticket.payment_status !== 'paid') {
    db.prepare(`UPDATE tickets SET payment_status = 'paid' WHERE id = ?`).run(ticketId);
  }

  const qrDataUrl = await QRCode.toDataURL(ticketId, { width: 320, margin: 2 });
  await sendWhatsAppMessage(ticket.phone_number, qrDataUrl, ticketId);

  res.json({ ticketId, qrDataUrl });
});

module.exports = router;

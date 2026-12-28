const express = require('express');
const QRCode = require('qrcode');
const db = require('../db');

const router = express.Router();

router.get('/tickets', (req, res) => {
  // NOTE: no auth here. Before any real deployment, put this behind a login.
  const rows = db.prepare(`
    SELECT id, registration_name, phone_number, amount_paid,
           payment_status, ticket_status, created_at, used_at
    FROM tickets
    ORDER BY created_at DESC
  `).all();
  res.json(rows);
});

router.get('/tickets/:id', async (req, res) => {
  const ticket = db.prepare('SELECT * FROM tickets WHERE id = ?').get(req.params.id);
  if (!ticket) return res.status(404).json({ error: 'ticket not found' });
  const qrDataUrl = await QRCode.toDataURL(ticket.id, { width: 320, margin: 2 });
  res.json({ ticket, qrDataUrl });
});

module.exports = router;

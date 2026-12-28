const express = require('express');
const db = require('../db');

const router = express.Router();

router.post('/validate', (req, res) => {
  const { ticketId } = req.body;
  if (!ticketId) return res.status(400).json({ status: 'error', message: 'ticketId required' });

  const ticket = db.prepare('SELECT * FROM tickets WHERE id = ?').get(ticketId);
  if (!ticket) {
    return res.json({ status: 'invalid', message: 'Ticket not found' });
  }
  if (ticket.payment_status !== 'paid') {
    return res.json({ status: 'unpaid', message: 'Payment not completed for this ticket' });
  }
  if (ticket.ticket_status === 'used') {
    return res.json({
      status: 'used',
      message: 'Already used',
      name: ticket.registration_name,
      used_at: ticket.used_at,
    });
  }

  const usedAt = new Date().toISOString();
  db.prepare(`UPDATE tickets SET ticket_status = 'used', used_at = ? WHERE id = ?`).run(usedAt, ticketId);
  res.json({
    status: 'approved',
    message: 'Entry approved',
    name: ticket.registration_name,
    used_at: usedAt,
  });
});

module.exports = router;

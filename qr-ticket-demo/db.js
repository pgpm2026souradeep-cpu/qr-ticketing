const path = require('path');
const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = new DatabaseSync(path.join(dataDir, 'tickets.db'));
db.exec(`PRAGMA journal_mode = WAL;`);

db.exec(`
  CREATE TABLE IF NOT EXISTS tickets (
    id TEXT PRIMARY KEY,
    registration_name TEXT,
    phone_number TEXT,
    amount_paid INTEGER,
    payment_status TEXT,
    ticket_status TEXT,
    created_at TEXT,
    used_at TEXT
  );
`);

module.exports = db;

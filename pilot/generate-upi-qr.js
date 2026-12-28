const QRCode = require('qrcode');
const path = require('path');

const UPI_ID = 'souradeepg1@okhdfcbank';
const PAYEE_NAME = 'Souradeep Ghosh';
const AMOUNT = 100;
const NOTE = 'Event Ticket';

// UPI deep-link spec: upi://pay?pa=<vpa>&pn=<name>&am=<amount>&cu=INR&tn=<note>
const upiUrl =
  `upi://pay` +
  `?pa=${encodeURIComponent(UPI_ID)}` +
  `&pn=${encodeURIComponent(PAYEE_NAME)}` +
  `&am=${AMOUNT}` +
  `&cu=INR` +
  `&tn=${encodeURIComponent(NOTE)}`;

const out = path.join(__dirname, 'payment-upi-qr.png');
QRCode.toFile(out, upiUrl, { width: 480, margin: 2 }, (err) => {
  if (err) { console.error(err); process.exit(1); }
  console.log('Wrote', out);
  console.log('Encoded URL:', upiUrl);
});

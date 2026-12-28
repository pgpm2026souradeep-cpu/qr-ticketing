const path = require('path');
const express = require('express');

const paymentRoutes = require('./routes/payment');
const ticketRoutes = require('./routes/ticket');
const validateRoutes = require('./routes/validate');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api', paymentRoutes);
app.use('/api', ticketRoutes);
app.use('/api', validateRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`QR ticket demo running at http://localhost:${PORT}`);
  console.log('Pages: /  /confirmation.html?id=<ticketId>  /gate.html  /admin.html');
});

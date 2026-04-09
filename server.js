// RentWise Backend Server – Node.js + Express

const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const propertyRoutes = require('./routes/properties');
const bookingRoutes = require('./routes/bookings');
const emailRoutes = require('./routes/email');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/email', emailRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'RentWise API is running' });
});

app.listen(PORT, () => {
  console.log(`\n🏠 RentWise Backend running on http://localhost:${PORT}`);
  console.log(`   API Health: http://localhost:${PORT}/api/health\n`);
  console.log(`   📧 Email: Configure GMAIL_USER and GMAIL_APP_PASSWORD in backend/routes/email.js`);
  console.log(`   📖 See the HOW TO SET UP GMAIL section in that file.\n`);
});

// Booking Routes – Create and manage bookings
const express = require('express');
const fs = require('fs');
const path = require('path');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
const BOOKINGS_FILE = path.join(__dirname, '..', 'data', 'bookings.json');

function readBookings() {
  try {
    if (!fs.existsSync(BOOKINGS_FILE)) fs.writeFileSync(BOOKINGS_FILE, '[]');
    return JSON.parse(fs.readFileSync(BOOKINGS_FILE, 'utf8'));
  } catch { return []; }
}

function writeBookings(bookings) {
  fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(bookings, null, 2));
}

// POST /api/bookings – Create a new booking
router.post('/', authMiddleware, (req, res) => {
  try {
    const { propertyId, propertyTitle, moveInDate, leaseDuration, tenantName, tenantEmail, tenantPhone, message } = req.body;
    if (!propertyId || !moveInDate || !tenantName || !tenantEmail || !tenantPhone) {
      return res.status(400).json({ message: 'All required fields must be filled.' });
    }
    const bookings = readBookings();
    const newBooking = {
      id: Date.now(),
      propertyId,
      propertyTitle,
      tenantName,
      tenantEmail,
      tenantPhone,
      moveInDate,
      leaseDuration,
      message,
      status: 'pending',
      bookedAt: new Date().toISOString(),
      userId: req.user.id
    };
    bookings.push(newBooking);
    writeBookings(bookings);
    res.status(201).json({ message: 'Booking request submitted successfully!', booking: newBooking });
  } catch (err) {
    console.error('Booking error:', err);
    res.status(500).json({ message: 'Failed to submit booking.' });
  }
});

// GET /api/bookings/my – Get bookings for logged-in user
router.get('/my', authMiddleware, (req, res) => {
  const bookings = readBookings();
  const myBookings = bookings.filter(b => b.userId === req.user.id);
  res.json(myBookings);
});

// GET /api/bookings – Get all bookings (admin use)
router.get('/', authMiddleware, (req, res) => {
  res.json(readBookings());
});

// PATCH /api/bookings/:id/status – Update booking status
router.patch('/:id/status', authMiddleware, (req, res) => {
  const bookings = readBookings();
  const idx = bookings.findIndex(b => b.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ message: 'Booking not found' });
  bookings[idx].status = req.body.status;
  writeBookings(bookings);
  res.json({ message: 'Status updated', booking: bookings[idx] });
});

module.exports = router;

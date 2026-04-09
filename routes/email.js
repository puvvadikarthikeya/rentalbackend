// Email Route – sends real emails via Gmail using Nodemailer
// Uses Gmail App Password (not regular password)
const express = require('express');
const router = express.Router();

// Try to load nodemailer – if not installed, fall back gracefully
let nodemailer;
try { nodemailer = require('nodemailer'); } catch { nodemailer = null; }

// =====================================================================
// HOW TO SET UP GMAIL SENDING (one-time setup):
// 1. Go to myaccount.google.com → Security → 2-Step Verification (enable it)
// 2. Go to myaccount.google.com → Security → App passwords
// 3. Generate an App Password for "Mail" + "Other device" (name it RentWise)
// 4. Copy the 16-char password and fill in below
// 5. Replace GMAIL_USER with your Gmail address
// =====================================================================
const GMAIL_USER = process.env.GMAIL_USER || 'your_gmail@gmail.com';
const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD || 'your_16char_app_password';

function createTransporter() {
  if (!nodemailer) return null;
  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD }
  });
}

// POST /api/email/contact
router.post('/contact', async (req, res) => {
  const { name, email, message, subject } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ message: 'Name, email, and message are required.' });
  }

  // Demo mode if not configured
  if (!nodemailer || GMAIL_USER.includes('your_gmail')) {
    console.log('[EMAIL DEMO] Contact form submission:', { name, email, subject, message });
    return res.json({ success: true, demo: true, message: 'Message received (demo mode – configure Gmail to send real emails).' });
  }

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"RentWise Contact" <${GMAIL_USER}>`,
      to: GMAIL_USER,
      replyTo: email,
      subject: subject || `New Contact from ${name} – RentWise`,
      html: `
        <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #eee;border-radius:10px">
          <h2 style="color:#4F46E5">📩 New Contact Message – RentWise</h2>
          <p><strong>From:</strong> ${name}</p>
          <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
          ${subject ? `<p><strong>Subject:</strong> ${subject}</p>` : ''}
          <hr style="margin:16px 0;border:none;border-top:1px solid #eee"/>
          <p style="white-space:pre-wrap;color:#374151">${message}</p>
          <hr style="margin:16px 0;border:none;border-top:1px solid #eee"/>
          <p style="font-size:12px;color:#9CA3AF">Sent via RentWise Contact Form</p>
        </div>
      `
    });
    res.json({ success: true, message: 'Email sent successfully!' });
  } catch (err) {
    console.error('Email error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to send email. Check Gmail config in backend/routes/email.js' });
  }
});

// POST /api/email/booking-confirmation
router.post('/booking-confirmation', async (req, res) => {
  const { tenantEmail, tenantName, propertyTitle, moveInDate, bookingRef, agentName, agentEmail } = req.body;

  if (!nodemailer || GMAIL_USER.includes('your_gmail')) {
    console.log('[EMAIL DEMO] Booking confirmation:', { tenantEmail, propertyTitle, bookingRef });
    return res.json({ success: true, demo: true });
  }

  try {
    const transporter = createTransporter();

    // Email to tenant
    await transporter.sendMail({
      from: `"RentWise" <${GMAIL_USER}>`,
      to: tenantEmail,
      subject: `✅ Booking Request Received – ${propertyTitle}`,
      html: `
        <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #eee;border-radius:10px">
          <h2 style="color:#4F46E5">🏠 Booking Request Received!</h2>
          <p>Hi <strong>${tenantName}</strong>,</p>
          <p>Your booking request has been submitted successfully.</p>
          <div style="background:#F0FDF4;border:1.5px dashed #22C55E;border-radius:8px;padding:16px;margin:16px 0;text-align:center">
            <p style="color:#6B7280;margin:0;font-size:13px">Booking Reference</p>
            <p style="color:#16A34A;font-size:1.5rem;font-weight:700;font-family:monospace;letter-spacing:2px;margin:4px 0">${bookingRef}</p>
          </div>
          <p><strong>Property:</strong> ${propertyTitle}</p>
          <p><strong>Move-in Date:</strong> ${moveInDate}</p>
          <p><strong>Agent:</strong> ${agentName} (${agentEmail})</p>
          <p style="color:#6B7280;margin-top:16px">The agent will contact you within 24 hours to confirm.</p>
          <hr style="margin:16px 0;border:none;border-top:1px solid #eee"/>
          <p style="font-size:12px;color:#9CA3AF">RentWise – Find Your Perfect Home</p>
        </div>
      `
    });

    // Notify agent too
    await transporter.sendMail({
      from: `"RentWise" <${GMAIL_USER}>`,
      to: GMAIL_USER,
      subject: `🏠 New Booking Request – ${propertyTitle}`,
      html: `
        <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:24px">
          <h2 style="color:#4F46E5">New Booking Request</h2>
          <p><strong>Property:</strong> ${propertyTitle}</p>
          <p><strong>Tenant:</strong> ${tenantName} (${tenantEmail})</p>
          <p><strong>Move-in Date:</strong> ${moveInDate}</p>
          <p><strong>Ref:</strong> ${bookingRef}</p>
        </div>
      `
    });

    res.json({ success: true });
  } catch (err) {
    console.error('Booking email error:', err.message);
    res.status(500).json({ success: false });
  }
});

module.exports = router;

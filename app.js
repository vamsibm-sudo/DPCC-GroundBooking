import express from 'express';
import sqlite3 from 'sqlite3';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

// 7 Cricket Grounds: Flower Mound + Krum 1-6
const DEFAULT_GROUNDS = [
  { id: 1, name: 'Flower Mound', location: 'Flower Mound, TX' },
  { id: 2, name: 'Krum 1', location: 'Krum, TX' },
  { id: 3, name: 'Krum 2', location: 'Krum, TX' },
  { id: 4, name: 'Krum 3', location: 'Krum, TX' },
  { id: 5, name: 'Krum 4', location: 'Krum, TX' },
  { id: 6, name: 'Krum 5', location: 'Krum, TX' },
  { id: 7, name: 'Krum 6', location: 'Krum, TX' }
];

// Pricing
const PRICE_WEEKDAY_2HR = 30;  // $30 per 2 hours on weekdays (4 PM-7 PM)
const PRICE_WEEKEND_HOURLY = 25; // $25 per hour on weekends (6 AM-6 PM)

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'your_email@gmail.com'; // Change this

// Email configuration
const EMAIL_CONFIG = {
  user: process.env.EMAIL_USER || 'your_email@gmail.com',
  pass: process.env.EMAIL_PASSWORD || 'your_app_password'
};

const isEmailConfigured = !EMAIL_CONFIG.user.includes('your_email') && 
                          !EMAIL_CONFIG.pass.includes('your_app_password');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: EMAIL_CONFIG
});

// Database setup
const db = new sqlite3.Database(path.join(__dirname, 'data', 'slots.db'), (err) => {
  if (err) console.error('DB Error:', err);
  else console.log('Connected to SQLite database');
});

// Initialize database tables
function initDB() {
  db.serialize(() => {
    // Grounds table
    db.run(`CREATE TABLE IF NOT EXISTS grounds (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      location TEXT,
      allow_public_booking INTEGER DEFAULT 1,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Bookings table (updated schema)
    db.run(`CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY,
      ground_id INTEGER NOT NULL,
      user_name TEXT NOT NULL,
      user_email TEXT NOT NULL,
      user_phone TEXT NOT NULL,
      date TEXT NOT NULL,
      time_start TEXT NOT NULL,
      time_end TEXT NOT NULL,
      duration_hours INTEGER NOT NULL,
      price REAL NOT NULL,
      status TEXT DEFAULT 'Requested',
      payment_status TEXT DEFAULT 'Pending',
      payment_method TEXT,
      payment_notes TEXT,
      admin_review_notes TEXT,
      is_admin_booking INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      date_approved DATETIME,
      date_payment_received DATETIME,
      FOREIGN KEY (ground_id) REFERENCES grounds(id)
    )`);

    // Blocked slots table
    db.run(`CREATE TABLE IF NOT EXISTS blocked_slots (
      id INTEGER PRIMARY KEY,
      ground_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      time_start TEXT NOT NULL,
      time_end TEXT NOT NULL,
      reason TEXT,
      created_by TEXT DEFAULT 'admin',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (ground_id) REFERENCES grounds(id)
    )`);

    // Payment settings table
    db.run(`CREATE TABLE IF NOT EXISTS payment_settings (
      id INTEGER PRIMARY KEY,
      key TEXT UNIQUE NOT NULL,
      value TEXT,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Public booking toggle table
    db.run(`CREATE TABLE IF NOT EXISTS booking_settings (
      id INTEGER PRIMARY KEY,
      key TEXT UNIQUE NOT NULL,
      value INTEGER DEFAULT 1,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Seed grounds data if not exists
    DEFAULT_GROUNDS.forEach(ground => {
      db.run(
        `INSERT OR IGNORE INTO grounds (id, name, location) VALUES (?, ?, ?)`,
        [ground.id, ground.name, ground.location]
      );
    });

    // Initialize payment settings if not exists
    db.run(`INSERT OR IGNORE INTO payment_settings (key, value) VALUES ('method', 'Zelle')`);
    db.run(`INSERT OR IGNORE INTO payment_settings (key, value) VALUES ('zelle_name', 'Cricket Organizer')`);
    db.run(`INSERT OR IGNORE INTO payment_settings (key, value) VALUES ('zelle_phone', '972-555-1234')`);
    db.run(`INSERT OR IGNORE INTO payment_settings (key, value) VALUES ('payment_instructions', 'Include Team Name + Date + Ground in memo')`);

    // Initialize booking settings if not exists
    db.run(`INSERT OR IGNORE INTO booking_settings (key, value) VALUES ('allow_public_booking', 1)`);

    console.log('Database tables initialized');
  });
}

// Middleware
app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function getDayType(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const dayOfWeek = date.getDay();
  return dayOfWeek === 0 || dayOfWeek === 6 ? 'weekend' : 'weekday';
}

function getAvailableTimings(dateStr) {
  const dayType = getDayType(dateStr);
  if (dayType === 'weekend') {
    // Weekend: 6 AM to 6 PM, 1-hour increments, minimum 4 hours
    // Generate all possible 4-hour+ slots starting from 6 AM
    const slots = [];
    for (let hour = 6; hour <= 14; hour++) { // 14 = 2 PM, which gives 4 hours until 6 PM
      const startTime = String(hour).padStart(2, '0') + ':00';
      for (let duration = 4; duration <= (18 - hour); duration++) {
        const endHour = hour + duration;
        if (endHour <= 18) { // Can't go past 6 PM (18:00)
          const endTime = String(endHour).padStart(2, '0') + ':00';
          slots.push({
            time: startTime,
            duration: duration,
            endTime: endTime
          });
        }
      }
    }
    return {
      startHour: 6,
      endHour: 18,
      minDuration: 4,
      slots: slots
    };
  } else {
    // Weekday: 4 PM to 7 PM, 2-hour slots only
    return {
      startHour: 16,
      endHour: 19,
      minDuration: 2,
      slots: [
        { time: '16:00', duration: 2, endTime: '18:00' },
        { time: '17:00', duration: 2, endTime: '19:00' }
      ]
    };
  }
}

function calculatePrice(duration, dayType) {
  if (dayType === 'weekday') {
    // Weekday: 2-hour minimum at $30 per 2 hours
    return PRICE_WEEKDAY_2HR;
  } else {
    // Weekend: $25 per hour with 4-hour minimum
    return PRICE_WEEKEND_HOURLY * duration;
  }
}

async function sendNotificationEmail(subject, html, toEmail) {
  try {
    if (!isEmailConfigured) {
      console.warn(`⚠️  EMAIL NOT CONFIGURED - Would send: "${subject}" to ${toEmail}`);
      console.warn('📧 To enable emails, set EMAIL_USER and EMAIL_PASSWORD environment variables');
      return;
    }

    const mailOptions = {
      from: EMAIL_CONFIG.user,
      to: toEmail,
      subject: subject,
      html: html
    };
    await transporter.sendMail(mailOptions);
    console.log(`✅ Email sent: "${subject}" to ${toEmail}`);
  } catch (err) {
    console.error('❌ Error sending email:', err.message);
    // Don't crash the app if email fails
  }
}

// ============================================================================
// API ROUTES - PUBLIC (USER PORTAL)
// ============================================================================

// Get all active grounds
app.get('/api/grounds', (req, res) => {
  db.all(
    'SELECT * FROM grounds WHERE is_active = 1 ORDER BY id',
    (err, grounds) => {
      if (err) return res.status(400).json({ error: err.message });
      res.json(grounds || DEFAULT_GROUNDS);
    }
  );
});

// Get available timings for a date (considering blocked slots)
app.get('/api/timings/:date', (req, res) => {
  const timings = getAvailableTimings(req.params.date);
  res.json(timings);
});

// Calculate price for a booking
app.get('/api/price/:date/:duration', (req, res) => {
  const dayType = getDayType(req.params.date);
  const duration = parseInt(req.params.duration);
  const price = calculatePrice(duration, dayType);
  res.json({ price, dayType });
});

// Get payment settings (for display on UI)
app.get('/api/payment-settings', (req, res) => {
  db.all(
    'SELECT key, value FROM payment_settings',
    (err, settings) => {
      if (err) return res.status(400).json({ error: err.message });
      const result = {};
      (settings || []).forEach(s => {
        result[s.key] = s.value;
      });
      res.json(result);
    }
  );
});

// Check if public booking is allowed
app.get('/api/booking-allowed', (req, res) => {
  db.get(
    "SELECT value FROM booking_settings WHERE key = 'allow_public_booking'",
    (err, row) => {
      res.json({ allowed: row ? row.value === 1 : true });
    }
  );
});

// Submit booking request (User)
app.post('/api/bookings/request', (req, res) => {
  const { ground_id, date, time_start, time_end, duration_hours, price, user_name, user_email, user_phone } = req.body;

  // Validate required fields
  if (!ground_id || !date || !time_start || !time_end || !duration_hours || !user_name || !user_email || !user_phone) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // Check for double-booking (only approved bookings block slots)
  db.get(
    `SELECT COUNT(*) as count FROM bookings 
     WHERE ground_id = ? AND date = ? 
     AND ((time_start < ? AND time_end > ?) OR (time_start < ? AND time_end > ?))
     AND status IN ('Approved')`,
    [ground_id, date, time_end, time_start, time_end, time_start],
    (err, row) => {
      if (err) return res.status(400).json({ error: err.message });

      if (row && row.count > 0) {
        return res.status(400).json({ error: 'This slot is already booked' });
      }

      // Insert new booking request
      db.run(
        `INSERT INTO bookings 
         (ground_id, user_name, user_email, user_phone, date, time_start, time_end, duration_hours, price, status, payment_status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Requested', 'Pending')`,
        [ground_id, user_name, user_email, user_phone, date, time_start, time_end, duration_hours, price],
        function(err) {
          if (err) {
            console.error(err);
            return res.status(400).json({ error: 'Could not create booking request' });
          }

          const booking = {
            id: this.lastID,
            ground_id,
            date,
            time_start,
            time_end,
            duration_hours,
            price,
            user_name,
            user_email,
            user_phone,
            status: 'Requested',
            payment_status: 'Pending'
          };

          // Send email to admin
          const ground = DEFAULT_GROUNDS.find(g => g.id === ground_id);
          const adminHtml = `
            <h2>New Booking Request</h2>
            <p><strong>Booking ID:</strong> #${booking.id}</p>
            <p><strong>Ground:</strong> ${ground.name}</p>
            <p><strong>Date:</strong> ${booking.date}</p>
            <p><strong>Time:</strong> ${booking.time_start} - ${booking.time_end}</p>
            <p><strong>Duration:</strong> ${booking.duration_hours} hours</p>
            <p><strong>Price:</strong> $${booking.price}</p>
            <hr>
            <h3>Customer Details</h3>
            <p><strong>Name:</strong> ${user_name}</p>
            <p><strong>Email:</strong> ${user_email}</p>
            <p><strong>Phone:</strong> ${user_phone}</p>
            <hr>
            <p><a href="http://localhost:3000/admin.html">Open Admin Dashboard to Review Request</a></p>
          `;
          sendNotificationEmail(`New Booking Request - ${ground.name}`, adminHtml, ADMIN_EMAIL);

          res.json({
            success: true,
            booking,
            message: 'Booking request submitted! Admin will review and confirm payment.'
          });
        }
      );
    }
  );
});

// Get user's bookings
app.get('/api/my-bookings/:email', (req, res) => {
  db.all(
    `SELECT b.*, g.name as ground_name FROM bookings b
     JOIN grounds g ON b.ground_id = g.id
     WHERE b.user_email = ?
     ORDER BY b.date DESC`,
    [req.params.email],
    (err, bookings) => {
      if (err) return res.status(400).json({ error: err.message });
      res.json(bookings || []);
    }
  );
});

// Cancel booking request (User, only if pending)
app.put('/api/bookings/:id/cancel', (req, res) => {
  db.get('SELECT * FROM bookings WHERE id = ? AND user_email = ?', [req.params.id, req.body.email], (err, booking) => {
    if (err) return res.status(400).json({ error: err.message });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (booking.status !== 'Requested') {
      return res.status(400).json({ error: 'Can only cancel pending requests' });
    }

    db.run('UPDATE bookings SET status = ? WHERE id = ?', ['Cancelled', req.params.id], (err) => {
      if (err) return res.status(400).json({ error: err.message });
      res.json({ success: true, message: 'Booking cancelled' });
    });
  });
});

// ============================================================================
// API ROUTES - ADMIN PORTAL
// ============================================================================

// Get all bookings (admin)
app.get('/api/admin/bookings', (req, res) => {
  db.all(
    `SELECT b.*, g.name as ground_name FROM bookings b
     LEFT JOIN grounds g ON b.ground_id = g.id
     ORDER BY b.created_at DESC`,
    (err, bookings) => {
      if (err) return res.status(400).json({ error: err.message });
      res.json(bookings || []);
    }
  );
});

// Approve booking (Admin)
app.put('/api/admin/bookings/:id/approve', (req, res) => {
  const { payment_received, admin_notes } = req.body;

  db.run(
    `UPDATE bookings 
     SET status = ?, payment_status = ?, admin_review_notes = ?, date_approved = datetime('now')
     WHERE id = ?`,
    ['Approved', payment_received ? 'Received' : 'Pending', admin_notes, req.params.id],
    (err) => {
      if (err) return res.status(400).json({ error: err.message });

      // Get booking and send confirmation email
      db.get('SELECT * FROM bookings WHERE id = ?', [req.params.id], (err, booking) => {
        if (booking) {
          const ground = DEFAULT_GROUNDS.find(g => g.id === booking.ground_id);
          const userHtml = `
            <h2>Your Booking is Approved!</h2>
            <p>Hi ${booking.user_name},</p>
            <p><strong>Ground:</strong> ${ground.name}</p>
            <p><strong>Date:</strong> ${booking.date}</p>
            <p><strong>Time:</strong> ${booking.time_start} - ${booking.time_end}</p>
            <p><strong>Duration:</strong> ${booking.duration_hours} hours</p>
            <p><strong>Total Price:</strong> $${booking.price}</p>
            <p>Please arrive 15 minutes early. Thank you for booking with us!</p>
          `;
          sendNotificationEmail(`Booking Confirmed - ${ground.name}`, userHtml, booking.user_email);
        }
      });

      res.json({ success: true, message: 'Booking approved and confirmation sent to user' });
    }
  );
});

// Deny booking (Admin)
app.put('/api/admin/bookings/:id/deny', (req, res) => {
  const { reason } = req.body;

  db.run(
    `UPDATE bookings SET status = ?, admin_review_notes = ? WHERE id = ?`,
    ['Denied', reason, req.params.id],
    (err) => {
      if (err) return res.status(400).json({ error: err.message });

      // Send denial email
      db.get('SELECT * FROM bookings WHERE id = ?', [req.params.id], (err, booking) => {
        if (booking) {
          const ground = DEFAULT_GROUNDS.find(g => g.id === booking.ground_id);
          const userHtml = `
            <h2>Booking Request Denied</h2>
            <p>Hi ${booking.user_name},</p>
            <p>Unfortunately, your booking request for ${ground.name} on ${booking.date} has been denied.</p>
            <p><strong>Reason:</strong> ${reason}</p>
            <p>Please feel free to try another date or contact us for assistance.</p>
          `;
          sendNotificationEmail(`Booking Denied - ${ground.name}`, userHtml, booking.user_email);
        }
      });

      res.json({ success: true, message: 'Booking denied' });
    }
  );
});

// Mark payment as received (Admin)
app.put('/api/admin/bookings/:id/mark-payment', (req, res) => {
  const { payment_method, payment_notes } = req.body;

  db.run(
    `UPDATE bookings SET payment_status = ?, payment_method = ?, payment_notes = ?, date_payment_received = datetime('now') WHERE id = ?`,
    ['Received', payment_method || 'Zelle', payment_notes, req.params.id],
    (err) => {
      if (err) return res.status(400).json({ error: err.message });
      res.json({ success: true, message: 'Payment marked as received' });
    }
  );
});

// Create admin booking (Admin can override)
app.post('/api/admin/bookings/create', (req, res) => {
  const { ground_id, date, time_start, time_end, duration_hours, price, notes } = req.body;

  db.run(
    `INSERT INTO bookings 
     (ground_id, user_name, user_email, user_phone, date, time_start, time_end, duration_hours, price, status, payment_status, is_admin_booking, admin_review_notes)
     VALUES (?, 'Admin Override', 'admin@internal.com', 'N/A', ?, ?, ?, ?, ?, 'Approved', 'Received', 1, ?)`,
    [ground_id, date, time_start, time_end, duration_hours, price, notes],
    function(err) {
      if (err) {
        console.error(err);
        return res.status(400).json({ error: 'Could not create admin booking' });
      }

      res.json({
        success: true,
        booking: { id: this.lastID }
      });
    }
  );
});

// Block slot (Admin)
app.post('/api/admin/block-slot', (req, res) => {
  const { ground_id, date, time_start, time_end, reason } = req.body;

  db.run(
    `INSERT INTO blocked_slots (ground_id, date, time_start, time_end, reason)
     VALUES (?, ?, ?, ?, ?)`,
    [ground_id, date, time_start, time_end, reason],
    function(err) {
      if (err) return res.status(400).json({ error: err.message });
      res.json({ success: true, blocked_slot_id: this.lastID });
    }
  );
});

// Get payment settings (Admin)
app.get('/api/admin/payment-settings', (req, res) => {
  db.all(
    'SELECT key, value FROM payment_settings',
    (err, settings) => {
      if (err) return res.status(400).json({ error: err.message });
      const result = {};
      (settings || []).forEach(s => {
        result[s.key] = s.value;
      });
      res.json(result);
    }
  );
});

// Update payment settings (Admin)
app.put('/api/admin/payment-settings', (req, res) => {
  const settings = req.body;
  let saved = 0;
  let errors = 0;

  Object.entries(settings).forEach(([key, value]) => {
    db.run(
      `INSERT OR REPLACE INTO payment_settings (key, value, updated_at)
       VALUES (?, ?, datetime('now'))`,
      [key, value],
      (err) => {
        if (err) errors++;
        else saved++;
      }
    );
  });

  setTimeout(() => {
    res.json({ success: true, saved, errors });
  }, 100);
});

// Get booking settings (Admin)
app.get('/api/admin/booking-settings', (req, res) => {
  db.all(
    'SELECT key, value FROM booking_settings',
    (err, settings) => {
      if (err) return res.status(400).json({ error: err.message });
      const result = {};
      (settings || []).forEach(s => {
        result[s.key] = s.value;
      });
      res.json(result);
    }
  );
});

// Toggle public booking on/off (Admin)
app.put('/api/admin/booking-settings/public-booking/:allowed', (req, res) => {
  const allowed = req.params.allowed === 'true' ? 1 : 0;

  db.run(
    `INSERT OR REPLACE INTO booking_settings (key, value, updated_at)
     VALUES ('allow_public_booking', ?, datetime('now'))`,
    [allowed],
    (err) => {
      if (err) return res.status(400).json({ error: err.message });
      res.json({ success: true, public_booking: allowed });
    }
  );
});

// ============================================================================
// INITIALIZATION & SERVER START
// ============================================================================

initDB();

app.listen(PORT, () => {
  console.log(`🏟️ Cricket Ground Booking Server running on http://localhost:${PORT}`);
  console.log(`📱 User Portal: http://localhost:${PORT}`);
  console.log(`🛡️ Admin Portal: http://localhost:${PORT}/admin.html`);
  
  if (!isEmailConfigured) {
    console.log('\n⚠️  EMAIL NOT CONFIGURED');
    console.log('📧 Set these environment variables to enable email notifications:');
    console.log('   EMAIL_USER=your_email@gmail.com');
    console.log('   EMAIL_PASSWORD=your_app_password');
    console.log('\n📚 How to get Gmail App Password:');
    console.log('   1. Go to https://myaccount.google.com/apppasswords');
    console.log('   2. Select Mail and Windows Computer');
    console.log('   3. Copy the generated password');
    console.log('   4. Restart server with: $env:EMAIL_USER="your@gmail.com"; $env:EMAIL_PASSWORD="app_password"; npm start\n');
  } else {
    console.log('✅ Email configured - notifications will be sent to:', ADMIN_EMAIL);
  }
});

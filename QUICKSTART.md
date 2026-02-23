# Quick Start Guide

## 🚀 Getting Started (5 minutes)

### 1. Install Dependencies
```bash
npm install
cd server && npm install
cd ../client && npm install
cd ..
```

### 2. Start the Application
```bash
npm run dev
```

This will start both backend (port 3000) and frontend (port 5173) in development mode.

### 3. Create an Admin Account
1. Open browser to `http://localhost:5173`
2. Click "Register"
3. Fill in details (e.g., email: `admin@test.com`)
4. Submit

### 4. Make It Admin
Open terminal and run:
```bash
sqlite3 server/data/slots.db "UPDATE users SET role='admin' WHERE email='admin@test.com';"
```

### 5. Log In
1. Log out if logged in, or clear localStorage
2. Log in with admin account
3. Access Admin Panel from navbar

## 📝 Create Your First Slot

1. Go to Admin Panel → Manage Slots
2. Fill in:
   - **Slot Name**: Ground A
   - **Date**: Select a future date
   - **Start Time**: 10:00
   - **End Time**: 11:00
3. Click "Create Slot"

## 👤 Test User Booking

1. Create a regular user account (register with different email)
2. Log in with that account
3. Go to "Available Slots" (first tab)
4. Select the date with your created slot
5. Click "Book Now" on the slot

## 📧 Email Setup (Optional)

To receive email notifications:

1. Enable 2-FA on Gmail
2. Generate App Password
3. Update `server/.env`:
   ```
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASSWORD=your_app_password
   ADMIN_EMAIL=your_email@gmail.com
   ```
4. Restart server

Without email setup, you'll still get in-app notifications for admins.

## 🔍 Check Notifications

As admin:
- Look for 🔔 bell icon in navbar
- It shows unread booking notifications
- When a user books a slot, you'll get notified

## ❌ Block a Slot

1. Go to Admin Panel → Manage Slots
2. Find a slot
3. Click "Block"
4. Enter reason
5. Slot becomes unavailable for booking

## ✅ Confirm Booking

1. Go to Admin Panel → Bookings
2. Find a "pending" booking
3. Click "Confirm" button
4. User gets confirmation email/notification

## 📊 Slot Statuses

- **AVAILABLE** (Green): Users can book
- **BLOCKED** (Red): Admins blocked it, users cannot book 
- **pending**: Booking waiting for admin approval
- **confirmed**: Booking approved
- **rejected**: Booking rejected by admin
- **cancelled**: User cancelled the booking

## 🛠️ Troubleshooting

**Port 3000 already in use:**
```bash
# Change in server/.env
PORT=3001
```

**Database not found:**
```bash
# Database auto-creates in server/data/slots.db
# Make sure server/data directory exists
```

**Can't access admin panel:**
- Verify role is "admin" in database
- Log out and log in again

## 📱 Frontend Routes

- `/login` - Login page
- `/register` - Register page
- `/dashboard` - Main user dashboard
- `/admin` - Admin panel (admin only)

## 🎯 Next Steps

1. Test full booking workflow
2. Check email notifications (if configured)
3. Try blocking/unblocking slots
4. Review available API endpoints in README.md
5. Customize styling as needed
6. Add payment integration when ready

Enjoy! 🎉

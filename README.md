# 🏟️ Cricket Ground Booking System - Two-Tier Platform

A comprehensive booking platform with separate user and admin interfaces for managing cricket ground reservations. Users submit booking requests that require admin approval after payment verification.

## 🎯 System Overview

### Key Features

**User Portal (Public)**
- Browse 7 cricket grounds (Flower Mound + Krum 1-6)
- View availability calendar with dynamic pricing
- Submit booking requests (no registration needed)
- Track pending requests and view payment instructions
- Cancel pending requests

**Admin Portal (Protected)**
- Manage all booking requests with approval workflow
- Confirm payment received before approving
- Configure offline payment methods (Zelle, Bank Transfer, etc.)
- Toggle public booking on/off
- View all bookings with comprehensive details

## 📋 Booking Status Workflow

```
User Submits Request
        ↓
Status: Requested (Pending Payment/Approval)
        ↓
[User sends payment via Zelle/Bank Transfer]
        ↓
Admin marks payment as "Received"
        ↓
Admin reviews and approves booking
        ↓
Status: Approved (User gets confirmation email)
        
ALTERNATIVE:
Admin denies booking with reason
↓
Status: Denied (User gets notification email)
```

## 🏆 Grounds (7 Total)

1. **Flower Mound** - Flower Mound, TX
2. **Krum 1** - Krum, TX
3. **Krum 2** - Krum, TX
4. **Krum 3** - Krum, TX
5. **Krum 4** - Krum, TX
6. **Krum 5** - Krum, TX
7. **Krum 6** - Krum, TX

## 💰 Pricing Model

### Weekdays (Monday - Friday)
- **Hours**: 4 PM - 7 PM only
- **Slot Duration**: 2 hours (fixed, no variation)
- **Price**: $30 per 2-hour slot per ground
- **Available Slots**:
  - 4:00 PM - 6:00 PM
  - 5:00 PM - 7:00 PM

### Weekends (Saturday - Sunday)
- **Hours**: 6 AM - 6 PM
- **Slot Duration**: 4+ hours (user can book 4h, 5h, 6h, etc.)
- **Price**: $25 per hour per ground
- **Minimum**: 4 hours
- **Examples**:
  - 7 AM - 11 AM (4 hours) = $100
  - 8 AM - 1 PM (5 hours) = $125
  - 10 AM - 6 PM (8 hours) = $200

## 🚀 Getting Started

### 1. Installation

```bash
npm install
```

### 2. Email Configuration (Important!)

Edit `app.js` lines 40-41 with Gmail credentials:

```javascript
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'your_email@gmail.com',        // Your Gmail
    pass: 'your_app_password'             // App-specific password
  }
});
```

**To get Gmail credentials:**
1. Enable 2-Factor Authentication on your Gmail
2. Visit https://myaccount.google.com/apppasswords
3. Select "Mail" and your device
4. Use the generated password in `pass` field

### 3. Start Server

```bash
npm start
```

Server runs on `http://localhost:3000`

## 📱 User Portal

**URL**: http://localhost:3000

### Features

1. **Select Ground** - Click one of 7 ground buttons
2. **Choose Date** - Pick date (min = today)
3. **View Available Times** - Auto-updates based on day type
4. **See Price Breakdown** - Real-time calculation
5. **View Payment Instructions** - Copy-to-clipboard
6. **Enter Details** - Name, email, phone
7. **Submit Request** - Creates "Requested" status
8. **Track Bookings** - View at any time with email

### Workflow Example

1. User selects "Flower Mound"
2. Selects Saturday, Feb 28, 2026
3. App shows weekend slots: 7 AM, 8 AM, 9 AM, etc.
4. User picks "7 AM - 11 AM" (4 hours)
5. Price shown: $100 ($25/hour × 4)
6. User enters contact info
7. Booking created in "Requested" status
8. Admin email sent with booking details
9. User sees payment instructions:
   - Payment method (e.g., Zelle)
   - Recipient details
   - Memo instructions
10. User sends payment outside app
11. Admin confirms payment in dashboard
12. Admin approves booking
13. User gets confirmation email

## 🛡️ Admin Portal

**URL**: http://localhost:3000/admin.html

### Tabs

#### 1. Booking Requests (Primary)
- Red circle: new requests needing action
- Sort by status
- Quick actions for each request:
  - **👁 View**: See full details
  - **💰 Payment**: Mark payment received
  - **✓ Approve**: Approve after payment confirmed
  - **✕ Deny**: Reject with reason

#### 2. All Bookings
- View all bookings (all statuses)
- Track history
- Review details anytime

#### 3. Payment Settings
- **Method**: Choose Zelle, Venmo, Bank Transfer, or Other
- **Zelle Recipient Name**: Shown to users
- **Zelle Phone/Email**: User sends payment to this
- **Instructions**: Custom memo text (e.g., "Include Team Name + Date + Ground")

Default Config (saved to DB):
```
Method: Zelle
Recipient: Cricket Organizer
Phone: 972-555-1234
Instructions: Include Team Name + Date + Ground in memo
```

#### 4. Booking Settings
- **Toggle**: Enable/Disable public booking
  - ON: Users can submit requests
  - OFF: Only admin can create bookings

### Admin Actions

**Mark Payment Received**
- Click 💰 button on request
- Select payment method (Zelle, etc.)
- Add optional notes (e.g., time received)
- Click "Mark Received"

**Approve Booking**
- Click ✓ button
- Check "Payment Received?" box (or leave unchecked)
- Add optional admin notes
- Click "Approve"
- User gets confirmation email automatically

**Deny Booking**
- Click ✕ button
- Enter reason (shown to user)
- Click "Deny"
- User gets denial email with reason

## 🗄️ Database Schema

### Bookings Table
```sql
id (INTEGER PRIMARY KEY)
ground_id (INTEGER) - Reference to 7 grounds
user_name (TEXT)
user_email (TEXT)
user_phone (TEXT)
date (TEXT) - YYYY-MM-DD
time_start (TEXT) - HH:MM 24-hour format
time_end (TEXT) - HH:MM 24-hour format
duration_hours (INTEGER)
price (REAL) - Calculated total
status (TEXT) - Requested/Approved/Denied/Cancelled
payment_status (TEXT) - Pending/Received/Refunded
payment_method (TEXT) - Zelle/Venmo/etc
payment_notes (TEXT)
admin_review_notes (TEXT)
is_admin_booking (INTEGER) - 1 if created by admin
created_at (DATETIME)
date_approved (DATETIME)
date_payment_received (DATETIME)
```

### Grounds Table
```sql
id (INTEGER PRIMARY KEY)
name (TEXT) - Unique
location (TEXT)
allow_public_booking (INTEGER)
is_active (INTEGER)
```

### Payment Settings Table
```sql
key (TEXT UNIQUE)
value (TEXT)
Examples:
- method: Zelle
- zelle_name: Cricket Organizer
- zelle_phone: 972-555-1234
- payment_instructions: Include Team Name + Date + Ground in memo
```

## API Endpoints

### Public Endpoints (No Auth)

**GET /api/grounds**
- Returns: `[{id, name, location}, ...]`

**GET /api/timings/:date**
- Params: `date` (YYYY-MM-DD)
- Returns: `{startHour, endHour, minDuration, slots: [{time, duration, endTime}]}`

**GET /api/price/:date/:duration**
- Params: `date` (YYYY-MM-DD), `duration` (hours)
- Returns: `{price, dayType}`

**GET /api/payment-settings**
- Returns: `{method, zelle_name, zelle_phone, payment_instructions, ...}`

**GET /api/booking-allowed**
- Returns: `{allowed: true/false}`

**POST /api/bookings/request**
- Body: `{ground_id, date, time_start, time_end, duration_hours, price, user_name, user_email, user_phone}`
- Returns: `{success, booking, message}`

**GET /api/my-bookings/:email**
- Returns: `[{booking details}]`

**PUT /api/bookings/:id/cancel**
- Body: `{email}`
- Returns: `{success, message}`

### Admin Endpoints

**GET /api/admin/bookings**
- Returns: All bookings with join to ground names

**PUT /api/admin/bookings/:id/approve**
- Body: `{payment_received: true/false, admin_notes}`
- Effect: Updates status to "Approved", sends confirmation email

**PUT /api/admin/bookings/:id/deny**
- Body: `{reason}`
- Effect: Updates status to "Denied", sends denial email

**PUT /api/admin/bookings/:id/mark-payment**
- Body: `{payment_method, payment_notes}`
- Effect: Sets payment_status to "Received"

**GET /api/admin/payment-settings**
- Returns: `{method, zelle_name, zelle_phone, payment_instructions}`

**PUT /api/admin/payment-settings**
- Body: `{method, zelle_name, zelle_phone, payment_instructions}`

**GET /api/admin/booking-settings**
- Returns: `{allow_public_booking}`

**PUT /api/admin/booking-settings/public-booking/:allowed**
- Params: `:allowed` (true/false)

## 🔐 Email Notifications

### Admin Receives When
- New booking request submitted
- Booking details, customer info, and link to dashboard

### User Receives When
- Booking approved (after admin marks payment received & approves)
- Booking denied

## 📊 Example Booking Flow

### Scenario: Saturday 4-hour booking

**User Actions:**
1. Opens http://localhost:3000
2. Clicks "Flower Mound"
3. Selects Saturday 2/28/2026
4. Clicks "7 AM - 11 AM (4 hours)"
5. Sees: Price = $100
6. Enters name: "Smith Team"
7. Email: "smith@example.com"
8. Phone: "972-555-9999"
9. Clicks "Submit Booking Request"
10. Gets: "Booking #1 submitted! Please send payment via Zelle to Cricket Organizer"

**Database:**
- Booking created with `status='Requested'`, `payment_status='Pending'`

**Admin Actions:**
1. Opens http://localhost:3000/admin.html
2. Sees "Booking Requests" tab with #1
3. Clicks 💰 (Payment)
4. Selects "Zelle"
5. Notes: "Received 2/24 at 3pm"
6. Clicks "Mark Received"
7. Status updates to payment_status='Received'
8. Clicks ✓ (Approve)
9. Checks "Payment Received?" (pre-checked from previous step)
10. Notes: "Confirmed amount $100"
11. Clicks "Approve"

**Database:**
- Booking updated: `status='Approved'`, `payment_status='Received'`, `payment_method='Zelle'`

**User Receives Email:**
- Subject: "Booking Confirmed - Flower Mound"
- Contains: Date, time, price, arrival instruction

## 🎛️ Configuration

### Change Pricing

Edit `app.js` lines 22-23:
```javascript
const PRICE_WEEKDAY_2HR = 30;      // Weekday 2-hour cost
const PRICE_WEEKEND_HOURLY = 25;   // Weekend hourly cost
```

### Change Time Windows

Edit `app.js` function `getAvailableTimings()` (~lines 100-145)

### Change Payment Method

In Admin Portal → Payment Settings tab:
1. Select method (Zelle/Venmo/Bank Transfer/Other)
2. Enter recipient details
3. Click "Save"

### Disable Public Booking

In Admin Portal → Booking Settings tab:
- Toggle OFF to prevent user submissions
- Only admin can create bookings

## 🐛 Troubleshooting

### Server won't start
```bash
# Create data folder
mkdir data

# Check port 3000 not in use
netstat -ano | findstr :3000

# Kill process if needed (Windows)
Get-Process -Name node | Stop-Process -Force
```

### Email not working
1. Verify Gmail credentials in app.js
2. Confirm 2FA enabled on Gmail
3. Confirm using App Password (not regular password)
4. Check spam folder

### Database locked
- Delete `data/slots.db` and restart server
- Database will recreate with fresh schema

### Bookings not showing in admin
1. Refresh admin page (F5)
2. Check console for errors (F12 → Console)
3. Verify API endpoint: http://localhost:3000/api/admin/bookings

## 📈 Future Enhancements

- [ ] Online payment processing (Stripe/PayPal)
- [ ] SMS notifications
- [ ] Admin login/authentication
- [ ] Recurring bookings
- [ ] Cancellation fees/refund settings
- [ ] League matches management
- [ ] Team management
- [ ] Email template customization
- [ ] Multiple admin accounts
- [ ] Booking analytics dashboard
- [ ] Calendar export (iCal)
- [ ] Mobile app

## 📚 Tech Stack

- **Backend**: Node.js + Express.js
- **Database**: SQLite3
- **Frontend**: HTML5 + CSS3 + Vanilla JavaScript
- **Email**: Nodemailer (Gmail SMTP)
- **Server Port**: 3000

## 📝 File Structure

```
DPCLScheduler/
├── app.js                 # Express backend (complete API)
├── package.json          # Dependencies
├── README.md            # This file
├── data/
│   └── slots.db         # SQLite database (auto-created)
└── public/
    ├── index.html       # User portal
    └── admin.html       # Admin portal
```

## 🎓 Key Concepts

**Requested Status**
- User submitted booking request
- Admin hasn't reviewed yet
- Slot is soft-held (pending bookings don't block slot)

**Payment Confirmed**
- Admin marked payment as received
- Booking can now be approved
- User must wait for approval

**Approved**
- Admin approved booking
- Slot is now locked/reserved
- User receives confirmation email
- Can no longer be cancelled by user

**Denied**
- Admin rejected booking
- Slot returns to available
- User notified with reason

## 💡 Tips for Admins

1. Check dashboard every 30 min (auto-refreshes)
2. Always verify payment before approving
3. Customize payment instructions for your context
4. Keep payment settings updated
5. Disable public booking if needed for maintenance
6. Review denied reasons for patterns
7. Archive old bookings periodically

## 🤝 Support

**Issues?**
1. Check browser console (F12)
2. Review server logs (terminal where npm start runs)
3. Test API directly: `curl http://localhost:3000/api/grounds`
4. Check database: `sqlite3 data/slots.db "SELECT * FROM bookings;"`

---

**Built for Cricket Ground Management | v1.0**

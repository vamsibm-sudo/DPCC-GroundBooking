# Deployment Guide - Cricket Ground Booking System

## 🚀 Deploy to Railway (Live)

Railway is a modern PaaS platform. Here's how to deploy your app in 5 minutes.

### Prerequisites
- GitHub repository created with your code
- GitHub account
- Railway account (free tier available)

---

## Step 1️⃣: Create GitHub Repository

### Option A: Using GitHub Web
1. Go to https://github.com/new
2. **Repository name**: `DPCLScheduler` (or any name)
3. **Description**: "Cricket Ground Booking System"
4. **Visibility**: Public (or Private if preferred)
5. Click "Create repository"
6. GitHub shows you commands to push code

### Option B: Using Command Line (Recommended)

```powershell
# Navigate to your project
cd C:\Code\DPCL\DPCLScheduler

# Initialize git (if not already done)
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: Cricket Ground Booking System"

# Add remote (replace USERNAME/REPO with your GitHub username/repo name)
git remote add origin https://github.com/USERNAME/DPCLScheduler.git
git branch -M main
git push -u origin main
```

---

## Step 2️⃣: Connect to Railway

### 1. Go to Railway
- Visit https://railway.app
- Click "Start a New Project"
- Choose "Deploy from GitHub"

### 2. Authorize GitHub
- Click "Connect GitHub Account"
- Authorize Railway to access your repos
- Select the repository you just created

### 3. Configure Project
- **Project name**: `DPCLScheduler`
- **Service name**: `booking-app`
- Click "Deploy"

Railway will now:
- Clone your code from GitHub
- Install dependencies (npm install)
- Start the server using Procfile

### 4. Wait for Deployment
- Green checkmark = ✅ Live!
- See logs in real-time
- Copy your Railway URL (looks like: `https://dpcl-scheduler-production.up.railway.app`)

---

## Step 3️⃣: Set Environment Variables

### In Railway Dashboard:
1. Go to your project
2. Click "Variables" tab
3. Add these variables:

```
DATABASE_URL=      (leave blank - uses local SQLite)
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_16_char_app_password
ADMIN_EMAIL=your_email@gmail.com
NODE_ENV=production
```

**How to get Gmail App Password:**
1. Go to https://myaccount.google.com/apppasswords
2. Select "Mail" → "Windows Computer"
3. Copy the 16-character password
4. Paste into Railway

### 4. Redeploy
- Changes to variables auto-trigger redeploy
- Wait for green checkmark

---

## Step 4️⃣: Test Your Live App

```
User Portal:  https://your-railway-url.app
Admin Portal: https://your-railway-url.app/admin.html
```

### Test API:
```
curl https://your-railway-url.app/api/grounds
```

Should return your 7 cricket grounds.

---

## 📊 Deployment Checklist

### Before Pushing to GitHub:
- [ ] `.gitignore` excludes `node_modules/`, `data/`, `.env`
- [ ] `package.json` has correct start script
- [ ] `Procfile` exists with: `web: node app.js`
- [ ] `app.js` reads `PORT` from environment variable
- [ ] `.env.example` documents all required variables

### On Railway:
- [ ] Project created and connected to GitHub
- [ ] All environment variables set
- [ ] Green checkmark showing "Live"
- [ ] Can access both portals without errors
- [ ] API returns data correctly

---

## 🔄 Update Your Live App

Changes are automatic! After your initial setup:

```powershell
# Make changes locally
# ... edit files ...

# Commit and push
git add .
git commit -m "Add feature X or fix bug Y"
git push origin main
```

Railway watches your GitHub repo and automatically:
1. Detects new push
2. Pulls latest code
3. Reinstalls dependencies (if package.json changed)
4. Restarts the server

Your live app updates in ~1-2 minutes!

---

## 🗄️ Database Persistence

**Important:** Each Railway deployment creates a fresh SQLite database. To preserve data across deployments:

### Option 1: Use Railway Postgres (Recommended)
1. In Railway: Add service → Postgres
2. Connect string auto-populated
3. Migration needed (contact for help)

### Option 2: External Database
- Use MongoDB Atlas (free tier)
- Use Firebase (free tier)
- Use Supabase PostgreSQL

For now, SQLite works fine for testing. Data is fresh each deploy.

---

## 🛠️ Troubleshooting

### App won't deploy?
1. Check Railway logs (red errors)
2. Common issues:
   - Missing `Procfile`
   - Missing dependencies in `package.json`
   - Node version mismatch

### Email not working on Railway?
- Verify `EMAIL_USER` and `EMAIL_PASSWORD` are set in Railway Variables
- Check logs: `console.log` messages appear in Railway logs

### "Address already in use"
- Railway assigns `PORT` environment variable
- Make sure app.js uses: `const PORT = process.env.PORT || 3000`

### Database issues
- SQLite persists **only during current deployment**
- Each new deploy resets database
- Solution: Migrate to PostgreSQL or Firebase

---

## 📱 Share Your Live App

Once deployed, share your Railway URL:

**User Portal Link:**
```
https://your-railway-url.app
```

**Admin Portal Link:**
```
https://your-railway-url.app/admin.html
```

Your users can now book grounds! 🏟️

---

## 💡 Pro Tips

### Enable auto-deploys
- Railway → Settings → Auto-deploy on push (enabled by default)

### Monitor your app
- Railway Dashboard shows:
  - CPU usage
  - Memory usage
  - Network
  - Deploy history

### View logs
- Railway → Logs tab
- See real-time server logs
- Debug issues here

### Custom domain
- Railway → Settings → Domain
- Add your own domain (e.g., `bookings.dpcl.com`)

---

## 🚀 Next Steps

1. Create GitHub repo with your code
2. Sign up for Railway (free)
3. Connect GitHub repo to Railway
4. Set environment variables
5. Deploy!

**Total time: 5-10 minutes** ⏱️

---

## 📞 Support

**Railway Issues:**
- Visit https://railway.app/support
- Check deployment logs

**Code Issues:**
- Check `app.js` error handling
- Test locally first: `npm start`

**Email Issues:**
- Verify Gmail 2FA enabled
- Verify App Password generated
- Check Railway Variables are set correctly

---

**Your app will be live on the internet! 🌍**

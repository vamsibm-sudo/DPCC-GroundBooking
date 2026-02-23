# 🚀 Quick Start: Deploy to GitHub + Railway

## Prerequisites Setup (Do This First!)

### 1. Install Git
- Download from: https://git-scm.com/download/win
- Run installer with default settings
- Close and reopen PowerShell after install
- Test: `git --version`

### 2. Install GitHub CLI (Optional but recommended)
- Download from: https://github.com/cli/cli/releases
- Or use: `winget install --id GitHub.cli`
- Test: `gh --version`

### 3. Create GitHub Account
- Go to https://github.com/join
- Sign up
- Verify email

### 4. Create Railway Account
- Go to https://railway.app
- Sign up with GitHub (easiest)
- Confirm email

---

## Step 1: Push Code to GitHub

### Option A: Using GitHub CLI (Fastest - 2 minutes)

```powershell
# Install GitHub CLI first if not done
winget install --id GitHub.cli

# Close and reopen PowerShell

# Navigate to project
cd C:\Code\DPCL\DPCLScheduler

# Initialize repo, commit, and create remote repo
gh repo create DPCLScheduler --source=. --remote=origin --push --public

# That's it! Your code is on GitHub
```

### Option B: Using Git Commands (Manual)

```powershell
cd C:\Code\DPCL\DPCLScheduler

# Initialize git
git init
git config --global user.name "Your Name"
git config --global user.email "your@email.com"

# Add all files
git add .

# Create first commit
git commit -m "Initial commit: Cricket Ground Booking System with user and admin portals"

# Create local branch main (Railway default)
git branch -M main

# Add GitHub remote (replace YOUR_USERNAME and YOUR_REPO)
git remote add origin https://github.com/YOUR_USERNAME/DPCLScheduler.git

# Push to GitHub
git push -u origin main
```

**When prompted for password:**
- Don't use your GitHub password
- Use a Personal Access Token (PAT):
  1. Go to https://github.com/settings/tokens
  2. Click "Generate new token"
  3. Select scopes: `repo`, `admin:repo_hook`
  4. Copy token and paste as password

---

## Step 2: Deploy to Railway

### 1. Go to Railway
- Visit https://railway.app
- Click "Start a New Project"
- Select "Deploy from GitHub repo"

### 2. Authorize & Connect
- Click "Authorize Railway"
- Choose your GitHub account
- Select `DPCLScheduler` repository
- Click "Deploy"

### 3. Wait for Build & Deploy
- Railway will show build logs
- When done: ✅ Green checkmark = Live!

### 4. Set Environment Variables
In Railway dashboard:

```
Click: Variables tab

Add each variable:
  EMAIL_USER = your_email@gmail.com
  EMAIL_PASSWORD = gmail_app_password (see below)
  ADMIN_EMAIL = your_email@gmail.com
  NODE_ENV = production
```

**How to get Gmail App Password:**
1. Enable 2FA on Gmail: https://myaccount.google.com/security
2. Visit: https://myaccount.google.com/apppasswords
3. Select "Mail" → "Windows Computer"
4. Copy 16-character password
5. Paste into Railway Variables

### 5. Redeploy
- Variables change auto-triggers redeploy
- Wait for ✅ Green again

---

## Step 3: Access Your Live App

Copy your Railway URL (from dashboard)

```
User Portal:   https://your-app-name.up.railway.app
Admin Portal:  https://your-app-name.up.railway.app/admin.html
```

Test the API:
```powershell
# In PowerShell
$url = "https://your-app-name.up.railway.app/api/grounds"
(Invoke-WebRequest -Uri $url -UseBasicParsing).Content | ConvertFrom-Json | ConvertTo-Json
```

Should return your 7 cricket grounds! ✅

---

## Step 4: Update Your App (Going Forward)

Any time you make changes:

```powershell
cd C:\Code\DPCL\DPCLScheduler

# Make your changes
# ... edit files ...

# Commit and push
git add .
git commit -m "Your change description"
git push origin main
```

Railway automatically:
1. Detects the push
2. Rebuilds the app (~2 minutes)
3. Deploys new version
4. App is live!

---

## Troubleshooting

**"git not recognized"**
- Install Git from https://git-scm.com/download/win
- Close and reopen PowerShell

**"git remote already exists"**
```powershell
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/DPCLScheduler.git
```

**"Build failed on Railway"**
- Check logs in Railway dashboard
- Common: missing Procfile (we created it ✅)
- Common: missing environment variables

**"Email not working"**
- Verify EMAIL_USER and EMAIL_PASSWORD in Railway Variables
- Gmail needs 2FA enabled
- Use app-specific password, not Gmail password

---

## Files Created for Deployment

✅ `Procfile` - Tells Railway how to start app  
✅ `.gitignore` - Excludes node_modules, .env, data/  
✅ `DEPLOYMENT.md` - Detailed deployment guide  
✅ `.env.example` - Template for environment variables  
✅ `app.js` - Updated to use PORT env variable  

---

## Summary

| Step | Time | What to Do |
|------|------|-----------|
| 1 | 5 min | Install Git + create GitHub account |
| 2 | 2 min | Push code to GitHub using `gh` or `git` |
| 3 | 5 min | Connect GitHub repo to Railway |
| 4 | 2 min | Set EMAIL environment variables |
| 5 | 2 min | Railway auto-deploys (watch for ✅) |
| **Total** | **~16 min** | **Your app is live!** 🚀 |

---

## Share Your Live Link!

Once deployed, you have a live URL you can share with your cricket team:

```
📱 Booking Portal: https://your-app-name.up.railway.app
🛡️  Admin Portal: https://your-app-name.up.railway.app/admin.html
```

People can now book cricket grounds from anywhere! 🏟️

---

**Need help?**
- Railway support: https://railway.app/support  
- GitHub help: https://docs.github.com  
- Ask me anytime!

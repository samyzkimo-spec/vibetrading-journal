# Vibe Trading Journal — Deployment Guide
# Deploy to Render.com (free, permanent URL)

## What you have
- `server.js` — Node.js backend (fixes the CORS issue, proxies Binance API calls securely)
- `public/index.html` — Your full trading journal frontend
- `package.json` — Node dependencies

## Step-by-step deployment (10 minutes)

### Step 1 — GitHub (free account needed)
1. Go to https://github.com and sign up (free)
2. Click "New repository" → name it `vibetrading-journal` → Public → Create
3. Upload these 3 files:
   - server.js
   - package.json
   - public/index.html  ← make sure it's inside a `public` folder

   To upload: click "Add file" → "Upload files" → drag all three

### Step 2 — Render.com (free hosting)
1. Go to https://render.com and sign up (free) with your GitHub account
2. Click "New +" → "Web Service"
3. Connect your GitHub repo `vibetrading-journal`
4. Fill in:
   - Name: `vibetrading-journal`
   - Environment: `Node`
   - Build Command: `npm install`
   - Start Command: `node server.js`
   - Plan: `Free`
5. Click "Create Web Service"
6. Wait ~2 minutes for it to build
7. Your URL appears at the top: `https://vibetrading-journal.onrender.com`

### Step 3 — Use it
1. Open your URL
2. Generate a NEW Binance read-only API key (delete the old exposed one first)
3. Enter key + secret → Connect & Sync
4. Done — all your trades appear automatically

---

## Important notes

**Free tier sleep**: Render's free tier sleeps after 15 min of inactivity.
First load after sleep takes ~30 seconds to wake up. Upgrade to $7/mo to avoid this.

**Data storage**: Vibe tags and grades save in YOUR browser (localStorage).
They persist between visits on the same device/browser.
Use "Export CSV" regularly to back up your journal data.

**Your API keys**: Stored in your browser localStorage only.
They are sent to Binance via your own server — never stored anywhere else.

**Add more pairs**: Edit server.js → find the SYMBOLS array in public/index.html
and add any pair you trade (e.g. 'WLDUSDT', 'ARBUSDT', etc.)

---

## Activation commands (say these to Claude)
- "Vibe trading mode" → full coaching framework
- Upload VibeTradingMasterFile_v2.docx → instant full context

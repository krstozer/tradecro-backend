# TradeCRO — Railway Deployment Guide

## Deploy in 5 minutes

### Step 1: Push your code to GitHub
If you haven't already:
```bash
git init
git add .
git commit -m "Initial TradeCRO backend"
gh repo create cronimet/tradecro-backend --private --push
```

### Step 2: Create a Railway project
1. Go to https://railway.app and sign up (free)
2. Click **New Project**
3. Select **Deploy from GitHub repo**
4. Choose your `tradecro-backend` repository
5. Railway will detect Node.js automatically

### Step 3: Add a PostgreSQL database
1. In your Railway project, click **+ New**
2. Select **Database → PostgreSQL**
3. Railway creates the DB and auto-sets `DATABASE_URL`

### Step 4: Set environment variables
In Railway dashboard → your backend service → **Variables**, add:

| Variable | Value |
|---|---|
| `NODE_ENV` | `production` |
| `JWT_SECRET` | run: `openssl rand -hex 64` |
| `DB_HOST` | `${{Postgres.PGHOST}}` |
| `DB_PORT` | `${{Postgres.PGPORT}}` |
| `DB_NAME` | `${{Postgres.PGDATABASE}}` |
| `DB_USER` | `${{Postgres.PGUSER}}` |
| `DB_PASSWORD` | `${{Postgres.PGPASSWORD}}` |
| `WEB_ORIGIN_PROD` | `*` (for testing) |
| `ENABLE_DOCS` | `true` (to test via Swagger) |

**Optional (can add later):**
- `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `S3_BUCKET_NAME` — for photo uploads
- `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` — for email notifications
- `FIREBASE_SERVICE_ACCOUNT_PATH` — for push notifications

### Step 5: Deploy
Railway deploys automatically on every push. The first deploy takes ~2 minutes.

Watch the deploy logs — you should see:
```
Database connection established.
Migration applied: 001_create_enums.sql
...
Migration applied: 008_create_device_tokens.sql
TradeCRO API running on port 3000
```

### Step 6: Get your Railway URL
Go to your service → **Settings → Networking → Generate Domain**
You'll get a URL like: `https://tradecro-backend-production.up.railway.app`

### Step 7: Test it
```
GET https://your-railway-url.up.railway.app/health
→ { "status": "ok", "service": "tradecro-api" }
```

Swagger UI (since ENABLE_DOCS=true):
```
https://your-railway-url.up.railway.app/api/docs
```

### Step 8: Update Expo app
Open `tradecro-expo/app.json` and set your Railway URL:
```json
"extra": {
  "apiUrl": "https://your-railway-url.up.railway.app/api/v1"
}
```

Then restart Expo:
```bash
npx expo start --clear
```

---

## Default Admin Account
After migrations run, log in with:
- Email: `admin@tradecro.cronimet.com`
- Password: `changeme123`

**Change this password immediately after first login!**

---

## Costs
Railway free tier includes:
- $5 credit/month (enough for ~500 hours of runtime)
- PostgreSQL database included
- Custom domain support
- No credit card required to start

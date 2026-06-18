# Vercel Deployment - Step by Step

## Prerequisites

1. GitHub account (free at https://github.com)
2. Vercel account (free at https://vercel.com)

## Step 1: Push Code to GitHub

If not already done:

```bash
cd /Users/braedengarcia/Desktop/uagwebsite
git push -u origin main
```

## Step 2: Deploy to Vercel

**Option A: Via Vercel Dashboard (Easiest)**

1. Go to https://vercel.com/dashboard
2. Click **"Add New..."** > **"Project"**
3. Select **"Import Git Repository"**
4. Paste: `https://github.com/YOUR_USERNAME/uagwebsite`
5. Click **"Import"**
6. Vercel auto-detects Node.js config
7. Click **"Deploy"**

**Option B: Via Vercel CLI**

```bash
npm install -g vercel
cd /Users/braedengarcia/Desktop/uagwebsite
vercel --prod
```

## Step 3: Add JWT_SECRET Environment Variable

After deployment, go to your Vercel project:

1. Click **Settings**
2. Go to **Environment Variables**
3. Click **"Add New"**
4. Name: `JWT_SECRET`
5. Value: Generate a secure key:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
6. Paste the output into Vercel
7. Click **"Save"**
8. Go back to **Deployments** and click **"Redeploy"** on the latest deployment

## Step 4: Access Your App

Your app is now live at:

```
https://your-project-name.vercel.app
```

**First time:**
- Click "Register" to create an account
- Then log in with your credentials

## Monitoring

- **View Logs:** Settings > Function Logs
- **View Errors:** Deployments > Click deployment > Logs
- **Check Status:** Vercel Dashboard

## Database Persistence Issue

⚠️ **Note:** SQLite data will not persist between deploys on Vercel.

For production, upgrade to:
- **MongoDB Atlas** (free tier)
- **PlanetScale** (MySQL)
- **Supabase** (PostgreSQL)

See `VERCEL_DEPLOYMENT.md` for cloud database setup.

## Troubleshooting

**Build fails:**
- Check Vercel dashboard logs
- Run locally: `npm install && npm start`

**JWT_SECRET error:**
- Make sure it's set in Vercel Environment Variables
- Redeploy after setting

**App crashes:**
- Check function logs in Vercel dashboard
- Verify all dependencies in `package.json`

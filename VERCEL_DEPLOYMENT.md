# Vercel Deployment Guide

## Quick Deploy

1. **Push to GitHub**
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/uagwebsite.git
git push -u origin main
```

2. **Deploy to Vercel**
   - Go to https://vercel.com/new
   - Import your GitHub repository
   - Vercel auto-detects Node.js and will configure based on `vercel.json`
   - Add environment variables (see below)
   - Click Deploy

3. **Set Environment Variables in Vercel Dashboard**
   - Go to Settings > Environment Variables
   - Add: `JWT_SECRET` = (generate a random secure key)
   - Add: `NODE_ENV` = `production`
   - Redeploy

## Database Notes

**SQLite Limitations on Vercel:**
- SQLite uses the ephemeral `/tmp` filesystem on Vercel
- Data **will not persist** between deployments or after ~15 minutes of inactivity
- For production, you need a cloud database

### Option A: Use MongoDB Atlas (Free Tier Available)

1. Sign up at https://www.mongodb.com/cloud/atlas
2. Create a free cluster
3. Get connection string from "Connect" > "Connect to your application"
4. Add to Vercel: `MONGODB_URL=mongodb+srv://...`
5. Update `src/db.js` to use MongoDB instead of SQLite

### Option B: Use PlanetScale (MySQL)

1. Sign up at https://planetscale.com
2. Create a new database
3. Get connection string
4. Add to Vercel: `DATABASE_URL=mysql://...`
5. Update `src/db.js` accordingly

### Option C: Use Supabase (PostgreSQL)

1. Sign up at https://supabase.com
2. Create new project
3. Get connection string
4. Add to Vercel: `DATABASE_URL=postgresql://...`
5. Update `src/db.js` accordingly

## Local Development

To test before deploying:

```bash
npm install
npm start
# Open http://localhost:3000
```

## After Deployment

- Your app is live at `https://your-project-name.vercel.app`
- Monitor in Vercel Dashboard
- View logs: Settings > Function Logs
- Configure auto-redeploy on push to GitHub

## Troubleshooting

**Error: Cannot find module**
- Check all dependencies are in `package.json`
- Run `npm install` locally first
- Push lock file to git

**Database not persisting**
- This is expected with SQLite on Vercel
- Use a cloud database (see options above)

**Build fails**
- Check error logs in Vercel dashboard
- Verify `.vercelignore` doesn't exclude critical files
- Ensure `server.js` is in project root

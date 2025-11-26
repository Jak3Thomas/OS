# Deployment Guide - Restaurant Management System

## 🌐 Overview

This guide covers deploying your restaurant management system to production. We'll use:
- **Backend**: Railway (or Render/Heroku)
- **Database**: Railway PostgreSQL (or Supabase)
- **Frontend**: Vercel (or Netlify)

All these platforms offer free tiers perfect for starting out!

## 📋 Pre-Deployment Checklist

- [ ] Code pushed to GitHub
- [ ] Environment variables documented
- [ ] Database schema finalized
- [ ] API endpoints tested locally
- [ ] Frontend builds without errors (`npm run build`)

## 🚂 Option 1: Deploy to Railway (Recommended)

### Step 1: Deploy Backend

1. **Create Railway Account**
   - Go to [railway.app](https://railway.app)
   - Sign up with GitHub

2. **Create New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository

3. **Configure Service**
   - Click on the service
   - Go to "Settings"
   - Set Root Directory: `/backend`
   - Set Build Command: `npm install && npx prisma generate && npx prisma migrate deploy`
   - Set Start Command: `npm start`

4. **Add PostgreSQL Database**
   - In your project, click "New"
   - Select "Database" → "PostgreSQL"
   - Railway will auto-inject `DATABASE_URL`

5. **Add Environment Variables**
   Click "Variables" tab and add:
   ```
   JWT_SECRET=<generate-random-string-here>
   FRONTEND_URL=https://your-app.vercel.app
   NODE_ENV=production
   ```

6. **Generate Domain**
   - Go to "Settings"
   - Click "Generate Domain"
   - Copy your backend URL (e.g., `your-app.up.railway.app`)

7. **Initial Database Setup**
   - Go to Railway PostgreSQL service
   - Click "Connect"
   - Copy connection details
   - Use a PostgreSQL client to connect
   - Create your first admin user

### Step 2: Deploy Frontend to Vercel

1. **Create Vercel Account**
   - Go to [vercel.com](https://vercel.com)
   - Sign up with GitHub

2. **Import Project**
   - Click "Add New Project"
   - Select your repository
   - Vercel auto-detects Vite

3. **Configure Build Settings**
   - Root Directory: `frontend`
   - Framework Preset: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`

4. **Add Environment Variables**
   ```
   VITE_API_URL=https://your-backend.up.railway.app/api
   ```

5. **Deploy**
   - Click "Deploy"
   - Wait for build to complete
   - Your app is live! 🎉

6. **Update Backend CORS**
   - Go back to Railway
   - Update `FRONTEND_URL` to your Vercel URL
   - Backend will restart automatically

## 🎨 Option 2: Deploy to Render + Vercel

### Backend to Render

1. **Create Render Account**
   - Go to [render.com](https://render.com)
   - Sign up with GitHub

2. **Create PostgreSQL Database**
   - Click "New +" → "PostgreSQL"
   - Name: `restaurant-db`
   - Select Free tier
   - Click "Create Database"
   - Copy the "Internal Database URL"

3. **Create Web Service**
   - Click "New +" → "Web Service"
   - Connect your repository
   - Configure:
     - Name: `restaurant-backend`
     - Root Directory: `backend`
     - Build Command: `npm install && npx prisma generate && npx prisma migrate deploy`
     - Start Command: `npm start`

4. **Add Environment Variables**
   ```
   DATABASE_URL=[your-internal-database-url]
   JWT_SECRET=[random-string]
   FRONTEND_URL=https://your-app.vercel.app
   NODE_ENV=production
   ```

5. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment
   - Copy your backend URL

### Frontend (Same as Option 1)
Follow Vercel steps above.

## 🔐 Security Checklist

Before going live:

- [ ] Change JWT_SECRET to a strong random string
- [ ] Use HTTPS URLs only
- [ ] Set up proper CORS origins
- [ ] Enable rate limiting (already in code)
- [ ] Set secure cookie flags if using sessions
- [ ] Review database permissions
- [ ] Set up database backups
- [ ] Enable error monitoring (Sentry)

## 📊 Environment Variables Reference

### Backend (.env)
```env
# Required
DATABASE_URL=postgresql://user:pass@host:5432/db
JWT_SECRET=your-super-secret-key-min-32-chars
FRONTEND_URL=https://your-frontend.vercel.app

# Optional
PORT=3000
NODE_ENV=production
```

### Frontend (.env)
```env
VITE_API_URL=https://your-backend.railway.app/api
```

## 🗄️ Database Management

### Running Migrations in Production

**Railway:**
```bash
# Migrations run automatically on deploy
# Or manually via Railway CLI:
railway run npx prisma migrate deploy
```

**Render:**
```bash
# SSH into your service
render ssh your-service-name
npx prisma migrate deploy
```

### Creating Admin User in Production

1. **Using Prisma Studio (Local)**
   ```bash
   # Set production DATABASE_URL
   DATABASE_URL="postgresql://..." npx prisma studio
   ```

2. **Using API**
   ```bash
   curl -X POST https://your-api.com/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{
       "email": "admin@restaurant.com",
       "password": "secure_password",
       "name": "Admin User",
       "role": "ADMIN"
     }'
   ```

3. **Direct Database Access**
   - Connect with TablePlus/DBeaver
   - Insert user with hashed password
   - Use [bcrypt generator](https://bcrypt-generator.com/)

## 🔄 Continuous Deployment

Both Railway and Render support auto-deployment:

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Update feature"
   git push origin main
   ```

2. **Automatic Deploy**
   - Railway/Render detects push
   - Runs build
   - Deploys new version
   - Zero downtime! 🎉

## 📈 Monitoring

### Railway
- View logs in dashboard
- Set up alerts for errors
- Monitor resource usage

### Render
- Real-time logs available
- Email alerts for failures
- Performance metrics

### Additional Tools
- **Sentry**: Error tracking
- **LogRocket**: Session replay
- **Datadog**: Full monitoring

## 🚀 Performance Optimization

### Backend
1. **Enable Prisma Connection Pooling**
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
     // Add this:
     relationMode = "prisma"
   }
   ```

2. **Add Redis Caching** (optional)
   ```bash
   npm install redis
   ```

### Frontend
1. **Enable Gzip Compression**
   Already handled by Vercel/Netlify

2. **Optimize Images**
   Use WebP format for faster loads

3. **Code Splitting**
   Already handled by Vite

## 🔧 Troubleshooting

### "Database connection failed"
- Verify DATABASE_URL is correct
- Check database is running
- Ensure IP whitelist includes Railway/Render

### "CORS errors"
- Update FRONTEND_URL in backend
- Check CORS settings in server.ts
- Verify URLs match exactly (no trailing /)

### "Migrations failed"
- Check database permissions
- Ensure schema is up to date locally
- Run `npx prisma migrate reset` locally first

### "Build failed"
- Check build logs
- Verify all dependencies in package.json
- Test build locally: `npm run build`

## 📱 Custom Domain Setup

### Vercel (Frontend)
1. Go to Project Settings
2. Click "Domains"
3. Add your domain (e.g., restaurant.com)
4. Update DNS records as shown
5. Wait for SSL certificate (automatic)

### Railway (Backend)
1. Go to Service Settings
2. Click "Domains"
3. Add custom domain (e.g., api.restaurant.com)
4. Update DNS CNAME
5. SSL auto-configured

### Update Environment Variables
```
# Backend
FRONTEND_URL=https://restaurant.com

# Frontend
VITE_API_URL=https://api.restaurant.com/api
```

## 🔄 Backup Strategy

### Automated Backups (Railway)
- Daily automatic backups
- Point-in-time recovery available
- Retention: 7 days (free) / 30 days (paid)

### Manual Backup
```bash
pg_dump $DATABASE_URL > backup-$(date +%Y%m%d).sql
```

### Restore from Backup
```bash
psql $DATABASE_URL < backup-20231215.sql
```

## 📞 Going Live Checklist

- [ ] Backend deployed and accessible
- [ ] Frontend deployed and accessible
- [ ] Database with production data
- [ ] Admin user created
- [ ] Floor plan configured
- [ ] Capacity limits set
- [ ] Test booking created
- [ ] Booking widget updated with production URL
- [ ] Custom domain configured (optional)
- [ ] SSL certificates active
- [ ] Error monitoring enabled
- [ ] Backups configured
- [ ] Team notified

## 🎉 Success!

Your restaurant management system is now live and ready to take bookings!

### Next Steps
1. Train your staff
2. Test thoroughly
3. Promote booking widget
4. Monitor for issues
5. Collect feedback

## 🆘 Support Resources

- **Railway Docs**: https://docs.railway.app
- **Render Docs**: https://render.com/docs
- **Vercel Docs**: https://vercel.com/docs
- **Prisma Docs**: https://www.prisma.io/docs
- **This Project's README**: ../README.md

---

Need help? Check the troubleshooting section or create an issue on GitHub!

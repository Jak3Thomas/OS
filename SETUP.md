# Restaurant Management System - Complete Setup Guide

## 🎯 What You're Building

A complete restaurant table management system with:
- Visual floor plan editor (drag & drop tables)
- Booking management with drag-to-assign
- Capacity control to prevent overbooking
- Pre-orders, allergies, and deposit tracking
- Real-time updates across all devices
- Embeddable booking widget for your website

## 📋 Prerequisites

Before starting, make sure you have:

1. **Node.js 18+**: [Download here](https://nodejs.org/)
2. **PostgreSQL 14+**: [Download here](https://www.postgresql.org/download/)
3. **Code Editor**: VS Code recommended
4. **Terminal**: Command line access

## 🚀 Step-by-Step Setup

### Step 1: Install PostgreSQL

**Mac (using Homebrew):**
```bash
brew install postgresql@14
brew services start postgresql@14
```

**Windows:**
- Download installer from postgresql.org
- Run installer with default settings
- Remember your password!

**Linux:**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

### Step 2: Create Database

Open terminal and run:
```bash
# Access PostgreSQL
psql postgres

# Create database
CREATE DATABASE restaurant_db;

# Create user (optional)
CREATE USER restaurant_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE restaurant_db TO restaurant_user;

# Exit
\q
```

### Step 3: Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env
```

**Edit .env file:**
```env
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/restaurant_db"
PORT=3000
NODE_ENV=development
JWT_SECRET="change_this_to_a_random_string_abcdef123456"
FRONTEND_URL="http://localhost:5173"
```

**Run database migrations:**
```bash
npx prisma migrate dev --name init
npx prisma generate
```

**Start backend server:**
```bash
npm run dev
```

You should see: `🚀 Server running on port 3000`

### Step 4: Create First Admin User

While backend is running, open a new terminal:

```bash
cd backend
npx prisma studio
```

This opens a database GUI at `http://localhost:5555`

1. Click on "User" model
2. Click "Add record"
3. Fill in:
   - Email: `admin@yourrestaurant.com`
   - Name: `Admin User`
   - Role: `ADMIN`
   - Password: Use [this tool](https://bcrypt-generator.com/) to hash your password
     - Enter your desired password (e.g., "admin123")
     - Copy the bcrypt hash
     - Paste into password field
4. Click "Save 1 change"

### Step 5: Frontend Setup

Open a NEW terminal window:

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Create .env file
echo "VITE_API_URL=http://localhost:3000/api" > .env

# Start development server
npm run dev
```

You should see: `Local: http://localhost:5173`

### Step 6: First Login

1. Open browser to `http://localhost:5173`
2. You'll see the login page
3. Enter your credentials:
   - Email: `admin@yourrestaurant.com`
   - Password: `admin123` (or whatever you set)
4. Click "Sign In"

🎉 **You're now logged into the system!**

## 🎨 Initial Configuration

### Step 1: Create Your Floor Plan

1. Click **"Floor Plan"** in the sidebar
2. You'll see an empty canvas
3. Use the sidebar to add tables:
   - Enter table name (e.g., "Table 1")
   - Set number of seats
   - Choose shape (Rectangle, Square, or Circle)
   - Click "Add Table"
4. Drag tables to position them
5. Click a table to select it
6. Drag corners to resize
7. All changes save automatically

**Pro Tips:**
- Use consistent naming (Table 1, Table 2, etc.)
- Position tables to match your actual restaurant
- Leave space between tables for walkways

### Step 2: Set Capacity Limits

1. Go to **"Dashboard"**
2. The system shows your current bookings
3. To set capacity:
   - Use the API or Prisma Studio
   - Navigate to "DefaultServiceSettings"
   - Set:
     - `maxCoversLunch`: Maximum lunch guests (e.g., 50)
     - `maxCoversDinner`: Maximum dinner guests (e.g., 80)
     - Service times as needed

### Step 3: Test a Booking

Use the embeddable widget or create via API:

```bash
curl -X POST http://localhost:3000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "customer": {
      "name": "John Doe",
      "phone": "555-1234",
      "email": "john@example.com"
    },
    "date": "2025-12-01",
    "time": "19:00",
    "partySize": 4,
    "depositAmount": 50,
    "depositPaid": true
  }'
```

Now go to **"Bookings"** page and you'll see your test booking!

## 🔄 Daily Workflow

### Morning Routine
1. Open dashboard
2. Check today's bookings
3. Review capacity vs. booked
4. Check for any special requests

### When Booking Arrives
1. Go to "Bookings" page
2. Select today's date
3. Drag booking from left sidebar onto a table
4. Click booking to see full details:
   - Pre-orders (if any)
   - Food allergies (highlighted in red!)
   - Deposit status
   - Special requests

### During Service
- Drag bookings between tables if needed
- Update booking status (Seated, Completed)
- All changes sync in real-time

## 🌐 Embedding Booking Widget

### For WordPress

1. Open `booking-widget.html`
2. Change `API_URL` to your production URL
3. In WordPress, edit page
4. Add "Custom HTML" block
5. Paste entire booking-widget.html content
6. Publish!

### For Webflow

1. Open booking-widget.html
2. Change `API_URL` to your production URL
3. In Webflow:
   - Add "Embed" element
   - Paste booking-widget.html content
   - Publish site

## 🚢 Going to Production

### Backend (Railway/Render)

1. Create account on [Railway.app](https://railway.app)
2. Click "New Project" → "Deploy from GitHub"
3. Select your repository
4. Set root directory to `/backend`
5. Add environment variables:
   ```
   DATABASE_URL=[provided by Railway PostgreSQL]
   JWT_SECRET=[generate random string]
   FRONTEND_URL=https://your-frontend.vercel.app
   NODE_ENV=production
   ```
6. Deploy!

### Frontend (Vercel)

1. Create account on [Vercel.com](https://vercel.com)
2. Click "Add New Project"
3. Import from GitHub
4. Set root directory to `/frontend`
5. Add environment variable:
   ```
   VITE_API_URL=https://your-backend.railway.app/api
   ```
6. Deploy!

### Update Booking Widget

1. Edit `booking-widget.html`
2. Change:
   ```javascript
   const API_URL = 'https://your-backend.railway.app/api';
   ```
3. Upload to your website

## 🐛 Common Issues & Solutions

### "Cannot connect to database"
- Check PostgreSQL is running: `pg_isready`
- Verify DATABASE_URL in .env
- Ensure database exists: `psql -l`

### "Prisma Client not generated"
```bash
cd backend
npx prisma generate
```

### "Port already in use"
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill

# Or change PORT in .env
```

### Frontend can't reach backend
- Check backend is running
- Verify VITE_API_URL matches backend URL
- Check CORS settings in backend/src/server.ts

### Bookings not appearing
- Check date selector
- Verify socket connection in browser console
- Refresh page

## 📊 Understanding the System

### Database Models

**FloorPlan**: Your restaurant layout
- Each restaurant has one active floor plan
- Contains multiple tables

**Table**: Individual tables
- Has position (x, y), size (width, height)
- Can be Rectangle, Square, or Circle
- Linked to bookings

**Booking**: A reservation
- Links to Customer and optionally Table
- Has status: PENDING, CONFIRMED, SEATED, COMPLETED
- Contains pre-orders and allergies

**Customer**: Guest information
- Name, email, phone
- Tracks all their bookings

### Real-time Updates

The system uses Socket.io for live updates:
- When booking is created → all users see it
- When table is assigned → updates instantly
- When status changes → syncs across devices

## 🎓 Next Steps

1. **Customize the UI**
   - Edit colors in `frontend/tailwind.config.js`
   - Modify layouts in component files

2. **Add Features**
   - Menu management
   - Email confirmations
   - SMS reminders
   - Analytics

3. **Integrate Payment**
   - Add Stripe for deposits
   - Handle refunds

4. **Multi-location**
   - Add restaurant model
   - Link users to locations

## 📞 Need Help?

1. Check the README.md
2. Review this SETUP.md
3. Check browser console for errors
4. Check server logs for backend issues
5. Verify all environment variables

## ✅ Success Checklist

- [ ] PostgreSQL installed and running
- [ ] Database created
- [ ] Backend running on port 3000
- [ ] Frontend running on port 5173
- [ ] Admin user created
- [ ] Can login successfully
- [ ] Floor plan created with tables
- [ ] Test booking created
- [ ] Can drag booking to table
- [ ] Booking details display correctly

**You're all set! 🎉**

Your restaurant now has a modern table management system!

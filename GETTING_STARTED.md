# 🍽️ Restaurant Table Management System

## Welcome! 👋

You've got a **complete, production-ready restaurant management system**! This is a full-stack TypeScript application with:

✅ Visual floor plan editor with drag-and-drop  
✅ Booking management system  
✅ Automatic capacity control  
✅ Pre-orders and allergy tracking  
✅ Real-time updates across devices  
✅ Embeddable booking widget for your website  

## 📦 What's Inside

```
restaurant-management/
├── backend/           # Node.js + Express API
├── frontend/          # React application
├── booking-widget.html # Embeddable widget
├── README.md          # Quick start guide
├── SETUP.md           # Detailed setup instructions
├── DEPLOYMENT.md      # Production deployment guide
├── PROJECT_OVERVIEW.md # Full architecture documentation
├── quick-start.sh     # Automated setup script
└── start.sh           # Run both servers at once
```

## 🚀 Quick Start (3 Steps)

### 1️⃣ Extract the Archive
```bash
tar -xzf restaurant-management-system.tar.gz
cd restaurant-management
```

### 2️⃣ Run Setup Script
```bash
chmod +x quick-start.sh
./quick-start.sh
```

This will:
- Create your PostgreSQL database
- Install all dependencies
- Set up environment variables
- Run database migrations

### 3️⃣ Start the Servers
```bash
chmod +x start.sh
./start.sh
```

Then open http://localhost:5173 in your browser!

## 📚 Documentation

| Document | What's Inside |
|----------|---------------|
| **README.md** | Quick start guide, features overview, API endpoints |
| **SETUP.md** | Detailed step-by-step setup for beginners |
| **DEPLOYMENT.md** | Deploy to production (Railway, Vercel, Render) |
| **PROJECT_OVERVIEW.md** | Full architecture, tech stack, scaling considerations |

## 🎯 Key Features

### For Restaurant Managers
- **Floor Plan Editor**: Visually design your restaurant layout
- **Booking Management**: See all reservations at a glance
- **Table Assignment**: Drag bookings onto tables
- **Capacity Control**: Never overbook again
- **Customer Database**: Track guest history automatically

### For Safety & Service
- **Allergy Tracking**: Critical safety feature with severity levels
- **Pre-orders**: Guests order in advance
- **Deposit Tracking**: Monitor payment status
- **Special Requests**: Never miss important notes

### For Your Website
- **Booking Widget**: Easy WordPress/Webflow integration
- **Real-time Availability**: Automatic capacity checking
- **Mobile Friendly**: Works on all devices

## 🛠️ Tech Stack

**Backend:**
- Node.js + Express + TypeScript
- PostgreSQL with Prisma ORM
- Socket.io for real-time updates
- JWT authentication + bcrypt

**Frontend:**
- React + TypeScript + Vite
- TailwindCSS for styling
- Konva.js for floor plan canvas
- @dnd-kit for drag-and-drop
- Zustand for state management

## 📖 First Time Setup Guide

### Prerequisites
1. **Node.js 18+** - [Download](https://nodejs.org/)
2. **PostgreSQL 14+** - [Download](https://www.postgresql.org/download/)
3. **Code Editor** - VS Code recommended

### Option A: Automated Setup (Recommended)
```bash
./quick-start.sh
```

### Option B: Manual Setup
See **SETUP.md** for detailed instructions

### Option C: Docker (Coming Soon)
```bash
docker-compose up
```

## 🎨 Using the System

### Step 1: Create Floor Plan
1. Login to the system
2. Go to "Floor Plan" page
3. Add tables using the sidebar
4. Drag to position them
5. Click to select and resize

### Step 2: Set Capacity
- Dashboard → View capacity settings
- Set max covers for lunch/dinner
- System prevents overbooking automatically

### Step 3: Manage Bookings
1. Go to "Bookings" page
2. Select a date
3. Drag bookings from left sidebar onto tables
4. Click any booking to see full details

### Step 4: Embed Widget
1. Open `booking-widget.html`
2. Update API_URL to your backend
3. Copy entire file content
4. Paste into WordPress/Webflow embed

## 🌐 Integration Guide

### WordPress
1. Edit page
2. Add "Custom HTML" block
3. Paste widget code
4. Publish

### Webflow
1. Add "Embed" element
2. Paste widget code
3. Publish site

### Custom Website
```html
<div id="restaurant-booking"></div>
<script src="booking-widget.html"></script>
```

## 🚢 Going to Production

See **DEPLOYMENT.md** for complete guide!

**Quick summary:**
1. Deploy backend to Railway (free tier)
2. Deploy frontend to Vercel (free tier)
3. Set environment variables
4. Update booking widget URL
5. You're live! 🎉

**Estimated cost:** $0-20/month

## 🔐 Security Checklist

Before going live:
- [ ] Change JWT_SECRET to random string
- [ ] Use strong passwords
- [ ] Enable HTTPS
- [ ] Set up CORS properly
- [ ] Configure database backups
- [ ] Enable error monitoring

## 📊 What Each File Does

### Backend Files
```
backend/
├── src/
│   ├── server.ts                 # Main server + Socket.io
│   ├── controllers/              # Business logic
│   │   ├── auth.controller.ts    # Login/register
│   │   ├── booking.controller.ts # Booking CRUD + assignment
│   │   ├── table.controller.ts   # Table management
│   │   └── ...
│   ├── routes/                   # API endpoints
│   ├── middleware/auth.ts        # JWT verification
│   └── lib/prisma.ts            # Database client
├── prisma/schema.prisma         # Database models
└── package.json                 # Dependencies
```

### Frontend Files
```
frontend/
├── src/
│   ├── App.tsx                  # Main app + routing
│   ├── pages/
│   │   ├── Dashboard.tsx        # Overview page
│   │   ├── FloorPlanEditor.tsx  # Canvas editor
│   │   └── BookingManagement.tsx # Drag-and-drop
│   ├── components/Layout.tsx    # Navigation
│   ├── store/useStore.ts        # Global state
│   └── lib/api.ts              # Backend API client
└── package.json                 # Dependencies
```

## 🆘 Troubleshooting

### "Cannot connect to database"
```bash
# Check PostgreSQL is running
pg_isready

# Verify DATABASE_URL in backend/.env
```

### "npm install failed"
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and try again
rm -rf node_modules package-lock.json
npm install
```

### "Port already in use"
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill

# Or change PORT in backend/.env
```

### Frontend won't load
```bash
# Check backend is running on port 3000
curl http://localhost:3000/health

# Verify VITE_API_URL in frontend/.env
```

## 🎓 Learning Resources

### Understanding the Code
1. Start with **backend/src/server.ts** - See how Express is set up
2. Read **backend/prisma/schema.prisma** - Understand data models
3. Check **frontend/src/App.tsx** - See routing setup
4. Explore **frontend/src/pages/** - See how each page works

### Adding Features
1. Add model to `schema.prisma`
2. Run `npx prisma migrate dev`
3. Create controller in `backend/src/controllers/`
4. Add routes in `backend/src/routes/`
5. Create API methods in `frontend/src/lib/api.ts`
6. Build UI components

## 💡 Next Steps

### Immediate
- [ ] Run quick-start.sh
- [ ] Login to system
- [ ] Create floor plan
- [ ] Test booking flow
- [ ] Try booking widget

### This Week
- [ ] Set up production environment
- [ ] Deploy to Railway/Vercel
- [ ] Integrate widget on website
- [ ] Train staff
- [ ] Start taking real bookings

### This Month
- [ ] Customize branding/colors
- [ ] Add email notifications
- [ ] Set up SMS reminders
- [ ] Enable payment processing
- [ ] Build mobile app (optional)

## 🤝 Support & Community

### Getting Help
1. Check documentation (README, SETUP, DEPLOYMENT)
2. Review code comments
3. Search GitHub issues
4. Check Stack Overflow

### Reporting Issues
- Include error messages
- Describe steps to reproduce
- Mention your OS and Node version
- Attach relevant logs

## 📈 Success Metrics

Track these to measure success:
- ✅ Zero double-bookings
- ✅ 2+ hours saved per day
- ✅ 15% increase in table turnover
- ✅ Higher customer satisfaction
- ✅ No allergy incidents

## 🎉 You're Ready!

Everything you need is in this package:
- ✅ Complete source code
- ✅ Database schema
- ✅ Documentation
- ✅ Setup scripts
- ✅ Booking widget
- ✅ Deployment guide

**Time to build something amazing!** 🚀

---

## 📞 Quick Reference

**Start Development:**
```bash
./start.sh
```

**Run Backend Only:**
```bash
cd backend && npm run dev
```

**Run Frontend Only:**
```bash
cd frontend && npm run dev
```

**Database Management:**
```bash
cd backend && npx prisma studio
```

**Build for Production:**
```bash
# Backend
cd backend && npm run build

# Frontend
cd frontend && npm run build
```

---

Built with ❤️ for restaurants everywhere.

**Happy building! 🎊**

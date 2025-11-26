# RestaurantOS - Complete Table Management System

A modern, production-ready restaurant table management system with real-time booking management, visual floor plan editor, and capacity control.

## 🎯 Features

### Core Features
- **Visual Floor Plan Editor**: Drag-and-drop interface to design restaurant layout
- **Booking Management**: Drag bookings onto tables with real-time updates
- **Capacity Control**: Set daily cover limits that automatically prevent overbooking
- **Customer Database**: Track customer history and preferences
- **Pre-orders**: Customers can pre-order items with their reservation
- **Allergy Management**: Track food allergies with severity levels
- **Deposit Tracking**: Monitor payment status for deposits
- **Real-time Updates**: Socket.io for live booking updates across devices
- **Embeddable Booking Widget**: Integrate booking form into WordPress/Webflow sites

### Technical Stack
- **Backend**: Node.js, Express, TypeScript, PostgreSQL, Prisma ORM, Socket.io
- **Frontend**: React, TypeScript, Vite, TailwindCSS, Konva.js, @dnd-kit
- **Real-time**: Socket.io for live updates
- **Authentication**: JWT tokens with bcrypt password hashing

## 📁 Project Structure

```
restaurant-management/
├── backend/              # Node.js + Express API
│   ├── src/
│   │   ├── controllers/  # Business logic
│   │   ├── routes/       # API endpoints
│   │   ├── middleware/   # Auth & validation
│   │   ├── lib/          # Database client
│   │   └── server.ts     # Main server file
│   ├── prisma/
│   │   └── schema.prisma # Database schema
│   └── package.json
│
└── frontend/            # React application
    ├── src/
    │   ├── components/  # Reusable components
    │   ├── pages/       # Main pages
    │   ├── store/       # State management (Zustand)
    │   ├── lib/         # API client
    │   └── App.tsx
    └── package.json
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- PostgreSQL 14+
- npm or yarn

### Backend Setup

1. **Navigate to backend directory**
```bash
cd backend
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
```

Edit `.env` with your settings:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/restaurant_db"
PORT=3000
NODE_ENV=development
JWT_SECRET="your-super-secret-jwt-key"
FRONTEND_URL="http://localhost:5173"
```

4. **Set up database**
```bash
# Create PostgreSQL database
createdb restaurant_db

# Run Prisma migrations
npx prisma migrate dev --name init

# Generate Prisma client
npx prisma generate
```

5. **Create first admin user** (optional - run Prisma Studio)
```bash
npx prisma studio
```
Then manually create a user with:
- Email: admin@demo.com
- Password hash (for "demo123"): Use bcrypt to hash
- Role: ADMIN

OR use the register endpoint to create your first user.

6. **Start the server**
```bash
npm run dev
```

Server will run on `http://localhost:3000`

### Frontend Setup

1. **Navigate to frontend directory**
```bash
cd ../frontend
```

2. **Install dependencies**
```bash
npm install
```

3. **Create .env file**
```bash
echo "VITE_API_URL=http://localhost:3000/api" > .env
```

4. **Start development server**
```bash
npm run dev
```

Frontend will run on `http://localhost:5173`

## 📱 Using the System

### 1. Login
- Navigate to `http://localhost:5173/login`
- Use your admin credentials

### 2. Set Up Floor Plan
- Go to "Floor Plan" page
- Add tables using the sidebar
- Drag tables to position them
- Click to select and resize tables
- Tables are automatically saved

### 3. Configure Capacity
- Go to "Dashboard"
- Set maximum covers for lunch and dinner services
- Booking form will automatically prevent overbooking

### 4. Manage Bookings
- Go to "Bookings" page
- View all bookings for selected date
- Drag unassigned bookings onto tables
- Click any booking to see full details:
  - Customer info
  - Pre-orders
  - Food allergies (highlighted in red)
  - Deposit status
  - Special requests

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Bookings
- `GET /api/bookings?date=YYYY-MM-DD` - Get bookings
- `POST /api/bookings` - Create booking
- `PUT /api/bookings/:id` - Update booking
- `POST /api/bookings/:id/assign-table` - Assign table
- `DELETE /api/bookings/:id` - Delete booking

### Floor Plans & Tables
- `GET /api/floor-plans/active` - Get active floor plan
- `POST /api/floor-plans` - Create floor plan
- `GET /api/tables` - Get all tables
- `POST /api/tables` - Create table
- `PUT /api/tables/:id` - Update table
- `PUT /api/tables/batch` - Batch update tables

### Settings
- `GET /api/settings/default` - Get default settings
- `PUT /api/settings/default` - Update default settings
- `GET /api/settings/availability?date=YYYY-MM-DD` - Get availability

## 🌐 Embeddable Booking Widget

### For WordPress

1. Add this HTML to a page/post:
```html
<div id="restaurant-booking-widget"></div>
<script src="https://your-domain.com/booking-widget.js"></script>
```

2. The widget will automatically integrate with your backend

### For Webflow

1. Add an Embed element
2. Paste the same HTML code
3. The widget will render on your page

## 🔐 Security Features

- JWT authentication with HTTP-only tokens
- Bcrypt password hashing
- Rate limiting on API endpoints
- Helmet.js security headers
- CORS protection
- Input validation
- SQL injection protection via Prisma

## 📊 Database Schema

### Key Models
- **User**: Staff authentication
- **FloorPlan**: Restaurant layouts
- **Table**: Individual tables with position data
- **Customer**: Customer information
- **Booking**: Reservations with all details
- **PreOrder**: Pre-ordered items
- **Allergy**: Food allergy tracking
- **ServiceSettings**: Daily capacity limits

## 🚢 Deployment

### Backend Deployment (Railway/Render/Heroku)

1. Push code to GitHub
2. Connect to deployment platform
3. Set environment variables:
   - `DATABASE_URL`
   - `JWT_SECRET`
   - `FRONTEND_URL`
   - `NODE_ENV=production`
4. Platform will auto-deploy

### Frontend Deployment (Vercel/Netlify)

1. Push code to GitHub
2. Connect to Vercel/Netlify
3. Set build command: `npm run build`
4. Set output directory: `dist`
5. Add environment variable: `VITE_API_URL=https://your-backend-url.com/api`

### Database (Supabase/Neon/Railway)

1. Create PostgreSQL database
2. Copy connection string
3. Update `DATABASE_URL` in backend
4. Run migrations: `npx prisma migrate deploy`

## 🧪 Testing

### Test the booking flow:
1. Create a floor plan with tables
2. Set capacity limits
3. Create a test booking via API:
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
    "depositPaid": true,
    "preOrders": [
      {
        "itemName": "Steak",
        "quantity": 2,
        "price": 45.00
      }
    ],
    "allergies": [
      {
        "allergen": "Peanuts",
        "severity": "SEVERE",
        "notes": "Severe reaction"
      }
    ]
  }'
```

## 🎨 Customization

### Changing Colors
Edit `frontend/tailwind.config.js`:
```javascript
colors: {
  primary: {
    // Change these hex values
    600: '#YOUR_COLOR',
    // ...
  }
}
```

### Adding New Features
1. Add database model in `backend/prisma/schema.prisma`
2. Create migration: `npx prisma migrate dev`
3. Add controller in `backend/src/controllers/`
4. Add routes in `backend/src/routes/`
5. Add API calls in `frontend/src/lib/api.ts`
6. Create UI components

## 🐛 Troubleshooting

### Backend won't start
- Check PostgreSQL is running: `pg_isready`
- Verify DATABASE_URL in .env
- Run migrations: `npx prisma migrate dev`

### Frontend can't connect to backend
- Check VITE_API_URL in frontend/.env
- Verify backend is running on correct port
- Check CORS settings in backend

### Socket.io not connecting
- Verify WebSocket support on hosting platform
- Check firewall/proxy settings
- Ensure FRONTEND_URL is correct in backend

## 📝 License

MIT License - feel free to use this for commercial projects!

## 🤝 Support

For issues or questions:
1. Check this README thoroughly
2. Review the code comments
3. Check API endpoint documentation above
4. Verify environment variables are set correctly

## 🎉 Features Coming Soon

- Email notifications for bookings
- SMS reminders
- Menu management
- Staff scheduling
- Analytics dashboard
- Multi-location support

---

Built with ❤️ for restaurant owners who want a modern booking system.

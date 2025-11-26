#!/bin/bash

echo "🍽️  Restaurant Management System - Quick Start"
echo "=============================================="
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo -e "${GREEN}✓ Node.js installed${NC}"

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo -e "${RED}❌ PostgreSQL is not installed${NC}"
    echo "Please install PostgreSQL from https://www.postgresql.org/download/"
    exit 1
fi

echo -e "${GREEN}✓ PostgreSQL installed${NC}"
echo ""

# Database setup
echo -e "${YELLOW}📊 Setting up database...${NC}"
read -p "Enter PostgreSQL username (default: postgres): " PG_USER
PG_USER=${PG_USER:-postgres}

read -sp "Enter PostgreSQL password: " PG_PASSWORD
echo ""

# Create database
export PGPASSWORD=$PG_PASSWORD
psql -U $PG_USER -c "CREATE DATABASE restaurant_db;" 2>/dev/null
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Database created${NC}"
else
    echo -e "${YELLOW}⚠ Database might already exist${NC}"
fi

# Backend setup
echo ""
echo -e "${YELLOW}⚙️  Setting up backend...${NC}"
cd backend

if [ ! -f ".env" ]; then
    cp .env.example .env
    
    # Update DATABASE_URL
    sed -i.bak "s|postgresql://username:password@localhost:5432/restaurant_db|postgresql://$PG_USER:$PG_PASSWORD@localhost:5432/restaurant_db|g" .env
    
    # Generate random JWT secret
    JWT_SECRET=$(openssl rand -base64 32)
    sed -i.bak "s|your-super-secret-jwt-key-change-this-in-production|$JWT_SECRET|g" .env
    
    echo -e "${GREEN}✓ Backend .env created${NC}"
fi

npm install
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Backend npm install failed${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Backend dependencies installed${NC}"

# Run migrations
npx prisma migrate dev --name init
npx prisma generate
echo -e "${GREEN}✓ Database migrations completed${NC}"

cd ..

# Frontend setup
echo ""
echo -e "${YELLOW}🎨 Setting up frontend...${NC}"
cd frontend

if [ ! -f ".env" ]; then
    echo "VITE_API_URL=http://localhost:3000/api" > .env
    echo -e "${GREEN}✓ Frontend .env created${NC}"
fi

npm install
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Frontend npm install failed${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Frontend dependencies installed${NC}"

cd ..

# Success message
echo ""
echo -e "${GREEN}✅ Setup complete!${NC}"
echo ""
echo "📝 Next steps:"
echo "   1. Start backend:  cd backend && npm run dev"
echo "   2. Start frontend: cd frontend && npm run dev"
echo "   3. Open http://localhost:5173 in your browser"
echo ""
echo "🔐 Create your first admin user:"
echo "   cd backend && npx prisma studio"
echo "   Then create a User with your email and hashed password"
echo ""
echo "📖 Read SETUP.md for detailed instructions"
echo ""

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // 1. Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  const admin = await prisma.user.upsert({
    where: { email: 'admin@restaurant.com' },
    update: {
      password: hashedPassword,
      role: 'ADMIN',
    },
    create: {
      email: 'admin@restaurant.com',
      name: 'Admin User',
      password: hashedPassword,
      role: 'ADMIN',
    },
  });

  console.log('✅ Admin user created/updated');
  console.log('   Email: admin@restaurant.com');
  console.log('   Password: admin123');

  // 2. Create iPad user
  const ipadPassword = await bcrypt.hash('ipad123', 10);
  
  const ipadUser = await prisma.user.upsert({
    where: { email: 'ipad@restaurant.com' },
    update: {
      password: ipadPassword,
      role: 'ORDERS',
    },
    create: {
      email: 'ipad@restaurant.com',
      name: 'iPad Staff',
      password: ipadPassword,
      role: 'ORDERS',
    },
  });

  console.log('✅ iPad user created/updated');
  console.log('   Email: ipad@restaurant.com');
  console.log('   Password: ipad123');
  console.log('   Role: ORDERS (iPad only sees ordering interface)');

  // 3. Create Bar user
  const barPassword = await bcrypt.hash('bar123', 10);
  
  const barUser = await prisma.user.upsert({
    where: { email: 'bar@restaurant.com' },
    update: {
      password: barPassword,
      role: 'BAR',
    },
    create: {
      email: 'bar@restaurant.com',
      name: 'Bar Staff',
      password: barPassword,
      role: 'BAR',
    },
  });

  console.log('✅ Bar user created/updated');
  console.log('   Email: bar@restaurant.com');
  console.log('   Password: bar123');
  console.log('   Role: BAR (Bar display + Orders for payment)');

  // 4. Create Kitchen user
  const kitchenPassword = await bcrypt.hash('kitchen123', 10);
  
  const kitchenUser = await prisma.user.upsert({
    where: { email: 'kitchen@restaurant.com' },
    update: {
      password: kitchenPassword,
      role: 'KITCHEN',
    },
    create: {
      email: 'kitchen@restaurant.com',
      name: 'Kitchen Staff',
      password: kitchenPassword,
      role: 'KITCHEN',
    },
  });

  console.log('✅ Kitchen user created/updated');
  console.log('   Email: kitchen@restaurant.com');
  console.log('   Password: kitchen123');
  console.log('   Role: KITCHEN (Kitchen display + Bookings with allergies)');

  // 5. Create default settings
  const settings = await prisma.defaultServiceSettings.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      maxCoversLunch: 0,
      maxCoversDinner: 80,
      lunchStartTime: '12:00',
      lunchEndTime: '15:00',
      dinnerStartTime: '18:00',
      dinnerEndTime: '23:00',
      isLunchAvailable: false,
      isDinnerAvailable: true,
    },
  });

  console.log('✅ Default settings created');

  // 6. Create floor plan
  const floorPlan = await prisma.floorPlan.upsert({
    where: { id: 'main-floor' },
    update: { isActive: true },
    create: {
      id: 'main-floor',
      name: 'Main Floor',
      isActive: true,
      width: 1200,
      height: 800,
    },
  });

  console.log('✅ Floor plan created');

  // 7. Create sample tables
  const tables = [];
  for (let i = 1; i <= 20; i++) {
    const seats = i <= 10 ? 4 : i <= 15 ? 2 : 6;
    const row = Math.floor((i - 1) / 5);
    const col = (i - 1) % 5;
    
    tables.push({
      floorPlanId: floorPlan.id,
      name: `Table ${i}`,
      seats,
      shape: 'RECTANGLE',
      x: 50 + (col * 180),
      y: 50 + (row * 130),
      width: seats <= 2 ? 80 : seats <= 4 ? 120 : 160,
      height: seats <= 2 ? 50 : seats <= 4 ? 80 : 90,
      rotation: 0,
    });
  }

  await prisma.table.deleteMany({ where: { floorPlanId: floorPlan.id } });
  await prisma.table.createMany({ data: tables });

  console.log('✅ Created 20 sample tables');

  // 8. Create menu categories
  const drinksCategory = await prisma.menuCategory.upsert({
    where: { id: 'drinks-cat' },
    update: {},
    create: {
      id: 'drinks-cat',
      name: 'Drinks',
      type: 'DRINKS',
      sortOrder: 1,
    },
  });

  const startersCategory = await prisma.menuCategory.upsert({
    where: { id: 'starters-cat' },
    update: {},
    create: {
      id: 'starters-cat',
      name: 'Appetizers',
      type: 'STARTERS',
      sortOrder: 2,
    },
  });

  const mainsCategory = await prisma.menuCategory.upsert({
    where: { id: 'mains-cat' },
    update: {},
    create: {
      id: 'mains-cat',
      name: 'Main Courses',
      type: 'MAINS',
      sortOrder: 3,
    },
  });

  const sidesCategory = await prisma.menuCategory.upsert({
    where: { id: 'sides-cat' },
    update: {},
    create: {
      id: 'sides-cat',
      name: 'Sides',
      type: 'SIDES',
      sortOrder: 4,
    },
  });

  const dessertsCategory = await prisma.menuCategory.upsert({
    where: { id: 'desserts-cat' },
    update: {},
    create: {
      id: 'desserts-cat',
      name: 'Desserts',
      type: 'DESSERTS',
      sortOrder: 5,
    },
  });

  console.log('✅ Created 5 menu categories');

  // 9. Create sample menu items
  const menuItems = [
    // Drinks
    { categoryId: drinksCategory.id, name: 'House Red Wine', description: 'Full-bodied Cabernet Sauvignon', price: 45, sortOrder: 1 },
    { categoryId: drinksCategory.id, name: 'House White Wine', description: 'Crisp Chardonnay', price: 42, sortOrder: 2 },
    { categoryId: drinksCategory.id, name: 'Champagne', description: 'French Brut', price: 85, sortOrder: 3 },
    { categoryId: drinksCategory.id, name: 'Signature Cocktail', description: 'Mixologist special', price: 18, sortOrder: 4 },
    { categoryId: drinksCategory.id, name: 'Craft Beer', description: 'Local IPA', price: 12, sortOrder: 5 },
    
    // Starters
    { categoryId: startersCategory.id, name: 'Bruschetta', description: 'Tomato, basil, garlic on toasted bread', price: 16, sortOrder: 1 },
    { categoryId: startersCategory.id, name: 'Caesar Salad', description: 'Romaine, parmesan, house dressing', price: 18, sortOrder: 2 },
    { categoryId: startersCategory.id, name: 'French Onion Soup', description: 'Classic with gruyere cheese', price: 14, sortOrder: 3 },
    { categoryId: startersCategory.id, name: 'Oysters', description: 'Half dozen fresh oysters', price: 24, sortOrder: 4 },
    { categoryId: startersCategory.id, name: 'Calamari', description: 'Crispy fried squid with aioli', price: 19, sortOrder: 5 },
    
    // Mains
    { categoryId: mainsCategory.id, name: 'Ribeye Steak', description: '16oz prime ribeye with herb butter', price: 58, sortOrder: 1 },
    { categoryId: mainsCategory.id, name: 'Pan-Seared Salmon', description: 'Atlantic salmon with lemon butter', price: 42, sortOrder: 2 },
    { categoryId: mainsCategory.id, name: 'Lobster Linguine', description: 'Fresh lobster in creamy sauce', price: 48, sortOrder: 3 },
    { categoryId: mainsCategory.id, name: 'Lamb Chops', description: 'New Zealand lamb with rosemary', price: 52, sortOrder: 4 },
    { categoryId: mainsCategory.id, name: 'Mushroom Risotto', description: 'Creamy arborio rice with wild mushrooms', price: 32, sortOrder: 5 },
    
    // Sides
    { categoryId: sidesCategory.id, name: 'Truffle Fries', description: 'Hand-cut fries with truffle oil', price: 12, sortOrder: 1 },
    { categoryId: sidesCategory.id, name: 'Grilled Asparagus', description: 'With lemon zest', price: 10, sortOrder: 2 },
    { categoryId: sidesCategory.id, name: 'Mashed Potatoes', description: 'Creamy garlic mashed potatoes', price: 9, sortOrder: 3 },
    { categoryId: sidesCategory.id, name: 'Seasonal Vegetables', description: 'Chef selection', price: 11, sortOrder: 4 },
    
    // Desserts
    { categoryId: dessertsCategory.id, name: 'Tiramisu', description: 'Classic Italian dessert', price: 14, sortOrder: 1 },
    { categoryId: dessertsCategory.id, name: 'Chocolate Lava Cake', description: 'Warm cake with vanilla ice cream', price: 15, sortOrder: 2 },
    { categoryId: dessertsCategory.id, name: 'Crème Brûlée', description: 'Classic French custard', price: 13, sortOrder: 3 },
    { categoryId: dessertsCategory.id, name: 'Cheesecake', description: 'New York style with berry compote', price: 12, sortOrder: 4 },
  ];

  await prisma.menuItem.deleteMany();
  await prisma.menuItem.createMany({ data: menuItems });

  console.log('✅ Created 23 sample menu items');

  console.log('\n🎉 Database seeded successfully!\n');
  console.log('📝 LOGIN CREDENTIALS:');
  console.log('   Admin: admin@restaurant.com / admin123');
  console.log('   iPad: ipad@restaurant.com / ipad123\n');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

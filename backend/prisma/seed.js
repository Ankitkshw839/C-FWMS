/**
 * Seed Script for C-FWMS Database
 * Populates database with sample data for testing
 */

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clear existing data (in development only)
  await prisma.inventoryUsage.deleteMany();
  await prisma.wasteLog.deleteMany();
  await prisma.dailyConsumption.deleteMany();
  await prisma.dailyPreparation.deleteMany();
  await prisma.mealMenu.deleteMany();
  await prisma.inventory.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.meal.deleteMany();
  await prisma.user.deleteMany();

  console.log('✨ Cleared existing data');

  // 1. Create Users
  const hashedAdminPassword = await bcrypt.hash('admin123', 10);
  const hashedStaffPassword = await bcrypt.hash('staff123', 10);

  const admin = await prisma.user.create({
    data: {
      name: 'Admin User',
      email: 'admin@canteen.com',
      passwordHash: hashedAdminPassword,
      role: 'ADMIN',
    },
  });

  const staff = await prisma.user.create({
    data: {
      name: 'Staff Member',
      email: 'staff@canteen.com',
      passwordHash: hashedStaffPassword,
      role: 'STAFF',
    },
  });

  console.log('👤 Created users');

  // 2. Create Meals (Breakfast, Lunch, Snacks, Dinner)
  const breakfast = await prisma.meal.create({
    data: { mealType: 'Breakfast', timeSlot: '07:00-09:00' },
  });

  const lunch = await prisma.meal.create({
    data: { mealType: 'Lunch', timeSlot: '12:00-14:00' },
  });

  const snacks = await prisma.meal.create({
    data: { mealType: 'Snacks', timeSlot: '16:00-17:00' },
  });

  const dinner = await prisma.meal.create({
    data: { mealType: 'Dinner', timeSlot: '19:00-21:00' },
  });

  console.log('🍽️  Created meals');

  // 3. Create Menu Items
  const menuItems = await prisma.menuItem.createMany({
    data: [
      // Breakfast items
      { itemName: 'Idli', category: 'Main Course', calories: 150 },
      { itemName: 'Dosa', category: 'Main Course', calories: 200 },
      { itemName: 'Poha', category: 'Main Course', calories: 180 },
      { itemName: 'Upma', category: 'Main Course', calories: 170 },
      { itemName: 'Tea', category: 'Beverage', calories: 50 },
      { itemName: 'Coffee', category: 'Beverage', calories: 60 },
      
      // Lunch items
      { itemName: 'Rice', category: 'Main Course', calories: 250 },
      { itemName: 'Roti', category: 'Main Course', calories: 120 },
      { itemName: 'Dal', category: 'Side Dish', calories: 150 },
      { itemName: 'Sambar', category: 'Side Dish', calories: 100 },
      { itemName: 'Paneer Curry', category: 'Main Course', calories: 300 },
      { itemName: 'Mixed Veg', category: 'Side Dish', calories: 120 },
      { itemName: 'Curd', category: 'Side Dish', calories: 80 },
      { itemName: 'Salad', category: 'Side Dish', calories: 40 },
      
      // Snacks items
      { itemName: 'Samosa', category: 'Main Course', calories: 250 },
      { itemName: 'Pakora', category: 'Main Course', calories: 200 },
      { itemName: 'Sandwich', category: 'Main Course', calories: 220 },
      { itemName: 'Fruit Juice', category: 'Beverage', calories: 100 },
      
      // Dinner items (similar to lunch)
      { itemName: 'Biryani', category: 'Main Course', calories: 400 },
      { itemName: 'Naan', category: 'Main Course', calories: 140 },
    ],
  });

  console.log('📋 Created menu items');

  // Get created menu items for meal assignments
  const allMenuItems = await prisma.menuItem.findMany();
  
  // 4. Create Meal-Menu relationships
  await prisma.mealMenu.createMany({
    data: [
      // Breakfast
      { mealId: breakfast.id, itemId: allMenuItems.find(i => i.itemName === 'Idli').id },
      { mealId: breakfast.id, itemId: allMenuItems.find(i => i.itemName === 'Dosa').id },
      { mealId: breakfast.id, itemId: allMenuItems.find(i => i.itemName === 'Poha').id },
      { mealId: breakfast.id, itemId: allMenuItems.find(i => i.itemName === 'Tea').id },
      { mealId: breakfast.id, itemId: allMenuItems.find(i => i.itemName === 'Coffee').id },
      
      // Lunch
      { mealId: lunch.id, itemId: allMenuItems.find(i => i.itemName === 'Rice').id },
      { mealId: lunch.id, itemId: allMenuItems.find(i => i.itemName === 'Roti').id },
      { mealId: lunch.id, itemId: allMenuItems.find(i => i.itemName === 'Dal').id },
      { mealId: lunch.id, itemId: allMenuItems.find(i => i.itemName === 'Sambar').id },
      { mealId: lunch.id, itemId: allMenuItems.find(i => i.itemName === 'Paneer Curry').id },
      { mealId: lunch.id, itemId: allMenuItems.find(i => i.itemName === 'Curd').id },
      
      // Snacks
      { mealId: snacks.id, itemId: allMenuItems.find(i => i.itemName === 'Samosa').id },
      { mealId: snacks.id, itemId: allMenuItems.find(i => i.itemName === 'Sandwich').id },
      { mealId: snacks.id, itemId: allMenuItems.find(i => i.itemName === 'Fruit Juice').id },
      
      // Dinner
      { mealId: dinner.id, itemId: allMenuItems.find(i => i.itemName === 'Biryani').id },
      { mealId: dinner.id, itemId: allMenuItems.find(i => i.itemName === 'Roti').id },
      { mealId: dinner.id, itemId: allMenuItems.find(i => i.itemName === 'Dal').id },
    ],
  });

  console.log('🔗 Created meal-menu relationships');

  // 5. Create Inventory items
  await prisma.inventory.createMany({
    data: [
      { name: 'Rice', stockQuantity: 500, unit: 'kg', minThreshold: 50 },
      { name: 'Wheat Flour', stockQuantity: 300, unit: 'kg', minThreshold: 40 },
      { name: 'Dal (Lentils)', stockQuantity: 200, unit: 'kg', minThreshold: 30 },
      { name: 'Potatoes', stockQuantity: 150, unit: 'kg', minThreshold: 20 },
      { name: 'Onions', stockQuantity: 100, unit: 'kg', minThreshold: 15 },
      { name: 'Tomatoes', stockQuantity: 80, unit: 'kg', minThreshold: 15 },
      { name: 'Oil', stockQuantity: 100, unit: 'liters', minThreshold: 20 },
      { name: 'Milk', stockQuantity: 150, unit: 'liters', minThreshold: 30 },
      { name: 'Paneer', stockQuantity: 50, unit: 'kg', minThreshold: 10 },
      { name: 'Tea Powder', stockQuantity: 20, unit: 'kg', minThreshold: 5 },
      { name: 'Coffee Powder', stockQuantity: 15, unit: 'kg', minThreshold: 5 },
      { name: 'Sugar', stockQuantity: 100, unit: 'kg', minThreshold: 20 },
      { name: 'Salt', stockQuantity: 50, unit: 'kg', minThreshold: 10 },
      { name: 'Spices Mix', stockQuantity: 30, unit: 'kg', minThreshold: 5 },
    ],
  });

  console.log('📦 Created inventory items');

  // 6. Create sample Daily Preparation data for last 10 days
  const today = new Date();
  const preparations = [];

  for (let i = 9; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);

    // Breakfast preparations
    preparations.push(
      { mealId: breakfast.id, itemName: 'Idli', date, quantityPrepared: 50 + Math.random() * 20, unit: 'kg' },
      { mealId: breakfast.id, itemName: 'Tea', date, quantityPrepared: 30 + Math.random() * 10, unit: 'liters' }
    );

    // Lunch preparations
    preparations.push(
      { mealId: lunch.id, itemName: 'Rice', date, quantityPrepared: 80 + Math.random() * 30, unit: 'kg' },
      { mealId: lunch.id, itemName: 'Dal', date, quantityPrepared: 40 + Math.random() * 15, unit: 'kg' },
      { mealId: lunch.id, itemName: 'Paneer Curry', date, quantityPrepared: 35 + Math.random() * 15, unit: 'kg' }
    );

    // Snacks preparations
    preparations.push(
      { mealId: snacks.id, itemName: 'Samosa', date, quantityPrepared: 25 + Math.random() * 10, unit: 'kg' }
    );

    // Dinner preparations
    preparations.push(
      { mealId: dinner.id, itemName: 'Biryani', date, quantityPrepared: 70 + Math.random() * 25, unit: 'kg' }
    );
  }

  for (const prep of preparations) {
    const createdPrep = await prisma.dailyPreparation.create({ data: prep });

    // Create consumption data (85-95% of prepared)
    const consumptionRate = 0.85 + Math.random() * 0.10;
    const quantityConsumed = createdPrep.quantityPrepared * consumptionRate;
    const studentsServed = Math.floor(150 + Math.random() * 100);

    await prisma.dailyConsumption.create({
      data: {
        prepId: createdPrep.id,
        studentsServed,
        quantityConsumed,
        date: createdPrep.date,
      },
    });

    // Create waste log
    const leftoverQuantity = createdPrep.quantityPrepared - quantityConsumed;
    const wastePercent = (leftoverQuantity / createdPrep.quantityPrepared) * 100;

    await prisma.wasteLog.create({
      data: {
        prepId: createdPrep.id,
        leftoverQuantity,
        wastePercent,
        date: createdPrep.date,
        notes: wastePercent > 15 ? 'High waste - investigate demand' : null,
      },
    });
  }

  console.log('📊 Created daily preparation, consumption, and waste data');

  console.log('✅ Database seeding completed successfully!');
  console.log('\n📧 Login Credentials:');
  console.log('Admin - Email: admin@canteen.com, Password: admin123');
  console.log('Staff - Email: staff@canteen.com, Password: staff123');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

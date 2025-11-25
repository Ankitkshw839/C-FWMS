const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting basic database seeding...');

  // Clear existing data
  await prisma.inventoryUsage.deleteMany();
  await prisma.inventory.deleteMany();
  await prisma.wasteLog.deleteMany();
  await prisma.dailyConsumption.deleteMany();
  await prisma.dailyPreparation.deleteMany();
  await prisma.mealMenu.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.meal.deleteMany();
  await prisma.user.deleteMany();

  console.log('✨ Cleared all existing data');

  // Create users
  const hashedPassword1 = await bcrypt.hash('admin123', 10);
  const hashedPassword2 = await bcrypt.hash('staff123', 10);

  await prisma.user.createMany({
    data: [
      {
        name: 'Admin User',
        email: 'admin@canteen.com',
        passwordHash: hashedPassword1,
        role: 'ADMIN',
      },
      {
        name: 'Staff User',
        email: 'staff@canteen.com',
        passwordHash: hashedPassword2,
        role: 'STAFF',
      },
    ],
  });

  console.log('👤 Created 2 users');

  // Create meals
  const meals = await prisma.meal.createMany({
    data: [
      { mealType: 'Breakfast', timeSlot: '07:00 - 09:00' },
      { mealType: 'Lunch', timeSlot: '12:00 - 14:00' },
      { mealType: 'Snacks', timeSlot: '16:00 - 17:00' },
      { mealType: 'Dinner', timeSlot: '19:00 - 21:00' },
    ],
  });

  console.log('🍽️  Created 4 meal types');
  console.log('✅ Basic database seeding completed!');
  console.log('\n📧 Login Credentials:');
  console.log('Admin - Email: admin@canteen.com, Password: admin123');
  console.log('Staff - Email: staff@canteen.com, Password: staff123');
  console.log('\n🎉 You can now start adding your own data!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

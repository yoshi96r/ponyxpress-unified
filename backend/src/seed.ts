import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create real admin user - Joshua Rotgers
  const adminPassword = await bcrypt.hash('Di@nna2020', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'joshua.rotgers@gmail.com' },
    update: {
      password: adminPassword,
      name: 'Joshua Rotgers',
      role: 'SUPER_ADMIN',
      isActive: true
    },
    create: {
      employeeId: 'joshua.rotgers',
      email: 'joshua.rotgers@gmail.com',
      password: adminPassword,
      name: 'Joshua Rotgers',
      role: 'SUPER_ADMIN'
    }
  });

  console.log('✅ Database seeded successfully!');
  console.log('\n📊 Created:');
  console.log(`   👤 Admin User: 1 (Joshua Rotgers)`);
  console.log(`   📦 Packages: 0 (clean slate)`);
  console.log(`   🚚 Vehicles: 0 (clean slate)`);
  console.log(`   👥 Drivers: 0 (clean slate)`);
  console.log('\n🔐 Login Credentials:');
  console.log(`   Email: joshua.rotgers@gmail.com`);
  console.log(`   Password: Di@nna2020`);
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

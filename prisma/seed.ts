import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminPass = await bcrypt.hash('admin123', 10);
  const profPass = await bcrypt.hash('prof123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@escola.com' },
    update: {},
    create: {
      name: 'Administrador',
      email: 'admin@escola.com',
      passwordHash: adminPass,
      role: Role.ADMIN
    }
  });

  await prisma.user.upsert({
    where: { email: 'professor@escola.com' },
    update: {},
    create: {
      name: 'Professor Exemplo',
      email: 'professor@escola.com',
      passwordHash: profPass,
      role: Role.PROFESSOR
    }
  });

  console.log('Seed concluída', admin.email);
}

main().finally(() => prisma.$disconnect());

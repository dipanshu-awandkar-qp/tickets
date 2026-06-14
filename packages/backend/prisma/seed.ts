import { PrismaClient, UserRole } from '@prisma/client';
import * as bcryptjs from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const passwordHash = await bcryptjs.hash('password123', 10);

  const org = await prisma.organization.upsert({
    where: { slug: 'acme-corp' },
    update: {},
    create: {
      name: 'Acme Corp',
      slug: 'acme-corp',
    },
  });

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@acme.com' },
    update: {},
    create: {
      email: 'admin@acme.com',
      passwordHash,
      firstName: 'Admin',
      lastName: 'User',
      role: UserRole.SUPER_ADMIN,
      organizationId: org.id,
      emailVerified: true,
    },
  });

  const devUser = await prisma.user.upsert({
    where: { email: 'dev@acme.com' },
    update: {},
    create: {
      email: 'dev@acme.com',
      passwordHash,
      firstName: 'Dev',
      lastName: 'User',
      role: UserRole.DEVELOPER,
      organizationId: org.id,
      emailVerified: true,
    },
  });

  const qaUser = await prisma.user.upsert({
    where: { email: 'qa@acme.com' },
    update: {},
    create: {
      email: 'qa@acme.com',
      passwordHash,
      firstName: 'QA',
      lastName: 'User',
      role: UserRole.QA,
      organizationId: org.id,
      emailVerified: true,
    },
  });

  const project = await prisma.project.upsert({
    where: { key: 'TKT' },
    update: {},
    create: {
      name: 'Ticketing Platform',
      key: 'TKT',
      description: 'Main project for the ticketing platform itself',
      organizationId: org.id,
    },
  });

  await prisma.projectMember.upsert({
    where: { projectId_userId: { projectId: project.id, userId: adminUser.id } },
    update: {},
    create: { projectId: project.id, userId: adminUser.id, roleInProject: 'PROJECT_MANAGER' },
  });

  await prisma.projectMember.upsert({
    where: { projectId_userId: { projectId: project.id, userId: devUser.id } },
    update: {},
    create: { projectId: project.id, userId: devUser.id, roleInProject: 'DEVELOPER' },
  });

  await prisma.projectMember.upsert({
    where: { projectId_userId: { projectId: project.id, userId: qaUser.id } },
    update: {},
    create: { projectId: project.id, userId: qaUser.id, roleInProject: 'QA' },
  });

  const statuses = [
    { name: 'Open', category: 'todo', order: 0, isDefault: true },
    { name: 'In Progress', category: 'in_progress', order: 1 },
    { name: 'Review', category: 'review', order: 2 },
    { name: 'Testing', category: 'testing', order: 3 },
    { name: 'Done', category: 'done', order: 4 },
    { name: 'Closed', category: 'closed', order: 5 },
  ];

  for (const s of statuses) {
    await prisma.ticketStatus.upsert({
      where: { organizationId_name: { organizationId: org.id, name: s.name } },
      update: {},
      create: { ...s, organizationId: org.id },
    });
  }

  const priorities = [
    { name: 'Critical', level: 1 },
    { name: 'High', level: 2 },
    { name: 'Medium', level: 3 },
    { name: 'Low', level: 4 },
  ];

  for (const p of priorities) {
    await prisma.ticketPriority.upsert({
      where: { organizationId_name: { organizationId: org.id, name: p.name } },
      update: {},
      create: { ...p, organizationId: org.id },
    });
  }

  console.log('Seed complete!');
  console.log(`Organization: ${org.name} (${org.slug})`);
  console.log(`Admin user: admin@acme.com / password123`);
  console.log(`Dev user: dev@acme.com / password123`);
  console.log(`QA user: qa@acme.com / password123`);
  console.log(`Project: ${project.name} (${project.key})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

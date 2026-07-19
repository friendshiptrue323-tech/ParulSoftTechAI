import { PrismaClient, UserRole, UserStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding ParulSoftTechAI...');

  // ===== Default admin =====
  const adminPassword = await bcrypt.hash('Admin@123456', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@parulsofttechai.com' },
    update: {},
    create: {
      name: 'Platform Admin',
      email: 'admin@parulsofttechai.com',
      passwordHash: adminPassword,
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
      title: 'Super Admin',
      bio: 'Platform administrator account.',
    },
  });

  // ===== Default developer =====
  const devPassword = await bcrypt.hash('Developer@123', 10);
  const developer = await prisma.user.upsert({
    where: { email: 'dev@parulsofttechai.com' },
    update: {},
    create: {
      name: 'Demo Developer',
      email: 'dev@parulsofttechai.com',
      passwordHash: devPassword,
      role: UserRole.DEVELOPER,
      status: UserStatus.ACTIVE,
      title: 'Full-Stack Developer',
      bio: 'Demo developer account for testing.',
    },
  });

  // ===== User settings =====
  await prisma.userSettings.upsert({
    where: { userId: admin.id },
    update: {},
    create: { userId: admin.id, theme: 'dark', defaultLanguage: 'typescript' },
  });
  await prisma.userSettings.upsert({
    where: { userId: developer.id },
    update: {},
    create: { userId: developer.id, theme: 'dark', defaultLanguage: 'javascript' },
  });

  // ===== Model configs =====
  const models = [
    { provider: 'z-ai', modelName: 'z-ai/glm-5', displayName: 'GLM-5 (Z-AI)', contextWindow: 128000, costPer1kInput: 0.15, costPer1kOutput: 0.6 },
    { provider: 'z-ai', modelName: 'z-ai/glm-5.1', displayName: 'GLM-5.1 (Z-AI)', contextWindow: 128000, costPer1kInput: 0.3, costPer1kOutput: 1.2 },
    { provider: 'kimi', modelName: 'drytis/kimi', displayName: 'Kimi', contextWindow: 200000, costPer1kInput: 0.5, costPer1kOutput: 2 },
    { provider: 'kimi', modelName: 'drytis/kimi-k2.5', displayName: 'Kimi K2.5', contextWindow: 200000, costPer1kInput: 0.8, costPer1kOutput: 3 },
    { provider: 'minimax', modelName: 'drytis/minimax-m2.7', displayName: 'MiniMax M2.7', contextWindow: 128000, costPer1kInput: 0.2, costPer1kOutput: 0.8 },
  ];
  for (const m of models) {
    const existing = await prisma.modelConfig.findFirst({ where: { modelName: m.modelName } });
    if (!existing) {
      await prisma.modelConfig.create({ data: m });
    }
  }

  // ===== System prompts =====
  const prompts = [
    {
      name: 'Code Review',
      category: 'review',
      promptText: 'Analyze the following code line-by-line. For each issue found, output a finding with severity (INFO|LOW|MEDIUM|HIGH|CRITICAL), category, title, description, line range, root cause, suggested fix (as code), and explanation.',
      isSystem: true,
    },
    {
      name: 'Security Scan',
      category: 'security',
      promptText: 'Scan the following code for security vulnerabilities. Focus on OWASP Top 10: SQL injection, XSS, CSRF, hardcoded secrets, weak authentication, insecure dependencies, token mismanagement.',
      isSystem: true,
    },
    {
      name: 'Documentation Generator',
      category: 'docs',
      promptText: 'Generate comprehensive documentation for the following code: README section, API documentation, architecture notes.',
      isSystem: true,
    },
    {
      name: 'Test Generator',
      category: 'tests',
      promptText: 'Generate unit and integration tests for the following code. Cover edge cases and main paths.',
      isSystem: true,
    },
    {
      name: 'Architecture Review',
      category: 'architecture',
      promptText: 'Analyze the architecture of the following code. Recommend patterns: Clean Architecture, MVVM, MVC, Bloc/Cubit, Riverpod, Redux, Microservices, DDD.',
      isSystem: true,
    },
    {
      name: 'Performance Analysis',
      category: 'performance',
      promptText: 'Analyze the following code for performance issues: CPU/memory usage, network calls, DB queries, complexity, duplicates.',
      isSystem: true,
    },
    {
      name: 'Bug Detection',
      category: 'bugfix',
      promptText: 'Detect bugs in the following code: crashes, infinite loops, async issues, race conditions, memory leaks, state errors, API failures.',
      isSystem: true,
    },
    {
      name: 'Project Generator',
      category: 'generate',
      promptText: 'Generate a complete project plan from the prompt: folder structure, schema, API endpoints, starter code, deployment config.',
      isSystem: true,
    },
  ];
  for (const p of prompts) {
    const existing = await prisma.promptLibrary.findFirst({
      where: { name: p.name, category: p.category },
    });
    if (!existing) {
      await prisma.promptLibrary.create({ data: { ...p, createdBy: admin.id } });
    }
  }

  // ===== Demo project =====
  const existingProject = await prisma.project.findFirst({
    where: { userId: developer.id, name: 'E-Commerce API' },
  });
  if (!existingProject) {
    await prisma.project.create({
      data: {
        userId: developer.id,
        name: 'E-Commerce API',
        description: 'REST API for an e-commerce platform with products, orders, and payments.',
        language: 'typescript',
        framework: 'next.js',
      },
    });
  }

  console.log('Seed complete.');
  console.log('  Admin login:    admin@parulsofttechai.com / Admin@123456');
  console.log('  Developer login: dev@parulsofttechai.com / Developer@123');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import { PrismaClient } from '@/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const SCHEMA_VERSION = 'v3_medical_forms';
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient; prismaVersion?: string };

export const prisma =
  (globalForPrisma.prisma && globalForPrisma.prismaVersion === SCHEMA_VERSION)
    ? globalForPrisma.prisma
    : (() => {
        const client = new PrismaClient({
          adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
        });
        globalForPrisma.prisma = client;
        globalForPrisma.prismaVersion = SCHEMA_VERSION;
        return client;
      })();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

import { PrismaClient } from "@prisma/client";

// Database URL comes from the environment only (Vercel env vars).
// No hardcoded fallback. Nothing is thrown here: `next build` imports
// this module while collecting page data, and some projects have no
// DATABASE_URL at build time. Prisma itself fails loudly on the first
// query instead (the schema reads env("DATABASE_URL")).

// Normalize database connection environment variables
const DB_ENV_KEYS = [
  "DATABASE_URL",
  "POSTGRES_PRISMA_URL",
  "POSTGRES_URL",
  "POSTGRES_URL_NON_POOLING",
  "DATABASE_URL_UNPOOLED",
  "PRISMA_DATABASE_URL",
  "STORAGE_DATABASE_URL",
  "STORAGE_POSTGRES_URL",
  "NEON_DATABASE_URL",
] as const;

export function getDatabaseInfo() {
  for (const key of DB_ENV_KEYS) {
    const val = (process.env[key] || "").trim();
    if (val) {
      const m = val.match(/^([a-zA-Z0-9+_-]+):/);
      const scheme = m ? m[1].toLowerCase() : "unknown";
      const isPostgres = /^(postgres|postgresql|prisma\+postgres)$/i.test(scheme);
      return { hasUrl: true, sourceVar: key, scheme, isPostgres, url: val };
    }
  }
  return { hasUrl: false, sourceVar: null as string | null, scheme: null as string | null, isPostgres: false, url: "" };
}

const dbInfo = getDatabaseInfo();
const dbUrl = dbInfo.url || undefined;

export function hasDatabaseUrl(): boolean {
  return dbInfo.hasUrl;
}

if (dbUrl) {
  process.env.DATABASE_URL = dbUrl;
  process.env.POSTGRES_PRISMA_URL = dbUrl;
  process.env.POSTGRES_URL_NON_POOLING = process.env.POSTGRES_URL_NON_POOLING || dbUrl;
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(dbUrl ? { datasources: { db: { url: dbUrl } } } : {}),
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

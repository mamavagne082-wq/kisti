import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const schemaPath = path.join(process.cwd(), "prisma", "schema.prisma");
const dbUrl =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL ||
  process.env.POSTGRES_URL_NON_POOLING ||
  process.env.DATABASE_URL_UNPOOLED ||
  process.env.PRISMA_DATABASE_URL ||
  process.env.STORAGE_DATABASE_URL ||
  process.env.STORAGE_POSTGRES_URL ||
  process.env.NEON_DATABASE_URL ||
  "";

const directDbUrl =
  process.env.POSTGRES_URL_NON_POOLING ||
  process.env.DATABASE_URL_UNPOOLED ||
  process.env.POSTGRES_URL ||
  dbUrl;

const isPostgres = /^(postgres|postgresql|prisma\+postgres):\/\//i.test(dbUrl.trim());
const targetProvider = isPostgres ? "postgresql" : "sqlite";

if (fs.existsSync(schemaPath)) {
  const original = fs.readFileSync(schemaPath, "utf8");
  const updated = original.replace(
    /provider\s*=\s*"(sqlite|postgresql)"/,
    `provider = "${targetProvider}"`
  );
  if (updated !== original) {
    fs.writeFileSync(schemaPath, updated, "utf8");
    console.log(`[prepare-db] Prisma provider set to "${targetProvider}"`);
  }
}

// On Vercel with a PostgreSQL URL, push schema and seed initial admin automatically on first deploy.
if (isPostgres && process.env.VERCEL === "1" && process.env.SKIP_DB_PUSH !== "1") {
  const execEnv = { ...process.env, DATABASE_URL: directDbUrl };
  try {
    console.log("[prepare-db] Syncing PostgreSQL schema on Vercel...");
    execSync("npx prisma db push --skip-generate", {
      stdio: "inherit",
      env: execEnv,
    });
    if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
      console.log("[prepare-db] Ensuring default admin exists in PostgreSQL...");
      execSync("npx prisma generate", { stdio: "inherit", env: execEnv });
      execSync("node scripts/seed.mjs", {
        stdio: "inherit",
        env: { ...execEnv, SEED_ONLY_IF_EMPTY: "1" },
      });
    }
  } catch (err) {
    console.warn("[prepare-db] prisma db push/seed skipped:", err?.message || err);
  }
}

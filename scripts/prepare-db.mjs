import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const schemaPath = path.join(process.cwd(), "prisma", "schema.prisma");
const dbUrl =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL ||
  process.env.POSTGRES_URL_NON_POOLING ||
  process.env.PRISMA_DATABASE_URL ||
  "";

const isPostgres = /^postgres(ql)?:\/\//i.test(dbUrl.trim());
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

// On Vercel with a PostgreSQL URL, push schema automatically so fresh DBs work on first deploy.
if (isPostgres && process.env.VERCEL === "1" && process.env.SKIP_DB_PUSH !== "1") {
  try {
    console.log("[prepare-db] Syncing PostgreSQL schema on Vercel...");
    execSync("npx prisma db push --skip-generate", {
      stdio: "inherit",
      env: { ...process.env, DATABASE_URL: dbUrl },
    });
  } catch (err) {
    console.warn("[prepare-db] prisma db push skipped:", err?.message || err);
  }
}

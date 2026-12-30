import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

function loadEnv() {
  const envPath = path.join(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadEnv();

const rawDatabaseUrl = process.env.DATABASE_URL;
if (!rawDatabaseUrl || rawDatabaseUrl.includes("[YOUR-DATABASE-PASSWORD]")) {
  console.error(
    "Missing DATABASE_URL with your real Supabase Postgres password in .env.\n" +
      "Add: DATABASE_URL=postgresql://postgres:<PASSWORD>@db.ufqnjajxatvsofcmbcyh.supabase.co:5432/postgres"
  );
  process.exit(1);
}

// Safely encode '@' or '#' in password if the user pasted an unencoded URI
function normalizePostgresUrl(uri) {
  const match = uri.match(/^(postgres(?:ql)?:\/\/)([^:]+):(.+)@([^@/]+(?::\d+)?\/.*)$/);
  if (!match) return uri;
  const [, scheme, user, rawPass, rest] = match;
  const decodedPass = decodeURIComponent(rawPass);
  return `${scheme}${encodeURIComponent(user)}:${encodeURIComponent(decodedPass)}@${rest}`;
}

const databaseUrl = normalizePostgresUrl(rawDatabaseUrl);

const migrationsDir = path.join(process.cwd(), "supabase", "migrations");
const files = fs
  .readdirSync(migrationsDir)
  .filter((f) => f.endsWith(".sql"))
  .sort();

execFileSync(
  "psql",
  [
    databaseUrl,
    "-v",
    "ON_ERROR_STOP=1",
    "-c",
    "create table if not exists public._cms_migrations (name text primary key, applied_at timestamptz not null default now());",
  ],
  { stdio: "inherit" }
);

const appliedRaw = execFileSync(
  "psql",
  [databaseUrl, "-t", "-A", "-c", "select name from public._cms_migrations;"],
  { encoding: "utf8" }
);
const applied = new Set(appliedRaw.split("\n").map((s) => s.trim()).filter(Boolean));

for (const file of files) {
  if (applied.has(file)) {
    console.log(`Skipping already applied migration: ${file}`);
    continue;
  }
  const fullPath = path.join(migrationsDir, file);
  console.log(`Applying migration: ${file}`);
  execFileSync("psql", [databaseUrl, "-v", "ON_ERROR_STOP=1", "-f", fullPath], {
    stdio: "inherit",
  });
  execFileSync(
    "psql",
    [
      databaseUrl,
      "-v",
      "ON_ERROR_STOP=1",
      "-c",
      `insert into public._cms_migrations (name) values ('${file.replace(/'/g, "''")}') on conflict do nothing;`,
    ],
    { stdio: "inherit" }
  );
  console.log(`Applied: ${file}`);
}

console.log("All migrations are up to date.");


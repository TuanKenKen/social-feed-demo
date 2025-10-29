// /lib/pg.ts
import "server-only";
import { Pool } from "pg";

const connectionString =
  process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/socialfeed";

// Reuse the pool across hot reloads in dev
const globalForPg = globalThis as unknown as { pgPool?: Pool };

export const pgPool =
  globalForPg.pgPool ||
  new Pool({
    connectionString,
    // optional: increase timeouts slightly for Windows/Docker Desktop
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  });

if (!globalForPg.pgPool) globalForPg.pgPool = pgPool;

export async function pingPg() {
  const client = await pgPool.connect();
  try {
    await client.query("SELECT 1");
  } finally {
    client.release();
  }
}

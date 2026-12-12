import "server-only";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

/**
 * Mit DATABASE_URL (z. B. auf Railway) verbinden wir uns mit echtem Postgres.
 * Ohne DATABASE_URL läuft lokal eine eingebettete Postgres-Datenbank (PGlite) in ./.data.
 */
async function createDb(): Promise<Db> {
  if (process.env.DATABASE_URL) {
    const { Pool } = await import("pg");
    const { drizzle } = await import("drizzle-orm/node-postgres");
    return drizzle(new Pool({ connectionString: process.env.DATABASE_URL, max: 5 }), { schema }) as unknown as Db;
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const { mkdirSync } = await import("node:fs");
  const dir = process.env.PGLITE_DIR ?? "./.data/pglite";
  mkdirSync(dir, { recursive: true });
  const client = new PGlite(dir);
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: "./drizzle" });
  return db as unknown as Db;
}

const globalForDb = globalThis as unknown as { dbPromise?: Promise<Db> };

export function getDb(): Promise<Db> {
  // Bei einem Fehler nicht das kaputte Ergebnis merken, sondern beim nächsten Aufruf neu versuchen.
  globalForDb.dbPromise ??= createDb().catch((e) => { globalForDb.dbPromise = undefined; throw e; });
  return globalForDb.dbPromise;
}

export { schema };

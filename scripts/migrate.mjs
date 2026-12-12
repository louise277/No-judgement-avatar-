// Spielt Datenbank-Migrationen auf Postgres ein (läuft auf Railway vor jedem Start).
import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";

if (!process.env.DATABASE_URL) {
  console.log("Keine DATABASE_URL gesetzt: lokale Datenbank migriert sich beim Start selbst.");
  process.exit(0);
}
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
await migrate(drizzle(pool), { migrationsFolder: "./drizzle" });
await pool.end();
console.log("Migrationen eingespielt.");

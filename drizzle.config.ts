import { defineConfig } from "drizzle-kit";

// Nur zum Erzeugen neuer Migrationen: `npm run db:generate` nach Änderungen an src/db/schema.ts
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
});

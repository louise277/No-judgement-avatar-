import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "@/db/schema";
import type { Db } from "@/db";
import { createFirstOperator, createInvite, registerWithInvite } from "@/lib/services/accounts";
import { DEFAULT_AVATAR } from "@/lib/avatar";
import { eq } from "drizzle-orm";

/** Frische In-Memory-Datenbank pro Test – nur ausgedachte Testdaten. */
export async function testDb(): Promise<Db> {
  const db = drizzle(new PGlite(), { schema });
  await migrate(db, { migrationsFolder: "./drizzle" });
  return db as unknown as Db;
}

let n = 0;
export async function setupTeam(db: Db) {
  const operator = await createFirstOperator(db, { email: "betrieb@test.invalid", password: "testpasswort1" });
  const make = async (grantHr = false) => {
    const token = await createInvite(db, { grantHr });
    const id = await registerWithInvite(db, { token, email: `person${++n}@test.invalid`, password: "testpasswort1" });
    await db.update(schema.users).set({ avatar: DEFAULT_AVATAR }).where(eq(schema.users.id, id));
    return id;
  };
  const topics = await db.select().from(schema.topics);
  return { operator, asker: await make(), helper: await make(), other: await make(), hr: await make(true), topicId: topics[0].id, topics };
}

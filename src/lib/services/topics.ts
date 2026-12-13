import { asc, eq } from "drizzle-orm";
import type { Db } from "@/db";
import * as schema from "@/db/schema";
import { UserError } from "./errors";
import { TOPIC_ICON_KEYS } from "@/lib/icons";

const validIcon = (icon: string) => (TOPIC_ICON_KEYS.includes(icon) ? icon : "lightbulb");

export const DEFAULT_TOPICS = [
  { name: "Neues CRM-Tool", icon: "database" },
  { name: "Agile Methoden & Scrum", icon: "kanban" },
  { name: "KI-Tools im Alltag", icon: "bot" },
  { name: "Interne Prozesse", icon: "workflow" },
  { name: "Excel & Daten", icon: "table" },
];

export function listTopics(db: Db) {
  return db.select().from(schema.topics).orderBy(asc(schema.topics.name));
}

export async function addTopic(db: Db, name: string, icon: string) {
  const clean = name.trim();
  if (clean.length < 2 || clean.length > 60) throw new UserError("Der Themenname braucht 2 bis 60 Zeichen.");
  await db.insert(schema.topics).values({ name: clean, icon: validIcon(icon) }).onConflictDoNothing();
}

export async function renameTopic(db: Db, id: number, name: string, icon: string) {
  const clean = name.trim();
  if (clean.length < 2 || clean.length > 60) throw new UserError("Der Themenname braucht 2 bis 60 Zeichen.");
  await db.update(schema.topics).set({ name: clean, icon: validIcon(icon) }).where(eq(schema.topics.id, id));
}

export async function getHelperTopicIds(db: Db, userId: number) {
  const rows = await db.select({ id: schema.helperTopics.topicId }).from(schema.helperTopics)
    .where(eq(schema.helperTopics.userId, userId));
  return rows.map((r) => r.id);
}

export async function setHelperTopics(db: Db, userId: number, topicIds: number[]) {
  await db.delete(schema.helperTopics).where(eq(schema.helperTopics.userId, userId));
  if (topicIds.length) {
    await db.insert(schema.helperTopics).values(topicIds.map((topicId) => ({ userId, topicId }))).onConflictDoNothing();
  }
}

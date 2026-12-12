import { desc, eq, inArray, isNull, sql } from "drizzle-orm";
import type { Db } from "@/db";
import * as schema from "@/db/schema";
import { hashPassword } from "@/lib/passwords";
import { SAMPLE_USERS, SAMPLE_QUESTIONS } from "./sample-content";
import { UserError } from "./errors";

const { users, questions, answers, reports, topics } = schema;

/** Kontenliste für Betreiber:innen: bewusst ohne Fantasienamen, damit E-Mail und Avatar nicht nebeneinander stehen. */
export function listAccounts(db: Db) {
  return db.select({
    id: users.id, email: users.email, isHr: users.isHr, isOperator: users.isOperator, createdAt: users.createdAt,
  }).from(users).where(sql`${users.email} not like '%@beispiel.invalid'`).orderBy(users.createdAt);
}

export async function setHr(db: Db, userId: number, isHr: boolean) {
  await db.update(users).set({ isHr }).where(eq(users.id, userId));
}

export async function deleteAccount(db: Db, userId: number, actingOperatorId: number) {
  if (userId === actingOperatorId) throw new UserError("Du kannst dein eigenes Konto hier nicht löschen.");
  await db.delete(users).where(eq(users.id, userId));
}

export function listOpenReports(db: Db) {
  return db.select({
    id: reports.id, reason: reports.reason, createdAt: reports.createdAt,
    questionId: sql<number>`coalesce(${reports.questionId}, ${answers.questionId})`,
    answerId: reports.answerId,
    questionTitle: sql<string>`(select title from ${questions} q where q.id = coalesce(${reports.questionId}, ${answers.questionId}))`,
    content: sql<string>`coalesce(${answers.body}, (select body from ${questions} q where q.id = ${reports.questionId}))`,
  }).from(reports).leftJoin(answers, eq(answers.id, reports.answerId))
    .where(isNull(reports.resolvedAt)).orderBy(desc(reports.createdAt));
}

/** Meldung erledigen, optional mit Ausblenden des gemeldeten Inhalts. */
export async function resolveReport(db: Db, reportId: number, hideContent: boolean) {
  const [r] = await db.select().from(reports).where(eq(reports.id, reportId));
  if (!r) return;
  if (hideContent) {
    if (r.answerId) await db.update(answers).set({ hidden: true }).where(eq(answers.id, r.answerId));
    else if (r.questionId) await db.update(questions).set({ hidden: true }).where(eq(questions.id, r.questionId));
  }
  await db.update(reports).set({ resolvedAt: new Date() }).where(eq(reports.id, r.id));
}

export async function hasSampleContent(db: Db) {
  const [row] = await db.select({ id: questions.id }).from(questions).where(eq(questions.isSample, true)).limit(1);
  return Boolean(row);
}

/**
 * Spielt ausgedachte Beispielfragen ein, damit das Board beim Start nicht leer ist.
 * Die Beispiel-Avatare haben E-Mails auf @beispiel.invalid und kein nutzbares Passwort.
 */
export async function loadSampleContent(db: Db) {
  if (await hasSampleContent(db)) return;
  const topicRows = await db.select().from(topics);
  const topicId = (name: string) => topicRows.find((t) => t.name === name)?.id ?? topicRows[0]?.id;
  if (!topicRows.length) throw new UserError("Lege zuerst mindestens ein Thema an.");

  const unusable = await hashPassword(crypto.randomUUID());
  const ids: number[] = [];
  for (const u of SAMPLE_USERS) {
    const [row] = await db.insert(users).values({
      email: u.email, passwordHash: unusable, nickname: u.nickname, avatar: u.avatar, points: u.points,
    }).onConflictDoNothing().returning({ id: users.id });
    const id = row?.id ?? (await db.select({ id: users.id }).from(users).where(eq(users.email, u.email)))[0].id;
    ids.push(id);
  }
  for (const q of SAMPLE_QUESTIONS) {
    const tid = topicId(q.topic);
    if (!tid) continue;
    const [row] = await db.insert(questions).values({
      authorId: ids[q.author], topicId: tid, title: q.title, body: q.body, emotion: q.emotion, intensity: q.intensity,
      visibility: "public", solved: q.answers.some((a) => a.helpful), isSample: true,
      createdAt: new Date(Date.now() - q.hoursAgo * 3_600_000),
    }).returning({ id: questions.id });
    for (const a of q.answers) {
      await db.insert(answers).values({
        questionId: row.id, authorId: ids[a.author], body: a.body, helpful: a.helpful, isSample: true,
        createdAt: new Date(Date.now() - (q.hoursAgo - 1) * 3_600_000),
      });
    }
  }
}

export async function removeSampleContent(db: Db) {
  await db.delete(questions).where(eq(questions.isSample, true));
  await db.delete(answers).where(eq(answers.isSample, true));
  const sampleUsers = await db.select({ id: users.id }).from(users).where(sql`${users.email} like '%@beispiel.invalid'`);
  if (sampleUsers.length) await db.delete(users).where(inArray(users.id, sampleUsers.map((u) => u.id)));
}


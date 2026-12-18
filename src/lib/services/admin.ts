import { desc, eq, inArray, isNull, sql } from "drizzle-orm";
import type { Db } from "@/db";
import * as schema from "@/db/schema";
import { hashPassword } from "@/lib/passwords";
import { SAMPLE_USERS, SAMPLE_QUESTIONS } from "./sample-content";
import { UserError } from "./errors";

const { users, questions, answers, chats, reports, topics } = schema;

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
    if (u.badges.length) await db.insert(schema.userBadges).values(u.badges.map((badge) => ({ userId: id, badge }))).onConflictDoNothing();
  }
  const hour = 3_600_000;
  for (const q of SAMPLE_QUESTIONS) {
    const tid = topicId(q.topic);
    if (!tid) continue;
    const askedAt = Date.now() - q.hoursAgo * hour;
    const [row] = await db.insert(questions).values({
      authorId: ids[q.author], topicId: tid, title: q.title, body: q.body, emotion: q.emotion, intensity: q.intensity,
      visibility: "public", solved: q.solved, isSample: true, sampleKey: q.key, createdAt: new Date(askedAt),
    }).returning({ id: questions.id });
    for (const [ci, c] of q.chats.entries()) {
      const startedAt = askedAt + (ci + 1) * 0.3 * hour;
      const [chat] = await db.insert(chats).values({
        questionId: row.id, helperId: ids[c.helper], status: c.status, isSolution: Boolean(c.isSolution),
        helperCelebrated: true, isSample: true, createdAt: new Date(startedAt),
      }).returning({ id: chats.id });
      for (const [mi, m] of c.messages.entries()) {
        await db.insert(answers).values({
          questionId: row.id, chatId: chat.id, authorId: m.by === "asker" ? ids[q.author] : ids[c.helper],
          body: m.body, isSample: true, createdAt: new Date(startedAt + mi * 0.1 * hour),
        });
      }
    }
  }
}

export async function removeSampleContent(db: Db) {
  // Löscht Beispielfragen samt aller Chats daran (auch die echter Personen). Erworbene Punkte bleiben.
  await db.delete(questions).where(eq(questions.isSample, true));
  await db.delete(answers).where(eq(answers.isSample, true));
  await db.delete(chats).where(eq(chats.isSample, true));
  const sampleUsers = await db.select({ id: users.id }).from(users).where(sql`${users.email} like '%@beispiel.invalid'`);
  if (sampleUsers.length) await db.delete(users).where(inArray(users.id, sampleUsers.map((u) => u.id)));
}


import { and, desc, eq, inArray, ne, sql } from "drizzle-orm";
import type { Db } from "@/db";
import * as schema from "@/db/schema";
import { isEmotion, isIntensity } from "@/lib/emotions";
import { awardBadge } from "./badges";
import { UserError } from "./errors";

const { questions, answers, chats, users, topics, questionRecipients, helperTopics } = schema;

export type NewQuestion = {
  title: string; body: string; topicId: number; emotion: string; intensity: number;
  visibility: "public" | "private"; recipientIds: number[];
};

export async function createQuestion(db: Db, authorId: number, q: NewQuestion) {
  const title = q.title.trim();
  const body = q.body.trim();
  if (title.length < 5 || title.length > 140) throw new UserError("Der Titel braucht 5 bis 140 Zeichen.");
  if (body.length > 4000) throw new UserError("Die Beschreibung darf höchstens 4000 Zeichen lang sein.");
  if (!isEmotion(q.emotion)) throw new UserError("Bitte wähle, wie du dich bei dieser Frage fühlst.");
  if (!isIntensity(q.intensity)) throw new UserError("Bitte wähle, wie stark das Gefühl ist.");
  const [topic] = await db.select({ id: topics.id }).from(topics).where(eq(topics.id, q.topicId));
  if (!topic) throw new UserError("Bitte wähle ein Thema.");

  let recipients: number[] = [];
  if (q.visibility === "private") {
    recipients = [...new Set(q.recipientIds)].filter((id) => id !== authorId).slice(0, 3);
    if (recipients.length === 0) throw new UserError("Wähle mindestens eine Person, die deine Frage privat bekommen soll.");
    const valid = await db.select({ id: users.id }).from(users).where(inArray(users.id, recipients));
    if (valid.length !== recipients.length) throw new UserError("Eine ausgewählte Person gibt es nicht mehr.");
  }

  const [row] = await db.insert(questions).values({
    authorId, topicId: q.topicId, title, body, emotion: q.emotion, intensity: q.intensity, visibility: q.visibility,
  }).returning({ id: questions.id });
  if (recipients.length) {
    await db.insert(questionRecipients).values(recipients.map((userId) => ({ questionId: row.id, userId })));
  }
  await awardBadge(db, authorId, "mutige-frage");
  return row.id;
}

/** Bis zu 3 Vorschläge: Leute, die beim Thema helfen wollen, sortiert nach hilfreichen Antworten im Thema. */
export async function suggestExperts(db: Db, topicId: number, excludeUserId: number) {
  const helpfulInTopic = sql<number>`(
    select count(*)::int from ${chats} c join ${questions} q on q.id = c.question_id
    where c.helper_id = ${users.id} and c.is_solution and q.topic_id = ${topicId}
  )`;
  return db.select({
    id: users.id, nickname: users.nickname, avatar: users.avatar, points: users.points, helpful: helpfulInTopic,
  }).from(helperTopics)
    .innerJoin(users, eq(users.id, helperTopics.userId))
    .where(and(eq(helperTopics.topicId, topicId), ne(users.id, excludeUserId)))
    .orderBy(desc(helpfulInTopic), desc(users.points))
    .limit(3);
}

const questionCard = {
  id: questions.id, title: questions.title, emotion: questions.emotion, intensity: questions.intensity,
  visibility: questions.visibility, solved: questions.solved, createdAt: questions.createdAt,
  topicId: questions.topicId, topicName: topics.name, topicIcon: topics.icon,
  nickname: users.nickname, avatar: users.avatar,
  isSample: questions.isSample,
  /** Laufende und abgeschlossene Chats (ohne freigegebene). */
  chatCount: sql<number>`(select count(*)::int from ${chats} c where c.question_id = ${questions.id} and c.status <> 'released')`,
};

export function listBoard(db: Db, opts: { topicId?: number; onlyOpen?: boolean; limit?: number }) {
  const filters = [eq(questions.visibility, "public"), eq(questions.hidden, false)];
  if (opts.topicId) filters.push(eq(questions.topicId, opts.topicId));
  if (opts.onlyOpen) filters.push(eq(questions.solved, false));
  return db.select(questionCard).from(questions)
    .innerJoin(topics, eq(topics.id, questions.topicId))
    .innerJoin(users, eq(users.id, questions.authorId))
    .where(and(...filters)).orderBy(desc(questions.createdAt)).limit(opts.limit ?? 100);
}

export async function loadQuestionForViewer(db: Db, questionId: number, viewerId: number) {
  const [q] = await db.select().from(questions).where(eq(questions.id, questionId));
  if (!q || q.hidden) return null;
  if (q.visibility === "private" && q.authorId !== viewerId) {
    const [r] = await db.select().from(questionRecipients)
      .where(and(eq(questionRecipients.questionId, q.id), eq(questionRecipients.userId, viewerId)));
    if (!r) return null;
  }
  return q;
}

/** Eine Frage für die Frage-Seite – nur für Personen, die sie sehen dürfen. Gibt nie E-Mail oder Konto-IDs heraus. */
export async function getQuestion(db: Db, questionId: number, viewerId: number) {
  const q = await loadQuestionForViewer(db, questionId, viewerId);
  if (!q) return null;
  const [author] = await db.select({ nickname: users.nickname, avatar: users.avatar }).from(users).where(eq(users.id, q.authorId));
  const [topic] = await db.select().from(topics).where(eq(topics.id, q.topicId));
  const recipients = q.visibility === "private"
    ? await db.select({ nickname: users.nickname, avatar: users.avatar }).from(questionRecipients)
      .innerJoin(users, eq(users.id, questionRecipients.userId)).where(eq(questionRecipients.questionId, q.id))
    : [];
  return {
    id: q.id, title: q.title, body: q.body, emotion: q.emotion, intensity: q.intensity, visibility: q.visibility,
    solved: q.solved, isSample: q.isSample, createdAt: q.createdAt, topic, author, recipients, isMine: q.authorId === viewerId,
  };
}

export async function reportContent(db: Db, viewerId: number, target: { questionId?: number; answerId?: number }, reason: string) {
  const text = reason.trim().slice(0, 500) || "Ohne Begründung";
  let questionId = target.questionId;
  if (target.answerId) {
    const [a] = await db.select({ questionId: answers.questionId }).from(answers).where(eq(answers.id, target.answerId));
    if (!a) throw new UserError("Diesen Inhalt gibt es nicht mehr.");
    questionId = a.questionId;
  }
  if (!questionId || !(await loadQuestionForViewer(db, questionId, viewerId))) {
    throw new UserError("Diesen Inhalt gibt es nicht oder du hast keinen Zugriff.");
  }
  await db.insert(schema.reports).values({
    questionId: target.answerId ? null : questionId, answerId: target.answerId ?? null, reason: text,
  });
}

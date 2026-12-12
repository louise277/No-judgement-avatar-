import { and, count, desc, eq, inArray, ne, sql } from "drizzle-orm";
import type { Db } from "@/db";
import * as schema from "@/db/schema";
import { isEmotion, isIntensity } from "@/lib/emotions";
import { POINTS } from "@/lib/gamification";
import { awardAfterAnswer, awardAfterHelpful, awardBadge } from "./badges";
import { UserError } from "./errors";

const { questions, answers, users, topics, questionRecipients, helperTopics } = schema;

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
    select count(*)::int from ${answers} a join ${questions} q on q.id = a.question_id
    where a.author_id = ${users.id} and a.helpful and q.topic_id = ${topicId}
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
  topicId: questions.topicId, topicName: topics.name, topicEmoji: topics.emoji,
  nickname: users.nickname, avatar: users.avatar,
  answerCount: sql<number>`(select count(*)::int from ${answers} a where a.question_id = ${questions.id} and not a.hidden)`,
};

export function listBoard(db: Db, opts: { topicId?: number; onlyOpen?: boolean }) {
  const filters = [eq(questions.visibility, "public"), eq(questions.hidden, false)];
  if (opts.topicId) filters.push(eq(questions.topicId, opts.topicId));
  if (opts.onlyOpen) filters.push(eq(questions.solved, false));
  return db.select(questionCard).from(questions)
    .innerJoin(topics, eq(topics.id, questions.topicId))
    .innerJoin(users, eq(users.id, questions.authorId))
    .where(and(...filters)).orderBy(desc(questions.createdAt)).limit(100);
}

export function listMyQuestions(db: Db, userId: number) {
  return db.select(questionCard).from(questions)
    .innerJoin(topics, eq(topics.id, questions.topicId))
    .innerJoin(users, eq(users.id, questions.authorId))
    .where(eq(questions.authorId, userId)).orderBy(desc(questions.createdAt));
}

export function listRequestsForMe(db: Db, userId: number) {
  return db.select(questionCard).from(questionRecipients)
    .innerJoin(questions, eq(questions.id, questionRecipients.questionId))
    .innerJoin(topics, eq(topics.id, questions.topicId))
    .innerJoin(users, eq(users.id, questions.authorId))
    .where(and(eq(questionRecipients.userId, userId), eq(questions.hidden, false)))
    .orderBy(questions.solved, desc(questions.createdAt));
}

export async function countOpenRequestsForMe(db: Db, userId: number) {
  const [{ n }] = await db.select({ n: count() }).from(questionRecipients)
    .innerJoin(questions, eq(questions.id, questionRecipients.questionId))
    .where(and(eq(questionRecipients.userId, userId), eq(questions.solved, false), eq(questions.hidden, false),
      sql`not exists (select 1 from ${answers} a where a.question_id = ${questions.id} and a.author_id = ${userId})`));
  return n;
}

async function loadQuestionForViewer(db: Db, questionId: number, viewerId: number) {
  const [q] = await db.select().from(questions).where(eq(questions.id, questionId));
  if (!q || q.hidden) return null;
  if (q.visibility === "private" && q.authorId !== viewerId) {
    const [r] = await db.select().from(questionRecipients)
      .where(and(eq(questionRecipients.questionId, q.id), eq(questionRecipients.userId, viewerId)));
    if (!r) return null;
  }
  return q;
}

/** Eine Frage mit Verlauf – nur für Personen, die sie sehen dürfen. Gibt nie die E-Mail heraus. */
export async function getThread(db: Db, questionId: number, viewerId: number) {
  const q = await loadQuestionForViewer(db, questionId, viewerId);
  if (!q) return null;
  const [author] = await db.select({ nickname: users.nickname, avatar: users.avatar }).from(users).where(eq(users.id, q.authorId));
  const [topic] = await db.select().from(topics).where(eq(topics.id, q.topicId));
  const msgs = await db.select({
    id: answers.id, body: answers.body, helpful: answers.helpful, createdAt: answers.createdAt,
    authorId: answers.authorId, nickname: users.nickname, avatar: users.avatar, points: users.points,
  }).from(answers).innerJoin(users, eq(users.id, answers.authorId))
    .where(and(eq(answers.questionId, q.id), eq(answers.hidden, false))).orderBy(answers.createdAt);
  const recipients = q.visibility === "private"
    ? await db.select({ nickname: users.nickname, avatar: users.avatar }).from(questionRecipients)
      .innerJoin(users, eq(users.id, questionRecipients.userId)).where(eq(questionRecipients.questionId, q.id))
    : [];

  return {
    question: {
      id: q.id, title: q.title, body: q.body, emotion: q.emotion, intensity: q.intensity, visibility: q.visibility,
      solved: q.solved, createdAt: q.createdAt, topic, author, isMine: q.authorId === viewerId,
    },
    recipients,
    // authorId bleibt auf dem Server: wir geben nur weiter, ob eine Nachricht von der fragenden Person stammt.
    messages: msgs.map(({ authorId, ...m }) => ({ ...m, byAsker: authorId === q.authorId, isMine: authorId === viewerId })),
  };
}

export async function addAnswer(db: Db, questionId: number, authorId: number, body: string) {
  const text = body.trim();
  if (text.length < 2) throw new UserError("Die Antwort ist zu kurz.");
  if (text.length > 4000) throw new UserError("Die Antwort darf höchstens 4000 Zeichen lang sein.");
  const q = await loadQuestionForViewer(db, questionId, authorId);
  if (!q) throw new UserError("Diese Frage gibt es nicht oder du hast keinen Zugriff.");

  const [{ n: before }] = await db.select({ n: count() }).from(answers)
    .where(and(eq(answers.questionId, q.id), eq(answers.authorId, authorId)));
  await db.insert(answers).values({ questionId: q.id, authorId, body: text });

  // Punkte nur für die erste Antwort pro Frage und nicht für eigene Rückfragen der fragenden Person.
  if (authorId !== q.authorId) {
    if (before === 0) {
      await db.update(users).set({ points: sql`${users.points} + ${POINTS.firstAnswerOnQuestion}` }).where(eq(users.id, authorId));
    }
    await awardAfterAnswer(db, authorId);
  }
}

export async function markHelpful(db: Db, answerId: number, viewerId: number) {
  const [a] = await db.select({ id: answers.id, authorId: answers.authorId, helpful: answers.helpful, questionId: answers.questionId, askerId: questions.authorId, topicId: questions.topicId })
    .from(answers).innerJoin(questions, eq(questions.id, answers.questionId)).where(eq(answers.id, answerId));
  if (!a) throw new UserError("Diese Antwort gibt es nicht mehr.");
  if (a.askerId !== viewerId) throw new UserError("Nur die fragende Person kann Antworten als hilfreich markieren.");
  if (a.authorId === viewerId) throw new UserError("Eigene Nachrichten kannst du nicht als hilfreich markieren.");
  if (a.helpful) return;

  await db.update(answers).set({ helpful: true }).where(eq(answers.id, a.id));
  await db.update(questions).set({ solved: true }).where(eq(questions.id, a.questionId));
  await db.update(users).set({ points: sql`${users.points} + ${POINTS.markedHelpful}` }).where(eq(users.id, a.authorId));
  await awardAfterHelpful(db, a.authorId, a.topicId);
}

export async function setSolved(db: Db, questionId: number, viewerId: number, solved: boolean) {
  await db.update(questions).set({ solved })
    .where(and(eq(questions.id, questionId), eq(questions.authorId, viewerId)));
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

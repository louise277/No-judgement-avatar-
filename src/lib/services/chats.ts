import { and, asc, desc, eq, inArray, isNotNull, lte, ne, sql } from "drizzle-orm";
import type { Db } from "@/db";
import * as schema from "@/db/schema";
import { POINTS } from "@/lib/gamification";
import { awardAfterAnswer, awardAfterHelpful } from "./badges";
import { loadQuestionForViewer } from "./questions";
import { SAMPLE_SCRIPTS } from "./sample-content";
import { UserError } from "./errors";

const { chats, answers: messages, questions, users, topics, questionRecipients } = schema;

/** Wie lange eine Beispiel-Person „tippt“, bevor ihre vorgeschriebene Antwort erscheint. */
export const DEMO_REPLY_DELAY_MS = 4000;

function cleanBody(body: string) {
  const text = body.trim();
  if (text.length < 2) throw new UserError("Die Nachricht ist zu kurz.");
  if (text.length > 4000) throw new UserError("Die Nachricht darf höchstens 4000 Zeichen lang sein.");
  return text;
}

async function loadChat(db: Db, chatId: number) {
  const [row] = await db.select({ chat: chats, question: questions }).from(chats)
    .innerJoin(questions, eq(questions.id, chats.questionId)).where(eq(chats.id, chatId));
  return row ?? null;
}

/** Plant bei Beispielfragen die nächste vorgeschriebene Antwort der Beispiel-Person. */
async function scheduleDemoReply(db: Db, chatId: number, sampleKey: string | null, step: number, dueAt: Date | null) {
  if (!sampleKey || dueAt) return;
  const script = SAMPLE_SCRIPTS[sampleKey];
  if (!script || step >= script.length) return;
  await db.update(chats).set({ demoDueAt: new Date(Date.now() + DEMO_REPLY_DELAY_MS) }).where(eq(chats.id, chatId));
}

/**
 * Startet einen Chat zu einer Frage (oder schreibt in den eigenen, falls es ihn schon gibt).
 * Mehrere Helfende können parallel je einen eigenen Chat haben.
 */
export async function startChat(db: Db, questionId: number, helperId: number, body: string) {
  const text = cleanBody(body);
  const q = await loadQuestionForViewer(db, questionId, helperId);
  if (!q) throw new UserError("Diese Frage gibt es nicht oder du hast keinen Zugriff.");
  if (q.authorId === helperId) throw new UserError("Auf deine eigene Frage kannst du nicht antworten.");
  if (q.solved) throw new UserError("Diese Frage ist schon beantwortet.");

  const [existing] = await db.select().from(chats).where(and(eq(chats.questionId, q.id), eq(chats.helperId, helperId)));
  let chatId: number;
  let isNew = false;
  if (existing) {
    if (existing.status === "closed") throw new UserError("Dieser Chat ist schon abgeschlossen.");
    chatId = existing.id;
    // Wer freigegeben hat, kann später doch wieder einsteigen.
    if (existing.status === "released") await db.update(chats).set({ status: "open" }).where(eq(chats.id, chatId));
  } else {
    const [row] = await db.insert(chats).values({ questionId: q.id, helperId, helperReadAt: new Date() }).returning({ id: chats.id });
    chatId = row.id;
    isNew = true;
  }
  await db.insert(messages).values({ questionId: q.id, chatId, authorId: helperId, body: text });
  await db.update(chats).set({ helperReadAt: new Date() }).where(eq(chats.id, chatId));
  await awardAfterAnswer(db, helperId);

  const [c] = await db.select().from(chats).where(eq(chats.id, chatId));
  await scheduleDemoReply(db, chatId, q.sampleKey, c.demoStep, c.demoDueAt);
  return { chatId, isNew };
}

export async function sendMessage(db: Db, chatId: number, viewerId: number, body: string) {
  const text = cleanBody(body);
  const row = await loadChat(db, chatId);
  if (!row) throw new UserError("Diesen Chat gibt es nicht.");
  const { chat, question } = row;
  const isAsker = question.authorId === viewerId;
  const isHelper = chat.helperId === viewerId;
  if (!isAsker && !isHelper) throw new UserError("Diesen Chat gibt es nicht oder du hast keinen Zugriff.");
  if (chat.status !== "open") throw new UserError("Dieser Chat ist beendet. Du kannst nicht mehr schreiben.");

  await db.insert(messages).values({ questionId: question.id, chatId, authorId: viewerId, body: text });
  await db.update(chats).set(isAsker ? { askerReadAt: new Date() } : { helperReadAt: new Date() }).where(eq(chats.id, chatId));
  if (isHelper) await scheduleDemoReply(db, chatId, question.sampleKey, chat.demoStep, chat.demoDueAt);
}

/** Die helfende Person kommt nicht weiter und gibt die Frage für andere frei. */
export async function releaseChat(db: Db, chatId: number, viewerId: number) {
  const row = await loadChat(db, chatId);
  if (!row || row.chat.helperId !== viewerId) throw new UserError("Nur die helfende Person kann den Chat freigeben.");
  if (row.chat.status !== "open") return;
  await db.update(chats).set({ status: "released", demoDueAt: null }).where(eq(chats.id, chatId));
}

/**
 * Die fragende Person markiert die Frage als beantwortet.
 * Alle aktiven Helfenden bekommen Punkte, der gewählte Chat am meisten und wird danach für alle lesbar.
 */
export async function closeQuestion(db: Db, questionId: number, viewerId: number, solutionChatId: number | null) {
  const [q] = await db.select().from(questions).where(eq(questions.id, questionId));
  if (!q || q.authorId !== viewerId) throw new UserError("Nur die fragende Person kann die Frage als beantwortet markieren.");
  if (q.solved) return { totalPoints: 0, helpers: 0 };

  const open = await db.select().from(chats).where(and(eq(chats.questionId, q.id), eq(chats.status, "open")));
  if (open.length && !open.some((c) => c.id === solutionChatId)) {
    throw new UserError("Wähle den Chat, der dir am meisten geholfen hat.");
  }

  let totalPoints = 0;
  for (const c of open) {
    const isSolution = c.id === solutionChatId;
    const points = isSolution ? POINTS.mostHelpful : POINTS.helpedOnClose;
    totalPoints += points;
    await db.update(chats).set({ status: "closed", isSolution, pointsAwarded: points, demoDueAt: null }).where(eq(chats.id, c.id));
    await db.update(users).set({ points: sql`${users.points} + ${points}` }).where(eq(users.id, c.helperId));
    if (isSolution) await awardAfterHelpful(db, c.helperId, q.topicId);
  }
  await db.update(questions).set({ solved: true }).where(eq(questions.id, q.id));
  return { totalPoints, helpers: open.length };
}

/** Führt fällige Schritte der vorgeschriebenen Beispiel-Dialoge aus (wird beim Laden der Chats aufgerufen). */
export async function runDemoTick(db: Db) {
  const due = await db.select({ chat: chats, question: questions }).from(chats)
    .innerJoin(questions, eq(questions.id, chats.questionId))
    .where(and(isNotNull(chats.demoDueAt), lte(chats.demoDueAt, new Date())));
  for (const { chat, question } of due) {
    // Den Schritt „reservieren“, damit zwei gleichzeitige Aufrufe ihn nicht doppelt ausführen.
    const claimed = await db.update(chats).set({ demoDueAt: null, demoStep: chat.demoStep + 1 })
      .where(and(eq(chats.id, chat.id), eq(chats.demoStep, chat.demoStep), isNotNull(chats.demoDueAt)))
      .returning({ id: chats.id });
    if (!claimed.length || chat.status !== "open" || question.solved) continue;
    const script = question.sampleKey ? SAMPLE_SCRIPTS[question.sampleKey] : undefined;
    const reply = script?.[chat.demoStep];
    if (!reply) continue;
    await db.insert(messages).values({
      questionId: question.id, chatId: chat.id, authorId: question.authorId, body: reply, isSample: true,
    });
    if (chat.demoStep + 1 >= script.length) await closeQuestion(db, question.id, question.authorId, chat.id);
  }
}

const unreadFor = (role: "asker" | "helper", userId: number) => sql<boolean>`exists (
  select 1 from ${messages} m where m.chat_id = ${chats.id} and m.author_id <> ${userId} and not m.hidden
  and m.created_at <= now()
  and m.created_at > coalesce(${role === "asker" ? chats.askerReadAt : chats.helperReadAt}, 'epoch'::timestamptz)
)`;
const lastMessage = sql<string | null>`(select m.body from ${messages} m where m.chat_id = ${chats.id} and not m.hidden and m.created_at <= now() order by m.created_at desc limit 1)`;
const lastAt = sql<Date | null>`(select max(m.created_at) from ${messages} m where m.chat_id = ${chats.id} and not m.hidden and m.created_at <= now())`;

export type ChatListItem = Awaited<ReturnType<typeof listChatsForUser>>["asking"][number];

/** Alle Chats einer Person für die Chats-Seite, getrennt nach Rolle. */
export async function listChatsForUser(db: Db, userId: number) {
  await runDemoTick(db);
  const base = {
    id: chats.id, questionId: questions.id, title: questions.title, status: chats.status, isSolution: chats.isSolution,
    emotion: questions.emotion, intensity: questions.intensity, solved: questions.solved,
    nickname: users.nickname, avatar: users.avatar, lastMessage, lastAt,
  };
  const asking = await db.select({ ...base, unread: unreadFor("asker", userId) }).from(chats)
    .innerJoin(questions, eq(questions.id, chats.questionId))
    .innerJoin(users, eq(users.id, chats.helperId))
    .where(and(eq(questions.authorId, userId), eq(questions.hidden, false)))
    .orderBy(desc(lastAt));
  const helping = await db.select({ ...base, unread: unreadFor("helper", userId) }).from(chats)
    .innerJoin(questions, eq(questions.id, chats.questionId))
    .innerJoin(users, eq(users.id, questions.authorId))
    .where(and(eq(chats.helperId, userId), eq(questions.hidden, false)))
    .orderBy(desc(lastAt));
  const requests = await db.select({
    id: questions.id, title: questions.title, emotion: questions.emotion, intensity: questions.intensity,
    nickname: users.nickname, avatar: users.avatar, createdAt: questions.createdAt,
  }).from(questionRecipients)
    .innerJoin(questions, eq(questions.id, questionRecipients.questionId))
    .innerJoin(users, eq(users.id, questions.authorId))
    .where(and(eq(questionRecipients.userId, userId), eq(questions.solved, false), eq(questions.hidden, false),
      sql`not exists (select 1 from ${chats} c where c.question_id = ${questions.id} and c.helper_id = ${userId})`))
    .orderBy(desc(questions.createdAt));
  return { asking, helping, requests };
}

/** Zähler fürs Menü: Chats mit ungelesenen Nachrichten plus offene private Anfragen. */
export async function countUnread(db: Db, userId: number) {
  await runDemoTick(db);
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(chats)
    .innerJoin(questions, eq(questions.id, chats.questionId))
    .where(and(eq(questions.hidden, false), sql`(
      (${questions.authorId} = ${userId} and ${unreadFor("asker", userId)})
      or (${chats.helperId} = ${userId} and ${unreadFor("helper", userId)})
    )`));
  const requests = await db.select({ id: questions.id }).from(questionRecipients)
    .innerJoin(questions, eq(questions.id, questionRecipients.questionId))
    .where(and(eq(questionRecipients.userId, userId), eq(questions.solved, false), eq(questions.hidden, false),
      sql`not exists (select 1 from ${chats} c where c.question_id = ${questions.id} and c.helper_id = ${userId})`));
  return n + requests.length;
}

/**
 * Ein Chat mit Nachrichten. Beteiligte sehen ihn immer; alle anderen nur, wenn er nach dem
 * Abschluss als hilfreichster Chat gewählt wurde. Gibt nie E-Mails oder Konto-IDs heraus.
 */
export async function getChat(db: Db, chatId: number, viewerId: number, opts: { markSeen?: boolean } = {}) {
  const markSeen = opts.markSeen ?? true;
  await runDemoTick(db);
  const row = await loadChat(db, chatId);
  if (!row || row.question.hidden) return null;
  const { chat, question } = row;
  const role = question.authorId === viewerId ? "asker" : chat.helperId === viewerId ? "helper" : "reader";
  if (role === "reader") {
    if (!(question.solved && chat.isSolution)) return null;
    if (!(await loadQuestionForViewer(db, question.id, viewerId))) return null;
  }

  const [asker] = await db.select({ nickname: users.nickname, avatar: users.avatar }).from(users).where(eq(users.id, question.authorId));
  const [helper] = await db.select({ nickname: users.nickname, avatar: users.avatar, points: users.points }).from(users).where(eq(users.id, chat.helperId));
  const [topic] = await db.select({ name: topics.name, icon: topics.icon }).from(topics).where(eq(topics.id, question.topicId));
  const msgs = await db.select({ id: messages.id, body: messages.body, createdAt: messages.createdAt, authorId: messages.authorId })
    .from(messages)
    .where(and(eq(messages.chatId, chat.id), eq(messages.hidden, false), lte(messages.createdAt, new Date())))
    .orderBy(asc(messages.createdAt), asc(messages.id));

  // Feier für Helfende: einmalig, wenn ihr Chat mit Punkten abgeschlossen wurde.
  const celebrate = markSeen && role === "helper" && chat.status === "closed" && !chat.helperCelebrated && chat.pointsAwarded > 0;
  if (markSeen && role === "asker") await db.update(chats).set({ askerReadAt: new Date() }).where(eq(chats.id, chat.id));
  if (markSeen && role === "helper") await db.update(chats).set({ helperReadAt: new Date(), helperCelebrated: chat.helperCelebrated || celebrate }).where(eq(chats.id, chat.id));

  // Tippt die Beispiel-Person gerade? (für die „schreibt …“-Anzeige)
  const typing = Boolean(chat.demoDueAt && chat.status === "open");

  return {
    chat: { id: chat.id, status: chat.status, isSolution: chat.isSolution, pointsAwarded: chat.pointsAwarded, role, celebrate, typing },
    question: {
      id: question.id, title: question.title, body: question.body, emotion: question.emotion, intensity: question.intensity,
      solved: question.solved, isSample: question.isSample, visibility: question.visibility, topic,
    },
    asker, helper,
    messages: msgs.map(({ authorId, ...m }) => ({ ...m, byAsker: authorId === question.authorId, isMine: authorId === viewerId })),
  };
}

/** Eigene Fragen mit ihren Chats für „Meine Fragen“. */
export async function listMyQuestionsWithChats(db: Db, userId: number) {
  await runDemoTick(db);
  const qs = await db.select({
    id: questions.id, title: questions.title, emotion: questions.emotion, intensity: questions.intensity,
    visibility: questions.visibility, solved: questions.solved, createdAt: questions.createdAt,
    topicName: topics.name, topicIcon: topics.icon,
  }).from(questions).innerJoin(topics, eq(topics.id, questions.topicId))
    .where(and(eq(questions.authorId, userId), eq(questions.hidden, false))).orderBy(questions.solved, desc(questions.createdAt));
  const ids = qs.map((q) => q.id);
  const chatRows = ids.length ? await db.select({
    id: chats.id, questionId: chats.questionId, status: chats.status, isSolution: chats.isSolution,
    nickname: users.nickname, avatar: users.avatar, unread: unreadFor("asker", userId), lastMessage,
  }).from(chats).innerJoin(users, eq(users.id, chats.helperId))
    .where(and(inArray(chats.questionId, ids), ne(chats.status, "released"))).orderBy(chats.createdAt) : [];
  return qs.map((q) => ({ ...q, chats: chatRows.filter((c) => c.questionId === q.id) }));
}

/** Für die Frage-Seite: eigener Chat, Anzahl laufender Chats und (nach Abschluss) der Lösungs-Chat. */
export async function chatInfoForQuestion(db: Db, questionId: number, viewerId: number) {
  await runDemoTick(db);
  const all = await db.select({ id: chats.id, helperId: chats.helperId, status: chats.status, isSolution: chats.isSolution })
    .from(chats).where(eq(chats.questionId, questionId));
  const mine = all.find((c) => c.helperId === viewerId);
  return {
    myChat: mine ? { id: mine.id, status: mine.status } : null,
    activeCount: all.filter((c) => c.status !== "released").length,
    solutionChatId: all.find((c) => c.isSolution)?.id ?? null,
  };
}

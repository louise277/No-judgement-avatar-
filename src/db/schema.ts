import {
  pgTable, text, integer, boolean, timestamp, jsonb, primaryKey, serial, index, uniqueIndex,
} from "drizzle-orm/pg-core";
import type { AvatarConfig } from "@/lib/avatar";

/** Konten. E-Mail sehen nur Betreiber:innen, alle anderen sehen nur Avatar + Fantasiename. */
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  nickname: text("nickname").notNull().unique(),
  avatar: jsonb("avatar").$type<AvatarConfig>(),
  isOperator: boolean("is_operator").notNull().default(false),
  isHr: boolean("is_hr").notNull().default(false),
  points: integer("points").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const sessions = pgTable("sessions", {
  /** SHA-256 des Cookie-Tokens: ein Datenbank-Leak verrät keine gültigen Cookies. */
  tokenHash: text("token_hash").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

/** Einladungs- und Passwort-Reset-Links (einmalig nutzbar). */
export const tokens = pgTable("tokens", {
  token: text("token").primaryKey(),
  kind: text("kind", { enum: ["invite", "reset"] }).notNull(),
  grantHr: boolean("grant_hr").notNull().default(false),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const topics = pgTable("topics", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  /** Veraltet (V1): Emoji wird nicht mehr angezeigt. */
  emoji: text("emoji").notNull().default("💡"),
  /** Icon-Schlüssel aus lib/icons.tsx (TOPIC_ICONS). */
  icon: text("icon").notNull().default("lightbulb"),
});

/** Themen, bei denen jemand gern hilft (für Expert:innen-Vorschläge). */
export const helperTopics = pgTable("helper_topics", {
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  topicId: integer("topic_id").notNull().references(() => topics.id, { onDelete: "cascade" }),
}, (t) => [primaryKey({ columns: [t.userId, t.topicId] })]);

export const questions = pgTable("questions", {
  id: serial("id").primaryKey(),
  authorId: integer("author_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  topicId: integer("topic_id").notNull().references(() => topics.id),
  title: text("title").notNull(),
  body: text("body").notNull(),
  emotion: text("emotion").notNull(),
  intensity: integer("intensity").notNull(),
  visibility: text("visibility", { enum: ["public", "private"] }).notNull(),
  solved: boolean("solved").notNull().default(false),
  hidden: boolean("hidden").notNull().default(false),
  isSample: boolean("is_sample").notNull().default(false),
  /** Bei Beispielfragen: Schlüssel des vorgeschriebenen Dialogs (sample-content.ts). */
  sampleKey: text("sample_key"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("questions_topic_idx").on(t.topicId)]);

/** Bei privaten Fragen: wer die Frage sehen und beantworten darf. */
export const questionRecipients = pgTable("question_recipients", {
  questionId: integer("question_id").notNull().references(() => questions.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
}, (t) => [primaryKey({ columns: [t.questionId, t.userId] })]);

/**
 * Ein Chat zwischen der fragenden Person und genau einer helfenden Person.
 * Mehrere Helfende können parallel je einen eigenen Chat zu einer Frage haben.
 */
export const chats = pgTable("chats", {
  id: serial("id").primaryKey(),
  questionId: integer("question_id").notNull().references(() => questions.id, { onDelete: "cascade" }),
  helperId: integer("helper_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  /** open = läuft, released = Helfende:r hat freigegeben, closed = Frage wurde beantwortet. */
  status: text("status", { enum: ["open", "released", "closed"] }).notNull().default("open"),
  /** Der Chat, den die fragende Person als hilfreichsten gewählt hat – nach Abschluss für alle lesbar. */
  isSolution: boolean("is_solution").notNull().default(false),
  /** Punkte, die beim Abschluss vergeben wurden (für die Feier-Anzeige). */
  pointsAwarded: integer("points_awarded").notNull().default(0),
  /** Hat die helfende Person die „Gelöst“-Feier schon gesehen? */
  helperCelebrated: boolean("helper_celebrated").notNull().default(false),
  askerReadAt: timestamp("asker_read_at", { withTimezone: true }),
  helperReadAt: timestamp("helper_read_at", { withTimezone: true }),
  /** Beispiel-Dialoge: nächster vorgeschriebener Schritt und wann er fällig ist. */
  demoStep: integer("demo_step").notNull().default(0),
  demoDueAt: timestamp("demo_due_at", { withTimezone: true }),
  isSample: boolean("is_sample").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("chats_question_idx").on(t.questionId),
  uniqueIndex("chats_question_helper_uq").on(t.questionId, t.helperId),
]);

/** Chat-Nachrichten (Tabelle heißt aus V1-Gründen noch „answers“). */
export const answers = pgTable("answers", {
  id: serial("id").primaryKey(),
  questionId: integer("question_id").notNull().references(() => questions.id, { onDelete: "cascade" }),
  chatId: integer("chat_id").references(() => chats.id, { onDelete: "cascade" }),
  authorId: integer("author_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  body: text("body").notNull(),
  /** Veraltet (V1): Punkte laufen jetzt über chats.isSolution. */
  helpful: boolean("helpful").notNull().default(false),
  hidden: boolean("hidden").notNull().default(false),
  isSample: boolean("is_sample").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("answers_question_idx").on(t.questionId), index("answers_chat_idx").on(t.chatId)]);

export const userBadges = pgTable("user_badges", {
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  badge: text("badge").notNull(),
  awardedAt: timestamp("awarded_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [primaryKey({ columns: [t.userId, t.badge] })]);

/** Meldungen. Bewusst ohne Melder:in gespeichert. */
export const reports = pgTable("reports", {
  id: serial("id").primaryKey(),
  questionId: integer("question_id").references(() => questions.id, { onDelete: "cascade" }),
  answerId: integer("answer_id").references(() => answers.id, { onDelete: "cascade" }),
  reason: text("reason").notNull(),
  resolvedAt: timestamp("resolved_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

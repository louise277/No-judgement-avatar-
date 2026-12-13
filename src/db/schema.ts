import {
  pgTable, text, integer, boolean, timestamp, jsonb, primaryKey, serial, index,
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
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("questions_topic_idx").on(t.topicId)]);

/** Bei privaten Fragen: wer die Frage sehen und beantworten darf. */
export const questionRecipients = pgTable("question_recipients", {
  questionId: integer("question_id").notNull().references(() => questions.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
}, (t) => [primaryKey({ columns: [t.questionId, t.userId] })]);

/** Antworten und Chat-Nachrichten im Verlauf einer Frage. */
export const answers = pgTable("answers", {
  id: serial("id").primaryKey(),
  questionId: integer("question_id").notNull().references(() => questions.id, { onDelete: "cascade" }),
  authorId: integer("author_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  body: text("body").notNull(),
  helpful: boolean("helpful").notNull().default(false),
  hidden: boolean("hidden").notNull().default(false),
  isSample: boolean("is_sample").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("answers_question_idx").on(t.questionId)]);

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

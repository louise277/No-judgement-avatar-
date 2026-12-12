import { and, count, eq } from "drizzle-orm";
import type { Db } from "@/db";
import * as schema from "@/db/schema";
import { TOPIC_BADGE_THRESHOLD, topicBadgeKey } from "@/lib/gamification";

const { answers, questions, userBadges, users } = schema;

export async function awardBadge(db: Db, userId: number, badge: string) {
  await db.insert(userBadges).values({ userId, badge }).onConflictDoNothing();
}

export async function awardAfterAnswer(db: Db, userId: number) {
  await awardBadge(db, userId, "erste-hilfe");
}

export async function awardAfterHelpful(db: Db, userId: number, topicId: number) {
  const [{ total }] = await db.select({ total: count() }).from(answers)
    .where(and(eq(answers.authorId, userId), eq(answers.helpful, true)));
  if (total >= 1) await awardBadge(db, userId, "hilfreich-1");
  if (total >= 5) await awardBadge(db, userId, "hilfreich-5");
  if (total >= 20) await awardBadge(db, userId, "hilfreich-20");

  const [{ inTopic }] = await db.select({ inTopic: count() }).from(answers)
    .innerJoin(questions, eq(questions.id, answers.questionId))
    .where(and(eq(answers.authorId, userId), eq(answers.helpful, true), eq(questions.topicId, topicId)));
  if (inTopic >= TOPIC_BADGE_THRESHOLD) await awardBadge(db, userId, topicBadgeKey(topicId));
}

export async function getProfile(db: Db, nickname: string) {
  const [u] = await db.select({ id: users.id, nickname: users.nickname, avatar: users.avatar, points: users.points, createdAt: users.createdAt })
    .from(users).where(eq(users.nickname, nickname));
  if (!u) return null;
  const badges = await db.select({ badge: userBadges.badge, awardedAt: userBadges.awardedAt })
    .from(userBadges).where(eq(userBadges.userId, u.id)).orderBy(userBadges.awardedAt);
  const [{ answersGiven }] = await db.select({ answersGiven: count() }).from(answers)
    .innerJoin(questions, eq(questions.id, answers.questionId))
    .where(and(eq(answers.authorId, u.id), eq(answers.hidden, false), eq(questions.visibility, "public")));
  const [{ helpful }] = await db.select({ helpful: count() }).from(answers)
    .where(and(eq(answers.authorId, u.id), eq(answers.helpful, true)));
  const helperTopicRows = await db.select({ name: schema.topics.name, emoji: schema.topics.emoji })
    .from(schema.helperTopics).innerJoin(schema.topics, eq(schema.topics.id, schema.helperTopics.topicId))
    .where(eq(schema.helperTopics.userId, u.id));
  // Die Profilseite zeigt nur, wobei jemand hilft – nie, welche Fragen die Person gestellt hat.
  return { ...u, badges, answersGiven, helpful, helperTopics: helperTopicRows };
}

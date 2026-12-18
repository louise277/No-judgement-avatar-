import { and, asc, count, desc, eq, sql } from "drizzle-orm";
import type { Db } from "@/db";
import * as schema from "@/db/schema";
import { TOPIC_BADGE_THRESHOLD, topicBadgeKey } from "@/lib/gamification";

const { chats, questions, userBadges, users } = schema;

export async function awardBadge(db: Db, userId: number, badge: string) {
  await db.insert(userBadges).values({ userId, badge }).onConflictDoNothing();
}

export async function awardAfterAnswer(db: Db, userId: number) {
  await awardBadge(db, userId, "erste-hilfe");
}

export async function awardAfterHelpful(db: Db, userId: number, topicId: number) {
  const [{ total }] = await db.select({ total: count() }).from(chats)
    .where(and(eq(chats.helperId, userId), eq(chats.isSolution, true)));
  if (total >= 1) await awardBadge(db, userId, "hilfreich-1");
  if (total >= 5) await awardBadge(db, userId, "hilfreich-5");
  if (total >= 20) await awardBadge(db, userId, "hilfreich-20");

  const [{ inTopic }] = await db.select({ inTopic: count() }).from(chats)
    .innerJoin(questions, eq(questions.id, chats.questionId))
    .where(and(eq(chats.helperId, userId), eq(chats.isSolution, true), eq(questions.topicId, topicId)));
  if (inTopic >= TOPIC_BADGE_THRESHOLD) await awardBadge(db, userId, topicBadgeKey(topicId));
}

export async function getProfile(db: Db, nickname: string) {
  const [u] = await db.select({ id: users.id, nickname: users.nickname, avatar: users.avatar, points: users.points, createdAt: users.createdAt })
    .from(users).where(eq(users.nickname, nickname));
  if (!u) return null;
  const badges = await db.select({ badge: userBadges.badge, awardedAt: userBadges.awardedAt })
    .from(userBadges).where(eq(userBadges.userId, u.id)).orderBy(userBadges.awardedAt);
  // Zählt alle Chats als helfende Person – verrät aber nicht, zu welchen Fragen.
  const [{ answersGiven }] = await db.select({ answersGiven: count() }).from(chats).where(eq(chats.helperId, u.id));
  const [{ helpful }] = await db.select({ helpful: count() }).from(chats)
    .where(and(eq(chats.helperId, u.id), eq(chats.isSolution, true)));
  const helperTopicRows = await db.select({ name: schema.topics.name, icon: schema.topics.icon })
    .from(schema.helperTopics).innerJoin(schema.topics, eq(schema.topics.id, schema.helperTopics.topicId))
    .where(eq(schema.helperTopics.userId, u.id));
  // Die Profilseite zeigt nur, wobei jemand hilft – nie, welche Fragen die Person gestellt hat.
  return { ...u, badges, answersGiven, helpful, helperTopics: helperTopicRows };
}

/**
 * Awards Board: Vögel mit den meisten Abzeichen, bei Gleichstand nach Punkten.
 * Zeigt nur Fantasiename, Avatar, Abzeichen und Punkte – nie Fragen oder E-Mails.
 */
export async function getLeaderboard(db: Db, viewerId: number, limit = 10) {
  const rows = await db.select({
    id: users.id, nickname: users.nickname, avatar: users.avatar, points: users.points,
    badgeCount: sql<number>`count(${userBadges.badge})::int`,
    badges: sql<string[]>`array_agg(${userBadges.badge} order by ${userBadges.awardedAt})`,
    isSample: sql<boolean>`${users.email} like '%@beispiel.invalid'`,
  }).from(users).innerJoin(userBadges, eq(userBadges.userId, users.id))
    .groupBy(users.id)
    .orderBy(desc(sql`count(${userBadges.badge})`), desc(users.points), asc(users.createdAt));

  const ranked = rows.map(({ id, ...r }, i) => ({ ...r, rank: i + 1, isMe: id === viewerId }));
  return { top: ranked.slice(0, limit), me: ranked.find((r) => r.isMe && r.rank > limit) ?? null };
}

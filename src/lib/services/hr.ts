import { and, eq, gte } from "drizzle-orm";
import type { Db } from "@/db";
import * as schema from "@/db/schema";
import { EMOTION_KEYS, type Emotion } from "@/lib/emotions";

export type TopicStats = {
  topicId: number; name: string; emoji: string; questions: number; solved: number;
  avgIntensity: number; emotions: Record<Emotion, number>;
};

/**
 * Anonyme Auswertung für HR: nur Zahlen pro Thema, keine Texte, keine Avatare, keine Zeitpunkte einzelner Fragen.
 * Beispielinhalte zählen nicht mit.
 */
export async function topicStats(db: Db, days: number) {
  const since = new Date(Date.now() - days * 86_400_000);
  const rows = await db.select({
    topicId: schema.questions.topicId, emotion: schema.questions.emotion,
    intensity: schema.questions.intensity, solved: schema.questions.solved,
  }).from(schema.questions)
    .where(and(gte(schema.questions.createdAt, since), eq(schema.questions.isSample, false)));
  const topicRows = await db.select().from(schema.topics);

  const byTopic = new Map<number, TopicStats>();
  for (const t of topicRows) {
    byTopic.set(t.id, {
      topicId: t.id, name: t.name, emoji: t.emoji, questions: 0, solved: 0, avgIntensity: 0,
      emotions: Object.fromEntries(EMOTION_KEYS.map((e) => [e, 0])) as Record<Emotion, number>,
    });
  }
  const totals = Object.fromEntries(EMOTION_KEYS.map((e) => [e, 0])) as Record<Emotion, number>;
  for (const r of rows) {
    const s = byTopic.get(r.topicId);
    if (!s) continue;
    s.questions += 1;
    if (r.solved) s.solved += 1;
    s.avgIntensity += r.intensity;
    if (r.emotion in s.emotions) {
      s.emotions[r.emotion as Emotion] += 1;
      totals[r.emotion as Emotion] += 1;
    }
  }
  const topics = [...byTopic.values()]
    .map((s) => ({ ...s, avgIntensity: s.questions ? s.avgIntensity / s.questions : 0 }))
    .sort((a, b) => b.questions - a.questions);
  return { topics, totals, totalQuestions: rows.length };
}

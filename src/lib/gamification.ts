import type { IconKey } from "./icons";

/** Punkte, Level und Abzeichen – an einer Stelle, damit Regeln leicht anpassbar sind. */
export const POINTS = { firstAnswerOnQuestion: 2, markedHelpful: 10 } as const;

export const LEVELS = [
  { min: 0, name: "Neuling", icon: "sprout" },
  { min: 20, name: "Helfer:in", icon: "handshake" },
  { min: 60, name: "Wegweiser:in", icon: "compass" },
  { min: 150, name: "Mentor:in", icon: "graduation" },
  { min: 300, name: "Wissens-Held:in", icon: "trophy" },
] as const satisfies readonly { min: number; name: string; icon: IconKey }[];

export function levelFor(points: number) {
  let index = 0;
  LEVELS.forEach((l, i) => { if (points >= l.min) index = i; });
  const next = LEVELS[index + 1];
  const current = LEVELS[index];
  const progress = next ? (points - current.min) / (next.min - current.min) : 1;
  return { ...current, number: index + 1, next, progress };
}

export const BADGES: Record<string, { name: string; icon: IconKey; description: string }> = {
  "mutige-frage": { name: "Mutige Frage", icon: "brave", description: "Die erste Frage gestellt" },
  "erste-hilfe": { name: "Erste Hilfe", icon: "lifebuoy", description: "Die erste Antwort gegeben" },
  "hilfreich-1": { name: "Hat geholfen", icon: "heart", description: "Eine Antwort wurde als hilfreich markiert" },
  "hilfreich-5": { name: "Fünffach hilfreich", icon: "star", description: "5 hilfreiche Antworten" },
  "hilfreich-20": { name: "Wissens-Leuchtturm", icon: "award", description: "20 hilfreiche Antworten" },
};

/** Themen-Abzeichen: 3 hilfreiche Antworten in einem Thema. Schlüssel: "thema-<id>". */
export const TOPIC_BADGE_THRESHOLD = 3;
export const topicBadgeKey = (topicId: number) => `thema-${topicId}`;

export function describeBadge(key: string, topicNames: Map<number, string>) {
  if (key.startsWith("thema-")) {
    const name = topicNames.get(Number(key.slice(6))) ?? "Themen";
    return { name: `${name}-Lots:in`, icon: "compass" as IconKey, description: `${TOPIC_BADGE_THRESHOLD} hilfreiche Antworten zu „${name}“` };
  }
  return BADGES[key] ?? { name: key, icon: "badge" as IconKey, description: "" };
}

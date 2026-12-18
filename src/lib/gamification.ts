import type { IconKey } from "./icons";

/** Punkte, Level und Abzeichen – an einer Stelle, damit Regeln leicht anpassbar sind. */
export const POINTS = {
  /** Für alle, die beim Abschluss einer Frage noch aktiv im Chat geholfen haben. */
  helpedOnClose: 5,
  /** Für den Chat, den die fragende Person als hilfreichsten wählt (statt der 5). */
  mostHelpful: 10,
} as const;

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
  "erste-hilfe": { name: "Erste Hilfe", icon: "lifebuoy", description: "Den ersten Chat zu einer Frage gestartet" },
  "hilfreich-1": { name: "Hat geholfen", icon: "heart", description: "Einmal am meisten geholfen" },
  "hilfreich-5": { name: "Fünffach hilfreich", icon: "star", description: "5-mal am meisten geholfen" },
  "hilfreich-20": { name: "Wissens-Leuchtturm", icon: "award", description: "20-mal am meisten geholfen" },
};

/** Themen-Abzeichen: 3-mal am meisten geholfen in einem Thema. Schlüssel: "thema-<id>". */
export const TOPIC_BADGE_THRESHOLD = 3;
export const topicBadgeKey = (topicId: number) => `thema-${topicId}`;

export function describeBadge(key: string, topicNames: Map<number, string>) {
  if (key.startsWith("thema-")) {
    const name = topicNames.get(Number(key.slice(6))) ?? "Themen";
    return { name: `${name}-Lots:in`, icon: "compass" as IconKey, description: `${TOPIC_BADGE_THRESHOLD}-mal am meisten geholfen bei „${name}“` };
  }
  return BADGES[key] ?? { name: key, icon: "badge" as IconKey, description: "" };
}

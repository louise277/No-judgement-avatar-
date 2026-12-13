// Farben: geprüfte, farbenblind-taugliche Reihenfolge (für das HR-Diagramm). Reihenfolge nicht ändern.
export const EMOTIONS = {
  neugierig: { label: "neugierig", color: "#257de0" },
  unsicher: { label: "unsicher", color: "#f47230" },
  gestresst: { label: "gestresst", color: "#00b894" },
  frustriert: { label: "frustriert", color: "#f2a600" },
  ueberfordert: { label: "überfordert", color: "#ee7fac" },
  motiviert: { label: "motiviert", color: "#008a17" },
} as const;

export type Emotion = keyof typeof EMOTIONS;
export const EMOTION_KEYS = Object.keys(EMOTIONS) as Emotion[];

export const INTENSITIES = { 1: "leicht", 2: "mittel", 3: "stark" } as const;
export type Intensity = 1 | 2 | 3;

export function isEmotion(v: unknown): v is Emotion {
  return typeof v === "string" && v in EMOTIONS;
}
export function isIntensity(v: unknown): v is Intensity {
  return v === 1 || v === 2 || v === 3;
}

/** Bausteine des Vogel-Avatar-Baukastens. Neue Optionen hier ergänzen und in components/Avatar.tsx zeichnen. */
export const BIRDS = {
  spatz: { label: "Spatz", natural: "#B07A4F" },
  eule: { label: "Eule", natural: "#8C6A4F" },
  pinguin: { label: "Pinguin", natural: "#2B2F4A" },
  taube: { label: "Taube", natural: "#8E96B8" },
  papagei: { label: "Papagei", natural: "#2FB36B" },
  tukan: { label: "Tukan", natural: "#23263A" },
  flamingo: { label: "Flamingo", natural: "#FF8FC1" },
  rotkehlchen: { label: "Rotkehlchen", natural: "#9A7458" },
} as const;

export const AVATAR_OPTIONS = {
  bird: Object.keys(BIRDS) as (keyof typeof BIRDS)[],
  plumage: ["natur", "#3D4BFF", "#FF8FC1", "#E8413C", "#FFC93C", "#6FCFA8", "#8A8FB0", "#2B2F4A"],
  bg: ["#0212EE", "#D9DBFF", "#FEC6E9", "#D20001", "#FFD25C", "#E7E5D3", "#BFEBD9", "#0B0B2E"],
  head: ["none", "tuft", "crest"],
  accessory: ["none", "glasses", "beanie", "headphones", "scarf", "bowtie"],
} as const;

export type AvatarConfig = {
  bird: keyof typeof BIRDS;
  plumage: (typeof AVATAR_OPTIONS.plumage)[number];
  bg: (typeof AVATAR_OPTIONS.bg)[number];
  head: (typeof AVATAR_OPTIONS.head)[number];
  accessory: (typeof AVATAR_OPTIONS.accessory)[number];
};

export const DEFAULT_AVATAR: AvatarConfig = {
  bird: "spatz", plumage: "natur", bg: "#D9DBFF", head: "none", accessory: "none",
};

/** Prüft Formulardaten und liefert nur erlaubte Werte zurück. */
export function parseAvatar(input: Record<string, unknown>): AvatarConfig | null {
  const out: Record<string, string> = {};
  for (const key of Object.keys(AVATAR_OPTIONS) as (keyof typeof AVATAR_OPTIONS)[]) {
    const value = input[key];
    if (typeof value !== "string" || !(AVATAR_OPTIONS[key] as readonly string[]).includes(value)) return null;
    out[key] = value;
  }
  return out as AvatarConfig;
}

/** Ältere oder unvollständige Avatare (z. B. aus V1) werden zu einem gültigen Vogel ergänzt. */
export function normalizeAvatar(raw: unknown): AvatarConfig {
  if (!raw || typeof raw !== "object") return DEFAULT_AVATAR;
  const r = raw as Record<string, unknown>;
  const pick = <K extends keyof typeof AVATAR_OPTIONS>(k: K) =>
    (AVATAR_OPTIONS[k] as readonly string[]).includes(r[k] as string) ? (r[k] as string) : DEFAULT_AVATAR[k as keyof AvatarConfig];
  return { bird: pick("bird"), plumage: pick("plumage"), bg: pick("bg"), head: pick("head"), accessory: pick("accessory") } as AvatarConfig;
}

const ADJECTIVES = [
  "Mutiger", "Neugieriger", "Fröhlicher", "Leiser", "Kluger", "Flinker", "Sanfter", "Wacher",
  "Bunter", "Tapferer", "Gemütlicher", "Heiterer", "Pfiffiger", "Ruhiger", "Wilder", "Zarter",
];
// Bewusst keine Tiernamen, damit der Name nicht mit der gewählten Vogelart kollidiert.
const NOUNS = [
  "Flügel", "Wind", "Komet", "Funke", "Kiesel", "Mond", "Stern", "Sturm",
  "Pfeil", "Zweig", "Gipfel", "Kompass", "Nebel", "Regenbogen", "Himmel", "Blitz",
];

export function randomNickname(): string {
  const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
  return `${pick(ADJECTIVES)} ${pick(NOUNS)}`;
}

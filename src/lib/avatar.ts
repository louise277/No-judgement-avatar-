/** Bausteine des Avatar-Baukastens. Neue Optionen hier ergänzen und in Avatar.tsx zeichnen. */
export const AVATAR_OPTIONS = {
  shape: ["blob", "round", "ghost", "cat", "bear"],
  color: ["#ff8fab", "#ffb347", "#ffd93d", "#6bcB77", "#4d96ff", "#9b72cf", "#2ec4b6", "#f4a261"],
  eyes: ["dots", "big", "sleepy", "sparkle"],
  accessory: ["none", "glasses", "beanie", "headphones", "bow", "crown"],
} as const;

export type AvatarConfig = {
  shape: (typeof AVATAR_OPTIONS.shape)[number];
  color: (typeof AVATAR_OPTIONS.color)[number];
  eyes: (typeof AVATAR_OPTIONS.eyes)[number];
  accessory: (typeof AVATAR_OPTIONS.accessory)[number];
};

export const DEFAULT_AVATAR: AvatarConfig = {
  shape: "blob", color: "#4d96ff", eyes: "dots", accessory: "none",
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

const ADJECTIVES = [
  "Mutiger", "Neugieriger", "Fröhlicher", "Leiser", "Kluger", "Flinker", "Sanfter", "Wacher",
  "Bunter", "Tapferer", "Gemütlicher", "Heiterer", "Pfiffiger", "Ruhiger", "Wilder", "Zarter",
];
const ANIMALS = [
  "Otter", "Fuchs", "Igel", "Pinguin", "Waschbär", "Panda", "Dachs", "Luchs",
  "Biber", "Koala", "Falke", "Frosch", "Hase", "Wal", "Kauz", "Lama",
];

export function randomNickname(): string {
  const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
  return `${pick(ADJECTIVES)} ${pick(ANIMALS)}`;
}

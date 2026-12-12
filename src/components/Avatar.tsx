import type { AvatarConfig } from "@/lib/avatar";
import { DEFAULT_AVATAR } from "@/lib/avatar";
import type { Emotion } from "@/lib/emotions";

/** Dunklere Variante einer Hex-Farbe für Konturen. */
function shade(hex: string, amount = 0.35) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.round(c * (1 - amount)).toString(16).padStart(2, "0");
  return `#${f(n >> 16)}${f((n >> 8) & 255)}${f(n & 255)}`;
}

const INK = "#2b2140";

function Body({ shape, fill, stroke }: { shape: AvatarConfig["shape"]; fill: string; stroke: string }) {
  const common = { fill, stroke, strokeWidth: 3, strokeLinejoin: "round" as const };
  switch (shape) {
    case "round":
      return <circle cx="60" cy="66" r="42" {...common} />;
    case "ghost":
      return <path d="M20 70 C20 38 38 22 60 22 C82 22 100 38 100 70 L100 104 Q93 96 86 104 Q79 112 72 104 Q66 96 60 104 Q54 112 48 104 Q41 96 34 104 Q27 112 20 104 Z" {...common} />;
    case "cat":
      return (
        <g>
          <path d="M26 46 L30 14 L52 32 Z M94 46 L90 14 L68 32 Z" {...common} />
          <ellipse cx="60" cy="68" rx="42" ry="38" {...common} />
        </g>
      );
    case "bear":
      return (
        <g>
          <circle cx="28" cy="34" r="13" {...common} />
          <circle cx="92" cy="34" r="13" {...common} />
          <circle cx="60" cy="66" r="42" {...common} />
        </g>
      );
    default: // blob
      return <path d="M60 22 C86 20 104 40 102 66 C100 92 84 108 60 106 C34 104 16 92 18 64 C20 38 36 24 60 22 Z" {...common} />;
  }
}

function Eyes({ style, emotion, intensity }: { style: AvatarConfig["eyes"]; emotion?: Emotion; intensity: number }) {
  if (emotion === "ueberfordert" && intensity >= 2) {
    const spiral = (x: number) => (
      <path key={x} d={`M${x} 60 m-1 0 a1 1 0 1 1 2 0 a3 3 0 1 1 -6 0 a5 5 0 1 1 10 0 a7 7 0 1 1 -14 0`} fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    );
    return <g>{spiral(46)}{spiral(74)}</g>;
  }
  if (emotion === "motiviert" || style === "sparkle") {
    const star = (x: number) => (
      <path key={x} d={`M${x} 52 L${x + 2.5} 58 L${x + 8} 60 L${x + 2.5} 62 L${x} 68 L${x - 2.5} 62 L${x - 8} 60 L${x - 2.5} 58 Z`} fill={INK} />
    );
    return <g>{star(46)}{star(74)}</g>;
  }
  if (style === "sleepy" && emotion !== "neugierig") {
    return <g stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none"><path d="M39 61 Q46 66 53 61" /><path d="M67 61 Q74 66 81 61" /></g>;
  }
  const r = style === "big" ? 7 : 4.5;
  const look = emotion === "neugierig" ? 2.5 : 0;
  return (
    <g>
      <circle cx="46" cy="60" r={r} fill={INK} />
      <circle cx="74" cy="60" r={r} fill={INK} />
      <circle cx={46 + look + r / 3} cy={60 - r / 3} r={r / 3} fill="#fff" />
      <circle cx={74 + look + r / 3} cy={60 - r / 3} r={r / 3} fill="#fff" />
    </g>
  );
}

function Brows({ emotion, intensity }: { emotion?: Emotion; intensity: number }) {
  const k = intensity * 1.5;
  const p = { stroke: INK, strokeWidth: 3, strokeLinecap: "round" as const, fill: "none" };
  switch (emotion) {
    case "frustriert":
      return <g {...p}><path d={`M38 ${44 - k} L54 ${48 + k / 2}`} /><path d={`M82 ${44 - k} L66 ${48 + k / 2}`} /></g>;
    case "unsicher":
    case "gestresst":
    case "ueberfordert":
      return <g {...p}><path d={`M38 48 L54 ${44 - k}`} /><path d={`M82 48 L66 ${44 - k}`} /></g>;
    case "neugierig":
      return <g {...p}><path d="M38 46 Q46 41 54 46" /><path d={`M66 ${44 - k} Q74 ${38 - k} 82 ${44 - k}`} /></g>;
    default:
      return null;
  }
}

function Mouth({ emotion, intensity }: { emotion?: Emotion; intensity: number }) {
  const p = { stroke: INK, strokeWidth: 3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
  switch (emotion) {
    case "motiviert":
      return <path d={`M46 76 Q60 ${84 + intensity * 3} 74 76 Z`} fill={INK} stroke={INK} strokeWidth="2" strokeLinejoin="round" />;
    case "neugierig":
      return <ellipse cx="60" cy="80" rx={3 + intensity} ry={4 + intensity} fill={INK} />;
    case "unsicher":
      return <path d="M48 80 Q52 76 56 80 Q60 84 64 80 Q68 76 72 80" {...p} />;
    case "gestresst":
      return <path d={intensity >= 3 ? "M46 80 L51 76 L56 80 L61 76 L66 80 L71 76 L74 80" : "M48 80 L54 77 L60 80 L66 77 L72 80"} {...p} />;
    case "frustriert":
      return <path d={`M48 ${80 + intensity} Q60 ${74 - intensity} 72 ${80 + intensity}`} {...p} />;
    case "ueberfordert":
      return <path d="M46 80 Q50 74 54 80 Q58 86 62 80 Q66 74 70 80 Q72 83 74 80" {...p} />;
    default:
      return <path d="M50 76 Q60 84 70 76" {...p} />;
  }
}

function Effects({ emotion, intensity }: { emotion?: Emotion; intensity: number }) {
  const n = Array.from({ length: intensity }, (_, i) => i);
  switch (emotion) {
    case "gestresst":
      return <g className="nja-drip">{n.map((i) => <path key={i} d={`M${98 - i * 6} ${30 + i * 14} q4 7 0 10 q-4 -3 0 -10 Z`} fill="#7dd3fc" stroke="#0369a1" strokeWidth="1.2" />)}</g>;
    case "frustriert":
      return <g className="nja-steam" fill="#e5e7eb" stroke="#9ca3af" strokeWidth="1.2">{n.map((i) => <circle key={i} cx={i % 2 ? 98 : 22} cy={22 - i * 3} r={5 + i * 1.5} />)}</g>;
    case "neugierig":
    case "unsicher":
      return (
        <g className="nja-float">
          <text x="94" y="28" fontSize={14 + intensity * 4} fontWeight="900" fill={emotion === "neugierig" ? "#0284c7" : "#7c3aed"} fontFamily="inherit">?</text>
          {intensity >= 3 && <text x="12" y="30" fontSize="16" fontWeight="900" fill={emotion === "neugierig" ? "#0284c7" : "#7c3aed"} fontFamily="inherit">?</text>}
        </g>
      );
    case "ueberfordert":
      return <g className="nja-orbit" fill="#facc15" stroke="#a16207" strokeWidth="1">{n.map((i) => <path key={i} transform={`rotate(${i * 120} 60 20)`} d="M60 8 l2 5 5 1 -4 3 1 5 -4 -3 -4 3 1 -5 -4 -3 5 -1 Z" />)}</g>;
    case "motiviert":
      return <g className="nja-twinkle" fill="#fbbf24">{n.map((i) => <path key={i} d={`M${[16, 102, 20][i]} ${[26, 30, 96][i]} l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2 Z`} />)}</g>;
    default:
      return null;
  }
}

function Accessory({ kind, color }: { kind: AvatarConfig["accessory"]; color: string }) {
  const s = { stroke: INK, strokeWidth: 2.5, strokeLinejoin: "round" as const };
  switch (kind) {
    case "glasses":
      return <g fill="rgba(255,255,255,0.25)" {...s}><circle cx="46" cy="60" r="11" /><circle cx="74" cy="60" r="11" /><path d="M57 60 L63 60" fill="none" /></g>;
    case "beanie":
      return <g {...s}><path d="M26 40 Q60 0 94 40 Z" fill="#ef4444" /><rect x="24" y="36" width="72" height="10" rx="5" fill="#fca5a5" /><circle cx="60" cy="12" r="6" fill="#fff" /></g>;
    case "headphones":
      return <g {...s}><path d="M22 60 Q22 18 60 18 Q98 18 98 60" fill="none" strokeWidth="5" /><rect x="12" y="52" width="14" height="22" rx="6" fill="#334155" /><rect x="94" y="52" width="14" height="22" rx="6" fill="#334155" /></g>;
    case "bow":
      return <g {...s} fill="#f472b6"><path d="M78 26 L66 18 L66 34 Z" /><path d="M78 26 L90 18 L90 34 Z" /><circle cx="78" cy="26" r="4" /></g>;
    case "crown":
      return <g {...s} fill="#facc15"><path d="M40 30 L44 12 L52 22 L60 8 L68 22 L76 12 L80 30 Z" /><circle cx="60" cy="8" r="2.5" fill={color} /></g>;
    default:
      return null;
  }
}

type Props = {
  config?: AvatarConfig | null;
  emotion?: Emotion | string;
  intensity?: number;
  size?: number;
  animate?: boolean;
  className?: string;
  title?: string;
};

/** Der Avatar als SVG. Mit Emotion zeigt er Gesichtsausdruck, Effekte und eine passende Bewegung. */
export function Avatar({ config, emotion, intensity = 2, size = 64, animate = true, className = "", title }: Props) {
  const c = config ?? DEFAULT_AVATAR;
  const e = emotion as Emotion | undefined;
  const motion = animate ? `nja-anim nja-${e ?? "idle"}` : "";
  return (
    <svg
      viewBox="0 0 120 120" width={size} height={size} role="img" aria-label={title ?? "Avatar"}
      className={`${motion} ${className}`} style={{ ["--nja-speed" as string]: `${1.6 - intensity * 0.35}s`, overflow: "visible" }}
    >
      <Body shape={c.shape} fill={c.color} stroke={shade(c.color)} />
      <ellipse cx="38" cy="72" rx="6" ry="3.5" fill="#ff6b8b" opacity={e === "gestresst" || e === "ueberfordert" ? 0.15 : 0.35} />
      <ellipse cx="82" cy="72" rx="6" ry="3.5" fill="#ff6b8b" opacity={e === "gestresst" || e === "ueberfordert" ? 0.15 : 0.35} />
      <Brows emotion={e} intensity={intensity} />
      <Eyes style={c.eyes} emotion={e} intensity={intensity} />
      <Mouth emotion={e} intensity={intensity} />
      <Accessory kind={c.accessory} color={c.color} />
      <Effects emotion={e} intensity={intensity} />
    </svg>
  );
}

import { useId } from "react";
import { BIRDS, normalizeAvatar, type AvatarConfig } from "@/lib/avatar";
import type { Emotion } from "@/lib/emotions";

/*
 * Vogel-Avatare, frontal gezeichnet: weiche, geschichtete Formen auf einem farbigen Kreis.
 * Koordinatensystem 120 × 120, Kreis-Mittelpunkt (60, 60).
 * Emotionen wirken über Augen, Brauen, Schnabel, Effekte und Bewegung (CSS-Klassen in globals.css).
 */

const INK = "#0B0B2E";

function mix(hex: string, target: "#ffffff" | "#000000", amount: number) {
  const n = parseInt(hex.slice(1), 16);
  const t = target === "#ffffff" ? 255 : 0;
  const ch = (c: number) => Math.round(c + (t - c) * amount).toString(16).padStart(2, "0");
  return `#${ch(n >> 16)}${ch((n >> 8) & 255)}${ch(n & 255)}`;
}

type Palette = { base: string; light: string; dark: string; belly: string };

/** Körper + artspezifische Details (ohne Augen/Schnabel). */
function BirdBody({ bird, p, head }: { bird: AvatarConfig["bird"]; p: Palette; head: AvatarConfig["head"] }) {
  const body = "M60 30 C86 30 98 50 98 72 L98 124 L22 124 L22 72 C22 50 34 30 60 30 Z";
  const wings = (
    <g fill={p.dark}>
      <path d="M26 78 C16 92 18 110 28 124 L42 124 C36 108 34 92 26 78 Z" />
      <path d="M94 78 C104 92 102 110 92 124 L78 124 C84 108 86 92 94 78 Z" />
    </g>
  );
  const highlight = <ellipse cx="44" cy="46" rx="12" ry="7" fill="#fff" opacity="0.22" transform="rotate(-25 44 46)" />;
  const headFeathers =
    head === "tuft" ? <path d="M58 32 C52 18 62 12 66 18 C60 18 60 24 64 31 Z" fill={p.dark} /> :
    head === "crest" ? (
      <g fill={p.dark}>
        <ellipse cx="50" cy="24" rx="5" ry="11" transform="rotate(-25 50 24)" />
        <ellipse cx="60" cy="20" rx="5" ry="12" />
        <ellipse cx="70" cy="24" rx="5" ry="11" transform="rotate(25 70 24)" />
      </g>
    ) : null;

  switch (bird) {
    case "eule":
      return (
        <g>
          <path d="M30 46 L26 20 L46 36 Z M90 46 L94 20 L74 36 Z" fill={p.dark} />
          <path d="M60 32 C90 32 100 52 100 74 L100 124 L20 124 L20 74 C20 52 30 32 60 32 Z" fill={p.base} />
          {wings}
          <path d="M60 84 C76 84 84 98 84 124 L36 124 C36 98 44 84 60 84 Z" fill={p.belly} />
          <g fill={p.light}><circle cx="45" cy="58" r="17" /><circle cx="75" cy="58" r="17" /></g>
          <g stroke={p.dark} strokeWidth="1.6" strokeLinecap="round" opacity="0.5">
            <path d="M52 100 l3 3 3 -3 M62 100 l3 3 3 -3 M57 110 l3 3 3 -3" fill="none" />
          </g>
          {highlight}
        </g>
      );
    case "pinguin":
      return (
        <g>
          {headFeathers}
          <path d={body} fill={p.base} />
          <path d="M60 46 C50 38 32 42 32 60 C32 74 42 82 48 90 C44 100 42 112 44 124 L76 124 C78 112 76 100 72 90 C78 82 88 74 88 60 C88 42 70 38 60 46 Z" fill="#F7F7F2" />
          <g fill={p.dark}>
            <path d="M24 84 C12 96 14 112 22 124 L32 124 C28 110 28 96 24 84 Z" />
            <path d="M96 84 C108 96 106 112 98 124 L88 124 C92 110 92 96 96 84 Z" />
          </g>
          <ellipse cx="38" cy="74" rx="5" ry="3" fill="#FFB3C7" opacity="0.6" />
          <ellipse cx="82" cy="74" rx="5" ry="3" fill="#FFB3C7" opacity="0.6" />
          {highlight}
        </g>
      );
    case "taube":
      return (
        <g>
          {headFeathers}
          <path d={body} fill={p.base} />
          {wings}
          <path d="M26 92 C40 100 80 100 94 92 L96 102 C80 110 40 110 24 102 Z" fill="#5FC8B0" opacity="0.85" />
          <path d="M25 99 C40 106 80 106 95 99 L96 104 C80 112 40 112 24 104 Z" fill="#9B7BD8" opacity="0.8" />
          <path d="M60 106 C76 106 84 114 86 124 L34 124 C36 114 44 106 60 106 Z" fill={p.light} />
          {highlight}
        </g>
      );
    case "papagei":
      return (
        <g>
          <g fill={mix(p.base, "#000000", 0.15)}>
            <ellipse cx="48" cy="26" rx="6" ry="14" transform="rotate(-30 48 26)" />
            <ellipse cx="60" cy="20" rx="6" ry="15" />
            <ellipse cx="72" cy="26" rx="6" ry="14" transform="rotate(30 72 26)" />
          </g>
          <path d={body} fill={p.base} />
          {wings}
          <g fill="#FFFFFF" opacity="0.9"><ellipse cx="47" cy="58" rx="13" ry="12" /><ellipse cx="73" cy="58" rx="13" ry="12" /></g>
          <path d="M60 96 C74 96 82 108 84 124 L36 124 C38 108 46 96 60 96 Z" fill={p.light} />
          {highlight}
        </g>
      );
    case "tukan":
      return (
        <g>
          {headFeathers}
          <path d={body} fill={p.base} />
          {wings}
          <path d="M60 78 C78 78 86 92 86 108 C86 116 80 124 80 124 L40 124 C40 124 34 116 34 108 C34 92 42 78 60 78 Z" fill="#FFF3C4" />
          <g fill="none" stroke="#3FA7FF" strokeWidth="3"><circle cx="47" cy="56" r="10" /><circle cx="73" cy="56" r="10" /></g>
          {highlight}
        </g>
      );
    case "flamingo":
      return (
        <g>
          {headFeathers}
          <path d="M50 76 L50 124 L70 124 L70 76 Z" fill={p.base} />
          <path d="M60 100 C84 100 98 110 100 124 L20 124 C22 110 36 100 60 100 Z" fill={p.dark} />
          <circle cx="60" cy="56" r="27" fill={p.base} />
          <ellipse cx="38" cy="66" rx="5" ry="3" fill="#fff" opacity="0.35" />
          <ellipse cx="82" cy="66" rx="5" ry="3" fill="#fff" opacity="0.35" />
          <ellipse cx="48" cy="42" rx="9" ry="5" fill="#fff" opacity="0.25" transform="rotate(-25 48 42)" />
        </g>
      );
    case "rotkehlchen":
      return (
        <g>
          {headFeathers}
          <path d={body} fill={p.base} />
          {wings}
          <path d="M60 50 C82 50 90 66 90 84 C90 104 76 116 60 116 C44 116 30 104 30 84 C30 66 38 50 60 50 Z" fill="#FF7A3D" />
          <path d="M60 104 C70 104 76 112 78 124 L42 124 C44 112 50 104 60 104 Z" fill="#F7F2EA" />
          {highlight}
        </g>
      );
    default: // spatz
      return (
        <g>
          {headFeathers}
          <path d={body} fill={p.base} />
          <path d="M60 30 C80 30 92 40 95 54 C82 46 38 46 25 54 C28 40 40 30 60 30 Z" fill={p.dark} />
          {wings}
          <g fill={p.light}><ellipse cx="36" cy="70" rx="10" ry="8" /><ellipse cx="84" cy="70" rx="10" ry="8" /></g>
          <path d="M60 92 C76 92 84 104 86 124 L34 124 C36 104 44 92 60 92 Z" fill={p.belly} />
          {highlight}
        </g>
      );
  }
}

function eyeLayout(bird: AvatarConfig["bird"]) {
  if (bird === "eule") return { y: 58, dx: 15, r: 10 };
  if (bird === "flamingo") return { y: 52, dx: 11, r: 7 };
  if (bird === "papagei" || bird === "tukan") return { y: 57, dx: 13, r: 7.5 };
  return { y: 58, dx: 13, r: 7.5 };
}

function Eyes({ bird, emotion, intensity }: { bird: AvatarConfig["bird"]; emotion?: Emotion; intensity: number }) {
  const { y, dx, r } = eyeLayout(bird);
  const xs = [60 - dx, 60 + dx];

  if (emotion === "motiviert") {
    return (
      <g stroke={INK} strokeWidth="3.2" strokeLinecap="round" fill="none">
        {xs.map((x) => <path key={x} d={`M${x - r * 0.8} ${y + 2} Q${x} ${y - r * 1.1} ${x + r * 0.8} ${y + 2}`} />)}
      </g>
    );
  }
  if (emotion === "ueberfordert" && intensity >= 2) {
    return (
      <g>
        {xs.map((x) => (
          <g key={x}>
            <circle cx={x} cy={y} r={r} fill="#fff" />
            <path d={`M${x} ${y} m-1 0 a1 1 0 1 1 2 0 a2.5 2.5 0 1 1 -5 0 a4 4 0 1 1 8 0 a5.5 5.5 0 1 1 -11 0`} fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
          </g>
        ))}
      </g>
    );
  }

  const sclera = emotion === "gestresst" ? r * (1 + intensity * 0.08) : r;
  const pupilR = emotion === "gestresst" ? r * 0.32 : r * 0.58;
  const look = emotion === "neugierig" ? { x: 2, y: -2 } : emotion === "unsicher" ? { x: -2, y: 2 } : { x: 0, y: 0.5 };
  return (
    <g>
      {xs.map((x, i) => {
        const pr = emotion === "ueberfordert" ? pupilR * (i === 0 ? 0.7 : 1.1) : pupilR;
        return (
          <g key={x}>
            <circle cx={x} cy={y} r={sclera} fill="#fff" />
            <circle cx={x + look.x} cy={y + look.y} r={pr} fill={INK} />
            <circle cx={x + look.x + pr * 0.35} cy={y + look.y - pr * 0.4} r={pr * 0.32} fill="#fff" />
          </g>
        );
      })}
      {emotion === "frustriert" && (
        // halb geschlossene Lider
        <g fill={INK} opacity="0.9">
          {xs.map((x) => <path key={x} d={`M${x - sclera - 0.5} ${y - 0.5 + (3 - intensity)} A${sclera + 0.5} ${sclera + 0.5} 0 0 1 ${x + sclera + 0.5} ${y - 0.5 + (3 - intensity)} Z`} />)}
        </g>
      )}
    </g>
  );
}

function Brows({ bird, emotion, intensity }: { bird: AvatarConfig["bird"]; emotion?: Emotion; intensity: number }) {
  const { y, dx, r } = eyeLayout(bird);
  const top = y - r - 5;
  const k = intensity * 1.6;
  const l = 60 - dx, rr = 60 + dx;
  const p = { stroke: INK, strokeWidth: 3, strokeLinecap: "round" as const, fill: "none" };
  switch (emotion) {
    case "frustriert":
      return <g {...p}><path d={`M${l - 8} ${top - k} L${l + 6} ${top + 3}`} /><path d={`M${rr + 8} ${top - k} L${rr - 6} ${top + 3}`} /></g>;
    case "unsicher":
    case "gestresst":
    case "ueberfordert":
      return <g {...p}><path d={`M${l - 7} ${top + 2} L${l + 6} ${top - k}`} /><path d={`M${rr + 7} ${top + 2} L${rr - 6} ${top - k}`} /></g>;
    case "neugierig":
      return <g {...p}><path d={`M${l - 7} ${top} Q${l} ${top - 3} ${l + 7} ${top}`} /><path d={`M${rr - 7} ${top - k} Q${rr} ${top - 4 - k} ${rr + 7} ${top - k}`} /></g>;
    default:
      return null;
  }
}

/** Frontaler Schnabel; offen bei manchen Emotionen. */
function Beak({ bird, emotion, intensity }: { bird: AvatarConfig["bird"]; emotion?: Emotion; intensity: number }) {
  const open = emotion === "motiviert" || emotion === "neugierig" || (emotion === "gestresst" && intensity >= 2) || emotion === "ueberfordert";
  const gap = open ? 2 + intensity : 0;

  if (bird === "tukan") {
    return (
      <g>
        <path d={`M44 66 C44 62 76 62 76 66 C76 82 66 ${96 + gap} 60 ${98 + gap} C54 ${96 + gap} 44 82 44 66 Z`} fill="#FFB020" />
        <path d={`M52 ${88 + gap} C56 ${94 + gap} 64 ${94 + gap} 68 ${88 + gap} C66 ${94 + gap} 62 ${98 + gap} 60 ${98 + gap} C58 ${98 + gap} 54 ${94 + gap} 52 ${88 + gap} Z`} fill={INK} />
        <path d="M46 70 C54 74 66 74 74 70" stroke="#E8413C" strokeWidth="3" fill="none" strokeLinecap="round" />
        {open && <path d={`M50 76 L70 76 L60 ${80 + gap} Z`} fill={INK} opacity="0.7" />}
      </g>
    );
  }
  if (bird === "flamingo") {
    return (
      <g>
        <path d={`M52 66 C52 62 68 62 68 66 L66 74 C66 80 62 ${86 + gap} 58 ${88 + gap} L56 ${80 + gap} Z`} fill="#FBE7EF" />
        <path d={`M57 ${80 + gap} C60 ${82 + gap} 64 ${80 + gap} 65 ${78} C64 ${84 + gap} 61 ${88 + gap} 58 ${88 + gap} Z`} fill={INK} />
        {open && <path d={`M55 70 L65 70 L60 ${73 + gap} Z`} fill={INK} opacity="0.6" />}
      </g>
    );
  }
  const big = bird === "papagei" || bird === "eule";
  const color = bird === "pinguin" || bird === "rotkehlchen" ? "#FF9E2C" : bird === "papagei" ? "#33354A" : bird === "eule" ? "#E2A23B" : "#F2B33D";
  const w = big ? 8 : 6;
  const top = 64;
  const tip = big ? 80 : 75;
  return (
    <g>
      {/* Oberschnabel */}
      <path d={`M${60 - w} ${top} Q60 ${top - 3} ${60 + w} ${top} L60 ${tip - gap / 2} Z`} fill={color} />
      {big && <path d={`M60 ${tip - gap / 2} q-2 4 2 6`} stroke={color} strokeWidth="3" fill="none" strokeLinecap="round" />}
      {/* Unterschnabel (sichtbar wenn offen) */}
      {open && <path d={`M${60 - w * 0.7} ${top + 6} L${60 + w * 0.7} ${top + 6} L60 ${tip + gap} Z`} fill={mix(color, "#000000", 0.25)} />}
      {open && <path d={`M${60 - w * 0.5} ${top + 5} L${60 + w * 0.5} ${top + 5} L60 ${top + 5 + gap} Z`} fill={INK} opacity="0.8" />}
      {bird === "taube" && <ellipse cx="60" cy={top - 1} rx="4" ry="2" fill="#fff" opacity="0.8" />}
    </g>
  );
}

function Effects({ emotion, intensity }: { emotion?: Emotion; intensity: number }) {
  const n = Array.from({ length: intensity }, (_, i) => i);
  switch (emotion) {
    case "gestresst":
      return <g className="nja-drip">{n.map((i) => <path key={i} d={`M${92 - i * 6} ${30 + i * 12} q4 7 0 10 q-4 -3 0 -10 Z`} fill="#8FD3FF" stroke="#0212EE" strokeWidth="1.2" />)}</g>;
    case "frustriert":
      return <g className="nja-steam" fill="#fff" stroke="#9CA0B8" strokeWidth="1.2">{n.map((i) => <circle key={i} cx={i % 2 ? 94 : 26} cy={24 - i * 3} r={5 + i * 1.5} />)}</g>;
    case "neugierig":
    case "unsicher":
      return (
        <g className="nja-float" fill={emotion === "neugierig" ? "#0212EE" : "#D20001"} fontWeight="800" fontFamily="var(--font-heading), sans-serif">
          <text x="88" y="30" fontSize={14 + intensity * 4}>?</text>
          {intensity >= 3 && <text x="18" y="32" fontSize="16">?</text>}
        </g>
      );
    case "ueberfordert":
      return <g className="nja-orbit" fill="#FFD25C" stroke="#B38200" strokeWidth="1">{n.map((i) => <path key={i} transform={`rotate(${i * 120} 60 22)`} d="M60 10 l2 5 5 1 -4 3 1 5 -4 -3 -4 3 1 -5 -4 -3 5 -1 Z" />)}</g>;
    case "motiviert":
      return <g className="nja-twinkle" fill="#FFD25C" stroke="#B38200" strokeWidth="0.8">{n.map((i) => <path key={i} d={`M${[18, 100, 22][i]} ${[30, 34, 90][i]} l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2 Z`} />)}</g>;
    default:
      return null;
  }
}

function Accessory({ kind, bird }: { kind: AvatarConfig["accessory"]; bird: AvatarConfig["bird"] }) {
  const { y, dx, r } = eyeLayout(bird);
  const s = { stroke: INK, strokeWidth: 2.4, strokeLinejoin: "round" as const };
  switch (kind) {
    case "glasses":
      return (
        <g fill="rgba(255,255,255,0.18)" {...s}>
          <circle cx={60 - dx} cy={y} r={r + 3.5} /><circle cx={60 + dx} cy={y} r={r + 3.5} />
          <path d={`M${60 - dx + r + 3.5} ${y} L${60 + dx - r - 3.5} ${y}`} fill="none" />
        </g>
      );
    case "beanie":
      return (
        <g {...s} strokeWidth="2">
          <path d="M30 40 Q60 0 90 40 Z" fill="#D20001" />
          <rect x="28" y="36" width="64" height="10" rx="5" fill="#FEC6E9" />
          <circle cx="60" cy="13" r="6" fill="#F3F3E9" />
        </g>
      );
    case "headphones":
      return (
        <g {...s}>
          <path d="M24 64 Q24 20 60 20 Q96 20 96 64" fill="none" strokeWidth="5" stroke="#0B0B2E" />
          <rect x="14" y="56" width="14" height="24" rx="6" fill="#0212EE" />
          <rect x="92" y="56" width="14" height="24" rx="6" fill="#0212EE" />
        </g>
      );
    case "scarf":
      return (
        <g {...s} strokeWidth="1.8">
          <path d="M28 92 C44 102 76 102 92 92 L94 104 C76 114 44 114 26 104 Z" fill="#D20001" />
          <path d="M70 104 L76 124 L86 122 L80 102 Z" fill="#B30000" />
          <path d="M34 98 L38 106 M48 102 L50 110 M62 102 L62 110" stroke="#FEC6E9" strokeWidth="2.4" fill="none" />
        </g>
      );
    case "bowtie":
      return (
        <g {...s} strokeWidth="1.8" fill="#0212EE">
          <path d="M60 100 L46 92 L46 108 Z" /><path d="M60 100 L74 92 L74 108 Z" /><circle cx="60" cy="100" r="4" fill="#FEC6E9" />
        </g>
      );
    default:
      return null;
  }
}

type Props = {
  config?: AvatarConfig | Record<string, unknown> | null;
  emotion?: Emotion | string;
  intensity?: number;
  size?: number;
  animate?: boolean;
  className?: string;
  title?: string;
};

/** Der Vogel-Avatar als SVG. Mit Emotion zeigt er Gesichtsausdruck, Effekte und eine passende Bewegung. */
export function Avatar({ config, emotion, intensity = 2, size = 64, animate = true, className = "", title }: Props) {
  const c = normalizeAvatar(config);
  const e = emotion as Emotion | undefined;
  const clip = `clip-${useId().replace(/:/g, "")}`;
  const base = c.plumage === "natur" ? BIRDS[c.bird].natural : c.plumage;
  const p: Palette = {
    base,
    light: mix(base, "#ffffff", 0.45),
    dark: mix(base, "#000000", 0.22),
    belly: mix(base, "#ffffff", 0.7),
  };
  const motion = animate ? `nja-anim nja-${e ?? "idle"}` : "";
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} role="img" aria-label={title ?? `Avatar: ${BIRDS[c.bird].label}`}
      className={className} style={{ ["--nja-speed" as string]: `${1.6 - intensity * 0.35}s`, overflow: "visible" }}>
      <defs><clipPath id={clip}><circle cx="60" cy="60" r="58" /></clipPath></defs>
      <circle cx="60" cy="60" r="58" fill={c.bg} />
      <g clipPath={`url(#${clip})`}>
        <g className={motion}>
          <BirdBody bird={c.bird} p={p} head={c.bird === "eule" || c.bird === "papagei" ? "none" : c.head} />
          <Accessory kind={c.accessory === "scarf" || c.accessory === "bowtie" ? c.accessory : "none"} bird={c.bird} />
          <Brows bird={c.bird} emotion={e} intensity={intensity} />
          <Eyes bird={c.bird} emotion={e} intensity={intensity} />
          <Beak bird={c.bird} emotion={e} intensity={intensity} />
          <Accessory kind={c.accessory === "scarf" || c.accessory === "bowtie" ? "none" : c.accessory} bird={c.bird} />
        </g>
      </g>
      <Effects emotion={e} intensity={intensity} />
    </svg>
  );
}

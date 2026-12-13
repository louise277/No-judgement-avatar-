import Link from "next/link";

/** Wortmarke „No judgement“ mit kleinem Vogel-Symbol. */
export function BirdMark({ className = "size-7", color = "currentColor" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <path d="M4 18 C4 10 10 5 17 5 C22 5 25 8 26 11 L30 12 L26 14 C26 22 20 27 13 27 L6 27 L9 23 C6 22 4 20 4 18 Z" fill={color} />
      <circle cx="20" cy="11" r="1.8" fill="#F3F3E9" />
      <path d="M10 17 C13 21 18 21 21 18" stroke="#F3F3E9" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ href = "/", light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className={`flex items-center gap-2 font-display text-xl font-extrabold tracking-tight ${light ? "text-white" : "text-ink"}`}>
      <BirdMark color={light ? "#FFFFFF" : "#0212EE"} />
      No judgement
    </Link>
  );
}

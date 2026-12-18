"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Avatar } from "./Avatar";
import type { AvatarConfig } from "@/lib/avatar";

const TEXT = {
  frage: { title: "Abgeschickt!", sub: "Mutig! Sobald jemand antwortet, entsteht ein Chat." },
  antwort: { title: "Danke fürs Helfen!", sub: "Dein Chat ist gestartet. Die fragende Person sieht deine Antwort." },
  geloest: { title: "Gelöst!", sub: "" },
} as const;

export type CelebrationKind = keyof typeof TEXT;

const COLORS = ["#0212EE", "#FEC6E9", "#D20001", "#FFD25C", "#D9DBFF", "#BFEBD9"];

/**
 * „Dein Vogel feiert“: kurzes Overlay mit hüpfendem Avatar, Federn und Konfetti. Klick schließt es.
 * Bleibt immer eingebunden und merkt sich die laufende Feier selbst, damit die automatische
 * Aktualisierung des Chats sie nicht vorzeitig abbricht. Ein neuer Anlass (kind) startet eine neue Feier.
 */
export function Celebrate({ kind: incoming, avatar, points: incomingPoints }: { kind: CelebrationKind | null; avatar: AvatarConfig | null; points?: number }) {
  const [active, setActive] = useState(incoming ? { kind: incoming, points: incomingPoints, n: 1 } : null);
  const [last, setLast] = useState(incoming);
  if (incoming !== last) {
    setLast(incoming);
    if (incoming) setActive({ kind: incoming, points: incomingPoints, n: (active?.n ?? 0) + 1 });
  }
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    if (!active) return;
    // Den Anlass aus der Adresse entfernen, damit Neuladen nicht noch einmal feiert.
    if (new URLSearchParams(window.location.search).has("feier")) router.replace(pathname, { scroll: false });
    const t = setTimeout(() => setActive(null), 2800);
    return () => clearTimeout(t);
    // Nur bei einer neuen Feier neu starten.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active?.n]);
  if (!active) return null;
  const { kind, points } = active;
  const setShow = (v: boolean) => { if (!v) setActive(null); };

  const sub = kind === "geloest"
    ? points ? `Du hast ${points} Punkte verdient.` : "Danke, dass du die Frage abgeschlossen hast!"
    : TEXT[kind].sub;
  return (
    <div role="status" aria-live="polite" onClick={() => setShow(false)}
      className="celebrate-backdrop fixed inset-0 z-50 grid cursor-pointer place-items-center bg-ink/40 backdrop-blur-sm">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        {Array.from({ length: 36 }, (_, i) => (
          <span key={i} className={`confetti ${i % 3 === 0 ? "feather" : ""}`} style={{
            left: `${(i * 37) % 100}%`,
            background: COLORS[i % COLORS.length],
            ["--delay" as string]: `${(i % 9) * 0.06}s`,
            ["--drift" as string]: `${((i * 53) % 160) - 80}px`,
            ["--spin" as string]: `${(i * 97) % 720 - 360}deg`,
            ["--dur" as string]: `${1.6 + (i % 5) * 0.25}s`,
          }} />
        ))}
      </div>
      <div className="celebrate-card relative flex flex-col items-center rounded-[2rem] bg-cobalt px-12 py-10 text-center text-white shadow-2xl">
        <div className="celebrate-jump"><Avatar config={avatar} emotion="motiviert" intensity={3} size={150} /></div>
        <p className="mt-5 font-display text-5xl font-extrabold">{TEXT[kind].title}</p>
        {kind === "geloest" && points ? <p className="mt-3 rounded-full bg-pink px-4 py-1 font-display text-2xl font-bold text-ink">+{points} Punkte</p> : null}
        <p className="mt-3 max-w-xs text-white/80">{sub}</p>
      </div>
    </div>
  );
}

import Link from "next/link";
import { ArrowRight, Crown, Medal, Trophy } from "lucide-react";
import { Avatar } from "./Avatar";
import { describeBadge } from "@/lib/gamification";
import { Icon } from "@/lib/icons";
import type { AvatarConfig } from "@/lib/avatar";

export type LeaderRow = {
  rank: number; nickname: string; avatar: AvatarConfig | null; points: number;
  badgeCount: number; badges: string[]; isMe: boolean; isSample: boolean;
};

const profileHref = (nickname: string) => `/profil/${encodeURIComponent(nickname)}`;

const PODIUM = {
  1: { block: "bg-butter text-ink h-40", medal: "text-ink", size: 120, delay: "0s" },
  2: { block: "bg-pink text-ink h-28", medal: "text-[#8A8FB0]", size: 96, delay: ".25s" },
  3: { block: "bg-cobalt text-white h-20", medal: "text-[#C9733B]", size: 96, delay: ".5s" },
} as const;

function BadgeIcons({ badges, topicNames, max = 5 }: { badges: string[]; topicNames: Map<number, string>; max?: number }) {
  return (
    <span className="flex flex-wrap justify-center gap-1">
      {badges.slice(0, max).map((b) => {
        const d = describeBadge(b, topicNames);
        return (
          <span key={b} title={d.name} className="grid size-6 place-items-center rounded-full bg-white text-cobalt ring-1 ring-ink/10">
            <Icon name={d.icon} className="size-3.5" />
          </span>
        );
      })}
      {badges.length > max && <span className="text-xs font-semibold text-muted">+{badges.length - max}</span>}
    </span>
  );
}

/** Siegertreppchen für die Top 3: Platz 2 links, Platz 1 in der Mitte, Platz 3 rechts. */
function Podium({ top, topicNames }: { top: LeaderRow[]; topicNames: Map<number, string> }) {
  const order = [top[1], top[0], top[2]].filter(Boolean);
  return (
    <div className="flex items-end justify-center gap-3 sm:gap-5">
      {order.map((r) => {
        const p = PODIUM[r.rank as 1 | 2 | 3];
        return (
          <Link key={r.rank} href={profileHref(r.nickname)} className="group flex w-36 flex-col items-center sm:w-44">
            <div className="relative">
              <span className="hop block" style={{ ["--delay" as string]: p.delay }}>
                <Avatar config={r.avatar} emotion="motiviert" intensity={r.rank === 1 ? 3 : 2} size={p.size} animate={false} />
              </span>
              {r.rank === 1 ? (
                <Crown className="absolute -top-6 left-1/2 size-9 -translate-x-1/2 fill-butter text-ink drop-shadow" aria-label="Platz 1" />
              ) : (
                <Medal className={`absolute -right-1 -bottom-1 size-8 rounded-full bg-white p-1 ${p.medal}`} aria-label={`Platz ${r.rank}`} />
              )}
            </div>
            <span className={`mt-2 line-clamp-2 text-center text-sm font-semibold group-hover:text-cobalt ${r.isMe ? "text-cobalt" : ""}`}>
              {r.nickname}{r.isMe ? " (du)" : ""}
            </span>
            <span className="mt-1.5"><BadgeIcons badges={r.badges} topicNames={topicNames} max={4} /></span>
            <div className={`mt-3 flex w-full flex-col items-center justify-start rounded-t-3xl pt-3 ${p.block}`}>
              <span className="font-display text-4xl font-extrabold">{r.rank}</span>
              <span className="text-xs font-semibold opacity-80">{r.badgeCount} Abzeichen · {r.points} P.</span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

/**
 * Awards Board „Die fleißigsten Vögel“.
 * variant "podium": nur das Treppchen (Startseite). variant "full": Treppchen plus Platz 4–10 (Board-Seite).
 */
export function AwardsBoard({ top, me, topicNames, variant }: {
  top: LeaderRow[]; me: LeaderRow | null; topicNames: Map<number, string>; variant: "podium" | "full";
}) {
  const rest = top.slice(3);
  return (
    <section id="awards" className="mt-16 scroll-mt-24" aria-labelledby="awards-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="flex items-center gap-1.5 text-sm font-semibold tracking-wide text-cobalt uppercase"><Trophy className="size-4" aria-hidden />Awards Board</p>
          <h2 id="awards-title" className="mt-1 text-3xl font-bold">Die fleißigsten Vögel</h2>
          <p className="mt-1 text-muted">Wer am meisten Abzeichen gesammelt hat. Bei Gleichstand zählen die Punkte.</p>
        </div>
        {variant === "podium" && top.length > 0 && (
          <Link href="/board#awards" className="btn-soft">Ganze Rangliste <ArrowRight className="size-4" aria-hidden /></Link>
        )}
      </div>

      {top.length === 0 ? (
        <p className="card mt-6 text-center text-muted">Noch hat niemand ein Abzeichen. Die erste Antwort bringt schon „Erste Hilfe“!</p>
      ) : (
        <div className="mt-8 rounded-[2rem] bg-white px-4 pt-10 ring-1 ring-ink/8 sm:px-8">
          <Podium top={top} topicNames={topicNames} />
        </div>
      )}

      {variant === "full" && rest.length > 0 && (
        <ol className="mt-4 space-y-2">
          {rest.map((r) => (
            <li key={r.rank}>
              <Link href={profileHref(r.nickname)}
                className={`lift flex items-center gap-4 rounded-2xl px-4 py-2.5 ring-1 ${r.isMe ? "bg-sky/60 ring-cobalt" : "bg-white ring-ink/8"}`}>
                <span className="w-8 text-center font-display text-2xl font-extrabold text-cobalt">{r.rank}</span>
                <Avatar config={r.avatar} size={44} animate={false} />
                <span className="min-w-0 flex-1 truncate font-semibold">{r.nickname}{r.isMe ? " (du)" : ""}</span>
                <span className="hidden sm:block"><BadgeIcons badges={r.badges} topicNames={topicNames} /></span>
                <span className="w-28 text-right text-sm text-muted">{r.badgeCount} Abz. · {r.points} P.</span>
              </Link>
            </li>
          ))}
        </ol>
      )}
      {me && (
        <p className="mt-4 flex items-center gap-3 rounded-2xl bg-sky/60 px-4 py-2.5 text-sm">
          <Avatar config={me.avatar} size={32} animate={false} />
          <span>Du: <b>Platz {me.rank}</b> mit {me.badgeCount} Abzeichen. Jede Antwort bringt dich weiter nach oben!</span>
        </p>
      )}
    </section>
  );
}

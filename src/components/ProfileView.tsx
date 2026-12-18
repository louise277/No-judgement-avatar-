import { HandHeart, MessageSquare, Star } from "lucide-react";
import { Avatar } from "./Avatar";
import { describeBadge, levelFor } from "@/lib/gamification";
import { Icon, TopicIcon } from "@/lib/icons";
import type { AvatarConfig } from "@/lib/avatar";

type Profile = {
  nickname: string; avatar: AvatarConfig | null; points: number; answersGiven: number; helpful: number;
  badges: { badge: string; awardedAt: Date }[]; helperTopics: { name: string; icon: string }[];
};

export function ProfileView({ p, topicNames }: { p: Profile; topicNames: Map<number, string> }) {
  const level = levelFor(p.points);
  const stats = [
    { I: MessageSquare, n: p.answersGiven, l: "Chats als Helfer:in", bg: "bg-white" },
    { I: HandHeart, n: p.helpful, l: "Mal am meisten geholfen", bg: "bg-pink" },
    { I: Star, n: p.points, l: "Punkte", bg: "bg-butter" },
  ];
  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <div className="flex flex-col items-center self-start rounded-[2rem] bg-cobalt p-8 text-center text-white">
        <Avatar config={p.avatar} emotion={p.helpful > 0 ? "motiviert" : undefined} intensity={1} size={170} />
        <h1 className="mt-5 text-3xl font-bold">{p.nickname}</h1>
        <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm font-medium">
          <Icon name={level.icon} className="size-4" />Level {level.number} · {level.name}
        </p>
        <div className="mt-6 w-full">
          <div className="h-2.5 overflow-hidden rounded-full bg-white/20">
            <div className="h-full rounded-full bg-pink transition-all" style={{ width: `${Math.round(level.progress * 100)}%` }} />
          </div>
          <p className="mt-2 text-xs text-white/75">
            {p.points} Punkte{level.next ? ` · noch ${level.next.min - p.points} bis ${level.next.name}` : " · höchstes Level!"}
          </p>
        </div>
      </div>
      <div className="space-y-5">
        <div className="grid grid-cols-3 gap-4">
          {stats.map(({ I, n, l, bg }) => (
            <div key={l} className={`rounded-3xl p-5 ring-1 ring-ink/8 ${bg}`}>
              <I className="size-5 text-cobalt" aria-hidden />
              <div className="mt-3 font-display text-4xl font-extrabold">{n}</div>
              <div className="text-sm text-muted">{l}</div>
            </div>
          ))}
        </div>
        <div className="card">
          <h2 className="text-xl font-bold">Abzeichen</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            {p.badges.map((b) => {
              const d = describeBadge(b.badge, topicNames);
              return (
                <div key={b.badge} title={d.description} className="pop-in flex items-center gap-3 rounded-2xl bg-sand px-4 py-2.5">
                  <span className="grid size-9 place-items-center rounded-xl bg-cobalt text-white"><Icon name={d.icon} className="size-4" /></span>
                  <span><b className="block text-sm font-semibold">{d.name}</b><span className="text-xs text-muted">{d.description}</span></span>
                </div>
              );
            })}
            {p.badges.length === 0 && <p className="text-muted">Noch keine – die erste Antwort bringt das Abzeichen „Erste Hilfe“.</p>}
          </div>
        </div>
        <div className="card">
          <h2 className="text-xl font-bold">Hilft gern bei</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {p.helperTopics.map((t) => <span key={t.name} className="chip bg-sky text-cobalt"><TopicIcon name={t.icon} className="size-3.5" />{t.name}</span>)}
            {p.helperTopics.length === 0 && <p className="text-muted">Noch keine Themen eingetragen.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

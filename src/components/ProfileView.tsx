import { Avatar } from "./Avatar";
import { describeBadge, levelFor } from "@/lib/gamification";
import type { AvatarConfig } from "@/lib/avatar";

type Profile = {
  nickname: string; avatar: AvatarConfig | null; points: number; answersGiven: number; helpful: number;
  badges: { badge: string; awardedAt: Date }[]; helperTopics: { name: string; emoji: string }[];
};

export function ProfileView({ p, topicNames }: { p: Profile; topicNames: Map<number, string> }) {
  const level = levelFor(p.points);
  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
      <div className="card flex flex-col items-center self-start text-center">
        <Avatar config={p.avatar} emotion={p.helpful > 0 ? "motiviert" : undefined} intensity={1} size={170} />
        <h1 className="mt-3 text-2xl font-black">{p.nickname}</h1>
        <p className="mt-1 text-lg font-bold">{level.emoji} Level {level.number}: {level.name}</p>
        <div className="mt-4 w-full">
          <div className="h-3 overflow-hidden rounded-full bg-black/10">
            <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${Math.round(level.progress * 100)}%` }} />
          </div>
          <p className="mt-1 text-xs font-bold text-muted">
            {p.points} Punkte{level.next ? ` · noch ${level.next.min - p.points} bis ${level.next.emoji} ${level.next.name}` : " · höchstes Level!"}
          </p>
        </div>
      </div>
      <div className="space-y-5">
        <div className="grid grid-cols-3 gap-4">
          {[["💬", p.answersGiven, "Antworten im Board"], ["💛", p.helpful, "Mal geholfen"], ["⭐", p.points, "Punkte"]].map(([e, n, l]) => (
            <div key={String(l)} className="card text-center"><div className="text-3xl">{e}</div><div className="text-3xl font-black">{n}</div><div className="text-sm text-muted">{l}</div></div>
          ))}
        </div>
        <div className="card">
          <h2 className="font-black">Abzeichen</h2>
          <div className="mt-3 flex flex-wrap gap-3">
            {p.badges.map((b) => {
              const d = describeBadge(b.badge, topicNames);
              return (
                <div key={b.badge} title={d.description} className="pop-in flex items-center gap-2 rounded-2xl bg-sun/40 px-4 py-2">
                  <span className="text-2xl">{d.emoji}</span>
                  <span><b className="block text-sm">{d.name}</b><span className="text-xs text-muted">{d.description}</span></span>
                </div>
              );
            })}
            {p.badges.length === 0 && <p className="text-muted">Noch keine – die erste Antwort bringt das Abzeichen „Erste Hilfe“ 🩹</p>}
          </div>
        </div>
        <div className="card">
          <h2 className="font-black">Hilft gern bei</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {p.helperTopics.map((t) => <span key={t.name} className="chip bg-mint/20">{t.emoji} {t.name}</span>)}
            {p.helperTopics.length === 0 && <p className="text-muted">Noch keine Themen eingetragen.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

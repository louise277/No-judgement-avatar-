import Link from "next/link";
import { Avatar } from "./Avatar";
import { EMOTIONS, INTENSITIES, isEmotion } from "@/lib/emotions";
import type { AvatarConfig } from "@/lib/avatar";

export type QuestionCardData = {
  id: number; title: string; emotion: string; intensity: number; visibility: "public" | "private"; solved: boolean;
  createdAt: Date; topicName: string; topicEmoji: string; nickname: string; avatar: AvatarConfig | null; answerCount: number;
};

export function timeAgo(date: Date) {
  const min = Math.round((Date.now() - new Date(date).getTime()) / 60000);
  if (min < 1) return "gerade eben";
  if (min < 60) return `vor ${min} Min.`;
  const h = Math.round(min / 60);
  if (h < 24) return `vor ${h} Std.`;
  const d = Math.round(h / 24);
  return d === 1 ? "gestern" : `vor ${d} Tagen`;
}

export function EmotionChip({ emotion, intensity }: { emotion: string; intensity: number }) {
  if (!isEmotion(emotion)) return null;
  const e = EMOTIONS[emotion];
  return (
    <span className="chip" style={{ background: `${e.color}26`, color: "#2b2140" }}>
      {e.emoji} {INTENSITIES[intensity as 1 | 2 | 3]} {e.label}
    </span>
  );
}

export function QuestionCard({ q }: { q: QuestionCardData }) {
  return (
    <Link href={`/fragen/${q.id}`} className="card flex items-start gap-4 transition hover:-translate-y-0.5 hover:ring-brand/30">
      <div className="flex w-20 shrink-0 flex-col items-center text-center">
        <Avatar config={q.avatar} emotion={q.emotion} intensity={q.intensity} size={64} />
        <span className="mt-1 line-clamp-2 text-xs font-bold text-muted">{q.nickname}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="chip bg-black/5">{q.topicEmoji} {q.topicName}</span>
          <EmotionChip emotion={q.emotion} intensity={q.intensity} />
          {q.visibility === "private" && <span className="chip bg-brand/10">🔒 privat</span>}
          {q.solved && <span className="chip bg-mint/25">✅ gelöst</span>}
        </div>
        <h3 className="mt-2 text-lg leading-snug font-black">{q.title}</h3>
        <p className="mt-1 text-sm text-muted">{timeAgo(q.createdAt)} · {q.answerCount === 1 ? "1 Antwort" : `${q.answerCount} Antworten`}</p>
      </div>
    </Link>
  );
}

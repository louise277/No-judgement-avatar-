import Link from "next/link";
import { CircleCheck, Lock, MessageSquare } from "lucide-react";
import { Avatar } from "./Avatar";
import { EMOTIONS, INTENSITIES, isEmotion } from "@/lib/emotions";
import { Icon, TopicIcon } from "@/lib/icons";
import type { AvatarConfig } from "@/lib/avatar";

export type QuestionCardData = {
  id: number; title: string; emotion: string; intensity: number; visibility: "public" | "private"; solved: boolean;
  createdAt: Date; topicName: string; topicIcon: string; nickname: string; avatar: AvatarConfig | null; chatCount: number;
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

export function TopicChip({ name, icon }: { name: string; icon: string }) {
  return <span className="chip bg-sand text-ink"><TopicIcon name={icon} className="size-3.5" />{name}</span>;
}

export function EmotionChip({ emotion, intensity }: { emotion: string; intensity: number }) {
  if (!isEmotion(emotion)) return null;
  const e = EMOTIONS[emotion];
  return (
    <span className="chip text-ink" style={{ background: `${e.color}1f` }}>
      <span style={{ color: e.color }}><Icon name={emotion} className="size-3.5" /></span>
      {INTENSITIES[intensity as 1 | 2 | 3]} {e.label}
    </span>
  );
}

export function QuestionCard({ q }: { q: QuestionCardData }) {
  return (
    <Link href={`/fragen/${q.id}`} className="lift flex items-start gap-5 rounded-3xl bg-white p-5 ring-1 ring-ink/8">
      <div className="flex w-20 shrink-0 flex-col items-center text-center">
        <Avatar config={q.avatar} emotion={q.emotion} intensity={q.intensity} size={64} />
        <span className="mt-1.5 line-clamp-2 text-xs font-medium text-muted">{q.nickname}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <TopicChip name={q.topicName} icon={q.topicIcon} />
          <EmotionChip emotion={q.emotion} intensity={q.intensity} />
          {q.visibility === "private" && <span className="chip bg-sky text-cobalt"><Lock className="size-3.5" aria-hidden />privat</span>}
          {q.solved && <span className="chip bg-mint text-ink"><CircleCheck className="size-3.5" aria-hidden />gelöst</span>}
        </div>
        <h3 className="mt-2.5 text-xl leading-snug font-bold">{q.title}</h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted">
          {timeAgo(q.createdAt)} · <MessageSquare className="size-3.5" aria-hidden /> {q.chatCount === 0 ? "noch kein Chat" : q.chatCount === 1 ? "1 Chat" : `${q.chatCount} Chats`}
        </p>
      </div>
    </Link>
  );
}

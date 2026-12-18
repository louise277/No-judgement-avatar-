import Link from "next/link";
import { CircleCheck, Lock, MessageSquare, PenLine } from "lucide-react";
import { getDb } from "@/db";
import { requireUser } from "@/lib/auth";
import { listMyQuestionsWithChats } from "@/lib/services/chats";
import { Avatar } from "@/components/Avatar";
import { CloseQuestionForm } from "@/components/CloseQuestionForm";
import { EmotionChip, TopicChip, timeAgo } from "@/components/QuestionCard";

export default async function MyQuestionsPage() {
  const user = await requireUser();
  const questions = await listMyQuestionsWithChats(await getDb(), user.id);
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-5xl font-extrabold">Meine Fragen</h1>
          <p className="mt-2 text-muted">Nur du siehst diese Übersicht. Hier siehst du, wer dir gerade hilft, und schließt Fragen ab.</p>
        </div>
        <Link href="/fragen/neu" className="btn-primary"><PenLine className="size-4" aria-hidden />Neue Frage</Link>
      </div>

      <div className="mt-8 space-y-4">
        {questions.map((q) => {
          const active = q.chats.filter((c) => c.status === "open");
          return (
            <article key={q.id} className="card">
              <div className="flex flex-wrap items-center gap-2">
                <TopicChip name={q.topicName} icon={q.topicIcon} />
                <EmotionChip emotion={q.emotion} intensity={q.intensity} />
                {q.visibility === "private" && <span className="chip bg-sky text-cobalt"><Lock className="size-3.5" aria-hidden />privat</span>}
                {q.solved
                  ? <span className="chip bg-mint"><CircleCheck className="size-3.5" aria-hidden />beantwortet</span>
                  : <span className="chip bg-butter">offen</span>}
                <span className="ml-auto text-sm text-muted">{timeAgo(q.createdAt)}</span>
              </div>
              <Link href={`/fragen/${q.id}`} className="mt-3 block text-xl font-bold hover:text-cobalt">{q.title}</Link>

              <div className="mt-4 space-y-2">
                {q.chats.map((c) => (
                  <Link key={c.id} href={`/chats/${c.id}`} className="flex items-center gap-3 rounded-2xl bg-sand px-3 py-2 transition hover:bg-sky/60">
                    <Avatar config={c.avatar} size={36} animate={false} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 text-sm font-semibold">
                        {c.nickname}
                        {c.isSolution && <span className="chip bg-mint py-0.5 text-xs">hat am meisten geholfen</span>}
                      </span>
                      <span className="block truncate text-sm text-muted">{c.lastMessage}</span>
                    </span>
                    {c.unread && <span className="size-2.5 rounded-full bg-cherry" aria-label="neue Nachricht" />}
                    <MessageSquare className="size-4 text-cobalt" aria-hidden />
                  </Link>
                ))}
                {q.chats.length === 0 && !q.solved && <p className="text-sm text-muted">Noch hat niemand geantwortet. Sobald jemand hilft, entsteht hier ein Chat.</p>}
              </div>

              {!q.solved && (
                <div className="mt-4">
                  <CloseQuestionForm questionId={q.id} chats={active.map((c) => ({ id: c.id, nickname: c.nickname, avatar: c.avatar }))} compact />
                </div>
              )}
            </article>
          );
        })}
        {questions.length === 0 && (
          <div className="card text-center">
            <p className="text-muted">Du hast noch nichts gefragt. Jede große Expertin hat mal mit einer Frage angefangen.</p>
            <Link href="/fragen/neu" className="btn-primary mt-4">Erste Frage stellen</Link>
          </div>
        )}
      </div>
    </div>
  );
}

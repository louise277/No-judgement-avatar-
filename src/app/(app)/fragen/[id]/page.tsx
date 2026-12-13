import Link from "next/link";
import { ArrowLeft, CircleCheck, Heart, Lock, PartyPopper } from "lucide-react";
import { Icon } from "@/lib/icons";
import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { requireUser } from "@/lib/auth";
import { getThread } from "@/lib/services/questions";
import { Avatar } from "@/components/Avatar";
import { EmotionChip, TopicChip, timeAgo } from "@/components/QuestionCard";
import { AnswerForm, ReportButton } from "@/components/ThreadForms";
import { helpfulAction, solvedAction } from "@/app/actions";
import { levelFor } from "@/lib/gamification";

export default async function QuestionPage({ params, searchParams }: PageProps<"/fragen/[id]">) {
  const user = await requireUser();
  const id = Number((await params).id);
  const justCreated = (await searchParams).neu === "1";
  const thread = Number.isInteger(id) ? await getThread(await getDb(), id, user.id) : null;
  if (!thread) notFound();
  const { question: q, messages, recipients } = thread;
  const isPrivate = q.visibility === "private";

  return (
    <div className="max-w-3xl">
      <Link href={q.isMine ? "/meine-fragen" : isPrivate ? "/anfragen" : "/board"} className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-cobalt"><ArrowLeft className="size-4" aria-hidden />zurück</Link>

      {justCreated && (
        <div className="pop-in mt-4 flex items-center gap-3 rounded-2xl bg-mint px-5 py-4 font-medium">
          <PartyPopper className="size-5 shrink-0 text-cobalt" aria-hidden />Mutig! Deine Frage ist {isPrivate ? "bei den ausgewählten Helfer:innen" : "im Board"}. Schau später wieder vorbei – Antworten erscheinen hier.
        </div>
      )}

      <article className="card mt-4">
        <div className="flex items-start gap-5">
          <div className="flex w-28 shrink-0 flex-col items-center text-center">
            <Avatar config={q.author.avatar} emotion={q.emotion} intensity={q.intensity} size={100} />
            <span className="mt-1.5 text-sm font-semibold">{q.author.nickname}{q.isMine ? " (du)" : ""}</span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap gap-2 text-sm">
              <TopicChip name={q.topic.name} icon={q.topic.icon} />
              <EmotionChip emotion={q.emotion} intensity={q.intensity} />
              {isPrivate && <span className="chip bg-sky text-cobalt"><Lock className="size-3.5" aria-hidden />privat</span>}
              {q.solved && <span className="chip bg-mint"><CircleCheck className="size-3.5" aria-hidden />gelöst</span>}
            </div>
            <h1 className="mt-3 text-3xl leading-tight font-bold">{q.title}</h1>
            {q.body && <p className="mt-3 whitespace-pre-wrap">{q.body}</p>}
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted">
              <span>{timeAgo(q.createdAt)}</span>
              {isPrivate && <span>Sichtbar für: {recipients.map((r) => r.nickname).join(", ")}</span>}
              {q.isMine && (
                <form action={solvedAction}>
                  <input type="hidden" name="questionId" value={q.id} />
                  <input type="hidden" name="solved" value={q.solved ? "0" : "1"} />
                  <button className="font-semibold text-cobalt hover:underline">{q.solved ? "Wieder als offen markieren" : "Als gelöst markieren"}</button>
                </form>
              )}
              {!q.isMine && <ReportButton questionId={q.id} />}
            </div>
          </div>
        </div>
      </article>

      <h2 className="mt-10 mb-4 text-2xl font-bold">{messages.length ? `${messages.length} ${messages.length === 1 ? "Nachricht" : "Nachrichten"}` : "Noch keine Antworten"}</h2>
      <div className="space-y-3">
        {messages.map((m) => (
          <div key={m.id} className={`card flex gap-4 ${m.helpful ? "ring-2 ring-cobalt" : ""} ${m.byAsker ? "ml-12 bg-sky/40" : ""}`}>
            <div className="flex w-20 shrink-0 flex-col items-center text-center">
              <Avatar config={m.avatar} emotion={m.byAsker ? q.emotion : undefined} intensity={q.intensity} size={52} animate={false} />
              {m.byAsker ? (
                <span className="mt-1 text-xs font-semibold">{m.nickname}</span>
              ) : (
                <Link href={`/profil/${encodeURIComponent(m.nickname)}`} className="mt-1 text-xs font-semibold hover:text-cobalt">{m.nickname}</Link>
              )}
              {!m.byAsker && <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-muted"><Icon name={levelFor(m.points).icon} className="size-3" />{levelFor(m.points).name}</span>}
            </div>
            <div className="min-w-0 flex-1">
              {m.helpful && <p className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-cobalt"><Heart className="size-4 fill-current" aria-hidden />Hat geholfen</p>}
              {m.byAsker && <p className="mb-1 text-xs font-semibold text-cobalt">Fragende Person</p>}
              <p className="whitespace-pre-wrap">{m.body}</p>
              <div className="mt-3 flex flex-wrap items-center gap-4">
                <span className="text-xs text-muted">{timeAgo(m.createdAt)}</span>
                {q.isMine && !m.byAsker && !m.helpful && (
                  <form action={helpfulAction}>
                    <input type="hidden" name="answerId" value={m.id} />
                    <input type="hidden" name="questionId" value={q.id} />
                    <button className="btn-coral px-4 py-1.5 text-sm"><Heart className="size-4" aria-hidden />Hat mir geholfen (+10 P. für {m.nickname})</button>
                  </form>
                )}
                {!m.isMine && <ReportButton answerId={m.id} />}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <AnswerForm questionId={q.id} isAsker={q.isMine} isPrivate={isPrivate} />
      </div>
    </div>
  );
}

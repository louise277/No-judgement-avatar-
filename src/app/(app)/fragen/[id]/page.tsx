import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { requireUser } from "@/lib/auth";
import { getThread } from "@/lib/services/questions";
import { Avatar } from "@/components/Avatar";
import { EmotionChip, timeAgo } from "@/components/QuestionCard";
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
      <Link href={q.isMine ? "/meine-fragen" : isPrivate ? "/anfragen" : "/board"} className="text-sm font-bold text-muted hover:text-brand">← zurück</Link>

      {justCreated && (
        <div className="pop-in mt-4 rounded-2xl bg-mint/25 px-5 py-4 font-bold">
          🎉 Mutig! Deine Frage ist {isPrivate ? "bei den ausgewählten Helfer:innen" : "im Board"}. Schau später wieder vorbei – Antworten erscheinen hier.
        </div>
      )}

      <article className="card mt-4">
        <div className="flex items-start gap-5">
          <div className="flex w-28 shrink-0 flex-col items-center text-center">
            <Avatar config={q.author.avatar} emotion={q.emotion} intensity={q.intensity} size={100} />
            <span className="mt-1 text-sm font-black">{q.author.nickname}{q.isMine ? " (du)" : ""}</span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap gap-2 text-sm">
              <span className="chip bg-black/5">{q.topic.emoji} {q.topic.name}</span>
              <EmotionChip emotion={q.emotion} intensity={q.intensity} />
              {isPrivate && <span className="chip bg-brand/10">🔒 privat</span>}
              {q.solved && <span className="chip bg-mint/25">✅ gelöst</span>}
            </div>
            <h1 className="mt-3 text-2xl leading-snug font-black">{q.title}</h1>
            {q.body && <p className="mt-3 whitespace-pre-wrap">{q.body}</p>}
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted">
              <span>{timeAgo(q.createdAt)}</span>
              {isPrivate && <span>Sichtbar für: {recipients.map((r) => r.nickname).join(", ")}</span>}
              {q.isMine && (
                <form action={solvedAction}>
                  <input type="hidden" name="questionId" value={q.id} />
                  <input type="hidden" name="solved" value={q.solved ? "0" : "1"} />
                  <button className="font-bold text-brand hover:underline">{q.solved ? "Wieder als offen markieren" : "Als gelöst markieren"}</button>
                </form>
              )}
              {!q.isMine && <ReportButton questionId={q.id} />}
            </div>
          </div>
        </div>
      </article>

      <h2 className="mt-8 mb-3 text-xl font-black">{messages.length ? `${messages.length} ${messages.length === 1 ? "Nachricht" : "Nachrichten"}` : "Noch keine Antworten"}</h2>
      <div className="space-y-3">
        {messages.map((m) => (
          <div key={m.id} className={`card flex gap-4 ${m.helpful ? "ring-2 ring-mint" : ""} ${m.byAsker ? "ml-12 bg-brand/5" : ""}`}>
            <div className="flex w-20 shrink-0 flex-col items-center text-center">
              <Avatar config={m.avatar} emotion={m.byAsker ? q.emotion : undefined} intensity={q.intensity} size={52} animate={false} />
              {m.byAsker ? (
                <span className="mt-1 text-xs font-bold">{m.nickname}</span>
              ) : (
                <Link href={`/profil/${encodeURIComponent(m.nickname)}`} className="mt-1 text-xs font-bold hover:text-brand">{m.nickname}</Link>
              )}
              {!m.byAsker && <span className="text-[11px] text-muted">{levelFor(m.points).emoji} {levelFor(m.points).name}</span>}
            </div>
            <div className="min-w-0 flex-1">
              {m.helpful && <p className="mb-1 text-sm font-black text-[#138a69]">💛 Hat geholfen</p>}
              {m.byAsker && <p className="mb-1 text-xs font-bold text-brand">Fragende Person</p>}
              <p className="whitespace-pre-wrap">{m.body}</p>
              <div className="mt-3 flex flex-wrap items-center gap-4">
                <span className="text-xs text-muted">{timeAgo(m.createdAt)}</span>
                {q.isMine && !m.byAsker && !m.helpful && (
                  <form action={helpfulAction}>
                    <input type="hidden" name="answerId" value={m.id} />
                    <input type="hidden" name="questionId" value={q.id} />
                    <button className="btn-coral px-3 py-1 text-sm">💛 Hat mir geholfen (+10 P. für {m.nickname})</button>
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

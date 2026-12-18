import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CircleCheck, Lock, MessageSquare, Users } from "lucide-react";
import { getDb } from "@/db";
import { requireUser } from "@/lib/auth";
import { getQuestion } from "@/lib/services/questions";
import { chatInfoForQuestion, getChat, listMyQuestionsWithChats } from "@/lib/services/chats";
import { Avatar } from "@/components/Avatar";
import { Celebrate } from "@/components/Celebrate";
import { ChatMessages } from "@/components/ChatMessages";
import { CloseQuestionForm } from "@/components/CloseQuestionForm";
import { EmotionChip, TopicChip, timeAgo } from "@/components/QuestionCard";
import { ReportButton, StartChatForm } from "@/components/ThreadForms";

export default async function QuestionPage({ params, searchParams }: PageProps<"/fragen/[id]">) {
  const user = await requireUser();
  const id = Number((await params).id);
  const sp = await searchParams;
  const db = await getDb();
  const q = Number.isInteger(id) ? await getQuestion(db, id, user.id) : null;
  if (!q) notFound();
  const info = await chatInfoForQuestion(db, q.id, user.id);
  const solution = q.solved && info.solutionChatId ? await getChat(db, info.solutionChatId, user.id, { markSeen: false }) : null;
  const myChats = q.isMine ? (await listMyQuestionsWithChats(db, user.id)).find((x) => x.id === q.id)?.chats ?? [] : [];
  const isPrivate = q.visibility === "private";
  const feier = sp.feier === "frage" || sp.feier === "geloest" ? sp.feier : null;

  return (
    <div className="max-w-3xl">
      <Celebrate kind={feier} avatar={user.avatar} points={Number(sp.punkte) || 0} />
      <Link href={q.isMine ? "/meine-fragen" : "/board"} className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-cobalt">
        <ArrowLeft className="size-4" aria-hidden />zurück
      </Link>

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
              {q.solved && <span className="chip bg-mint"><CircleCheck className="size-3.5" aria-hidden />beantwortet</span>}
            </div>
            <h1 className="mt-3 text-3xl leading-tight font-bold">{q.title}</h1>
            {q.body && <p className="mt-3 whitespace-pre-wrap">{q.body}</p>}
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted">
              <span>{timeAgo(q.createdAt)}</span>
              {isPrivate && <span>Sichtbar für: {q.recipients.map((r) => r.nickname).join(", ")}</span>}
              {!q.solved && <span className="inline-flex items-center gap-1.5"><Users className="size-4" aria-hidden />{info.activeCount === 0 ? "Noch hilft niemand" : info.activeCount === 1 ? "1 Person hilft" : `${info.activeCount} Personen helfen`}</span>}
              {!q.isMine && <ReportButton questionId={q.id} />}
            </div>
          </div>
        </div>
      </article>

      {q.isMine && (
        <section className="mt-8">
          <h2 className="mb-3 text-2xl font-bold">Deine Chats zu dieser Frage</h2>
          <div className="space-y-2">
            {myChats.map((c) => (
              <Link key={c.id} href={`/chats/${c.id}`} className="lift flex items-center gap-3 rounded-2xl bg-white px-4 py-3 ring-1 ring-ink/8">
                <Avatar config={c.avatar} size={40} animate={false} />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{c.nickname}{c.isSolution && <span className="chip ml-2 bg-mint py-0.5 text-xs">hat am meisten geholfen</span>}</span>
                  <span className="block truncate text-sm text-muted">{c.lastMessage}</span>
                </span>
                {c.unread && <span className="size-2.5 rounded-full bg-cherry" aria-label="neue Nachricht" />}
                <ArrowRight className="size-4 text-cobalt" aria-hidden />
              </Link>
            ))}
            {myChats.length === 0 && <p className="card text-muted">Noch hat niemand geantwortet. Sobald jemand hilft, entsteht hier ein Chat – du siehst ihn auch unter „Chats“.</p>}
          </div>
          {!q.solved && (
            <div className="mt-4">
              <CloseQuestionForm questionId={q.id} chats={myChats.filter((c) => c.status === "open").map((c) => ({ id: c.id, nickname: c.nickname, avatar: c.avatar }))} />
            </div>
          )}
        </section>
      )}

      {!q.isMine && !q.solved && (
        <section className="mt-8">
          {info.myChat?.status === "open" ? (
            <Link href={`/chats/${info.myChat.id}`} className="btn-primary"><MessageSquare className="size-4" aria-hidden />Zu deinem Chat</Link>
          ) : (
            <StartChatForm questionId={q.id} isPrivate={isPrivate} rejoin={info.myChat?.status === "released"} />
          )}
        </section>
      )}

      {solution && !q.isMine && (
        <section className="mt-8">
          <h2 className="mb-1 flex items-center gap-2 text-2xl font-bold"><CircleCheck className="size-6 text-cobalt" aria-hidden />Die Lösung</h2>
          <p className="mb-4 text-sm text-muted">Dieser Chat hat am meisten geholfen. Andere Chats zu dieser Frage bleiben privat.</p>
          <div className="rounded-3xl bg-sand-dark/50 p-5">
            <ChatMessages messages={solution.messages} asker={solution.asker} helper={solution.helper} emotion={q.emotion} intensity={q.intensity} />
          </div>
        </section>
      )}
      {q.solved && !solution && !q.isMine && <p className="card mt-8 text-muted">Diese Frage ist beantwortet. Der Verlauf ist privat geblieben.</p>}
    </div>
  );
}

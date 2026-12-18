import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CircleCheck, LogOut } from "lucide-react";
import { getDb } from "@/db";
import { requireUser } from "@/lib/auth";
import { getChat } from "@/lib/services/chats";
import { Avatar } from "@/components/Avatar";
import { Celebrate } from "@/components/Celebrate";
import { ChatMessages } from "@/components/ChatMessages";
import { CloseQuestionForm } from "@/components/CloseQuestionForm";
import { ChatComposer, ReleaseButton, ScrollToEnd } from "@/components/ThreadForms";
import { TopicChip } from "@/components/QuestionCard";

export default async function ChatPage({ params, searchParams }: PageProps<"/chats/[id]">) {
  const user = await requireUser();
  const id = Number((await params).id);
  const sp = await searchParams;
  const data = Number.isInteger(id) ? await getChat(await getDb(), id, user.id) : null;
  if (!data) notFound();
  const { chat, question: q, asker, helper, messages } = data;
  const partner = chat.role === "asker" ? helper : asker;

  // Feier: nach der ersten Antwort, nach dem Abschließen (fragende Person) oder einmalig für Helfende.
  const feier = chat.celebrate ? "geloest"
    : sp.feier === "antwort" || sp.feier === "geloest" ? sp.feier : null;
  const points = chat.celebrate ? chat.pointsAwarded : Number(sp.punkte) || 0;

  return (
    <>
      <Celebrate kind={feier} avatar={user.avatar} points={points} />
      <header className="flex flex-wrap items-center gap-3 border-b border-ink/10 bg-white px-5 py-3">
        <Link href="/chats" className="md:hidden" aria-label="Zurück zu allen Chats"><ArrowLeft className="size-5" /></Link>
        <Avatar config={partner.avatar} emotion={chat.role === "asker" ? undefined : q.emotion} intensity={q.intensity} size={44} animate={false} />
        <div className="min-w-0 flex-1">
          <Link href={`/fragen/${q.id}`} className="block truncate font-display text-lg font-bold hover:text-cobalt">{q.title}</Link>
          <p className="flex flex-wrap items-center gap-2 text-sm text-muted">
            {chat.role === "reader" ? `${asker.nickname} und ${helper.nickname}` : `mit ${partner.nickname}`}
            <TopicChip name={q.topic.name} icon={q.topic.icon} />
          </p>
        </div>
        {chat.status === "open" && chat.role === "helper" && <ReleaseButton chatId={chat.id} />}
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6">
        <div className="mx-auto mb-6 max-w-xl rounded-2xl bg-white/70 px-4 py-3 text-center text-sm text-muted">
          <span className="font-semibold text-ink">{asker.nickname}</span> fragt: „{q.title}“
          {q.body && <span className="mt-1 block">{q.body}</span>}
        </div>
        <ChatMessages messages={messages} asker={asker} helper={helper} emotion={q.emotion} intensity={q.intensity} typing={chat.typing} />
        <ScrollToEnd count={messages.length + (chat.typing ? 1 : 0)} />
      </div>

      {chat.status === "open" && chat.role !== "reader" ? (
        <>
          {chat.role === "asker" && (
            <div className="flex justify-end border-t border-ink/10 bg-white px-4 pt-3">
              <CloseQuestionForm questionId={q.id} chats={[{ id: chat.id, nickname: helper.nickname, avatar: helper.avatar }]}
                preselect={chat.id} back="chat" compact />
            </div>
          )}
          <ChatComposer chatId={chat.id} isAsker={chat.role === "asker"} />
        </>
      ) : (
        <p className="flex items-center justify-center gap-2 border-t border-ink/10 bg-white px-5 py-4 text-sm text-muted">
          {chat.status === "closed" && <><CircleCheck className="size-4 text-cobalt" aria-hidden />
            {chat.isSolution ? "Beantwortet – dieser Chat hat am meisten geholfen." : "Die Frage ist beantwortet. Danke fürs Mithelfen!"}
            {chat.role === "helper" && chat.pointsAwarded > 0 && ` (+${chat.pointsAwarded} Punkte)`}</>}
          {chat.status === "released" && <><LogOut className="size-4" aria-hidden />
            {chat.role === "helper" ? <>Du hast diese Frage freigegeben. <Link href={`/fragen/${q.id}`} className="font-semibold text-cobalt underline">Doch wieder helfen</Link></> : `${helper.nickname} kam nicht weiter und hat die Frage freigegeben.`}</>}
          {chat.status === "open" && chat.role === "reader" && "Nur lesen."}
        </p>
      )}
    </>
  );
}

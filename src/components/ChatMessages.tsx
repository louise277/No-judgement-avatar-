import { Avatar } from "./Avatar";
import { ReportButton } from "./ThreadForms";
import type { AvatarConfig } from "@/lib/avatar";

type Person = { nickname: string; avatar: AvatarConfig | null };
type Message = { id: number; body: string; createdAt: Date; byAsker: boolean; isMine: boolean };

const time = (d: Date) => new Date(d).toLocaleString("de-DE", { weekday: "short", hour: "2-digit", minute: "2-digit" });

/** Sprechblasen eines Chats. Eigene Nachrichten rechts in Cobalt, die der anderen Person links. */
export function ChatMessages({ messages, asker, helper, emotion, intensity, typing }: {
  messages: Message[]; asker: Person; helper: Person; emotion: string; intensity: number; typing?: boolean;
}) {
  return (
    <ol className="space-y-4">
      {messages.map((m) => {
        const who = m.byAsker ? asker : helper;
        return (
          <li key={m.id} className={`flex items-end gap-2.5 ${m.isMine ? "flex-row-reverse" : ""}`}>
            <Avatar config={who.avatar} emotion={m.byAsker ? emotion : undefined} intensity={intensity} size={38} animate={false} title={who.nickname} />
            <div className={`max-w-[75%] ${m.isMine ? "items-end text-right" : ""} flex flex-col`}>
              <div className={`rounded-3xl px-4 py-2.5 text-left whitespace-pre-wrap ${m.isMine ? "rounded-br-md bg-cobalt text-white" : "rounded-bl-md bg-white ring-1 ring-ink/8"}`}>
                {m.body}
              </div>
              <span className="mt-1 flex items-center gap-3 px-1 text-[11px] text-muted">
                {m.isMine ? "du" : who.nickname} · {time(m.createdAt)}
                {!m.isMine && <ReportButton answerId={m.id} />}
              </span>
            </div>
          </li>
        );
      })}
      {typing && (
        <li className="flex items-end gap-2.5" aria-live="polite">
          <Avatar config={asker.avatar} emotion={emotion} intensity={intensity} size={38} animate={false} />
          <div className="typing rounded-3xl rounded-bl-md bg-white px-4 py-3 ring-1 ring-ink/8" aria-label={`${asker.nickname} schreibt …`}>
            <span /><span /><span />
          </div>
        </li>
      )}
    </ol>
  );
}

import { getDb } from "@/db";
import { requireUser } from "@/lib/auth";
import { listChatsForUser } from "@/lib/services/chats";
import { ChatSidebar } from "@/components/ChatSidebar";
import { AutoRefresh } from "@/components/ThreadForms";

/** Messenger-Ansicht: links alle Chats, rechts der offene Chat. Aktualisiert sich alle 5 Sekunden. */
export default async function ChatsLayout({ children }: LayoutProps<"/chats">) {
  const user = await requireUser();
  const list = await listChatsForUser(await getDb(), user.id);
  return (
    <div className="grid h-[calc(100dvh-9rem)] min-h-[520px] overflow-hidden rounded-[2rem] bg-white ring-1 ring-ink/8 md:grid-cols-[320px_1fr]">
      <AutoRefresh />
      <aside className="hidden border-r border-ink/10 md:flex md:flex-col">
        <h1 className="px-5 pt-5 text-3xl font-extrabold">Chats</h1>
        <ChatSidebar {...list} />
      </aside>
      <section className="flex min-h-0 flex-col bg-sand/60">{children}</section>
    </div>
  );
}

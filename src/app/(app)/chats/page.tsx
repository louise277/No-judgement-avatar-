import Link from "next/link";
import { MessagesSquare } from "lucide-react";
import { getDb } from "@/db";
import { requireUser } from "@/lib/auth";
import { listChatsForUser } from "@/lib/services/chats";
import { ChatSidebar } from "@/components/ChatSidebar";

export default async function ChatsHome() {
  const user = await requireUser();
  const list = await listChatsForUser(await getDb(), user.id);
  const empty = !list.asking.length && !list.helping.length && !list.requests.length;
  return (
    <>
      {/* Auf schmalen Bildschirmen steht die Liste hier statt links. */}
      <div className="md:hidden"><h1 className="px-5 pt-5 text-3xl font-extrabold">Chats</h1><ChatSidebar {...list} /></div>
      <div className="hidden flex-1 flex-col items-center justify-center gap-3 p-10 text-center md:flex">
        <span className="grid size-16 place-items-center rounded-3xl bg-cobalt text-white"><MessagesSquare className="size-8" aria-hidden /></span>
        <h2 className="text-2xl font-bold">{empty ? "Noch keine Chats" : "Wähle links einen Chat"}</h2>
        <p className="max-w-sm text-muted">
          Ein Chat entsteht, sobald jemand auf eine Frage antwortet. {empty && <>Schau ins <Link href="/board" className="font-semibold text-cobalt underline">Fragen-Board</Link> – vielleicht kannst du gleich helfen.</>}
        </p>
      </div>
    </>
  );
}

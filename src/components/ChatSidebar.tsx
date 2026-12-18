"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CircleCheck, Inbox, LogOut } from "lucide-react";
import { Avatar } from "./Avatar";
import type { AvatarConfig } from "@/lib/avatar";

type Item = {
  id: number; title: string; status: "open" | "released" | "closed"; isSolution: boolean; emotion: string; intensity: number;
  nickname: string; avatar: AvatarConfig | null; lastMessage: string | null; unread: boolean;
};
type Request = { id: number; title: string; nickname: string; avatar: AvatarConfig | null; emotion: string; intensity: number };

function ChatRow({ c, asking }: { c: Item; asking: boolean }) {
  const active = usePathname() === `/chats/${c.id}`;
  return (
    <Link href={`/chats/${c.id}`} aria-current={active ? "page" : undefined}
      className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 transition ${active ? "bg-cobalt text-white" : "hover:bg-sand"}`}>
      <Avatar config={c.avatar} emotion={asking ? undefined : c.emotion} intensity={c.intensity} size={42} animate={false} />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 text-sm font-semibold">
          <span className="truncate">{c.title}</span>
          {c.status === "closed" && <CircleCheck className={`size-3.5 shrink-0 ${active ? "" : "text-cobalt"}`} aria-label="beantwortet" />}
          {c.status === "released" && <LogOut className="size-3.5 shrink-0 opacity-60" aria-label="freigegeben" />}
        </span>
        <span className={`block truncate text-xs ${active ? "text-white/75" : "text-muted"}`}>{c.nickname}: {c.lastMessage}</span>
      </span>
      {c.unread && !active && <span className="size-2.5 shrink-0 rounded-full bg-cherry" aria-label="neue Nachricht" />}
    </Link>
  );
}

function Group({ title, children, empty }: { title: string; children: React.ReactNode; empty: boolean }) {
  return (
    <div>
      <h2 className="px-3 pt-4 pb-1 text-xs font-semibold tracking-wide text-muted uppercase">{title}</h2>
      {empty ? <p className="px-3 py-1 text-sm text-muted">Noch nichts.</p> : <div className="space-y-0.5">{children}</div>}
    </div>
  );
}

export function ChatSidebar({ asking, helping, requests }: { asking: Item[]; helping: Item[]; requests: Request[] }) {
  return (
    <nav aria-label="Chats" className="overflow-y-auto p-2">
      {requests.length > 0 && (
        <Group title="Anfragen an dich" empty={false}>
          {requests.map((r) => (
            <Link key={r.id} href={`/fragen/${r.id}`} className="flex items-center gap-3 rounded-2xl bg-butter/40 px-3 py-2.5 hover:bg-butter/70">
              <Avatar config={r.avatar} emotion={r.emotion} intensity={r.intensity} size={42} animate={false} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{r.title}</span>
                <span className="flex items-center gap-1 text-xs text-muted"><Inbox className="size-3" aria-hidden />privat an dich · noch nicht geantwortet</span>
              </span>
              <span className="size-2.5 shrink-0 rounded-full bg-cherry" aria-hidden />
            </Link>
          ))}
        </Group>
      )}
      <Group title="Ich frage" empty={asking.length === 0}>{asking.map((c) => <ChatRow key={c.id} c={c} asking />)}</Group>
      <Group title="Ich helfe" empty={helping.length === 0}>{helping.map((c) => <ChatRow key={c.id} c={c} asking={false} />)}</Group>
    </nav>
  );
}

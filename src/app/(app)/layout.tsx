import Link from "next/link";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { countOpenRequestsForMe } from "@/lib/services/questions";
import { levelFor } from "@/lib/gamification";
import { Avatar } from "@/components/Avatar";
import { NavLink } from "@/components/NavLink";
import { logoutAction } from "@/app/actions";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const openRequests = user.avatar ? await countOpenRequestsForMe(await getDb(), user.id) : 0;
  const level = levelFor(user.points);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 gap-6 px-6 py-6">
      <aside className="sticky top-6 flex h-[calc(100vh-3rem)] w-60 shrink-0 flex-col">
        <Link href="/start" className="px-3 text-lg leading-tight font-black">No judgement-<br />Avatar</Link>
        {user.avatar && (
          <Link href="/profil" className="mt-6 flex items-center gap-3 rounded-2xl bg-white/80 p-3 ring-1 ring-black/5 hover:ring-brand/40">
            <Avatar config={user.avatar} size={44} />
            <span className="min-w-0">
              <span className="block truncate text-sm font-black">{user.nickname}</span>
              <span className="block text-xs text-muted">{level.emoji} {level.name} · {user.points} P.</span>
            </span>
          </Link>
        )}
        {user.avatar && (
          <nav className="mt-6 flex flex-col gap-1">
            <NavLink href="/start" icon="🏠">Start</NavLink>
            <NavLink href="/fragen/neu" icon="✍️">Frage stellen</NavLink>
            <NavLink href="/board" icon="📌">Fragen-Board</NavLink>
            <NavLink href="/meine-fragen" icon="🙋">Meine Fragen</NavLink>
            <NavLink href="/anfragen" icon="📨" badge={openRequests}>Anfragen an mich</NavLink>
            <NavLink href="/helfen" icon="🤝">Wobei ich helfe</NavLink>
            <NavLink href="/profil" icon="🏅">Mein Profil</NavLink>
            {(user.isHr || user.isOperator) && <NavLink href="/hr" icon="📊">HR-Dashboard</NavLink>}
            {user.isOperator && <NavLink href="/admin" icon="🛠️">Betrieb</NavLink>}
          </nav>
        )}
        <form action={logoutAction} className="mt-auto">
          <button className="w-full rounded-xl px-3 py-2 text-left text-sm font-bold text-muted hover:bg-white/70">↩ Abmelden</button>
        </form>
      </aside>
      <main className="min-w-0 flex-1 pb-16">{children}</main>
    </div>
  );
}

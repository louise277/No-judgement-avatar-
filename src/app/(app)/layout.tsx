import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { countUnread } from "@/lib/services/chats";
import { levelFor } from "@/lib/gamification";
import { Logo } from "@/components/Logo";
import { NavLink } from "@/components/NavLink";
import { UserMenu } from "@/components/UserMenu";
import { logoutAction } from "@/app/actions";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const unread = user.avatar ? await countUnread(await getDb(), user.id) : 0;

  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-10 border-b border-ink/10 bg-sand/85 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-6 px-6">
          <Logo href="/start" />
          {user.avatar && (
            <nav className="flex items-center gap-1" aria-label="Hauptmenü">
              <NavLink href="/start" match={["/board", "/fragen/neu"]}>Start</NavLink>
              <NavLink href="/meine-fragen">Meine Fragen</NavLink>
              <NavLink href="/chats" match={["/chats/"]} badge={unread}>Chats</NavLink>
            </nav>
          )}
          <div className="ml-auto">
            {user.avatar ? (
              <UserMenu nickname={user.nickname} avatar={user.avatar} levelName={levelFor(user.points).name} points={user.points}
                showHr={user.isHr || user.isOperator} showAdmin={user.isOperator} />
            ) : (
              <form action={logoutAction}><button className="btn-soft py-1.5 text-sm">Abmelden</button></form>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 pt-10 pb-20">{children}</main>
    </div>
  );
}

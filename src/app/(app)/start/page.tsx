import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { Avatar } from "@/components/Avatar";

export default async function StartPage() {
  const user = await requireUser();
  const roles = [
    { href: "/fragen/neu", emotion: "neugierig", title: "Ich habe eine Frage", text: "Frag als dein Avatar – ohne dass jemand weiß, wer du bist.", color: "bg-sky/20" },
    { href: "/board", emotion: "motiviert", title: "Ich helfe gern", text: "Beantworte Fragen, sammle Punkte und Abzeichen.", color: "bg-mint/20" },
    ...(user.isHr || user.isOperator
      ? [{ href: "/hr", emotion: undefined, title: "HR / Führung", text: "Sieh anonym, bei welchen Themen es hakt und wie es den Leuten geht.", color: "bg-sun/30" }]
      : []),
  ];
  return (
    <div>
      <h1 className="text-3xl font-black">Hallo, {user.nickname}! 👋</h1>
      <p className="mt-2 text-muted">Was möchtest du gerade tun? Du kannst jederzeit wechseln.</p>
      <div className={`mt-8 grid gap-5 ${roles.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
        {roles.map((r) => (
          <Link key={r.href} href={r.href} className={`card group flex flex-col items-center text-center transition hover:-translate-y-1 ${r.color}`}>
            <Avatar config={user.avatar} emotion={r.emotion} intensity={2} size={120} />
            <h2 className="mt-4 text-2xl font-black group-hover:text-brand">{r.title}</h2>
            <p className="mt-2 text-muted">{r.text}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

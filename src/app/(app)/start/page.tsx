import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { Avatar } from "@/components/Avatar";

export default async function StartPage() {
  const user = await requireUser();
  const roles = [
    { href: "/fragen/neu", emotion: "neugierig", title: "Ich habe eine Frage", text: "Frag als dein Vogel – ohne dass jemand weiß, wer du bist.", cls: "bg-cobalt text-white", sub: "text-white/75" },
    { href: "/board", emotion: "motiviert", title: "Ich helfe gern", text: "Beantworte Fragen im Board und sammle Punkte und Abzeichen.", cls: "bg-pink text-ink", sub: "text-ink/70" },
    ...(user.isHr || user.isOperator
      ? [{ href: "/hr", emotion: undefined, title: "HR / Führung", text: "Sieh anonym, bei welchen Themen es hakt und wie es den Leuten geht.", cls: "bg-butter text-ink", sub: "text-ink/70" }]
      : []),
  ];
  return (
    <div>
      <p className="text-sm font-semibold tracking-wide text-cobalt uppercase">Willkommen zurück</p>
      <h1 className="mt-2 text-5xl font-extrabold">Hallo, {user.nickname}!</h1>
      <p className="mt-3 text-lg text-muted">Was möchtest du gerade tun? Du kannst jederzeit wechseln.</p>
      <div className={`mt-10 grid gap-5 ${roles.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
        {roles.map((r, i) => (
          <Link key={r.href} href={r.href} className={`lift rise-in group relative flex min-h-80 flex-col overflow-hidden rounded-[2rem] p-7 ${r.cls}`} style={{ ["--delay" as string]: `${i * 0.08}s` }}>
            <ArrowUpRight className="absolute top-6 right-6 size-7 transition group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden />
            <Avatar config={user.avatar} emotion={r.emotion} intensity={2} size={110} />
            <div className="mt-auto pt-8">
              <h2 className="text-3xl leading-tight font-bold">{r.title}</h2>
              <p className={`mt-2 ${r.sub}`}>{r.text}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

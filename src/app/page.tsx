import Link from "next/link";
import { ArrowRight, MessageSquareHeart, Palette, ShieldCheck, Trophy } from "lucide-react";
import { Avatar } from "@/components/Avatar";
import { Logo } from "@/components/Logo";
import { getCurrentUser } from "@/lib/auth";
import type { AvatarConfig } from "@/lib/avatar";

const FLOCK: { c: AvatarConfig; e?: string; i: number }[] = [
  { c: { bird: "eule", plumage: "natur", bg: "#FEC6E9", head: "none", accessory: "glasses" }, e: "neugierig", i: 2 },
  { c: { bird: "pinguin", plumage: "natur", bg: "#FFD25C", head: "none", accessory: "none" }, e: "motiviert", i: 3 },
  { c: { bird: "flamingo", plumage: "natur", bg: "#D9DBFF", head: "none", accessory: "none" }, e: "unsicher", i: 2 },
  { c: { bird: "rotkehlchen", plumage: "natur", bg: "#BFEBD9", head: "none", accessory: "scarf" }, e: "gestresst", i: 2 },
  { c: { bird: "papagei", plumage: "natur", bg: "#E7E5D3", head: "none", accessory: "headphones" } , i: 2 },
  { c: { bird: "tukan", plumage: "natur", bg: "#FEC6E9", head: "none", accessory: "none" }, e: "ueberfordert", i: 3 },
];

export default async function Landing() {
  const user = await getCurrentUser();
  const cta = user ? "/start" : "/login";
  return (
    <div className="flex flex-1 flex-col bg-cobalt text-white">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <Logo light />
        <Link href={cta} className="btn bg-white text-cobalt hover:bg-pink">{user ? "Zur App" : "Anmelden"}</Link>
      </header>

      <section className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-6 py-12 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <p className="rise-in chip bg-white/15 text-white" style={{ ["--delay" as string]: "0s" }}>
            <ShieldCheck className="size-4" aria-hidden /> Anonym fragen. Sichtbar helfen.
          </p>
          <h1 className="rise-in mt-6 text-6xl leading-[0.95] font-extrabold md:text-7xl" style={{ ["--delay" as string]: ".1s" }}>
            Frag alles.<br /><span className="text-pink">Ohne bewertet<br />zu werden.</span>
          </h1>
          <p className="rise-in mt-6 max-w-lg text-lg text-white/80" style={{ ["--delay" as string]: ".25s" }}>
            Neues Tool, neue Methode, neue Abläufe – und keiner gibt gern zu, etwas nicht zu verstehen.
            Hier fragst du als dein eigener Vogel. Kolleg:innen helfen und werden dafür gesehen.
          </p>
          <div className="rise-in mt-9 flex flex-wrap gap-3" style={{ ["--delay" as string]: ".4s" }}>
            <Link href={cta} className="btn bg-white px-6 py-3 text-cobalt hover:bg-pink">{user ? "Weiter zur App" : "Los geht’s"} <ArrowRight className="size-4" aria-hidden /></Link>
            <a href="#so-gehts" className="btn px-6 py-3 text-white ring-1 ring-white/40 hover:bg-white/10">So funktioniert’s</a>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-5">
          {FLOCK.map((b, idx) => (
            <div key={idx} className={`rise-in ${idx % 3 === 1 ? "translate-y-10" : ""}`} style={{ ["--delay" as string]: `${0.2 + idx * 0.08}s` }}>
              <Avatar config={b.c} emotion={b.e} intensity={b.i} size={140} className="h-auto w-full" />
            </div>
          ))}
        </div>
      </section>

      <section id="so-gehts" className="mx-auto grid w-full max-w-6xl gap-5 px-6 pt-16 pb-20 md:grid-cols-3">
        {[
          { I: Palette, bg: "bg-pink text-ink", t: "Wähle deinen Vogel", d: "Niemand sieht deinen Namen. Du bist ein Vogel, den du selbst gestaltest." },
          { I: MessageSquareHeart, bg: "bg-white text-ink", t: "Frag mit Gefühl", d: "Zeig, wie es dir mit der Frage geht. Ein Schutzcheck warnt vor Hinweisen auf dich." },
          { I: Trophy, bg: "bg-butter text-ink", t: "Hilf und werde gesehen", d: "Wer antwortet, sammelt Punkte, Level und Abzeichen im eigenen Profil." },
        ].map(({ I, bg, t, d }) => (
          <div key={t} className={`lift rounded-3xl p-7 ${bg}`}>
            <span className="grid size-12 place-items-center rounded-2xl bg-cobalt text-white"><I className="size-6" aria-hidden /></span>
            <h2 className="mt-5 text-2xl font-bold">{t}</h2>
            <p className="mt-2 text-ink/70">{d}</p>
          </div>
        ))}
      </section>
      <footer className="pb-8 text-center text-sm text-white/60">HR sieht nur anonyme Themen-Trends – nie, wer was gefragt hat.</footer>
    </div>
  );
}

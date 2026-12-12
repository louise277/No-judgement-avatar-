import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { getCurrentUser } from "@/lib/auth";

export default async function Landing() {
  const user = await getCurrentUser();
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 py-10">
      <header className="flex items-center justify-between">
        <span className="text-lg font-black">No judgement-Avatar</span>
        <Link href={user ? "/start" : "/login"} className="btn-soft">{user ? "Zur App" : "Anmelden"}</Link>
      </header>

      <section className="mt-16 grid items-center gap-10 md:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="chip bg-sun/60">Für Teams in Veränderung</p>
          <h1 className="mt-4 text-5xl leading-tight font-black">Frag alles, <span className="text-brand">ohne bewertet zu werden.</span></h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            Neues Tool, neue Methode, neue Abläufe – und niemand mag zugeben, dass er etwas nicht versteht.
            Hier fragst du als dein eigener Avatar. Kolleg:innen helfen, und wer hilft, bekommt dafür Anerkennung.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={user ? "/start" : "/login"} className="btn-primary text-lg">{user ? "Weiter zur App" : "Los geht’s"}</Link>
            <a href="#so-gehts" className="btn-soft text-lg">So funktioniert’s</a>
          </div>
        </div>
        <div className="relative mx-auto grid grid-cols-3 gap-4">
          <Avatar config={{ shape: "cat", color: "#ffb347", eyes: "big", accessory: "glasses" }} emotion="neugierig" intensity={2} size={110} />
          <Avatar config={{ shape: "ghost", color: "#9b72cf", eyes: "dots", accessory: "none" }} emotion="unsicher" intensity={2} size={110} className="mt-10" />
          <Avatar config={{ shape: "bear", color: "#2ec4b6", eyes: "dots", accessory: "beanie" }} emotion="motiviert" intensity={3} size={110} />
          <Avatar config={{ shape: "blob", color: "#ff8fab", eyes: "dots", accessory: "bow" }} emotion="gestresst" intensity={2} size={110} className="-mt-4" />
          <Avatar config={{ shape: "round", color: "#4d96ff", eyes: "sleepy", accessory: "headphones" }} size={110} className="mt-6" />
          <Avatar config={{ shape: "blob", color: "#ffd93d", eyes: "big", accessory: "crown" }} emotion="ueberfordert" intensity={3} size={110} />
        </div>
      </section>

      <section id="so-gehts" className="mt-24 grid gap-5 md:grid-cols-3">
        {[
          { e: "🎨", t: "Bau deinen Avatar", d: "Niemand sieht deinen Namen. Du bist ein bunter Fantasie-Charakter." },
          { e: "💬", t: "Frag mit Gefühl", d: "Zeig, wie es dir mit der Frage geht – dein Avatar drückt es aus. Ein Schutzcheck warnt vor Hinweisen auf dich." },
          { e: "🏅", t: "Hilf und werde gesehen", d: "Wer antwortet, sammelt Punkte, Level und Abzeichen im eigenen Profil." },
        ].map((s) => (
          <div key={s.t} className="card">
            <div className="text-4xl">{s.e}</div>
            <h2 className="mt-3 text-xl font-black">{s.t}</h2>
            <p className="mt-2 text-muted">{s.d}</p>
          </div>
        ))}
      </section>
      <footer className="mt-20 text-center text-sm text-muted">HR sieht nur anonyme Themen-Trends – nie, wer was gefragt hat.</footer>
    </main>
  );
}

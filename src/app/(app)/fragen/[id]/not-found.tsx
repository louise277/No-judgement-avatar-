import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card max-w-xl">
      <h1 className="text-2xl font-black">Diese Frage gibt es nicht 🤷</h1>
      <p className="mt-2 text-muted">Vielleicht wurde sie entfernt, oder sie ist privat und nicht für dich bestimmt.</p>
      <Link href="/board" className="btn-soft mt-4">Zum Board</Link>
    </div>
  );
}

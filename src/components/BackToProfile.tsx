import Link from "next/link";
import { ArrowLeft } from "lucide-react";

/** Zurück-Pfeil oben links in den Unterseiten von „Mein Profil“. */
export function BackToProfile() {
  return (
    <Link href="/profil" className="mb-4 inline-flex items-center gap-1.5 rounded-full py-1 pr-3 text-sm font-semibold text-muted transition hover:text-cobalt">
      <ArrowLeft className="size-5" aria-hidden />Mein Profil
    </Link>
  );
}

"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

/** Menüpunkt im horizontalen Menü. `match` sind zusätzliche Pfade, bei denen er aktiv ist. */
export function NavLink({ href, badge, match = [], children }: { href: string; badge?: number; match?: string[]; children: React.ReactNode }) {
  const path = usePathname();
  const active = path === href || match.some((m) => path.startsWith(m));
  return (
    <Link href={href} aria-current={active ? "page" : undefined}
      className={`relative flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${active ? "bg-ink text-white" : "text-ink hover:bg-ink/5"}`}>
      {children}
      {badge ? <span className="grid size-5 place-items-center rounded-full bg-cherry text-[11px] font-bold text-white">{badge}</span> : null}
    </Link>
  );
}

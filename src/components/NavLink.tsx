"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLink({ href, icon, badge, children }: { href: string; icon: string; badge?: number; children: React.ReactNode }) {
  const path = usePathname();
  const active = path === href || (href === "/board" && path.startsWith("/fragen/") && path !== "/fragen/neu");
  return (
    <Link href={href} className={`flex items-center gap-3 rounded-xl px-3 py-2 font-bold transition ${active ? "bg-brand text-white" : "hover:bg-white/70"}`}>
      <span aria-hidden>{icon}</span>
      <span className="flex-1">{children}</span>
      {badge ? <span className="rounded-full bg-coral px-2 text-xs font-black text-white">{badge}</span> : null}
    </Link>
  );
}

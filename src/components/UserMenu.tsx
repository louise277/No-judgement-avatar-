"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChartColumn, ChevronDown, LogOut, Settings, UserRound } from "lucide-react";
import { Avatar } from "./Avatar";
import { logoutAction } from "@/app/actions";
import type { AvatarConfig } from "@/lib/avatar";

export function UserMenu({ nickname, avatar, levelName, points, showHr, showAdmin }: {
  nickname: string; avatar: AvatarConfig | null; levelName: string; points: number; showHr: boolean; showAdmin: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const path = usePathname();
  const [lastPath, setLastPath] = useState(path);
  if (path !== lastPath) { setLastPath(path); setOpen(false); } // beim Seitenwechsel schließen

  useEffect(() => {
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, []);

  const item = "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium hover:bg-sand";
  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu"
        className="flex items-center gap-2 rounded-full bg-white py-1 pr-3 pl-1 ring-1 ring-ink/10 transition hover:ring-cobalt">
        <Avatar config={avatar} size={36} animate={false} />
        <span className="text-left leading-tight">
          <span className="block text-sm font-semibold">{nickname}</span>
          <span className="block text-[11px] text-muted">{levelName} · {points} P.</span>
        </span>
        <ChevronDown className={`size-4 transition ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
      {open && (
        <div role="menu" className="pop-in absolute right-0 z-20 mt-2 w-60 rounded-2xl bg-white p-2 shadow-xl ring-1 ring-ink/10">
          <Link role="menuitem" href="/profil" className={item}><UserRound className="size-4" aria-hidden />Mein Profil</Link>
          {showHr && <Link role="menuitem" href="/hr" className={item}><ChartColumn className="size-4" aria-hidden />HR-Stimmungsbild</Link>}
          {showAdmin && <Link role="menuitem" href="/admin" className={item}><Settings className="size-4" aria-hidden />Betrieb</Link>}
          <form action={logoutAction} className="mt-1 border-t border-ink/10 pt-1">
            <button role="menuitem" className={`${item} w-full text-cherry`}><LogOut className="size-4" aria-hidden />Abmelden</button>
          </form>
        </div>
      )}
    </div>
  );
}

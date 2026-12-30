"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { boardHref, BOARDS } from "@/lib/boards";

/** Abas dos poderes. São links (cada poder tem endereço próprio); no celular a faixa rola de lado e mostra a aba atual. */
export function BoardTabs() {
  const path = usePathname() ?? "";
  const strip = useRef<HTMLElement>(null);
  const current = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const s = strip.current, a = current.current;
    if (!s || !a) return;
    s.scrollTo({
      left: a.offsetLeft - (s.clientWidth - a.offsetWidth) / 2,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }, [path]);

  return (
    <nav ref={strip} aria-label="Poderes do Clube" className="no-scrollbar relative -mx-4 mb-8 flex gap-2 overflow-x-auto px-4 py-1 sm:-mx-6 sm:px-6 lg:mx-0 lg:flex-wrap lg:px-0">
      {BOARDS.map((b) => {
        const active = path === boardHref(b.slug);
        return (
          <Link
            key={b.slug}
            ref={active ? current : undefined}
            href={boardHref(b.slug)}
            scroll={false}
            aria-current={active ? "page" : undefined}
            className={`press inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-sm font-bold ${active ? "border-grena bg-grena text-white" : "border-line-strong bg-surface text-ink-2 hover:bg-subtle"}`}
          >
            {b.title}
          </Link>
        );
      })}
    </nav>
  );
}

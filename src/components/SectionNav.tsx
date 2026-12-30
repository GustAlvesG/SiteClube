"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type SectionLink = { id: string; label: string };

/**
 * Menu da página (home): fica grudado abaixo do cabeçalho, marca a seção visível enquanto a pessoa
 * rola (scrollspy) e leva à seção ao tocar.
 *
 * Indicador: uma segunda lista, grená, por cima da primeira, recortada por clip-path no item ativo.
 * Ao trocar de seção só o recorte anima (320ms), então o "pílula" desliza sem animar largura.
 * No celular a lista rola de lado e se ajusta para o item ativo ficar à vista.
 */
export function SectionNav({ sections }: { sections: SectionLink[] }) {
  const [active, setActive] = useState(0);
  const [clip, setClip] = useState("inset(0 100% 0 0 round 999px)");
  const navRef = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLAnchorElement | null)[]>([]);

  // Scrollspy: a seção ativa é a última cujo topo já passou da base do menu (+24px de folga).
  // Mede a base real do menu, então não depende de scroll-margin nem da altura do cabeçalho.
  useEffect(() => {
    let frame = 0;
    const spy = () => {
      frame = 0;
      const line = (navRef.current?.getBoundingClientRect().bottom ?? 120) + 24;
      let current = 0;
      sections.forEach((s, i) => {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= line) current = i;
      });
      // No fim da página, a última seção pode ser baixa demais para cruzar a linha.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = sections.length - 1;
      setActive(current);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(spy); };
    spy();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(frame); };
  }, [sections]);

  // Recorte do indicador + manter o item ativo visível na faixa rolável.
  const place = useCallback(() => {
    const el = items.current[active];
    const box = el?.parentElement?.parentElement; // <ul> base
    if (!el || !box) return;
    // <a> e a lista grená têm o mesmo pai posicionado (div relative), então offsetLeft serve para o recorte.
    const left = el.offsetLeft;
    const right = box.offsetWidth - (el.offsetLeft + el.offsetWidth);
    setClip(`inset(0 ${right}px 0 ${left}px round 999px)`);
    const sc = scroller.current;
    if (!sc) return;
    const r = el.getBoundingClientRect();
    const sr = sc.getBoundingClientRect();
    if (r.left < sr.left + 16 || r.right > sr.right - 16) {
      sc.scrollBy({ left: r.left - sr.left - 16, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
  }, [active]);

  useEffect(() => {
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [place]);

  const go = (e: React.MouseEvent, id: string, i: number) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    setActive(i);
    el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    history.replaceState(null, "", `#${id}`);
  };

  const chip = "inline-flex min-h-10 shrink-0 items-center rounded-full px-4 text-sm font-bold";

  return (
    <nav ref={navRef} aria-label="Nesta página" className="sticky top-16 z-30 -mx-4 border-b border-line bg-canvas/90 backdrop-blur sm:-mx-6">
      <div ref={scroller} className="no-scrollbar overflow-x-auto px-4 py-2 sm:px-6">
        <div className="relative mx-auto w-max max-w-page">
          <ul className="flex gap-1">
            {sections.map((s, i) => (
              <li key={s.id}>
                <a
                  ref={(el) => { items.current[i] = el; }}
                  href={`#${s.id}`}
                  onClick={(e) => go(e, s.id, i)}
                  aria-current={i === active ? "location" : undefined}
                  className={`press ${chip} text-ink-2 hover:text-ink`}
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
          {/* Cópia grená recortada no item ativo (decorativa: leitores de tela usam aria-current). */}
          <ul aria-hidden="true" className="section-nav-active pointer-events-none absolute inset-0 flex gap-1 rounded-full bg-grena" style={{ clipPath: clip }}>
            {sections.map((s) => (
              <li key={s.id}><span className={`${chip} text-white`}>{s.label}</span></li>
            ))}
          </ul>
        </div>
      </div>
    </nav>
  );
}

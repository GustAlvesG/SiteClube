"use client";

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "./Icon";

/**
 * Trilho de cartões com scroll-snap nativo: dedo, trackpad e teclado funcionam, e as setas ficam sempre
 * visíveis (inclusive no celular) ao lado do contador "1 de 5".
 * No celular nenhum cartão aparece cortado: o normal ocupa a largura toda, o pequeno (`sm`) exatamente
 * metade (2 por tela). A partir de `sm` cabem 2 (ou 3) e, no computador, 3 (ou 5).
 */
export function CardRail({ label, children, size = "md" }: { label: string; children: ReactNode; size?: "sm" | "md" }) {
  const ref = useRef<HTMLUListElement>(null);
  const items = Children.toArray(children);
  const total = items.length;
  const [range, setRange] = useState<[number, number]>([1, Math.min(total, 1)]);

  const measure = useCallback(() => {
    const el = ref.current;
    const first = el?.firstElementChild as HTMLElement | null;
    if (!el || !first) return;
    const step = first.offsetWidth + parseFloat(getComputedStyle(el).columnGap || "0");
    const start = Math.round(el.scrollLeft / step);
    const visible = Math.max(1, Math.floor((el.clientWidth + 8) / step));
    setRange([Math.min(start + 1, total), Math.min(start + visible, total)]);
  }, [total]);

  useEffect(() => {
    measure();
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    el.addEventListener("scroll", measure, { passive: true });
    return () => { ro.disconnect(); el.removeEventListener("scroll", measure); };
  }, [measure]);

  const page = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.9, behavior: "smooth" });
  const w = size === "sm"
    ? "w-[calc(50%-8px)] sm:w-[calc((100%-32px)/3)] lg:w-[calc((100%-64px)/5)]"
    : "w-full sm:w-[calc(50%-8px)] lg:w-[calc((100%-32px)/3)]";

  return (
    <div role="region" aria-label={label} className="relative">
      <ul
        ref={ref}
        tabIndex={0}
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-2 pt-1 sm:mx-0 sm:scroll-px-0 sm:px-0"
      >
        {items.map((child, i) => (
          <li key={i} className={`${w} shrink-0 snap-start`}>{child}</li>
        ))}
      </ul>
      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="font-mono text-xs text-ink-3 tabular" aria-live="polite">
          {range[0] === range[1] ? range[0] : `${range[0]}–${range[1]}`} de {total}
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={() => page(-1)} disabled={range[0] <= 1} className="press flex size-11 items-center justify-center rounded-full border border-line-strong bg-surface text-ink hover:bg-subtle disabled:opacity-40" aria-label={`${label}: anteriores`}>
            <Icon name="chevron-left" />
          </button>
          <button type="button" onClick={() => page(1)} disabled={range[1] >= total} className="press flex size-11 items-center justify-center rounded-full border border-line-strong bg-surface text-ink hover:bg-subtle disabled:opacity-40" aria-label={`${label}: próximos`}>
            <Icon name="chevron-right" />
          </button>
        </div>
      </div>
    </div>
  );
}

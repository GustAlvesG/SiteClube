import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { areaVars, type Area } from "@/lib/areas";
import { comBaseUmaVez } from "@/socio/utils/base-path";
import { Icon } from "./Icon";

/* ---------- Botões: classes prontas (use em <Link>, <a> ou <button>) ---------- */

const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-bold press disabled:opacity-50";
export const btn = {
  primary: `${base} bg-grena text-white hover:bg-grena-hover`,
  secondary: `${base} border border-line-strong bg-surface text-ink hover:bg-subtle`,
  ghost: `${base} text-grena-ink hover:bg-grena-tint`,
  icon: "press inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink-2 hover:bg-subtle hover:text-ink",
};

/* ---------- Página e título ---------- */

export function Page({ children, narrow = false }: { children: ReactNode; narrow?: boolean }) {
  return <div className={`mx-auto w-full px-4 pb-16 pt-6 sm:px-6 lg:pt-10 ${narrow ? "max-w-narrow" : "max-w-page"}`}>{children}</div>;
}

export function PageTitle({
  title, area, icon, back, children, actions,
}: { title: string; area?: Area; icon?: string; back?: { href: string; label: string }; children?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between" style={areaVars(area)}>
      <div className="min-w-0">
        {back && (
          <Link href={back.href} className="mb-3 inline-flex min-h-11 items-center gap-1 text-sm font-bold text-grena-ink hover:underline">
            <Icon name="arrow-left" className="size-4" /> {back.label}
          </Link>
        )}
        <div className="flex items-center gap-3">
          {icon && (
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-area text-area-ink">
              <Icon name={icon} className="size-6" />
            </span>
          )}
          <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        </div>
        {children && <p className="mt-2 max-w-2xl text-ink-2">{children}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function SectionHeader({ title, href, linkLabel = "Ver tudo", id }: { title: string; href?: string; linkLabel?: string; id?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <h2 id={id} className="font-display text-xl font-semibold tracking-tight sm:text-2xl">{title}</h2>
      {href && (
        <Link href={href} className="nudge inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-bold text-grena-ink hover:underline">
          {linkLabel} <Icon name="arrow-right" className="size-4" />
        </Link>
      )}
    </div>
  );
}

/* ---------- Mídia com substituto na cor do módulo ---------- */

const RATIO = { wide: "aspect-[5/2]", video: "aspect-video", short: "aspect-[4/3]", sq: "aspect-square", tall: "aspect-[4/5]" };

export function Media({
  src, alt = "", area, icon = "image", initials, ratio = "video", sizes = "(min-width: 1024px) 33vw, 90vw", priority, position, className = "",
}: { src?: string | null; alt?: string; area?: Area; icon?: string; initials?: string; ratio?: keyof typeof RATIO; sizes?: string; priority?: boolean; position?: string | null; className?: string }) {
  return (
    <div className={`relative w-full overflow-hidden bg-area text-area-ink ${RATIO[ratio]} ${className}`} style={areaVars(area)}>
      {src ? (
        // SVG (desenho de exemplo do mock) não passa pelo otimizador de imagens.
        <Image src={comBaseUmaVez(src)} alt={alt} fill sizes={sizes} priority={priority} unoptimized={src.endsWith(".svg")} className="object-cover" style={position ? { objectPosition: position } : undefined} />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center" role={alt ? "img" : undefined} aria-label={alt || undefined}>
          {/* Padrão de linhas de quadra: textura discreta para o substituto não parecer vazio. */}
          <span
            aria-hidden="true"
            className="absolute inset-0 opacity-[.16]"
            style={{ backgroundImage: "repeating-linear-gradient(-30deg, currentColor 0 1.5px, transparent 1.5px 26px)" }}
          />
          {initials ? (
            <span className="relative font-display text-3xl font-bold">{initials}</span>
          ) : (
            <Icon name={icon} className="relative size-10" />
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- Selos ---------- */

const PILL = {
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  danger: "bg-danger-soft text-danger",
  off: "bg-subtle text-ink-2",
  area: "bg-area text-area-ink",
};

export function Pill({ kind = "off", icon, area, children }: { kind?: keyof typeof PILL; icon?: string; area?: Area; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${PILL[kind]}`} style={kind === "area" ? areaVars(area) : undefined}>
      {icon && <Icon name={icon} className="size-3.5" />}
      {children}
    </span>
  );
}

/* ---------- Cartão ---------- */

export function Card({ href, media, children, footer, external }: { href: string; media?: ReactNode; children: ReactNode; footer?: ReactNode; external?: boolean }) {
  const inner = (
    <>
      {media}
      <div className="flex flex-1 flex-col gap-2 p-4">{children}</div>
      {footer && <div className="flex flex-wrap items-center gap-2 px-4 pb-4">{footer}</div>}
    </>
  );
  const cls = "card-lift group flex h-full flex-col overflow-hidden rounded-card bg-surface shadow-card focus-visible:shadow-pop";
  return external ? (
    <a href={href} className={cls} target="_blank" rel="noopener">{inner}</a>
  ) : (
    <Link href={href} className={cls}>{inner}</Link>
  );
}

export function EmptyState({ icon = "search", children }: { icon?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-card border border-dashed border-line-strong px-6 py-12 text-center text-ink-2">
      <Icon name={icon} className="size-8 text-ink-3" />
      <div>{children}</div>
    </div>
  );
}

/** Chips de filtro que são links (filtro no servidor, funciona sem JS). */
export function FilterChips({ items, label }: { items: { label: string; href: string; active: boolean }[]; label: string }) {
  return (
    <nav aria-label={label} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
      {items.map((i) => (
        <Link
          key={i.href}
          href={i.href}
          aria-current={i.active ? "true" : undefined}
          scroll={false}
          className={`press inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-sm font-bold ${
            i.active ? "border-grena bg-grena text-white" : "border-line-strong bg-surface text-ink-2 hover:bg-subtle"
          }`}
        >
          {i.label}
        </Link>
      ))}
    </nav>
  );
}

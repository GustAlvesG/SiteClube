import Link from "next/link";
import type { ClubEvent, GalleryRef, NewsSummary, Sport } from "@/lib/api/types";
import { areaVars, SECTION_AREA } from "@/lib/areas";
import { classDays, dateParts, eventEnd, formatDate } from "@/lib/format";
import { Icon } from "./Icon";
import { Card, Media, Pill } from "./ui";

/** Cartões de cada tipo de conteúdo, iguais na home, nas listas e na busca. */

export function NewsCard({ n }: { n: NewsSummary }) {
  return (
    <Card href={`/noticias/${n.slug}`} media={<Media src={n.cover?.url} position={n.cover?.focus} alt="" area={SECTION_AREA.noticias} icon="news" ratio="video" />}>
      <div className="flex items-center gap-2">
        <Pill kind="area" area={SECTION_AREA.noticias}>{n.category.name}</Pill>
        <time dateTime={n.publishedAt} className="font-mono text-xs text-ink-3">{formatDate(n.publishedAt)}</time>
      </div>
      <h3 className="line-clamp-3 font-bold leading-snug group-hover:text-grena-ink">{n.title}</h3>
      <p className="line-clamp-2 text-sm text-ink-2">{n.excerpt}</p>
    </Card>
  );
}

export function SportCard({ s, compact = false }: { s: Sport; compact?: boolean }) {
  const area = SECTION_AREA.esportes;
  if (compact) {
    return (
      <Card href={`/esportes/${s.slug}`} media={<Media src={s.image?.url} position={s.image?.focus} alt="" area={area} icon={s.icon} ratio="sq" />}>
        <h3 className="font-bold leading-tight group-hover:text-grena-ink">{s.name}</h3>
      </Card>
    );
  }
  return (
    <Card
      href={`/esportes/${s.slug}`}
      media={<Media src={s.image?.url} position={s.image?.focus} alt="" area={area} icon={s.icon} ratio="short" />}
      footer={s.ages.length > 0 && s.ages.map((a) => <Pill key={a}>{a}</Pill>)}
    >
      <h3 className="font-display text-lg font-semibold tracking-tight group-hover:text-grena-ink">{s.name}</h3>
      {s.summary && <p className="text-sm text-ink-2">{s.summary}</p>}
      {s.classes.length > 0
        ? <p className="mt-auto font-mono text-xs text-ink-3">{s.classes.length} {s.classes.length === 1 ? "turma" : "turmas"} · {classDays(s.classes).join(", ")}</p>
        : <p className="mt-auto text-sm font-bold text-grena-ink">Ver horários e valores</p>}
    </Card>
  );
}

export function GalleryCard({ g }: { g: GalleryRef }) {
  return (
    <Card href={`/fotos/${g.slug}`} media={<Media src={g.cover?.url} position={g.cover?.focus} alt="" area={SECTION_AREA.fotos} icon="image" ratio="sq" />}>
      <h3 className="line-clamp-2 font-bold leading-snug group-hover:text-grena-ink">{g.title}</h3>
      <p className="font-mono text-xs text-ink-3">{formatDate(g.date)} · {g.photoCount} fotos</p>
    </Card>
  );
}

/**
 * Evento: bloco de data em destaque, porque a data é o que a pessoa procura primeiro.
 * O título leva à página do evento; os links do cadastro (ingresso, inscrição) viram botões,
 * o primeiro cheio e os demais com contorno; galerias ligadas aparecem como "Ver fotos".
 */
/** `onPage`: dentro da página do próprio evento (título e fotos já estão na página). */
export function EventCard({ e, onPage = false }: { e: ClubEvent; onPage?: boolean }) {
  const d = dateParts(e.startsAt);
  const end = eventEnd(e.startsAt, e.endsAt);
  const external = (href: string) => /^https?:\/\//.test(href);
  return (
    <article id={e.slug} className="flex h-full scroll-mt-28 flex-col gap-3 rounded-card bg-surface p-4 shadow-card">
      <div className="flex gap-4">
        <div className="flex w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-area py-2 text-area-ink" style={areaVars(SECTION_AREA.eventos)}>
          <span className="font-display text-2xl font-bold leading-none">{d.day}</span>
          <span className="text-xs font-bold uppercase">{d.month}</span>
        </div>
        <div className="min-w-0">
          {!onPage && (
            <h3 className="mb-1 font-bold leading-snug">
              <Link href={`/eventos/${e.slug}`} className="hover:text-grena-ink hover:underline">{e.title}</Link>
            </h3>
          )}
          <p className="text-sm capitalize text-ink-2">
            {d.weekday}, <span className="font-mono normal-case">{d.time}</span>
            {end && <span className="normal-case"> até <span className="font-mono">{end}</span></span>}
          </p>
          <p className="mt-0.5 flex items-start gap-1 text-sm text-ink-2"><Icon name="pin" className="mt-0.5 size-4 shrink-0 text-ink-3" />{e.place}</p>
        </div>
      </div>
      <p className="text-sm text-ink-2">{e.summary}</p>
      <div className="mt-auto flex flex-wrap items-center gap-2">
        {e.free && <Pill kind="ok" icon="check">Entrada gratuita</Pill>}
        {e.links.map((l, i) => {
          const cls = i === 0
            ? "press inline-flex min-h-11 items-center gap-2 rounded-full bg-grena px-4 text-sm font-bold text-white hover:bg-grena-hover"
            : "press inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong px-4 text-sm font-bold hover:bg-subtle";
          return external(l.href)
            ? <a key={l.href} href={l.href} target="_blank" rel="noopener" className={cls}><Icon name={i === 0 ? "ticket" : "external"} className="size-4" /> {l.label}</a>
            : <Link key={l.href} href={l.href} className={cls}>{l.label}</Link>;
        })}
        {!onPage && e.galleries.map((g) => (
          <Link key={g.slug} href={`/fotos/${g.slug}`} className="press inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong px-4 text-sm font-bold hover:bg-subtle">
            <Icon name="image" className="size-4" /> {e.galleries.length > 1 ? g.title : "Ver fotos"}
          </Link>
        ))}
      </div>
    </article>
  );
}

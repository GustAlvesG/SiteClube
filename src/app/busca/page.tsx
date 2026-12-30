import type { Metadata } from "next";
import { EventCard, GalleryCard, NewsCard, SportCard } from "@/components/Cards";
import { Icon } from "@/components/Icon";
import { EmptyState, Page, PageTitle } from "@/components/ui";
import { api, normalize } from "@/lib/api";

export const metadata: Metadata = { title: "Busca", robots: { index: false } };
type Props = { searchParams: Promise<{ q?: string }> };

/** Busca global. No mock filtra as fixtures; com o backend vira GET /search?q= (a definir). */
export default async function SearchPage({ searchParams }: Props) {
  const q = (await searchParams).q?.trim() ?? "";
  const has = (s: string) => normalize(s).includes(normalize(q));
  const [sports, news, events, galleries] = await Promise.all([api.sports(), api.news({ q }), api.events(), api.galleries()]);
  const r = q
    ? {
        sports: sports.filter((s) => has(`${s.name} ${s.summary}`)),
        news: news.items,
        events: events.filter((e) => has(`${e.title} ${e.summary} ${e.place}`)),
        galleries: galleries.filter((g) => has(g.title)),
      }
    : null;
  const total = r ? r.sports.length + r.news.length + r.events.length + r.galleries.length : 0;

  return (
    <Page>
      <PageTitle title="Buscar no site" icon="search" />
      <form role="search" action="/busca" className="relative mb-8">
        <label htmlFor="q-busca" className="sr-only">O que você procura?</label>
        <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink-3" />
        <input id="q-busca" name="q" type="search" defaultValue={q} autoFocus placeholder="Modalidade, notícia, evento, galeria" className="h-14 w-full rounded-full border pl-12 pr-28 text-base" />
        <button type="submit" className="press absolute right-2 top-2 inline-flex h-10 items-center rounded-full bg-grena px-5 text-sm font-bold text-white hover:bg-grena-hover">Buscar</button>
      </form>

      {r && total === 0 && <EmptyState>Nada encontrado para “{q}”. Tente outra palavra, como “natação” ou “baile”.</EmptyState>}
      {r && total > 0 && (
        <div className="flex flex-col gap-10">
          <p className="text-sm text-ink-2" aria-live="polite">{total} resultados para “<strong>{q}</strong>”</p>
          {r.sports.length > 0 && <Group title="Esportes"><>{r.sports.map((s) => <li key={s.slug}><SportCard s={s} /></li>)}</></Group>}
          {r.events.length > 0 && <Group title="Agenda"><>{r.events.map((e) => <li key={e.slug}><EventCard e={e} /></li>)}</></Group>}
          {r.news.length > 0 && <Group title="Notícias"><>{r.news.map((n) => <li key={n.slug}><NewsCard n={n} /></li>)}</></Group>}
          {r.galleries.length > 0 && <Group title="Fotos"><>{r.galleries.map((g) => <li key={g.slug}><GalleryCard g={g} /></li>)}</></Group>}
        </div>
      )}
    </Page>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section aria-label={title}>
      <h2 className="mb-3 label-section">{title}</h2>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</ul>
    </section>
  );
}

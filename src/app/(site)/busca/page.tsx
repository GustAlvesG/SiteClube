import type { Metadata } from "next";
import { EventCard, GalleryCard, NewsCard, SportCard } from "@/components/Cards";
import { Icon } from "@/components/Icon";
import { EmptyState, Page, PageTitle } from "@/components/ui";
import { DocumentList } from "@/components/Documents";
import { api } from "@/lib/api";
import { boardHref, boardOf, groupLabel } from "@/lib/boards";
import { filterDocs } from "@/lib/documents";
import { pageHref } from "@/lib/navigation";
import { normalize } from "@/lib/text";
import Link from "next/link";
import { comBase } from "@/socio/utils/base-path";

export const metadata: Metadata = { title: "Busca", robots: { index: false } };
type Props = { searchParams: Promise<{ q?: string }> };

/** Busca global: notícias no banco; o que vem inteiro (modalidades, agenda, galerias, páginas, dúvidas, documentos) filtra aqui. */
export default async function SearchPage({ searchParams }: Props) {
  const q = (await searchParams).q?.trim() ?? "";
  const words = normalize(q).split(/\s+/).filter(Boolean);
  const has = (s: string) => words.every((w) => normalize(s).includes(w));
  const [sports, news, events, galleries, pages, faq, documents, people] = await Promise.all([api.sports(), api.news({ q }), api.events(), api.galleries(), api.pages(), api.faq(), api.documents(), api.people()]);
  const r = q
    ? {
        sports: sports.filter((s) => has(`${s.name} ${s.summary}`)),
        news: news.items,
        events: events.filter((e) => has(`${e.title} ${e.summary} ${e.place}`)),
        galleries: galleries.filter((g) => has(g.title)),
        pages: pages.filter((p) => has(p.title)),
        // Uma linha por pessoa, com o primeiro grupo em que ela está.
        people: people.filter((p) => p.roles.length > 0 && has(`${p.name} ${p.roles.map((x) => `${groupLabel(x.group)} ${x.role ?? ""}`).join(" ")}`)),
        faq: faq.filter((f) => has(`${f.question} ${f.answer}`)),
        documents: filterDocs(documents, { q }),
      }
    : null;
  const total = r ? r.sports.length + r.news.length + r.events.length + r.galleries.length + r.pages.length + r.people.length + r.faq.length + r.documents.length : 0;

  return (
    <Page>
      <PageTitle title="Buscar no site" icon="search" />
      <form role="search" action={comBase("/busca")} className="relative mb-8">
        <label htmlFor="q-busca" className="sr-only">O que você procura?</label>
        <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink-3" />
        <input id="q-busca" name="q" type="search" defaultValue={q} autoFocus placeholder="Modalidade, notícia, evento, galeria" className="h-14 w-full rounded-full border pl-12 pr-28 text-base" />
        <button type="submit" className="press absolute right-2 top-2 inline-flex h-10 items-center rounded-full bg-grena px-5 text-sm font-bold text-white hover:bg-grena-hover">Buscar</button>
      </form>

      {r && total === 0 && <EmptyState>Nada encontrado para “{q}”. Tente outra palavra, como “natação” ou “baile”.</EmptyState>}
      {r && total > 0 && (
        <div className="flex flex-col gap-10">
          <p className="text-sm text-ink-2" aria-live="polite">{total} {total === 1 ? "resultado" : "resultados"} para “<strong>{q}</strong>”</p>
          {r.sports.length > 0 && <Group title="Esportes"><>{r.sports.map((s) => <li key={s.slug}><SportCard s={s} /></li>)}</></Group>}
          {r.events.length > 0 && <Group title="Agenda"><>{r.events.map((e) => <li key={e.slug}><EventCard e={e} /></li>)}</></Group>}
          {r.news.length > 0 && <Group title="Notícias"><>{r.news.map((n) => <li key={n.slug}><NewsCard n={n} /></li>)}</></Group>}
          {r.pages.length + r.faq.length > 0 && (
            <section aria-label="O Clube">
              <h2 className="mb-3 label-section">O Clube</h2>
              <ul className="divide-y divide-line overflow-hidden rounded-card bg-surface shadow-card">
                {[...r.pages.map((p) => ({ href: pageHref(p), label: p.title })), ...r.faq.map((f) => ({ href: `/duvidas?q=${encodeURIComponent(f.question)}`, label: f.question }))].map((i) => (
                  <li key={i.href}><Link href={i.href} className="flex min-h-12 items-center justify-between gap-3 px-4 py-3 font-bold hover:bg-subtle">{i.label}<Icon name="chevron-right" className="size-4 shrink-0 text-ink-3" /></Link></li>
                ))}
              </ul>
            </section>
          )}
          {r.people.length > 0 && (
            <section aria-label="Poderes do Clube">
              <h2 className="mb-3 label-section">Poderes do Clube ({r.people.length})</h2>
              <ul className="divide-y divide-line overflow-hidden rounded-card bg-surface shadow-card">
                {r.people.slice(0, 20).map((p) => (
                  <li key={p.id}><Link href={boardHref(boardOf(p.roles[0].group)!.slug)} className="flex min-h-12 items-center justify-between gap-3 px-4 py-3 hover:bg-subtle"><span><strong className="block">{p.name}</strong><span className="text-sm text-ink-2">{[groupLabel(p.roles[0].group), p.roles[0].role].filter(Boolean).join(": ")}</span></span><Icon name="chevron-right" className="size-4 shrink-0 text-ink-3" /></Link></li>
                ))}
              </ul>
            </section>
          )}
          {r.documents.length > 0 && (
            <section aria-label="Documentos">
              <h2 className="mb-3 label-section">Documentos ({r.documents.length})</h2>
              <div className="overflow-hidden rounded-card bg-surface shadow-card"><DocumentList docs={r.documents.slice(0, 20)} /></div>
              {r.documents.length > 20 && <p className="mt-2 text-sm text-ink-2">Mostrando 20. Veja os demais em <Link href={`/transparencia?q=${encodeURIComponent(q)}`} className="font-bold text-grena-ink hover:underline">Transparência</Link> e <Link href={`/projetos-cbc?q=${encodeURIComponent(q)}`} className="font-bold text-grena-ink hover:underline">Projetos CBC</Link>.</p>}
            </section>
          )}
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

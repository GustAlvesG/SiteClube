import type { Metadata } from "next";
import Link from "next/link";
import { NewsCard } from "@/components/Cards";
import { Icon } from "@/components/Icon";
import { EmptyState, FilterChips, Page, PageTitle } from "@/components/ui";
import { api } from "@/lib/api";
import { SECTION_AREA } from "@/lib/areas";
import { comBase } from "@/socio/utils/base-path";

export const metadata: Metadata = { title: "Notícias" };

type Props = { searchParams: Promise<{ q?: string; categoria?: string; pagina?: string }> };

/** Lista paginada: busca e filtro no servidor, por parâmetros de URL (funciona sem JavaScript). */
export default async function NewsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  // Categorias são cadastráveis no painel; a URL usa o slug (?categoria=eventos).
  const categories = await api.newsCategories();
  const category = categories.find((c) => c.slug === sp.categoria)?.slug;
  const result = await api.news({ q, category, page: Number(sp.pagina) || 1 });

  const url = (o: { categoria?: string; pagina?: number }) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (o.categoria) p.set("categoria", o.categoria);
    if (o.pagina && o.pagina > 1) p.set("pagina", String(o.pagina));
    const s = p.toString();
    return s ? `/noticias?${s}` : "/noticias";
  };

  return (
    <Page>
      <PageTitle title="Notícias" icon="news" area={SECTION_AREA.noticias}>
        O que acontece no Clube: eventos, esportes, eleições e administração.
      </PageTitle>

      <div className="mb-6 flex flex-col gap-3">
        <form role="search" action={comBase("/noticias")} className="relative">
          <label htmlFor="q-noticias" className="sr-only">Buscar notícias</label>
          <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink-3" />
          <input id="q-noticias" name="q" type="search" defaultValue={q} placeholder="Buscar notícias" className="h-12 w-full rounded-full border pl-12 pr-28 text-base" />
          {category && <input type="hidden" name="categoria" value={category} />}
          <button type="submit" className="press absolute right-1.5 top-1.5 inline-flex h-9 items-center rounded-full bg-grena px-4 text-sm font-bold text-white hover:bg-grena-hover">Buscar</button>
        </form>
        <FilterChips
          label="Categorias"
          items={[{ label: "Todas", href: url({}), active: !category }, ...categories.map((c) => ({ label: c.name, href: url({ categoria: c.slug }), active: category === c.slug }))]}
        />
      </div>

      <p className="mb-4 text-sm text-ink-2" aria-live="polite">
        {result.total} {result.total === 1 ? "notícia" : "notícias"}{q && <> para “<strong>{q}</strong>”</>}
      </p>

      {result.items.length === 0 ? (
        <EmptyState>
          Nenhuma notícia encontrada. <Link href="/noticias" className="font-bold text-grena-ink hover:underline">Ver todas</Link>
        </EmptyState>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {result.items.map((n) => <li key={n.slug}><NewsCard n={n} /></li>)}
        </ul>
      )}

      {result.pages > 1 && (
        <nav aria-label="Páginas" className="mt-8 flex items-center justify-center gap-2">
          {result.page > 1 && <Link href={url({ categoria: category, pagina: result.page - 1 })} className="press inline-flex min-h-11 items-center gap-1 rounded-full border border-line-strong bg-surface px-4 text-sm font-bold"><Icon name="chevron-left" className="size-4" /> Anteriores</Link>}
          <span className="font-mono text-sm text-ink-2">{result.page} / {result.pages}</span>
          {result.page < result.pages && <Link href={url({ categoria: category, pagina: result.page + 1 })} className="press inline-flex min-h-11 items-center gap-1 rounded-full border border-line-strong bg-surface px-4 text-sm font-bold">Próximas <Icon name="chevron-right" className="size-4" /></Link>}
        </nav>
      )}
    </Page>
  );
}

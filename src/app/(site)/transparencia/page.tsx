import type { Metadata } from "next";
import Link from "next/link";
import { DocumentGroups } from "@/components/Documents";
import { SearchForm } from "@/components/SearchForm";
import { EmptyState, FilterChips, Page, PageTitle } from "@/components/ui";
import { api } from "@/lib/api";
import { SECTION_AREA } from "@/lib/areas";
import { DOC_TYPES, filterDocs, isDocType, type DocType } from "@/lib/documents";

export const metadata: Metadata = { title: "Transparência", description: "Balancetes, balanços, pareceres, orçamentos, atas e estatuto do Clube dos Funcionários." };

/** Projetos CBC e revista têm página própria. */
const TYPES: DocType[] = (Object.keys(DOC_TYPES) as DocType[]).filter((t) => t !== "cbc" && t !== "revista");
type Props = { searchParams: Promise<{ q?: string; tipo?: string; ano?: string }> };

export default async function TransparencyPage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const all = (await api.documents()).filter((d) => TYPES.includes(d.type));
  const available = TYPES.filter((t) => all.some((d) => d.type === t));
  // Com busca, procura em todos os tipos; sem busca nem filtro, abre no primeiro tipo (a lista inteira passa de 180).
  const type = isDocType(sp.tipo) && available.includes(sp.tipo) ? sp.tipo : q ? undefined : available[0];
  const ofType = filterDocs(all, { type, q });
  const years = [...new Set(ofType.map((d) => d.year).filter((y): y is number => !!y))];
  const year = years.find((y) => String(y) === sp.ano);
  const docs = filterDocs(ofType, { year });

  const url = (o: { tipo?: string; ano?: number }) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (o.tipo) p.set("tipo", o.tipo);
    if (o.ano) p.set("ano", String(o.ano));
    return p.size ? `/transparencia?${p}` : "/transparencia";
  };

  return (
    <Page>
      <PageTitle title="Transparência" icon="doc" area={SECTION_AREA.administracao}>Contas, pareceres, atas e estatuto do Clube, em PDF.</PageTitle>
      <div className="mb-6 flex flex-col gap-3">
        <SearchForm action="/transparencia" label="Buscar documento" q={q} />
        <FilterChips label="Tipo de documento" items={[
          ...(q ? [{ label: "Todos", href: url({}), active: !type }] : []),
          ...available.map((t) => ({ label: DOC_TYPES[t], href: url({ tipo: t }), active: type === t })),
        ]} />
        {years.length > 1 && <FilterChips label="Ano" items={[{ label: "Todos os anos", href: url({ tipo: type }), active: !year }, ...years.map((y) => ({ label: String(y), href: url({ tipo: type, ano: y }), active: year === y }))]} />}
      </div>
      <p className="mb-4 text-sm text-ink-2" aria-live="polite">
        {docs.length} {docs.length === 1 ? "documento" : "documentos"}{type && <> em {DOC_TYPES[type]}</>}{q && <> para “<strong>{q}</strong>”</>}
      </p>
      {docs.length === 0
        ? <EmptyState icon="doc">Nenhum documento encontrado. <Link href="/transparencia" className="font-bold text-grena-ink hover:underline">Ver todos</Link></EmptyState>
        : <DocumentGroups key={`${type}-${year}-${q}`} docs={docs} openAll={!!q} />}
    </Page>
  );
}

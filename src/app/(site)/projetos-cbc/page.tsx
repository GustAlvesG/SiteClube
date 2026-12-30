import type { Metadata } from "next";
import Link from "next/link";
import { DocumentGroups } from "@/components/Documents";
import { SearchForm } from "@/components/SearchForm";
import { EmptyState, Page, PageTitle } from "@/components/ui";
import { api } from "@/lib/api";
import { SECTION_AREA } from "@/lib/areas";
import { filterDocs } from "@/lib/documents";

export const metadata: Metadata = { title: "Projetos CBC", description: "Editais, contratos e notas fiscais dos convênios do Clube com o Comitê Brasileiro de Clubes." };
type Props = { searchParams: Promise<{ q?: string }> };

export default async function CbcPage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const docs = filterDocs(await api.documents(), { type: "cbc", q });
  return (
    <Page>
      <PageTitle title="Projetos CBC" icon="trophy" area={SECTION_AREA.cbc}>Editais, contratos e notas fiscais dos convênios com o Comitê Brasileiro de Clubes.</PageTitle>
      <div className="mb-6"><SearchForm action="/projetos-cbc" label="Buscar documento" q={q} /></div>
      <p className="mb-4 text-sm text-ink-2" aria-live="polite">{docs.length} {docs.length === 1 ? "documento" : "documentos"}{q && <> para “<strong>{q}</strong>”</>}</p>
      {docs.length === 0
        ? <EmptyState icon="doc">Nenhum documento encontrado. <Link href="/projetos-cbc" className="font-bold text-grena-ink hover:underline">Ver todos</Link></EmptyState>
        : <DocumentGroups key={q} docs={docs} openAll={!!q} />}
    </Page>
  );
}

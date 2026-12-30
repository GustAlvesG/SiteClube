import type { Metadata } from "next";
import Link from "next/link";
import { DocumentGroups } from "@/components/Documents";
import { SearchForm } from "@/components/SearchForm";
import { EmptyState, Page, PageTitle } from "@/components/ui";
import { api } from "@/lib/api";
import { SECTION_AREA } from "@/lib/areas";
import { filterDocs } from "@/lib/documents";

export const metadata: Metadata = { title: "Revista Informa Clube", description: "Edições digitais da revista do Clube dos Funcionários." };
type Props = { searchParams: Promise<{ q?: string }> };

export default async function MagazinePage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const docs = filterDocs(await api.documents(), { type: "revista", q });
  return (
    <Page>
      <PageTitle title="Revista Informa Clube" icon="news" area={SECTION_AREA.clube}>Todas as edições digitais, em PDF.</PageTitle>
      <div className="mb-6"><SearchForm action="/revista" label="Buscar edição" q={q} /></div>
      {docs.length === 0
        ? <EmptyState icon="news">Nenhuma edição encontrada. <Link href="/revista" className="font-bold text-grena-ink hover:underline">Ver todas</Link></EmptyState>
        : <DocumentGroups key={q} docs={docs} openAll />}
    </Page>
  );
}

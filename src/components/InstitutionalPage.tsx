import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RichText } from "@/components/RichText";
import { Media, Page, PageTitle } from "@/components/ui";
import { api, type PageSummary } from "@/lib/api";
import { SECTION_AREA } from "@/lib/areas";

type Props = { section: PageSummary["section"]; slug: string };

/** Página escrita no painel (O Clube e Administração). */
export async function InstitutionalPage({ section, slug }: Props) {
  const p = await api.page(section, slug);
  if (!p) notFound();
  const [area, icon] = section === "o-clube" ? ([SECTION_AREA.clube, "building"] as const) : ([SECTION_AREA.administracao, "doc"] as const);
  return (
    <Page narrow>
      <PageTitle title={p.title} icon={icon} area={area} />
      {p.image && <Media src={p.image.url} alt={p.image.alt} position={p.image.focus} area={area} ratio="video" sizes="(min-width: 860px) 860px, 100vw" className="mb-6 rounded-card" priority />}
      <RichText html={p.body} />
    </Page>
  );
}

export async function institutionalMetadata({ section, slug }: Props): Promise<Metadata> {
  const p = await api.page(section, slug);
  const text = p?.body.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 155);
  return p ? { title: p.title, description: text || undefined } : {};
}

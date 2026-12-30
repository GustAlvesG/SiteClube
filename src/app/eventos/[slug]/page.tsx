import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EventCard, GalleryCard } from "@/components/Cards";
import { Media, Page, PageTitle } from "@/components/ui";
import { api } from "@/lib/api";
import { SECTION_AREA } from "@/lib/areas";

export const revalidate = 300;
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = await api.event((await params).slug);
  return e ? { title: e.title, description: e.summary, openGraph: { title: e.title, description: e.summary, images: e.image ? [e.image.url] : undefined } } : {};
}

/**
 * Página do evento: existe também para eventos já passados, porque as galerias apontam para ela.
 * Mostra o cartão (data, local, links) e as galerias ligadas ao evento no sistema interno.
 */
export default async function EventPage({ params }: Props) {
  const e = await api.event((await params).slug);
  if (!e) notFound();
  return (
    <Page narrow>
      <PageTitle title={e.title} area={SECTION_AREA.eventos} back={{ href: "/eventos", label: "Agenda" }} />
      {e.image && <Media src={e.image.url} alt={e.image.alt} position={e.image.focus} area={SECTION_AREA.eventos} icon="calendar" ratio="video" className="mb-6 rounded-card" priority sizes="(min-width: 860px) 860px, 100vw" />}
      <EventCard e={e} onPage />
      {e.galleries.length > 0 && (
        <section aria-labelledby="h-fotos" className="mt-10">
          <h2 id="h-fotos" className="mb-4 font-display text-xl font-semibold tracking-tight">Fotos</h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">{e.galleries.map((g) => <li key={g.slug}><GalleryCard g={g} /></li>)}</ul>
        </section>
      )}
    </Page>
  );
}

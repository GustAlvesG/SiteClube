import type { Metadata } from "next";
import { GalleryCard } from "@/components/Cards";
import { Page, PageTitle } from "@/components/ui";
import { api } from "@/lib/api";
import { SECTION_AREA } from "@/lib/areas";

export const metadata: Metadata = { title: "Fotos" };
export const revalidate = 300;

export default async function PhotosPage() {
  const galleries = await api.galleries();
  return (
    <Page>
      <PageTitle title="Fotos" icon="image" area={SECTION_AREA.fotos}>Galerias dos eventos e competições do Clube.</PageTitle>
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {galleries.map((g) => <li key={g.slug}><GalleryCard g={g} /></li>)}
      </ul>
    </Page>
  );
}

import type { Metadata } from "next";
import { SportsBrowser } from "@/components/SportsBrowser";
import { Page, PageTitle } from "@/components/ui";
import { api } from "@/lib/api";
import { SECTION_AREA } from "@/lib/areas";

export const metadata: Metadata = { title: "Esportes", description: "21 modalidades com turmas, horários e valores para sócios e não sócios." };
export const revalidate = 3600;

export default async function SportsPage() {
  const sports = await api.sports();
  return (
    <Page>
      <PageTitle title="Esportes" icon="trophy" area={SECTION_AREA.esportes}>
        Escolha a modalidade para ver turmas, horários e valores. Filtre pela idade e pelo dia que você pode treinar.
      </PageTitle>
      <SportsBrowser sports={sports} />
    </Page>
  );
}

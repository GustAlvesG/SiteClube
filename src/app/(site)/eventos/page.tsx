import type { Metadata } from "next";
import { EventCard } from "@/components/Cards";
import { EmptyState, Page, PageTitle } from "@/components/ui";
import { api } from "@/lib/api";
import { SECTION_AREA } from "@/lib/areas";

export const metadata: Metadata = { title: "Agenda", description: "Eventos do Clube com data, local e link de ingresso." };
export const revalidate = 300;

const monthLabel = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "America/Sao_Paulo" }).format(new Date(iso));

/** Agenda agrupada por mês; cada evento tem âncora (#slug) para os banners apontarem. */
export default async function EventsPage() {
  const events = await api.events();
  const groups = new Map<string, typeof events>();
  for (const e of events) {
    const k = monthLabel(e.startsAt);
    groups.set(k, [...(groups.get(k) ?? []), e]);
  }

  return (
    <Page>
      <PageTitle title="Agenda" icon="calendar" area={SECTION_AREA.eventos}>
        Bailes, torneios, cinema e festas. Ingressos são vendidos pelos sistemas parceiros.
      </PageTitle>
      {events.length === 0 ? (
        <EmptyState icon="calendar">Nenhum evento programado. Acompanhe as notícias.</EmptyState>
      ) : (
        <div className="flex flex-col gap-10">
          {[...groups].map(([month, list]) => (
            <section key={month} aria-label={month}>
              <h2 className="mb-4 font-display text-xl font-semibold capitalize tracking-tight">{month}</h2>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((e) => <li key={e.slug}><EventCard e={e} /></li>)}
              </ul>
            </section>
          ))}
        </div>
      )}
    </Page>
  );
}

import type { Metadata } from "next";
import { Icon } from "@/components/Icon";
import { btn, Page, PageTitle } from "@/components/ui";
import { api } from "@/lib/api";
import { areaVars, SECTION_AREA } from "@/lib/areas";

export const metadata: Metadata = { title: "Localização", description: "Endereços da Praça de Esportes Tabajaras e da Sede Social, em Volta Redonda." };
export const revalidate = 300;

export default async function LocationPage() {
  const s = await api.settings();
  return (
    <Page>
      <PageTitle title="Localização" icon="pin" area={SECTION_AREA.localizacao}>Endereços e horários do Clube em Volta Redonda.</PageTitle>
      <ul className="grid gap-4 md:grid-cols-2">
        {s.units.map((u) => (
          <li key={u.cnpj} className="flex flex-col gap-3 rounded-card bg-surface p-5 shadow-card" style={areaVars(SECTION_AREA.localizacao)}>
            <span className="flex size-11 items-center justify-center rounded-2xl bg-area text-area-ink"><Icon name="pin" className="size-6" /></span>
            <h2 className="font-display text-xl font-semibold tracking-tight">{u.name}</h2>
            <p className="text-ink-2">{u.address}<br />CEP <span className="font-mono">{u.cep}</span></p>
            <a href={u.mapUrl} target="_blank" rel="noopener" className={`${btn.primary} mt-auto self-start`}>Abrir no mapa <Icon name="external" className="size-4" /></a>
          </li>
        ))}
      </ul>
      <section aria-labelledby="h-horas" className="mt-10">
        <h2 id="h-horas" className="mb-4 font-display text-xl font-semibold tracking-tight">Horários</h2>
        <ul className="grid gap-4 sm:grid-cols-3">
          {s.hours.map((h) => (
            <li key={h.label} className="rounded-card bg-surface p-5 shadow-card">
              <h3 className="font-bold">{h.label}</h3>
              <ul className="mt-1 space-y-1 text-sm text-ink-2">{h.lines.map((l) => <li key={l}>{l}</li>)}</ul>
            </li>
          ))}
        </ul>
      </section>
    </Page>
  );
}

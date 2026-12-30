import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { SearchForm } from "@/components/SearchForm";
import { EmptyState, Page, PageTitle } from "@/components/ui";
import { api } from "@/lib/api";
import { SECTION_AREA } from "@/lib/areas";
import { normalize } from "@/lib/text";

export const metadata: Metadata = { title: "Dúvidas frequentes", description: "Carteirinha, mensalidade, escolinhas, visitantes e aluguel de espaços." };
type Props = { searchParams: Promise<{ q?: string }> };

export default async function FaqPage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const words = normalize(q).split(/\s+/).filter(Boolean);
  const items = (await api.faq()).filter((f) => words.every((w) => normalize(`${f.question} ${f.answer}`).includes(w)));
  return (
    <Page narrow>
      <PageTitle title="Dúvidas frequentes" icon="info" area={SECTION_AREA.clube}>
        Não achou a resposta? <Link href="/contato" className="font-bold text-grena-ink hover:underline">Fale conosco</Link>.
      </PageTitle>
      <div className="mb-6"><SearchForm action="/duvidas" label="Buscar dúvida" q={q} /></div>
      {items.length === 0 ? (
        <EmptyState>Nenhuma dúvida encontrada. <Link href="/duvidas" className="font-bold text-grena-ink hover:underline">Ver todas</Link></EmptyState>
      ) : (
        <div key={q} className="divide-y divide-line overflow-hidden rounded-card bg-surface shadow-card">
          {items.map((f) => (
            <details key={f.id} className="group" open={!!q && items.length <= 3}>
              <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-3 font-bold hover:bg-subtle [&::-webkit-details-marker]:hidden">
                {f.question}
                <Icon name="chevron-down" className="ml-auto size-5 shrink-0 text-ink-3 group-open:rotate-180" />
              </summary>
              <p className="max-w-[65ch] whitespace-pre-line px-4 pb-5 text-ink-2">{f.answer}</p>
            </details>
          ))}
        </div>
      )}
    </Page>
  );
}

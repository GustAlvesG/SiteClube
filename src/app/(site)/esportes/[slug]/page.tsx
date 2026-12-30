import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { EmptyState, Media, Page, PageTitle, Pill } from "@/components/ui";
import { RichText } from "@/components/RichText";
import { api } from "@/lib/api";
import { SECTION_AREA } from "@/lib/areas";
import { formatMoney } from "@/lib/format";

export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await api.sports()).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await api.sport((await params).slug);
  return s ? { title: s.name, description: s.summary || `Turmas, horários e valores de ${s.name} no Clube dos Funcionários.` } : {};
}

/**
 * Turmas e valores em tabela (comparar linhas importa). No celular cada linha vira um bloco
 * com rótulos (data-label), sem rolagem lateral.
 */
const th = "label-section px-4 py-3 text-left";
const td = "block px-4 py-1 before:mr-2 before:font-bold before:text-ink-3 before:content-[attr(data-label)] md:table-cell md:py-3 md:before:content-none";

export default async function SportPage({ params }: Props) {
  const [s, settings] = await Promise.all([api.sport((await params).slug), api.settings()]);
  if (!s) notFound();

  return (
    <Page>
      <PageTitle title={s.name} icon={s.icon} area={SECTION_AREA.esportes} back={{ href: "/esportes", label: "Esportes" }}>
        {s.summary}
      </PageTitle>

      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="flex min-w-0 flex-col gap-8">
          {s.details && <div className="rounded-card bg-surface p-5 shadow-card sm:p-6"><RichText html={s.details} /></div>}
          {(s.classes.length > 0 || !s.details) && <section aria-labelledby="h-turmas">
            <h2 id="h-turmas" className="mb-3 font-display text-xl font-semibold tracking-tight">Turmas e horários</h2>
            {s.classes.length === 0 ? <EmptyState icon="clock">Consulte os horários na secretaria{settings.whatsapp ? " ou pelo WhatsApp" : ""}.</EmptyState> : (
            <div className="overflow-hidden rounded-card bg-surface shadow-card">
              <table className="w-full text-sm">
                <thead className="hidden border-b border-line md:table-header-group">
                  <tr><th className={th}>Dia</th><th className={th}>Horário</th><th className={th}>Idade</th><th className={th}>Professor</th><th className={th}>Local</th></tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {s.classes.map((c, i) => (
                    <tr key={i} className="block py-3 hover:bg-subtle md:table-row md:py-0">
                      <td data-label="Dia" className={`${td} font-bold md:font-normal`}>{c.day}</td>
                      <td data-label="Horário" className={`${td} font-mono tabular`}>{c.time}</td>
                      <td data-label="Idade" className={td}>{c.ages}</td>
                      <td data-label="Professor" className={td}>{c.teacher}</td>
                      <td data-label="Local" className={`${td} text-ink-2`}>{c.place}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            )}
          </section>}

          {s.prices.length > 0 && <section aria-labelledby="h-valores">
            <h2 id="h-valores" className="mb-3 font-display text-xl font-semibold tracking-tight">Valores</h2>
            <div className="overflow-hidden rounded-card bg-surface shadow-card">
              <table className="w-full text-sm">
                <thead className="hidden border-b border-line md:table-header-group">
                  <tr><th className={th}>Plano</th><th className={`${th} md:text-right`}>Sócio</th><th className={`${th} md:text-right`}>Não sócio</th><th className={`${th} md:text-right`}>Matrícula</th></tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {s.prices.map((p) => (
                    <tr key={p.label} className="block py-3 md:table-row md:py-0">
                      <td data-label="Plano" className={`${td} font-bold md:font-normal`}>{p.label}</td>
                      <td data-label="Sócio" className={`${td} font-mono tabular md:text-right`}>{formatMoney(p.member)}</td>
                      <td data-label="Não sócio" className={`${td} font-mono tabular md:text-right`}>{formatMoney(p.nonMember)}</td>
                      <td data-label="Matrícula" className={`${td} font-mono tabular md:text-right`}>{p.enrollment != null ? formatMoney(p.enrollment) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-ink-3">Valores mensais. Confirme vagas e documentos na secretaria antes da matrícula.</p>
          </section>}
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-32 lg:self-start">
          <div className="overflow-hidden rounded-card bg-surface shadow-card">
            <Media src={s.image?.url} alt={s.image?.alt} position={s.image?.focus} area={SECTION_AREA.esportes} icon={s.icon} ratio="short" />
            <div className="flex flex-col gap-3 p-4">
              {s.ages.length > 0 && <div className="flex flex-wrap gap-2">{s.ages.map((a) => <Pill key={a}>{a}</Pill>)}</div>}
              <h2 className="font-bold">Como se matricular</h2>
              <ol className="list-decimal space-y-1 pl-5 text-sm text-ink-2">
                <li>Escolha a turma e o horário.</li>
                <li>Vá à secretaria com documento com foto e carteirinha (sócios).</li>
                <li>Apresente atestado médico, quando exigido.</li>
              </ol>
              {settings.whatsapp && (
                <a href={`https://wa.me/55${settings.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener" className="press inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-grena px-5 text-sm font-bold text-white hover:bg-grena-hover">
                  <Icon name="chat" className="size-4" /> Tirar dúvidas no WhatsApp
                </a>
              )}
            </div>
          </div>
        </aside>
      </div>
    </Page>
  );
}

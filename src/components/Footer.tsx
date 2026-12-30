import Link from "next/link";
import type { Settings } from "@/lib/api/types";
import { PRIMARY, type NavGroup } from "@/lib/navigation";
import { Icon } from "./Icon";

/** Do menu completo, o que se repete no rodapé. */
const FOOTER = ["/o-clube/historia", "/duvidas", "/transparencia", "/projetos-cbc", "/contato", "/ouvidoria", "/localizacao"];

export function Footer({ settings, groups }: { settings: Settings; groups: NavGroup[] }) {
  return (
    <footer className="border-t border-line bg-surface pb-24 lg:pb-0">
      <div className="mx-auto grid max-w-page gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <section id="horarios" aria-labelledby="f-horarios" className="lg:col-span-2">
          <h2 id="f-horarios" className="label-section mb-3">Horários</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {settings.hours.map((h) => (
              <div key={h.label}>
                <h3 className="font-bold">{h.label}</h3>
                <ul className="mt-1 space-y-1 text-sm text-ink-2">
                  {h.lines.map((l) => <li key={l}>{l}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </section>
        <section aria-labelledby="f-contato">
          <h2 id="f-contato" className="label-section mb-3">Contato</h2>
          <ul className="text-sm">
            {settings.phones.map((p) => (
              <li key={p}><a href={`tel:${p.replace(/\D/g, "")}`} className="inline-flex min-h-11 items-center gap-2 font-mono hover:text-grena-ink"><Icon name="phone" className="size-4 text-ink-3" />{p}</a></li>
            ))}
            <li><a href={`mailto:${settings.email}`} className="inline-flex min-h-11 items-center gap-2 break-all hover:text-grena-ink"><Icon name="mail" className="size-4 shrink-0 text-ink-3" />{settings.email}</a></li>
          </ul>
          <ul className="mt-4 flex gap-2">
            {settings.social.map((s) => (
              <li key={s.url}><a href={s.url} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center rounded-full border border-line-strong px-4 text-sm font-bold hover:bg-subtle">{s.label}</a></li>
            ))}
          </ul>
        </section>
        <nav aria-label="Mapa do site">
          <h2 className="label-section mb-3">Navegue</h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
            {PRIMARY.map((i) => <li key={i.href}><Link href={i.href} className="inline-flex min-h-11 items-center hover:text-grena-ink">{i.label}</Link></li>)}
            {groups.flatMap((g) => g.items.filter((i) => FOOTER.includes(i.href))).map((i) => <li key={i.href}><Link href={i.href} className="inline-flex min-h-11 items-center hover:text-grena-ink">{i.label}</Link></li>)}
          </ul>
        </nav>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto grid max-w-page gap-4 px-4 py-6 text-xs text-ink-3 sm:px-6 md:grid-cols-2">
          {settings.units.map((u) => (
            <p key={u.cnpj}>
              <strong className="text-ink-2">{u.name}</strong><br />
              {u.address}, CEP <span className="font-mono">{u.cep}</span><br />
              CNPJ <span className="font-mono">{u.cnpj}</span>
            </p>
          ))}
        </div>
      </div>
    </footer>
  );
}

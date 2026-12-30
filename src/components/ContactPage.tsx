import Link from "next/link";
import type { ReactNode } from "react";
import { api } from "@/lib/api";
import { SECTION_AREA } from "@/lib/areas";
import { ContactForm } from "./ContactForm";
import { Icon } from "./Icon";
import { Page, PageTitle } from "./ui";

/** Fale Conosco e Ouvidoria: mesmo formulário, canais separados no painel. */
export async function ContactPage({ kind, title, icon, children }: { kind: "contato" | "ouvidoria"; title: string; icon: string; children: ReactNode }) {
  const s = await api.settings();
  const row = "inline-flex min-h-11 items-center gap-3 hover:text-grena-ink";
  return (
    <Page>
      <PageTitle title={title} icon={icon} area={SECTION_AREA.contato}>{children}</PageTitle>
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <ContactForm kind={kind} />
        <aside className="self-start rounded-card bg-surface p-5 shadow-card">
          <h2 className="mb-2 font-bold">Outros canais</h2>
          <ul>
            {s.phones.map((p) => <li key={p}><a href={`tel:+55${p.replace(/\D/g, "")}`} className={`${row} font-mono`}><Icon name="phone" className="size-5 text-ink-3" />{p}</a></li>)}
            {s.whatsapp && <li><a href={`https://wa.me/55${s.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener" className={row}><Icon name="chat" className="size-5 text-ink-3" />WhatsApp</a></li>}
            <li><a href={`mailto:${s.email}`} className={`${row} break-all`}><Icon name="mail" className="size-5 shrink-0 text-ink-3" />{s.email}</a></li>
            <li><Link href="/localizacao" className={row}><Icon name="pin" className="size-5 text-ink-3" />Endereços e horários</Link></li>
            <li><Link href="/duvidas" className={row}><Icon name="info" className="size-5 text-ink-3" />Dúvidas frequentes</Link></li>
          </ul>
        </aside>
      </div>
    </Page>
  );
}

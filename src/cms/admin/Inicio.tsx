import Link from "next/link";
import type { AdminViewServerProps, CollectionSlug } from "payload";
import { Icon } from "@/components/Icon";
import { upcomingEvents } from "@/lib/cms/where";
import { formatDateTime } from "@/lib/format";
import { PREVIEWABLE } from "../preview";
import { comBase } from "@/socio/utils/base-path";

const ACTIONS = [
  { href: "/admin/collections/news/create", icon: "news", label: "Nova notícia", area: "info" },
  { href: "/admin/collections/events/create", icon: "calendar", label: "Novo evento", area: "freela" },
  { href: "/admin/collections/galleries/create", icon: "image", label: "Enviar fotos", area: "externos" },
  { href: "/admin/collections/documents/create", icon: "doc", label: "Novo documento", area: "cartao" },
  { href: "/admin/collections/highlights", icon: "star", label: "Destaques da home", area: "inicio" },
  { href: "/admin/globals/site-settings", icon: "clock", label: "Horários e contatos", area: "portaria" },
];
const KIND = { contato: "Fale conosco", ouvidoria: "Ouvidoria" };

const rtf = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" });
const ago = (iso: string) => {
  const min = Math.round((new Date(iso).getTime() - Date.now()) / 60000);
  if (min > -1) return "agora";
  if (min > -60) return rtf.format(min, "minute");
  return min > -1440 ? rtf.format(Math.round(min / 60), "hour") : rtf.format(Math.round(min / 1440), "day");
};

type Row = { href: string; title: string; meta: string };
function Block({ title, all, empty, rows, count }: { title: string; all?: string; empty: string; rows: Row[]; count?: number }) {
  return (
    <section className="cf-block">
      <header>
        <h2>{title}{!!count && <span className="cf-count">{count}</span>}</h2>
        {all && <Link href={all}>Ver tudo</Link>}
      </header>
      {rows.length ? (
        <ul>{rows.map((r) => <li key={r.href}><Link href={r.href}><strong>{r.title}</strong><small>{r.meta}</small></Link></li>)}</ul>
      ) : <p>{empty}</p>}
    </section>
  );
}

/** Tela inicial do painel. Mensagem aparece só com protocolo, canal e data: o nome e o relato ficam dentro dela (LGPD). */
export async function Inicio({ initPageResult }: AdminViewServerProps) {
  const { req } = initPageResult;
  const { payload, user } = req;
  const as = { user, overrideAccess: false, depth: 0 } as const;

  const [messages, events, ...drafts] = await Promise.all([
    payload.find({ ...as, collection: "messages", where: { status: { equals: "nova" } }, sort: "-createdAt", limit: 5, select: { protocol: true, kind: true, createdAt: true } }),
    payload.find({ ...as, collection: "events", where: { and: [{ _status: { equals: "published" } }, upcomingEvents()] }, sort: "startsAt", limit: 5, select: { title: true, startsAt: true, place: true } }),
    // draft: true olha a última versão: pega o que nunca foi publicado e o publicado com alteração pendente.
    ...PREVIEWABLE.map(async (slug) => {
      const { docs } = await payload.find({ ...as, collection: slug as CollectionSlug, draft: true, where: { _status: { equals: "draft" } }, sort: "-updatedAt", limit: 6 });
      const label = String(payload.collections[slug as CollectionSlug].config.labels.singular);
      return (docs as { id: number; title?: string; name?: string; updatedAt: string }[]).map((d) => ({
        at: d.updatedAt, href: `/admin/collections/${slug}/${d.id}`, title: d.title || d.name || "Sem título", meta: `${label} · editado ${ago(d.updatedAt)}`,
      }));
    }),
  ]);

  const name = user && "name" in user ? String(user.name).split(" ")[0] : "";
  return (
    <div className="cf-inicio gutter--left gutter--right">
      <header className="cf-hello">
        <h1>Olá{name && `, ${name}`}</h1>
        <a href={comBase("/previa/sair")} target="_blank" rel="noopener">Abrir o site <Icon name="external" className="cf-icon cf-icon--small" /></a>
      </header>

      <nav aria-label="Atalhos">
        <ul className="cf-actions">
          {ACTIONS.map((a) => (
            <li key={a.href}><Link href={a.href}><span className={`cf-badge cf-badge--${a.area}`}><Icon name={a.icon} className="cf-icon" /></span>{a.label}</Link></li>
          ))}
        </ul>
      </nav>

      <div className="cf-blocks">
        <Block title="Mensagens novas" count={messages.totalDocs} all="/admin/collections/messages" empty="Nenhuma mensagem esperando resposta."
          rows={messages.docs.map((m) => ({ href: `/admin/collections/messages/${m.id}`, title: KIND[m.kind], meta: `${m.protocol} · ${ago(m.createdAt)}` }))} />
        <Block title="Rascunhos" empty="Nada parado: tudo o que foi escrito está publicado."
          rows={drafts.flat().sort((a, b) => b.at.localeCompare(a.at)).slice(0, 6)} />
        <Block title="Próximos eventos" all="/admin/collections/events" empty="Nenhum evento na agenda do site."
          rows={events.docs.map((e) => ({ href: `/admin/collections/events/${e.id}`, title: e.title, meta: `${formatDateTime(e.startsAt)} · ${e.place}` }))} />
      </div>
    </div>
  );
}

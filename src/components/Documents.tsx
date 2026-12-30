import { Icon } from "@/components/Icon";
import { formatSize } from "@/lib/format";
import { groupDocs } from "@/lib/documents";
import type { Doc } from "@/lib/api/types";

/** Documentos agrupados (ano ou edital) em blocos que abrem e fecham sem JavaScript. O primeiro já vem aberto. */
export function DocumentGroups({ docs, openAll = false }: { docs: Doc[]; openAll?: boolean }) {
  return (
    <div className="flex flex-col gap-3">
      {groupDocs(docs).map(([label, list], i) => (
        <details key={label} open={openAll || i === 0} className="group rounded-card bg-surface shadow-card">
          <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 rounded-card px-4 font-bold hover:bg-subtle [&::-webkit-details-marker]:hidden">
            <span className={/^\d{4}$/.test(label) ? "font-mono" : ""}>{label}</span>
            <span className="text-sm font-normal text-ink-3">{list.length} {list.length === 1 ? "documento" : "documentos"}</span>
            <Icon name="chevron-down" className="ml-auto size-5 shrink-0 text-ink-3 group-open:rotate-180" />
          </summary>
          <DocumentList docs={list} />
        </details>
      ))}
    </div>
  );
}

export function DocumentList({ docs }: { docs: Doc[] }) {
  return (
    <ul className="divide-y divide-line border-t border-line">
      {docs.map((d) => (
        <li key={d.id}>
          <a href={d.url} target="_blank" rel="noopener" className="flex min-h-12 items-center gap-3 px-4 py-3 text-sm hover:bg-subtle hover:text-grena-ink">
            <Icon name="doc" className="size-5 shrink-0 text-ink-3" />
            <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{d.title}</span>
            <span className="shrink-0 font-mono text-xs text-ink-3">PDF{d.size ? ` ${formatSize(d.size)}` : ""}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

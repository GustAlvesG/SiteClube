import type { Doc } from "@/lib/api/types";
import { normalize } from "./text";

/** Tipos de documento, na ordem dos filtros. Usado no painel (cadastro) e em /transparencia. */
export const DOC_TYPES = {
  balancete: "Balancetes mensais",
  balanco: "Balanço patrimonial",
  parecer: "Parecer da Comissão Fiscal",
  aprovacao: "Aprovação de contas",
  relatorio: "Relatório financeiro",
  orcamento: "Orçamentos",
  atas: "Documentos e atas",
  cbc: "Projetos CBC",
  revista: "Revista Informa Clube",
} as const;
export type DocType = keyof typeof DOC_TYPES;
export const isDocType = (t: string | undefined): t is DocType => !!t && Object.hasOwn(DOC_TYPES, t);

/** Mais recente primeiro; sem ano vai para o fim, na ordem do cadastro. */
export const sortDocs = (docs: Doc[]) =>
  docs.map((d, i) => [d, i] as const)
    .sort(([a, i], [b, j]) => (b.year ?? 0) - (a.year ?? 0) || (b.month ?? 0) - (a.month ?? 0) || i - j)
    .map(([d]) => d);

export function filterDocs(docs: Doc[], o: { type?: string; year?: number; q?: string }) {
  const words = normalize(o.q ?? "").split(/\s+/).filter(Boolean);
  return docs.filter((d) => {
    if (o.type && d.type !== o.type) return false;
    if (o.year && d.year !== o.year) return false;
    const text = normalize(`${d.title} ${DOC_TYPES[d.type]} ${d.group ?? ""} ${d.year ?? ""}`);
    return words.every((w) => text.includes(w));
  });
}

/** Agrupa mantendo a ordem: por edital nos Projetos CBC, por ano nos demais. */
export function groupDocs(docs: Doc[]): [string, Doc[]][] {
  const m = new Map<string, Doc[]>();
  for (const d of docs) {
    const k = d.type === "cbc" ? d.group || "Outros" : d.year ? String(d.year) : "Sem ano";
    m.set(k, [...(m.get(k) ?? []), d]);
  }
  return [...m];
}

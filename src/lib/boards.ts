import type { Person } from "@/lib/api/types";
import { normalize } from "@/lib/text";

/**
 * Os poderes do Clube: cada um é uma aba de /administracao/poderes-do-clube, dividida em grupos.
 * A chave do grupo é gravada no cadastro da pessoa (src/cms/collections/poderes.ts). Grupo novo: uma linha aqui
 * mais migração (é um `enum` no banco); poder novo ganha também o campo de texto em `BoardTexts`.
 */
export const BOARDS = [
  { slug: "grande-conselho", title: "Grande Conselho", groups: [
    { key: "grande-conselheiro", title: "Grandes conselheiros", one: "Grande conselheiro" },
    { key: "grande-conselho-nato", title: "Membros natos", one: "Membro nato do Grande Conselho" },
    { key: "grande-conselho-temporario", title: "Membros temporários", one: "Membro temporário do Grande Conselho" },
  ] },
  { slug: "conselho-deliberativo", title: "Conselho Deliberativo", groups: [
    { key: "conselheiro", title: "Conselheiros", one: "Conselheiro (Conselho Deliberativo)" },
    { key: "conselho-nato", title: "Membros natos", one: "Membro nato do Conselho Deliberativo" },
  ] },
  { slug: "diretoria", title: "Diretoria", groups: [
    { key: "diretor", title: "Diretores", one: "Diretor" },
    { key: "subdiretor", title: "Subdiretores", one: "Subdiretor" },
  ] },
  { slug: "comissao-fiscal", title: "Comissão Fiscal", groups: [{ key: "comissao-fiscal", title: "Membros", one: "Comissão Fiscal" }] },
  { slug: "ex-presidentes", title: "Ex-presidentes", groups: [{ key: "ex-presidente", title: "Ex-presidentes", one: "Ex-presidente" }] },
  { slug: "benemeritos", title: "Beneméritos", groups: [{ key: "benemerito", title: "Beneméritos", one: "Benemérito" }] },
] as const;

export type Board = (typeof BOARDS)[number];
export type BoardSlug = Board["slug"];
export type GroupKey = Board["groups"][number]["key"];

export const BOARDS_PATH = "/administracao/poderes-do-clube";
/** O primeiro poder abre no endereço da própria página. */
export const boardHref = (slug: BoardSlug) => (slug === BOARDS[0].slug ? BOARDS_PATH : `${BOARDS_PATH}/${slug}`);
export const findBoard = (slug: string): Board | undefined => BOARDS.find((b) => b.slug === slug);
export const boardOf = (group: string): Board | undefined => BOARDS.find((b) => b.groups.some((g) => g.key === group));

export const GROUPS = BOARDS.flatMap((b) => b.groups as readonly { key: GroupKey; title: string; one: string }[]);
export const GROUP_KEYS = GROUPS.map((g) => g.key) as [GroupKey, ...GroupKey[]];
export const groupLabel = (key: string) => GROUPS.find((g) => g.key === key)?.one ?? key;

export type Member = Omit<Person, "roles"> & Omit<Person["roles"][number], "group">;

/** 0 = presidente, 1 = vice, 2 = os demais. */
export const rank = (role?: string | null) => {
  const r = normalize(role ?? "").trim();
  return /^president[ea]$/.test(r) ? 0 : /^vice[- ]president[ea]$/.test(r) ? 1 : 2;
};
const byName = (a: Member, b: Member) => a.name.localeCompare(b.name, "pt-BR");

/** Pessoas de um grupo: presidente, vice e os demais por nome; Comissão Fiscal por cargo (efetivo antes de suplente); ex-presidentes por mandato. */
export function members(people: Person[], group: GroupKey): Member[] {
  const list = people.flatMap(({ roles, ...p }) => roles.filter((r) => r.group === group).map(({ role, from, to }) => ({ ...p, role, from, to })));
  if (group === "ex-presidente") return list.sort((a, b) => (a.from ?? 0) - (b.from ?? 0) || byName(a, b));
  const fiscal = group === "comissao-fiscal";
  return list.sort((a, b) => rank(a.role) - rank(b.role) || (fiscal ? (a.role ?? "").localeCompare(b.role ?? "", "pt-BR") : 0) || byName(a, b));
}

/** "2021–2025"; mandato sem fim informado: "Desde 2021". */
export const period = ({ from, to }: { from?: number | null; to?: number | null }) => (from ? (to ? (to === from ? `${from}` : `${from}–${to}`) : `Desde ${from}`) : null);

/** Substituto de quem não tem foto: primeira letra do primeiro e do último nome. */
export const initials = (name: string) => {
  const w = name.trim().split(/\s+/);
  return ((w[0]?.[0] ?? "") + (w.length > 1 ? w[w.length - 1][0] : "")).toUpperCase();
};

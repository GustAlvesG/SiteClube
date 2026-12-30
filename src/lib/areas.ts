import type { CSSProperties } from "react";

/** Chaves de cor de módulo (identidade v4). Seção do site → chave em SECTION_AREA. */
export const AREAS = ["portaria", "reservas", "externos", "freela", "placar", "lara", "info", "compras", "cartao", "inicio"] as const;
/** Cores dos serviços do sócio. Fora de AREAS de propósito: AREAS também é a lista de cores do painel (enum no banco). */
export const SERVICE_AREAS = ["quadras", "social", "replay", "luz", "torneios", "ingressos", "perfil", "painel"] as const;
export type Area = (typeof AREAS)[number] | (typeof SERVICE_AREAS)[number];
export const DEFAULT_AREA: Area = "cartao";

export const SECTION_AREA = {
  inicio: "inicio",
  esportes: "reservas",
  noticias: "info",
  fotos: "externos",
  eventos: "freela",
  clube: "compras",
  administracao: "cartao",
  cbc: "placar",
  contato: "lara",
  localizacao: "portaria",
  quadras: "quadras",
  ingressos: "ingressos",
  servicos: "perfil",
} as const satisfies Record<string, Area>;

/** Define --c/--ci para os filhos usarem `bg-area` e `text-area-ink`. Nunca monte classe por variável. */
export function areaVars(area: string | undefined): CSSProperties {
  const a = ([...AREAS, ...SERVICE_AREAS] as readonly string[]).includes(area ?? "") ? area : DEFAULT_AREA;
  return { ["--c" as string]: `var(--a-${a})`, ["--ci" as string]: `var(--a-${a}-ink)` } as CSSProperties;
}

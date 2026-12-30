import type { CSSProperties } from "react";

/** Chaves de cor de módulo (identidade v4). Seção do site → chave em SECTION_AREA. */
export const AREAS = ["portaria", "reservas", "externos", "freela", "placar", "lara", "info", "compras", "cartao", "inicio"] as const;
export type Area = (typeof AREAS)[number];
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
} as const satisfies Record<string, Area>;

/** Define --c/--ci para os filhos usarem `bg-area` e `text-area-ink`. Nunca monte classe por variável. */
export function areaVars(area: string | undefined): CSSProperties {
  const a = (AREAS as readonly string[]).includes(area ?? "") ? area : DEFAULT_AREA;
  return { ["--c" as string]: `var(--a-${a})`, ["--ci" as string]: `var(--a-${a}-ink)` } as CSSProperties;
}

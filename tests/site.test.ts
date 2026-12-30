import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { api } from "@/lib/api";
import { areaVars } from "@/lib/areas";

describe("camada de dados (mock)", () => {
  it("busca de notícias ignora acentos e caixa", async () => {
    expect((await api.news({ q: "eleicao" })).total).toBe(1);
    expect((await api.news({ q: "CONSELHO deliberativo" })).total).toBe(2);
  });
  it("filtra por categoria e pagina com 9 itens", async () => {
    expect((await api.news({ category: "esportes" })).items.every((n) => n.category.slug === "esportes")).toBe(true);
    const p1 = await api.news();
    expect(p1.items).toHaveLength(9);
    expect(p1.pages).toBe(2);
  });
  it("tem as 21 modalidades, todas com turmas e valores", async () => {
    const s = await api.sports();
    expect(s).toHaveLength(21);
    expect(s.every((x) => x.classes.length > 0 && x.prices.length > 0)).toBe(true);
  });
  it("agenda vem em ordem de data e só com eventos que não terminaram", async () => {
    const e = await api.events({ from: "2026-11-13T00:00:00-03:00" });
    expect(e.map((x) => x.startsAt)).toEqual([...e.map((x) => x.startsAt)].sort());
    expect(e.some((x) => x.slug === "oktoberpet-2026")).toBe(false);
    expect(await api.event("oktoberpet-2026")).not.toBeNull();
  });
});

describe("identidade visual", () => {
  it("chave de módulo desconhecida cai em cartao", () => {
    expect(areaVars("nao-existe")).toMatchObject({ "--c": "var(--a-cartao)" });
  });

  // Serviços do sócio: cores por módulo CSS e bandeiras de cartão em hex (docs/resumo-modulos/Serviços do sócio.md).
  const socio = (f: string) => /[\\/](socio|\(servicos\)|\(avulso\)|pages)[\\/]/.test(f);

  const files = (dir: string): string[] =>
    readdirSync(dir).flatMap((f) => {
      const p = path.join(dir, f);
      return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(p) ? [p] : [];
    });

  it("movimento: só propriedades baratas, sem loop e com prefers-reduced-motion", () => {
    const src = path.resolve(__dirname, "../src");
    const css = readFileSync(path.join(src, "app/(site)/globals.css"), "utf8");
    expect(css).toMatch(/prefers-reduced-motion:\s*reduce/);
    expect(css).not.toMatch(/animation:[^;]*infinite/);
    expect(css).not.toMatch(/transition(-property)?:[^;]*\b(width|height|top|left|margin|padding)\b/);
    for (const f of files(src)) {
      const code = readFileSync(f, "utf8");
      // transition-all anima largura/altura sem querer; animate-pulse/ping são chamarizes em loop.
      expect(code, f).not.toMatch(/\btransition-all\b|\banimate-(pulse|ping|bounce|spin)\b/);
    }
  });

  it("sem paleta antiga do Tailwind, sem dark: e sem hex fixo nos componentes", () => {
    const src = path.resolve(__dirname, "../src");
    for (const f of files(src).filter((f) => !socio(f) && !f.includes("fixtures") && !/layout\.tsx$|[\\/]theme\.ts$/.test(f))) {
      const code = readFileSync(f, "utf8");
      expect(code, f).not.toMatch(/\b(?:bg|text|border|from|to|via)-(?:gray|slate|zinc|indigo|red|green|amber|blue|yellow)-\d{2,3}\b/);
      expect(code, f).not.toMatch(/\bdark:/);
      expect(code, f).not.toMatch(/#[0-9a-fA-F]{6}\b/);
    }
  });
});

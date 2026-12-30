import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { textField } from "@/cms/collections/poderes";
import poderes from "@/cms/conteudo/poderes.json";
import textos from "@/cms/conteudo/poderes-textos.json";
import { toLexical, type Block } from "@/cms/lexical";
import { api } from "@/lib/api";
import { boardHref, BOARDS, GROUP_KEYS, initials, members, period, rank } from "@/lib/boards";

describe("poderes do Clube", () => {
  it("presidente e vice primeiro, os demais por nome", async () => {
    expect(members(await api.people(), "diretor").map((m) => m.name)).toEqual(["Zélia Exemplo", "Bruno Exemplo", "Ana Exemplo"]);
  });
  it("Comissão Fiscal: efetivo antes de suplente", async () => {
    expect(members(await api.people(), "comissao-fiscal").map((m) => m.role)).toEqual(["Membro efetivo", "Membro suplente"]);
  });
  it("ex-presidentes por mandato, com a marca de falecimento", async () => {
    expect(members(await api.people(), "ex-presidente").map((m) => [period(m), m.inMemoriam])).toEqual([["1942–1944", false], ["1950–1952", true]]);
  });
  it("subdiretores ficam na aba Diretoria", () => {
    expect(BOARDS.find((b) => b.slug === "diretoria")!.groups.map((g) => g.key)).toEqual(["diretor", "subdiretor"]);
  });
  it("destaque só para presidente e vice", () => {
    expect(["Presidente", "presidenta", "Vice-Presidente", "Vice presidente", "Diretor Social", null].map(rank)).toEqual([0, 0, 1, 1, 2, 2]);
  });
  it("período, iniciais e endereço", () => {
    expect([period({ from: 2021 }), period({ from: 2021, to: 2021 }), period({})]).toEqual(["Desde 2021", "2021", null]);
    expect([initials("Ana Paula dos Santos"), initials("Ana")]).toEqual(["AS", "A"]);
    expect(boardHref("grande-conselho")).toBe("/administracao/poderes-do-clube");
  });
  it("carga: grupos conhecidos, mandato em todo ex-presidente, foto no lugar e ninguém repetido", () => {
    expect(new Set(poderes.map((p) => p.name)).size).toBe(poderes.length);
    for (const p of poderes) {
      expect(existsSync(path.resolve("src/cms/conteudo/poderes", p.photo)), p.photo).toBe(true);
      for (const r of p.roles as { group: string; from?: number; to?: number }[]) {
        expect(GROUP_KEYS).toContain(r.group);
        if (r.group === "ex-presidente") expect(r.from! <= r.to!, p.name).toBe(true);
      }
    }
    const fields = [...BOARDS.map((b) => textField(b.slug)), "footer"];
    for (const [k, v] of Object.entries(textos)) { expect(fields).toContain(k); expect(() => toLexical(v as Block[])).not.toThrow(); }
  });
});

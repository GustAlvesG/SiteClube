import { describe, expect, it } from "vitest";
import { localPath, publicPath } from "@/lib/publicPath";

describe("endereço público de um item do painel", () => {
  it("segue as rotas do site", () => {
    expect(publicPath("news", { slug: "a" })).toBe("/noticias/a");
    expect(publicPath("pages", { slug: "historia", section: "o-clube" })).toBe("/o-clube/historia");
    expect(publicPath("highlights", {})).toBe("/");
    expect(publicPath("people", { roles: [{ group: "subdiretor" }] })).toBe("/administracao/poderes-do-clube/diretoria");
    expect(publicPath("people", { roles: [{ group: "grande-conselheiro" }] })).toBe("/administracao/poderes-do-clube");
    expect(publicPath("people", {})).toBeNull();
  });
  it("é nulo sem endereço ou sem página", () => {
    expect(publicPath("events", {})).toBeNull();
    expect(publicPath("messages", { slug: "a" })).toBeNull();
  });
  it("sair da prévia só leva a caminhos do site", () => {
    expect(localPath("/noticias/abc-1")).toBe("/noticias/abc-1");
    for (const p of [null, "https://x.com", "//x.com", "/\\x.com", "/a//b", "javascript:alert(1)"]) expect(localPath(p)).toBe("/");
  });
});

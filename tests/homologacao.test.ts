import { afterEach, describe, expect, it, vi } from "vitest";

/** O prefixo é lido quando o módulo carrega, como no build: cada caso carrega de novo. */
async function com(base: string) {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_BASE_PATH", base);
  return { ...(await import("@/socio/utils/base-path")), ...(await import("@/lib/richText")), ...(await import("@/cms/preview")) };
}
afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });

describe("homologação em /homolog", () => {
  it("prefixa uma vez só e não toca em endereço de fora", async () => {
    const { comBase, comBaseUmaVez } = await com("/homolog");
    expect(comBase("/")).toBe("/homolog");
    expect(comBaseUmaVez("/images/a.jpg")).toBe("/homolog/images/a.jpg");
    expect(comBaseUmaVez("/homolog/api/media/file/a.jpg")).toBe("/homolog/api/media/file/a.jpg");
    for (const fora of ["https://i.ytimg.com/a.jpg", "//example.com/a", "mailto:a@example.com", ""]) expect(comBaseUmaVez(fora)).toBe(fora);
  });
  it("link interno no texto do painel e prévia ficam na homologação", async () => {
    const { cleanHtml, livePreview } = await com("/homolog");
    expect(cleanHtml('<a href="/audio/hino.mp3">x</a>')).toContain('href="/homolog/audio/hino.mp3"');
    expect(cleanHtml('<a href="https://example.com/">x</a>')).toContain('href="https://example.com/"');
    expect((livePreview.url as (a: object) => string)({ data: { id: 3 }, collectionConfig: { slug: "news" } })).toBe("/homolog/previa?colecao=news&id=3");
  });
  it("na raiz nada muda", async () => {
    const { cleanHtml, comBase, comBaseUmaVez, EM_HOMOLOGACAO } = await com("");
    expect([EM_HOMOLOGACAO, comBase("/"), comBaseUmaVez("/images/a.jpg")]).toEqual([false, "/", "/images/a.jpg"]);
    expect(cleanHtml('<a href="/contato">x</a>')).toContain('href="/contato"');
  });
});

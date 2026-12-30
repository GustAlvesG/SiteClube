import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/lib/api";
import { mock } from "@/lib/api/mock";
import * as S from "@/lib/api/schemas";
import { classDays, eventEnd, formatDate } from "@/lib/format";
import { fillYears } from "@/lib/hero";
import { cleanHtml } from "@/lib/richText";

vi.mock("next/cache", () => ({ revalidateTag: vi.fn() }));

describe("contrato (docs/plano-integracao-api.md)", () => {
  it("as fixtures seguem exatamente o contrato", () => {
    expect(() => S.Hero.parse(mock.hero)).not.toThrow();
    expect(() => S.Highlight.array().parse(mock.highlights)).not.toThrow();
    expect(() => S.NewsCategory.array().parse(mock.categories)).not.toThrow();
    expect(() => S.News.array().parse(mock.news)).not.toThrow();
    expect(() => S.ClubEvent.array().parse(mock.events)).not.toThrow();
    expect(() => S.Gallery.array().parse(mock.galleries)).not.toThrow();
    expect(() => S.Sport.array().parse(mock.sports)).not.toThrow();
    expect(() => S.Settings.parse(mock.settings)).not.toThrow();
  });

  it("galeria ↔ evento e galeria ↔ notícias aparecem dos dois lados", async () => {
    const g = await api.gallery("oktoberpet-2026");
    expect(g?.event?.slug).toBe("oktoberpet-2026");
    expect(g?.news.map((n) => n.slug)).toContain("oktoberpet-comeca-nesta-sexta");
    expect((await api.event("oktoberpet-2026"))?.galleries.map((x) => x.slug)).toEqual(["oktoberpet-2026"]);
    expect((await api.newsItem("oktoberpet-comeca-nesta-sexta"))?.galleries.map((x) => x.slug)).toEqual(["oktoberpet-2026"]);
  });
});

describe("cliente HTTP (API_MODE=http)", () => {
  const fetchMock = vi.fn();
  beforeEach(() => {
    vi.stubEnv("API_MODE", "http");
    vi.stubEnv("API_URL", "https://backend.exemplo/api/");
    vi.stubEnv("API_TOKEN", "tok-123");
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

  it("envia o Token Bearer e etiqueta o cache", async () => {
    fetchMock.mockResolvedValueOnce(json(mock.highlights));
    expect(await api.highlights()).toEqual(mock.highlights);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://backend.exemplo/api/home/highlights");
    expect(init.headers.Authorization).toBe("Bearer tok-123");
    expect(init.next.tags).toEqual(["highlights"]);
  });

  it("404 em item vira null (página não encontrada)", async () => {
    fetchMock.mockResolvedValueOnce(json({ error: "not_found", message: "x" }, 404));
    expect(await api.newsItem("nao-existe")).toBeNull();
  });

  it("resposta fora do contrato vira erro com o nome do campo", async () => {
    fetchMock.mockResolvedValueOnce(json([{ ...mock.highlights[0], title: 42 }]));
    await expect(api.highlights()).rejects.toThrow(/0\.title/);
  });

  it("tenta de novo uma vez em erro 5xx", async () => {
    fetchMock.mockResolvedValueOnce(json({}, 502)).mockResolvedValueOnce(json(mock.settings));
    expect(await api.settings()).toEqual(mock.settings);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("sem API_URL ou API_TOKEN não chama nada", async () => {
    vi.stubEnv("API_TOKEN", "");
    await expect(api.hero()).rejects.toThrow(/API_TOKEN/);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("POST /api/revalidate", () => {
  const call = async (body: unknown, token?: string) => {
    const { POST } = await import("@/app/api/revalidate/route");
    return POST(new Request("http://site/api/revalidate", {
      method: "POST",
      headers: token ? { authorization: `Bearer ${token}` } : {},
      body: typeof body === "string" ? body : JSON.stringify(body),
    }));
  };
  beforeEach(() => vi.stubEnv("REVALIDATE_TOKEN", "segredo"));
  afterEach(() => vi.unstubAllEnvs());

  it("recusa token errado (401) e etiqueta desconhecida (400)", async () => {
    expect((await call({ tags: ["news"] }, "errado")).status).toBe(401);
    expect((await call({ tags: ["news"] })).status).toBe(401);
    expect((await call({ tags: ["qualquer"] }, "segredo")).status).toBe(400);
    expect((await call("nao é json", "segredo")).status).toBe(400);
  });
  it("aceita etiquetas do contrato (204)", async () => {
    const { revalidateTag } = await import("next/cache");
    expect((await call({ tags: ["news", "galleries"] }, "segredo")).status).toBe(204);
    expect(revalidateTag).toHaveBeenCalledWith("news");
  });
  it("sem REVALIDATE_TOKEN configurado responde 503", async () => {
    vi.stubEnv("REVALIDATE_TOKEN", "");
    expect((await call({ tags: ["news"] }, "")).status).toBe(503);
  });
});

describe("texto formatado das notícias", () => {
  it("mantém formatação e remove o que é perigoso ou foge da identidade", () => {
    const out = cleanHtml(
      '<h1>T</h1><p style="color:red" class="x" onclick="alert(1)"><b>negrito</b> <i>itálico</i> <a href="javascript:alert(1)">mal</a> <a href="https://site.com">bom</a></p><script>alert(1)</script><img src="http://inseguro/x.jpg">',
    );
    expect(out).toContain("<h2>T</h2>");
    expect(out).toContain("<strong>negrito</strong>");
    expect(out).toContain("<em>itálico</em>");
    expect(out).toContain('<a href="https://site.com" target="_blank" rel="noopener">bom</a>');
    expect(out).not.toMatch(/style=|class=|onclick|javascript:|<script|http:\/\/inseguro/);
  });
  it("só aceita iframe do YouTube, sempre sem cookies", () => {
    expect(cleanHtml('<iframe src="https://www.youtube.com/embed/abcdefghijk"></iframe>')).toContain("https://www.youtube-nocookie.com/embed/abcdefghijk");
    expect(cleanHtml('<iframe src="https://malicioso.com/x"></iframe>')).not.toContain("iframe");
  });
});

describe("ajudantes", () => {
  it("dias das turmas a partir de texto livre", () => {
    expect(classDays([{ day: "Segunda e Quarta" }, { day: "Sáb" }])).toEqual(["Segunda", "Quarta", "Sábado"]);
    expect(classDays([{ day: "seg/qua/sex" }])).toEqual(["Segunda", "Quarta", "Sexta"]);
    expect(classDays([{ day: "Quinta" }])).toEqual(["Quinta"]);
  });
  it("fim do evento: hora no mesmo dia, data e hora em outro dia", () => {
    expect(eventEnd("2026-11-20T21:00:00-03:00", "2026-11-20T23:30:00-03:00")).toBe("23h30");
    expect(eventEnd("2026-10-09T18:00:00-03:00", "2026-10-12T23:00:00-03:00")).toBe("12/10, 23h00");
    expect(eventEnd("2026-10-09T18:00:00-03:00", null)).toBeNull();
  });
  it("data sem hora não volta um dia por causa do fuso", () => {
    expect(formatDate("2026-10-12")).toBe("12/10/2026");
  });
  it("{anos} vira a idade do Clube", () => {
    expect(fillYears("{anos} anos")).toBe(`${new Date().getFullYear() - 1942} anos`);
  });
});

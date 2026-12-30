import { describe, expect, it } from "vitest";
import { api } from "@/lib/api";
import { mock } from "@/lib/api/mock";
import * as S from "@/lib/api/schemas";
import { classDays, eventEnd, formatDate } from "@/lib/format";
import { fillYears } from "@/lib/hero";
import { cleanHtml } from "@/lib/richText";

describe("formato dos dados (src/lib/api/schemas.ts)", () => {
  it("as fixtures seguem exatamente o formato", () => {
    expect(() => S.Hero.parse(mock.hero)).not.toThrow();
    expect(() => S.Highlight.array().parse(mock.highlights)).not.toThrow();
    expect(() => S.NewsCategory.array().parse(mock.categories)).not.toThrow();
    expect(() => S.News.array().parse(mock.news)).not.toThrow();
    expect(() => S.ClubEvent.array().parse(mock.events)).not.toThrow();
    expect(() => S.Gallery.array().parse(mock.galleries)).not.toThrow();
    expect(() => S.Sport.array().parse(mock.sports)).not.toThrow();
    expect(() => S.Settings.parse(mock.settings)).not.toThrow();
    expect(() => S.Page.array().parse(mock.pages)).not.toThrow();
    expect(() => S.Faq.array().parse(mock.faq)).not.toThrow();
    expect(() => S.Doc.array().parse(mock.documents)).not.toThrow();
  });

  it("galeria ↔ evento e galeria ↔ notícias aparecem dos dois lados", async () => {
    const g = await api.gallery("oktoberpet-2026");
    expect(g?.event?.slug).toBe("oktoberpet-2026");
    expect(g?.news.map((n) => n.slug)).toContain("oktoberpet-comeca-nesta-sexta");
    expect((await api.event("oktoberpet-2026"))?.galleries.map((x) => x.slug)).toEqual(["oktoberpet-2026"]);
    expect((await api.newsItem("oktoberpet-comeca-nesta-sexta"))?.galleries.map((x) => x.slug)).toEqual(["oktoberpet-2026"]);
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

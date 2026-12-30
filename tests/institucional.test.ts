import { describe, expect, it } from "vitest";
import documentos from "@/cms/conteudo/documentos.json";
import modalidades from "@/cms/conteudo/modalidades.json";
import paginas from "@/cms/conteudo/paginas.json";
import { inline, toLexical, type Block } from "@/cms/lexical";
import { api } from "@/lib/api";
import { ContactForm, newProtocol, rateLimiter } from "@/lib/contact";
import { DOC_TYPES, filterDocs, groupDocs } from "@/lib/documents";
import { formatSize } from "@/lib/format";
import { navGroups } from "@/lib/navigation";
import { slugify } from "@/lib/text";
import { youtubeId } from "@/lib/youtubeId";

describe("carga inicial", () => {
  it("todo o conteúdo usa só marcação conhecida pelo conversor", () => {
    for (const p of [...paginas, ...modalidades]) expect(() => toLexical(p.body as Block[]), p.slug).not.toThrow();
  });
  it("tem as 21 modalidades, com os endereços do site antigo", () => {
    expect(modalidades).toHaveLength(21);
    expect(modalidades.every((m) => slugify(m.slug) === m.slug && m.body.length > 0)).toBe(true);
  });
  it("documentos têm tipo conhecido e não se repetem", () => {
    expect(documentos.every((d) => d.type in DOC_TYPES)).toBe(true);
    expect(new Set(documentos.map((d) => `${d.type} ${d.legacyPath}`)).size).toBe(documentos.length);
  });
  it("converte negrito, quebra e link", () => {
    expect(inline('<strong>a &amp; b</strong><br><a href="/x">c</a>')).toMatchObject([
      { type: "text", text: "a & b", format: 1 }, { type: "linebreak" }, { type: "link", fields: { url: "/x" }, children: [{ text: "c", format: 0 }] },
    ]);
  });
});

describe("documentos", () => {
  it("vêm do mais recente ao mais antigo, sem ano no fim", async () => {
    expect((await api.documents()).map((d) => d.id)).toEqual(["2", "1", "3", "6", "4", "5"]);
  });
  it("busca todas as palavras, sem acento, em título, tipo, grupo e ano", async () => {
    const docs = await api.documents();
    expect(filterDocs(docs, { q: "marco 2024" }).map((d) => d.id)).toEqual(["3"]);
    expect(filterDocs(docs, { q: "edital contrato" }).map((d) => d.id)).toEqual(["4"]);
    expect(filterDocs(docs, { type: "balancete", year: 2025 })).toHaveLength(2);
  });
  it("agrupa por ano e, nos Projetos CBC, por edital", async () => {
    expect(groupDocs(await api.documents()).map(([k]) => k)).toEqual(["2025", "2024", "2023", "Edital 07", "Sem ano"]);
  });
  it("mostra o tamanho", () => {
    expect(formatSize(840_300)).toBe("840 KB");
    expect(formatSize(2_440_000)).toBe("2,4 MB");
  });
});

describe("menu e páginas", () => {
  it("página publicada entra no grupo da seção dela", async () => {
    const [servicos, clube, adm] = navGroups(await api.pages());
    expect(servicos.items.map((i) => i.href)).toEqual(expect.arrayContaining(["/quadras", "/ingressos", "/assinar"]));
    expect(clube.items[0]).toEqual({ label: "História do Clube", href: "/o-clube/historia" });
    expect(adm.items[0].href).toBe("/administracao/poderes-do-clube");
  });
  it("página só abre na seção certa", async () => {
    expect(await api.page("o-clube", "historia")).not.toBeNull();
    expect(await api.page("administracao", "historia")).toBeNull();
  });
});

describe("formulários", () => {
  const ok = { kind: "contato", member: "sim", registration: "", name: "Maria Silva", email: "maria@example.com", phone: "", message: "Gostaria de saber o horário.", consent: "on" };
  it("aceita o mínimo e devolve sócio como sim/não", () => {
    expect(ContactForm.parse(ok)).toMatchObject({ member: true, name: "Maria Silva" });
  });
  it("aponta cada campo errado em português", () => {
    const r = ContactForm.safeParse({ ...ok, member: "", name: "A", email: "x", phone: "123", message: "oi", consent: "" });
    expect(r.error?.issues.map((i) => i.path[0]).sort()).toEqual(["consent", "email", "member", "message", "name", "phone"]);
    expect(r.error?.issues.every((i) => !/invalid|expected|string/i.test(i.message))).toBe(true);
  });
  it("protocolo identifica o canal e o ano", () => {
    expect(newProtocol("ouvidoria", new Date("2027-03-01T12:00:00Z"))).toMatch(/^OUV-2027-[A-HJ-NP-Z2-9]{6}$/);
  });
  it("limita envios por endereço e libera depois da janela", () => {
    const allow = rateLimiter(2, 1000);
    expect([allow("a", 0), allow("a", 1), allow("a", 2), allow("b", 2), allow("a", 1500)]).toEqual([true, true, false, true, true]);
  });
});

describe("vídeo do YouTube", () => {
  it("reconhece os formatos de endereço e recusa outros sites", () => {
    for (const u of ["https://www.youtube.com/watch?v=abcdefghijk&t=3", "https://youtu.be/abcdefghijk", "https://www.youtube.com/shorts/abcdefghijk"]) expect(youtubeId(u)).toBe("abcdefghijk");
    expect(youtubeId("https://exemplo.com/watch?v=abcdefghijk")).toBeNull();
  });
});

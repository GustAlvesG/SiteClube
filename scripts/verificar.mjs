/**
 * Verificação de ponta a ponta (`npm run verificar`): usa o painel pela API e confere o resultado no site.
 * Precisa do site rodando em localhost com o banco local. Tudo o que cria, apaga no fim.
 *   VERIFICAR_EMAIL=... VERIFICAR_SENHA=... npm run verificar        (URL padrão: http://localhost:3123)
 */
import { readFileSync } from "node:fs";

const B = process.env.VERIFICAR_URL || "http://localhost:3123";
/** "/homolog" quando a URL traz o prefixo da homologação: os endereços que o site devolve também o trazem. */
const P0 = new URL(B).pathname.replace(/\/$/, "");
if (!["localhost", "127.0.0.1"].includes(new URL(B).hostname)) throw new Error("Só roda contra localhost: este script grava no banco.");

let failures = 0;
const check = (name, ok, extra = "") => { if (!ok) failures++; console.log(`${ok ? "ok   " : "FALHA"} ${name}${ok ? "" : ` ${extra}`}`); };
const get = async (u, o) => { const r = await fetch(B + (P0 ? u.replace(/^\/(?=\?|$)/, "") : u), { redirect: "manual", ...o }); return { s: r.status, t: await r.text(), l: r.headers.get("location"), h: r.headers }; };
const J = { "content-type": "application/json" };

for (let i = 0; ; i++) { try { await fetch(B + "/robots.txt"); break; } catch (e) { if (i > 60) throw e; await new Promise((r) => setTimeout(r, 500)); } }

/* ---------- Páginas públicas ---------- */
const PAGES = ["/", "/esportes", "/esportes/natacao", "/eventos", "/noticias", "/fotos", "/busca?q=natacao", "/o-clube/historia", "/o-clube/hino", "/administracao/poderes-do-clube", "/administracao/poderes-do-clube/conselho-deliberativo", "/administracao/poderes-do-clube/diretoria", "/administracao/poderes-do-clube/comissao-fiscal", "/administracao/poderes-do-clube/ex-presidentes", "/administracao/poderes-do-clube/benemeritos", "/transparencia", "/transparencia?tipo=atas", "/projetos-cbc", "/revista", "/duvidas", "/localizacao", "/contato", "/ouvidoria", "/sitemap.xml", "/robots.txt", "/audio/hino.mp3", "/ingressos", "/torneios", "/replay", "/login", "/assinar", "/aprovacao/login"];
await Promise.all(PAGES.map(async (p) => { const r = await get(p); check(`abre ${p}`, r.s === 200, r.s); }));
for (const [from, to] of [["/site/clube/historia", "/o-clube/historia"], ["/site/clube/faq", "/duvidas"], ["/site/noticias/12/teste", "/noticias/teste"], ["/site/administracao/documentos-e-atas", "/transparencia?tipo=atas"], ["/site/contato/ouvidoria", "/ouvidoria"], ["/site/administracao/poderes-do-clube", "/administracao/poderes-do-clube"], ["/administracao/poderes-do-clube/grande-conselho", "/administracao/poderes-do-clube"]]) {
  const r = await get(from); check(`endereço antigo ${from}`, r.s === 308 && r.l === P0 + to, `${r.s} ${r.l}`);
}
for (const p of ["/nao-existe", "/noticias/nao-existe", "/o-clube/nao-existe", "/esportes/nao-existe", "/fotos/nao-existe", "/administracao/historia", "/administracao/poderes-do-clube/nao-existe", "/site/assets/docs/nao-existe.pdf"]) { const r = await get(p); check(`404 em ${p}`, r.s === 404, r.s); }
const home = await get("/");
check("cabeçalhos de segurança", home.h.get("x-content-type-options") === "nosniff" && home.h.get("x-frame-options") === "SAMEORIGIN" && !home.h.get("x-powered-by"));

/* ---------- Serviços do sócio (sem o Lara: só o que é do site) ---------- */
for (const p of ["/quadras", "/profile", "/luz", "/meus-videos", "/painel"]) { const r = await get(p); check(`${p} pede login de sócio`, r.s === 307 && r.l?.includes("/login?callbackUrl="), `${r.s} ${r.l}`); }
const area = await get("/?area=social"); check("endereço antigo /?area=social", area.s === 307 && area.l === `${P0}/quadras?area=social`, `${area.s} ${area.l}`);
check("proxy do Lara recusa visitante e endpoint fora da lista", (await get("/api/backend/places/group")).s === 401 && (await get("/api/backend/dashboard/access")).s === 403);
const sign = await get("/assinar"); check("assinatura: câmera liberada, sem cache nem busca", sign.h.get("permissions-policy")?.startsWith("camera=(self)") && sign.h.get("x-robots-tag")?.includes("noindex") && sign.h.get("cache-control")?.includes("no-store"));
check("câmera bloqueada no resto do site", home.h.get("permissions-policy")?.startsWith("camera=()"));

/* ---------- Visitante não entra ---------- */
for (const c of ["users", "messages"]) check(`visitante não lê ${c}`, (await get(`/api/${c}`)).s === 403);
for (const c of ["news", "pages", "people", "media", "documents", "users", "messages"]) { const r = await get(`/api/${c}`, { method: "POST", headers: J, body: "{}" }); check(`visitante não grava ${c}`, r.s === 403, r.s); }
check("primeiro acesso fechado", (await get("/api/users/first-register", { method: "POST", headers: J, body: JSON.stringify({ name: "x", email: "x@example.com", password: "x12345678901" }) })).s === 403);

/* ---------- Painel ---------- */
const { VERIFICAR_EMAIL: email, VERIFICAR_SENHA: password } = process.env;
const login = await get("/api/users/login", { method: "POST", headers: J, body: JSON.stringify({ email, password }) });
check("login", login.s === 200, login.t.slice(0, 200));
if (login.s === 200) {
  const Authorization = `JWT ${JSON.parse(login.t).token}`;
  const A = { ...J, Authorization };
  const made = [];
  const create = async (c, data, q = "") => { const r = await get(`/api/${c}${q}`, { method: "POST", headers: A, body: JSON.stringify(data) }); const d = JSON.parse(r.t).doc; check(`cria ${c}`, r.s === 201, r.t.slice(0, 300)); if (d) made.push([c, d.id]); return d; };
  const patch = async (c, id, data) => JSON.parse((await get(`/api/${c}/${id}`, { method: "PATCH", headers: A, body: JSON.stringify(data) })).t).doc;
  const has = async (u, s) => (await get(u)).t.includes(s);
  try {
    const fd = new FormData();
    fd.set("file", new Blob([readFileSync("public/images/banner/clube-piscina.jpg")], { type: "image/jpeg" }), "verificacao.jpg");
    fd.set("_payload", "{}");
    const up = await get("/api/media", { method: "POST", headers: { Authorization }, body: fd });
    const media = JSON.parse(up.t).doc; check("envia imagem", up.s === 201, up.t.slice(0, 200)); made.push(["media", media.id]);
    const svg = new FormData(); svg.set("file", new Blob(["<svg xmlns='http://www.w3.org/2000/svg'/>"], { type: "image/svg+xml" }), "x.svg"); svg.set("_payload", "{}");
    check("recusa SVG", (await get("/api/media", { method: "POST", headers: { Authorization }, body: svg })).s === 400);
    check("imagem otimizada no site", (await get(`/_next/image?url=${encodeURIComponent(media.url)}&w=640&q=75`)).s === 200);

    const node = (o) => ({ version: 1, direction: "ltr", format: "", indent: 0, ...o });
    const body = { root: node({ type: "root", children: [
      node({ type: "paragraph", textFormat: 0, textStyle: "", children: [{ type: "text", version: 1, text: "negrito", format: 1, mode: "normal", style: "", detail: 0 }] }),
      { type: "block", version: 2, format: "", fields: { id: "665f1c2ab1c2d3e4f5a6b7c8", blockName: "", blockType: "youtube", url: "https://youtu.be/abcdefghijk" } },
      { type: "upload", version: 3, format: "", id: "665f1c2ab1c2d3e4f5a6b7c9", relationTo: "media", value: media.id, fields: {} },
    ] }) };
    const category = JSON.parse((await get("/api/news-categories")).t).docs[0].id;
    const news = await create("news", { title: "Verificação Automática", excerpt: "Resumo", body, category, cover: media.id, _status: "draft" }, "?draft=true");
    await get("/noticias");
    check("rascunho fora do site e da API", (await get(`/noticias/${news.slug}`)).s === 404 && !(await has("/api/news?limit=100", news.slug)));
    /* Pré-visualização: precisa do modo ligado e da sessão do painel, os dois. */
    const token = Authorization.slice(4), COOKIE = P0 ? "payload-homolog-token" : "payload-token";
    check("prévia recusa visitante", (await get(`/previa?colecao=news&id=${news.id}`)).s === 401 && (await get("/previa")).s === 401);
    const on = await get(`/previa?colecao=news&id=${news.id}`, { headers: { Cookie: `${COOKIE}=${token}` } });
    const mode = on.h.getSetCookie().map((c) => c.split(";")[0]).find((c) => c.startsWith("__prerender_bypass=")) ?? "";
    const P = { headers: { Cookie: `${COOKIE}=${token}; ${mode}` } };
    const seen = await get(`/noticias/${news.slug}`, P);
    check("prévia mostra o rascunho a quem entrou", on.s === 307 && on.l === `${P0}/noticias/${news.slug}` && !!mode && seen.s === 200 && seen.t.includes("Verificação Automática"), `${on.s} ${on.l} ${seen.s}`);
    check("modo ligado sem sessão não mostra rascunho", (await get(`/noticias/${news.slug}`, { headers: { Cookie: mode } })).s === 404);
    check("prévia não entra no cache dos visitantes", (await get(`/noticias/${news.slug}`)).s === 404 && !(await has("/noticias", "Verificação Automática")));
    const partial = [["news", { title: "Só o título" }], ["events", { title: "Só o nome" }], ["galleries", { title: "Só o título" }], ["sports", { name: "Só o nome" }], ["pages", { title: "Só o título" }], ["highlights", { title: "Só o título" }]];
    for (const [c, data] of partial) {
      const d = await create(c, { ...data, _status: "draft" }, "?draft=true");
      const to = await get(`/previa?colecao=${c}&id=${d.id}`, P);
      const r = to.l ? await get(to.l.slice(P0.length), P) : to;
      check(`prévia de ${c} incompleto`, r.s === 200 && r.t.includes(data.title ?? data.name), `${to.s} ${to.l} ${r.s}`);
    }
    for (const x of ["https://example.com", "//example.com", "/\\example.com"]) check(`sair da prévia não leva para fora (${x})`, (await get(`/previa/sair?para=${encodeURIComponent(x)}`)).l === (P0 || "/"));
    const start = await get("/admin", P);
    check("tela inicial do painel", start.s === 200 && start.t.includes("Nova notícia") && start.t.includes("Só o título"));

    await patch("news", news.id, { _status: "published" });
    check("publicada aparece na hora (lista e home)", (await has("/noticias", "Verificação Automática")) && (await has("/", "Verificação Automática")));
    const page = await get(`/noticias/${news.slug}`);
    check("texto, vídeo e imagem na notícia", page.t.includes("<strong>negrito</strong>") && page.t.includes("youtube-nocookie.com/embed/abcdefghijk") && page.t.includes(`src="${media.url}"`));
    check("busca sem acento", await has("/noticias?q=verificacao+automatica", "Verificação Automática"));
    check("edição mantém o endereço", (await patch("news", news.id, { title: "Outro Título", _status: "published" })).slug === news.slug && (await has(`/noticias/${news.slug}`, "Outro Título")));
    const later = await create("news", { title: "Verificação Agendada", excerpt: "Resumo", body, category, publishedAt: new Date(Date.now() + 864e5).toISOString(), _status: "published" });
    check("notícia agendada ainda não aparece", !(await has("/noticias", "Verificação Agendada")) && (await get(`/noticias/${later.slug}`)).s === 404);

    const startsAt = new Date(Date.now() + 864e5).toISOString();
    const event = await create("events", { title: "Evento de Verificação", startsAt, place: "PET", summary: "Resumo", links: [{ label: "Comprar", href: "https://example.com" }], _status: "published" });
    check("link javascript: recusado", (await get("/api/events", { method: "POST", headers: A, body: JSON.stringify({ title: "x", startsAt, place: "x", summary: "x", links: [{ label: "x", href: "javascript:alert(1)" }], _status: "published" }) })).s === 400);
    const gallery = await create("galleries", { title: "Galeria de Verificação", date: "2026-10-12T15:00:00.000Z", photos: [media.id], event: event.id, news: [news.id], _status: "published" });
    check("galeria com data certa e ligações", (await has(`/fotos/${gallery.slug}`, "12 de outubro de 2026")) && (await has(`/fotos/${gallery.slug}`, "Outro Título")));
    check("evento e notícia mostram a galeria", (await has(`/eventos/${event.slug}`, "Galeria de Verificação")) && (await has(`/noticias/${news.slug}`, "Galeria de Verificação")) && (await has("/eventos", "Evento de Verificação")));
    await create("highlights", { title: "Destaque Atual", _status: "published" });
    await create("highlights", { title: "Destaque Vencido", endsAt: new Date(Date.now() - 1000).toISOString(), _status: "published" });
    check("destaque respeita o período", (await has("/", "Destaque Atual")) && !(await has("/", "Destaque Vencido")));
    const inst = await create("pages", { title: "Página de Verificação", section: "o-clube", body, _status: "published" });
    check("página nova abre e entra no menu", (await get(`/o-clube/${inst.slug}`)).s === 200 && (await has("/contato", `/o-clube/${inst.slug}`)));

    /* Poderes do Clube: uma pessoa, vários grupos; subdiretor na aba Diretoria; marca de falecimento só em quem tem. */
    const board = "/administracao/poderes-do-clube";
    const person = await create("people", { name: "Pessoa de Verificação", photo: media.id, roles: [{ group: "subdiretor", role: "Subdiretor de Verificação" }, { group: "ex-presidente", from: 1941, to: 1943 }] });
    const dir = (await get(`${board}/diretoria`)).t, ex = (await get(`${board}/ex-presidentes`)).t;
    check("subdiretor aparece na aba Diretoria", dir.includes("Pessoa de Verificação") && dir.includes("Subdiretor de Verificação"));
    check("ex-presidente mostra o mandato", ex.includes("Pessoa de Verificação") && ex.includes("1941–1943"));
    const marks = (t) => t.split('class="block text-sm text-ink-2">In memoriam').length - 1;
    await patch("people", person.id, { inMemoriam: true });
    check("marca de falecimento em todos os grupos da pessoa", marks((await get(`${board}/diretoria`)).t) === marks(dir) + 1 && marks((await get(`${board}/ex-presidentes`)).t) === marks(ex) + 1);
    check("busca encontra a pessoa, sem acento", await has("/busca?q=pessoa+de+verificacao", "Pessoa de Verificação"));
    for (const [what, roles] of [["ex-presidente sem mandato", [{ group: "ex-presidente" }]], ["mandato ao contrário", [{ group: "ex-presidente", from: 1950, to: 1940 }]], ["pessoa sem grupo", []]]) {
      const r = await get("/api/people", { method: "POST", headers: A, body: JSON.stringify({ name: "x", roles }) }); check(`recusa ${what}`, r.s === 400, r.s);
      if (r.s === 201) made.push(["people", JSON.parse(r.t).doc.id]);
    }

    const doc = JSON.parse((await get("/api/documents?limit=1&where[legacyPath][exists]=true")).t).docs[0];
    if (doc) { const r = await get(encodeURI(doc.legacyPath)); check("PDF antigo leva ao novo", r.s === 301 && r.l === doc.url && (await get(doc.url.slice(P0.length))).s === 200, `${r.s} ${r.l}`); }

    // Formulário sem JavaScript: envia os campos que vieram na página, como o navegador faz.
    const html = (await get("/ouvidoria")).t;
    const form = new FormData();
    for (const [tag] of html.slice(html.lastIndexOf('<form')).matchAll(/<input type="hidden"[^>]*>/g)) form.set(tag.match(/name="([^"]*)"/)[1].replaceAll("&quot;", '"'), (tag.match(/value="([^"]*)"/)?.[1] ?? "").replaceAll("&quot;", '"'));
    for (const [k, v] of Object.entries({ member: "nao", registration: "", name: "Pessoa de Teste", email: "pessoa@example.com", phone: "", message: "Mensagem de verificação.", consent: "on", website: "" })) form.set(k, v);
    const sent = await get("/ouvidoria", { method: "POST", headers: { Origin: new URL(B).origin }, body: form });
    const protocol = sent.t.match(/OUV-\d{4}-[A-Z0-9]{6}/)?.[0];
    check("formulário da ouvidoria devolve protocolo", !!protocol, `${sent.s} ${sent.t.slice(0, 200)}`);
    const msg = JSON.parse((await get(`/api/messages?where[protocol][equals]=${protocol}`, { headers: A })).t).docs[0];
    check("mensagem chega ao painel", msg?.kind === "ouvidoria" && msg.name === "Pessoa de Teste");
    if (msg) { made.push(["messages", msg.id]); const p = await patch("messages", msg.id, { status: "respondida", message: "alterada" }); check("situação muda, relato não", p?.status === "respondida" && p.message === "Mensagem de verificação."); }
  } finally {
    for (const [c, id] of made.reverse()) { const r = await get(`/api/${c}/${id}`, { method: "DELETE", headers: A }); check(`apaga ${c}`, r.s === 200, r.s); }
  }
}
console.log(failures ? `${failures} falha(s)` : "Tudo certo.");
process.exit(failures ? 1 : 0);

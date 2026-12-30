import "server-only";
import config from "@payload-config";
import { convertLexicalToHTML, type HTMLConvertersFunction } from "@payloadcms/richtext-lexical/html";
import { unstable_cache } from "next/cache";
import { getPayload, type Payload, type Where } from "payload";
import * as S from "@/lib/api/schemas";
import { BOARDS } from "@/lib/boards";
import { textField } from "@/cms/collections/poderes";
import { normalize } from "@/lib/text";
import { youtubeId } from "@/lib/youtubeId";
import type * as D from "@/payload-types";
import { previewUser, viewer } from "./preview";
import { CMS_TAG } from "./tag";
import { day, upcomingEvents } from "./where";

export { previewUser };

/**
 * Leitura do banco (Payload) no formato que as páginas usam (src/lib/api/schemas.ts).
 * - overrideAccess: false = as mesmas regras do visitante: rascunho nunca sai daqui.
 * - Cache de 5 min com a etiqueta CMS_TAG, renovada a cada gravação no painel. O tempo cobre o que muda sozinho:
 *   evento que terminou, destaque que venceu, notícia agendada.
 * - Pré-visualização (./preview.ts): com alguém do painel olhando, lê a última versão, rascunho incluído, e sem cache.
 */
const db = () => getPayload({ config });
const cached = <A extends unknown[], R>(key: string, fn: (...a: A) => Promise<R>) => {
  const read = unstable_cache(fn, [key], { tags: [CMS_TAG], revalidate: 300 });
  return async (...a: A): Promise<R> => {
    const user = await previewUser();
    return user ? viewer.run(user, () => fn(...a)) : read(...a);
  };
};
const guest = { overrideAccess: false } as const;
const previewing = () => !!viewer.getStore();

/** Rascunho pode estar incompleto: o que falta e o site exige ganha um valor neutro, só na prévia. */
const BLANK: Record<string, () => object> = {
  news: () => ({ title: "(sem título)", excerpt: "", publishedAt: now() }),
  events: () => ({ title: "(sem nome)", startsAt: now(), place: "(sem local)", summary: "" }),
  galleries: () => ({ title: "(sem título)", date: now() }),
  sports: () => ({ name: "(sem nome)", icon: "trophy" }),
  highlights: () => ({ title: "(sem título)" }),
  pages: () => ({ title: "(sem título)", section: "o-clube" }),
};
function fill<T extends object>(collection: string, doc: T): T {
  if (!previewing()) return doc;
  const filled = Object.entries(doc).filter(([, v]) => v !== null && v !== undefined && v !== "");
  return { ...doc, ...BLANK[collection]?.(), ...Object.fromEntries(filled) };
}

/** Toda busca passa por aqui: visitante com as regras de visitante; na prévia, a última versão com as do usuário. */
const find = (async (o: Parameters<Payload["find"]>[0]) => {
  const user = viewer.getStore();
  const r = await (await db()).find({ ...o, ...guest, ...(user && { user, draft: true }) });
  return { ...r, docs: r.docs.map((d) => fill(o.collection, d)) };
}) as Payload["find"];
const now = () => new Date().toISOString();

type Ref<T> = number | T | null | undefined;
/** Relação carregada; apagada ou não publicada vira null. */
const loaded = <T extends object>(r: Ref<T>): T | null => (r && typeof r === "object" ? r : null);

function img(r: Ref<D.Media>, fallbackAlt: string) {
  const m = loaded(r);
  if (!m?.url || !m.width || !m.height) return null;
  return { url: m.url, width: m.width, height: m.height, alt: m.alt || fallbackAlt, focus: `${Math.round(m.focalX ?? 50)}% ${Math.round(m.focalY ?? 50)}%` };
}
const lines = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean);

const converters: HTMLConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  blocks: {
    youtube: ({ node }: { node: { fields: { url?: string } } }) => {
      const id = youtubeId(node.fields.url ?? "");
      return id ? `<iframe src="https://www.youtube.com/embed/${id}"></iframe>` : "";
    },
  },
});
const html = (data: D.News["body"] | null | undefined) => (data ? convertLexicalToHTML({ data, converters, disableContainer: true }) : "");

/* ---------- Notícias ---------- */

const newsSummary = (n: D.News) => {
  const c = loaded(n.category);
  return {
    slug: n.slug!, title: n.title, excerpt: n.excerpt,
    category: { slug: c?.slug ?? "noticias", name: c?.name ?? "Notícias" },
    publishedAt: n.publishedAt, updatedAt: n.updatedAt, cover: img(n.cover, n.title),
  };
};
const published = (): Where => ({ publishedAt: { less_than_equal: now() } });

async function findNews(o: { q?: string; category?: string; page: number; perPage: number }) {
  const and: Where[] = [published()];
  if (o.category) and.push({ "category.slug": { equals: o.category } });
  if (o.q) for (const w of normalize(o.q).split(/\s+/).slice(0, 8)) and.push({ searchText: { contains: w } });
  const r = await find({ collection: "news", where: { and }, sort: "-publishedAt", page: o.page, limit: o.perPage, depth: 1 });
  return S.paginated(S.NewsSummary).parse({ items: r.docs.map(newsSummary), page: o.page, pages: Math.max(1, r.totalPages), total: r.totalDocs });
}
const newsPage = cached("news", findNews);
/** Busca por palavra não vai para o cache: cada termo digitado criaria uma entrada nova. */
export const news: typeof findNews = (o) => (o.q ? findNews(o) : newsPage(o));

export const newsItem = cached("news-item", async (slug: string) => {
  const { docs: [n] } = await find({ collection: "news", where: { and: [{ slug: { equals: slug } }, ...(previewing() ? [] : [published()])] }, limit: 1, depth: 2 });
  if (!n) return null;
  const g = await find({ collection: "galleries", where: { news: { in: [n.id] } }, sort: "-date", limit: 50, depth: 1 });
  return S.News.parse({ ...newsSummary(n), body: html(n.body), galleries: g.docs.map(galleryRef) });
});

export const newsCategories = cached("news-categories", async () => {
  const r = await find({ collection: "news-categories", sort: "_order", pagination: false });
  return S.NewsCategory.array().parse(r.docs.map((c) => ({ slug: c.slug, name: c.name })));
});

/* ---------- Galerias ---------- */

const galleryRef = (g: D.Gallery) => ({
  slug: g.slug!, title: g.title, date: day(g.date), photoCount: g.photos?.length ?? 0,
  cover: img(g.cover, g.title) ?? img(g.photos?.[0], g.title),
});
const gallerySummary = (g: D.Gallery) => {
  const linked = loaded(g.event);
  const e = linked && fill("events", linked);
  return { ...galleryRef(g), event: e ? { slug: e.slug!, title: e.title, startsAt: e.startsAt } : null };
};

export const galleries = cached("galleries", async () => {
  const r = await find({ collection: "galleries", sort: "-date", pagination: false, depth: 1 });
  return S.GallerySummary.array().parse(r.docs.map(gallerySummary));
});

export const gallery = cached("gallery", async (slug: string) => {
  const { docs: [g] } = await find({ collection: "galleries", where: { slug: { equals: slug } }, limit: 1, depth: 1 });
  if (!g) return null;
  const t = now();
  return S.Gallery.parse({
    ...gallerySummary(g),
    photos: (g.photos ?? []).map((p, i) => img(p, `${g.title}, foto ${i + 1}`)).filter(Boolean),
    news: (g.news ?? []).map((n) => loaded(n)).filter((n) => n && n.title && n.publishedAt && n.publishedAt <= t).map((n) => ({ slug: n!.slug, title: n!.title, publishedAt: n!.publishedAt })),
  });
});

/* ---------- Eventos ---------- */

async function withGalleries(events: D.Event[]) {
  const g = events.length
    ? (await find({ collection: "galleries", where: { event: { in: events.map((e) => e.id) } }, sort: "-date", pagination: false, depth: 1 })).docs
    : [];
  return S.ClubEvent.array().parse(events.map((e) => ({
    slug: e.slug, title: e.title, startsAt: e.startsAt, endsAt: e.endsAt, place: e.place, summary: e.summary, image: img(e.image, e.title), free: !!e.free,
    links: (e.links ?? []).filter((l) => l.label && l.href).map(({ label, href }) => ({ label, href })),
    galleries: g.filter((x) => loaded(x.event)?.id === e.id).map(galleryRef),
  })));
}

export const events = cached("events", async () => {
  const r = await find({
    collection: "events", sort: "startsAt", pagination: false, depth: 1,
    where: upcomingEvents(),
  });
  return withGalleries(r.docs);
});
export const event = cached("event", async (slug: string) => {
  const r = await find({ collection: "events", where: { slug: { equals: slug } }, limit: 1, depth: 1 });
  return (await withGalleries(r.docs))[0] ?? null;
});

/* ---------- Modalidades e destaques ---------- */

export const sports = cached("sports", async () => {
  const r = await find({ collection: "sports", pagination: false, depth: 1 });
  return S.Sport.array().parse(r.docs.map((s) => ({
    slug: s.slug, name: s.name, summary: s.summary ?? "", details: s.details ? html(s.details) : null, icon: s.icon, image: img(s.image, s.name), ages: s.ages ?? [],
    classes: (s.classes ?? []).map((c) => ({ day: c.day ?? "", time: c.time ?? "", ages: c.ages ?? "", teacher: c.teacher ?? "", place: c.place ?? "" })),
    prices: (s.prices ?? []).filter((x) => x.label && x.member != null && x.nonMember != null).map(({ label, member, nonMember, enrollment }) => ({ label, member, nonMember, enrollment })),
  }))).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
});

export const highlights = cached("highlights", async () => {
  const t = now();
  const r = await find({
    collection: "highlights", sort: "_order", limit: 10, depth: 1,
    where: { and: [
      // Na prévia, o destaque que ainda vai começar também aparece.
      ...(previewing() ? [] : [{ or: [{ startsAt: { exists: false } }, { startsAt: { less_than_equal: t } }] }]),
      { or: [{ endsAt: { exists: false } }, { endsAt: { greater_than_equal: t } }] },
    ] },
  });
  return S.Highlight.array().parse(r.docs.map((h) => ({
    id: String(h.id), kicker: h.kicker, title: h.title, description: h.description, color: h.color,
    image: img(h.image, h.title), imageMobile: img(h.imageMobile, h.title),
    link: h.link?.label && h.link.href ? { label: h.link.label, href: h.link.href } : null,
  })));
});

/* ---------- Topo e configurações ---------- */

export const hero = cached("hero", async () => {
  const h = await (await db()).findGlobal({ ...guest, slug: "home-hero", depth: 1 });
  return S.Hero.parse({
    eyebrow: h.eyebrow, title: h.title, subtitle: h.subtitle,
    ctas: (h.ctas ?? []).map(({ label, href }) => ({ label, href })),
    photos: (h.photos ?? []).map((p) => ({ image: img(p.image, p.caption), caption: p.caption, text: p.text })).filter((p) => p.image),
  });
});

export const settings = cached("settings", async () => {
  const s = await (await db()).findGlobal({ ...guest, slug: "site-settings", depth: 0 });
  return S.Settings.parse({ ...s, hours: s.hours?.map((h) => ({ label: h.label, lines: lines(h.lines) })), phones: lines(s.phones ?? ""), social: s.social ?? [] });
});

/* ---------- Institucional ---------- */

export const pages = cached("pages", async () => {
  const r = await find({ collection: "pages", sort: "_order", pagination: false, depth: 0, select: { slug: true, title: true, section: true } });
  return S.PageSummary.array().parse(r.docs);
});
export const page = cached("page", async (slug: string) => {
  const { docs: [p] } = await find({ collection: "pages", where: { slug: { equals: slug } }, limit: 1, depth: 2 });
  return p ? S.Page.parse({ slug: p.slug, title: p.title, section: p.section, image: img(p.image, p.title), body: html(p.body) }) : null;
});

/* ---------- Poderes do Clube ---------- */

export const people = cached("people", async () => {
  const r = await find({ collection: "people", sort: "name", pagination: false, depth: 1 });
  return S.Person.array().parse(r.docs.map((p) => ({
    id: String(p.id), name: p.name, photo: img(p.photo, p.name), inMemoriam: !!p.inMemoriam,
    roles: p.roles.map(({ group, role, from, to }) => ({ group, role, from, to })),
  })));
});
export const boardTexts = cached("board-texts", async () => {
  const t = await (await db()).findGlobal({ ...guest, slug: "board-texts", depth: 1 });
  const text = t as unknown as Record<string, D.News["body"] | null | undefined>;
  return S.BoardTexts.parse({ boards: Object.fromEntries(BOARDS.map((b) => [b.slug, html(text[textField(b.slug)])])), footer: html(t.footer) });
});
export const faq = cached("faq", async () => {
  const r = await find({ collection: "faq", sort: "_order", pagination: false });
  return S.Faq.array().parse(r.docs.map((f) => ({ id: String(f.id), question: f.question, answer: f.answer })));
});
export const documents = cached("documents", async () => {
  const r = await find({ collection: "documents", sort: "id", pagination: false, depth: 0 });
  return S.Doc.array().parse(r.docs.map((d) => ({ id: String(d.id), title: d.title, type: d.type, year: d.year, month: d.month, group: d.group, url: d.url, size: d.filesize })));
});
/** Endereço novo de um arquivo do site antigo. */
export const documentByLegacyPath = cached("document-legacy", async (legacyPath: string) => {
  const { docs: [d] } = await find({ collection: "documents", where: { legacyPath: { equals: legacyPath } }, limit: 1, depth: 0 });
  return d?.url ?? null;
});

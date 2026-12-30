import "server-only";
import { sortDocs } from "@/lib/documents";
import { normalize } from "@/lib/text";
import { fetchPlaylist } from "@/lib/youtube";
import { videos as mockVideos } from "./fixtures/content";
import { mock } from "./mock";
import type { BoardTexts, ClubEvent, Doc, Faq, Gallery, GallerySummary, Hero, Highlight, News, NewsCategory, NewsSummary, Page, PageSummary, Paginated, Person, Settings, Sport, Video } from "./types";

export type * from "./types";

/**
 * Único ponto de acesso a dados das páginas.
 * - Padrão: banco do site (src/lib/cms), editado no painel /admin.
 * - DATA_MODE=mock: fixtures de exemplo, sem banco (testes e trabalho de layout). Nunca em produção.
 * - "server-only": se um componente de navegador importar este arquivo, o build falha.
 */
const isMock = () => process.env.DATA_MODE === "mock";
/** Carregado só quando usado: os testes com fixtures não precisam do Payload nem do banco. */
const cms = () => import("@/lib/cms");

export const NEWS_PER_PAGE = 9;

const toSummary = ({ body: _b, galleries: _g, ...n }: News): NewsSummary => n;
const toGallerySummary = ({ photos: _p, news: _n, ...g }: Gallery): GallerySummary => g;
const validSlug = (s: string) => /^[a-z0-9-]{1,120}$/.test(s);

export const api = {
  /** Alguém do painel está vendo rascunhos (src/lib/cms/preview.ts)? */
  previewing: async (): Promise<boolean> => !isMock() && !!(await (await cms()).previewUser()),
  hero: async (): Promise<Hero> => (isMock() ? mock.hero : (await cms()).hero()),
  highlights: async (): Promise<Highlight[]> => (isMock() ? mock.highlights : (await cms()).highlights()),
  settings: async (): Promise<Settings> => (isMock() ? mock.settings : (await cms()).settings()),

  newsCategories: async (): Promise<NewsCategory[]> => (isMock() ? mock.categories : (await cms()).newsCategories()),
  /** `category` é o slug da categoria. */
  news: async (o: { q?: string; category?: string; page?: number } = {}): Promise<Paginated<NewsSummary>> => {
    const page = Math.min(1000, Math.max(1, Math.trunc(o.page ?? 1) || 1));
    const q = o.q?.trim().slice(0, 100) || undefined;
    if (!isMock()) return (await cms()).news({ q, category: o.category, page, perPage: NEWS_PER_PAGE });
    let list = [...mock.news].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
    if (o.category) list = list.filter((n) => n.category.slug === o.category);
    if (q) list = list.filter((n) => normalize(`${n.title} ${n.excerpt}`).includes(normalize(q)));
    const pages = Math.max(1, Math.ceil(list.length / NEWS_PER_PAGE));
    return { items: list.slice((page - 1) * NEWS_PER_PAGE, page * NEWS_PER_PAGE).map(toSummary), page, pages, total: list.length };
  },
  newsItem: async (slug: string): Promise<News | null> => {
    if (!validSlug(slug)) return null;
    return isMock() ? mock.news.find((n) => n.slug === slug) ?? null : (await cms()).newsItem(slug);
  },

  /** Eventos que ainda não terminaram, do mais próximo ao mais distante. `from` só muda o "agora" nas fixtures (testes). */
  events: async (o: { from?: string } = {}): Promise<ClubEvent[]> => {
    if (!isMock()) return (await cms()).events();
    const t = (iso: string) => new Date(iso).getTime();
    const from = o.from ? t(o.from) : Date.now();
    return mock.events.filter((e) => t(e.endsAt ?? e.startsAt) >= from).sort((a, b) => t(a.startsAt) - t(b.startsAt));
  },
  event: async (slug: string): Promise<ClubEvent | null> => {
    if (!validSlug(slug)) return null;
    return isMock() ? mock.events.find((e) => e.slug === slug) ?? null : (await cms()).event(slug);
  },

  galleries: async (): Promise<GallerySummary[]> =>
    isMock() ? [...mock.galleries].sort((a, b) => b.date.localeCompare(a.date)).map(toGallerySummary) : (await cms()).galleries(),
  gallery: async (slug: string): Promise<Gallery | null> => {
    if (!validSlug(slug)) return null;
    return isMock() ? mock.galleries.find((g) => g.slug === slug) ?? null : (await cms()).gallery(slug);
  },

  sports: async (): Promise<Sport[]> => (isMock() ? mock.sports : (await cms()).sports()),
  sport: async (slug: string): Promise<Sport | null> => (await api.sports()).find((s) => s.slug === slug) ?? null,

  /** Páginas institucionais publicadas, na ordem do menu. */
  pages: async (): Promise<PageSummary[]> => (isMock() ? mock.pages : (await cms()).pages()),
  page: async (section: PageSummary["section"], slug: string): Promise<Page | null> => {
    if (!validSlug(slug)) return null;
    const p = isMock() ? mock.pages.find((x) => x.slug === slug) ?? null : await (await cms()).page(slug);
    return p?.section === section ? p : null;
  },
  /** Pessoas dos poderes do Clube; agrupe com `members` (src/lib/boards.ts). */
  people: async (): Promise<Person[]> => (isMock() ? mock.people : (await cms()).people()),
  boardTexts: async (): Promise<BoardTexts> => (isMock() ? mock.boardTexts : (await cms()).boardTexts()),
  faq: async (): Promise<Faq[]> => (isMock() ? mock.faq : (await cms()).faq()),
  documents: async (): Promise<Doc[]> => sortDocs(isMock() ? mock.documents : await (await cms()).documents()),

  /** YouTube, buscado pelo próprio site. Sem chave: exemplos nas fixtures, nada com o banco. */
  videos: async (): Promise<Video[]> => (await fetchPlaylist()) ?? (isMock() ? mockVideos : []),
};

/** Se uma seção falhar, ela some e o resto da página continua. */
export async function orEmpty<T>(p: Promise<T>, fallback: T, what: string): Promise<T> {
  try {
    return await p;
  } catch (e) {
    console.error(`[dados] ${what}:`, e instanceof Error ? e.message : e);
    return fallback;
  }
}

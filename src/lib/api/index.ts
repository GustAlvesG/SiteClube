import "server-only";
import type { z } from "zod";
import { videos as mockVideos } from "./fixtures/content";
import { mock } from "./mock";
import * as S from "./schemas";
import type { ClubEvent, Gallery, GallerySummary, Hero, Highlight, News, NewsCategory, NewsSummary, Paginated, Settings, Sport, Video } from "./types";
import { fetchPlaylist } from "@/lib/youtube";

export type * from "./types";

/**
 * Único ponto de acesso a dados do front (contrato: docs/plano-integracao-api.md).
 * - API_MODE=mock usa as fixtures; API_MODE=http chama o backend com o Token Bearer de serviço.
 * - "server-only": se um componente de navegador importar este arquivo, o build falha. O token
 *   (API_TOKEN) nunca chega ao navegador.
 * - Toda resposta passa pelo esquema Zod; formato errado vira erro com o nome do campo no log.
 * - Cada fetch leva etiquetas de cache; o backend avisa mudanças em POST /api/revalidate.
 */
const mode = () => (process.env.API_MODE === "http" ? "http" : "mock");

const TIMEOUT = 8000;
const RETRIES = 1;

export class ApiError extends Error {}

type Opts = { tags: S.Tag[]; revalidate?: number; allow404?: boolean };

async function http<T extends z.ZodTypeAny>(path: string, schema: T, o: Opts & { allow404: true }): Promise<z.infer<T> | null>;
async function http<T extends z.ZodTypeAny>(path: string, schema: T, o: Opts): Promise<z.infer<T>>;
async function http<T extends z.ZodTypeAny>(path: string, schema: T, { tags, revalidate = 300, allow404 }: Opts) {
  const base = process.env.API_URL?.replace(/\/$/, "");
  const token = process.env.API_TOKEN;
  if (!base || !token) throw new ApiError("API_MODE=http exige API_URL e API_TOKEN no .env");

  let res: Response | undefined;
  let lastError: unknown;
  for (let attempt = 0; attempt <= RETRIES; attempt++) {
    try {
      res = await fetch(`${base}${path}`, {
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
        signal: AbortSignal.timeout(TIMEOUT),
        next: { revalidate, tags },
      });
      if (res.status < 500) break; // 5xx: tenta de novo uma vez
    } catch (e) {
      lastError = e; // rede ou tempo-limite
      res = undefined;
    }
  }
  if (!res) throw new ApiError(`API ${path}: sem resposta (${lastError instanceof Error ? lastError.message : "erro de rede"})`);
  if (res.status === 404 && allow404) return null;
  if (!res.ok) throw new ApiError(`API ${path} respondeu ${res.status}`);

  const parsed = schema.safeParse(await res.json());
  if (!parsed.success) {
    const issues = parsed.error.issues.slice(0, 5).map((i) => `${i.path.join(".") || "(raiz)"}: ${i.message}`).join("; ");
    throw new ApiError(`API ${path} fora do contrato — ${issues}`);
  }
  return parsed.data;
}

const qs = (o: Record<string, string | number | undefined>) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(o)) if (v !== undefined && v !== "") p.set(k, String(v));
  const s = p.toString();
  return s ? `?${s}` : "";
};

export const normalize = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export const NEWS_PER_PAGE = 9;

const toSummary = ({ body: _b, galleries: _g, ...n }: News): NewsSummary => n;
const toGallerySummary = ({ photos: _p, news: _n, ...g }: Gallery): GallerySummary => g;

export const api = {
  hero: (): Promise<Hero> => (mode() === "http" ? http("/home/hero", S.Hero, { tags: ["hero"] }) : Promise.resolve(mock.hero)),

  highlights: (): Promise<Highlight[]> =>
    mode() === "http" ? http("/home/highlights", S.Highlight.array(), { tags: ["highlights"] }) : Promise.resolve(mock.highlights),

  newsCategories: (): Promise<NewsCategory[]> =>
    mode() === "http" ? http("/news/categories", S.NewsCategory.array(), { tags: ["news"], revalidate: 3600 }) : Promise.resolve(mock.categories),

  /** `category` é o slug da categoria. */
  news: async (o: { q?: string; category?: string; page?: number } = {}): Promise<Paginated<NewsSummary>> => {
    const page = Math.max(1, o.page ?? 1);
    if (mode() === "http") {
      return http(`/news${qs({ q: o.q?.trim(), category: o.category, page, perPage: NEWS_PER_PAGE })}`, S.paginated(S.NewsSummary), { tags: ["news"] });
    }
    let list = [...mock.news].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
    if (o.category) list = list.filter((n) => n.category.slug === o.category);
    const q = o.q?.trim();
    if (q) list = list.filter((n) => normalize(`${n.title} ${n.excerpt}`).includes(normalize(q)));
    const pages = Math.max(1, Math.ceil(list.length / NEWS_PER_PAGE));
    return { items: list.slice((page - 1) * NEWS_PER_PAGE, page * NEWS_PER_PAGE).map(toSummary), page, pages, total: list.length };
  },
  newsItem: async (slug: string): Promise<News | null> =>
    mode() === "http"
      ? http(`/news/${encodeURIComponent(slug)}`, S.News, { tags: ["news"], allow404: true })
      : mock.news.find((n) => n.slug === slug) ?? null,

  /** Sem `from`: eventos que ainda não terminaram, do mais próximo ao mais distante. */
  events: async (o: { from?: string; to?: string } = {}): Promise<ClubEvent[]> => {
    if (mode() === "http") return http(`/events${qs(o)}`, S.ClubEvent.array(), { tags: ["events"] });
    const t = (iso: string) => new Date(iso).getTime();
    const from = t(o.from ?? new Date().toISOString());
    return mock.events
      .filter((e) => t(e.endsAt ?? e.startsAt) >= from && (!o.to || t(e.startsAt) <= t(o.to)))
      .sort((a, b) => t(a.startsAt) - t(b.startsAt));
  },
  event: async (slug: string): Promise<ClubEvent | null> =>
    mode() === "http"
      ? http(`/events/${encodeURIComponent(slug)}`, S.ClubEvent, { tags: ["events"], allow404: true })
      : mock.events.find((e) => e.slug === slug) ?? null,

  galleries: async (): Promise<GallerySummary[]> => {
    if (mode() === "http") return (await http("/galleries?perPage=50", S.paginated(S.GallerySummary), { tags: ["galleries"] })).items;
    return [...mock.galleries].sort((a, b) => b.date.localeCompare(a.date)).map(toGallerySummary);
  },
  gallery: async (slug: string): Promise<Gallery | null> =>
    mode() === "http"
      ? http(`/galleries/${encodeURIComponent(slug)}`, S.Gallery, { tags: ["galleries"], allow404: true })
      : mock.galleries.find((g) => g.slug === slug) ?? null,

  sports: (): Promise<Sport[]> =>
    mode() === "http" ? http("/sports", S.Sport.array(), { tags: ["sports"], revalidate: 3600 }) : Promise.resolve(mock.sports),
  sport: async (slug: string): Promise<Sport | null> =>
    mode() === "http"
      ? http(`/sports/${encodeURIComponent(slug)}`, S.Sport, { tags: ["sports"], revalidate: 3600, allow404: true })
      : mock.sports.find((s) => s.slug === slug) ?? null,

  settings: (): Promise<Settings> =>
    mode() === "http" ? http("/settings", S.Settings, { tags: ["settings"], revalidate: 3600 }) : Promise.resolve(mock.settings),

  /** YouTube, buscado pelo próprio site (não passa pelo backend). Sem chave: exemplos no mock, nada no http. */
  videos: async (): Promise<Video[]> => {
    const fromYoutube = await fetchPlaylist();
    if (fromYoutube) return fromYoutube;
    return mode() === "mock" ? mockVideos : [];
  },
};

/** Para a home: se uma seção falhar, ela some e o resto da página continua. */
export async function orEmpty<T>(p: Promise<T>, fallback: T, what: string): Promise<T> {
  try {
    return await p;
  } catch (e) {
    console.error(`[api] ${what}:`, e instanceof Error ? e.message : e);
    return fallback;
  }
}

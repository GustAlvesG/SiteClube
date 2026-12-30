import type { MetadataRoute } from "next";
import { api } from "@/lib/api";
import { boardHref, BOARDS } from "@/lib/boards";
import { pageHref } from "@/lib/navigation";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [pages, sports, events, galleries, first] = await Promise.all([api.pages(), api.sports(), api.events(), api.galleries(), api.news()]);
  const rest = await Promise.all(Array.from({ length: first.pages - 1 }, (_, i) => api.news({ page: i + 2 })));
  return [
    ...["", "/esportes", "/eventos", "/noticias", "/fotos", "/revista", "/duvidas", "/transparencia", "/projetos-cbc", "/contato", "/ouvidoria", "/localizacao", "/ingressos", "/torneios", "/replay"].map((p) => ({ url: SITE_URL + p })),
    ...BOARDS.map((b) => ({ url: SITE_URL + boardHref(b.slug) })),
    ...pages.map((p) => ({ url: SITE_URL + pageHref(p) })),
    ...sports.map((s) => ({ url: `${SITE_URL}/esportes/${s.slug}` })),
    ...events.map((e) => ({ url: `${SITE_URL}/eventos/${e.slug}` })),
    ...galleries.map((g) => ({ url: `${SITE_URL}/fotos/${g.slug}` })),
    ...[first, ...rest].flatMap((r) => r.items).map((n) => ({ url: `${SITE_URL}/noticias/${n.slug}`, lastModified: n.updatedAt ?? n.publishedAt })),
  ];
}

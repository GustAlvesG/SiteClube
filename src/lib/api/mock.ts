import { categories, events as eventSeeds, galleries as gallerySeeds, highlights, news as newsSeeds, type GallerySeed } from "./fixtures/content";
import { hero } from "./fixtures/hero";
import { boardTexts, documents, faq, pages, people } from "./fixtures/institucional";
import { settings } from "./fixtures/settings";
import { sports } from "./fixtures/sports";
import type { ClubEvent, Gallery, GalleryRef, GallerySummary, News } from "./types";

/**
 * Monta as fixtures no formato exato que a leitura do banco devolve, inclusive as ligações:
 * a galeria guarda o evento e as notícias; evento e notícia recebem a galeria de volta.
 * src/lib/cms faz o mesmo com os dados reais.
 */
const galleryRef = (g: GallerySeed): GalleryRef => ({ slug: g.slug, title: g.title, date: g.date, cover: g.cover, photoCount: g.photos.length });

const events: ClubEvent[] = eventSeeds.map((e) => ({ ...e, galleries: gallerySeeds.filter((g) => g.event === e.slug).map(galleryRef) }));

const news: News[] = newsSeeds.map((n) => ({ ...n, galleries: gallerySeeds.filter((g) => g.news.includes(n.slug)).map(galleryRef) }));

const gallerySummary = (g: GallerySeed): GallerySummary => {
  const e = eventSeeds.find((x) => x.slug === g.event);
  return { ...galleryRef(g), event: e ? { slug: e.slug, title: e.title, startsAt: e.startsAt } : null };
};

const galleries: Gallery[] = gallerySeeds.map((g) => ({
  ...gallerySummary(g),
  photos: g.photos,
  news: newsSeeds.filter((n) => g.news.includes(n.slug)).map((n) => ({ slug: n.slug, title: n.title, publishedAt: n.publishedAt })),
}));

export const mock = { hero, highlights, categories, news, events, galleries, sports, settings, pages, people, boardTexts, faq, documents };

import { z } from "zod";
import { AREAS } from "@/lib/areas";

/**
 * Contrato com o backend (docs/plano-integracao-api.md, seção 4). Toda resposta da API passa por
 * estes esquemas antes de chegar às páginas; os tipos do front saem daqui (types.ts).
 * Mudou o contrato? Mude aqui, nas fixtures e no plano, juntos.
 */

const isoDateTime = z.string().datetime({ offset: true });
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "data no formato AAAA-MM-DD");
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug em minúsculas, sem acento, separado por hífen");
/** Endereço de imagem ou link: absoluto https ou caminho do próprio site (/...). */
const url = z.string().refine((u) => u.startsWith("/") || /^https:\/\//.test(u), "use https:// ou caminho iniciado por /");

export const Img = z.object({
  url,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  alt: z.string(),
  /** Ponto que não pode ser cortado quando a foto vira retrato (object-position). */
  focus: z.string().regex(/^\d{1,3}% \d{1,3}%$/, 'formato "50% 40%"').nullish(),
});

export const Link = z.object({ label: z.string().min(1), href: z.string().min(1) });

// ---------- Topo da home ----------
export const HeroPhoto = z.object({
  image: Img,
  caption: z.string(),
  /** Texto especial: substitui o subtítulo enquanto esta foto está na tela. */
  text: z.string().nullish(),
});
export const Hero = z.object({
  eyebrow: z.string(),
  /** Quebra de linha com \n. "{anos}" vira a idade do Clube. */
  title: z.string().min(1),
  subtitle: z.string().nullish(),
  ctas: z.array(Link).max(2),
  photos: z.array(HeroPhoto).min(1).max(8),
});

// ---------- Carrossel de destaques ----------
export const Highlight = z.object({
  id: z.string().min(1),
  kicker: z.string().nullish(),
  title: z.string().min(1),
  description: z.string().nullish(),
  image: Img.nullable(),
  imageMobile: Img.nullish(),
  link: Link.nullish(),
  color: z.enum(AREAS).nullish(),
});

// ---------- Referências cruzadas (galeria ↔ evento, galeria ↔ notícias) ----------
export const GalleryRef = z.object({ slug, title: z.string(), date: isoDate, cover: Img.nullable(), photoCount: z.number().int().nonnegative() });
export const EventRef = z.object({ slug, title: z.string(), startsAt: isoDateTime });
export const NewsRef = z.object({ slug, title: z.string(), publishedAt: isoDateTime });

// ---------- Eventos ----------
export const ClubEvent = z.object({
  slug,
  title: z.string().min(1),
  startsAt: isoDateTime,
  endsAt: isoDateTime.nullish(),
  place: z.string(),
  summary: z.string(),
  image: Img.nullish(),
  free: z.boolean(),
  links: z.array(Link),
  galleries: z.array(GalleryRef),
});

// ---------- Notícias ----------
export const NewsCategory = z.object({ slug, name: z.string().min(1) });
export const NewsSummary = z.object({
  slug,
  title: z.string().min(1),
  excerpt: z.string(),
  category: NewsCategory,
  publishedAt: isoDateTime,
  updatedAt: isoDateTime.nullish(),
  cover: Img.nullish(),
});
export const News = NewsSummary.extend({
  /** HTML do editor do sistema interno. Sempre passa por src/lib/richText.ts antes de ir à tela. */
  body: z.string(),
  galleries: z.array(GalleryRef),
});

// ---------- Modalidades ----------
export const AGES = ["Infantil", "Juvenil", "Adulto", "Melhor idade"] as const;
export const SportClass = z.object({ day: z.string(), time: z.string(), ages: z.string(), teacher: z.string(), place: z.string() });
export const SportPrice = z.object({ label: z.string(), member: z.number().nonnegative(), nonMember: z.number().nonnegative(), enrollment: z.number().nonnegative().nullish() });
export const Sport = z.object({
  slug,
  name: z.string().min(1),
  summary: z.string(),
  /** Nome de ícone de src/components/Icon.tsx; desconhecido desenha um círculo. */
  icon: z.string(),
  image: Img.nullish(),
  ages: z.array(z.enum(AGES)),
  classes: z.array(SportClass),
  prices: z.array(SportPrice),
});

// ---------- Galerias ----------
export const GallerySummary = GalleryRef.extend({ event: EventRef.nullable() });
export const Gallery = GallerySummary.extend({ photos: z.array(Img), news: z.array(NewsRef) });

// ---------- Configurações (rodapé, contatos, links) ----------
export const Settings = z.object({
  hours: z.array(z.object({ label: z.string(), lines: z.array(z.string()) })),
  units: z.array(z.object({ name: z.string(), short: z.string(), address: z.string(), cep: z.string(), cnpj: z.string(), mapUrl: z.string() })),
  phones: z.array(z.string()),
  /** Número do WhatsApp de atendimento, exibido nos botões "Tirar dúvidas". */
  whatsapp: z.string().nullish(),
  email: z.string(),
  social: z.array(z.object({ label: z.string(), url: z.string() })),
  external: z.object({ memberPortal: z.string(), spaces: z.string(), tickets: z.string() }),
});

// ---------- Vídeos (YouTube, buscado pelo próprio site) ----------
export const Video = z.object({ id: z.string(), title: z.string(), publishedAt: z.string(), thumb: z.string().nullish() });

export const paginated = <T extends z.ZodTypeAny>(item: T) =>
  z.object({ items: z.array(item), page: z.number().int().min(1), pages: z.number().int().min(1), total: z.number().int().nonnegative() });

/** Etiquetas de cache que o backend pode enviar em POST /api/revalidate. */
export const TAGS = ["hero", "highlights", "events", "news", "sports", "galleries", "settings"] as const;
export type Tag = (typeof TAGS)[number];

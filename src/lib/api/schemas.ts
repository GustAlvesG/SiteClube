import { z } from "zod";
import { AREAS } from "@/lib/areas";
import { GROUP_KEYS } from "@/lib/boards";
import { DOC_TYPES, type DocType } from "@/lib/documents";

/**
 * Formato dos dados que as páginas recebem. O que vem do banco (src/lib/cms) e as fixtures passam por
 * estes esquemas; os tipos do front saem daqui (types.ts).
 * Mudou um campo? Mude junto: o cadastro (src/cms), a leitura (src/lib/cms), as fixtures e a documentação.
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
  /** HTML gerado a partir do editor do painel. Sempre passa por src/lib/richText.ts antes de ir à tela. */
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
  /** Turmas, horários e valores em texto livre (HTML do painel). */
  details: z.string().nullish(),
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

// ---------- Institucional ----------
export const PageSummary = z.object({ slug, title: z.string().min(1), section: z.enum(["o-clube", "administracao"]) });
export const Page = PageSummary.extend({ image: Img.nullish(), body: z.string() });

// ---------- Poderes do Clube (grupos em src/lib/boards.ts) ----------
export const PersonRole = z.object({
  group: z.enum(GROUP_KEYS),
  role: z.string().nullish(),
  /** Anos do mandato; só ex-presidentes. */
  from: z.number().int().nullish(),
  to: z.number().int().nullish(),
});
export const Person = z.object({ id: z.string(), name: z.string().min(1), photo: Img.nullable(), inMemoriam: z.boolean(), roles: z.array(PersonRole) });
/** HTML por poder (chave = endereço da aba) e o do fim de todas as abas. */
export const BoardTexts = z.object({ boards: z.record(z.string(), z.string()), footer: z.string() });

export const Faq = z.object({ id: z.string(), question: z.string(), answer: z.string() });
export const Doc = z.object({
  id: z.string(),
  title: z.string(),
  type: z.enum(Object.keys(DOC_TYPES) as [DocType, ...DocType[]]),
  year: z.number().int().nullish(),
  month: z.number().int().nullish(),
  /** Edital, nos Projetos CBC. */
  group: z.string().nullish(),
  url,
  /** Tamanho em bytes. */
  size: z.number().int().nullish(),
});

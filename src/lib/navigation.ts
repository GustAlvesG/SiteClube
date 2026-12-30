import type { PageSummary } from "@/lib/api/types";
import { moduloVisivel } from "@/socio/utils/modulos";
import { SECTION_AREA, type Area } from "./areas";
import { BOARDS_PATH } from "./boards";

/**
 * Menu do site, em um só lugar. Cabeçalho, barra inferior (celular), menu completo e rodapé leem daqui.
 * As páginas institucionais entram sozinhas: publicou no painel, aparece no grupo da seção dela.
 */
export type NavItem = { label: string; href: string };
export type NavGroup = { label: string; area: Area; icon: string; items: NavItem[] };

/** Ordem = importância: as 4 primeiras ficam na barra inferior do celular; da 6ª em diante o cabeçalho só mostra em tela larga. */
export const PRIMARY: (NavItem & { icon: string; area: Area })[] = [
  { label: "Início", href: "/", icon: "home", area: SECTION_AREA.inicio },
  { label: "Quadras", href: "/quadras", icon: "court", area: SECTION_AREA.quadras },
  { label: "Ingressos", href: "/ingressos", icon: "ticket", area: SECTION_AREA.ingressos },
  { label: "Esportes", href: "/esportes", icon: "trophy", area: SECTION_AREA.esportes },
  { label: "Agenda", href: "/eventos", icon: "calendar", area: SECTION_AREA.eventos },
  { label: "Notícias", href: "/noticias", icon: "news", area: SECTION_AREA.noticias },
  { label: "Fotos", href: "/fotos", icon: "image", area: SECTION_AREA.fotos },
];

/** Serviços que usam o Lara (src/socio). Os ainda não liberados somem sozinhos (src/socio/utils/modulos.ts). */
export const SERVICES: NavItem[] = [
  { label: "Reservar quadra", href: "/quadras" },
  ...(moduloVisivel("social") ? [{ label: "Espaços sociais", href: "/espacos-sociais" }] : []),
  { label: "Ingressos", href: "/ingressos" },
  { label: "Torneios", href: "/torneios" },
  { label: "Replay das quadras", href: "/replay" },
  { label: "Luz da quadra", href: "/luz" },
  { label: "Assinatura de documentos", href: "/assinar" },
];

/** Área do sócio que entrou: aparece no menu no lugar do botão Entrar. */
export const ACCOUNT: NavItem[] = [
  { label: "Meu perfil", href: "/profile" },
  { label: "Meus agendamentos", href: "/profile?tab=schedules" },
  { label: "Meus ingressos", href: "/ingressos/meus" },
  { label: "Minhas inscrições em torneios", href: "/torneios/inscricoes" },
  { label: "Meus vídeos", href: "/meus-videos" },
  ...(moduloVisivel("social") ? [{ label: "Minhas reservas de espaços", href: "/espacos-sociais/reservas" }] : []),
];

export const pageHref = (p: PageSummary) => `/${p.section}/${p.slug}`;

export function navGroups(pages: PageSummary[]): NavGroup[] {
  const of = (section: PageSummary["section"]) => pages.filter((p) => p.section === section).map((p) => ({ label: p.title, href: pageHref(p) }));
  return [
    { label: "Serviços", area: SECTION_AREA.servicos, icon: "grid", items: SERVICES },
    { label: "O Clube", area: SECTION_AREA.clube, icon: "building", items: [
      ...of("o-clube"),
      { label: "Revista Informa Clube", href: "/revista" },
      { label: "Dúvidas frequentes", href: "/duvidas" },
    ] },
    { label: "Administração", area: SECTION_AREA.administracao, icon: "doc", items: [
      { label: "Os poderes do Clube", href: BOARDS_PATH },
      ...of("administracao"),
      { label: "Transparência", href: "/transparencia" },
      { label: "Documentos e atas", href: "/transparencia?tipo=atas" },
      { label: "Projetos CBC", href: "/projetos-cbc" },
    ] },
    { label: "Atendimento", area: SECTION_AREA.contato, icon: "chat", items: [
      { label: "Fale conosco", href: "/contato" },
      { label: "Ouvidoria", href: "/ouvidoria" },
      { label: "Localização", href: "/localizacao" },
    ] },
  ];
}

import type { PageSummary } from "@/lib/api/types";
import { SECTION_AREA, type Area } from "./areas";
import { BOARDS_PATH } from "./boards";

/**
 * Menu do site, em um só lugar. Cabeçalho, barra inferior (celular), menu completo e rodapé leem daqui.
 * As páginas institucionais entram sozinhas: publicou no painel, aparece no grupo da seção dela.
 */
export type NavItem = { label: string; href: string };
export type NavGroup = { label: string; area: Area; icon: string; items: NavItem[] };

export const PRIMARY: (NavItem & { icon: string; area: Area })[] = [
  { label: "Início", href: "/", icon: "home", area: SECTION_AREA.inicio },
  { label: "Esportes", href: "/esportes", icon: "trophy", area: SECTION_AREA.esportes },
  { label: "Agenda", href: "/eventos", icon: "calendar", area: SECTION_AREA.eventos },
  { label: "Notícias", href: "/noticias", icon: "news", area: SECTION_AREA.noticias },
  { label: "Fotos", href: "/fotos", icon: "image", area: SECTION_AREA.fotos },
];

export const pageHref = (p: PageSummary) => `/${p.section}/${p.slug}`;

export function navGroups(pages: PageSummary[]): NavGroup[] {
  const of = (section: PageSummary["section"]) => pages.filter((p) => p.section === section).map((p) => ({ label: p.title, href: pageHref(p) }));
  return [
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

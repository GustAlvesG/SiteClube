import { SECTION_AREA, type Area } from "./areas";

/**
 * Menu inteiro do site, em um só lugar. Cabeçalho, barra inferior (celular), menu completo e
 * rodapé leem daqui; o HTML do menu aparece uma vez só (o site atual repetia o menu três vezes).
 * `ready: false` = rota ainda não implementada (fases 5 e 6); o link leva à página antiga.
 */
export type NavItem = { label: string; href: string; ready?: boolean; external?: boolean };
export type NavGroup = { label: string; area: Area; icon: string; items: NavItem[] };

const LEGACY = "https://www.clubedosfuncionarios.com.br/site";

export const PRIMARY: (NavItem & { icon: string; area: Area })[] = [
  { label: "Início", href: "/", icon: "home", area: SECTION_AREA.inicio, ready: true },
  { label: "Esportes", href: "/esportes", icon: "trophy", area: SECTION_AREA.esportes, ready: true },
  { label: "Agenda", href: "/eventos", icon: "calendar", area: SECTION_AREA.eventos, ready: true },
  { label: "Notícias", href: "/noticias", icon: "news", area: SECTION_AREA.noticias, ready: true },
  { label: "Fotos", href: "/fotos", icon: "image", area: SECTION_AREA.fotos, ready: true },
];

export const GROUPS: NavGroup[] = [
  {
    label: "O Clube", area: SECTION_AREA.clube, icon: "building",
    items: [
      { label: "História do Clube", href: `${LEGACY}/clube/historia`, external: true },
      { label: "Hino do Clube", href: `${LEGACY}/clube/hino`, external: true },
      { label: "Missão, visão e valores", href: `${LEGACY}/clube/missao-visao-valores`, external: true },
      { label: "Sede Social", href: `${LEGACY}/clube/sede-social`, external: true },
      { label: "PET – Praça de Esportes Tabajaras", href: `${LEGACY}/clube/pet`, external: true },
      { label: "Cine 9 de Abril", href: `${LEGACY}/clube/9-de-abril`, external: true },
      { label: "Revista Informa Clube", href: `${LEGACY}/clube/revista`, external: true },
      { label: "Dúvidas frequentes", href: `${LEGACY}/clube/faq`, external: true },
    ],
  },
  {
    label: "Administração", area: SECTION_AREA.administracao, icon: "doc",
    items: [
      { label: "Os poderes do Clube", href: `${LEGACY}/administracao/poderes`, external: true },
      { label: "Documentos e atas", href: `${LEGACY}/administracao/documentos`, external: true },
      { label: "Transparência", href: `${LEGACY}/administracao/transparencia`, external: true },
      { label: "Projetos CBC", href: `${LEGACY}/projetos-cbc`, external: true },
    ],
  },
  {
    label: "Atendimento", area: SECTION_AREA.contato, icon: "chat",
    items: [
      { label: "Fale conosco", href: `${LEGACY}/contato/fale-conosco`, external: true },
      { label: "Ouvidoria", href: `${LEGACY}/contato/ouvidoria`, external: true },
      { label: "Localização", href: `${LEGACY}/clube/localizacao`, external: true },
    ],
  },
];

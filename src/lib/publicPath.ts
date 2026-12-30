import { boardHref, boardOf, BOARDS_PATH } from "./boards";

type Doc = { slug?: string | null; section?: string | null; roles?: { group?: string | null }[] | null };

/** Endereço no site de um item do painel; null se ele ainda não tem página. Usado por "Ver no site", prévia e tela inicial. */
export function publicPath(slug: string, doc: Doc): string | null {
  const item = (base: string) => (doc.slug ? `${base}/${doc.slug}` : null);
  switch (slug) {
    case "news": return item("/noticias");
    case "events": return item("/eventos");
    case "galleries": return item("/fotos");
    case "sports": return item("/esportes");
    case "pages": return doc.section ? item(`/${doc.section}`) : null;
    case "highlights": case "home-hero": case "site-settings": return "/";
    case "people": {
      const board = boardOf(doc.roles?.[0]?.group ?? "");
      return board ? boardHref(board.slug) : null;
    }
    case "board-texts": return BOARDS_PATH;
    case "faq": return "/duvidas";
    default: return null;
  }
}

/** Só caminhos simples deste site: impede que /previa/sair vire redirecionamento para fora. */
export const localPath = (p: string | null) => (p && /^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/.test(p) ? p : "/");

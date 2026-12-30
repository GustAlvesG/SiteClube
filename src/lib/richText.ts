import sanitizeHtml, { type Attributes } from "sanitize-html";
import { comBaseUmaVez } from "@/socio/utils/base-path";

/**
 * Limpa o HTML gerado pelo editor do painel (notícias e páginas) antes de ir à tela.
 * Lista do que passa: allowedTags, abaixo. Todo o resto é descartado, inclusive
 * style, class, cores e fontes: o visual segue sempre a identidade do site (.rich-text no CSS).
 * Roda no servidor; o navegador recebe só o HTML já limpo.
 */
const YOUTUBE = /^https:\/\/(?:www\.)?(?:youtube\.com|youtube-nocookie\.com)\/embed\/([\w-]{6,20})/;

export function cleanHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: [
      "p", "h2", "h3", "h4", "strong", "b", "em", "i", "u", "s", "blockquote", "br", "hr",
      "ul", "ol", "li", "a", "figure", "figcaption", "img",
      "table", "thead", "tbody", "tr", "th", "td", "caption", "iframe",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "width", "height", "loading", "decoding"],
      th: ["colspan", "rowspan", "scope"],
      td: ["colspan", "rowspan"],
      iframe: ["src", "title", "loading", "allow", "allowfullscreen", "referrerpolicy"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["https"], iframe: ["https"] },
    allowProtocolRelative: false,
    // h1 é o título da página: títulos do texto descem um nível.
    transformTags: {
      h1: "h2",
      b: "strong",
      i: "em",
      a: (tag, attribs) => {
        const external = /^https?:\/\//.test(attribs.href ?? "");
        const a: Attributes = external ? { href: attribs.href, target: "_blank", rel: "noopener" } : { href: comBaseUmaVez(attribs.href ?? "") };
        return { tagName: "a", attribs: a };
      },
      img: (tag, attribs) => ({ tagName: "img", attribs: { ...attribs, alt: attribs.alt ?? "", loading: "lazy", decoding: "async" } }),
      iframe: (tag, attribs) => {
        const id = attribs.src?.match(YOUTUBE)?.[1];
        // Só vídeo do YouTube, sempre pela versão sem cookies; qualquer outro iframe é removido.
        if (!id) return { tagName: "removed", attribs: {} as Attributes };
        return {
          tagName: "iframe",
          attribs: {
            src: `https://www.youtube-nocookie.com/embed/${id}`,
            title: attribs.title || "Vídeo do YouTube",
            loading: "lazy",
            allow: "encrypted-media; picture-in-picture",
            allowfullscreen: "",
            referrerpolicy: "strict-origin-when-cross-origin",
          },
        };
      },
    },
    exclusiveFilter: (frame) => frame.tag === "removed",
  });
}

import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";
import { BASE_PATH } from "./src/socio/utils/base-path";

/**
 * Redirecionamentos 301 do site antigo (/site/...). Ao criar rota que substitui uma antiga, acrescente aqui.
 * PDFs e o que não estiver nesta lista caem em src/app/site/[...path]/route.ts.
 */
const legacy: [string, string][] = [
  ["/site", "/"],
  ["/site/noticias", "/noticias"],
  ["/site/noticias/:id/:slug", "/noticias/:slug"],
  ["/site/esportes/:slug", "/esportes/:slug"],
  ["/site/galerias", "/fotos"],
  ["/site/galerias/:slug*", "/fotos"],
  ["/site/projetos-cbc", "/projetos-cbc"],
  ["/site/clube/faq", "/duvidas"],
  ["/site/clube/clube/faq", "/duvidas"],
  ["/site/clube/informa-clube", "/revista"],
  ["/site/clube/localizacao", "/localizacao"],
  ["/site/clube/:slug", "/o-clube/:slug"],
  ["/site/administracao/transparencia", "/transparencia"],
  ["/site/administracao/documentos-e-atas", "/transparencia?tipo=atas"],
  ["/site/administracao/:slug", "/administracao/:slug"],
  ["/site/contato/fale-conosco", "/contato"],
  ["/site/contato/ouvidoria", "/ouvidoria"],
  ["/site/assets/audio/hino.mp3", "/audio/hino.mp3"],
];

const security = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

/** Telas com CPF, foto, documentos ou token no endereço: fora de buscadores, sem cache, sem Referer e sem moldura. */
const PRIVATE = [
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
  { key: "Cache-Control", value: "private, max-age=0, no-store" }, // vence o Cache-Control que a rota mandar
  { key: "Referrer-Policy", value: "no-referrer" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Frame-Options", value: "DENY" },
  // Foto de quem assina e leitor de QR da entrada: as únicas telas do site que usam a câmera.
  { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
];
/** O link do pedido de ingresso chega por e-mail com o token no endereço. */
const TICKET_ORDER = [
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
  { key: "Cache-Control", value: "no-store, max-age=0" },
  { key: "Referrer-Policy", value: "no-referrer" },
];

const config: NextConfig = {
  // NEXT_DIST_DIR permite um build separado (ex.: .next-check) sem apagar o .next de um `npm run dev` aberto.
  // Os dois na mesma pasta se sobrescrevem e o dev passa a servir a página sem CSS/JS (404).
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // Homologação: NEXT_PUBLIC_BASE_PATH=/homolog no build. Vazio = raiz. Regras: docs/homologacao.md.
  basePath: BASE_PATH,
  poweredByHeader: false,
  // Em desenvolvimento, o modo estrito roda cada efeito duas vezes: seriam duas chamadas ao Lara por tela (câmera, PDF, carrinho).
  reactStrictMode: false,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 100],
    // Imagens do painel são do próprio site; de fora, só as miniaturas do YouTube.
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com" }],
  },
  async headers() {
    // Em chave repetida vale a última regra: as específicas vêm depois da geral.
    return [
      { source: "/:path*", headers: security },
      { source: "/assinar/:path*", headers: PRIVATE },
      { source: "/termo-menores/:path*", headers: PRIVATE },
      { source: "/ingressos/pedido/:path*", headers: TICKET_ORDER },
    ];
  },
  async redirects() {
    return [
      ...legacy.map(([source, destination]) => ({ source, destination, permanent: true })),
      // A home do antigo site de reservas (cfcsn.com.br/?area=social) virou /quadras.
      { source: "/", has: [{ type: "query" as const, key: "area", value: "(?<area>social|torneios)" }], destination: "/quadras", permanent: false },
    ];
  },
};

export default withPayload(config);

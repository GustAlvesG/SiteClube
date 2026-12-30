import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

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

const config: NextConfig = {
  // NEXT_DIST_DIR permite um build separado (ex.: .next-check) sem apagar o .next de um `npm run dev` aberto.
  // Os dois na mesma pasta se sobrescrevem e o dev passa a servir a página sem CSS/JS (404).
  distDir: process.env.NEXT_DIST_DIR || ".next",
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    // Imagens do painel são do próprio site; de fora, só as miniaturas do YouTube.
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com" }],
  },
  async headers() {
    return [{ source: "/:path*", headers: security }];
  },
  async redirects() {
    return legacy.map(([source, destination]) => ({ source, destination, permanent: true }));
  },
};

export default withPayload(config);

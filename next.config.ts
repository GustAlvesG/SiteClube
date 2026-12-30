import type { NextConfig } from "next";

/**
 * Redirecionamentos 301 das URLs antigas (/site/...). A lista completa entra na fase 7;
 * aqui ficam as que já têm rota nova. Ao criar rota, acrescente o redirect correspondente.
 */
const legacy: [string, string][] = [
  ["/site", "/"],
  ["/site/noticias", "/noticias"],
  ["/site/noticias/:id/:slug", "/noticias/:slug"],
  ["/site/esportes/:slug", "/esportes/:slug"],
  ["/site/galerias", "/fotos"],
  ["/site/galerias/:slug*", "/fotos"],
  ["/site/clube/faq", "/duvidas"],
  ["/site/clube/localizacao", "/localizacao"],
  ["/site/contato/fale-conosco", "/contato"],
];

/**
 * Hosts liberados para next/image. Os endereços das imagens vêm prontos do backend; aqui entram
 * o host da API_URL, os de IMAGE_HOSTS (separados por vírgula) e as miniaturas do YouTube.
 * Lido no build: mudou o host das imagens, refaça o build.
 */
const host = (u?: string) => {
  try { return u ? new URL(u).hostname : null; } catch { return null; }
};
const imageHosts = Array.from(new Set([
  host(process.env.API_URL),
  ...(process.env.IMAGE_HOSTS ?? "").split(",").map((h) => h.trim()),
  "i.ytimg.com",
].filter((h): h is string => !!h)));

const config: NextConfig = {
  // NEXT_DIST_DIR permite um build separado (ex.: .next-check) sem apagar o .next de um `npm run dev` aberto.
  // Os dois na mesma pasta se sobrescrevem e o dev passa a servir a página sem CSS/JS (404).
  distDir: process.env.NEXT_DIST_DIR || ".next",
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: imageHosts.map((hostname) => ({ protocol: "https" as const, hostname })),
  },
  async redirects() {
    return legacy.map(([source, destination]) => ({ source, destination, permanent: true }));
  },
};

export default config;

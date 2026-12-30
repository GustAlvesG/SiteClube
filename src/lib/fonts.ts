import localFont from "next/font/local";

/**
 * Fontes auto-hospedadas (pacotes @fontsource-variable, versões fixas no package.json), servidas pelo
 * próprio site, tanto nas páginas quanto no painel. Não usamos next/font/google: ele baixa do Google a cada build e,
 * quando a resposta falha, o build quebra ("An error occurred in next/font"). Subconjunto latin: cobre os acentos do português.
 */
const display = localFont({ src: "../../node_modules/@fontsource-variable/unbounded/files/unbounded-latin-wght-normal.woff2", weight: "200 900", variable: "--font-display", display: "swap" });
const sans = localFont({ src: "../../node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2", weight: "300 900", variable: "--font-sans", display: "swap" });
const mono = localFont({ src: "../../node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2", weight: "100 800", variable: "--font-mono", display: "swap" });

/** Classes para o <html>. */
export const fontVars = `${display.variable} ${sans.variable} ${mono.variable}`;

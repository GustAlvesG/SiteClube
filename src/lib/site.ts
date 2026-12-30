/** Endereço público do site, sem barra no fim (NEXT_PUBLIC_SITE_URL, lido no build). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.clubedosfuncionarios.com.br").replace(/\/$/, "");

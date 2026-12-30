import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Footer } from "@/components/Footer";
import { SiteChrome } from "@/components/Shell";
import { api, orEmpty } from "@/lib/api";
import { FOUNDED } from "@/lib/hero";
import { navGroups } from "@/lib/navigation";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

/**
 * Fontes auto-hospedadas (pacotes @fontsource-variable, versões fixas no package.json), servidas pelo
 * próprio site. Não usamos next/font/google: ele baixa do Google a cada build e, quando a resposta falha,
 * o build quebra ("An error occurred in next/font"). Subconjunto latin: cobre os acentos do português.
 */
const display = localFont({ src: "../../../node_modules/@fontsource-variable/unbounded/files/unbounded-latin-wght-normal.woff2", weight: "200 900", variable: "--font-display", display: "swap" });
const sans = localFont({ src: "../../../node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2", weight: "300 900", variable: "--font-sans", display: "swap" });
const mono = localFont({ src: "../../../node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2", weight: "100 800", variable: "--font-mono", display: "swap" });
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Clube dos Funcionários", template: "%s · Clube dos Funcionários" },
  description: "Esportes, eventos, notícias e serviços do Clube dos Funcionários da CSN, em Volta Redonda.",
  openGraph: { type: "website", locale: "pt_BR", siteName: "Clube dos Funcionários" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#1C1417" },
  ],
};

/** Aplica o tema antes da primeira pintura (sem piscar): escolha salva, senão a do sistema. */
const themeScript = `try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [settings, pages] = await Promise.all([api.settings(), orEmpty(api.pages(), [], "páginas do menu")]);
  const groups = navGroups(pages);
  const [main] = settings.units;
  // Dados estruturados para buscadores. "<" escapado: texto do painel não fecha o <script>.
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org", "@type": "SportsClub", name: "Clube dos Funcionários", url: SITE_URL, foundingDate: String(FOUNDED),
    email: settings.email, telephone: settings.phones[0], sameAs: settings.social.map((s) => s.url),
    address: main && { "@type": "PostalAddress", streetAddress: main.address, postalCode: main.cep, addressLocality: "Volta Redonda", addressRegion: "RJ", addressCountry: "BR" },
  }).replace(/</g, "\\u003c");
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth" className={`${display.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-grena focus:px-5 focus:py-3 focus:font-bold focus:text-white">
          Pular para o conteúdo
        </a>
        <SiteChrome links={settings.external} groups={groups} />
        <main id="conteudo" className="min-h-[60vh]">{children}</main>
        <Footer settings={settings} groups={groups} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      </body>
    </html>
  );
}

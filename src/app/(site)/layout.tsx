import type { Metadata } from "next";
import { FaixaHomologacao } from "@/components/FaixaHomologacao";
import { Footer } from "@/components/Footer";
import { PreviewBar } from "@/components/PreviewBar";
import { SiteChrome } from "@/components/Shell";
import { api, orEmpty } from "@/lib/api";
import { fontVars } from "@/lib/fonts";
import { FOUNDED } from "@/lib/hero";
import { navGroups } from "@/lib/navigation";
import { SITE_URL } from "@/lib/site";
import { themeScript } from "@/lib/theme";
import CascaDoSite from "@/socio/components/casca-do-site";
import { EM_HOMOLOGACAO } from "@/socio/utils/base-path";
import "./globals.css";
import "@/socio/styles/base.css";
import "@/socio/styles/icones";

const MARCA = EM_HOMOLOGACAO ? "[Homologação] " : "";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${MARCA}Clube dos Funcionários`, template: `${MARCA}%s · Clube dos Funcionários` },
  ...(EM_HOMOLOGACAO && { robots: { index: false, follow: false } }),
  description: "Esportes, eventos, notícias e serviços do Clube dos Funcionários da CSN, em Volta Redonda.",
  openGraph: { type: "website", locale: "pt_BR", siteName: "Clube dos Funcionários" },
};

export { viewport } from "@/lib/theme";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [settings, pages, previewing] = await Promise.all([api.settings(), orEmpty(api.pages(), [], "páginas do menu"), api.previewing()]);
  const groups = navGroups(pages);
  const [main] = settings.units;
  // Dados estruturados para buscadores. "<" escapado: texto do painel não fecha o <script>.
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org", "@type": "SportsClub", name: "Clube dos Funcionários", url: SITE_URL, foundingDate: String(FOUNDED),
    email: settings.email, telephone: settings.phones[0], sameAs: settings.social.map((s) => s.url),
    address: main && { "@type": "PostalAddress", streetAddress: main.address, postalCode: main.cep, addressLocality: "Volta Redonda", addressRegion: "RJ", addressCountry: "BR" },
  }).replace(/</g, "\\u003c");
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth" className={fontVars} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-grena focus:px-5 focus:py-3 focus:font-bold focus:text-white">
          Pular para o conteúdo
        </a>
        <FaixaHomologacao />
        {previewing && <PreviewBar />}
        <CascaDoSite>
        <SiteChrome links={settings.external} groups={groups} />
        <main id="conteudo" className="min-h-[60vh]">{children}</main>
        <Footer settings={settings} groups={groups} />
        </CascaDoSite>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      </body>
    </html>
  );
}

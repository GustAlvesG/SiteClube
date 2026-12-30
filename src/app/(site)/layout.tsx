import type { Metadata, Viewport } from "next";
import { Footer } from "@/components/Footer";
import { PreviewBar } from "@/components/PreviewBar";
import { SiteChrome } from "@/components/Shell";
import { api, orEmpty } from "@/lib/api";
import { fontVars } from "@/lib/fonts";
import { FOUNDED } from "@/lib/hero";
import { navGroups } from "@/lib/navigation";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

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
        {previewing && <PreviewBar />}
        <SiteChrome links={settings.external} groups={groups} />
        <main id="conteudo" className="min-h-[60vh]">{children}</main>
        <Footer settings={settings} groups={groups} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      </body>
    </html>
  );
}

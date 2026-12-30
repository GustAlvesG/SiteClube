import type { Metadata } from "next";
import { ToastContainer } from "react-toastify";
import CascaDoSite from "@/socio/components/casca-do-site";
import { FaixaHomologacao } from "@/components/FaixaHomologacao";
import { fontVars } from "@/lib/fonts";
import { SITE_URL } from "@/lib/site";
import { themeScript } from "@/lib/theme";
import { EM_HOMOLOGACAO } from "@/socio/utils/base-path";
import "../(site)/globals.css";
import "@/socio/styles/base.css";
import "@/socio/styles/icones";

export { viewport } from "@/lib/theme";

const MARCA = EM_HOMOLOGACAO ? "[Homologação] " : "";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${MARCA}Clube dos Funcionários`, template: `${MARCA}%s · Clube dos Funcionários` },
  ...(EM_HOMOLOGACAO && { robots: { index: false, follow: false } }),
};

/** Telas de uso isolado, sem o menu do site: login, assinatura, entrada do evento, equipe do torneio, aprovação e painel de números. */
export default function AvulsoLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth" className={fontVars} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="socio avulso">
        <FaixaHomologacao />
        <CascaDoSite>{children}</CascaDoSite>
        <ToastContainer position="bottom-right" autoClose={5000} hideProgressBar closeOnClick pauseOnFocusLoss={false} draggable pauseOnHover={false} theme="light" />
      </body>
    </html>
  );
}

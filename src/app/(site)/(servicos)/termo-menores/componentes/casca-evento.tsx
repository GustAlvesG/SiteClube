'use client';

/**
 * Casca das telas do link fixo do evento: o visual do site (cabeçalho, menu,
 * rodapé), como as páginas de Eventos. O caminho "Sou sócio" usa o login do site.
 */

import type { ReactNode } from 'react';
import globalStyle from '@/socio/styles/page.module.css';
import ui from '@/socio/styles/ui.module.css';
import { PageHeader } from '@/socio/components/UI/ui';

interface Props {
  titulo: string;
  lead?: string | null;
  voltar?: string;
  children: ReactNode;
}

export default function CascaEvento({ titulo, lead, voltar, children }: Props) {
  return (
    <div className={globalStyle.page}>
      <div className={`${globalStyle.main} ${ui.page}`}>
        <PageHeader backHref={voltar} kicker="Termo de Menores" title={titulo} lead={lead ?? undefined} />
        {children}
      </div>
    </div>
  );
}

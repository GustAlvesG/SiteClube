import type { ReactNode } from "react";
import { BoardTabs } from "@/components/BoardTabs";
import { Page, PageTitle } from "@/components/ui";
import { SECTION_AREA } from "@/lib/areas";

/** Título e abas ficam aqui para não remontar a cada troca: a faixa de abas mantém a posição no celular. */
export default function BoardsLayout({ children }: { children: ReactNode }) {
  return (
    <Page>
      <PageTitle title="Os poderes do Clube" icon="users" area={SECTION_AREA.administracao} />
      <BoardTabs />
      {children}
    </Page>
  );
}

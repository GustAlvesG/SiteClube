# Agenda (eventos)

Rotas `/eventos` (rótulo no menu: **Agenda**) e `/eventos/[slug]`. Cor de módulo `freela`. Revalida a cada 5 min
. Eventos são cadastrados no painel.

- **Lista** (`src/app/(site)/eventos/page.tsx`): eventos que ainda não terminaram, agrupados por mês do início.
- **Cartão** (`EventCard` em `src/components/Cards.tsx`):
  - Bloco de data na cor do módulo, dia da semana e hora. Com fim cadastrado, mostra "até 23h30" (mesmo dia) ou
    "até 12/10, 23h00" (outro dia), calculado por `eventEnd` em `src/lib/format.ts`.
  - Local, selo "Entrada gratuita" (estado `ok`, com ícone e texto).
  - Links do cadastro (`links[]`): o primeiro vira botão cheio, os demais com contorno. Externos abrem em nova aba.
  - Galerias ligadas viram "Ver fotos" (ou o título de cada galeria, se houver mais de uma).
  - O título leva a `/eventos/[slug]`. O cartão também tem `id={slug}`, para âncoras `/eventos#slug`.
- **Página do evento** (`src/app/(site)/eventos/[slug]/page.tsx`): existe também para eventos passados, porque as galerias
  apontam para ela. Mostra imagem (se houver), o cartão com `onPage` (sem título e sem "Ver fotos" repetidos) e a
  seção "Fotos" com as galerias ligadas.
- **Dados:** `api.events({ from?, to? })`, `api.event(slug)`, tipo `ClubEvent` (`startsAt`, `endsAt`, `place`,
  `summary`, `image`, `free`, `links[]`, `galleries[]`). Formato: `src/lib/api/schemas.ts`; leitura: `src/lib/cms/index.ts`. Todos os
  eventos das fixtures são exemplo.
- **Quando sai da agenda:** ao passar do fim; sem fim cadastrado, no fim do dia em que começa.

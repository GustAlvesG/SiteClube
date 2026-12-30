# Esportes

Rotas `/esportes` e `/esportes/[slug]`. Cor de módulo `reservas`. Revalida a cada 5 min; as 21 páginas de
modalidade são geradas no build (`generateStaticParams`).

- **Lista** (`src/app/(site)/esportes/page.tsx` + `src/components/SportsBrowser.tsx`): a lista vem inteira, então busca e
  filtros (idade, dia) rodam na página, sem ida ao servidor. Contador com `aria-live`; estado vazio com
  "Limpar filtros". Filtros grudam no topo só a partir de `md` (no celular ocupariam a tela).
- **Modalidade** (`src/app/(site)/esportes/[slug]/page.tsx`): tabelas de turmas (dia, horário, idade, professor, local) e
  valores (sócio, não sócio, matrícula). Abaixo de 768px cada linha vira bloco rotulado (`data-label`). Lateral com
  passos de matrícula e WhatsApp do atendimento.
- **Dados:** `api.sports()` / `api.sport(slug)`, tipo `Sport` (`classes[]`, `prices[]`, `ages[]`, `image`). Formato: `src/lib/api/schemas.ts`; leitura: `src/lib/cms/index.ts`. Faixas de idade fixas; turmas em texto livre. O filtro "Dia" sai
  das turmas por `classDays` (`src/lib/format.ts`), que reconhece "Segunda e quarta", "Seg/Qua", "Sábados".
  "Domingo" só aparece no filtro se alguma turma tiver domingo. WhatsApp do botão: `settings.whatsapp`.
  As fixtures têm turmas e valores **de exemplo** (`fixtures/sports.ts`); só os nomes das 21 modalidades são reais.
- **Redirect:** `/site/esportes/:slug` → `/esportes/:slug` (`next.config.ts`). Os slugs novos precisam bater com os antigos.
- **Texto livre (`details`):** o conteúdo do site antigo (turmas, professores, preços) entrou literal neste campo e aparece na página acima das
  tabelas. As tabelas (`classes`, `prices`), as idades e os filtros da lista só aparecem quando preenchidos no painel.

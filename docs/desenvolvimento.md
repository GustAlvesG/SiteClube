# Desenvolvimento do site (Next.js)

Guia técnico para quem vai mexer no código. Plano e decisões: [plano-implementacao.md](plano-implementacao.md).
Integração com o backend (contrato da API, .env, token): [plano-integracao-api.md](plano-integracao-api.md).
Identidade visual: [../Identidade visual.md](../Identidade%20visual.md). Animações: [movimento.md](movimento.md). Resumo de cada módulo: [resumo-modulos/](resumo-modulos/).

## Rodar

```bash
npm install
cp .env.example .env.local   # API_MODE=mock usa as fixtures; http exige API_URL e API_TOKEN
npm run dev                  # http://localhost:3000
npm test                     # Vitest
npm run typecheck
npm run build && npm start   # produção (NÃO rode com o `npm run dev` aberto: os dois usam a pasta .next)
npm run build:check          # build de verificação em .next-check (pode rodar com o dev aberto)
npm run start:check          # serve o build de verificação em http://localhost:3123
```

## Estrutura

| Caminho | O que tem |
|---|---|
| `src/app/` | Rotas (App Router). Cada pasta = uma URL. `layout.tsx` monta cabeçalho, barra inferior e rodapé. |
| `src/app/template.tsx` | Envolve cada página em `.page-enter` (entrada ao navegar). Ver [movimento.md](movimento.md). |
| `src/components/ui.tsx` | Peças sem estado: `Page`, `PageTitle`, `SectionHeader`, `Media`, `Pill`, `Card`, `EmptyState`, `FilterChips`, classes `btn`. |
| `src/components/Cards.tsx` | Cartões por tipo de conteúdo: `NewsCard`, `SportCard`, `GalleryCard`, `EventCard`. Use os mesmos na home, nas listas e na busca. |
| `src/components/Carousel.tsx` | Destaques da home (Embla). |
| `src/components/SectionNav.tsx` | Menu da página da home com scrollspy (indicador por `clip-path`). |
| `src/components/HeroSlideshow.tsx` + `src/lib/hero.ts` | Topo da home: `HeroProvider` (fotos em ordem aleatória, zoom lento, pausa) e `HeroSubtitle` (texto especial por foto). Dados de `api.hero()`; `{anos}` e o sorteio em `hero.ts`. |
| `public/images/banner/` | Fotos do topo no modo mock (`fixtures/hero.ts`). `public/images/exemplo/foto.svg`: foto de exemplo das galerias do mock. `public/images/clube-historia-1942.jpg`: colagem da seção História. |
| `src/components/CardRail.tsx` | Trilho horizontal com `scroll-snap`, contador e setas. |
| `src/components/Dialogs.tsx` | `VideoList` (player sob clique) e `Lightbox` (fotos). `<dialog>` nativo. |
| `src/components/Shell.tsx` | `SiteChrome` (cabeçalho, barra inferior, menu), `Logo`, `ThemeToggle`. |
| `src/components/Footer.tsx` | Rodapé com horários, contato e as duas unidades. |
| `src/lib/api/` | **Único acesso a dados** (só servidor). `schemas.ts` (contrato em Zod), `types.ts` (derivados), `index.ts` (objeto `api`, cliente com Bearer), `mock.ts` + `fixtures/` (modo mock). |
| `src/lib/youtube.ts` | Vídeos da home buscados no YouTube pelo servidor. |
| `src/lib/richText.ts` + `src/components/RichText.tsx` | Limpeza e exibição do HTML das notícias (estilo `.rich-text` no CSS). |
| `src/app/api/revalidate/route.ts` | Aviso de atualização chamado pelo sistema interno. |
| `src/lib/navigation.ts` | Menu inteiro. Item novo de menu = uma entrada aqui. |
| `src/lib/areas.ts` | Chaves de cor de módulo, `SECTION_AREA` e `areaVars()`. |
| `src/lib/format.ts` | Datas e dinheiro em pt-BR, fim de evento (`eventEnd`), dias das turmas (`classDays`). |
| `tests/` | Vitest. `site.test.ts`: mock e regras de cor/movimento. `api.test.ts`: contrato, cliente HTTP, revalidate, limpeza de HTML. |

## Regras

- **Cor é token.** Classes `bg-surface`, `text-ink-2`, `bg-grena`… Nada de `bg-white`, `text-gray-500`, hex ou
  `dark:` em componente. O teste `identidade visual` falha se aparecer. O tema escuro é a classe `dark` no `<html>`.
- **Cor de módulo** só por `style={areaVars("reservas")}` + classes `bg-area`/`text-area-ink`. Nunca monte classe
  com variável. Mapa seção → chave em `SECTION_AREA`.
- **Carmim só no logo** (`Logo` em `Shell.tsx`).
- **Dados só por `api`.** Componente não faz `fetch`. Para trocar para o backend: `API_MODE=http`, `API_URL` e
  `API_TOKEN` no `.env` (ver [plano-integracao-api.md](plano-integracao-api.md)). O token nunca vai ao navegador:
  `src/lib/api` tem `import "server-only"`.
- **Contrato mudou?** Mude `schemas.ts`, as fixtures e o plano de integração juntos; o teste de contrato confere.
- **HTML do cadastro** só entra na página por `RichText` (limpo no servidor). Nunca use `dangerouslySetInnerHTML` com dado da API.
- **Lista paginada busca no servidor** (parâmetros de URL, ex.: `/noticias?q=&categoria=&pagina=`); lista que vem
  inteira filtra na página (ex.: `SportsBrowser`).
- **Celular primeiro.** Alvos de toque ≥ 44px; barra inferior com as 4 seções mais usadas + Menu; trilhos sem cartão
  cortado no celular (largura toda; o pequeno, 2 por tela) e com setas sempre visíveis; tabelas viram blocos rotulados abaixo de 768px (`data-label`), sem rolagem lateral.
- **Movimento:** siga [movimento.md](movimento.md) (tokens `--ease-*`/`--dur-*`, classes `.press`, `.card-lift`, `IconSwap`). Nada se move sozinho sem botão de pausa; nada em loop; `prefers-reduced-motion` desliga animações e o autoplay.
- **Sem imagem → `Media`** desenha o substituto na cor do módulo. Imagens reais sempre via `next/image`.
- **Rota nova:** acrescente o redirect 301 da URL antiga em `next.config.ts` e o item em `navigation.ts`
  (tire o `external`/link legado quando a página nova existir).

## Estado (13/11/2026)

Fase 8, etapas 2 a 6, feitas no modo mock: contrato, cliente com token, `/api/revalidate`, texto formatado,
ligações galeria ↔ evento/notícias, página do evento, YouTube no servidor. Falta ligar ao backend real.

Fases 0 a 4 do plano feitas com dados mock: fundação, componentes, camada de dados, casca, home, Esportes,
Notícias, Fotos, Agenda e Busca. Ainda não feitas: fase 5 (institucional), 6 (formulários), 7 (SEO completo,
sitemap, JSON-LD, lista total de redirects), 8 (ligação com o backend real), vitrine `/design/componentes`, Playwright/axe e CI.
Os itens de menu dessas fases apontam para o site atual.

## Problemas conhecidos

- **Build que falhava "às vezes" (resolvido em 13/11/2026):** a causa era o `next/font/google`, que baixava as
  fontes do Google a cada build. Quando a resposta falhava, o build quebrava ("An error occurred in `next/font`") e
  podia deixar o `.next` pela metade (HTML pedindo CSS inexistente → 400 nos arquivos estáticos). As fontes agora
  vêm dos pacotes `@fontsource-variable/*` via `next/font/local` (ver `layout.tsx`): o build não depende de rede.
  Se o `.next` ficar inconsistente, apague-o e rode `npm run build`.
- **`npm run dev` sem CSS/JS (404 em `layout.css`, `main-app.js`):** alguém rodou `next build` com o dev aberto e
  os dois sobrescreveram a pasta `.next`. Reinicie o `npm run dev`. Para verificar build com o dev aberto, use
  `npm run build:check` / `start:check` (pasta `.next-check`, definida por `NEXT_DIST_DIR` em `next.config.ts`).
- **Data sem hora aparecia um dia antes (resolvido em 13/11/2026):** `new Date("2026-10-12")` é meia-noite UTC, que
  em Brasília ainda é dia 11. `format.ts` trata data sem hora como meio-dia de Brasília (`toDate`).

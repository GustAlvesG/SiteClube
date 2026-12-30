# Desenvolvimento do site (Next.js)

Guia técnico para quem vai mexer no código. Plano e decisões: [plano-implementacao.md](plano-implementacao.md).
Painel e banco: [painel.md](painel.md). Servidor: [deploy-vps.md](deploy-vps.md).
Identidade visual: [../Identidade visual.md](../Identidade%20visual.md). Animações: [movimento.md](movimento.md). Resumo de cada módulo: [resumo-modulos/](resumo-modulos/).

## Rodar

Precisa do Node 24.22.3 ou mais novo da linha 24 (com 24.14 funciona, mas o npm avisa).

```bash
npm install
cp .env.example .env         # preencha PAYLOAD_SECRET e ADMIN_*
npm run banco                # PostgreSQL local em .banco/ (deixe aberto em um terminal)
npm run preparar             # migrações + carga inicial (outro terminal)
npm run dev                  # site em http://localhost:3000, painel em /admin
npm test                     # Vitest, com fixtures: não precisa de banco
npm run typecheck
npm run build && npm start   # produção (NÃO rode com o `npm run dev` aberto: os dois usam a pasta .next)
npm run build:check          # build de verificação em .next-check (pode rodar com o dev aberto)
npm run start:check          # serve o build de verificação em http://localhost:3123
npm run test:e2e             # assinatura e Termo de Menores no navegador, contra um Lara falso (1ª vez: npx playwright install chromium-headless-shell)
npm run verificar            # ponta a ponta contra a porta 3123 (VERIFICAR_EMAIL e VERIFICAR_SENHA no ambiente)
```

O build lê o banco (a home e as modalidades são geradas nele): `npm run banco` precisa estar aberto. `DATA_MODE=mock` no `.env` troca o
banco por dados de exemplo, para mexer só em layout.

As duas suítes de `test:e2e` podem rodar ao mesmo tempo, cada uma com suas portas e pasta: `npx playwright test assinatura` e, em outro terminal,
`E2E_PORTA_SITE=3125 E2E_PORTA_LARA=4011 E2E_PASTA=.next-e2e-2 npx playwright test termo`.

Quadras, ingressos e os outros serviços do sócio precisam das variáveis do Lara (`.env.example`). Sem elas, o resto do site funciona normalmente.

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
| `src/lib/api/` | **Único acesso a dados das páginas** (só servidor). `index.ts` (objeto `api`), `schemas.ts` (formatos em Zod), `types.ts` (derivados), `mock.ts` + `fixtures/` (`DATA_MODE=mock`). |
| `src/lib/cms/index.ts` | Leitura do banco no formato de `schemas.ts`, como visitante e com cache. `preview.ts`: pré-visualização de rascunhos, só com sessão do painel. |
| `src/payload.config.ts`, `src/cms/`, `src/migrations/` | Painel: coleções, topo da home e rodapé, carga inicial, migrações. Ver [painel.md](painel.md). |
| `src/app/(site)/`, `src/app/(avulso)/`, `src/app/(payload)/` | Três layouts raiz: o do site, o das telas sem menu (login, assinatura…) e o do painel. Os parênteses não entram na URL. |
| `src/socio/`, `src/app/(site)/(servicos)/`, `src/pages/api/`, `src/proxy.ts` | Serviços do sócio (antigo `clubeel`). Ver [resumo-modulos/Serviços do sócio.md](resumo-modulos/Servi%C3%A7os%20do%20s%C3%B3cio.md). |
| `src/lib/theme.ts` | Script do tema e `viewport`, usados pelos layouts do site. |
| `src/cms/admin/` | Marca, tela inicial e botão "Ver no site" do painel. |
| `src/app/previa/`, `src/components/PreviewBar.tsx` | Liga e desliga a pré-visualização; faixa de aviso e atualização a cada gravação. |
| `src/lib/publicPath.ts` | Endereço no site de cada item do painel. |
| `src/lib/fonts.ts` | Fontes, usadas pelo site e pelo painel. |
| `src/lib/contact.ts` + `src/app/(site)/contato/actions.ts` | Formulários de contato e ouvidoria. |
| `src/lib/boards.ts`, `src/components/Board.tsx`, `BoardTabs.tsx` | Poderes do Clube: abas e grupos, ordem das pessoas, retratos e linha do tempo. Ver [resumo-modulos/Os poderes do Clube.md](resumo-modulos/Os%20poderes%20do%20Clube.md). |
| `src/lib/documents.ts` | Tipos, busca e agrupamento dos PDFs. |
| `deploy/` | Instalação, publicação e backup na VPS. |
| `src/lib/youtube.ts` | Vídeos da home buscados no YouTube pelo servidor. |
| `src/lib/richText.ts` + `src/components/RichText.tsx` | Limpeza e exibição do HTML das notícias (estilo `.rich-text` no CSS). |
| `src/app/site/[...path]/route.ts` | PDFs do site antigo levam ao documento novo. |
| `src/lib/navigation.ts` | Menu inteiro. Item novo de menu = uma entrada aqui. |
| `src/lib/areas.ts` | Chaves de cor de módulo, `SECTION_AREA` e `areaVars()`. |
| `src/lib/format.ts` | Datas e dinheiro em pt-BR, fim de evento (`eventEnd`), dias das turmas (`classDays`). |
| `tests/` | Vitest. `site.test.ts`: mock e regras de cor/movimento. `api.test.ts`: contrato, cliente HTTP, revalidate, limpeza de HTML. |

## Regras

- **Cor é token.** Classes `bg-surface`, `text-ink-2`, `bg-grena`… Nada de `bg-white`, `text-gray-500`, hex ou
  `dark:` em componente. O teste `identidade visual` falha se aparecer. O tema escuro é a classe `dark` no `<html>`.
- **Cor de módulo** só por `style={areaVars("reservas")}` + classes `bg-area`/`text-area-ink`. Nunca monte classe
  com variável. Mapa seção → chave em `SECTION_AREA`.
- **Carmim só no logo** (`src/components/Shield.tsx`).
- **Dados só por `api`.** Componente não faz `fetch` nem chama o Payload. `src/lib/api` e `src/lib/cms` têm `import "server-only"`.
- **Campo novo:** coleção, leitura (`src/lib/cms`), esquema, fixtures e documentação juntos; depois `cms:gerar` e `cms:migracao`.
- **HTML do cadastro** só entra na página por `RichText` (limpo no servidor). Nunca use `dangerouslySetInnerHTML` com dado do painel.
- **Lista paginada busca no servidor** (parâmetros de URL, ex.: `/noticias?q=&categoria=&pagina=`); lista que vem
  inteira filtra na página (ex.: `SportsBrowser`).
- **Celular primeiro.** Alvos de toque ≥ 44px; barra inferior com as 4 seções mais usadas + Menu; trilhos sem cartão
  cortado no celular (largura toda; o pequeno, 2 por tela) e com setas sempre visíveis; tabelas viram blocos rotulados abaixo de 768px (`data-label`), sem rolagem lateral.
- **Movimento:** siga [movimento.md](movimento.md) (tokens `--ease-*`/`--dur-*`, classes `.press`, `.card-lift`, `IconSwap`). Nada se move sozinho sem botão de pausa; nada em loop; `prefers-reduced-motion` desliga animações e o autoplay.
- **Sem imagem → `Media`** desenha o substituto na cor do módulo. Imagens reais sempre via `next/image`.
- **Rota nova:** acrescente o redirect 301 da URL antiga em `next.config.ts` e o item em `navigation.ts`
  (tire o `external`/link legado quando a página nova existir).

- **Endereço interno fora de `<Link>`** (`fetch`, `<a href>`, `<form action>`, imagem de `public/`, `redirect()` em `route.ts`) passa por `comBase`: sem isso, a homologação em `/homolog` abre a
  produção. Regras e teste em [homologacao.md](homologacao.md#no-código).

## Estado (30/12/2026)

No código: site completo, unificado com os serviços do sócio, com painel, banco, institucional, transparência, formulários, redirects, sitemap e scripts da VPS. Falta: publicar na
VPS ([virada](deploy-vps.md#virada-do-cfcsncombr)); importar notícias, eventos e galerias do site antigo; política de privacidade; vitrine `/design/componentes`, Playwright/axe e CI.

## Problemas conhecidos

- **Build que falhava "às vezes" (resolvido em 13/11/2026):** a causa era o `next/font/google`, que baixava as
  fontes do Google a cada build. Quando a resposta falhava, o build quebrava ("An error occurred in `next/font`") e
  podia deixar o `.next` pela metade (HTML pedindo CSS inexistente → 400 nos arquivos estáticos). As fontes agora
  vêm dos pacotes `@fontsource-variable/*` via `next/font/local` (ver `src/lib/fonts.ts`): o build não depende de rede.
  Se o `.next` ficar inconsistente, apague-o e rode `npm run build`.
- **`npm run dev` sem CSS/JS (404 em `layout.css`, `main-app.js`):** alguém rodou `next build` com o dev aberto e
  os dois sobrescreveram a pasta `.next`. Reinicie o `npm run dev`. Para verificar build com o dev aberto, use
  `npm run build:check` / `start:check` (pasta `.next-check`, definida por `NEXT_DIST_DIR` em `next.config.ts`).
- **Data sem hora aparecia um dia antes (resolvido em 13/11/2026):** `new Date("2026-10-12")` é meia-noite UTC, que
  em Brasília ainda é dia 11. `format.ts` trata data sem hora como meio-dia de Brasília (`toDate`).

## Vulnerabilidades de dependências (30/12/2026)

`npm audit --omit=dev` não aponta mais falha alta. `sanitize-html` foi para 2.19.0, e o `overrides` do `package.json` fixa `happy-dom` (usado pelo editor do painel) e `dompurify` em versões corrigidas; ao atualizar o Payload, veja se o `overrides` ainda é necessário.

Restam 5 avisos moderados, todos da mesma origem: o servidor de desenvolvimento de um `esbuild` antigo, trazido pelo `drizzle-kit` do Payload. Não há correção publicada e o projeto não usa esse servidor. Não rode `npm audit fix --force`: ele volta o editor do Payload para uma versão incompatível.

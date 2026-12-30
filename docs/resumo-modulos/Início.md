# Início (home / landing page)

Rota `/` — `src/app/(site)/page.tsx`. Cor de módulo `inicio`. Revalida a cada 5 min (ISR).

## Estrutura (de cima para baixo)
1. **Topo com fotos** (`#hero`, tela cheia `min(86svh, 820px)`, sob o cabeçalho transparente): `HeroProvider`
   (`src/components/HeroSlideshow.tsx`) com os dados de `api.hero()` (cadastro no painel; no mock,
   `fixtures/hero.ts` com as fotos de `public/images/banner`). Cada foto é um `Img` (url, tamanho, `alt`, ponto de
   foco `focus` para o recorte no celular) com legenda e um **texto especial** opcional.
   - **Textos:** chamada, título (`\n` quebra a linha), subtítulo e até 2 botões vêm do cadastro. `{anos}` vira a
     idade do Clube (`fillYears` em `src/lib/hero.ts`).
   - **Texto especial da foto:** `HeroSubtitle` troca o subtítulo pelo texto da foto enquanto ela está na tela. As
     versões ficam empilhadas na mesma célula da grade, então a altura é a do texto mais longo e o título e os
     botões nunca se mexem. Sem nenhum texto especial, é um `<p>` simples.
   - **Ordem aleatória a cada visita:** `heroOrderScript` roda antes da primeira pintura e grava a ordem em
     `<html data-hero>`. Um `<style>` gerado mostra a 1ª foto sorteada até o React hidratar, então não há troca
     visível no carregamento, mesmo com a página em cache (ISR).
   - **Zoom lento:** aproxima numa foto e afasta na seguinte (escala 1 ↔ 1,12, linear, por Web Animations).
     Troca por esmaecimento a cada 7s (1,4s de fade), com a foto nova por cima da anterior, que continua opaca embaixo.
   - **Pausa:** botão no canto inferior direito, ao lado da legenda da foto. Também pausa com a aba em segundo plano.
     Com `prefers-reduced-motion`: sem zoom e sem troca automática (o botão liga a troca).
   - As camadas ficam num contêiner `isolate`. **Não tire:** sem ele, o `z-index` da troca passa à frente do título.
   - Sobre as fotos: título (`h1`), linha com os anos de Clube (de `FOUNDED = 1942`), botões "Ver modalidades" e
     "Agenda de eventos". Os tokens claros vêm de `.on-photo` e o degradê grená de `.hero-shade`.
   - **O título não se move:** a entrada de página (`.page-enter`) não se aplica ao `#hero` (regra `:has` em
     `globals.css`), só ao conteúdo abaixo dele.
2. **Menu da página** (`SectionNav`, `src/components/SectionNav.tsx`): fica grudado sob o cabeçalho (`top-16`) e
   marca a seção visível durante a rolagem (scrollspy pela base real do menu). Tocar leva à seção. O indicador
   grená é uma cópia da lista recortada por `clip-path`, ou seja, desliza sem animar largura. As seções estão
   na constante `SECTIONS`: o `id` precisa existir na página e a ordem precisa ser a mesma da página.
3. **Trilhos (`CardRail`):** no celular nenhum cartão aparece cortado (o normal ocupa a largura toda, o pequeno
   de modalidades, metade) e as setas ficam sempre visíveis ao lado do contador "1 de 5" (alvos de 44px). O
   carrossel de Destaques também mostra as setas no celular.
4. Seções, cada uma com `id` e `scroll-mt-12` (80px de `scroll-padding` global + 48px = abaixo do menu):
   `destaques` (Carousel + acesso rápido: Reservar quadra, Ingressos, Horários e turmas, Portal do Sócio; o carrossel é um loop contínuo: da última imagem segue no mesmo sentido
   para a primeira, sem rolar de volta. No Next é o `loop: true` do Embla; **não desligue**), `agenda`, `noticias`, `esportes` (CardRail), `historia` (colagem de
   1942 + anos de Clube; **texto provisório**, confirmar com a comunicação), `fotos`, `videos` (faixa `band-dark`).

## Cabeçalho na home (`SiteChrome`, `Shell.tsx`)
- As abas vêm de `PRIMARY` (`src/lib/navigation.ts`): as 4 primeiras também formam a barra inferior do celular; Notícias e Fotos só cabem no cabeçalho a partir de 1280px (antes disso, no menu).
- O botão da direita é **Entrar** ou, com login de sócio, o primeiro nome (abre o menu em Minha conta). A sacola aparece com horários no carrinho.
- Com `path === "/"`, ele fica transparente com tokens `.on-photo` enquanto a base de `#hero` estiver abaixo
  dele. Ao rolar, ganha fundo, borda e sombra (transição de 240ms em `.site-header`).
- O cabeçalho tem 65px (64 + 1px de borda), por isso o topo usa `-mt-[65px]`. Se mudar a altura, ajuste os dois.

## Para mexer
- **Seção nova:** `<section id="x" className="scroll-mt-12">` + uma entrada em `SECTIONS`.
- **Fotos do topo:** vêm do painel. No mock, edite `src/lib/api/fixtures/hero.ts` (meça
  `width`/`height` e ajuste `focus` olhando o recorte em 390px de largura). A colagem da História
  (`public/images/clube-historia-1942.jpg`) ainda é a do site antigo, em baixa resolução.
- **Carrossel:** tipo `Highlight` (`api.highlights()`): texto do cadastro sobre a foto, `image` + `imageMobile`
  opcional, `link { label, href }`, `color` (chave de módulo). Formato: `src/lib/api/schemas.ts`; leitura: `src/lib/cms/index.ts`.
- **Seção sem dados:** cada seção (e seu item no menu da página) some se a leitura falhar ou vier vazia (`orEmpty`).
  Só o topo e as configurações são essenciais.
- **Movimento:** ver `docs/movimento.md` (seção Landing).

# Notícias

Rotas `/noticias` e `/noticias/[slug]`. Cor de módulo `info` (também no selo de categoria; vermelho é só `danger`).

- **Lista** (`src/app/noticias/page.tsx`): paginada, então busca e filtro são **no servidor** por parâmetros de URL
  `q`, `categoria`, `pagina` (funciona sem JavaScript, links compartilháveis). 9 por página (`NEWS_PER_PAGE`).
  Categorias são cadastráveis: vêm de `api.newsCategories()` e a URL usa o slug (`?categoria=eventos`).
- **Notícia** (`src/app/noticias/[slug]/page.tsx`): texto formatado do sistema interno (HTML) exibido por `RichText`
  (limpo no servidor por `src/lib/richText.ts`, estilo `.rich-text`, largura de leitura de 65ch), Open Graph de
  artigo com a capa, seção "Fotos" com as galerias ligadas e "Mais de <categoria>" com até 3 relacionadas.
- **Dados:** `api.news({ q, category, page })` → `Paginated<NewsSummary>` (`category` = slug); `api.newsItem(slug)` →
  `News` (`body` em HTML, `cover`, `galleries[]`). Contrato: `docs/plano-integracao-api.md`, 4.5. Etiqueta `news`. Títulos e categorias das
  fixtures são do site atual; datas e textos são exemplo.
- **Redirect:** `/site/noticias/:id/:slug` → `/noticias/:slug`.

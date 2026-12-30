# Notícias

Rotas `/noticias` e `/noticias/[slug]`. Cor de módulo `info` (também no selo de categoria; vermelho é só `danger`).

- **Lista** (`src/app/(site)/noticias/page.tsx`): paginada, então busca e filtro são **no servidor** por parâmetros de URL
  `q`, `categoria`, `pagina` (funciona sem JavaScript, links compartilháveis). 9 por página (`NEWS_PER_PAGE`).
  Categorias são cadastráveis: vêm de `api.newsCategories()` e a URL usa o slug (`?categoria=eventos`).
- **Notícia** (`src/app/(site)/noticias/[slug]/page.tsx`): texto formatado do painel (HTML) exibido por `RichText`
  (limpo no servidor por `src/lib/richText.ts`, estilo `.rich-text`, largura de leitura de 65ch), Open Graph de
  artigo com a capa, seção "Fotos" com as galerias ligadas e "Mais de <categoria>" com até 3 relacionadas.
- **Dados:** `api.news({ q, category, page })` → `Paginated<NewsSummary>` (`category` = slug); `api.newsItem(slug)` →
  `News` (`body` em HTML, `cover`, `galleries[]`). Formato: `src/lib/api/schemas.ts`; leitura: `src/lib/cms/index.ts`. Títulos e categorias das
  fixtures são do site atual; datas e textos são exemplo.
- **Redirect:** `/site/noticias/:id/:slug` → `/noticias/:slug`.
- **Agendamento:** com data de publicação futura, a notícia só aparece a partir dela (até 5 min de atraso, pelo cache).
- **Texto:** o editor do painel grava em Lexical; `src/lib/cms` converte em HTML, inclusive o bloco "Vídeo do YouTube".
- **Pré-visualização:** rascunho aparece nesta página só para quem está logado no painel (`src/lib/cms/preview.ts`, ver [painel.md](../painel.md)).

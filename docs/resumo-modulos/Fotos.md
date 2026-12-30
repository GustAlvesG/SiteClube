# Fotos

Rotas `/fotos` e `/fotos/[slug]`. Cor de módulo `externos`. Revalida a cada 5 min.
Galerias são cadastradas no painel, ligadas a **um evento** (opcional) e a **quaisquer notícias**.

- **Lista** (`src/app/(site)/fotos/page.tsx`): grade de `GalleryCard` (capa quadrada, data e `photoCount`), 2 colunas no
  celular.
- **Galeria** (`src/app/(site)/fotos/[slug]/page.tsx`):
  - Links para o evento e as notícias ligadas, logo abaixo do título (alvos de 44px; título longo de notícia é
    truncado).
  - `Lightbox` (`src/components/Dialogs.tsx`): grade de miniaturas e `<dialog>` nativo com foco preso, Esc, setas do
    teclado, deslizar no celular e contador `n / total`.
- **Caminho de volta:** a notícia e a página do evento mostram uma seção "Fotos" com as galerias ligadas; o cartão
  de evento mostra "Ver fotos". A leitura do banco devolve essas ligações prontas (`News.galleries`, `ClubEvent.galleries`).
- **Dados:** `api.galleries()` → `GallerySummary[]`; `api.gallery(slug)` → `Gallery` (`photos: Img[]`, `event`,
  `news[]`). Formato: `src/lib/api/schemas.ts`; leitura: `src/lib/cms/index.ts`. Títulos reais; no mock as fotos são o desenho de exemplo
  `public/images/exemplo/foto.svg`.
- **Data sem hora** (`date: "2026-10-12"`): formate só por `formatDate`/`formatDateLong`, que tratam o fuso.
- **Redirect:** `/site/galerias/*` → `/fotos`.
- **Capa:** sem capa escolhida, usa a primeira foto. Sem descrição na imagem, o texto alternativo é "título, foto n".

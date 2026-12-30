# O Clube

Grupo do menu com as páginas institucionais, a revista e as dúvidas. Cor de módulo `compras`.

- **Páginas** (`/o-clube/[slug]`, `src/components/InstitutionalPage.tsx`): coleção `pages` com "Parte do menu" = O Clube. Publicar já coloca a página no
  menu (`navGroups` em `src/lib/navigation.ts`), na ordem definida arrastando no painel. Página só abre na seção dela; em outra, 404.
- **Revista Informa Clube** (`/revista`): documentos do tipo `revista`, por ano.
- **Dúvidas frequentes** (`/duvidas`): coleção `faq`. Busca no servidor (`?q=`), blocos `<details>` que abrem sem JavaScript.
- **Dados:** `api.pages()`, `api.page(section, slug)`, `api.faq()`, `api.documents()`.
- **Conteúdo inicial:** `src/cms/conteudo/paginas.json` e `duvidas.json`, texto do site antigo em 30/12/2026. O hino em MP3 está em `public/audio`.

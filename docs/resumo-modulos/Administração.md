# Administração

Grupo do menu: Os poderes do Clube ([resumo próprio](Os%20poderes%20do%20Clube.md)), páginas, Transparência, Documentos e atas, Projetos CBC. Cor `cartao` (CBC: `placar`).

- **Páginas** (`/administracao/[slug]`): iguais às de O Clube, com "Parte do menu" = Administração.
- **Transparência** (`/transparencia?tipo=&ano=&q=`): filtros e busca no servidor. Sem filtro abre em Balancetes; com busca procura em todos os tipos.
  "Documentos e atas" é a mesma tela com `?tipo=atas`.
- **Projetos CBC** (`/projetos-cbc?q=`): documentos do tipo `cbc`, agrupados pelo campo Grupo (edital).
- **Dados:** `api.documents()` traz tudo (cerca de 450 itens), ordenado; `src/lib/documents.ts` filtra e agrupa. Tipo novo = uma linha em `DOC_TYPES`,
  mais migração (o tipo é um `enum` no banco).
- **PDFs antigos:** `legacyPath` guarda o endereço do site antigo; `src/app/site/[...path]/route.ts` redireciona para o arquivo novo.
- **Importação:** `npm run cms:documentos` (retomável). Em 30/12/2026, 445 de 454 entraram. Lista dos que faltam em `docs/painel.md`.

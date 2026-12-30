# Os poderes do Clube

Grupo do menu: Administração. Cor `cartao`. Endereço: `/administracao/poderes-do-clube` (abre em Grande Conselho) e
`/administracao/poderes-do-clube/<poder>`: `conselho-deliberativo`, `diretoria`, `comissao-fiscal`, `ex-presidentes`, `benemeritos`.

- **Estrutura:** `src/lib/boards.ts` define os poderes (abas) e os grupos de cada um. Subdiretores são um grupo **dentro** da aba Diretoria.
- **Cadastro:** coleção `people` ("Poderes (pessoas)", `src/cms/collections/poderes.ts`), sem rascunho. Uma pessoa, um cadastro, vários grupos
  (`roles`: grupo, cargo opcional e, só em ex-presidente, os anos do mandato). `inMemoriam` vale para todos os grupos dela.
- **Textos:** global `board-texts`, um campo por aba (endereço com `_` no lugar de `-`) e `footer`, que aparece em todas. Só passam por `RichText`.
- **Leitura:** `api.people()` e `api.boardTexts()`; `members(people, grupo)` filtra e ordena.
- **Ordem:** presidente, vice e os demais por nome. Comissão Fiscal: por cargo. Ex-presidentes: por início de mandato. Não há ordem manual.
- **Tela:** `src/components/Board.tsx`. Presidente e vice em cartão grande (reconhecidos pelo cargo, função `rank`), demais em retratos, ex-presidentes
  em linha do tempo. Sem foto, iniciais. As abas (`BoardTabs.tsx`) ficam no `layout.tsx` da rota para a faixa não voltar ao início no celular.
- **Falecimento:** fita (`.mourning`) mais o texto "In memoriam". Por decisão do Clube, **não** se mostra o ano do falecimento, nem há campo para ele.
- **Busca global:** acha por nome, grupo e cargo.
- **Grupo novo:** uma linha em `boards.ts`, `npm run cms:gerar` e migração (o grupo é um `enum`). Poder novo cria também um campo em `board-texts`.
- **Carga inicial:** `src/cms/conteudo/poderes.json`, fotos em `src/cms/conteudo/poderes/` e textos em `poderes-textos.json`. Só entra com o cadastro
  vazio. Na primeira vez, a antiga página "Os poderes do Clube" (cadastro Páginas) vira rascunho.

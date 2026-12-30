Caso preciso, atualize este documento livremente incluindo mais regras, mas nunca removendo regras anteriores.

Todos os processos precisam ser documentados. Toda atualização precisa também atualizar a documentação.

Sempre atualizar o que for pertinente. Uma mudança só está pronta quando tudo o que depende dela acompanha: documentação em `docs/`, guia do usuário, testes, catálogo de permissões e seed padrão, scripts de deploy, `.env.example` e configuração, e o cache de rotas quando uma rota muda.

O site é Next.js (App Router) + TypeScript + Tailwind, nunca PHP. Antes de mexer, leia `docs/desenvolvimento.md` e `Identidade visual.md`. Rode `npm test` e `npm run build` antes de dar uma mudança por pronta.

O celular vem primeiro: toda tela precisa funcionar a partir de 360px de largura, com alvos de toque de pelo menos 44px e sem rolagem lateral.

Para cada módulo, crie um resumo do funcionamento dele em markdown para orientar outro agente claude code que vá fazer alguma nova implementação. Esse markdown de resumo deve ficar dentro docs/resumo-modulos e nomeado com o nome do módulo que aparece no Menu

Toda animação segue `docs/movimento.md` (skill design-motion-principles, pesos Jakub > Emil): só transform/opacity/filter, nada em loop, nada em listas filtradas, sempre com `prefers-reduced-motion`.

Nunca rode `next build` (nem `npm run build`) enquanto um `npm run dev` estiver aberto: os dois usam a pasta `.next` e o dev passa a servir a página sem CSS/JS. Para verificar o build, use `npm run build:check` e `npm run start:check` (pasta `.next-check`, porta 3123).

Os dados vêm do backend interno pela API, só no servidor (`src/lib/api`, com `import "server-only"`) e com Token Bearer guardado no `.env`. O contrato está em `docs/plano-integracao-api.md` e, em código, em `src/lib/api/schemas.ts`: ao mudar um campo, mude juntos o esquema, as fixtures, o plano de integração e o `.env.example`. Não invente dados nem formatos do backend; na dúvida, pergunte ao usuário. HTML vindo do cadastro só entra na página por `RichText` (limpo no servidor).

## Regras acrescentadas em 30/12/2026 (valem no lugar das anteriores quando houver conflito)

A ligação com o sistema interno (O Lara) foi descartada. O site é **fullstack**: painel em `/admin` (Payload CMS) e PostgreSQL, tudo neste projeto e instalado na VPS do Clube. Não existem mais `API_URL`, `API_TOKEN`, `/api/revalidate` nem o contrato de API (o plano antigo virou `docs/historico-plano-integracao-api.md`). Continua valendo: dados só por `src/lib/api` (servidor), não inventar dados, e HTML só por `RichText`.

Mudou um campo de cadastro? Mude juntos: a coleção em `src/cms`, a leitura em `src/lib/cms/index.ts`, o esquema em `src/lib/api/schemas.ts`, as fixtures e a documentação. Depois rode `npm run cms:gerar` e `npm run cms:migracao -- nome`. O banco só muda por migração; nunca edite uma migração já publicada.

Sem níveis de permissão, por decisão do Clube: todo usuário do painel edita tudo. Mensagens de contato e ouvidoria contêm dados pessoais (LGPD): nunca as exponha na API pública, em logs ou no corpo de e-mails.

Rode também `npm run verificar` (ponta a ponta, contra o site local) antes de dar por pronta uma mudança no painel, na leitura do banco ou nos formulários.

## Regras acrescentadas em 30/12/2026, com a entrada dos serviços do sócio (valem no lugar das anteriores quando houver conflito)

O antigo site de reservas (projeto `clubeel`) agora faz parte deste, que atende por `cfcsn.com.br`. Antes de mexer em quadras, ingressos, torneios, replay, luz, espaços sociais, assinatura, Termo de Menores, aprovação ou painel de números, leia `docs/resumo-modulos/Serviços do sócio.md` e o resumo do módulo.

- O conteúdo do site continua sem ligação com o Lara. **Só os serviços do sócio usam o Lara**, sempre pelo servidor: endpoint novo chamado pelo navegador precisa entrar na lista de `src/pages/api/backend/[...path].ts`, com a expressão mais fechada possível.
- O front não decide regra de negócio dos serviços: mostra o que o Lara responde. Valor de cobrança é sempre recalculado no servidor, e pagamento é conferido na eRede pelo `tid`.
- Segredos (`INTERNAL_*`, `LARA_*`, `NEXTAUTH_SECRET`, `WHATSAPP_*`) nunca vão para o navegador nem para logs. Nunca registre `cardData`.
- Não mude os endereços `/assinar`, `/ingressos/pedido`, `/termo-menores` e `/api/whatsapp/*`: há links enviados e webhooks cadastrados.
- O site também roda em `/homolog` (`docs/homologacao.md`). Endereço interno fora de `<Link>`, `router.push` e `redirect()` de página passa por `comBase` (`src/socio/utils/base-path.ts`): `fetch`, `<a href>`, `<form action>`, imagem de `public/`, cookie e `redirect()` em `route.ts`.
- Tela de serviço que exige login entra em `src/proxy.ts`; toda tela de serviço entra em `src/socio/utils/rotas.ts`.
- Mexeu na assinatura, no Termo de Menores, no login ou no layout? Rode também `npm run test:e2e`.

# Painel do site (/admin)

## Para quem publica

Entre em `/admin` com e-mail e senha. Todos os usuários podem editar tudo.

A tela inicial tem os atalhos do dia a dia, as mensagens ainda não respondidas, os rascunhos parados e os próximos eventos.
Os outros cadastros estão no menu (botão no alto, à esquerda). Tema claro ou escuro: clique no seu ícone, no alto à direita.

| Quero… | Onde |
|---|---|
| Publicar notícia | **Notícias** → Criar novo → **Publicar alterações**. "Salvar rascunho" guarda sem mostrar no site. |
| Ver antes de publicar | Salve o rascunho e clique em **Pré-visualizar**: a página aparece ao lado (no celular, no lugar do formulário). Ela atualiza **a cada vez que você salva**, não enquanto digita. |
| Abrir o que já está no ar | **Ver no site**, ao lado de Salvar. Só aparece se houver versão publicada. |
| Agendar notícia | Coloque uma data de publicação futura e publique. |
| Colocar evento na agenda | **Agenda (eventos)**. Ele sai sozinho depois que termina. |
| Subir fotos de um evento | **Fotos (galerias)** → em Fotos, envie várias de uma vez. Ligue ao evento e às notícias na lateral. |
| Trocar o carrossel do início | **Destaques da home**. Dá para definir início e fim. |
| Mudar turmas e preços | **Esportes (modalidades)**. O texto livre e as tabelas aparecem juntos: não repita a informação. |
| Mudar horários, telefones, endereços | **Rodapé, horários e contatos**. |
| Mudar foto e título do topo | **Topo da home**. |
| Publicar balancete, ata, revista | **Documentos (PDF)**. Escolha o tipo e o ano. Tudo ali é público. |
| Mudar conselheiro, diretor, subdiretor ou ex-presidente | **Poderes (pessoas)**. Cadastre cada pessoa uma vez e, em "Onde participa", acrescente os grupos dela. |
| Tirar alguém de um grupo | Abra a pessoa e remova só aquela linha de "Onde participa". Se ela saiu de todos, apague a pessoa. |
| Marcar falecimento | Na pessoa, marque **Pessoa falecida**. A fita de luto e "In memoriam" aparecem em todos os grupos dela. |
| Mudar as atribuições de um poder | **Poderes (textos das abas)**. |
| Criar página institucional | **Páginas**. Publicou, entra no menu. |
| Ler contatos e ouvidoria | **Mensagens recebidas**. Marque a situação; apague quando não precisar mais (LGPD). |
| Dar acesso a alguém | **Usuários** → Criar novo. Um usuário por pessoa. |

- **Foto:** JPG, PNG, WebP ou AVIF. O sistema reduz para até 2400px. Na imagem, arraste o ponto de foco para o que não pode ser cortado.
- **Errou?** Aba **Versões** do item: compare e restaure uma das últimas 20.
- **Faixa amarela no site** ("Pré-visualização"): você está vendo rascunhos, que mais ninguém vê. Clique em "Ver a versão publicada" para sair.
- **Senha:** cinco erros bloqueiam a conta por 10 minutos. "Esqueci a senha" só funciona com o e-mail (SMTP) configurado.

## Para quem programa

- **Payload CMS 3** dentro do Next. Configuração em `src/payload.config.ts`; coleções em `src/cms/collections`; topo e rodapé em `src/cms/globals.ts`.
- **Mudar campo:** edite a coleção → `npm run cms:gerar` → `npm run cms:migracao -- nome` → `npm run cms:migrar`. Confira o SQL gerado em `src/migrations`.
- **Atualização do site:** cada gravação renova a etiqueta `cms` (`src/cms/shared.ts`), que cobre todas as leituras.
- **Aparência:** `src/app/(payload)/custom.css` troca variáveis e classes do Payload pelos tokens do Clube; marca, tela inicial e "Ver no site" ficam
  em `src/cms/admin`. Componente novo ou renomeado: registre no `payload.config.ts` (ou em `seeOnSite`, `src/cms/shared.ts`) e rode `npm run cms:gerar`.
  Não substitua as telas de lista e edição do Payload: quebram a cada atualização.
- **Tamanho da interface:** a base é `html { font-size: 100% }` em `custom.css` (16px, ou o tamanho escolhido no navegador; o padrão do Payload é 13px,
  12px em telas menores). Quase tudo é medido em `rem` e acompanha; o que o Payload fixa em px está listado logo abaixo dela. Nenhum texto fica abaixo
  de 14px. Ao mudar a base, confira a barra de botões do item com a prévia aberta (1366px e 360px): é o ponto mais apertado.
- **Pré-visualização:** `PREVIEWABLE` (`src/cms/preview.ts`) lista os cadastros. O painel abre `/previa?colecao=…&id=…`, que confere o login, liga o
  modo rascunho do Next e leva à página. Em cada visita, `src/lib/cms/preview.ts` exige o modo ligado **e** a sessão do painel; aí a leitura usa a
  última versão, sem cache. Rascunho incompleto recebe valores neutros (`BLANK`, em `src/lib/cms/index.ts`): campo novo obrigatório entra lá também.
  Em produção o cookie do modo exige **HTTPS**; em endereço provisório sem certificado a prévia não abre.
- **Endereço público de cada item:** `src/lib/publicPath.ts`. Cadastro novo com página no site entra ali.
- **Slug:** nasce do título e não muda (`slugField`).
- **Carga inicial** (`npm run cms:carga`): só preenche o que está vazio; nunca sobrescreve o painel.
- **Arquivos enviados:** `MEDIA_DIR` (`imagens/` e `documentos/`), fora do Git. SVG é recusado, porque pode conter script.
- **Atualizar o Payload:** confira depois login, tela inicial, lista, edição e prévia, em 360px e nos dois temas. Todos os pacotes `payload` e `@payloadcms/*` na mesma versão; confira antes a versão do Next aceita (`npm view @payloadcms/next peerDependencies`).

## Conteúdo do site antigo: conferir

- **Poderes do Clube:** 102 pessoas, com foto, lidas da página antiga em 30/12/2026. O Clube precisa:
  - marcar quem faleceu: o site antigo não informava, e ninguém entrou marcado;
  - trocar as fotos pequenas (70 a 100 pixels de largura), que ficam borradas nos retratos grandes: Delio de Paiva Amorim, Fause Feres José,
    Getúlio de Moura Cerqueira, Idelfonso Novaes, Reinaldo Hidalgo Ferreira, Wlader Dutra Miranda, Bruno Carvalho do Amaral e quase todos os
    ex-presidentes até 2013 (na linha do tempo, em tamanho menor, elas servem).
  - Texto: "por ser renovado" virou "pode ser renovado"; saiu "Atualmente, compõe a diretoria do clube:", que anunciava a lista.

Lido das páginas públicas em 30/12/2026.

- **Correções feitas no texto:** "Tabjaras" → "Tabajaras" (PET); faltava "Clube" em "cores oficiais do em 1962" (História); nas dúvidas, "trarado" →
  "tratado", ".0,1%" → "0,1%" e o horário de domingo repetido e contraditório ("6h30 às 21h") foi retirado, ficando o que bate com o rodapé.
- **Parecer da Comissão Fiscal 2024** estava listado em 2025; foi para 2024.
- **Talvez desatualizado:** diária de visitante (R$ 103,04 e R$ 116,48), segunda via da carteira (R$ 10,00), academia e hidroginástica citando 16/10/2023.
- **PDFs que faltam** (cadastre em Documentos quando encontrar):
  - fora do ar no próprio site antigo: Edital CBC — Contratos nº 12/2020 e nº 15/2020; Contratos dos Lotes 12, 14, 15, 16 e 17;
  - arquivo cortado no servidor antigo: 2ª Ata da 28ª Assembleia Ordinária; Ata nº 955 (Diretoria e Subdiretoria, 2023-2025).

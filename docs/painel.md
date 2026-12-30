# Painel do site (/admin)

## Para quem publica

Entre em `/admin` com e-mail e senha. Todos os usuários podem editar tudo.

| Quero… | Onde |
|---|---|
| Publicar notícia | **Notícias** → Criar novo → **Publicar alterações**. "Salvar rascunho" guarda sem mostrar no site. |
| Agendar notícia | Coloque uma data de publicação futura e publique. |
| Colocar evento na agenda | **Agenda (eventos)**. Ele sai sozinho depois que termina. |
| Subir fotos de um evento | **Fotos (galerias)** → em Fotos, envie várias de uma vez. Ligue ao evento e às notícias na lateral. |
| Trocar o carrossel do início | **Destaques da home**. Dá para definir início e fim. |
| Mudar turmas e preços | **Esportes (modalidades)**. O texto livre e as tabelas aparecem juntos: não repita a informação. |
| Mudar horários, telefones, endereços | **Rodapé, horários e contatos**. |
| Mudar foto e título do topo | **Topo da home**. |
| Publicar balancete, ata, revista | **Documentos (PDF)**. Escolha o tipo e o ano. Tudo ali é público. |
| Criar página institucional | **Páginas**. Publicou, entra no menu. |
| Ler contatos e ouvidoria | **Mensagens recebidas**. Marque a situação; apague quando não precisar mais (LGPD). |
| Dar acesso a alguém | **Usuários** → Criar novo. Um usuário por pessoa. |

- **Foto:** JPG, PNG, WebP ou AVIF. O sistema reduz para até 2400px. Na imagem, arraste o ponto de foco para o que não pode ser cortado.
- **Errou?** Aba **Versões** do item: compare e restaure uma das últimas 20.
- **Senha:** cinco erros bloqueiam a conta por 10 minutos. "Esqueci a senha" só funciona com o e-mail (SMTP) configurado.

## Para quem programa

- **Payload CMS 3** dentro do Next. Configuração em `src/payload.config.ts`; coleções em `src/cms/collections`; topo e rodapé em `src/cms/globals.ts`.
- **Mudar campo:** edite a coleção → `npm run cms:gerar` → `npm run cms:migracao -- nome` → `npm run cms:migrar`. Confira o SQL gerado em `src/migrations`.
- **Atualização do site:** cada gravação renova a etiqueta `cms` (`src/cms/shared.ts`), que cobre todas as leituras.
- **Slug:** nasce do título e não muda (`slugField`).
- **Carga inicial** (`npm run cms:carga`): só preenche o que está vazio; nunca sobrescreve o painel.
- **Arquivos enviados:** `MEDIA_DIR` (`imagens/` e `documentos/`), fora do Git. SVG é recusado, porque pode conter script.
- **Atualizar o Payload:** todos os pacotes `payload` e `@payloadcms/*` na mesma versão; confira antes a versão do Next aceita (`npm view @payloadcms/next peerDependencies`).

## Conteúdo do site antigo: conferir

Lido das páginas públicas em 30/12/2026.

- **Correções feitas no texto:** "Tabjaras" → "Tabajaras" (PET); faltava "Clube" em "cores oficiais do em 1962" (História); nas dúvidas, "trarado" →
  "tratado", ".0,1%" → "0,1%" e o horário de domingo repetido e contraditório ("6h30 às 21h") foi retirado, ficando o que bate com o rodapé.
- **Parecer da Comissão Fiscal 2024** estava listado em 2025; foi para 2024.
- **Talvez desatualizado:** diária de visitante (R$ 103,04 e R$ 116,48), segunda via da carteira (R$ 10,00), academia e hidroginástica citando 16/10/2023.
- **PDFs que faltam** (cadastre em Documentos quando encontrar):
  - fora do ar no próprio site antigo: Edital CBC — Contratos nº 12/2020 e nº 15/2020; Contratos dos Lotes 12, 14, 15, 16 e 17;
  - arquivo cortado no servidor antigo: 2ª Ata da 28ª Assembleia Ordinária; Ata nº 955 (Diretoria e Subdiretoria, 2023-2025).

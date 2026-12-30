> **Histórico. Não vale mais desde 30/12/2026.** A API do sistema interno foi descartada; o site tem painel e banco próprios. Ver [desenvolvimento.md](desenvolvimento.md) e [painel.md](painel.md).

# Plano de integração com o backend (fase 8)

Versão 2 — 13/11/2026: incorpora as respostas do Clube, e as etapas 2 a 6 já estão implementadas no
modo mock. Detalha a fase 8 do [plano de implementação](plano-implementacao.md).
Itens marcados com **❓** ainda dependem de resposta do Clube.

## 1. Decisões

| Tema | Decisão |
|---|---|
| Onde se edita o conteúdo | No **sistema interno** do Clube. O site **só lê** pela API; não terá painel `/admin`. |
| Contrato da API | O backend será feito para o site, a partir **deste contrato** (seção 4). A fonte de verdade em código é `src/lib/api/schemas.ts`. |
| Autenticação | **Token Bearer fixo de serviço** (`API_TOKEN`), só no servidor do Next. O navegador nunca recebe o token. |
| Vídeos | O **próprio servidor do site** busca a playlist no YouTube (chave e playlist no `.env`). |
| Endereços | URL do backend, token, chave e playlist do YouTube ficam em variáveis do `.env` (seção 3). |
| Imagens | O endereço completo de cada imagem vem nas respostas do backend. |
| Topo da home | Textos únicos; uma foto pode ter um **texto especial**, que substitui o subtítulo enquanto ela está na tela. |
| Carrossel | Texto do cadastro **sobre a foto** (a arte não traz texto desenhado). |
| Eventos | Sempre um **período contínuo** (início e fim). |
| Notícias | Editor gera **HTML**; categorias **cadastráveis**. |
| Modalidades | Faixas de idade **fixas**; turmas em **texto livre**. |
| Galerias | Ligadas a **um só evento** (opcional) e a quaisquer notícias. |
| Slug | **Não muda** depois de publicado. |
| Rodapé (`/settings`) | **Editável** no sistema interno. |

## 2. Arquitetura no front

```
Navegador ──► Next (Server Components, ISR) ──Bearer──► Backend interno
                   │                         └─────────► YouTube Data API (chave no servidor)
                   ◄── POST /api/revalidate (aviso do backend ao salvar)
```

- **Único ponto de acesso:** `src/lib/api/index.ts` (objeto `api`) tem `import "server-only"`. Se um
  componente de navegador importar esse arquivo, o build falha.
- **Requisição:**
  - envia `Authorization: Bearer ${API_TOKEN}`;
  - desiste após 8 s;
  - tenta de novo uma vez em erro de rede ou 5xx;
  - etiqueta o cache por recurso.
- **Validação na fronteira:** toda resposta passa pelo esquema Zod. Fora do contrato, o log mostra
  o campo (ex.: `API /home/highlights fora do contrato — 0.title: Expected string`). Os tipos de
  `types.ts` são derivados dos esquemas.
- **Cache:** ISR (5 min para conteúdo, 1 h para modalidades e configurações). O aviso
  `/api/revalidate` atualiza na hora; o tempo serve de rede de segurança.
- **Falhas:**
  - Se o backend cair, o site continua servindo a última versão em cache.
  - 404 num item → página "não encontrada".
  - Na home, uma seção que falhar some sozinha, junto com o item dela no menu da página. Só o topo e
    as configurações são essenciais.
- **Modo mock:** `API_MODE=mock` usa as fixtures, montadas no formato exato do contrato
  (`src/lib/api/mock.ts`, inclusive as ligações). Um teste confere as fixtures com os esquemas.

## 3. Variáveis de ambiente

Todas estão no `.env.example`. Os valores reais ficam no `.env.local` ou no servidor, nunca no
repositório.

| Variável | Uso |
|---|---|
| `API_MODE` | `mock` ou `http` |
| `API_URL` | URL base do backend |
| `API_TOKEN` | Token Bearer de serviço |
| `REVALIDATE_TOKEN` | Segredo que o sistema interno envia em `POST /api/revalidate` |
| `IMAGE_HOSTS` | Hosts extras das imagens, separados por vírgula. O host da `API_URL` e `i.ytimg.com` já são liberados. **Lido no build.** |
| `YOUTUBE_API_KEY` | Chave **nova** da YouTube Data API v3, restrita ao IP do servidor |
| `YOUTUBE_PLAYLIST_ID` | Playlist da faixa de vídeos (`UU…` = todos os vídeos do canal) |
| `NEXT_PUBLIC_SITE_URL` | URL pública do site |

## 4. Contrato (o site lê, o backend implementa)

### 4.1 Regras gerais

- **Formato:** JSON em UTF-8, com campos em `camelCase`.
- **Datas:**
  - com hora: ISO 8601 com fuso (`2026-11-28T20:00:00-03:00`);
  - sem hora: `2026-11-28`.
- **Listas paginadas:** `{ "items": [...], "page": 1, "pages": 4, "total": 37 }`, com `?page=` e
  `?perPage=` (máximo 50).
- **Só publicado:** o backend devolve só conteúdo publicado e dentro do período de exibição.
- **Slug:**
  - minúsculas, sem acento, com hífen (`^[a-z0-9]+(-[a-z0-9]+)*$`);
  - gerado pelo backend, único e imutável depois de publicado.
- **Erros:** `{ "error": "codigo", "message": "texto" }`.
  - 401: token inválido;
  - 404: não existe ou não está publicado.
- **Campos opcionais:** ausente e `null` valem o mesmo.
- **Links (`Link`):** `{ "label": "Comprar ingresso", "href": "https://..." }`. `href` interno
  (`/eventos`) ou externo (`https://`). Externo abre em nova aba.
- **Imagem (`Img`):** `{ "url", "width", "height", "alt", "focus" }`.
  - `url`: `https://` ou caminho do próprio site.
  - `width` e `height`: obrigatórios. Sem eles a página "pula" enquanto a imagem carrega.
  - `alt`: obrigatório no cadastro.
  - `focus` (opcional): ponto que não pode ser cortado quando a foto vira retrato, no formato
    `"50% 40%"`.

### 4.2 Topo da home — `GET /home/hero` · etiqueta `hero`

```json
{
  "eyebrow": "Volta Redonda · desde 1942",
  "title": "Clube dos\nFuncionários",
  "subtitle": "{anos} anos de esporte, lazer e convivência…",
  "ctas": [{ "label": "Ver modalidades", "href": "/esportes" }],
  "photos": [{ "image": Img, "caption": "Vista aérea do Clube", "text": null }]
}
```

- **`photos`:** de 1 a 8, sorteadas a cada visita.
- **`ctas`:** até 2 botões. O primeiro é cheio e o segundo tem contorno.
- **`title`:** `\n` quebra a linha. O título fica sempre parado.
- **`text` da foto (opcional):** substitui o `subtitle` enquanto aquela foto está na tela.
  - O espaço reservado tem a altura do texto mais longo, então nada abaixo se mexe.
  - Para manter a leitura, o texto especial deve ter o tamanho parecido com o do subtítulo.
- **`{anos}`:** em qualquer texto do topo, vira a idade do Clube, calculada pelo site a partir de 1942.

### 4.3 Carrossel de destaques — `GET /home/highlights` · etiqueta `highlights`

```json
[{
  "id": "123",
  "kicker": "Ingressos à venda",
  "title": "OktoberPET 2026",
  "description": "Quatro dias de festa na PET.",
  "image": Img,
  "imageMobile": Img,
  "link": { "label": "Ver programação", "href": "/eventos/oktoberpet-2026" },
  "color": "freela"
}]
```

- **Ordem:** a lista já vem na ordem de exibição.
- **Período:** o backend já filtra pelo período de exibição.
- **`imageMobile`:** opcional. Sem ela, o site recorta `image` usando o `focus`.
- **`color`:** opcional, uma das chaves de cor da identidade (`portaria`, `reservas`, `externos`,
  `freela`, `placar`, `lara`, `info`, `compras`, `cartao`, `inicio`).

### 4.4 Eventos — `GET /events?from=&to=`, `GET /events/{slug}` · etiqueta `events`

```json
{
  "slug": "oktoberpet-2026",
  "title": "OktoberPET 2026",
  "startsAt": "2026-10-09T18:00:00-03:00",
  "endsAt": "2026-10-12T23:00:00-03:00",
  "place": "PET",
  "summary": "Quatro dias de festa…",
  "image": Img,
  "free": false,
  "links": [{ "label": "Comprar ingresso", "href": "https://..." }],
  "galleries": [GalleryRef]
}
```

- **Lista sem `from`:** traz os eventos que ainda não terminaram, em ordem de início.
- **`/events/{slug}`:** responde também para eventos passados, porque a galeria aponta para eles.
- **`links`:** podem ser vários. No cartão, o primeiro vira botão cheio e os demais, botões com
  contorno.
- **`galleries`:** são as galerias que apontam para este evento (o caminho de volta de 4.7).
- ❓ Algum evento ainda vem dos sistemas de ingresso (Multiclubes, Guichê Web), ou todos são
  cadastrados no sistema interno?

### 4.5 Notícias — `GET /news?q=&category=&page=&perPage=`, `GET /news/{slug}`, `GET /news/categories` · etiqueta `news`

```json
{
  "slug": "oktoberpet-comeca-nesta-sexta",
  "title": "OktoberPET começa nesta sexta-feira…",
  "excerpt": "Quatro dias de festa na PET…",
  "category": { "slug": "eventos", "name": "Eventos" },
  "publishedAt": "2026-10-08T10:00:00-03:00",
  "updatedAt": null,
  "cover": Img,
  "body": "<p>Texto com <strong>negrito</strong>…</p>",
  "galleries": [GalleryRef]
}
```

- **Lista:** traz tudo menos `body` e `galleries`, do mais recente ao mais antigo.
- **Filtros:**
  - `category` recebe o **slug** da categoria;
  - `q` procura em título e resumo, sem diferenciar acento nem maiúscula.
- **`/news/categories`:** devolve `[{ "slug", "name" }]` na ordem dos filtros.
- **`body`:** HTML do editor, que o site limpa no servidor (`src/lib/richText.ts`).
  - Passa:
    - `p`, `h2`–`h4` (`h1` vira `h2`);
    - `strong`/`b`, `em`/`i`, `u`, `s`, `blockquote`, `br`, `hr`;
    - listas;
    - `a` (http, https, mailto, tel);
    - `figure`, `img` (só https), `figcaption`;
    - tabelas;
    - `iframe` do YouTube (convertido para youtube-nocookie).
  - Todo o resto é descartado: `style`, `class`, cores, fontes, scripts e `on*`. O visual vem da
    classe `.rich-text`.
- **`galleries`:** galerias que apontam para esta notícia.

### 4.6 Modalidades — `GET /sports`, `GET /sports/{slug}` · etiqueta `sports`

```json
{
  "slug": "natacao",
  "name": "Natação",
  "summary": "Adaptação, aprendizado e aperfeiçoamento…",
  "icon": "drop",
  "image": Img,
  "ages": ["Infantil", "Juvenil", "Adulto", "Melhor idade"],
  "classes": [{ "day": "Segunda e quarta", "time": "08:00–09:00", "ages": "7 a 12 anos", "teacher": "Nome", "place": "Piscina coberta" }],
  "prices": [{ "label": "Mensalidade", "member": 120.0, "nonMember": 180.0, "enrollment": 50.0 }]
}
```

- **Lista completa:** `/sports` devolve as modalidades com turmas e valores (são ~21 itens).
- **`ages`:** lista fixa de 4 valores.
- **Turmas:** texto livre. O filtro "Dia" do site reconhece o começo do nome do dia, então
  "Segunda e quarta", "Seg/Qua" e "Sábados" funcionam.
- **Valores:** número em reais. `enrollment` é opcional.
- **`icon`:** nome da lista de ícones de `src/components/Icon.tsx`. Nome desconhecido vira um
  círculo.

### 4.7 Galerias — `GET /galleries?page=&perPage=`, `GET /galleries/{slug}` · etiqueta `galleries`

```json
{
  "slug": "oktoberpet-2026",
  "title": "OktoberPET 2026",
  "date": "2026-10-12",
  "cover": Img,
  "photoCount": 48,
  "event": { "slug": "oktoberpet-2026", "title": "OktoberPET 2026", "startsAt": "…" },
  "photos": [Img],
  "news": [{ "slug": "…", "title": "…", "publishedAt": "…" }]
}
```

- **Lista:** sem `photos` e sem `news`, da galeria mais recente à mais antiga.
- **`GalleryRef`** (usado em eventos e notícias): `{ slug, title, date, cover, photoCount }`.
- **Ligações:** `event` é no máximo um; `news` pode ter várias. O backend devolve o caminho de volta
  em `ClubEvent.galleries` e `News.galleries`.
- ❓ Qual o máximo de fotos por galeria? Acima de ~200, a página passa a carregar as fotos aos
  poucos (`?photosPage=`).

### 4.8 Configurações — `GET /settings` · etiqueta `settings`

```json
{
  "hours": [{ "label": "Clube", "lines": ["Segunda a sábado, 6h às 23h", "Domingos e feriados, 6h às 21h"] }],
  "units": [{ "name": "…", "short": "PET", "address": "…", "cep": "…", "cnpj": "…", "mapUrl": "…" }],
  "phones": ["(24) 2102-2750"],
  "whatsapp": "(24) 99251-0959",
  "email": "atendimento@…",
  "social": [{ "label": "YouTube", "url": "https://www.youtube.com/@CFCSN" }],
  "external": { "memberPortal": "…", "spaces": "…", "tickets": "…" }
}
```

- **`whatsapp`:** aparece no botão "Tirar dúvidas no WhatsApp" das modalidades.
- **Canal do YouTube:** o link "Ver canal no YouTube" é a rede social com `label` igual a "YouTube".

### 4.9 Aviso de atualização — `POST {site}/api/revalidate` (o sistema interno chama o site)

```
Authorization: Bearer {REVALIDATE_TOKEN}
{ "tags": ["galleries", "events", "news"] }
```

- **Quando chamar:** a cada criação, edição, exclusão, publicação ou despublicação.
- **Etiquetas:**
  - aceitas: `hero`, `highlights`, `events`, `news`, `sports`, `galleries`, `settings`;
  - galeria aparece em eventos e notícias, então salvar uma galeria envia as três.
- **Respostas:**
  - 204: atualizado;
  - 401: token errado;
  - 400: corpo ou etiqueta inválidos;
  - 503: `REVALIDATE_TOKEN` não configurado no site.

## 5. Vídeos (YouTube, buscado pelo site)

- **Busca:** `playlistItems.list` da YouTube Data API v3, com até 12 vídeos públicos, no servidor e
  com cache de 1 hora (`src/lib/youtube.ts`).
- **Custo:** cerca de 24 unidades de cota por dia.
- **Sem chave ou playlist:** o modo mock mostra exemplos e o modo http esconde a faixa.
- **Erro do YouTube:** a faixa usa a última resposta em cache. Se não houver nenhuma, a faixa some.
- **Chave:** a chave atual está exposta no JS do site antigo. Crie uma **nova**, restrita ao IP do
  servidor, e desative a antiga quando o site novo entrar no ar.
- **Player:** continua `youtube-nocookie` e só carrega após o clique.

## 6. O que já está no código

| Onde | O quê |
|---|---|
| `src/lib/api/schemas.ts` | Contrato em Zod; tipos em `types.ts` derivados daqui. |
| `src/lib/api/index.ts` | Cliente: Bearer, tempo-limite, nova tentativa, etiquetas, 404 → `null`, `orEmpty` para a home. |
| `src/lib/api/mock.ts` + `fixtures/` | Dados de exemplo no formato do contrato, com as ligações montadas. |
| `src/lib/youtube.ts` | Playlist do YouTube no servidor. |
| `src/lib/richText.ts` + `components/RichText.tsx` | Limpeza e exibição do HTML das notícias (`.rich-text` no CSS). |
| `src/app/api/revalidate/route.ts` | Aviso de atualização. |
| `src/app/eventos/[slug]` | Página do evento, com as galerias ligadas. |
| Notícia, galeria e cartão de evento | Blocos "Fotos", links da galeria para o evento e as notícias, botão "Ver fotos". |
| `HeroSlideshow.tsx` | `HeroProvider` + `HeroSubtitle` (texto especial por foto). |
| `next.config.ts` | `images.remotePatterns` a partir de `API_URL`, `IMAGE_HOSTS` e `i.ytimg.com`. |
| `tests/api.test.ts` | Fixtures × contrato, ligações, Bearer, 404, erro de contrato, nova tentativa, revalidate, limpeza de HTML, ajudantes. |

## 7. Etapas

1. ~~Responder os ❓ e fechar o contrato~~ (v2, 13/11/2026; restam os dois ❓ acima).
2. ~~Esquemas e fixtures no formato novo~~.
3. ~~Cliente HTTP e `/api/revalidate`~~.
4. ~~Texto formatado das notícias~~.
5. ~~Ligações: página de evento e blocos cruzados~~.
6. ~~YouTube no servidor~~. Falta a chave e a playlist no `.env`.
7. **Servidor de testes do contrato:** mock HTTP com as respostas da seção 4, para o time do
   backend comparar a implementação dele e para rodarmos `API_MODE=http` antes do backend real.
8. **Ligação com o backend real** em homologação, depois em produção:
   - preencher o `.env`;
   - cadastrar `REVALIDATE_TOKEN` no sistema interno;
   - refazer o build (por causa de `IMAGE_HOSTS`).

## 8. Perguntas em aberto

1. Eventos: algum ainda vem dos sistemas de ingresso (Multiclubes, Guichê Web)?
2. Galerias: qual o máximo de fotos por galeria?

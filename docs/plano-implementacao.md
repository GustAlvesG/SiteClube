# Plano de implementação — novo site do Clube dos Funcionários

> **Atualização de 30/12/2026.** A API do sistema interno foi descartada. O site virou fullstack: Payload CMS em `/admin` + PostgreSQL,
> na VPS do Clube (Ubuntu 24). As fases 5 (institucional), 6 (formulários), 7 (redirects, sitemap, JSON-LD) e 8 (dados reais, agora do
> banco próprio) estão no código. O que segue abaixo sobre "backend separado" e contrato de API é histórico. Falta:
> - instalar na VPS e publicar ([deploy-vps.md](deploy-vps.md));
> - importar notícias, eventos e galerias, quando houver acesso ao banco e aos arquivos do site antigo;
> - política de privacidade, Playwright/axe automatizados e medição de Lighthouse.
>
> Decisões: todos os usuários do painel editam tudo; notícia não passa por aprovação.

Status: **em implementação** (13/11/2026). Next.js confirmado (não PHP). Fases 0–4 feitas com dados mock;
detalhes em [desenvolvimento.md](desenvolvimento.md) e [resumo-modulos/](resumo-modulos/).
Prévia visual do plano: artefato "Novo site do Clube" (link no histórico da conversa).
Protótipo navegável do site: https://claude.ai/artifact/XceDTbXLxRLdVBcG2mWxUH (modo "Celular" ou "Tela inteira").

### Mudanças de 13/11/2026 (prioridade ao celular)
- **Barra inferior fixa no celular** (Início, Esportes, Agenda, Notícias, Menu), ao alcance do polegar. O menu
  completo é um `<dialog>` que abre de baixo (celular) ou da direita (computador, botão "Mais"); o HTML do menu
  existe uma vez só.
- Banner no celular: arte 4:3 com o texto **abaixo** da arte (legível, sem texto sobre foto); no computador, texto
  sobre a cor do módulo. Reforça a decisão em aberto de banners com texto vindo do backend.
- "Eventos" aparece no menu como **Agenda**.
- Tabelas de turmas e valores viram blocos rotulados abaixo de 768px (sem rolagem lateral).
- Acesso rápido na home (Portal do Sócio, Horários e turmas, Ingressos, Alugar espaço) e rota `/busca` já na fase 4.
- ~~Selo "Aberto agora"~~: **removido em 13/11/2026** a pedido do usuário. Os horários ficam só no rodapé.
- **Landing (13/11/2026):** a home abre com uma foto grande da PET sob o cabeçalho transparente, que ganha
  fundo ao rolar. Um menu da página acompanha a seção visível (scrollspy) e há uma seção "História" (desde 1942).
  Desde 13/11/2026 o topo usa as fotos de `public/images/banner`, em ordem aleatória, com zoom lento e pausa. Detalhes em [resumo-modulos/Início.md](resumo-modulos/In%C3%ADcio.md).
- Movimento (13/11/2026): animações discretas seguindo [movimento.md](movimento.md).
- Valores escuros das cores de módulo: **provisórios** em `src/app/globals.css` até chegar o `app.css` do painel.

## 1. Diagnóstico do site atual (www.clubedosfuncionarios.com.br)

Avaliado em 06/10/2026 por leitura do HTML, cabeçalhos HTTP e páginas internas.

### Stack e infraestrutura
- PHP **7.0.33** (fim de suporte em 2019), nginx 1.24, exposto em `X-Powered-By`.
- `www.clubedosfuncionarios.com.br` redireciona com **302** (temporário) para `/site/`. Todas as URLs
  carregam o prefixo `/site/`.
- HTML com `Cache-Control: no-store` em todas as páginas: nada é cacheado.
- Bibliotecas por CDN: Swiper 11 (carrossel), widget de acessibilidade UserWay.

### Erros visíveis ao público
- Avisos PHP impressos na página, com caminho interno do servidor:
  - `Notice: Undefined variable: banner_title in /home/storage/.../scafold.php` (Fale Conosco, Localização).
  - `Warning: Illegal string offset 'title'` (página de notícia).
- `og:image` aponta para `assets/images/genetal/...` (pasta com erro de digitação) e `og:url` tem barra dupla.
- Link duplicado `clube/clube/faq`; no rodapé, "Eventos" leva a "Os poderes do clube".
- Grafia: "Trânsparencia", "7h às 19h50h"; banners com `href="javascript:void(0)"`; `alt="Banner 106"`.

### Desempenho
- Banner da home com **2,5 MB** (JPEG) e imagem de notícia com **2,1 MB** (PNG), sem versões responsivas.
- 24 imagens na home, só 8 com `loading="lazy"`.
- Menu desktop e menu mobile duplicados no HTML (todo o menu de esportes aparece 3 vezes, contando o rodapé).

### Conteúdo e estrutura
- Menu: Administração (Poderes, Documentos e Atas, Transparência), Projetos CBC, Notícias, O Clube
  (História, Hino, Revista Informa Clube, Missão/Visão/Valores, Sede Social, Cine 9 de Abril, PET, FAQ),
  Esportes (21 modalidades), Fotos, Localização, Contato (Fale Conosco, Ouvidoria), Portal do Sócio.
- Notícias paginadas (`?page=N`, 9 por página, com categoria); galerias (12 por página).
- **Horários e preços das modalidades em texto corrido** (dia, professor, faixa etária, valor sócio /
  não sócio, matrícula), impossível filtrar ou comparar.
- Transparência: **160 PDFs** (balancetes, relatórios, orçamentos, editais CBC) em lista sem busca.
- Fale Conosco: campos `socio`, `matricula`, `nome`, `email`, `celular`, `mensagem`.
- Integrações externas: Portal do Sócio e loja de ingressos (Multiclubes), Guichê Web, sistema de
  aluguel de espaços (`espacos.clubedosfuncionarios.com.br`), YouTube, Instagram, Facebook, tour 360°.
- Rodapé com horários (secretaria, clube, parque aquático) e dois endereços/CNPJs (PET e Sede Social).

### Segurança
- A **chave da API do YouTube** está no JS da seção Vídeos (`const API_KEY = "AIza…"`). A playlist é
  buscada no navegador a cada visita. Qualquer pessoa pode copiar a chave e gastar a cota do clube.
  Ação imediata, independente do projeto: restringir a chave por domínio no Google Cloud.

### O que preservar
Conteúdo rico e atualizado, estrutura de menu conhecida pelos sócios, selos (Top 100, CBC), links de
integração, as URLs antigas (que precisam de redirecionamento 301) e **a home montada em carrosséis e
cards** (seção 1.1).

## 1.1 Carrosséis e cards da home atual

A home é uma sequência de carrosséis e cards. A ideia funciona e será mantida; o plano corrige o que
atrapalha o uso.

| Bloco | Hoje | No novo site |
|---|---|---|
| **Destaques (banner)** | Carrossel feito à mão (`carousel.js`), 5 slides, troca a cada 6 s, imagens 3229×1281 (≈2,5:1) com texto desenhado na arte. Sem pausa, ignora `prefers-reduced-motion`, pontos ocultos, `alt="Banner 135"`, links `javascript:void(0)`. | Componente `Carousel` (Embla): 2,5:1 no computador e **arte própria 4:5 no celular**; botão de pausa; pausa ao passar o mouse ou focar; parado para quem pede menos movimento; setas, pontos com rótulo e arraste; `aria-roledescription="carrossel"`, slides "n de N". Só o 1º slide carrega com prioridade. |
| **Últimas notícias** | Swiper 11, 10 cards de 395×420 (foto 295 px, título, selo de categoria vermelho `#e52a49`), 1/2/3 por vez, loop, setas em PNG, paginação escondida. | Componente `CardRail` com `scroll-snap` (dedo, trackpad, teclado), setas que complementam, contador "1–3 de 10", busca. Selo de categoria na **cor do módulo** (vermelho é reservado a `danger`). |
| **Galerias** | 3 cards fixos, capa 530×360 + título. | `CardRail` com as 12 mais recentes, capa quadrada, título sobre a foto; visualizador (`Lightbox`) acessível por teclado. |
| **Vídeos** | Faixa preta, 3 vídeos de uma playlist buscados no navegador, modal sem foco preso e sem Esc. | Faixa escura mantida (grená profundo, igual nos dois temas). Backend busca a playlist e guarda em cache (`GET /videos`); player `youtube-nocookie` só carrega após o clique, em `<dialog>` (`VideoDialog`). |
| **Novos trilhos** | Não existem: modalidades e eventos só no menu e nos banners. | Trilho de **modalidades** (21 cards na cor de Esportes) e de **eventos** com link de ingresso, usando o mesmo `CardRail`. |

Regras dos carrosséis: nada se move sozinho sem botão de pausa; trilhos funcionam sem as setas;
todo slide tem rótulo para leitor de tela; o Swiper e o script próprio saem do projeto.

## 2. Decisões de arquitetura

| Tema | Proposta |
|---|---|
| Framework | **Next.js (App Router) + TypeScript**. Renderização no servidor com revalidação (ISR) para SEO e velocidade; páginas estáticas quando o conteúdo permitir. |
| Estilo | **Tailwind CSS** com os tokens da identidade v4 como canais RGB (`--grena: 138 21 56`), tema escuro pela classe `dark` no `<html>`. Nenhuma cor fixa, nenhum `dark:`. |
| Fontes | Unbounded (títulos), Figtree (texto), JetBrains Mono (horários, valores, datas, CNPJ), auto-hospedadas: pacotes `@fontsource-variable` + `next/font/local` (sem download no build). |
| Backend | Separado, a definir. O front fala com ele **só** por uma camada `src/lib/api` tipada. |
| Antes do backend | Adaptador **mock** com fixtures extraídas do site atual; troca por variável de ambiente (`API_MODE=mock|http`). |
| Carrosséis | **Embla Carousel** para o destaque (`Carousel`); `scroll-snap` nativo para os trilhos (`CardRail`). |
| Imagens | `next/image` (AVIF/WebP, tamanhos responsivos). Sem foto → substituto na cor do módulo (`Media`). |
| Formulários | Enviados por *route handlers* do Next (BFF) ao backend; validação com Zod nos dois lados; honeypot + limite de taxa. |
| Testes | Vitest (unidades e componentes), Playwright (fluxos), axe (acessibilidade), teste que barra paleta antiga/cor fixa. |

### Variações sobre a identidade visual (site público ≠ painel)
A identidade foi escrita para o painel interno. No site público mantemos tokens, fontes, formas e
regras (grená é ação, carmim só no logo, estado em texto), com estas variações:
1. **Largura 1280px** e títulos maiores (escala de display mais ampla) — é vitrine, não ferramenta.
2. **Carrosséis e trilhos de cards** como espinha da home, herdados do site atual (seção 1.1).
3. **Cor de módulo por seção do site** (tabela abaixo), também nos selos de categoria.
4. **Faixa escura fixa** para vídeos: tokens do tema escuro redefinidos localmente, igual nos dois temas.
5. ~~**Selo "Aberto agora"** no topo~~ (removido em 13/11/2026; horários só no rodapé).
6. Horários e valores sempre em **tabela** (`font-mono`), porque comparar linhas importa.

| Seção do site | Chave de cor | Motivo |
|---|---|---|
| Início | `inicio` | grená suave |
| Esportes | `reservas` | verde, quadra/campo |
| Notícias | `info` | já é InfoClube/Avisos |
| Fotos | `externos` | lilás, galeria |
| Eventos e ingressos | `freela` | laranja, agenda |
| O Clube / espaços | `compras` | areia, institucional |
| Administração / Transparência | `cartao` | azul-ardósia, formal |
| Projetos CBC | `placar` | verde-oliva, esporte formativo |
| Contato / Ouvidoria | `lara` | rosa, conversa |
| Localização | `portaria` | azul, mapa |

## 3. Mapa do novo site

| Rota nova | Origem (redirect 301) | Observação |
|---|---|---|
| `/` | `/site/` | Capa, acesso rápido, eventos, notícias, esportes, fotos, vídeos |
| `/esportes` | menu Esportes | Cartões + busca + filtro por idade/dia |
| `/esportes/[slug]` | `/site/esportes/*` | Turmas em tabela (dia, horário, idade, professor), valores sócio/não sócio |
| `/noticias`, `/noticias/[slug]` | `/site/noticias/{id}/{slug}` | Busca no servidor, filtro por categoria, paginação |
| `/fotos`, `/fotos/[slug]` | `/site/galerias/*` | Grade + visualizador acessível |
| `/eventos` | (novo) | Agenda com links de ingresso (Multiclubes, Guichê Web) |
| `/o-clube/[slug]` | `/site/clube/*` | História, hino, missão, sede, Cine 9 de Abril, PET, revista |
| `/duvidas` | `/site/clube/faq` | Acordeão com busca |
| `/transparencia` | `/site/administracao/transparencia` | 160 documentos com busca e filtro por tipo/ano |
| `/administracao/[slug]` | poderes, documentos e atas | |
| `/projetos-cbc` | `/site/projetos-cbc` | |
| `/contato`, `/ouvidoria` | `/site/contato/*` | Formulários |
| `/localizacao` | `/site/clube/localizacao` | Duas unidades (PET e Sede), mapa sob clique |
| `/busca` | (novo) | Busca global |

## 4. Contrato preliminar com o backend (rascunho)

Substituído em 13/11/2026 pelo contrato de [plano-integracao-api.md](historico-plano-integracao-api.md), que vale a partir de agora. Este rascunho fica só como histórico.

```
GET  /banners                      destaques: imagem computador (2,5:1) e celular (4:5), alt, link, período, ordem
GET  /news?q=&category=&page=      lista paginada
GET  /news/{slug}
GET  /galleries?page=  /galleries/{slug}   capa, total de fotos, fotos
GET  /videos                       playlist do YouTube em cache (a chave fica só no backend)
GET  /sports  /sports/{slug}       modalidade, turmas[], preços[]
GET  /events?from=&to=
GET  /pages/{slug}                 páginas institucionais
GET  /documents?type=&year=&q=     transparência e atas
GET  /faq
GET  /settings                     horários, endereços, CNPJs, redes, links externos
POST /contact                      fale conosco
POST /ombudsman                    ouvidoria (protocolo na resposta)
```

## 5. Fases

0. **Fundação** — repositório, Next + TS + Tailwind, tokens claro/escuro, fontes, script de tema,
   lint/format, CI, estrutura `docs/` e `docs/resumo-modulos/`.
1. **Componentes** — `Page`, `PageTitle`, `Card`, `Media`, `Pill`, `SearchBar`, `Icon`, botões,
   `EmptyState`, `DataTable`, `Carousel`, `CardRail`, `VideoDialog`, `Lightbox`; vitrine em
   `/design/componentes` nos dois temas.
2. **Camada de dados** — tipos, cliente HTTP, adaptador mock com fixtures do site atual.
3. **Casca** — cabeçalho com menu de módulos, menu mobile único, rodapé com horários.
4. **Home e conteúdo principal** — destaques, trilhos de notícias, modalidades e fotos, faixa de
   vídeos; páginas de Notícias, Esportes, Fotos e Eventos.
5. **Institucional** — O Clube, Administração, Transparência, Projetos CBC, Dúvidas, Localização.
6. **Formulários** — Fale Conosco e Ouvidoria (validação, consentimento LGPD, antispam).
7. **SEO e migração** — redirects 301 de todas as URLs antigas, sitemap, robots, Open Graph,
   JSON-LD (`SportsClub`), metas de Lighthouse ≥ 90 e WCAG 2.2 AA.
8. **Integração com o backend real** — troca do adaptador, testes de contrato, deploy. Detalhada em
   [plano-integracao-api.md](historico-plano-integracao-api.md): conteúdo editado só no sistema interno, site só lê
   com Token Bearer de serviço, vídeos buscados no YouTube pelo próprio servidor do Next.

Cada módulo entregue ganha seu resumo em `docs/resumo-modulos/<Nome no menu>.md`.

## 6. Decisões em aberto
- ~~Arte dos banners no celular~~ — decidido em 13/11/2026: texto do cadastro sobre a foto, com `imageMobile` opcional (plano-integracao-api.md, 4.3).
- ~~Chave do YouTube~~ — decidido em 13/11/2026: o servidor do Next busca a playlist com uma chave nova restrita por IP; a antiga é desativada na troca.
- ~~Confirmar Next.js~~ — confirmado em 13/11/2026 (Next.js 15 + React 19 + Tailwind 3.4).
- Onde hospedar o front (Vercel, servidor próprio com Node, contêiner).
- Manter ou não o widget UserWay (a proposta é acessibilidade nativa e dispensá-lo).
- Quem publica eventos: sistema interno (decidido em 13/11/2026); falta saber se algum evento ainda vem dos sistemas de ingresso (ver plano-integracao-api.md, seção 8). Eventos são sempre um período contínuo.
- Valores escuros das cores de módulo (a identidade cita o bloco `.dark` do `app.css`, que não está
  neste repositório).

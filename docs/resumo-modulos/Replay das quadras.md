# 07 — Replay (vídeos das quadras)

> Veio do antigo projeto `clubeel` (30/12/2026) com os caminhos convertidos. O que mudou na unificação está em [Serviços do sócio](Servi%C3%A7os%20do%20s%C3%B3cio.md), que vale em caso de conflito.

O sócio aperta um botão na quadra e o lance recente é gravado pela Lara. Cada vídeo fica **7 dias** e depois o arquivo é apagado (a regra mora na Lara). Contrato de referência: `docs/replay-api.md` **no repositório da Lara** (não neste).

## Arquivos

| Arquivo | Papel |
|---|---|
| [src/app/(site)/(servicos)/replay/page.tsx](../../src/app/%28site%29/%28servicos%29/replay/page.tsx) | `/replay` — esportes → quadras com vídeo (**pública**) |
| [src/app/(site)/(servicos)/replay/[placeName]/page.tsx](../../src/app/%28site%29/%28servicos%29/replay/%5BplaceName%5D/page.tsx) | `/replay/<quadra>-<id>` — galeria paginada da quadra, filtro por data (**pública**) |
| [src/app/(site)/(servicos)/meus-videos/page.tsx](../../src/app/%28site%29/%28servicos%29/meus-videos/page.tsx) | `/meus-videos` — vídeos das reservas pagas do sócio (protegida) |
| [src/app/api/replay/media/[...path]/route.ts](../../src/app/api/replay/media/%5B...path%5D/route.ts) | Route Handler que faz stream do arquivo da Lara repassando `Range` |
| [src/socio/services/replay-api.ts](../../src/socio/services/replay-api.ts) | Cliente: `fetchReplayPlaces`, `fetchPlaceVideos`, `fetchMyVideos` + normalização |
| [src/socio/utils/replay.ts](../../src/socio/utils/replay.ts) | Formatação, agrupamento por esporte, foto do esporte, `resolveMediaUrl`, slug |
| [src/socio/components/Replay/ReplaySportSection.tsx](../../src/socio/components/Replay/ReplaySportSection.tsx) | Banda colapsável de um esporte (reusada pela Luz) |
| [src/socio/components/Replay/ReplayVideoGrid.tsx](../../src/socio/components/Replay/ReplayVideoGrid.tsx) / [ReplayVideoCard.tsx](../../src/socio/components/Replay/ReplayVideoCard.tsx) | Grade e card de vídeo |
| [src/socio/components/Replay/ReplayNotice.tsx](../../src/socio/components/Replay/ReplayNotice.tsx) | Estado vazio/erro padronizado (reusado pela Luz) |

## Decisões de negócio (não "corrigir")

- **Galeria é pública**: `/replay` está fora do matcher do middleware e `replay/places*` é público no proxy. O replay é do jogo, em espaço coletivo.
- O selo **"Vídeo de reserva"** (`has_member`) diz só que houve reserva — a API **não** informa de quem, de propósito. Não tente inferir.
- A `url` do vídeo **nunca deve ser persistida** (vira 404 quando o arquivo expira).
- Todas as chamadas usam `skipAuthCheck: true`: um 401 não pode derrubar um visitante; em `/meus-videos` o 401 vira o estado "Sua sessão expirou" com botão de login (`/login?callbackUrl=%2Fmeus-videos`).
- Entrada sem conta: porta **RePET** na página de boas-vindas da raiz (`/` sem sessão) → `/replay` (ver [02](../servicos/02-autenticacao-socio.md)).
- `/meus-videos` é o destino do link enviado por e-mail: middleware → login com `callbackUrl` → volta direto.

## Serviço (`replay-api.ts`)

| Função | Endpoint | Retorno |
|---|---|---|
| `fetchReplayPlaces()` | `GET replay/places` | `ReplayPlace[]` (`id, name, place_group?, videos_count, last_recorded_at`) — **única fonte** da lista (só quadras com vídeo agora) |
| `fetchPlaceVideos(id, {date?, page?})` | `GET replay/places/{id}/videos?date=AAAA-MM-DD&page=N` (24/página) | `{videos, meta{current_page,last_page,per_page,total}, place{id,name,place_group}}` |
| `fetchMyVideos()` | `GET replay/my-videos` | `ReplayVideo[]` ordenado do mais recente |

`ReplayVideo`: `uuid, url, place{id,name}, place_group{id,name}, orientation ('horizontal'|'vertical'), duration_seconds, size_bytes, recorded_at, expires_at, days_left, has_member`.
Resultado: `{ok:true,data} | {ok:false,status,reason:'unauthorized'|'not_found'|'network'|'server',message}`.
A normalização é tolerante (procura a chave documentada, depois `data`, depois qualquer array) para não deixar tela em branco.

## Entrega do arquivo de vídeo

A Lara não é acessível pelo navegador, então `resolveMediaUrl(url, {download?})` decide:
- `NEXT_PUBLIC_REPLAY_MEDIA_MODE=direct` → usa a `url` da Lara como veio (exige vhost público só-leitura para `storage/replay/videos/`).
- **padrão `proxy`** → converte `…/storage/replay/videos/<AAAA/MM/uuid.mp4>` em `/api/replay/media/<AAAA/MM/uuid.mp4>` (`?download=1` para baixar).

Rota `src/app/api/replay/media/[...path]/route.ts` (GET/HEAD, `force-dynamic`, sem sessão):
- Segmentos só `[A-Za-z0-9._-]`, máx. 8, sem `.`/`..` → senão 400. Prefixo fixo `/storage/replay/videos/` (não é proxy genérico).
- Repassa `Range` e `If-Range`; devolve status (200/206) e headers `content-type/length/range, accept-ranges, last-modified, etag`; força `accept-ranges: bytes`.
- 404 da Lara → 404 "Vídeo expirado ou inexistente". Falha de rede → 502.
- `?download=1` → `Content-Disposition: attachment`. `Cache-Control: private, max-age=300`.

## Telas

- **`/replay`**: `groupPlacesBySport` agrupa por `place_group` (sem esporte → "Outras quadras", sempre por último), ordena por gravação mais recente. Todos os esportes começam **fechados**. Card de quadra → `/replay/<placeSlug>`.
- **`/replay/[slug]`**: banner com foto do esporte (`sportImage`), filtro de data (`max` = hoje), "Carregar mais" (append), proteção contra corrida de respostas (`requestRef`). Mostra o selo de reserva.
- **`/meus-videos`**: `groupVideosBySport`, aviso de quantos vídeos expiram em ≤ `REPLAY_URGENT_DAYS` (2) dias; card mostra o nome da quadra.
- **`ReplayVideoCard`**: `<video preload="none">` (até 24 por página — não baixar todos no 4G), poster com botão play; `onError` ou `isExpired` → "Este vídeo expirou"; proporção 9/16 ou 16/9 pela `orientation`; botão Baixar (mesma origem → attachment; outra origem → nova aba).

## Utilitários (`src/socio/utils/replay.ts`)

`formatRecordedAt(Long)`, `formatRelative` ("há 2 h", "ontem"), `formatDuration` (segundos), `formatSize`, `formatDaysLeft`, `isUrgent`, `isExpired`, `aspectRatioFor`, `groupPlacesBySport`, `groupVideosBySport`, `sportImage(nome)` (casa nome do esporte sem acento com fotos de `public/images/carousel/`: beach, padel, tenis, futebol/futsal/society/campo, areia, volei — **paliativo** até a Lara mandar imagem do grupo), `resolveMediaUrl`, `toApiDate`, `placeSlug`, `placeIdFromSlug`.

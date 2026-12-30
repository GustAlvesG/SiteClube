# Serviços do sócio

Quadras, ingressos, torneios, replay, luz, espaços sociais, assinatura de documentos, Termo de Menores, aprovação de compras e painel de números. Eram um site à parte
(projeto `clubeel`, em `cfcsn.com.br`); em 30/12/2026 viraram parte deste site, que passa a atender por `cfcsn.com.br`. **Leia este resumo antes de mexer em qualquer um deles**; depois, só o do módulo.

| Módulo | Resumo |
|---|---|
| Quadras, carrinho | [Quadras](Quadras.md), [pagamento](../servicos/05-checkout-pagamento.md), [perfil](../servicos/06-perfil-socio.md) |
| Ingressos e Torneios | [Ingressos](Ingressos.md), [Torneios](Torneios.md) |
| Replay e luz | [Replay das quadras](Replay%20das%20quadras.md), [Luz da quadra](Luz%20da%20quadra.md) |
| Espaços sociais (ainda oculto, `src/socio/utils/modulos.ts`) | [Espaços sociais](Espa%C3%A7os%20sociais.md) |
| Assinatura e Termo de Menores | [Assinatura de documentos](Assinatura%20de%20documentos.md), [Termo de Menores](../servicos/18-termo-menores.md) |
| Aprovação de compras, painel de números | [Aprovação](../servicos/09-aprovacao-compras.md), [Painel de números](../servicos/19-painel.md) |
| Login, proxy, webhooks, pontos de atenção | [docs/servicos](../servicos/README.md) |

## Duas fontes de dados, que não se misturam

- **Conteúdo do site** (notícias, agenda, páginas): banco próprio, pelo painel `/admin`, lido por `src/lib/api`.
- **Serviços do sócio:** o **Lara**, sistema interno, e a eRede nos pagamentos. O front não decide regra: mostra o que o Lara responde. O navegador nunca fala com o Lara; passa por
  `/api/backend/*` (lista fechada de endpoints em `src/pages/api/backend/[...path].ts`) ou por rotas de servidor.

Há também **dois logins**: o do painel (`/admin`, Payload) e o do sócio (`/login`, NextAuth, conta do Lara). Um não vale no outro. `/aprovacao`, `/assinar` e a entrada do Termo têm sessão própria.

## Onde fica cada coisa

| Caminho | O que tem |
|---|---|
| `src/app/(site)/(servicos)/` | Telas com o cabeçalho, o menu e o rodapé do site: `/quadras`, `/places`, `/place`, `/checkout`, `/profile`, `/ingressos`, `/torneios`, `/replay`, `/meus-videos`, `/luz`, `/espacos-sociais`, `/mesas`, `/termo-menores/<codigo>` |
| `src/app/(avulso)/` | Telas sem o menu: `/login`, `/forgot-password`, `/assinar`, `/termo-menores/entrada`, `/torneios/**/equipe`, `/aprovacao`, `/painel` |
| `src/socio/` | Componentes, serviços, contexto, estilos e utilitários desses módulos |
| `src/pages/api/` | Só rotas de API: login, proxy, pagamento, webhooks. As do painel ficam em `src/app/(payload)/api`; caminho específico vence o `[...slug]` do Payload. **Não crie coleção** chamada `auth`, `backend`, `carousel`, `erede`, `ingressos`, `login`, `register`, `replay`, `success` ou `whatsapp` |
| `src/proxy.ts` | Telas que exigem login de sócio. Rota nova protegida entra no `matcher` |
| `tests/socio/`, `tests/e2e/` | Vitest e Playwright (assinatura e Termo, contra um Lara falso) |

## O que mudou em relação ao `clubeel`

- **A home do sócio virou `/quadras`** e `/` é a home do site. `/?area=social` e `/?area=torneios` redirecionam. Os demais endereços são os mesmos: links já enviados e webhooks continuam valendo.
- **Um cabeçalho só** (`src/components/Shell.tsx`): conta, sacola e "Sair" ficam nele. As abas estão em `PRIMARY`, e os grupos Serviços e Minha conta em `SERVICES` e `ACCOUNT` (`src/lib/navigation.ts`).
- **Tema único:** classe `dark` no `<html>` e chave `theme`. O `data-theme` e a opção "Sistema" do menu antigo não existem mais.
- **Cores únicas:** os canais ficam em `src/app/(site)/globals.css` (`rgb(var(--grena) / .2)`). Nos módulos CSS, a cor pronta é `var(--cor-grena)` (`src/socio/styles/base.css`). O antigo `--grena-rgb` virou `--grena`.
- **`.socio`** envolve as telas de serviço e devolve o estilo de campos e títulos que o reset do Tailwind tira. Regra de elemento só dentro dele, para não vazar para o site.
- **Página institucional não consulta o Lara.** A validação do login e o carrinho só rodam nas telas listadas em `src/socio/utils/rotas.ts`: Lara fora do ar não derruba a leitura de uma notícia. Tela de serviço nova entra nessa lista.
- **Câmera** liberada só em `/assinar` e `/termo-menores` (`next.config.ts`); no resto do site é bloqueada.
- O teste que proíbe hex e `dark:` não vale para `src/socio`, `(servicos)`, `(avulso)` e `pages`.
- Os componentes que já não eram usados (mapa interativo, barras antigas, grade antiga) não vieram; estão no histórico do `clubeel`.

## Pendências

- **Homologação:** o site roda em `/homolog` (`NEXT_PUBLIC_BASE_PATH`, lido no build). Regras de código e publicação em [homologacao.md](../homologacao.md); falta publicar no servidor.
- **Publicação:** passos em [deploy-vps.md](../deploy-vps.md#virada-do-cfcsncombr).
- `/assinar` sem link mostra "Abra o link que você recebeu": o Lara não oferece lista de documentos a assinar. Listar os pendentes do sócio dependeria do Lara.

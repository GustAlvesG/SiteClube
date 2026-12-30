# Movimento (animações)

Baseado no skill `design-motion-principles` (lentes de Emil Kowalski, Jakub Krehel e Jhey Tompkins).
Peso para este site (site público de clube, uso forte no celular): **Jakub principal** (acabamento discreto),
**Emil secundário** (decide o que *não* anima). Jhey fica de fora: não é um site lúdico.

Regra de ouro: a melhor animação passa despercebida. Se alguém comenta "que animação legal", ela está forte demais.

## Tokens (`src/app/globals.css`)

| Token | Valor | Uso |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | Tudo que chega ou responde ao toque |
| `--ease-in` | `cubic-bezier(0.4, 0, 1, 1)` | Saídas (mais curtas que a entrada) |
| `--ease-sheet` | `cubic-bezier(0.32, 0.72, 0, 1)` | Gaveta do menu (curva nativa do iOS) |
| `--dur-1` | 160ms | Toque, hover, troca de ícone |
| `--dur-2` | 240ms | Cartões, estado, modal, saída de diálogos |
| `--dur-3` | 420ms | Entrada de página, gaveta, texto do banner |

Nunca use `ease`/`ease-in-out` puros nem `transition-all`.

## O que anima

| Onde | Classe / componente | Movimento | Por quê |
|---|---|---|---|
| Botões, chips, ícones, barra inferior | `.press` | `scale(0.97)` no toque, 160ms | Confirma o toque na hora |
| Cartões e atalhos | `.card-lift` | Sobe 2px + sombra só com hover real (`hover:hover`); `scale(0.985)` no toque | Mostra que é clicável sem efeito "pulando" no celular |
| "Ver tudo" | `.nudge` | Seta anda 3px no hover | Indica direção |
| Página nova | `src/app/template.tsx` + `.page-enter` | Miolo inteiro: opacidade + 8px + blur, 420ms | Orientação: algo novo chegou. Um bloco só, nunca item a item |
| Menu | `dialog.sheet` | Sobe de baixo (celular) / entra da direita (computador); sai curto e discreto | Continuidade espacial com o botão Menu |
| Vídeo e fotos | `dialog.modal` | Materializa no lugar (escala 0.96 + blur); saída menor | Foco no conteúdo |
| Foto seguinte | `.photo-swap` | Entra do lado para onde a pessoa deslizou (`--dir`) | Direção do gesto |
| Play/pausa, lua/sol | `IconSwap` (`Icon.tsx`) | Cruzam opacidade + escala + blur | Troca de ícone instantânea passa despercebida |
| Pontos do banner | `scale-x` | Ponto ativo estica por escala (não por largura) | Mostra a posição sem custo de layout |
| Pílula da barra inferior | `scale-90` → `scale-100` | Cresce e ganha cor | Onde estou |
| Texto do banner | `[data-animate] .stagger` | Escada de 50ms (rótulo, título, texto, botão) só **depois da 1ª troca** | Único momento em escada do site |

## Landing (home)

| Onde | Classe / componente | Movimento | Por quê |
|---|---|---|---|
| Fotos do topo | `HeroSlideshow` + `.hero-slide` | Zoom lento 1 ↔ 1,12 (alterna aproximar/afastar), troca por esmaecimento a cada 7s, ordem sorteada | Pedido do usuário. É movimento contínuo, então tem **botão de pausa**, para com a aba oculta e fica parado com `prefers-reduced-motion` |
| Título do topo | (nenhum) | Fica parado desde o 1º quadro: `.page-enter` não se aplica ao `#hero` | O único movimento do topo é o das fotos |
| Cabeçalho | `.site-header` + `.on-photo` | Transparente sobre a foto; ao rolar, o fundo, a borda e a sombra entram em 240ms | Mostra que saiu do topo e mantém o menu legível |
| Menu da página | `SectionNav` + `.section-nav-active` | Indicador grená desliza por `clip-path` (320ms) acompanhando a seção visível | Onde estou na página, sem animar largura |

Sem parallax nas fotos (vestibular). O zoom anima só `transform`, por Web Animations, e cada ativação cria uma animação nova (reinicia sempre) e sem revelar seções ao rolar. A rolagem até a seção é suave só sem
`prefers-reduced-motion`. A rolagem vertical sai antes do ajuste lateral do menu, porque duas rolagens suaves ao
mesmo tempo se cancelam no Chrome.

## O que não anima (de propósito)

- Resultados de busca e filtros (mudam a cada tecla: animação vira atrito).
- Ações pelo teclado (setas no visualizador trocam a foto na hora).
- Revelar seções ao rolar e escada em listas: tudo já está visível no carregamento.
- Nada em loop: sem indicador pulsando, sem botão "respirando".
- Troca de tema: as cores mudam todas juntas (`.theme-switching` desliga transições por 2 quadros); só o ícone anima.
- Texto do 1º slide no carregamento (não atrasa a maior pintura da página).

## Regras técnicas

- Só `transform`, `opacity` e `filter`. Nunca `width`, `height`, `top`, `left`, `margin`, `padding`.
- Interações que se repetem rápido usam **transição**, não keyframe (aguentam interrupção).
- Keyframes de entrada usam `backwards`: o elemento não fica com `transform` depois de terminar (isso
  quebraria `position: sticky/fixed` dentro dele).
- Diálogos usam `@starting-style` + `transition-behavior: allow-discrete`. Navegador sem suporte abre e fecha sem
  animação. O conteúdo do diálogo continua montado durante a saída; o iframe do vídeo sai na hora (o som para).
- `prefers-reduced-motion: reduce`: tudo instantâneo, banner não passa sozinho, rolagem sem suavização.
- O teste `movimento` em `tests/site.test.ts` barra `transition-all`, `animate-pulse/ping/bounce/spin`, animação
  `infinite` e transição de propriedades de layout no CSS global.

O protótipo publicado (link no plano) usa os mesmos tokens e regras.

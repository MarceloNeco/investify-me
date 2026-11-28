# MoneyTRIO · pacote de design: fundo animado + tons de pérola

Este pacote tem duas coisas:

1. **O fundo animado** (espiral dourada, setas subindo, linha do gráfico, moeda R$, barras, engrenagem e um brilho que passa de vez em quando).
2. **As cores dos dois temas**: **Joia** (escuro, o padrão) e **Pérola** (claro, creme e champanhe).

A pérola nasceu no AssistONE, mas as cores servem para o MoneyTRIO também. O fundo em pérola dourada foi feito pensando no MoneyTRIO.

## Para abrir e ver

Abra `demo/index.html` no navegador. O botão troca entre escuro e pérola. Fotos prontas estão na pasta `previa/`.

## O que copiar para o app

| Arquivo | Para que serve |
|---|---|
| `moneytrio-fundo.html` | As peças do fundo (cola uma vez, logo depois de `<body>`) |
| `moneytrio-fundo.css` | Posição, movimento e troca de tema do fundo |
| `moneytrio-fundo.js` | Ajusta o fundo ao tamanho da tela e pausa quando a aba está escondida |
| `moneytrio-cores.css` | As cores dos dois temas (variáveis `--mt-...`) |
| `tokens.json` | As mesmas cores, em JSON, se o app preferir |

## Passo a passo (para passar ao Claude Code)

1. Copie os arquivos acima para a pasta de arquivos estáticos do app.
2. No HTML principal, logo depois de `<body>`, cole o conteúdo de `moneytrio-fundo.html`.
3. No `<head>`, carregue `moneytrio-cores.css` e `moneytrio-fundo.css`. Antes de fechar `</body>`, carregue `moneytrio-fundo.js`.
4. Deixe o fundo do `body` e dos blocos principais **transparente**, senão o fundo fica escondido atrás do app.
5. O tema vem do atributo `data-theme` no `<html>`:
   - `dark` ou `joia` = escuro (também é o que vale se não houver atributo).
   - `light` ou `perola` = claro.
   Ligue isso ao botão "Tema claro" que o app já tem.
6. Se o app já usa cores próprias, use as variáveis `--mt-...` só onde quiser os tons novos. Nada é obrigatório.

## O que já vem resolvido

- **Celular e computador**: no celular (largura até 700 px) entra uma versão mais leve, com menos peças e menos poeira.
- **Movimento reduzido**: quem pediu menos movimento no aparelho vê o fundo parado e sem o brilho.
- **Aba escondida**: a animação pausa sozinha e economiza bateria.
- **Leve e offline**: só HTML, CSS e SVG. Sem vídeo, sem imagem, sem internet, sem biblioteca. Roda em aparelho simples.
- **Não atrapalha o uso**: o fundo não recebe toque nem clique, e é ignorado por leitor de tela.

## Cores principais

| | Joia (escuro) | Pérola (claro) |
|---|---|---|
| Fundo da tela | `#0B0E14` | `#F3EEE3` |
| Cartão | `#1A1F2B` | `#FFFFFF` |
| Texto | `#EDEFF4` | `#1E2430` |
| Texto secundário | `#A3ABBD` | `#585C6A` |
| Destaque | ouro `#D9B573` | pérola `#C79A3E` (texto `#7C5A14`) |
| Foco do teclado | `#F0D9A8` | `#2F6FD6` |
| Fundo animado | verde-azulado sobre quase preto | gradiente creme `#FBF7EC` → champanhe `#EADCBC` |

As cores das três ferramentas (`--mt-c1` Budget, `--mt-c2` Investify, `--mt-c3` Fiscal, `--mt-trio`) têm uma versão mais escura no tema claro, para o texto continuar legível.

## Cuidados

- Se o texto ficar difícil de ler sobre as setas, não aumente o fundo: coloque o texto dentro de um cartão (`--mt-card` ou `--mt-acard`).
- Não tire o `aria-hidden="true"` do fundo.
- Se for mexer em tamanho ou posição, mexa em `moneytrio-fundo.js` (função `fit`).

# Ficha: Fundo animado

App: MoneyTRIO · Unidade: `fundo-animado` · Versão base da extração: 3.148 (28/Nov/2026) · Estado: aprovada pelo dono (28/Nov/2026), com a mudança da RN-14
Arquivos: `modulos/fundo-animado.js` (`qual()`, `encaixar()`, `aplicar()`, `pausa()`), `estilo.css` (seção "3.148: o FUNDO ANIMADO"), `index.html` (`aplicarTema()`, Configurações → Preferências: "Reduzir animações", "Tema animado") · Testes: `teste/teste-3148-fundo.js`, `teste/teste-portao-fundo.js`

## 1. Para que serve
Um desenho animado atrás de todo o app (espiral dourada, setas subindo, linha do gráfico, moeda R$, barras, engrenagem, poeira e um brilho), no escuro (Joia) e no claro (Pérola). É só enfeite: não recebe toque, o leitor de tela ignora, e nunca pode deixar o app mais lento nem o texto mais difícil de ler.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Só uma cena fica na página por vez: a do tema atual (claro = Pérola, qualquer outro = Joia) e do tamanho atual. | 🟢 | `modulos/fundo-animado.js` → `qual()`, `aplicar()` |
| RN-2 | Tela com até 700 px de largura usa a versão leve (menos peças); acima disso, a versão de computador. | 🟢 | `modulos/fundo-animado.js` → `qual()` |
| RN-3 | Trocar o tema ou o tamanho da janela troca a cena sozinho, sem recarregar. | 🟢 | `modulos/fundo-animado.js` → `MutationObserver` em `data-theme`/`class` do `<html>` e `resize` |
| RN-4 | A cena cobre a tela toda; no computador fica presa à direita (as setas e o brilho à vista), no celular fica centralizada. | 🟢 | `modulos/fundo-animado.js` → `encaixar()` |
| RN-5 | A cena fica atrás de todo o conteúdo, com `aria-hidden="true"` e sem receber toque nem clique. | 🟢 | `modulos/fundo-animado.js` → `aplicar()`; `estilo.css` → `.mt-bg` (`z-index:-1`, `pointer-events:none`) |
| RN-6 | Só `transform` e `opacity` mexem; nada se anima dentro de um SVG (lá, mexer redesenha o desenho inteiro). | 🟢 | `estilo.css` → `@keyframes mt*`; `modulos/fundo-animado.js` → `CENAS` (barras e traços fora do SVG) |
| RN-7 | Aparelho que pede menos movimento → cena parada e sem o brilho. | 🟢 | `estilo.css` → `@media (prefers-reduced-motion:reduce)` |
| RN-8 | Configurações → "Reduzir animações: Sim" → cena parada e sem o brilho. | 🟢 | `estilo.css` → `html.sem-animacao`; `index.html` → `aplicarTema()` |
| RN-9 | Aba ou app em segundo plano → a animação pausa; ao voltar, continua. | 🟢 | `modulos/fundo-animado.js` → `pausa()` (`visibilitychange`, `.mt-pausa`) |
| RN-10 | Configurações → Tema → "Tema animado: Desligado" (EN "Animated theme: Off", ES "Tema animado: Desactivado") → a cena sai da página (fundo liso); "Ligado" → volta. A escolha fica salva. | 🟢 | `modulos/fundo-animado.js` → `qual()` (`html.sem-fundo`); `index.html` → `liga('cFundo')`, `aplicarTema()` |
| RN-11 | Com a cena ligada, texto nunca fica solto sobre o desenho: o menu lateral do computador tem fundo de cartão, e rodapé, a frase de baixo do Início, a explicação sob o título e a linha do "Colar print" ganham placa de cartão; a frase de cima do Início fica no lugar (o passeio do AssistONE recorta o topo) e, no Pérola, ganha a cor de texto mais forte. | 🟢 | `estilo.css` → `html:not(.sem-fundo) .sidenav` e `:is(.hub-pe, .footer, .view > p.muted, .view > .row > .muted, .pc-topo)`, `.hub-frase` (cor) |
| RN-12 | O texto das telas principais tem contraste AA sobre o que está atrás dele (4,5:1; texto grande 3:1), com a cena; o logotipo MoneyTRIO não entra (WCAG 1.4.3). | 🟢 medido em 5 telas (Início, Lançamentos, Carteira, Configurações, 📥) × 2 temas × 390/1366 px; 🟡 nas outras telas (não medidas) | `teste/teste-3148-fundo.js` (seção 4) |
| RN-13 | O fundo não deixa o app mais lento: abrir e trocar de tela ficam iguais dentro do ruído; parado, gasta perto de 35 ms de linha principal a cada 5 s (CPU 4×). | 🟡 medido uma vez (2 rodadas) na 3.148, sem teste automático | `ARQUITETURA.md` (3.148, tabela de desempenho) |
| RN-14 | Nas telas de entrar, digital e PIN (que ficam por cima do app) a cena aparece ANIMADA, a mesma do app, com as mesmas regras (versão leve até 700 px, parada com menos movimento ou "Reduzir animações", pausa em segundo plano, sem cena com "Tema animado: Desligado"); o cartão dessas telas fica por cima da cena e recebe o toque. | 🟢 | `modulos/fundo-animado.js` → `porta()`, `lugar()` (a cena muda para dentro de `#nvPortao` / `#lockScreen`) |
| RN-16 | As peças da cena só entram depois que a primeira tela (a do app ou a de entrar/PIN) já foi pintada e o navegador está livre; antes disso fica só o degradê, parado. | 🟢 | `modulos/fundo-animado.js` → `soltar()` (2 quadros + `requestIdleCallback`), espera da primeira pintura (`PerformanceObserver 'paint'`) |
| RN-15 | Só cada pessoa desliga o fundo ("Tema animado"); não é interruptor do RootifyONE. | 🟢 decisão do dono (28/Nov/2026) | `index.html` → `liga('cFundo')`; nada em `recursos-do-app.json` |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | Tema escuro, tela de computador | o app abre | há 1 cena, a `dark-desk` | `teste/teste-3148-fundo.js` ("escuro no computador: 1 cena (dark-desk)") |
| CA-2 | A cena na página | clico num ponto vazio do fundo | o clique não cai na cena; ela tem `aria-hidden` e fica atrás | idem ("aria-hidden, sem toque, atrás de tudo (o clique não cai no fundo)") |
| CA-3 | Tema escuro | ligo o Tema claro | a cena vira a Pérola e continua 1 só | idem ("Tema claro → a cena Pérola (e continua 1 só)") |
| CA-4 | Cena de computador | a janela fica com 390 px | entra a versão leve, com menos peças | idem ("até 700 px: a versão leve do celular", "a do celular tem menos peças") |
| CA-5 | Qualquer tamanho | o app abre | a cena cobre a tela toda | idem ("a cena cobre a tela toda") |
| CA-6 | Fundo ligado | escolho "Tema animado: Desligado" | a cena sai; ao ligar de novo, volta | idem ("\"Tema animado: Desligado\": a cena sai da página", "ligado de novo: a cena volta") |
| CA-7 | Cena animando | olho todas as animações da cena | só mexem `transform` e `opacity`, nenhuma dentro de SVG | idem ("N animações, só opacity e transform", "nada mexe dentro de um SVG …") |
| CA-8 | Cena animando | a aba fica escondida e depois volta | tudo pausa; ao voltar, mexe de novo | idem ("aba escondida: tudo pausado", "aba de volta: mexe de novo") |
| CA-9 | Cena animando | ligo "Reduzir animações" | nada mexe | idem ("\"Reduzir animações\": parada") |
| CA-10 | Aparelho com "menos movimento" | o app abre | nada mexe e o brilho some | idem ("aparelho com \"menos movimento\": parada e sem o brilho") |
| CA-11 | Escuro ou Pérola, 390 ou 1366 px, com a cena | abro Início, Lançamentos, Carteira, Configurações ou 📥 | todo texto tem contraste AA contra os pixels atrás dele | idem ("<tema> <largura> px, <tela>: N textos, todos AA", 20 casos) |
| CA-12 | Estado fictício grande, CPU 4× | abro o app e troco de tela | os tempos ficam iguais aos da versão sem a cena, dentro do ruído | **sem teste** (medido à mão na 3.148) |
| CA-13 | Escuro ou Pérola, 390 ou 1366 px | abre a tela de entrar/PIN | a cena (a do tema e do tamanho) aparece atrás do cartão, mexendo; o cartão recebe o toque; ao fechar, a cena volta para trás do app; a tela de senha antiga também | `teste/teste-portao-fundo.js` ("a tela do portão mostra a cena …", "e ela mexe", "o cartão continua quase opaco … e recebe o toque", "fechou a tela do portão …", "a tela de senha antiga (#lockScreen) também …") |
| CA-14 | Tela de entrar/PIN | aparelho com menos movimento, ou "Tema animado: Desligado" | a cena fica parada / some | idem ("aparelho com \"menos movimento\": no portão a cena fica parada", "com \"Tema animado: Desligado\" …") |
| CA-15 | App abrindo, ou a tela de entrar/PIN abrindo | a primeira tela aparece | as peças da cena entram só depois dela | idem ("as peças da cena só entram depois que a primeira tela aparece", "ao abrir a tela do portão, as peças entram de novo só depois que ela aparece") |
| CA-16 | Tela de entrar, CPU 4× | abro o app sem estar conectado | a tela aparece no mesmo tempo de antes | **sem teste** (medido à mão na 3.148: ~0,8 s antes e depois) |

## 4. Telas e fluxo
Sem tela própria: a cena aparece atrás de todas (e nas telas de entrar, digital e PIN). Os controles ficam em 👤 → Configurações → Preferências: "Tema" (Escuro/Claro), logo abaixo "Tema animado" (Ligado/Desligado; EN "Animated theme" On/Off, ES "Tema animado" Activado/Desactivado) e "Reduzir animações" (Não/Sim); e no menu 👤 → "Tema claro".

## 5. Dados
Nada novo guardado. Usa o que já existia no estado do app (localStorage `investifyme.dados.v1`): `tema` ('dark' padrão | 'light'), `fundo` (false = desligado) e `config.semAnimacao`. As 4 cenas vêm prontas dentro do `modulos/fundo-animado.js` (HTML e SVG, sem imagem nem internet). Versão antiga: quem tinha "Tema animado: Desligado" continua sem fundo.

## 6. Segurança e LGPD
Nenhum dado pessoal. Nada sai do aparelho. Sem permissão nem plano: vale para todos.

## 7. Diretrizes da plataforma que valem aqui
Definição de pronto: (3) Novidades da 3.148; (9) retrocompatibilidade (as escolhas antigas de tema e fundo continuam valendo); (10) segurança e LGPD (nada pessoal); (11) qualidade verificável (`teste-3148-fundo.js`, contraste medido nos pixels); (12) registro (esta ficha, ARQUITETURA, PENDENCIAS N134). Acessibilidade: menos movimento, `aria-hidden`, contraste AA. Interruptor: nenhum hoje (ver RN-15).

## 8. Lacunas e perguntas
Nenhuma aberta (as 3 do dono foram respondidas em 28/Nov/2026).

## 9. Histórico
| Data | Versão | O que mudou na regra | Quem pediu |
|---|---|---|---|
| 28/Nov/2026 | 3.148 | Ficha nasce com o módulo (pacote de design do dono "fundo animado + Pérola"; barras e traços tirados do SVG por desempenho) | dono, pelo chat principal |
| 28/Nov/2026 | 3.148 | "Pode" do dono na ficha, com uma mudança: a pergunta 2 virou regra — RN-14 passa de "degradê parado" para cena ANIMADA nas telas de entrar, digital e PIN; RN-16 nova (as peças só entram depois da primeira tela); CA-13 a CA-16. Perguntas 1 e 3 sem resposta: ficam como o app faz hoje. | dono (prints das telas de entrar e PIN, versão desktop) |
| 28/Nov/2026 | 3.148 | Respostas do dono: RN-15 vira 🟢 (só cada pessoa desliga); o interruptor passa a se chamar "Tema animado" e fica logo depois de "Tema" (RN-10), com EN e ES | dono |
| 29/Nov/2026 | 3.148 | Decisão do dono: "Tema animado" fica onde está (dentro de Configurações → Preferências, fechado) e LIGADO por padrão ("vai ficar animado sempre"); nada muda no comportamento (RN-10, RN-15) | dono, pelo chat principal |

# Ficha: Tema (Escuro, Pérola e Claro)

App: MoneyTRIO · Unidade: `tema` · Versão base da extração: 3.148 (28/Nov/2026) · Estado: aprovada pelo dono (28/Nov/2026; três temas por decisão do dono em 29/Nov/2026, versão consolidada depois da 3.151)
Arquivos: `index.html` (`aplicarTema()`, Configurações → Preferências `cTema`, menu 👤 → "Tema claro" `case 'tema'`), `estilo.css` (`html[data-theme="light"]`, seção "3.148: TEMA CLARO = PÉROLA") · Testes: `teste/teste-3148-tema.js`, `teste/teste-3148-fundo.js`, `teste/teste-31511-temas.js`

## 1. Para que serve
A pessoa escolhe entre três temas: **Escuro** (Joia), **Pérola** (claro em camadas: creme e champanhe, detalhes dourados) e **Claro** (cartões brancos; o branco dá destaque onde a pessoa está). A troca é na hora, vale para o app inteiro e fica salva no aparelho.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Quem nunca escolheu segue o tema do aparelho: claro → Pérola; escuro, ou aparelho que não informa → Joia. Se o aparelho muda com o app aberto, o app acompanha. | 🟢 | `index.html` → `temaDoAparelho()`, `aplicarTema()` (`prefers-color-scheme`) |
| RN-2 | "Tema claro" no menu 👤 alterna entre escuro e claro; em Configurações, "Tema: Escuro/Claro" escolhe direto. A escolha fica salva e vale acima do aparelho. Qualquer troca de tema feita dentro do app conta como escolha; um estado novo que chega da nuvem não conta. | 🟢 | `index.html` → `acaoPerfil('tema')`, `liga('cTema')` (`ST.config.temaEscolhido = true`), `aplicarTema()` (`aplicarTema.st`/`.ultimo`), `Store.salvar()` |
| RN-3 | O tema vai no `<html>` como `data-theme="light"` (Pérola) ou `"dark"` (Joia); todo o visual e o fundo animado seguem esse atributo. | 🟢 | `index.html` → `aplicarTema()`; `modulos/fundo-animado.js` → `qual()` |
| RN-4 | No Pérola, as cores do app são as do pacote do dono; as cores do BudgetONE, InvestifyONE, FiscalONE e do TRIO são versões mais escuras, para dar contraste no claro. | 🟢 | `estilo.css` → `:root[data-theme="light"]` (3.148) |
| RN-5 | No Pérola, texto sobre preenchimento verde, azul ou laranja (botão principal, chip escolhido, segmento ativo, número da 📥, dia escolhido) é branco. | 🟢 | `estilo.css` → `:root[data-theme="light"] :is(.btn.primary, .chip.on, …){color:#fff}` |
| RN-6 | No escuro, só ficaram mais acesos o azul do BudgetONE, o vinho do TRIO e o cinza mais claro do texto; o resto do Joia não muda. | 🟢 | `estilo.css` → `:root{--c-budget; --c-trio; --txt3}` (3.148) |
| RN-7 | Ícones e logotipo são os mesmos nos dois temas. | 🟢 | nenhuma regra de cor de ícone no `estilo.css` da 3.148 |
| RN-8 | Contraste AA nos dois temas: ver RN-12 de `fundo-animado.md`. | 🟢 nas 5 telas medidas; 🟡 nas outras | `teste/teste-3148-fundo.js` |
| RN-9 | O AssistONE segue o mesmo "Tema claro" (Joia/Pérola) com o visual dele. | 🟡 conferido em foto na 3.148; o AssistONE é da conversa ASSISTONE (sem ficha aqui) | `index.html` → comentário do objeto `AssistOne` |
| RN-10 | Retrocompatibilidade: quem já estava no claro antes da 3.148 conta como escolha (fica Pérola); quem estava no escuro antigo estava só no padrão e passa a seguir o aparelho. | 🟢 | `index.html` → `aplicarTema()` (`temaEscolhido === undefined`) |
| RN-12 | **Três temas** (dono, 29/Nov/2026): Escuro · Pérola · Claro. O Escuro não muda. O Claro é o claro de antes (cartões brancos), sem mudança. O Pérola é novo, com as camadas do AssistONE: cartão #F7F0E0, item interno e campos #EEE4CC, borda #DDD0B0, branco só no destaque com borda dourada #8F6A1F, menus (lateral e 👤) em champanhe com o item ativo em dourado, fundo #F3EEE3. | 🟢 | `estilo.css` → `:root[data-theme="light"][data-tom="perola"]` (3.151.1) |
| RN-13 | Pérola e Claro vão no `<html>` como `data-theme="light"` (o CSS claro de sempre e o AssistONE continuam valendo); o Pérola ganha também `data-tom="perola"`. O AssistONE fica igual nos dois claros. | 🟢 | `index.html` → `aplicarTema()` |
| RN-14 | Quem nunca escolheu segue o aparelho: claro → **Pérola**; escuro → Escuro (substitui a RN-1 para o claro). Quem já escolheu "claro" antes continua no **Claro** (é o que essa pessoa via). | 🟢 | `index.html` → `temaDoAparelho()`, `aplicarTema()` |
| RN-15 | A escolha: no menu 👤, a linha "🎨 Tema" com as três opções lado a lado (no lugar do liga/desliga "Tema claro"); em Configurações → Tema, as três. PT Escuro · Pérola · Claro; EN Dark · Pearl · Light; ES Oscuro · Perla · Claro. | 🟢 | `index.html` → `htmlPerfilMenu()` (`tema-dark`, `tema-perola`, `tema-light`), `cTema` |
| RN-16 | "Destaque" no Pérola (branco com a borda dourada) = o campo em edição e os cartões que o app já marca como destaque (a declaração no 📥, o Tipo em Pessoas). | 🟡 leitura do pedido; confirmar com o dono | `estilo.css` |
| RN-17 | No Pérola, o texto e as cores sobre as camadas escurecem um pouco (cinzas, verde, laranja) para continuar AA, porque a camada é mais escura que o branco. | 🟢 | `estilo.css` (`--txt2`, `--txt3`, `--accent`, `--warn` do Pérola) |
| RN-11 | O interruptor do fundo animado fica em Configurações → logo depois de "Tema", com o nome "Tema animado" (EN "Animated theme", ES "Tema animado"), Ligado/Desligado. | 🟢 | `index.html` → `campo('Tema animado', … 'cFundo' …)`; `textos/frases-en.js`, `frases-es.js` |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | App no escuro | ligo o Tema claro | `<html data-theme="light">` e a cena vira a Pérola | `teste/teste-3148-fundo.js` ("Tema claro → a cena Pérola (e continua 1 só)") |
| CA-2 | Pérola, 390 ou 1366 px | abro as 5 telas principais | todo texto é AA, inclusive o branco sobre os botões verdes e azuis | idem ("Pérola <largura> px, <tela>: N textos, todos AA") |
| CA-3 | Escuro, 390 ou 1366 px | abro as 5 telas principais | todo texto é AA | idem ("escuro <largura> px, <tela>: N textos, todos AA") |
| CA-4 | Escolhi o claro pelo menu 👤 | fecho e abro o app, com o aparelho escuro | continua claro | `teste/teste-3148-tema.js` ("escolheu o claro → fica claro …", "a escolha fica guardada …") |
| CA-5 | Nunca escolhi | o aparelho está claro / escuro / não informa | Pérola / Joia / Joia | idem ("aparelho claro → Pérola", "aparelho escuro → Joia", "aparelho sem informação → Joia (escuro)") |
| CA-6 | Escolhi o escuro | o aparelho está claro | continua escuro | idem ("escolheu o escuro, aparelho claro → continua escuro") |
| CA-7 | Antes da 3.148 estava no claro / no escuro padrão | abro a 3.148 | fica Pérola (era escolha) / segue o aparelho; e acompanha o aparelho com o app aberto | idem ("antes da 3.148 tinha escolhido o claro …", "… estava no escuro padrão …", "o aparelho muda para escuro …") |
| CA-8 | Configurações em PT, EN e ES | abro | "Tema animado" / "Animated theme" / "Tema animado" logo depois de Tema, sem a expressão antiga; Desligado tira a cena | idem (seção 3) |

| CA-9 | Nunca escolhi; aparelho claro / escuro | abro | Pérola (`data-tom="perola"`) / Escuro | `teste/teste-31511-temas.js` |
| CA-10 | Tinha escolhido o claro | abro a versão nova | Claro, cartões brancos | idem |
| CA-11 | Pérola | abro o Painel | cartão #F7F0E0, campo #EEE4CC, borda #DDD0B0, menu lateral champanhe, item ativo dourado, campo em edição branco com borda dourada | idem |
| CA-12 | Menu 👤 e Configurações em PT/EN/ES | escolho | três opções, a escolha fica guardada | idem |
| CA-13 | Escuro, Pérola e Claro, 390 e 1366 px | abro as 5 telas principais | todo texto AA | `teste/teste-3148-fundo.js` |

## 4. Telas e fluxo
👤 → "🎨 Tema": Escuro · Pérola · Claro; e 👤 → Configurações → Preferências → "Tema" com as três. EN "Theme: Dark · Pearl · Light"; ES "Tema: Oscuro · Perla · Claro" (rascunho, revisar).

## 5. Dados
`tema` no estado do app (localStorage `investifyme.dados.v1`): 'dark' | 'perola' | 'light' ('perola' novo na versão consolidada depois da 3.151).

## 6. Segurança e LGPD
Nenhum dado pessoal; nada sai do aparelho.

## 7. Diretrizes da plataforma que valem aqui
(3) Novidades; (9) retrocompatibilidade (quem escolheu claro vê o Pérola, sem migrar nada); (11) contraste medido; (12) registro. Acessibilidade: contraste AA. Interruptor: nenhum.

## 8. Lacunas e perguntas
Nenhuma (a #3 foi respondida pelo dono: segue o aparelho).

## 9. Histórico
| Data | Versão | O que mudou na regra | Quem pediu |
|---|---|---|---|
| 29/Nov/2026 | 3.151.1 (consolidada) | Três temas (RN-12 a RN-17, CA-9 a CA-13): Escuro, Pérola em camadas (novo) e Claro (o de antes); aparelho claro → Pérola; quem escolheu claro fica no Claro | dono, pelo chat principal |
| 28/Nov/2026 | 3.148 | Ficha nasce: o tema claro passa a ser o Pérola (RN-4, RN-5); o escuro só ganha 3 tons mais legíveis (RN-6) | dono, pelo chat principal |
| 28/Nov/2026 | 3.148 | "Pode" do dono e respostas: RN-1 passa a seguir o aparelho (era "sempre escuro"); RN-10 (retrocompatibilidade) e RN-11 ("Tema animado" junto do Tema, PT/EN/ES; a expressão antiga sai do app) novas; CA-4 a CA-8 com teste | dono |

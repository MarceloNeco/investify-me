# Ficha: Tema (Joia e Pérola)

App: MoneyTRIO · Unidade: `tema` · Versão base da extração: 3.148 (28/Nov/2026) · Estado: aprovada pelo dono (28/Nov/2026)
Arquivos: `index.html` (`aplicarTema()`, Configurações → Preferências `cTema`, menu 👤 → "Tema claro" `case 'tema'`), `estilo.css` (`html[data-theme="light"]`, seção "3.148: TEMA CLARO = PÉROLA") · Testes: `teste/teste-3148-tema.js`, `teste/teste-3148-fundo.js`

## 1. Para que serve
A pessoa escolhe ver o app escuro (Joia, o padrão) ou claro (Pérola: creme e champanhe, detalhes dourados). A troca é na hora, vale para o app inteiro e fica salva no aparelho.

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

## 4. Telas e fluxo
👤 → "Tema claro" (liga/desliga) e 👤 → Configurações → Preferências → "Tema". EN: "Light theme". ES: rascunho.

## 5. Dados
`tema` no estado do app (localStorage `investifyme.dados.v1`): 'dark' | 'light'. Nada novo na 3.148.

## 6. Segurança e LGPD
Nenhum dado pessoal; nada sai do aparelho.

## 7. Diretrizes da plataforma que valem aqui
(3) Novidades; (9) retrocompatibilidade (quem escolheu claro vê o Pérola, sem migrar nada); (11) contraste medido; (12) registro. Acessibilidade: contraste AA. Interruptor: nenhum.

## 8. Lacunas e perguntas
Nenhuma (a #3 foi respondida pelo dono: segue o aparelho).

## 9. Histórico
| Data | Versão | O que mudou na regra | Quem pediu |
|---|---|---|---|
| 28/Nov/2026 | 3.148 | Ficha nasce: o tema claro passa a ser o Pérola (RN-4, RN-5); o escuro só ganha 3 tons mais legíveis (RN-6) | dono, pelo chat principal |
| 28/Nov/2026 | 3.148 | "Pode" do dono e respostas: RN-1 passa a seguir o aparelho (era "sempre escuro"); RN-10 (retrocompatibilidade) e RN-11 ("Tema animado" junto do Tema, PT/EN/ES; a expressão antiga sai do app) novas; CA-4 a CA-8 com teste | dono |

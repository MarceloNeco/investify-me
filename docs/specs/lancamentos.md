# Ficha: Lançamentos (lista do BudgetONE)

App: MoneyTRIO · Unidade: `lancamentos` · Versão base da extração: 3.148 (29/Nov/2026) · Estado: **extraída** (as regras "proposta 3.149" esperam o "pode" do dono)
Arquivos: `index.html` (`viewBLanc()`, `barraFiltros()`, `bFiltro`, `bLista()`, `Gasto.filtrar()`, `Gasto.formas()`, `FORMAS`, `FORMAS_PGTO`, `Banco.formaDoTextoAntigo()`, `UX.empilharTabelas`, o formulário `#glForma`), `nuvem.js` (o conversor do lançamento do robô), `estilo.css` (`.tbl-lanc`, `.bf-*`)
Testes: `teste/teste-origem.js`, `teste/teste-quem-nome.js`, `teste/teste-desktop.js`, `teste/teste-importar-compromissos.js`, `teste/teste-painel-mes.js`, `teste/teste-fluxo-categorias.js`, `teste/teste-pessoas-espelho.js`

## 1. Para que serve
A lista de tudo que entrou e saiu, com filtros para achar um lançamento ou somar um pedaço (um mês, uma categoria, quem pagou, como pagou).

## 2. Regras de negócio

### 2.1 Como é hoje (3.148)
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Tabela de 4 colunas: Data · Categoria · Descrição · Valor. Embaixo da descrição: quem → para quem · como pagou. Mais novos primeiro, sempre; tocar no título da coluna não ordena. 60 por página. | 🟢 | `viewBLanc()`, `B_POR_PAGINA` |
| RN-2 | Filtros: linha 1 com os períodos (Mês atual, Mês passado, Ano atual, Últimos 12, Últimos 24, Tudo, "Ano…") e "▾ Mais filtros (n)". Aberto, são cerca de 8 blocos um embaixo do outro: busca, grupo, categoria (só com grupo escolhido), quem pagou, como pagou, marcados (★, 🚩, 🧾 IRPF, A confirmar, A identificar) e datas De/Até. | 🟢 | `barraFiltros()` |
| RN-3 | Só o período e as datas ficam guardados ao recarregar (no aparelho). | 🟢 | `bGuardarFiltro()` (`moneytrio.bfiltro.v1`) |
| RN-4 | A busca procura na descrição, categoria, grupo, apelido e quem (código e nome). Não procura no valor. | 🟢 | `Gasto.filtrar()` |
| RN-5 | No celular, cada linha vira um cartão (data à esquerda, valor à direita). | 🟢 | `UX.empilharTabelas` |
| RN-6 | **"Como pagou"** mostra o texto cru de cada lançamento (`g.forma`), sem lista fixa. Por isso o mesmo meio aparece com nomes diferentes: o robô manda "Credito"/"Debito"; a planilha antiga trouxe "Credito", "Debito", "Dinheiro"…; o formulário grava o nome longo ("Cartão de crédito", "Débito em conta"); o lançamento do robô sem cartão vira "Débito em conta", "Pix", "TED", "TEF" ou "Boleto" pelo meio; e alguns módulos gravam a origem no lugar ("manual (canhoto)", "manual (print)", "RachAI"). | 🟢 | `Gasto.formas()`, `FORMAS`, `FORMAS_PGTO`, `nuvem.js` (conversor), `canhotos.js`, `print-colar.js`, `rachai.js` |
| RN-7 | Cada lançamento também tem um código do meio (`formaId`: pix, credito, debito, boleto, transf, debaut, debconta, especie, vale, outra), mas o filtro não usa. | 🟢 | `FORMAS_PGTO`, `Banco.formaDoTextoAntigo()` |
| RN-8 | No robô, "Debito" quer dizer "saiu da conta corrente" (o contrário de "Credito" = cartão de crédito); o detalhe Pix/TED/boleto vai à parte. | 🟢 | `financas-robo/classificar.py` → `classificar_item()`, `contraparte()` |

### 2.2 Proposta 3.149 (pedido do dono, pelo chat principal, 29/Nov/2026)
| # | Regra proposta | Confiança | Muda o quê |
|---|---|---|---|
| RN-9 | **Computador (a partir de 1024 px): filtros nas colunas da tabela**. Título de cada coluna com o filtro dela: **Data** com "de / até" e as setas ↑↓ para ordenar (mais novo / mais antigo); **Categoria** com dois menus de várias escolhas, grupo e categoria (a categoria mostra as de todos os grupos marcados); **Valor** com ↑↓ para ordenar. Os períodos prontos (Mês atual… Tudo) ficam numa linha só, em cima. | 🟢 pedido direto | `barraFiltros()`, `viewBLanc()` |
| RN-10 | **Uma busca geral** em cima da tabela, que procura em tudo: descrição, categoria, grupo, quem, como pagou e valor ("150" acha R$ 150,00; "150,5" acha R$ 150,50). | 🟢 pedido direto | `Gasto.filtrar()` (hoje não olha valor nem forma) |
| RN-11 | **Quem pagou, Como pagou e Marcados** ficam como filtros gerais, compactos: uma linha cada, em menu de várias escolhas, ao lado da busca. | 🟢 pedido direto | `barraFiltros()` |
| RN-12 | **Celular: como está** (a barra de filtros e os cartões). | 🟢 pedido direto | — |
| RN-13 | **"Como pagou" com um nome só por meio**: o filtro e a linha mostram o nome do código do meio (RN-7), não o texto cru. A lista: Cartão de crédito · Cartão de débito (na maquininha) · Pix · Transferência (TED/DOC) · Boleto · Boleto agendado · Débito automático · Tarifa do banco · Resgate/aplicação · Dinheiro · Vale · Outro. **Não existe "Conta corrente" como meio**: o banco aparece numa coluna "Conta", à parte. Os lançamentos antigos mudam pelo código, sozinhos ("Débito em conta" e o "Debito" do robô sem cartão vão para o meio certo pela descrição, senão Outro; "Espécie" → Dinheiro; "Vale / benefício" → Vale; "Outra" → Outro). Entra na 3.151. | 🟢 (dono, #13, 29/Nov/2026) | `FORMAS_PGTO`, `Gasto.formas()`, a linha e a coluna "Conta" de `viewBLanc()`, a migração em `iniciar` |
| RN-14 | **Migração**: uma vez, ao abrir, todo lançamento sem código do meio ganha o código pelo texto (já existe o caminho `Banco.formaDoTextoAntigo`, que passa a entender "Débito em conta", "Debito" sem cartão → Conta corrente, "TED"/"TEF" → Transferência). O texto original fica guardado (para o espelho e para o robô, que continuam usando "Credito"/"Debito"). A origem ("manual (canhoto)", "manual (print)", "RachAI") deixa de aparecer como meio. | 🟡 | `formaDoTextoAntigo()`, `st.config.formasMigradas` |
| RN-16 | **ⓘ da categoria (Fluxo → Por categoria) com a lista**: além de previsto × gasto, o ⓘ lista os lançamentos do mês que formam o "gasto" (data · descrição · valor · de onde veio: banco/robô, conta fixa, à mão, planilha antiga, print, contrato), cada um com um toque para abrir. | 🟢 pedido direto | `modulos/fluxo-categorias.js` → `info()`; `Previsao.previstoMes()` (passa a devolver os ids) |
| RN-17 | **O mesmo pagamento uma vez só** (feito na 3.149 como correção, `modulos/repetidos.js`; o dono pode ajustar): o app junta sozinho, e o 📥 avisa "Juntei 2 lançamentos iguais" com [Desfazer]: (A) dois do robô da mesma conta, mesmo valor exato, data ±1 dia, um com texto genérico de boleto ("PAG TIT", "PAGAMENTO DE BOLETO") e sem recebedor e o outro com recebedor — o banco trocou a transação pendente pela postada, com outro id; (B) um criado pelo app (conta fixa "Virar lançamento", contrato) × o do banco, mesma categoria, valor ±1%, data ±5 dias. Fica o do banco (com recebedor) e ele herda as correções da pessoa do outro (categoria, quem, para quem, notas, IR, favorito, conta fixa); a conta fixa paga passa a apontar para ele. O id que saiu fica guardado: o robô mandando de novo não traz de volta. Desfeito, o par não é juntado de novo. | 🟢 pedido do dono (caso Condomínio em dobro) | `modulos/repetidos.js` → `rodar()`, `juntar()`, `desfazer()`; `nuvem.js` 1.19.1 (não recria o que saiu) |
| RN-18 | **"Possíveis repetidos (N)"** em Lançamentos: mesmo valor, mesmo sentido, datas a até 3 dias; para cada par, [Juntar] (fica o do banco com recebedor) ou [Não são iguais] (não pergunta de novo). | 🟢 pedido do dono | `modulos/repetidos.js` → `pares()`, ponto `lancamentos.topo` |
| RN-19 | **O banco apagou a transação** (o robô manda `{v:1, tipo:'removido', id, data, motivo}`, o mesmo `id` do lançamento): sem mexida da pessoa, sai; mexido (anotação, correção, favorito), fica e o 📥 pergunta "O banco apagou este lançamento. Tirar?" [Tirar] [Manter]. O id fica guardado. | 🟢 contrato combinado com o robô (ficha do robô à parte) | `nuvem.js` (tipo `removido`), `Repetidos.removido()` |
| RN-15 | O robô não muda: continua mandando "Credito"/"Debito"; o app traduz. | 🟢 | — |
| RN-20 | **Os filtros de coluna no computador** (dono, 29/Nov/2026): (a) cada filtro tem o tamanho do conteúdo, sem rolagem no corpo; só a lista rola (vertical, uma vez, no tema); (b) o calendário do campo de data abre numa camada própria, por cima, inteiro na tela, com o fundo do tema; (c) Grupo e Categoria são UM filtro, "Categoria ▾", em árvore (grupo ☐/☑/− com setinha; categorias dentro; busca em grupo e categoria; o botão resume "Categoria (Saúde, Renda: 3)" ou "(2 grupos · 5 categorias)"); (d) Quem pagou, Como pagou e Marcados: lista vertical com caixinhas; "Marcar todos" e "Limpar" SEMPRE no topo (com busca, só os que aparecem); busca só com mais de 8 itens; (e) um filtro aberto por vez; fecha ao clicar fora e no Esc; setas e Espaço no teclado; (f) a ordem é UM botão por coluna ("Data ↓", "Valor ↕"): cada clique inverte; padrão Data mais novo em cima; aria-sort; (g) sem rótulo repetido no cabeçalho (o nome da coluna fica no aria-label); (h) celular até 700 px: o filtro vira folha de baixo para cima. | 🟢 (dono, 29/Nov/2026) | `index.html` (`bCabecalhoColunas`, `bOrdemBt`, `bCatArvore`, `bListaVertical`, `Cal.posicionar`), `estilo.css` (`.bf-*`, `.cdt-camada`) |
| RN-21 | **A data SEMPRE com o mês em 3 letras** (dono, 29/Nov/2026), no app inteiro (textos, tabelas, 📥, avisos e os CAMPOS): PT "01/Nov/2026"; ES "01/Nov/2026" com Ene Feb Mar Abr May Jun Jul Ago Sep Oct Nov Dic; EN (EUA) "Nov 01, 2026". O campo aceita 01/11/2026, 1/11, 01112026, "hoje" e o mês escrito; ao sair, mostra "01/Nov/2026". Uma função só: `I18n.data`. **O mês por extenso não é data** (3.151.1): rótulos de mês como a etiqueta do calendário recolhido ("📅 Novembro de 2026") continuam por extenso quando cabem; se não cabem (fonte mais larga, mês comprido), mostram o mês em 3 letras ("Nov/2026", `I18n.mesAno`), nunca cortados com "…"; o nome inteiro fica no aria-label (`modulos/calendario-menu.js` 1.2.2, `teste/teste-desktop.js`). | 🟢 (dono, 29/Nov/2026) | `index.html` (`I18n.data`, `DataEsperta.mostrar/ler`), módulos com data |
| RN-22 | **O VALOR pelo sentido do dinheiro** (dono, 29/Nov/2026), numa função só (`ValorExibido.de(g)`): gasto −R$ vermelho; receita +R$ verde; aplicação −R$ neutra; resgate +R$ neutro; entre contas ± pelo lado, neutro, selo "entre contas"; estorno +R$ verde, selo "estorno". O número guardado não muda (resgate e estorno são negativos de propósito: abatem "Foi investir" e "Para onde foi"); os casos que o dono mostrou eram de exibição, não de sinal invertido nos dados (nenhuma migração de sinal). A cor neutra é o texto do tema (contraste ≥ 4,5). | 🟢 (dono, 29/Nov/2026) | `modulos/valor-exibido.js` (`de`, `celula`); Lançamentos, o dia do calendário, a busca, o 📥 |
| RN-23 | **Entre contas da família não é gasto nem receita** (dono, 29/Nov/2026): Pix/TED/DOC/transferência para ou de alguém da casa (nome completo, "Como aparece no extrato/Pix" ou o nome do banco da pessoa), entre contas da mesma pessoa e o pagamento da fatura do cartão pela conta. Fluxo 'transferencia', `g.lado` 'sai'/'entra': fora de Entrou/Saiu, Custo de viver, orçamento, categorias, médias e Projeção; continua mexendo o saldo da conta. Corrige-se no lançamento ("Não é entre contas" / "É entre contas"). Migração única com `fluxoAntes31511` e `desfazer()`. | 🟢 (dono, 29/Nov/2026) | `modulos/valor-exibido.js` (`entreContas`, `migrar`, `ajustar`), `Gasto.arruma`, `Gasto.caixa/porMes`, `saldo-banco.js` (`saldoApp`) |

## 3. Critérios de aceite (proposta; teste a escrever, nomes e valores inventados)
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | 1366 e 1920 px | abro Lançamentos | os filtros ficam no título das colunas; a área acima da tabela tem no máximo 2 linhas (períodos + busca e filtros gerais) | `teste/teste-3149-lancamentos.js` (a escrever), com fotos |
| CA-2 | 30 lançamentos de 3 meses | toco ↑ e ↓ em Data / em Valor | mais antigo primeiro / mais novo primeiro; maior / menor | idem |
| CA-3 | Grupos Habitação e Veículo marcados | abro o menu de categoria | as categorias dos dois grupos, para marcar várias | idem |
| CA-4 | Busco "150" / "Loja Ficticia" / "Pix" | — | os de R$ 150,00 / os da loja / os pagos por Pix | idem |
| CA-5 | Lançamentos com "Debito" (robô, sem cartão), "Débito em conta" (planilha) e "Débito em conta" (formulário) | abro "Como pagou" | um item só, "Conta corrente", que filtra os três | idem |
| CA-6 | 390 px | abro Lançamentos | igual à 3.148 | idem + os testes de hoje |
| CA-8 (`teste/teste-3149-repetidos.js`, `teste-3149-repetidos-nuvem.js`) | Condomínio de R$ 500 com "Virar lançamento" no dia 5 e o débito do banco de R$ 500 no dia 6 | abro Fluxo → Por categoria | gasto R$ 500 (não R$ 1.000); o ⓘ lista um lançamento, "do banco", ligado à conta fixa | idem |
| CA-9 | Categoria com 3 lançamentos no mês | toco no ⓘ | a lista com data, descrição, valor e de onde veio; tocar abre o lançamento | idem |
| CA-7 | PT / EN / ES | abro | tudo traduzido ("Checking account", "Cuenta corriente") | idem |

## 4. Telas e fluxo
BudgetONE → Lançamentos. EN "Entries"; ES rascunho, revisar.

## 5. Dados
`g.formaId` passa a ser preenchido em todos (migração); `g.forma` (texto original) continua. O filtro guarda também ordem e colunas no aparelho (`moneytrio.bfiltro.v1`). Nada novo no banco.

## 6. Segurança e LGPD
Nada sai do aparelho; a busca roda sobre o que já está nele.

## 7. Diretrizes da plataforma que valem aqui
Tabelas no computador (filtro e ordenação pela coluna), busca, PT/EN/ES, acessibilidade (setas com rótulo "ordenar por data, mais novo primeiro"; menu de várias escolhas acessível pelo teclado), (9) retrocompatibilidade (migração de uma vez; os textos antigos ficam), (11) teste por critério.

## 8. Lacunas e perguntas
Ver `PERGUNTAS.md` #13 e #14.

## 9. Histórico
| Data | Versão | O que mudou na regra | Quem pediu |
|---|---|---|---|
| 29/Nov/2026 | 3.151.1 | RN-21, complemento: o mês por extenso de rótulos (etiqueta do calendário do menu) cai para "Nov/2026" quando não cabe; achado pela trava de testes no CI (sem a fonte Inter o texto cortava) — `teste/teste-desktop.js` | trava de testes, chat principal |
| 29/Nov/2026 | 3.151.1 | RN-22 e RN-23: o valor pelo sentido e o entre contas — teste `teste/teste-31511-valor.js` (as duas personas, 3 temas) | dono, pelo chat principal |
| 29/Nov/2026 | 3.151.1 | RN-21: datas com o mês em letras em todo lugar, inclusive nos campos — teste `teste/teste-31511-datas.js` (as duas personas, PT/EN/ES) | dono, pelo chat principal |
| 29/Nov/2026 | 3.151.1 | RN-20: os filtros de coluna (árvore de Categoria, listas verticais, calendário em camada própria, um aberto por vez, ordem num botão) — teste `teste/teste-31511-filtros.js` (3 temas, 1366 e 390) | dono, pelo chat principal |
| 29/Nov/2026 | 3.151 | Ajuste: "Outro" também pergunta o banco (o "Debito" do robô sem pista guarda a Conta); o formulário usa o meio deduzido (`Banco.meioDe`) para o que chega do robô depois de abrir; a linha só mostra o meio quando ele é conhecido | suíte da 3.151 |
| 29/Nov/2026 | 3.151 | RN-13 e RN-14 feitas: `FORMAS_PGTO` com a lista nova (PT/EN/ES), `Banco.meioDe(g)` (o "Debito" do robô pela descrição; "Débito em conta" e as origens antigas também), migração uma vez (`config.meios3151`), filtro e linha pelo código com a conta à parte. Teste `teste-3151-como-pagou.js`. | dono, pelo chat principal |
| 29/Nov/2026 | 3.151 | Resposta do dono à #13: a lista nova de "Como pagou" (sem "Conta corrente"; banco na coluna "Conta"; antigos migram pelo código) | dono, pelo chat principal |
| 29/Nov/2026 | 3.149 | Resposta do dono: os períodos prontos numa linha em cima da tabela; o resto dos filtros no cabeçalho das colunas (RN-9 vira 🟢). A lista de "Como pagou" (RN-13) volta para o dono: "Conta corrente" não é meio (Pix e débito automático também saem da conta corrente) — nova proposta virá pelo chat principal | dono, pelo chat principal |
| 29/Nov/2026 | 3.149 | RN-17 ampliada (robô × robô: genérico de boleto × com recebedor) e feita como correção; RN-18 (possíveis repetidos) e RN-19 (o banco apagou) — caso Condomínio em dobro | dono, pelo chat principal |
| 29/Nov/2026 | 3.148 | RN-16 (ⓘ da categoria com a lista) e RN-17 (o mesmo pagamento uma vez só), CA-8/CA-9 — do caso Condomínio e IPTU em dobro | dono, pelo chat principal |
| 29/Nov/2026 | 3.148 | Ficha nasce: regras de hoje (RN-1 a RN-8) e proposta da 3.149 (RN-9 a RN-15) | dono, pelo chat principal |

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
| RN-13 | **"Como pagou" com um nome só por meio**: o filtro e a linha mostram o nome do código do meio (RN-7), não o texto cru. A lista: Cartão de crédito · Cartão de débito · **Conta corrente** (o que hoje é "Débito em conta" e o "Debito" do robô sem cartão) · Pix · Transferência (TED/TEF/DOC) · Boleto · Boleto agendado no banco · Débito automático · Dinheiro · Vale / benefício · Outra. | 🟢 pedido direto ("Conta corrente"); 🟡 o resto da lista é proposta | `FORMAS_PGTO` (nome de `debconta` e de `especie`), `Gasto.formas()`, a linha de `viewBLanc()` |
| RN-14 | **Migração**: uma vez, ao abrir, todo lançamento sem código do meio ganha o código pelo texto (já existe o caminho `Banco.formaDoTextoAntigo`, que passa a entender "Débito em conta", "Debito" sem cartão → Conta corrente, "TED"/"TEF" → Transferência). O texto original fica guardado (para o espelho e para o robô, que continuam usando "Credito"/"Debito"). A origem ("manual (canhoto)", "manual (print)", "RachAI") deixa de aparecer como meio. | 🟡 | `formaDoTextoAntigo()`, `st.config.formasMigradas` |
| RN-16 | **ⓘ da categoria (Fluxo → Por categoria) com a lista**: além de previsto × gasto, o ⓘ lista os lançamentos do mês que formam o "gasto" (data · descrição · valor · de onde veio: banco/robô, conta fixa, à mão, planilha antiga, print, contrato), cada um com um toque para abrir. | 🟢 pedido direto | `modulos/fluxo-categorias.js` → `info()`; `Previsao.previstoMes()` (passa a devolver os ids) |
| RN-17 | **O mesmo pagamento uma vez só**: um lançamento criado pelo app a partir de uma conta fixa ("Virar lançamento") ou de um contrato ("lançar o pago"), e o débito que o banco manda depois, na mesma categoria, com o mesmo valor (±1%) e data perto (±5 dias), são o mesmo pagamento: fica o do banco, ligado à conta fixa, e o criado pelo app sai (o 📥 avisa "juntei 2 lançamentos iguais", com desfazer). Hoje a checagem de repetido compara também a descrição e quem pagou, que são diferentes nos dois, e os dois contam no gasto. | 🟡 a tolerância é proposta | `Pagamento.lancar()` (`pg-lancar`), `compromisso-de.js` (`cdlGasto`), `Gasto.jaExiste()`/`chave()`, a chegada do robô em `nuvem.js` |
| RN-15 | O robô não muda: continua mandando "Credito"/"Debito"; o app traduz. | 🟢 | — |

## 3. Critérios de aceite (proposta; teste a escrever, nomes e valores inventados)
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | 1366 e 1920 px | abro Lançamentos | os filtros ficam no título das colunas; a área acima da tabela tem no máximo 2 linhas (períodos + busca e filtros gerais) | `teste/teste-3149-lancamentos.js` (a escrever), com fotos |
| CA-2 | 30 lançamentos de 3 meses | toco ↑ e ↓ em Data / em Valor | mais antigo primeiro / mais novo primeiro; maior / menor | idem |
| CA-3 | Grupos Habitação e Veículo marcados | abro o menu de categoria | as categorias dos dois grupos, para marcar várias | idem |
| CA-4 | Busco "150" / "Loja Ficticia" / "Pix" | — | os de R$ 150,00 / os da loja / os pagos por Pix | idem |
| CA-5 | Lançamentos com "Debito" (robô, sem cartão), "Débito em conta" (planilha) e "Débito em conta" (formulário) | abro "Como pagou" | um item só, "Conta corrente", que filtra os três | idem |
| CA-6 | 390 px | abro Lançamentos | igual à 3.148 | idem + os testes de hoje |
| CA-8 | Condomínio de R$ 500 com "Virar lançamento" no dia 5 e o débito do banco de R$ 500 no dia 6 | abro Fluxo → Por categoria | gasto R$ 500 (não R$ 1.000); o ⓘ lista um lançamento, "do banco", ligado à conta fixa | idem |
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
| 29/Nov/2026 | 3.148 | RN-16 (ⓘ da categoria com a lista) e RN-17 (o mesmo pagamento uma vez só), CA-8/CA-9 — do caso Condomínio e IPTU em dobro | dono, pelo chat principal |
| 29/Nov/2026 | 3.148 | Ficha nasce: regras de hoje (RN-1 a RN-8) e proposta da 3.149 (RN-9 a RN-15) | dono, pelo chat principal |

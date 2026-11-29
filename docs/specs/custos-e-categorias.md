# Ficha: Custos e categorias (BudgetONE)

App: MoneyTRIO · Unidade: `custos-e-categorias` · Versão base da extração: 3.148 (29/Nov/2026) · Estado: **extraída** (proposta para a 3.150, esperando o "pode" do dono)
Arquivos: `index.html` (`ABAS.budget`, `TEXTOS nav.*`, `montarNav()`, `viewBCustos()`, `custosSecao`, `custosAba`, `blocoRecorrentes()`, `blocoPontuais()`, `blocoCalendario()`, `Pagamento.conciliarAutomatico()`, `Recorrente.ocorrencia()`, `abrirOcorrencia()`, ação `inb-pago`), `modulos/consorcio.js`, `modulos/dividas.js`, `modulos/categorias.js`, `modulos/planejados.js`, `modulos/contas-mes.js`, `modulos/contas-auto.js`, `modulos/conciliacao.js`, `modulos/debito-nao-caiu.js`, `modulos/apelido.js`, `modulos/espelho.js`, `nuvem.js` (`espelho.enfileirar`); no robô: `classificar.py` (regras de consórcio), `planilha.py` (`renomear_categorias`), `espelho.py` (`aprender`)
Testes: `teste/teste-consorcio.js`, `teste/teste-dividas.js`, `teste/teste-tag-pedagio.js`, `teste/teste-origem.js`, `teste/teste-contas-auto.js`, `teste/teste-3144-contas.js`, `teste/teste-conta-atraso.js`, `teste/teste-inbox.js`, `teste/teste-custos.js`, `teste/teste-planejados.js`, `teste/teste-contas-mes.js`, `teste/teste-debito-nao-caiu.js`, `teste/assistone-indice.js`

## 1. Para que serve
Mostrar para onde vai o dinheiro que sai todo mês (contas fixas, gastos que se repetem, planejados, pontuais, consórcios), com nomes de categoria que a pessoa entende e outras formas de juntar os custos.

## 2. Regras de negócio

### 2.1 Como é hoje (3.148)
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Menu do BudgetONE (lista simples, sem grupos): Painel · Lançamentos · **Contas fixas** ("e gastos recorrentes" embaixo) · Renda · Fluxo · Projeção · Preços · Viagens · Carro · Material escolar · RachAI · Configurações. | 🟢 | `ABAS.budget`, `montarNav()` |
| RN-2 | A página Contas fixas tem duas partes (Contas · Planejados) e, em Contas, as abas: Todas as contas fixas · Pontuais · Calendário. "Por categoria" só existe em Fluxo. | 🟢 | `viewBCustos()`, `custosSecao`, `custosAba`; `modulos/fluxo-categorias.js` |
| RN-3 | **Consórcios em dois lugares**: (a) `consorcio.js`, as cotas lidas dos extratos do robô (grupo, cota, bem, tipo auto/imóvel, crédito, prazo, pagas, a pagar, % pago, parcelas), sem administradora e **sem "contemplada"**; a tela "Todos os consórcios" só abre a partir de um lançamento ou das parcelas de uma conta fixa; (b) `dividas.js`, as dívidas e consórcios (CSV, fatura Porto ou à mão), **com "contemplada"**, no cartão "💳 Dívidas e consórcios" do Painel e do InvestifyONE. | 🟢 | `Consorcio.todos()` (`cs-todos`), `telas: {}`; `ST.dividas` |
| RN-4 | A busca do AssistONE acha uma tela quando ela está no menu, tem ajuda própria (`AJUDA_TELAS` ou `info.ajuda` do módulo) ou é um cartão de Configurações. Consórcios não é nenhum dos três. | 🟢 | `modulos/assistone-indice.js` → `telas()` |
| RN-5 | **Renomear categoria** (Configurações → 🏷️): só dentro do mesmo grupo; muda lançamentos, contas fixas, regras aprendidas, sugestões do robô, orçamento, resumo e guarda o nome antigo como apelido (o que chega com o nome antigo entra com o novo). **O robô não é avisado**: continua classificando com o nome antigo (o app corrige na chegada) e a planilha do robô só renomeia uma lista fixa no código. | 🟢 | `Categorias.renomear()`, `ST.config.subAlias`; robô `planilha.renomear_categorias()` (lista `RENOMEAR` fixa) |
| RN-6 | Categorias de consórcio hoje: carro → Veículo › "Prestação Auto"; cartas de imóvel → Habitação › "Amortização Apartamento" (a mesma do financiamento). | 🟢 | robô `classificar.py` (regras de consórcio, `CONSORCIOS_PORTO`, `dividir_fatura_porto`), `leitores/regras.py` |
| RN-7 | Nada junta categorias de grupos diferentes (só grupo → categoria). | 🟢 | `GRUPOS`, `orcamento.js`, `fluxo-categorias.js` |
| RN-8 | **Conta fixa × pagamento**: o app liga o lançamento à conta pela mesma categoria (ou uma palavra do nome) + data ±6 dias + valor ±12% (±30% se o valor varia), e pega o primeiro que achar, não o mais perto. Não olha quem recebeu nem o meio. A conta sem pagamento ligado depois do vencimento fica "Atrasada". "Já paguei" marca paga sem dizer qual lançamento pagou; ligar à mão não ensina nada para a próxima vez. | 🟢 | `Pagamento.conciliarAutomatico()`, `conciliacao.js`, `ContasMes.item()`, `inb-pago`, `Apelido.ligarConta` |

### 2.2 Proposta 3.150 (pedidos do dono, pelo chat principal, 29/Nov/2026)
| # | Regra proposta | Confiança | Muda o quê |
|---|---|---|---|
| RN-9 | **Menu**: "Contas fixas" vira **Custos** (sem a linha "e gastos recorrentes"). Fica Painel · Lançamentos · Custos · Renda · … | 🟢 pedido direto | `TEXTOS nav.custos` (PT/EN/ES) |
| RN-10 | **Página Custos com 4 abas**: **Contas fixas** (valor igual ou quase igual todo mês: aluguel, escola, internet, consórcio, IPTU parcelado; e as que variam um pouco: luz, água, condomínio; o Calendário fica aqui dentro) · **Gastos do dia a dia** (nome a confirmar: o que se repete mas varia bastante, sem cadastro — mercado, combustível, farmácia; mostra a média dos últimos meses e o do mês atual; "mercado é praticamente uma conta fixa, mas varia bastante") · **Planejados** (viagens e eventos, parcelados no cartão, manutenção do carro) · **Pontuais** (o que não se repete). E mais: Consórcios e Por categoria (com os agrupamentos, RN-16). A aba escolhida fica guardada. | 🟢 estrutura do dono (29/Nov/2026); 🟡 o nome "Gastos do dia a dia" | `viewBCustos()` (junta `custosSecao` e `custosAba` numa fila só de abas; os "Frequentes" de Pontuais vão para Gastos do dia a dia) |
| RN-10b | **Gastos do dia a dia (como projetar)**: cada gasto continua no grupo dele (farmácia = Saúde, posto = Veículo, mercado = Habitação); a aba junta as categorias que acontecem todo mês e variam. O previsto do mês é a média dos últimos meses ajustada pela sazonalidade: o mesmo mês do ano anterior pesa (ex.: dezembro com mais mercado). Mostra a média, o previsto deste mês e o gasto até hoje. | 🟢 pedido direto (29/Nov/2026) | `modulos/previsao.js` (`previstoMes`), aba nova |
| RN-10a | **Nenhuma aba em branco**: aba sem nada explica o que entra ali, mostra um exemplo e o botão de cadastrar; e cada aba mostra o que o app já sabe (ex.: em Planejados, os parcelados no cartão que já existem; em Gastos do dia a dia, as categorias que já se repetem). Hoje "Gastos planejados" aparece quase vazia, só com o cartão do carro. | 🟢 pedido direto | cada aba de `viewBCustos()`; `planejados.js` (`PARTES`) |
| RN-11 | **Achar os consórcios**: (a) a aba Consórcios em Custos, com "Consórcios (N)" e cada cota; (b) no InvestifyONE, o cartão "Dívidas e consórcios" abre a mesma lista; (c) Consórcios vira uma tela do módulo com ajuda própria, para a busca do AssistONE achar "consórcio" (o índice é da ASSISTONE; o app só expõe `telas` + `info.ajuda`, que o índice já lê). Nenhum item novo no menu. | 🟢 pedido direto | `consorcio.js` (`telas`), `dividas.js` (cartão) |
| RN-12 | **Uma lista só de cotas**: a cota lida do extrato (`consorcio.js`) e a cadastrada em Dívidas (`dividas.js`) são a mesma quando têm o mesmo grupo e cota; aparecem uma vez, juntando os dados dos dois. | 🟡 | `consorcio.js`, `dividas.js` |
| RN-13 | **Contemplada**: cada cota mostra "não contemplada" ou "contemplada em DD/Mmm/AAAA", e a pessoa troca (sim/não e a data). Se o extrato trouxer a informação, o robô lê e o app usa; o que a pessoa marcou vale acima. | 🟢 pedido direto; 🟡 o robô ler depende do extrato (ficha do robô) | cota (`contemplada`, `contempladaEm`, `contempladaFonte: pessoa|robo`) |
| RN-14 | **Renomear categoria em lote, e o robô fica sabendo**: (a) renomear continua mudando tudo no app (RN-5); (b) o app manda ao robô um pacote "categorias" (pelo mesmo canal do espelho que já leva "terceiros" e "pistas", fechado como os outros) com a lista {grupo, de, para}; (c) o robô aplica na memória de regras e na planilha (o `renomear_categorias` passa a usar também essa lista) e, dali para a frente, manda o nome novo. Sem integração nova: é um tipo novo de pacote num canal que já existe. | 🟡 o lado do robô pede ficha própria no `financas-robo` | `categorias.js` → `renomear()` chama `espelho.enfileirar`; robô `espelho.py` → `aprender()` |
| RN-15 | **Separar consórcio de financiamento**: (a) "Prestação Auto" → **Consórcio automotivo** (Veículo), renomear simples; (b) só as parcelas que são de consórcio (ligadas a uma cota pela RN-12, ou com "consórcio"/grupo-cota na descrição) saem de "Amortização Apartamento" para **Consórcio imobiliário** (Habitação); o que é financiamento de verdade fica onde está. A pessoa vê a lista antes de confirmar. O robô passa a classificar as cartas de imóvel como Consórcio imobiliário (regra no `classificar.py`, ficha do robô). | 🟢 pedido direto | `categorias.js` (mover só os marcados), robô `classificar.py` |
| RN-16 | **Agrupamentos**: além de grupo → categoria, a pessoa cria agrupamentos com categorias de grupos diferentes (ex.: "Cartas de consórcio" = Consórcio automotivo + Consórcio imobiliário). É uma visão a mais em Custos → Por categoria, com o total por mês; não muda o grupo de nada. Já vem pronto o exemplo "Cartas de consórcio" (vazio se a pessoa não tiver essas categorias). Renomear uma categoria atualiza os agrupamentos. | 🟢 pedido direto | novo `modulos/agrupamentos.js` (`ST.agrupamentos`) |
| RN-17 | **Conta fixa que varia (luz, água, gás)**: casa com o pagamento pela categoria **ou** por quem recebeu (o CNPJ/nome que o banco mostra), numa faixa de valor larga (−30% a +60% da média dos últimos meses) e numa janela de −10 a +15 dias do vencimento, **com qualquer meio** (débito, Pix, boleto, cartão). Quando há mais de um, pega o mais perto em data e valor. | 🟡 as faixas são proposta | `Pagamento.conciliarAutomatico()` (para `varia`) |
| RN-18 | **"Já paguei" com o lançamento**: abre a lista dos lançamentos que podem ser o pagamento (mesma janela, qualquer meio, os mais parecidos em cima) e a pessoa toca no certo; ou "paguei de outro jeito" (marca paga sem lançamento, como hoje). | 🟢 pedido direto | `inb-pago`, `abrirOcorrencia()` |
| RN-20 | **Renomear uma conta fixa leva junto os lançamentos (opcional)**: ao trocar o nome, o app oferece "aplicar também aos N lançamentos já ligados a ela", com a prévia de quantos; sem marcar, só a conta muda. | 🟢 pedido direto | edição de conta fixa (`salvarRecorrente`) |
| RN-21 | **Conta fixa parcelada** (ex.: IPTU em 10 boletos): campo "N parcelas · de MÊS a MÊS". O app mostra o que achou no banco ("pagas 9 de 10, a última em DD/Mmm") e sugere o "Vale até". | 🟢 pedido direto | cadastro de conta fixa (`parcelas`, `de`, `ate`) |
| RN-22 | **"Vale até" explicado na tela**: "Depois desta data a conta não é mais esperada." Se o banco trouxer outra cobrança igual depois, ela entra como lançamento normal e o 📥 pergunta "Renovar a conta fixa?". | 🟢 pedido direto | cadastro de conta fixa; ponto `inbox.grupos` |
| RN-23 | **"Boleto agendado no banco"** entra em "Como pagou" (diferente de débito automático: o banco paga porque a pessoa agendou aquele boleto). Vale para a lista única da ficha de lançamentos (`lancamentos.md` RN-13). | 🟢 pedido direto | `FORMAS_PGTO` (novo código `agendado`) |
| RN-19 | **Aprende com a ligação à mão**: ao ligar um lançamento a uma conta fixa (pela RN-18 ou pelo lançamento), o app guarda quem recebeu (a origem do lançamento) na conta fixa; da próxima vez, pagamento para a mesma origem liga sozinho. | 🟢 pedido direto | conta fixa (`origens[]`), `Origem.origemDe`, `conciliarAutomatico()` |

## 3. Critérios de aceite (proposta; teste a escrever, nomes e valores inventados)
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1b | Família sem viagem e sem conta cadastrada, com 2 compras parceladas no cartão e mercado todo mês | abro cada aba de Custos | nenhuma em branco: Planejados mostra os 2 parcelados; Gastos do dia a dia mostra Mercado com a média e o do mês; as vazias explicam e têm o botão de cadastrar | idem |
| CA-1 | BudgetONE em PT/EN/ES | abro o menu | "Custos" no lugar de "Contas fixas", sem item novo | `teste/teste-3150-custos.js` (a escrever) |
| CA-2 | 3 cotas (2 de imóvel, 1 de carro), uma também em Dívidas | Custos → Consórcios / InvestifyONE → Dívidas e consórcios / busca "consórcio" no AssistONE | "Consórcios (3)" com as 3, sem repetir / a mesma lista / a tela aparece na busca | idem |
| CA-3 | Cota não contemplada | marco "contemplada em 10/Mar/2027" | aparece "contemplada em 10/Mar/2027"; o robô mandando "não contemplada" depois não desfaz | idem |
| CA-4 | "Prestação Auto" com 12 lançamentos, 1 conta fixa e 1 regra aprendida | renomeio para "Consórcio automotivo" | todos mudam; o pacote "categorias" vai para o robô com {Veículo, Prestação Auto → Consórcio automotivo} | idem + vetor do contrato em `teste/espelho/` |
| CA-5 | "Amortização Apartamento" com 6 cotas de consórcio e 1 financiamento | separo | as parcelas das 6 cotas vão para "Consórcio imobiliário"; o financiamento fica | idem |
| CA-6 | Agrupamento "Cartas de consórcio" | abro Custos → Por categoria | o total por mês das duas categorias juntas; os grupos continuam iguais | idem |
| CA-7 | Conta fixa de luz (média R$ 300, dia 10, varia) e um Pix de R$ 350 para "Distribuidora Ficticia" no dia 20 | o app concilia | liga sozinho (mesma categoria, dentro da faixa, outro meio) e a conta sai de "Atrasada" | idem |
| CA-9 | Conta fixa "IPTU" com 9 lançamentos ligados | renomeio e marco "aplicar aos 9 lançamentos" | a conta e os 9 lançamentos com o nome novo; sem marcar, só a conta | idem |
| CA-10 | IPTU em 10 parcelas de fev a nov, 9 pagas no banco | abro a conta | "pagas 9 de 10, a última em DD/Mmm" e "Vale até 30/Nov" sugerido; em dezembro, uma cobrança igual vira lançamento e o 📥 pergunta "Renovar a conta fixa?" | idem |
| CA-8 | A mesma conta, com o pagamento fora da faixa | toco "Já paguei" e escolho o lançamento | fica paga e ligada; no mês seguinte, o Pix para a mesma origem liga sozinho | idem |

## 4. Telas e fluxo
Menu → Custos → abas. InvestifyONE → Painel → cartão "Dívidas e consórcios". Configurações → 🏷️ Renomear categoria (e "Separar consórcio"). EN "Costs"; ES "Gastos" (rascunho, revisar).

## 5. Dados
Cota: `contemplada`, `contempladaEm`, `contempladaFonte`. Conta fixa: `origens[]`. Novo: `ST.agrupamentos` [{id, nome, cats: [{grupo, sub}]}]. Pacote ao robô: `{acao: 'categorias', lista: [{grupo, de, para}]}` pelo espelho. Nenhuma tabela nova.

## 6. Segurança e LGPD
O pacote ao robô vai fechado como os do espelho de hoje; só nomes de categoria. Consórcios e dívidas continuam reservados.

## 7. Diretrizes da plataforma que valem aqui
Menu enxuto (nada novo no menu), busca (a tela de Consórcios entra no índice do AssistONE pelo que o app já expõe), PT/EN/ES, (9) retrocompatibilidade (renomear guarda o nome antigo como apelido; a separação mostra a lista antes), (11) teste por critério. Integração: nenhuma nova (o espelho já existe); o robô muda com ficha própria. A diretriz pede o menu ☰ em grupos, que este app ainda não tem: fica anotado, fora desta ficha.

## 8. Lacunas e perguntas
Ver `PERGUNTAS.md` #15 a #18.

## 9. Histórico
| Data | Versão | O que mudou na regra | Quem pediu |
|---|---|---|---|
| 29/Nov/2026 | 3.149 | Respostas do dono: "Gastos do dia a dia" aprovado; cada gasto continua no grupo dele (farmácia = Saúde, posto = Veículo, mercado = Habitação) e a aba junta por "acontece todo mês e varia"; a projeção usa a média respeitando a SAZONALIDADE (o mesmo mês do ano anterior pesa) — RN-10b. "Consórcio imobiliário" aprovado, trocando em tudo, inclusive nas contas fixas (RN-15 vira 🟢) | dono, pelo chat principal |
| 29/Nov/2026 | 3.148 | RN-10 refeita com a estrutura do dono (Contas fixas · Gastos do dia a dia · Planejados · Pontuais) e RN-10a (nenhuma aba em branco), CA-1b | dono, pelo chat principal |
| 29/Nov/2026 | 3.148 | RN-20 a RN-23 (renomear conta fixa com os lançamentos, parcelada, "Vale até", boleto agendado) — do caso do "IPTU" | dono, pelo chat principal |
| 29/Nov/2026 | 3.148 | Ficha nasce: regras de hoje (RN-1 a RN-8) e proposta da 3.150 (RN-9 a RN-19) | dono, pelo chat principal |

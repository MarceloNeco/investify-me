# Ficha: Salário com histórico — vínculos, "novo valor a partir de…" e importação (FGTS, holerites, créditos no banco, declaração)

App: MoneyTRIO · Unidade: `salario` · Versão: 3.153 · Estado: **feita (3.153)**; seção 8 (filtros da Renda, 3.156) em proposta; desenho aprovado ("pode o salário", dono, 30/Nov/2026, protótipo hoje × proposta); P-1 a P-5 respondidas (dono, 30/Nov/2026): pronta para construir**; a regra da PJ, RN-11 a RN-16, é 🟢 do dono em 30/Nov/2026
Arquivos (a mexer): `index.html` (`Salarios`, `Salario`, `abrirRenda()`/o cadastro de salário, `lerHolerite()`, `Recorrente.valorEm/historicoValor`, `viewBRenda()`), `modulos/fgts.js` (`lerExtrato`: empregador, admissão, afastamento), `modulos/declaracao-escolhas.js` (fontes pagadoras → Rendas), `modulos/pj.js` (`PJ.categoria`, `resumo`, `fatorR`; só para ler, sem duplicar), um módulo novo `modulos/vinculos.js`
Origem: pedido do dono pelo chat principal (29/Nov/2026): o salário com histórico de vínculos, "novo valor a partir de…" e a importação pelo extrato do FGTS, pelos holerites, pelos créditos no banco e pela declaração
Testes: `teste/teste-salario-vinculos.js` (dados fictícios; personas Família Exemplo e Família Smith)

## 0. O que já existe hoje (para não refazer)
- **Cadastro de salário** (`Salarios`): um recorrente com `sal` (CLT, pró-labore etc.; bruto, INSS, IRRF, líquido, dependentes, descontos, holerite), `desde`/`até`, "substituir" (encerra o anterior na véspera) ou "complementar".
- **Valor que muda com o tempo** num mesmo recorrente: `Recorrente.valorEm(r, data)` e `r.valores = [{de, valor}]` (`historicoValor`), hoje usado nas contas fixas.
- **Holerite**: `lerHolerite()` lê o PDF com texto e preenche o líquido/bruto do cadastro (passo a passo).
- **FGTS**: `Fgts.lerExtrato()` já lê **empregador, CNPJ, admissão, afastamento**, saldo e os depósitos (115-DEPOSITO) de cada conta.
- **Declaração**: as fontes pagadoras (nome e rendimentos do ano) aparecem na conferência e podem ir para Rendas (vêm desmarcadas, declaracao RN-21).
- **Créditos no banco**: o robô traz os créditos de salário; a categoria "Salário" é reconhecida pela descrição.
- **FiscalONE**: `Salarios.ano()` soma o ano (13º e férias de CLT).
- **PJ** (`modulos/pj.js`, `pj-gestao.js`): a empresa e as contas dela (`ST.empresas`, `contasRobo`); `PJ.categoria(g)` já separa
  "Pró-labore PJ" e "Distribuição de lucros" (e "PJ → PF em US$"); `PJ.resumo(e, mes)` dá faturamento (as entradas em US$,
  convertidas), conversão, impostos, pró-labore e lucros; `PJ.fatorR` usa a folha (pró-labore líquido + DARF do pró-labore) ÷ o
  faturamento dos 12 meses.

## 1. Para que serve
Ter, para cada pessoa da casa, a história do trabalho dela: em que empresa, de quando a quando, quanto ganhava em cada época, e o salário de hoje, sem a pessoa digitar tudo à mão. O app junta o que já tem (FGTS, holerites, créditos no banco, declaração), mostra o que achou e a pessoa confirma.

## 2. Regras
| # | Regra | Confiança | Onde |
|---|---|---|---|
| RN-1 | **Vínculo** = uma pessoa da casa + um empregador (nome e CNPJ quando houver) + admissão + saída (vazia se continua) + tipo (CLT, pró-labore, estágio, autônomo, servidor…). O salário mensal é um recorrente ligado ao vínculo (`vinculoId`). Um vínculo pode ter vários salários no tempo. | 🟡 proposta | `modulos/vinculos.js` |
| RN-2 | **"Novo valor a partir de…"**: no salário, um botão abre "Novo valor" com a data (mês/ano) e o valor (bruto ou líquido, como no cadastro). O app guarda a linha do tempo (`r.valores`, como as contas fixas) e o valor de cada mês passa a ser o daquela época: previsto, Fluxo, Projeção, FiscalONE. Não cria outro salário. | 🟡 proposta | `Salarios`, `Recorrente.valorEm` |
| RN-3 | **Linha do tempo na tela** (BudgetONE → Renda, cartão do salário): "Empresa Exemplo · desde Mar/2021 · R$ X (desde Jan/2026) · antes R$ Y (Mar/2024 a Dez/2025) …", com a origem de cada número (holerite, banco, FGTS, declaração, digitado). | 🟡 proposta | `viewBRenda()` |
| RN-4 | **Importar pelo extrato do FGTS**: cada conta lida vira um vínculo (empregador, CNPJ, admissão, afastamento). Os depósitos mensais (8% do bruto, para CLT) dão uma **estimativa** do bruto de cada mês (depósito ÷ 0,08), marcada "estimado pelo FGTS". | 🟢 P-1 | `fgts.js`, `vinculos.js` |
| RN-5 | **Importar pelos holerites** (vários PDFs de uma vez, no módulo `Fundo`): cada holerite dá o mês, o empregador, o bruto, o líquido, o INSS e o IRRF. É a fonte mais forte do mês: manda sobre banco, FGTS e declaração. | 🟡 proposta | `lerHolerite()`, `vinculos.js` |
| RN-6 | **Importar pelos créditos no banco**: os créditos "Salário" de cada mês dão o **líquido** daquele mês e, pelo nome do pagador, ligam ao vínculo. Uma mudança de valor que se repete por 2 meses seguidos vira sugestão "novo valor a partir de Mmm/AAAA?". 13º, férias, PLR e adiantamento não mudam o salário (pela descrição ou pelo mês). | 🟢 P-2 | robô (créditos), `vinculos.js` |
| RN-7 | **Importar pela declaração**: cada fonte pagadora vira (ou confirma) um vínculo do ano, com o rendimento do ano (÷ 12 meses trabalhados = média mensal bruta, marcada "média da declaração"). Não cria salário mensal sozinha. | 🟡 proposta | `declaracao-escolhas.js` |
| RN-8 | **Conferir antes de gravar**: tudo o que veio das importações aparece numa prévia ("Achamos 3 empregos e 14 valores…"), com o que é novo, o que atualiza e o que bate; só grava depois do "Confirmar". **Nome, data e valor de cada linha são editáveis na prévia** (dono, 30/Nov/2026). Ordem de força: bruto contratual = Carteira de Trabalho > holerite > FGTS (estimado) > declaração (média); líquido do mês = holerite > banco. | 🟢 (dono, 30/Nov/2026) | `vinculos.js` |
| RN-9 | **Desfazer**: a importação entra no "Desfazer importação (7 dias)" que já existe (`importacoes.js`). | 🟢 padrão do app | `importacoes.js` |
| RN-10 | **Visão da casa**: o salário de cada um é do cofre reservado, como hoje; a casa vê só o que já vê (o crédito no banco dela). | 🟢 padrão do app | `Escopo` |
| RN-11 | **Vínculo PJ** (ex.: contractor no exterior pela própria empresa): o que vira **SALÁRIO** na linha do tempo é **só o PRÓ-LABORE**: a transferência mínima e fixa da PJ para a pessoa, com a etiqueta "Pró-labore" (e o INSS da PJ, quando houver). | 🟢 (dono, 30/Nov/2026) | `vinculos.js`, `PJ.categoria` |
| RN-12 | **O restante** das transferências da PJ para a pessoa é **DISTRIBUIÇÃO DE LUCROS**, com a etiqueta "Distribuição de lucros" (renda isenta na pessoa física). **Não é salário nem aumento**: nunca vira "novo valor a partir de…" (RN-2, RN-6). | 🟢 (dono, 30/Nov/2026) | `vinculos.js`, `PJ.categoria` |
| RN-13 | **O faturamento da PJ** (as notas sobre TODO o dinheiro recebido, em US$) é **receita da PJ, não renda da pessoa**. O dono não converte tudo para R$: parte fica em conta em dólar. A **renda da pessoa física é só o que chega a ela** (pró-labore + lucros); o que fica em US$ na PJ ou na conta em dólar é **patrimônio/caixa**, não renda mensal. 3.153: feito na tela Renda; **Fluxo e Painel na próxima versão** (P-S2, chat principal, 30/Nov/2026). | 🟢 (dono, 30/Nov/2026) | `vinculos.js`, Renda (3.153); Fluxo e Painel (próxima) |
| RN-14 | **Como achar o pró-labore**: (a) o valor fixo cadastrado no vínculo PJ ("Pró-labore mensal: R$ X"); senão (b) a transferência **recorrente de mesmo valor** da PJ para a pessoa (a menor, que se repete todo mês); (c) **na dúvida**, o 📥 pergunta "Esta transferência da PJ é pró-labore ou distribuição de lucros?" [Pró-labore] [Distribuição de lucros]. A resposta fica no lançamento (a mesma categoria que o `PJ.categoria` já lê). | 🟢 (dono, 30/Nov/2026) | `vinculos.js`, 📥 |
| RN-15 | **FiscalONE (PJ / Fator R) continua** com as notas (faturamento) e o pró-labore, pelo `modulos/pj.js`: o vínculo **lê** `PJ.resumo` e a categoria do lançamento; **não recalcula nem duplica** faturamento, impostos, Fator R ou o calendário fiscal. | 🟢 (dono, 30/Nov/2026) | `pj.js`, `pj-gestao.js` (só leitura) |
| RN-16 | **Créditos no banco (RN-6) com PJ**: uma transferência da conta da PJ para a pessoa só entra como salário se for o pró-labore (RN-14); a distribuição de lucros entra como renda isenta, à parte, e não conta para "o salário mudou". | 🟢 (dono, 30/Nov/2026) | `vinculos.js` |
| RN-17 | **Importar pelo PDF da Carteira de Trabalho digital** (app Carteira de Trabalho → Contratos → exportar PDF): cada contrato vira um vínculo (empregador, admissão, saída, cargo) e cada linha "Salário definido para R$ X … com efeito a partir de" vira um valor da linha do tempo; reajuste retroativo marcado "(retroativo)"; duas linhas no mesmo mês: vale a última, a outra vem desmarcada. É a fonte principal dos vínculos; o FGTS só confere. Lido no aparelho, sem IA; o CPF é descartado. | 🟢 (dono, 30/Nov/2026) | `vinculos.js` |
| RN-18 | **Tela Renda** (protótipo B aprovado): (1) filtros de período como hoje; (2) índice de atalhos, **sem abas** (a página continua uma só); (3) **Visão geral primeiro** (Entrou/Saiu/Sobra, "De onde vem" com pró-labore e lucros da empresa em barras separadas, "A renda ao longo do tempo", como hoje); (4) **Trabalho** (era "Salários": CLT, pró-labore e PJ juntos; os 3 cartões de hoje; cada vínculo **começa fechado** e abre com ▸ a linha do tempo, "Novo valor a partir de…", "Editar" e "Encerrar vínculo"; "▸ Encerrados" recolhido; em cada vínculo "Mmm: caiu R$ X ✓" ou "caiu R$ X · esperado R$ Y" pelo banco; "Importar histórico" no cabeçalho); (5) **Faturamento Empresas** (RN-19); (6) **Benefícios** e (7) **Outras rendas** como hoje (tocar na linha edita, como hoje); pró-labore e PJ saem de Outras rendas. | 🟢 (dono, 30/Nov/2026) | `viewBRenda()` |
| RN-19 | **Bloco "Faturamento Empresas"** (EN "Company revenue", ES "Facturación de empresas", rascunho; par do futuro "Despesas Empresas"): por empresa do Cofre da empresa, só leitura de `PJ.resumo`: lucros que chegaram para a pessoa (isentos), faturamento do mês (receita da empresa) e o que ficou na empresa / em dólar (caixa, vai ao patrimônio); link "Detalhe no FiscalONE → PJ". Vale para a PJ da pessoa e para empresa em que ela é só sócia. Nada novo para cadastrar. | 🟢 (dono, 30/Nov/2026) | `viewBRenda()`, `pj.js` (leitura) |
| RN-20 | **Um botão só, "+ Nova renda"**: sai o "+ Salário" (e o "+ Vínculo"). "Que renda é" em grupos: Trabalho (Salário CLT, Pró-labore, PJ "você emite nota") → bloco Trabalho; Empresa sua (lucros de empresa) → Faturamento Empresas; Patrimônio, Governo e Pontuais (aluguel, dividendos, aposentadoria, pensão, restituição, bônus/13º, venda de bem, outra) → Outras rendas. Os campos de cada tipo são os de hoje; no Salário, atalho "Importar e preencher pelo PDF da Carteira". Os tipos duplicados entre o catálogo de rendas e os tipos de salário viram uma lista só. | 🟢 (dono, 30/Nov/2026) | `abrirRenda()`, `Salarios` |
| RN-21 | **Holerite** (PDF, TXT ou foto; o layout muda de empresa para empresa e até de sistema de folha na mesma empresa): além de bruto, líquido, INSS e IR (RN-5), o leitor acha os **benefícios** (auxílio-creche, vale-refeição/alimentação, vale-transporte…), que vêm marcados para a pessoa confirmar e viram itens em Benefícios; os **descontos**; e o **adiantamento quinzenal**: o salário cai em 2 depósitos e a conferência com o banco soma os dois. O valor do cartão de VR/VA não costuma estar no holerite (só o desconto): fica para a pessoa digitar. | 🟢 (dono, 30/Nov/2026) | `lerHolerite()`, `vinculos.js` |
| RN-22 | **Entrada fora do normal** do empregador (bem acima do salário): o 📥 pergunta "O que é?" [Bônus/PLR] [Férias] [Outro]; com o holerite do mês, o app separa sozinho. Nunca muda o salário. | 🟢 (dono, 30/Nov/2026) | 📥, `vinculos.js` |


## 3. Critérios de aceite (proposta; teste a escrever, nomes e valores inventados)
| # | Dado | Quando | Então |
|---|---|---|---|
| CA-1 | Carlos (Família Exemplo) com um salário cadastrado de R$ X desde 2024 | toco em "Novo valor a partir de…" e digo Jan/2026, R$ Y | o salário continua um só; dez/2025 vale X e jan/2026 vale Y no previsto, no Fluxo e no FiscalONE |
| CA-2 | dois extratos do FGTS fictícios (Empresa Alfa 2019–2022, Empresa Beta desde 2023) | carrego os dois | a prévia mostra 2 vínculos com admissão e saída e os brutos estimados pelos depósitos; confirmo e a linha do tempo aparece |
| CA-3 | 3 holerites fictícios (jan, fev, mar) da Empresa Beta | carrego os três de uma vez | cada mês com bruto/líquido/INSS/IR do holerite; o mês com holerite ignora o valor do banco e do FGTS |
| CA-4 | créditos "SALARIO EMPRESA BETA" de R$ A por 6 meses e R$ B nos 2 últimos | abro a Renda | o app sugere "novo valor a partir de Mmm/AAAA: R$ B?"; o 13º de dezembro não conta |
| CA-5 | a declaração com 2 fontes pagadoras | aplico a declaração | os 2 vínculos daquele ano aparecem (ou são confirmados), com a média mensal, sem criar salário novo |
| CA-6 | a importação feita | desfaço em até 7 dias | volta como antes |
| CA-7 | idem, em EN e ES | idem | os textos traduzidos (ES "rascunho, revisar") |
| CA-8 | visão da casa | abro a Renda | sem os salários reservados, como hoje |
| CA-9 | persona **John (Família Smith) é PJ**: faturamento em US$ (notas sobre tudo), pró-labore fixo de R$ P todo mês, lucros variáveis (R$ L1, L2, L3) e parte fica em US$ | abro a Renda e o FiscalONE | a linha do tempo do John mostra **"Pró-labore R$ P"** como salário; os lucros aparecem como "Distribuição de lucros (isenta)", sem mudar o salário; a renda dele do mês = P + L do mês; o que ficou em US$ não entra na renda (entra no patrimônio); o FiscalONE (Fator R, DAS) mostra os mesmos números de hoje |
| CA-10 | uma transferência da PJ de valor novo, que não é a recorrente | abro o 📥 | "Esta transferência da PJ é pró-labore ou distribuição de lucros?"; a resposta fica no lançamento e o painel da PJ passa a contar no lugar certo |
| CA-11 | o PDF fictício da Carteira de Trabalho com 2 contratos e 4 alterações de salário (uma retroativa e duas no mesmo mês) | importo | a prévia mostra os 2 vínculos e os valores; a duplicada do mesmo mês vem desmarcada; corrijo um nome e uma data na própria prévia e gravo; a linha do tempo aparece |
| CA-12 | 2 holerites fictícios de layouts diferentes, com auxílio-creche, desconto de VR e adiantamento quinzenal | importo | os 2 dão o mesmo bruto/líquido/INSS/IR; auxílio-creche e VR vêm para confirmar; a conferência soma os 2 depósitos do mês |
| CA-13 | a tela Renda | abro | Visão geral primeiro; sem abas; cada vínculo fechado; "Faturamento Empresas" com os números do `PJ.resumo`; um botão só, "+ Nova renda" |

## 4. Telas
Protótipo aprovado (hoje × proposta): https://claude.ai/artifact/HSoaMXHvVud9a619quUJYC (dados inventados).
BudgetONE → Renda → cartão do salário: a linha do tempo (RN-3), "Novo valor a partir de…" (RN-2), "📎 Carregar holerites, FGTS…" (o botão único "Carregar arquivos e fotos" já leva para cá pelo tipo do arquivo). 📥: "Parece que o salário mudou: novo valor a partir de Mmm/AAAA?" (RN-6). EN "Employment history", "New amount from…"; ES "Historial laboral", "Nuevo valor a partir de…" (rascunho, revisar).

## 5. Segurança e LGPD
Nada novo sai do aparelho: os PDFs (holerite, FGTS) são lidos no aparelho, sem IA, como hoje; CNPJ do empregador é dado de empresa (não de pessoa); nenhum CPF é guardado (os holerites e o FGTS trazem o CPF: o leitor descarta). O salário fica no cofre reservado (a casa não vê).

## 6. Perguntas (também em PERGUNTAS.md)
- **P-1 🟢 (dono, 30/Nov/2026: sim, como a proposta)** (RN-4): o bruto **estimado pelo FGTS** (depósito ÷ 8%) pode aparecer na linha do tempo, marcado "estimado pelo FGTS", quando não há holerite nem banco daquele mês? Proposta: sim, só para meses passados e só para CLT (estágio e pró-labore não têm FGTS de 8%).
- **P-2 🟢 (dono, 30/Nov/2026: o 📥 pergunta; 13º, férias, PLR e adiantamento nunca mudam o salário)** (RN-6): quando o crédito no banco muda **2 meses seguidos**, o app pergunta no 📥 "novo valor a partir de…?" (proposta) ou muda sozinho? E 13º, férias, PLR e adiantamento: reconhecer pela descrição e pelo mês (dez/nov para 13º) e nunca mudar o salário por eles?
- **P-3 🟢 (dono, 30/Nov/2026: todas as pessoas da casa)** (RN-1): o histórico vale para **todas as pessoas da casa** (cada uma com os seus vínculos) ou só para quem é responsável? Proposta: todas, cada uma no cofre reservado.
- **P-4 🟢 (dono, 30/Nov/2026: só confirma)** (RN-7): a declaração só **confirma** vínculos (proposta) ou também cria o salário mensal quando não há nenhum? (Hoje as fontes pagadoras vêm desmarcadas porque o banco já cria a renda.)
- **P-5 🟢 (dono, 30/Nov/2026: CLT e pró-labore agora; servidor depois)** (RN-5): holerite de **pró-labore e de servidor público** entram já nesta versão ou só CLT primeiro? Proposta: CLT e pró-labore agora (o leitor já conhece os dois); servidor depois, com amostra.

## 7. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 30/Nov/2026 | proposta 3.156 | Seção 8: na Renda, o filtro é pela origem do dinheiro (RN-23 a RN-34, CA-14 a CA-21, P-R1 a P-R4); feedback 1 do dono | dono, pelo chat principal |
| 30/Nov/2026 | 3.153 | Revisão do PR #111 (chat principal), casos nas personas antes da correção: (1) o topo conta também o pró-labore e os lucros da PJ ("N lançamentos desde"); (2) o vínculo sem admissão mostra desde o primeiro valor, ou "desde: sem data"; (3) os 3 cartões do Trabalho contam todo vínculo em vigor, o PJ também; (4) no índice, número só onde bate com o bloco (Benefícios e Outras rendas sem número); (5) a Mary (Smith) recebe salário todo mês e o Entrou fecha com salários + pró-labore + lucros; (6) a prévia em R$, nomes sem corte, caixa de 20 px com toque de 44 px, cabeçalhos alinhados; (7) o botão do 📥 com o texto inteiro ("Sim, informar o valor novo e a data"); (8) o eixo do gráfico já era assim na 3.152.1: pendência | chat principal |
| 30/Nov/2026 | 3.153 | Feita: `modulos/vinculos.js` 1.0.0 (RN-1 a RN-22), tela Renda nova, "+ Nova renda" em grupos, importar histórico, 📥 "Trabalho e renda". Detalhes do desenho: (a) o mês com holerite usa os números do holerite (`v.holerites`); (b) o mesmo empregador = todas as palavras que distinguem o nome mais curto estão no outro; (c) a PJ vira vínculo `pj` quando a empresa tem pró-labore (pessoa: o "seu nome no extrato da PJ" do Cofre); (d) o PDF da Carteira de Trabalho pelo leiaute conferido no PDF real (P-S1 🟢, chat principal): a linha "DD/MM/AAAA - DD/MM/AAAA" abre cada contrato (a data do aviso prévio não é a saída), os rótulos em linhas próprias, as ANOTAÇÕES do mais novo para o mais antigo ("com efeito a partir de" pode vir na linha de baixo; das 2 registradas no mesmo mês vale a de cima), rodapé e cabeçalho de página pulados, dados pessoais ignorados; (e) RN-13 só na tela Renda nesta versão (P-S2 🟢): **pendência — Fluxo e Painel na próxima versão**. Teste `teste-salario-vinculos.js` | chat principal |
| 30/Nov/2026 | proposta | "Pode o salário" no desenho (protótipo hoje × proposta): RN-17 (PDF da Carteira de Trabalho), RN-18 (tela Renda: Visão geral primeiro, sem abas, vínculos fechados), RN-19 ("Faturamento Empresas"), RN-20 (um botão "+ Nova renda"), RN-21 (holerite: benefícios, descontos, adiantamento), RN-22 (bônus no 📥); RN-8 com a prévia editável; CA-11 a CA-13. P-1 a P-5 🟢 no mesmo dia (todas como a proposta). | dono, pelo chat principal |
| 30/Nov/2026 | proposta | Regra do dono para a PJ (🟢): RN-11 a RN-16 (só o pró-labore é salário; o resto é distribuição de lucros, isenta; o faturamento em US$ é da PJ; a renda da PF é só o que chega a ela; como achar o pró-labore e a pergunta do 📥; FiscalONE sem duplicar); CA-9 (John, Família Smith, PJ) e CA-10. O código espera o "pode o salário". | dono, pelo chat principal |
| 29/Nov/2026 | proposta | Ficha nasce: vínculos, "novo valor a partir de…", importação por FGTS, holerites, créditos no banco e declaração; perguntas P-1 a P-5 | dono, pelo chat principal |

## 8. Proposta 3.156: na Renda, o filtro é pela origem do dinheiro (feedback 1 do dono, 30/Nov/2026)
Estado: **proposta, esperando o "pode" do dono**. Vem do feedback do dono pelo chat principal.

### 8.0 O que existe hoje (o defeito)
- A Renda (`viewBRenda()`, index.html) usa a mesma `barraFiltros()` de Lançamentos, Fluxo e Painel. O "mais filtros" abre **GRUPO**
  (Renda, Habitação, Dependentes…), **CATEGORIA** (Condomínio, IPTU, Mercado…), **QUEM PAGOU/RECEBEU**, **COMO PAGOU**,
  **MARCADOS** e as datas.
- O estado é um só (`bFiltro`), dividido com Lançamentos. Marcar "Habitação" (aqui ou em Lançamentos) deixa a Renda vazia:
  "0 lançamentos desde —".
- Os números da Visão geral não seguem o filtro de forma igual. "Entrou por mês" usa sempre os 12 meses (`Gasto.janela()`);
  "De onde vem" e o gráfico usam o recorte da tela (`bLista`). O pró-labore e os lucros da PJ (`PJ.lancamentos`) só seguem o período.
- **Origem de cada entrada**, que já dá para saber sem perguntar nada:
  - a categoria (`sub`) da RENDA. Salário, Pró-labore, Freelance, Aluguel recebido / Aluguel Imoveis, Dividendos,
    Aposentadoria, Pensão recebida, Restituição, Bônus, Venda de bem e Vale alimentação/refeição já são categorias;
  - o tipo do vínculo (`vinculos.js`: clt, prolabore, pj, estágio, outro);
  - o recorrente com `renda.tipo` (`CATALOGO_RENDA` do "+ Nova renda");
  - `PJ.categoria(g)` ('prolabore', 'lucros') para o que vem da empresa.

### 8.1 Regras
| # | Regra | Confiança | Onde |
|---|---|---|---|
| RN-23 | **Na Renda, saem do painel de filtros** o GRUPO, a CATEGORIA de custo e o COMO PAGOU. Nenhum grupo ou categoria de custo aparece no painel da Renda. | 🟢 (dono, feedback 1) | `viewBRenda()`, filtro novo da Renda |
| RN-24 | **Entra "ORIGEM"**, com os tipos do "+ Nova renda". Trabalho: Salário (CLT), Pró-labore, PJ (nota), Lucros de empresa. Outras: Aluguel, Dividendos, Aposentadoria/pensão, Restituição do IR, Bônus/13º, Venda de bem, Outra. **Só aparecem as origens que existem nos dados do período**, cada uma com o total entre parênteses. | 🟢 (dono, feedback 1) | `origemDe(g)` |
| RN-25 | **Como o app sabe a origem** (nada a digitar), na ordem: (a) o que é da PJ por `PJ.categoria`: pró-labore → Pró-labore; lucros → Lucros de empresa; (b) o salário ligado a um vínculo pelo tipo dele: clt/estágio → Salário (CLT); prolabore → Pró-labore; pj → PJ (nota); (c) o recorrente com `renda.tipo` (freelance → PJ (nota), pensão → Aposentadoria/pensão); (d) a categoria da RENDA: Salário → Salário (CLT); Pró-labore; Freelance → PJ (nota); Aluguel… → Aluguel; Dividendos; Aposentadoria e Pensão recebida → Aposentadoria/pensão; Restituição → Restituição do IR; Bônus → Bônus/13º; Venda de bem; (e) o resto → Outra. O 13º que cai como "Salário" em dezembro continua Salário (CLT), como no vínculo (P-2 da ficha). | 🟡 proposta | `origemDe(g)` (função nova, num módulo) |
| RN-26 | **Benefícios** (vale-refeição/alimentação, auxílio-creche) também são uma origem, "Benefícios", porque já têm bloco próprio na Renda. Ver P-R1. | 🟡 proposta (P-R1) | `origemDe(g)` |
| RN-27 | **"EMPRESA"**: com pelo menos uma empresa no Cofre da empresa (`ST.empresas`) ou um vínculo com empregador, entra o filtro **Empresa**. Ele lista cada PJ ou empresa do Cofre e cada empregador dos vínculos, pelo nome. Marcar uma empresa deixa só o que veio dela: o pró-labore e os lucros (`PJ.empresaDe`), o salário do vínculo daquele empregador, as notas da PJ. No bloco "Faturamento Empresas", só ficam as empresas marcadas. O dono vai ter várias PJs e uma empresa nova. | 🟢 (dono, feedback 1); "empregador" 🟡 proposta (P-R2) | filtro novo, `vinculos.js` |
| RN-28 | **Ficam**: **QUEM RECEBEU** (era "Quem pagou/recebeu"), **ONDE CAIU** (a conta em que entrou, a mesma "Conta" da coluna de Lançamentos 3.151; no lugar de "Como pagou"), **MARCADOS** (Favoritos, Para revisar, IRPF, A confirmar, A identificar) e o **período** (os mesmos chips e datas de hoje). | 🟢 (dono, feedback 1) | filtro novo da Renda |
| RN-29 | **O mesmo componente de filtro de sempre**, o de Lançamentos (`bf-menu`): cada filtro num botão com menu de marcar vários, "Marcar todos" e "Limpar", **um aberto por vez**, sem rótulo repetido e sem `<select>`. No celular, a folha de baixo (como em Lançamentos). | 🟢 (dono, feedback 1) | `bf-menu` |
| RN-30 | **O filtro da Renda é da Renda**: o estado é próprio (`rendaFiltro`), lembrado no aparelho e separado do de Lançamentos. Marcar "Habitação" em Lançamentos não mexe na Renda, e a ORIGEM da Renda não vai para Lançamentos. **O período é dividido com as outras telas**, como hoje. | 🟡 proposta | `viewBRenda()` |
| RN-31 | **O filtro vale para tudo na Renda.** "N lançamentos desde" conta só o filtrado. Visão geral: "Entrou por mês" é a média do filtrado nos 12 meses. "De onde vem" e "A renda ao longo do tempo" mostram só o filtrado. Os blocos Trabalho, Faturamento Empresas, Benefícios e Outras rendas mostram só o que passa no filtro; o bloco que fica vazio some e dá lugar a uma linha "Escondido pelo filtro: Benefícios · Limpar filtros". | 🟢 (dono, feedback 1) | `viewBRenda()`, `Vinculos.bloco()`, `blocoBeneficios()`, `blocoOutrasRendas()` |
| RN-32 | **"Saiu por mês" e "Sobra" com filtro de origem ou empresa** (a saída não tem origem): o "Saiu" continua o da casa inteira, com a nota "da casa toda". No lugar de "Sobra", o cartão mostra "**Peso desta renda**: X% do que entra". Sem filtro de origem ou empresa, continua "Sobra", como hoje. Ver P-R3. | 🟡 proposta (P-R3) | `viewBRenda()` |
| RN-33 | **Nada filtrado**: "Nenhuma renda com estes filtros" e o botão "Limpar filtros", nunca "0 lançamentos desde —". | 🟢 (dono, feedback 1) | `viewBRenda()` |
| RN-34 | **Visão da casa**: as origens reservadas (salário, pró-labore, lucros, PJ) não aparecem para quem vê só a casa, como hoje. | 🟢 padrão do app | `Escopo` |

### 8.2 Critérios de aceite (personas Família Exemplo e Família Smith; dados inventados)
| # | Dado | Quando | Então |
|---|---|---|---|
| CA-14 | a Renda da Família Exemplo | abro o painel de filtros | não há GRUPO, CATEGORIA nem COMO PAGOU. Há ORIGEM, QUEM RECEBEU, ONDE CAIU, MARCADOS e o período. Nenhum nome de grupo ou categoria de custo (Habitação, Condomínio, IPTU, Mercado…) aparece no painel. |
| CA-15 | idem | abro ORIGEM | só as origens que existem no período (ex.: Salário (CLT), Pró-labore, Aluguel), cada uma com o total; nenhuma origem sem dado |
| CA-16 | idem | marco só "Aluguel" | "Entrou por mês", "De onde vem" (só a barra Aluguel), o gráfico, o "N lançamentos desde" e os blocos passam a mostrar só o aluguel. Os números batem com a soma dos lançamentos de aluguel. "Saiu" continua o da casa ("da casa toda") e o terceiro cartão mostra "Peso desta renda". |
| CA-17 | Família Smith com a PJ de John (pró-labore e lucros) e uma segunda empresa fictícia | marco a Empresa 1 | só o pró-labore e os lucros dela entram nos números; "Faturamento Empresas" mostra só a Empresa 1 |
| CA-18 | "Habitação" marcado em Lançamentos | abro a Renda | a Renda não fica vazia (o filtro de Lançamentos não vale aqui); volto a Lançamentos e "Habitação" continua lá |
| CA-19 | filtro que não deixa nada | abro a Renda | "Nenhuma renda com estes filtros" + "Limpar filtros"; nunca "0 lançamentos desde —" |
| CA-20 | os menus de filtro | abro ORIGEM e depois ONDE CAIU | só um aberto; "Marcar todos" e "Limpar" em cada um; sem `<select>`; no celular (390), a folha de baixo e nada sai da tela |
| CA-21 | idem em EN e ES | idem | textos traduzidos (ES "rascunho, revisar") |

### 8.3 Perguntas (também em PERGUNTAS.md)
- **P-R1** (RN-26): **Benefícios** (VR/VA, auxílio-creche) entram como uma origem do filtro? Proposta: **sim**. Eles já têm bloco próprio na Renda e entram no "Entrou".
- **P-R2** (RN-27): o filtro **Empresa** lista só as empresas do Cofre (as PJs do dono) ou também os **empregadores** dos vínculos CLT (ex.: Empresa Exemplo)? Proposta: **os dois**, num menu só, separados em "Suas empresas" e "Empregadores".
- **P-R3** (RN-32): com origem ou empresa marcada, o que mostrar no terceiro cartão? Proposta: **"Peso desta renda: X% do que entra"**, porque "Sobra" sem a renda toda engana. Alternativa: manter "Sobra" com a nota "só com esta renda".
- **P-R4** (RN-30): o filtro da Renda fica **separado** do de Lançamentos (proposta) e o **período continua dividido** entre as telas, como hoje?

### 8.4 Fora do escopo
- Mudar a categoria das entradas já gravadas (a origem é lida, nada é regravado).
- Filtros de Fluxo e Painel (continuam como hoje). Se o dono quiser a origem lá também, fica para outra versão.

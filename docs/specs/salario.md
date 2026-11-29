# Ficha: Salário com histórico — vínculos, "novo valor a partir de…" e importação (FGTS, holerites, créditos no banco, declaração)

App: MoneyTRIO · Unidade: `salario` · Versão: proposta (depois da 3.152) · Estado: **proposta, esperando o "pode" do dono** (perguntas 🔴 na seção 6)
Arquivos (a mexer): `index.html` (`Salarios`, `Salario`, `abrirRenda()`/o cadastro de salário, `lerHolerite()`, `Recorrente.valorEm/historicoValor`, `viewBRenda()`), `modulos/fgts.js` (`lerExtrato`: empregador, admissão, afastamento), `modulos/declaracao-escolhas.js` (fontes pagadoras → Rendas), um módulo novo `modulos/vinculos.js`
Origem: pedido do dono pelo chat principal (29/Nov/2026): o salário com histórico de vínculos, "novo valor a partir de…" e a importação pelo extrato do FGTS, pelos holerites, pelos créditos no banco e pela declaração
Testes (a escrever): `teste/teste-salario-vinculos.js` (dados fictícios; personas Família Exemplo e Família Smith)

## 0. O que já existe hoje (para não refazer)
- **Cadastro de salário** (`Salarios`): um recorrente com `sal` (CLT, pró-labore etc.; bruto, INSS, IRRF, líquido, dependentes, descontos, holerite), `desde`/`até`, "substituir" (encerra o anterior na véspera) ou "complementar".
- **Valor que muda com o tempo** num mesmo recorrente: `Recorrente.valorEm(r, data)` e `r.valores = [{de, valor}]` (`historicoValor`), hoje usado nas contas fixas.
- **Holerite**: `lerHolerite()` lê o PDF com texto e preenche o líquido/bruto do cadastro (passo a passo).
- **FGTS**: `Fgts.lerExtrato()` já lê **empregador, CNPJ, admissão, afastamento**, saldo e os depósitos (115-DEPOSITO) de cada conta.
- **Declaração**: as fontes pagadoras (nome e rendimentos do ano) aparecem na conferência e podem ir para Rendas (vêm desmarcadas, declaracao RN-21).
- **Créditos no banco**: o robô traz os créditos de salário; a categoria "Salário" é reconhecida pela descrição.
- **FiscalONE**: `Salarios.ano()` soma o ano (13º e férias de CLT).

## 1. Para que serve
Ter, para cada pessoa da casa, a história do trabalho dela: em que empresa, de quando a quando, quanto ganhava em cada época, e o salário de hoje, sem a pessoa digitar tudo à mão. O app junta o que já tem (FGTS, holerites, créditos no banco, declaração), mostra o que achou e a pessoa confirma.

## 2. Regras
| # | Regra | Confiança | Onde |
|---|---|---|---|
| RN-1 | **Vínculo** = uma pessoa da casa + um empregador (nome e CNPJ quando houver) + admissão + saída (vazia se continua) + tipo (CLT, pró-labore, estágio, autônomo, servidor…). O salário mensal é um recorrente ligado ao vínculo (`vinculoId`). Um vínculo pode ter vários salários no tempo. | 🟡 proposta | `modulos/vinculos.js` |
| RN-2 | **"Novo valor a partir de…"**: no salário, um botão abre "Novo valor" com a data (mês/ano) e o valor (bruto ou líquido, como no cadastro). O app guarda a linha do tempo (`r.valores`, como as contas fixas) e o valor de cada mês passa a ser o daquela época: previsto, Fluxo, Projeção, FiscalONE. Não cria outro salário. | 🟡 proposta | `Salarios`, `Recorrente.valorEm` |
| RN-3 | **Linha do tempo na tela** (BudgetONE → Renda, cartão do salário): "Empresa Exemplo · desde Mar/2021 · R$ X (desde Jan/2026) · antes R$ Y (Mar/2024 a Dez/2025) …", com a origem de cada número (holerite, banco, FGTS, declaração, digitado). | 🟡 proposta | `viewBRenda()` |
| RN-4 | **Importar pelo extrato do FGTS**: cada conta lida vira um vínculo (empregador, CNPJ, admissão, afastamento). Os depósitos mensais (8% do bruto, para CLT) dão uma **estimativa** do bruto de cada mês (depósito ÷ 0,08), marcada "estimado pelo FGTS". | 🔴 P-1 | `fgts.js`, `vinculos.js` |
| RN-5 | **Importar pelos holerites** (vários PDFs de uma vez, no módulo `Fundo`): cada holerite dá o mês, o empregador, o bruto, o líquido, o INSS e o IRRF. É a fonte mais forte do mês: manda sobre banco, FGTS e declaração. | 🟡 proposta | `lerHolerite()`, `vinculos.js` |
| RN-6 | **Importar pelos créditos no banco**: os créditos "Salário" de cada mês dão o **líquido** daquele mês e, pelo nome do pagador, ligam ao vínculo. Uma mudança de valor que se repete por 2 meses seguidos vira sugestão "novo valor a partir de Mmm/AAAA?". 13º, férias, PLR e adiantamento não mudam o salário (pela descrição ou pelo mês). | 🔴 P-2 | robô (créditos), `vinculos.js` |
| RN-7 | **Importar pela declaração**: cada fonte pagadora vira (ou confirma) um vínculo do ano, com o rendimento do ano (÷ 12 meses trabalhados = média mensal bruta, marcada "média da declaração"). Não cria salário mensal sozinha. | 🟡 proposta | `declaracao-escolhas.js` |
| RN-8 | **Conferir antes de gravar**: tudo o que veio das importações aparece numa prévia ("Achamos 3 empregos e 14 valores…"), com o que é novo, o que atualiza e o que bate; só grava depois do "Confirmar". Ordem de força de cada mês: holerite > banco (líquido) > FGTS (bruto estimado) > declaração (média). | 🟡 proposta | `vinculos.js` |
| RN-9 | **Desfazer**: a importação entra no "Desfazer importação (7 dias)" que já existe (`importacoes.js`). | 🟢 padrão do app | `importacoes.js` |
| RN-10 | **Visão da casa**: o salário de cada um é do cofre reservado, como hoje; a casa vê só o que já vê (o crédito no banco dela). | 🟢 padrão do app | `Escopo` |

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

## 4. Telas
BudgetONE → Renda → cartão do salário: a linha do tempo (RN-3), "Novo valor a partir de…" (RN-2), "📎 Carregar holerites, FGTS…" (o botão único "Carregar arquivos e fotos" já leva para cá pelo tipo do arquivo). 📥: "Parece que o salário mudou: novo valor a partir de Mmm/AAAA?" (RN-6). EN "Employment history", "New amount from…"; ES "Historial laboral", "Nuevo valor a partir de…" (rascunho, revisar).

## 5. Segurança e LGPD
Nada novo sai do aparelho: os PDFs (holerite, FGTS) são lidos no aparelho, sem IA, como hoje; CNPJ do empregador é dado de empresa (não de pessoa); nenhum CPF é guardado (os holerites e o FGTS trazem o CPF: o leitor descarta). O salário fica no cofre reservado (a casa não vê).

## 6. Perguntas (também em PERGUNTAS.md)
- **P-1 🔴** (RN-4): o bruto **estimado pelo FGTS** (depósito ÷ 8%) pode aparecer na linha do tempo, marcado "estimado pelo FGTS", quando não há holerite nem banco daquele mês? Proposta: sim, só para meses passados e só para CLT (estágio e pró-labore não têm FGTS de 8%).
- **P-2 🔴** (RN-6): quando o crédito no banco muda **2 meses seguidos**, o app pergunta no 📥 "novo valor a partir de…?" (proposta) ou muda sozinho? E 13º, férias, PLR e adiantamento: reconhecer pela descrição e pelo mês (dez/nov para 13º) e nunca mudar o salário por eles?
- **P-3 🔴** (RN-1): o histórico vale para **todas as pessoas da casa** (cada uma com os seus vínculos) ou só para quem é responsável? Proposta: todas, cada uma no cofre reservado.
- **P-4 🔴** (RN-7): a declaração só **confirma** vínculos (proposta) ou também cria o salário mensal quando não há nenhum? (Hoje as fontes pagadoras vêm desmarcadas porque o banco já cria a renda.)
- **P-5 🔴** (RN-5): holerite de **pró-labore e de servidor público** entram já nesta versão ou só CLT primeiro? Proposta: CLT e pró-labore agora (o leitor já conhece os dois); servidor depois, com amostra.

## 7. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 29/Nov/2026 | proposta | Ficha nasce: vínculos, "novo valor a partir de…", importação por FGTS, holerites, créditos no banco e declaração; perguntas P-1 a P-5 | dono, pelo chat principal |

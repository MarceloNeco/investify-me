# Ficha: Carteira em três partes, patrimônio bruto × líquido e as parcelas das dívidas na projeção

App: MoneyTRIO · Unidade: `carteira` · Versão: proposta 3.152 (29/Nov/2026) · Estado: **feita na 3.152 (29/Nov/2026)**; P-1 a P-3 respondidas pelo dono (as regras vêm da resposta #18; aqui está o desenho de cada uma)
Arquivos: `modulos/carteira-partes.js` (novo), `index.html` (`viewCarteira()`, `viewBFluxo()`, `viewBFuturo()`, o Painel do InvestifyONE, `Orcamento.projetar()`), `modulos/patrimonio-mes.js` (`realDe`, `aplicarModo`, `botao`), `modulos/dividas.js` (`cartao`, `projecao`, `reajuste`, `parcelasVistas`, `doMes`, `parcelaQuaseFixa`, `perguntasParcela`), `modulos/patrimonio-iliquido.js` (`cartao`), `modulos/previsao.js` (`certasDoMes`, `historico`)
Origem: `custos-e-categorias.md` RN-11 (d), RN-24 e RN-26 (🟢, dono, #18, 29/Nov/2026)
Testes: `teste/teste-3152-carteira.js` (partes A a D, 56 verificações)

## 1. Para que serve
Ver numa tela só o que a pessoa tem e o que ela deve: os investimentos, os bens (imóvel, carro, FGTS…) e as dívidas, sem o app descontar nada sozinho. E enxergar no futuro quando cada parcela acaba.

## 2. Regras
| # | Regra | Confiança | Onde |
|---|---|---|---|
| RN-1 | **Três partes na Carteira** (InvestifyONE): no topo, "💼 Investimentos · 🏠 Bens · 💳 Dívidas", cada uma com o total. Abre em Investimentos; a última escolhida fica guardada no aparelho. | 🟢 (#18) | `viewCarteira()` |
| RN-2 | **Investimentos** = o que a Carteira mostra hoje (filtros, tabela, cartões no celular, investimentos do banco, cotações dos EUA, CSV, "+ Novo investimento"), sem o cartão de bens. | 🟢 feito (3.152) | `viewCarteira()` |
| RN-3 | **Bens** = o cartão "Imóveis, carro e outros bens" que hoje fica no topo da Carteira (sem liquidez: imóvel, carro, FGTS), com "+ Item" e "🏠 Imóveis, carro e outros bens". | 🟢 feito (3.152) | `patrimonio-iliquido.js` |
| RN-4 | **Dívidas** = o cartão "Dívidas e consórcios" (barra de cada dívida, saldo, parcela, "quita em ~", seguro), com "+ Dívida", "Posições do consórcio (CSV)" e "Fatura do cartão Porto". Os Painéis do InvestifyONE e do BudgetONE continuam com o cartão como hoje. | 🟢 feito (3.152) | `dividas.js` |
| RN-5 | **Linha do patrimônio no topo da Carteira**, igual nas três partes: "Patrimônio bruto R$ X (investimentos + bens) · 💳 Dívidas R$ Z (à parte, não descontadas)". | 🟢 feito (3.152) | `viewCarteira()` |
| RN-6 | **Bruto × líquido no gráfico** (também no "Evolução do patrimônio" do Painel do InvestifyONE: P-2 🟢): no gráfico do patrimônio, um botão "Bruto · Líquido". Bruto (o padrão) = o que a pessoa tem; Líquido = bruto − a dívida daquele mês (`Dividas.emMes`). Só aparece quando há dívida cadastrada. A escolha fica guardada no aparelho. | 🟢 (#18) | `viewBFluxo()`, Painel do InvestifyONE |
| RN-6a | **Conserto junto**: desde a 3.150.1 o "Patrimônio de hoje" é bruto, mas a linha do patrimônio mês a mês no Fluxo ainda desconta a dívida (`patrimonio-mes.js` `realDe`). Com a RN-6 a linha passa a ser bruta por padrão; o líquido fica no botão. | 🟢 (bug: dois números diferentes para a mesma coisa) | `patrimonio-mes.js` |
| RN-7 | **Parcelas das dívidas na projeção** (BudgetONE → Projeção): a parcela de cada dívida entra como uma linha própria, "💳 Parcelas de dívidas", em cada ano até o mês em que a dívida acaba (`quitaEm`); depois, zero. O ano em que acaba conta só os meses que faltam. Sem IPCA (a parcela é fixa no contrato). | 🟢 (#18); feito (3.152) | `viewBFuturo()`, `Orcamento.projetar()`, `dividas.js` (`projecao`) |
| RN-7a | **Sem contar duas vezes**: os pagamentos que o app já reconhece como parcela de uma dívida (ligados à dívida, ou consórcio/financiamento com valor a ±3% da parcela) saem da média do grupo deles na projeção, porque passam a estar na linha da RN-7. | 🟢 feito (3.152) | `Orcamento.projetar()`, `dividas.js` (`ehParcelaDeAlguma`) |
| RN-7b | **Previsto do mês** (Painel do BudgetONE, "Projeção do mês" e "Próximos meses"): a parcela de cada dívida entra até o `quitaEm`; se já existe conta fixa para a dívida, conta uma vez só. | 🟢 (dono, 29/Nov/2026, P-1) | `viewBPainel()` |
| RN-7c | **A parcela do consórcio é "quase fixa"** (P-1, ajuste do dono): a previsão usa a parcela MAIS RECENTE vista de cada cota (fatura Porto, extrato ou lançamento ligado). O custo fixo da fatura Porto (seguro da apólice e anuidade) não entra nessa variação. | 🟢 (dono, 29/Nov/2026) | `dividas.js`, `consorcio.js` |
| RN-7d | **Mudou mais de 3%**: o 📥 pergunta "A parcela do consórcio <grupo/cota> mudou de R$ X para R$ Y (+Z%). Usar o valor novo na previsão?" [Usar] [Manter o anterior]. **Sem dado novo há mais de 6 meses**: "A parcela de <cota> continua R$ X?". | 🟢 (dono, 29/Nov/2026) | 📥 (`inbox.grupos`) |
| RN-7e | **Os anos seguintes COM correção anual** (P-3): o % de cada cota vem (1) do reajuste observado no histórico da própria cota (12 meses ou mais); (2) senão, do índice que o app já usa na projeção (IPCA); a tela mostra "parcela corrigida ~Z% ao ano (estimativa)", que a pessoa pode mudar. | 🟢 (dono, 29/Nov/2026, P-3) | `Orcamento.projetar()` |
| RN-8 | Visão da casa: nada disso aparece (dívidas e bens são do cofre reservado, como hoje). | 🟢 | `Escopo` |

## 3. Critérios de aceite (`teste/teste-3152-carteira.js`, dados fictícios; todos passam na 3.152)
| # | Dado | Quando | Então |
|---|---|---|---|
| CA-1 | 2 investimentos, 1 imóvel, 1 consórcio | abro a Carteira | "Investimentos · Bens · Dívidas" com os 3 totais; abre em Investimentos; a tabela de hoje, sem o cartão de bens |
| CA-2 | idem | toco em Bens / Dívidas | o cartão de bens / o cartão de dívidas, com os botões de cada um; volto à Carteira depois e ela abre na última parte |
| CA-3 | idem | olho o topo | "Patrimônio bruto" = investimentos + bens; "Dívidas" à parte; nada descontado |
| CA-4 | patrimônio de 3 meses e uma dívida que caiu de 30 mil para 28 mil | abro o Fluxo | linha bruta (igual ao "Patrimônio de hoje"); toco "Líquido": cada mês menos a dívida daquele mês |
| CA-5 | sem dívida | abro o Fluxo | o botão não aparece |
| CA-6 | consórcio de parcela 1.000 que acaba em ago do ano que vem; 12 parcelas pagas reconhecidas no histórico | abro a Projeção | linha "Parcelas de dívidas": este ano 1.000/mês, ano que vem 8 meses (média 666,67/mês), depois 0; a média do grupo não tem mais essas 12 parcelas |
| CA-7 | idem, em EN e ES | idem | os textos traduzidos |
| CA-8 | visão da casa | abro a Carteira e o Fluxo | sem dívidas nem bens, como hoje |
| CA-9 | personas: uma cota com reajuste observado (12+ meses), uma sem histórico e a fatura Porto com seguro e anuidade fixos | abro a Projeção | a primeira corrigida pelo reajuste dela; a segunda pelo IPCA, com "~Z% ao ano (estimativa)"; o seguro e a anuidade fora da variação |
| CA-10 | a parcela de uma cota sobe 5% na fatura nova | abro o 📥 | "A parcela do consórcio … mudou de R$ X para R$ Y (+5%). Usar o valor novo na previsão?" |
| CA-11 | uma cota sem dado novo há 7 meses | abro o 📥 | "A parcela de … continua R$ X?" |

## 4. Telas
InvestifyONE → Carteira → [💼 Investimentos | 🏠 Bens | 💳 Dívidas]. BudgetONE → Fluxo → gráfico "O que você tem…" → [Bruto | Líquido]. BudgetONE → Projeção → linha "💳 Parcelas de dívidas". EN "Investments · Assets · Debts", "Gross · Net", "Debt instalments"; ES "Inversiones · Bienes · Deudas", "Bruto · Neto", "Cuotas de deudas" (rascunho, revisar).

## 5. Segurança e LGPD
Nada novo sai do aparelho; dívidas e bens continuam no cofre reservado (a visão da casa não vê).

## 6. Perguntas (também em PERGUNTAS.md)
- **P-1, P-2 e P-3: respondidas pelo dono em 29/Nov/2026** (P-1 sim, com a parcela "quase fixa" — RN-7c/7d; P-2 sim; P-3 COM correção anual — RN-7e).
- **P-1** (RN-7b): no Painel do BudgetONE ("Projeção do mês" e "Próximos meses"), a parcela de cada dívida entra como conta certa até acabar? Proposta: sim, a não ser que já exista conta fixa ligada à dívida (aí vale a conta fixa, uma vez só).
- **P-2** (RN-6): o botão Bruto · Líquido também no gráfico "Evolução do patrimônio" do Painel do InvestifyONE? Proposta: sim, nos dois gráficos.
- **P-3** (RN-7): na Projeção, a parcela sem IPCA (fixa no contrato)? O consórcio é corrigido pelo índice dele uma vez por ano; proposta: sem correção na 3.152, e o app avisa "valor de hoje, sem a correção anual do consórcio".

## 7. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 30/Nov/2026 | 3.152.1 | Defeito óbvio (achado nas fotos de custos): a parcela que o RN-7b põe no previsto do mês caía em 'OUTROS' ("❔ Sem grupo" no Fluxo → Por categoria). Agora vai para o grupo da própria dívida: consórcio ou financiamento de imóvel → Habitação, de veículo → Veículo (o bem ligado, o tipo da cota no extrato ou o nome); "outra" no grupo dos pagamentos dela, sem nenhum em Bancários; nunca 'OUTROS'. Caso nas personas (`dividasGrupo`, `teste-personas.js`) | chat principal |
| 29/Nov/2026 | 3.152 | Ajustes das fotos (chat principal): (1) na Projeção, "💳 Parcelas de dívidas" é um agrupamento como os outros — fechado, "N dívidas · corrigidas ~Z%/ano (estimativa)" e um ⓘ (a correção de cada uma e o link "Mudar a correção em Carteira → Dívidas"); ▸ abre uma linha por dívida ("nome · até Mmm/AAAA") com os anos; (2) a coluna "parcial": POR MÊS é a parcela do mês (fixa); POR ANO é o pago este ano + o que falta até dezembro, com a nota; (3) as perguntas da parcela (RN-7d) vão para o grupo de ação "💳 Dívidas e parcelas" do 📥, nunca para "Avisos do app" (só informação). Caso nas personas (`teste-personas.js`) | chat principal |
| 29/Nov/2026 | 3.152 | Feita. Detalhes do desenho: (a) a parcela do mês de hoje conta no "este ano" quando ainda não chegou; (b) a conta fixa que vale no lugar da parcela (RN-7b) é a ligada à dívida (`dividaId`) ou a do mesmo tipo (consórcio/financiamento) com a parcela a ±3% — inclusive a que o app criou sozinho pelos pagamentos de todo mês; (c) a correção anual (RN-7e) que a pessoa escreve fica na dívida ("Correção anual da parcela (%)", vazio = o app estima); (d) a parcela "quase fixa" (RN-7c) troca sozinha até 3%; o 📥 pergunta acima disso (RN-7d) e quando não há dado novo há mais de 6 meses; (e) as fotos do mês tiradas entre a 3.73 e a 3.150 já vinham sem a dívida (não dá para separar) | chat principal |
| 29/Nov/2026 | 3.152 | Respostas do dono: P-1 🟢 com ajuste (RN-7b a RN-7d), P-2 🟢, P-3 🟢 com correção anual (RN-7e); CA-9 a CA-11 nas personas; a 3.152 vem depois da consolidada | dono, pelo chat principal |
| 29/Nov/2026 | 3.152 | Ficha nasce: o desenho das regras RN-11 (d), RN-24 e RN-26 de custos-e-categorias (resposta #18), mais o conserto RN-6a e as perguntas P-1 a P-3 | dono, pelo chat principal |

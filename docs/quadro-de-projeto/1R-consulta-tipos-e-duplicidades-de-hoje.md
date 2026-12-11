<!-- Fonte do quadro de projeto do MoneyTRIO. Página do quadro: R · Consulta: tipos e duplicidades de hoje -->

← [Índice do esquema de dados](1-esquema-de-dados.md)

# MoneyTRIO: tipos, categorias e duplicidades

Para consulta: as listas de tipos que o app usa hoje (versão 3.155) e os dez casos em que a mesma coisa mora em mais de um lugar (não é a proposta; a proposta está nas páginas A a N). É a matéria-prima para decidir o modelo do app novo: o que vira uma coisa só, o que ganha lista de fábrica e o que continua livre.

## Grupos de categoria

## Tipo de lançamento

| Grupo | Tipo de lançamento |
| --- | --- |
| Renda | entrada |
| Habitação | saída |
| Dependentes | saída |
| Saúde | saída |
| Veículo | saída |
| Transporte | saída |
| Lazer | saída |
| Pessoal | saída |
| Bancários | saída |
| Investimento | aplicação |
| Sem grupo | saída |

| Tipo | Como o app sabe | Entra nas somas? |
| --- | --- | --- |
| Saída | grupo de gasto | sim |
| Entrada | só o grupo Renda | sim |
| Aplicação | grupo Investimento | à parte |
| Transferência | entre contas da família | não |
| Estorno | marca e valor negativo | sim, diminuindo |
| Resgate | marca no lançamento | à parte |

**Não existe um campo “tipo” no lançamento:** o tipo vem do grupo da categoria. E as categorias dentro de cada grupo não têm lista de fábrica: nascem dos lançamentos, dos compromissos e do que a pessoa cria.

## A mesma coisa em mais de um lugar

| O quê | Onde mora hoje |
| --- | --- |
| Salário | compromisso com dados de salário · vínculo de trabalho · lançamentos “Salário” |
| Viagem | viagens · eventos do previsto · viagens longas · viagens do RachAÍ |
| Carro | centro de custo (Meus veículos) · bem (Patrimônio) |
| Conta bancária | cadastro do banco · saldos do banco conectado · texto solto no lançamento · conta do cartão · contas da empresa |
| Fatura do cartão | calculada · lista de faturas · campo no saldo do banco |
| Pessoa | cadastro · nome digitado como texto |
| Precisa conferir | 6 marcas diferentes, mais estados próprios em 5 listas |
| Aplicação | lançamento no BudgetONE · movimentação no InvestifyONE, sem ligação entre os dois |
| Plano de saúde | plano · benefício do salário · compromisso |
| Como pagou | duas listas, a antiga e a nova |

---

*Ao lado, na coluna da direita do quadro:*

## De onde veio o lançamento

| Origem | Porta de entrada |
| --- | --- |
| manual | digitado no botão “+” |
| robô | banco conectado (Open Finance) |
| extrato ou planilha | arquivo OFX, CSV, XLSX ou PDF |
| canhoto | foto de nota, cupom ou recibo |
| print | print ou texto colado |
| e-mail | comprovante, depois que a pessoa confirma |
| contrato | contrato, boleto ou apólice |
| declaração | declaração e documentos do IR |
| RachAÍ | divisão de conta |
| compromisso | gerado por uma conta fixa |

## Outras listas de tipos

## Perguntas em aberto

| Lista | Valores |
| --- | --- |
| Como pagou (12) | crédito, débito, Pix, transferência, boleto, boleto agendado, débito automático, tarifa, resgate, espécie, vale, outra |
| Situação do vencimento (8) | pendente, agendado, automático, pago, confirmado, atrasado, cancelado, sem confirmação |
| Tipo de conta (4) | conta, poupança, cartão, investimento |
| Tipo de bem (6) | imóvel, carro, FGTS, previdência bloqueada, participação, outro |
| Tipo de dívida (3) | consórcio, financiamento, outro |
| Tipo de renda (4) | carteira (CLT), pró-labore, PJ, outro |
| Classe de ativo | 14 tipos em 9 classes |
| O que o leitor reconhece (10) | posições, nota ou recibo, extrato, FGTS, informe, declaração, imóvel, print, apólice, outro |
| Pendências (15 grupos) | no app novo viram 5: Urgente, Conferir, Falta documento, A receber, Avisos |

Conta bancária vira uma coisa só (banco, conta e saldo juntos)?

> **Recomendação:** Sim: uma conta por banco, com o saldo dentro
>
> **Resposta do dono:** (em branco)

Viagem vira uma lista só, usada pelo BudgetONE e pelo RachAÍ?

> **Recomendação:** Sim
>
> **Resposta do dono:** (em branco)

Categorias ganham lista de fábrica ou continuam nascendo dos lançamentos?

> **Recomendação:** Lista de fábrica, que a pessoa pode ajustar
>
> **Resposta do dono:** (em branco)

A aplicação no BudgetONE e a movimentação no InvestifyONE passam a ser ligadas?

> **Recomendação:** Sim: uma aponta para a outra
>
> **Resposta do dono:** (em branco)

“Precisa conferir” vira uma marca só, com uma fila só?

> **Recomendação:** Sim: a fila “A conferir”
>
> **Resposta do dono:** (em branco)

<!-- Fonte do quadro de projeto do MoneyTRIO. Página do quadro: K · Investimento e patrimônio -->

← [Índice do esquema de dados](1-esquema-de-dados.md)

# K · Investimento e patrimônio

A carteira (InvestifyONE) e o patrimônio. No alto, como o app trata hoje a aplicação e o resgate: é o assunto que você disse que vai revisar, e aqui ficam só os fatos. Tamanho e acesso de cada tabela: [O · Tamanho e acesso](1O-tamanho-e-acesso.md).

**Legenda das cores:** cinza = Fica como está · laranja = Hoje em mais de um lugar: vira um só · verde = Falta hoje, ou está escondido no código · roxo = Sai, ou a decidir

**Aplicação e resgate: como é hoje (só os fatos)**

1. O lançamento na categoria Investimento não é uma saída. É um terceiro tipo: aplicação.

2. A conta do mês é: sobra = entradas − saídas − aplicações. O app também mostra a “sobra antes de investir” = entradas − saídas.

3. O resgate é guardado com valor negativo dentro das aplicações. Por isso o total de aplicações já é o líquido: aplicado menos resgatado.

4. Orçamento, custo de vida e sazonalidade olham só as saídas; a aplicação não entra.

5. O que falta: o lançamento da aplicação e a movimentação da carteira não se conhecem. Nenhum guarda o id do outro, e digitar uma aplicação no BudgetONE não cria nada no InvestifyONE.

6. No formulário à mão não encontrei como marcar um resgate; só o banco conectado marca.

É o assunto que você disse que vai revisar. Aqui ficam só os fatos, para a conversa começar deles.

## Investimento e patrimônio: 8 tabelas

| Tabela | Hoje no código (3.155) | O que achei | Proposta |
| --- | --- | --- | --- |
| **ATIVO**: cada item da carteira | Lista `posicoes`, uns 35 campos. Aponta para pessoa (dono). | A instituição é texto. Não tem “criado em”. O valor de hoje e a taxa aparecem duas vezes. O indexador é gravado “CDI” à mão e “cdi” pelo importador e pelo banco; a conta do rendimento só entende a forma em maiúsculas. | Instituição →; “de onde veio” como campo; histórico de valor como tabela filha; indexador numa lista só |
| **MOVIMENTAÇÃO**: compra, venda, aplicação, resgate, provento | Lista `movimentos`: 12 tipos; aponta para ativo →. | Copia o código e a instituição do ativo. Não aponta para o lançamento que tirou o dinheiro da conta. | Ganha lançamento → |
| **META** | Lista `metas`: nome, alvo, prazo. | O id tem o mesmo formato do id de ativo. | Fica |
| **AGENDA**: resgates e aplicações programados | Lista `agenda`, sem id. | A moeda é sempre real. | Fica, com id |
| **COTAÇÕES** | Só no aparelho; não vão para a nuvem. | — | Fica |
| **BEM**: imóvel, carro, FGTS, previdência, empresa | Lista `patrimonio_iliquido`. Dentro: financiamento, aluguel, dados do carro, lançamentos do FGTS. Aponta para pessoas (donos). | A ligação com a dívida é guardada nos dois lados; apagar o bem deixa a dívida solta. Sem “criado em”. | Uma ligação só (dívida → bem); o resto fica |
| **DÍVIDA**: financiamento, consórcio | Lista `dividas`. Aponta para bem → e comprovante →. | O saldo repete o último ponto do histórico. As parcelas pagas são uma lista dentro. | Histórico e parcelas viram tabelas filhas; instituição → |
| **FOTO DO PATRIMÔNIO** | Duas listas: uma por dia (`fotos`, sem id) e uma por mês (`patrimonio_mes`). | As fotos antigas não dizem se já descontavam a dívida. | Vira uma só, dizendo o que foi contado |

## Perguntas em aberto

Quando alguém registra uma aplicação no BudgetONE, o app deve criar a movimentação no InvestifyONE (e o contrário)?

> **Recomendação:** Sim, e uma chave liga os dois; fecha na sua revisão de investimento
>
> **Resposta do dono:** (em branco)

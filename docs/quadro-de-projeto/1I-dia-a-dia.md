<!-- Fonte do quadro de projeto do MoneyTRIO. Página do quadro: I · Dia a dia -->

← [Índice do esquema de dados](1-esquema-de-dados.md)

# I · Dia a dia

As tabelas do uso de todo dia, uma por linha. As colunas “Hoje no código” e “O que achei” são fatos; a coluna “Proposta” é a minha sugestão. O campo a campo de cada uma eu abro quando você escolher por onde começar. Tamanho e acesso de cada tabela: [O · Tamanho e acesso](1O-tamanho-e-acesso.md).

**Legenda das cores:** cinza = Fica como está · laranja = Hoje em mais de um lugar: vira um só · verde = Falta hoje, ou está escondido no código · roxo = Sai, ou a decidir

## Dia a dia: 11 tabelas

| Tabela | Hoje no código (3.155) | O que achei | Proposta |
| --- | --- | --- | --- |
| **COMPROMISSO**: conta fixa, assinatura, aluguel, salário | Lista `recorrentes`, com mais de 60 campos. Dentro dela moram o salário inteiro (bruto, INSS, IR, holerite), a renda, o benefício, o deslocamento e as regras de visita. | Conta e cartão estão escritos em texto, não pelo id. O tipo (entrada ou saída) repete o da categoria. Assinatura, agendamento e boleto são listas à parte que usam o mesmo id. | Fica só o que é do compromisso: o quê, quanto, quando, quem, conta →, cartão →, subcategoria →. O histórico de valores vira tabela filha |
| **VENCIMENTO**: cada mês de um compromisso | Lista `pagamentos`, sem id: o app acha pelo par “compromisso + data”. Guarda situação (8 opções), valor, pago em, lançamento →. | Há 3 listas de situação diferentes no código. O “débito que não caiu” fica solto nas configurações. | Ganha id e uma lista só de situações. Do Sure: uma terceira camada diz qual lançamento pagou qual vencimento, e quanto (permite pagamento parcial) |
| **ORÇAMENTO** | Lista `orcamentos`. O id é o texto “CATEGORIA\|subcategoria”; guarda só o limite. | Não tem mês: o limite é o mesmo para sempre. Renomear a subcategoria muda o id. | Aponta para subcategoria → pelo id. Por mês: ver a pergunta abaixo |
| **A RECEBER**: estorno, reembolso, restituição | Lista `a_receber`, uns 20 campos. Aponta para cartão, conta, lançamento e comprovante. | Quem deve é texto. Os recebimentos são uma lista dentro do registro. | Fica; quem deve aponta para ESTABELECIMENTO →; recebimentos viram tabela filha |
| **COMPROVANTE**: nota, recibo, boleto, fatura | Lista `comprovantes`, uns 40 campos, com os itens da compra dentro. Liga ao lançamento por 6 campos diferentes. | O campo `compraId` aqui aponta para outro comprovante; no lançamento, o mesmo nome aponta para a compra parcelada. | Fica; cada chave com um nome só; os itens viram tabela filha |
| **COMPRA PARCELADA** | Lista `compras_parceladas`: a compra inteira e a lista das parcelas. | No lançamento, “parcela 3 de 10” não é campo: o app lê do texto da descrição. | O lançamento ganha os campos “parcela nº” e “de quantas” |
| **PRÉ-AUTORIZAÇÃO**: compra pendente no cartão | Lista `cartao_pendentes`: uma cópia inteira de um lançamento, mais a situação (pendente, cobrado, liberado, tirado). | É o mesmo dado do lançamento, guardado duas vezes. | Vira um lançamento com situação “pendente”: ver a pergunta abaixo |
| **TRANSFERÊNCIA**: entre contas, pagamento de fatura | Lista `transferencias` (o que o banco manda) e lançamentos marcados como “entre contas”. | O app descobre pelo texto (PIX, TED e o nome de alguém da casa) e casa os dois lados por valor, banco e data. Não há conta de origem nem de destino. | Do Sure: dois lançamentos (sai de uma conta, entra na outra) ligados por uma linha de TRANSFERÊNCIA; guarda também o “não é transferência” |
| **ESTABELECIMENTO**: a loja, o prestador | Não existe como tabela. Existe a lista `profissionais` (médico, escola), com categoria e pessoa padrão. | É um texto montado na hora (o CNPJ ou a descrição limpa). Sete listas soltas nas configurações guardam o que o app aprendeu sobre cada um. | Vira tabela, com o que o app aprendeu como campos. Detalhe na página M |
| **ARQUIVO** | Lista `arquivos`. O tipo não tem lista fechada. | “Ligado a” é um texto livre, não um id. | “Ligado a” vira chave → |
| **IMPORTAÇÃO** | Lista `importacoes`: o que cada lote criou e alterou, para poder desfazer. | Há três jeitos de não importar duas vezes: esta lista, a lista `extratos` dos investimentos (sem id) e a “impressão digital” dos documentos do IR. | Vira um só |

## Perguntas em aberto

Pré-autorização (compra pendente no cartão): hoje é uma lista à parte, com uma cópia do lançamento. Vira um lançamento comum com a situação “pendente”?

> **Recomendação:** Sim
>
> **Resposta do dono:** (em branco)

Orçamento: hoje é um limite fixo por subcategoria, sem mês. O Sure guarda um orçamento por mês e deixa a sobra passar para o mês seguinte. Quer o orçamento por mês?

> **Recomendação:** Sim, por mês; a sobra que passa de um mês para o outro fica para depois
>
> **Resposta do dono:** (em branco)

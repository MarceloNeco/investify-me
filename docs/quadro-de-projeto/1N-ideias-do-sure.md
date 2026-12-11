<!-- Fonte do quadro de projeto do MoneyTRIO. Página do quadro: N · Ideias do Sure -->

← [Índice do esquema de dados](1-esquema-de-dados.md)

# N · Ideias do Sure

As boas práticas de modelo de dados do Sure, comparadas com o MoneyTRIO de hoje. Do Sure eu trago só as ideias: nada de código, de lista de categorias ou de texto dele. Das 19 ideias, proponho adotar 13, duas já existem, e quatro dependem de você. A pesquisa completa está no repositório, em docs/pesquisa/2026-12-09-sure-e-mercado (README e anexo 1, seção 2).

**Legenda das cores:** cinza = Já existe: fica · laranja = Adoto, juntando o que hoje está em mais de um lugar · verde = Adoto: falta hoje · roxo = A decidir

## Sure × MoneyTRIO

| Ideia do Sure | Hoje no MoneyTRIO | O que proponho |
| --- | --- | --- |
| **Conta com tipo**, e cada tipo com os seus campos | A conta está em 5 lugares; cartão e investimento estão misturados na lista de saldos. | Adoto: CONTA comum, mais CARTÃO e os campos de cada tipo (páginas F e G) |
| **Um livro só de lançamentos**, com 3 naturezas: transação, acerto de saldo, operação de investimento | São três listas que não se conhecem: lançamentos, acertos de saldo e movimentações. | Adoto em parte: as tabelas continuam separadas, mas ligadas por chave. Fecha na sua revisão |
| **Entrada ou saída não vem da categoria**: a mesma categoria aceita as duas (Saúde com o reembolso do plano) | O tipo vem da categoria: cada uma é só entrada, só saída ou só aplicação. | Adoto: campo “tipo” no lançamento. Diferença: o Sure usa o sinal do valor; proponho valor sempre positivo e o tipo escrito |
| **O tipo decide o que conta no orçamento**: normal, transferência, pagamento de fatura, parcela de empréstimo, aporte, pontual | Transferência e pagamento de fatura são deduzidos pelo texto; “pontual” existe como frequência. | Adoto. No Sure, “aporte conta como gasto?” é uma escolha da família: é a sua dúvida do investimento |
| **Transferência como par**: dois lançamentos ligados, e o “não é transferência” fica guardado | Casa por valor, banco e data, na hora; sem conta de origem e de destino. | Adoto |
| **Saldo guardado por dia**, por conta | Lista dentro da conta, só 90 dias. | Adoto: SALDO DO DIA (página F) |
| **Campo travado**: o que você editou, o banco e as regras não mudam | Não existe. | Adoto |
| **Quem preencheu**: você, uma regra, a IA ou o banco | Existe para o lançamento inteiro (`origem`), não para a categoria. | Adoto: “quem classificou” no lançamento |
| **Compromisso em 3 camadas**: a série, cada vencimento, e qual lançamento pagou | Duas camadas, e a segunda sem id. | Adoto (página I) |
| **Chave do banco** em cada lançamento, para nunca duplicar | Só no que vem do banco conectado; no resto, o app compara data, valor e descrição. | Adoto: campos “id no banco” e “de onde veio” |
| **Estabelecimento como tabela**, separando os da família e os que o banco informa | Não existe. | Adoto |
| **Regras**: condições → ações, em ordem, com prévia antes de aplicar | Regras espalhadas em vários lugares do código. | Adoto: REGRA DE CATEGORIA (página C) |
| **Categorias em 2 níveis**, com cor, ícone, juntar e apagar com substituição | Onze fixas no código e subcategorias em texto. | Adoto (página C) |
| **Dividir um lançamento** em partes, com categorias diferentes | Existe, guardado dentro do lançamento. | Fica, como tabela filha |
| **Importação com desfazer** | Existe. | Fica |
| **Moeda sempre junto do valor** | Existe em ativo, saldo e movimentação; o lançamento não tem campo de moeda. | A decidir: ver a pergunta abaixo |
| **Orçamento por mês**, com a sobra passando para o mês seguinte | Um limite fixo, sem mês. | A decidir: pergunta na página I |
| **Etiquetas** livres nos lançamentos | Não existe; viagem e veículo fazem um papel parecido. | Não proponho agora: ver a pergunta abaixo |
| **Papéis e compartilhamento por conta** | Chefe, responsável e criança; “da casa” ou “reservado” por registro. | A decidir: perguntas nas páginas E e F |

## Perguntas em aberto

Etiquetas livres nos lançamentos (como “reforma”, “festa”), além da categoria: quer?

> **Recomendação:** Não agora: é função nova, e a viagem e o veículo já cobrem os casos de hoje
>
> **Resposta do dono:** (em branco)

Lançamento em outra moeda (compra em dólar no cartão): guardar a moeda e o valor original, além do valor em reais?

> **Recomendação:** Sim: dois campos a mais, vazios quando a compra é em reais
>
> **Resposta do dono:** (em branco)

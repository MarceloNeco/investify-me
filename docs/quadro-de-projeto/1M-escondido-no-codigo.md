<!-- Fonte do quadro de projeto do MoneyTRIO. Página do quadro: M · Escondido no código -->

← [Índice do esquema de dados](1-esquema-de-dados.md)

# M · Escondido no código

O que hoje não é campo nem tabela: está escrito no código, solto nas configurações, ou é adivinhado pelo texto. São coisas que o app já sabe ou já faz; no esquema novo, cada uma ganha lugar próprio.

**Legenda das cores:** cinza = Fica como está · laranja = Hoje em mais de um lugar: vira um só · verde = Falta hoje, ou está escondido no código · roxo = Sai, ou a decidir

## Os 16 maiores achados

| O quê | Como é hoje (fato) | Vira |
| --- | --- | --- |
| 1. **Estabelecimento**: a loja, o prestador | Não existe. É um texto montado na hora (o CNPJ, ou a descrição limpa). Sete listas soltas nas configurações guardam o que o app aprendeu sobre cada um: categoria de costume, se é viagem, de qual veículo, como dividir, apelido, se é frequente. | Tabela ESTABELECIMENTO, com tudo isso como campos |
| 2. **Categoria e subcategoria** | As 11 categorias são uma lista escrita no código. A subcategoria é um texto dentro de cada lançamento: renomear é trocar o texto em todos, e há uma lista de “nomes antigos” para não perder nada. | Tabelas CATEGORIA e SUBCATEGORIA (página C) |
| 3. **Tipo do lançamento** | Não é gravado. Sai da categoria, do sinal do valor e de uma busca por palavras na descrição (“PIX”, “TED”, “pagamento de fatura”). | Campo “tipo” (página B) |
| 4. **Conta** | No lançamento e no compromisso, a conta é o nome do banco escrito em texto. | conta → pelo id (página F) |
| 5. **Pessoa** | Seis campos guardam a pessoa duas vezes, em texto e em id: quem pagou, para quem, pagador, contato, titular e quem usa. | Só o id |
| 6. **Forma de pagamento** | Duas listas (uma antiga com 7, uma nova com 12). Quando falta, o app adivinha pela descrição. | Uma lista só; campo sempre preenchido |
| 7. **Vencimento** | Não tem id: é achado por “compromisso + data”. Boleto, agendamento e “débito que não caiu” ficam em outros lugares, pendurados nesse par. | Ganha id e junta os três |
| 8. **Banco e instituição** | A lista de bancos existe em 5 versões diferentes no código (com 27, 23, 15, 32 e 14 nomes), fora as corretoras que você cadastrou e as listas de seguradoras e de operadoras de saúde. | Uma tabela INSTITUIÇÃO |
| 9. **Salário** | Mora dentro do compromisso e, de novo, solto nas configurações. | Tabela SALÁRIO (página J) |
| 10. **Históricos** | O valor do compromisso, o saldo da conta e o saldo da dívida ao longo do tempo são listas dentro do registro, algumas com corte (90 dias, 300 pontos). | Tabelas filhas, sem corte |
| 11. **Final do cartão** | Lista dentro do cartão; a resposta “de qual cartão é este final” fica nas configurações. | Tabela FINAL DO CARTÃO (página G) |
| 12. **Empresa (PJ)** | O app descobre que um lançamento é da empresa de quatro jeitos, todos por texto: uma sigla, o nome da conta, a categoria e o começo do id. | conta → empresa e lançamento → empresa |
| 13. **Parcela** | “3 de 10” é lido do texto da descrição. | Campos “parcela nº” e “de quantas” |
| 14. **“Não perguntar de novo”** | Mais de 10 listas soltas, uma para cada sugestão que você recusou: não é viagem, não é a mesma pessoa, não é repetido, não é meu cartão, não é minha empresa… | Uma tabela só: RESPOSTA GUARDADA (o quê, sobre o quê, quando) |
| 15. **Listas repetidas** | Três listas de situação do pagamento, duas de tipo de bem, duas de bandeira. | Uma de cada |
| 16. **Imposto e feriados** | As faixas de INSS e de IR e os feriados estão escritos no código, por data. | Tabela com data de validade: muda sem mexer no código |

## Listas escritas no código

Nem toda lista precisa virar tabela. O que a pessoa nunca edita pode continuar fixo, desde que exista uma lista só e os registros apontem para ela pelo código. Vira tabela o que a família muda, ou o que muda com o tempo.

| Lista | Como é hoje | Vira |
| --- | --- | --- |
| Categorias (11) | Nome, ícone, cor, tipo (entrada, saída, aplicação) e o índice de inflação de cada uma. | Tabela CATEGORIA |
| Frequências (7) | De diário a pontual; “fixo” é uma segunda lista. | Lista fixa, uma só; sai do lançamento (página B) |
| Formas de pagamento (12 + 7 antigas) | Cada uma diz se pede cartão ou banco. | Lista fixa, uma só |
| Bancos, corretoras, seguradoras, operadoras | Cinco listas de bancos e várias de nomes para reconhecer no texto. | Tabela INSTITUIÇÃO |
| Bandeiras (7) | Duas listas. | Lista fixa, uma só |
| Tipos de ativo (14) e classes (9) | Com moeda, risco e retorno sugerido de cada tipo. | Lista fixa |
| Tipos de movimentação (12) | Com sinal e efeito no caixa. | Lista fixa |
| Situações do pagamento | Três listas, com 8, 6 e 3 itens. | Lista fixa, uma só |
| Tipos de benefício (15), de renda (10), de documento (16), de bem (6), de dívida (3), de seguro (4) | Cada um numa lista; o de bem, em duas. | Listas fixas, uma de cada |
| Relações de pessoa (14) | Onze delas trazem a categoria junto (diarista → Habitação). | A relação fica; a categoria vai para REGRA DE CATEGORIA |
| Regras de classificação | Espalhadas: 22 regras por palavra para compromissos, 14 por tipo de loja, 17 para a empresa, as terapias, as despesas de veículo. | Todas viram linhas de REGRA DE CATEGORIA |
| Faixas de INSS e IR; feriados | No código, por data. | Tabelas com data de validade |

## Guardado nas configurações, mas é dado

| O quê | Como é hoje | Vira |
| --- | --- | --- |
| A conta que paga a fatura de cada cartão | Lista solta, cartão → conta. | Campo do CARTÃO (página G) |
| “Quem sou eu” na família | Par login → pessoa. | Campo do ACESSO (página E) |
| Consumo, preço do litro e tanque | Um valor só, para todos os carros. | Campos do VEÍCULO |
| Salário bruto, líquido e dependentes | Números soltos, repetindo o compromisso. | Tabela SALÁRIO |
| Perfil do investidor e alvo da carteira | Respostas, resultado e percentuais, um só para a família. | Tabela PERFIL DO INVESTIDOR, por pessoa |
| Corretoras criadas e favoritas | Listas por nome. | Tabela INSTITUIÇÃO |
| Cidade, estado e feriados locais | Soltos. | Campos da FAMÍLIA; tabela FERIADO |
| Números da empresa (pró-labore, faturamento, contador) | Soltos. | Campos da EMPRESA |
| O que pode continuar nas configurações | Preferências de tela (tema, idioma, moeda, modo de cada tela), chaves técnicas e marcas de migração. | Fica |

## Perguntas em aberto

Listas que a pessoa nunca edita (frequência, forma de pagamento, tipo de ativo) continuam fixas no código, uma de cada?

> **Recomendação:** Sim; viram tabela só as que a família muda ou que mudam com o tempo
>
> **Resposta do dono:** (em branco)

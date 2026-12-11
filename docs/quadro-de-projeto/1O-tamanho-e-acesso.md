<!-- Fonte do quadro de projeto do MoneyTRIO. Página do quadro: O · Tamanho e acesso -->

← [Índice do esquema de dados](1-esquema-de-dados.md)

# O · Tamanho e acesso

**Como é hoje (fato, versão 3.155).** Na nuvem, tudo fica numa tabela só (`money_docs`): uma linha para cada lançamento, conta, posição e assim por diante, fechada com a chave da família antes de sair do aparelho. O servidor guarda, mas não consegue ler. Por isso ele também não consegue filtrar: o app baixa as linhas da família (de 1.000 em 1.000; depois, só o que mudou), guarda uma cópia fechada no aparelho, e toda tela filtra ali. Quem entra: o chefe e os responsáveis veem tudo; quem o chefe libera com a visão “só a casa” vê só o que é da casa.

**Os números são estimativa minha**, para uma família de 4 pessoas, com 2 rendas, 4 contas e 3 cartões, e os bancos conectados. “Hoje” é essa família com 1 ano de uso. Dá para trocar por números de verdade com uma contagem na nuvem (só conta as linhas, sem abrir nenhuma), se você autorizar. O total do app é o número da tabela vezes o número de famílias.

**Acesso (proposta de partida).** Linha a linha: cada linha é “da casa” (vê quem entra no app da família) ou “reservada” (só quem vê tudo). Sempre reservada: só quem vê tudo. Segue a mãe: vale o acesso da linha a que pertence (o saldo segue a conta, o final segue o cartão). Cadastro da casa: todos veem, só quem vê tudo muda. Da plataforma: igual para todas as famílias; a família só lê. Onde não diz outra coisa, quem vê pode mudar.

**Dado de pessoa.** Nas páginas B, C, E, F e G cada campo diz “sim” ou “não”. Sim: o campo identifica alguém ou revela algo da vida dela (nome, e-mail, documento, quanto ganha, o que comprou, com quem). Não: serve só para o app se organizar (id, data de criação, ordem, cor). Saúde (a categoria Saúde, as deduções médicas, o “para quem”) é dado sensível pela LGPD e pede cuidado maior.

**Nenhum dado de hoje some.** Na passagem para o app novo, cada lista de hoje é levada para a tabela nova: a coluna “Hoje no código” de cada página diz de onde ela vem. O campo que sai de uma tabela diz, na coluna “Situação”, para onde vai.

## As 47 tabelas

| Tabela | Hoje, 1 família | Em 3 anos, 1 família | Acesso (proposta) | Página |
| --- | --- | --- | --- | --- |
| **ACESSO À FAMÍLIA** | 2 | 3 | Da plataforma SolverONE: o chefe define | [E](1E-pessoa-e-acesso.md) |
| **AGENDA de resgates** | 5 | 15 | Sempre reservada | [K](1K-investimento-e-patrimonio.md) |
| **A RECEBER** | 10 | 40 | Linha a linha | [I](1I-dia-a-dia.md) |
| **ARQUIVO** | 240 | 960 | Segue a mãe (o lançamento ou o documento) | [I](1I-dia-a-dia.md) |
| **ATIVO (a carteira)** | 20 | 35 | Sempre reservada | [K](1K-investimento-e-patrimonio.md) |
| **BEM (imóvel, carro, FGTS)** | 4 | 6 | Linha a linha | [K](1K-investimento-e-patrimonio.md) |
| **BENEFÍCIO** | 4 | 8 | Sempre reservada | [J](1J-trabalho-viagem-e-veiculo.md) |
| **CARTÃO** | 3 | 5 | Linha a linha | [G](1G-cartao-e-finais.md) |
| **CATEGORIA** | 12 | 14 | Cadastro da casa; as de fábrica ninguém muda | [C](1C-categoria-e-subcategoria.md) |
| **COMPRA PARCELADA** | 15 | 60 | Linha a linha | [I](1I-dia-a-dia.md) |
| **COMPROMISSO** | 30 | 45 | Linha a linha | [I](1I-dia-a-dia.md) |
| **COMPROVANTE** | 180 | 720 | Linha a linha (nasce reservado) | [I](1I-dia-a-dia.md) |
| **CONEXÃO COM O BANCO** | 3 | 5 | Sempre reservada | [F](1F-conta-conexao-e-saldo.md) |
| **CONTA** | 5 | 8 | Linha a linha | [F](1F-conta-conexao-e-saldo.md) |
| **CONTAS DA EMPRESA** | 50 | 200 | Sempre reservada | [L](1L-imposto-de-renda-e-empresa.md) |
| **COTAÇÕES** | 5.000, só no aparelho | 20.000, só no aparelho | Da plataforma: ninguém muda à mão | [K](1K-investimento-e-patrimonio.md) |
| **DECLARAÇÃO DO IR** | 2 | 8 | Sempre reservada | [L](1L-imposto-de-renda-e-empresa.md) |
| **DEDUÇÕES** | 40 | 160 | Sempre reservada | [L](1L-imposto-de-renda-e-empresa.md) |
| **DÍVIDA** | 2 | 4 | Sempre reservada | [K](1K-investimento-e-patrimonio.md) |
| **DOCUMENTO DO IR** | 30 | 120 | Sempre reservada | [L](1L-imposto-de-renda-e-empresa.md) |
| **EMPRESA (PJ)** | 1 | 1 | Sempre reservada | [L](1L-imposto-de-renda-e-empresa.md) |
| **ESTABELECIMENTO** | 150 | 400 | Cadastro da casa | [I](1I-dia-a-dia.md) |
| **FINAL DO CARTÃO** | 6 | 15 | Segue a mãe (o cartão) | [G](1G-cartao-e-finais.md) |
| **FOTO DO PATRIMÔNIO** | 365 | 1.460 | Sempre reservada | [K](1K-investimento-e-patrimonio.md) |
| **IMPORTAÇÃO** | 120 | 480 | Sempre reservada | [I](1I-dia-a-dia.md) |
| **INSTITUIÇÃO (bancos, corretoras)** | 300, uma lista só | 300, uma lista só | Da plataforma | [M](1M-escondido-no-codigo.md) |
| **LANÇAMENTO** | 3.000 | 12.000 | Linha a linha | [B](1B-lancamento.md) |
| **LUGARES e TRAJETOS** | 10 | 20 | Linha a linha | [J](1J-trabalho-viagem-e-veiculo.md) |
| **META** | 3 | 6 | Sempre reservada | [K](1K-investimento-e-patrimonio.md) |
| **MOVIMENTAÇÃO** | 120 | 480 | Sempre reservada | [K](1K-investimento-e-patrimonio.md) |
| **ORÇAMENTO** | 30 | 60 | Linha a linha | [I](1I-dia-a-dia.md) |
| **PERFIL DO INVESTIDOR** | 2 | 2 | Sempre reservada | [M](1M-escondido-no-codigo.md) |
| **PESSOA** | 8 | 12 | Cadastro da casa | [E](1E-pessoa-e-acesso.md) |
| **PESSOAL × EMPRESA** | 12 | 48 | Sempre reservada | [L](1L-imposto-de-renda-e-empresa.md) |
| **PRÉ-AUTORIZAÇÃO** | 60 | 240 | Linha a linha | [I](1I-dia-a-dia.md) |
| **PROCESSO DO IR** | 1 | 3 | Sempre reservada | [L](1L-imposto-de-renda-e-empresa.md) |
| **RACHAÍ (a mesa)** | 6 | 24 | Linha a linha | [J](1J-trabalho-viagem-e-veiculo.md) |
| **REGRA DE CATEGORIA** | 80 | 250 | Sempre reservada | [C](1C-categoria-e-subcategoria.md) |
| **RESPOSTA GUARDADA** | 30 | 100 | Sempre reservada | [M](1M-escondido-no-codigo.md) |
| **SALÁRIO** | 6 | 15 | Sempre reservada | [J](1J-trabalho-viagem-e-veiculo.md) |
| **SALDO DO DIA** | 360, dentro da conta | 5.800 | Segue a mãe (a conta); ninguém muda à mão | [F](1F-conta-conexao-e-saldo.md) |
| **SUBCATEGORIA** | 80 | 110 | Cadastro da casa | [C](1C-categoria-e-subcategoria.md) |
| **TRANSFERÊNCIA** | 120 | 480 | Linha a linha | [I](1I-dia-a-dia.md) |
| **VEÍCULO** | 2 | 3 | Linha a linha | [J](1J-trabalho-viagem-e-veiculo.md) |
| **VENCIMENTO** | 300 | 1.200 | Segue a mãe (o compromisso) | [I](1I-dia-a-dia.md) |
| **VIAGEM** | 3 | 12 | Linha a linha | [J](1J-trabalho-viagem-e-veiculo.md) |
| **VÍNCULO DE TRABALHO** | 2 | 4 | Sempre reservada | [J](1J-trabalho-viagem-e-veiculo.md) |

Somando, uma família guarda cerca de 5.200 linhas hoje e 26.000 em 3 anos (sem contar as cotações, que ficam só no aparelho). A maior é LANÇAMENTO, com quase metade do total em 3 anos; depois vêm SALDO DO DIA, FOTO DO PATRIMÔNIO e VENCIMENTO. Com 1.000 famílias, seriam cerca de 26 milhões de linhas em 3 anos, 12 milhões só de lançamentos.

## Perguntas em aberto

Os dados continuam fechados com a chave da família, de modo que o servidor guarda mas não lê? Como é hoje: sim, e por isso o app baixa tudo e filtra no aparelho. Se continuar assim, a regra “nenhuma tela busca a tabela inteira” vale para a cópia do aparelho, e a nuvem manda só o que mudou. Se o servidor puder ler, ele mesmo filtra, mas a família perde essa proteção.

> **Recomendação:** Sim, continuam fechados. Ficam abertos só os campos que servem de filtro (a tabela, o mês e “quem vê”), para a nuvem mandar só o pedaço pedido.
>
> **Resposta do dono:** (em branco)

Quantas famílias o MoneyTRIO deve ter em 3 anos? Os tamanhos desta página são por família; o total é esse número vezes as famílias.

> **Recomendação:** Planejar para 1.000 famílias.
>
> **Resposta do dono:** (em branco)

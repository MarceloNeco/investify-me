<!-- Fonte do quadro de projeto do MoneyTRIO. Página do quadro: 1 · Esquema de dados: índice -->

## A ordem do trabalho

- 0 · Para que serve: Para que o app serve, para quem, o que precisa fazer e o que fica de fora: [abrir a página 0](0-para-que-serve.md).
- **1 · Esquema de dados** (estamos aqui): As tabelas, os campos e as chaves: é esta página e as páginas A a R. Tudo o que vem depois se apoia nisto.
- 2 · Fluxo de dados: Por onde cada dado passa. Só depois que o esquema estiver decidido. O que existe hoje é o retrato do app atual: [abrir](2-fluxo-de-dados.md).
- 3 · Telas: As telas, em cima do esquema e do fluxo. O protótipo foi feito antes desta ordem e será revisto: [abrir a página 3 · Telas](3-telas.md).
- 4 · Construir o app novo: Só com o seu “pode”, depois dos três passos.

# MoneyTRIO: esquema de dados (índice)

O esquema de dados proposto para o MoneyTRIO novo, comparado com o código da versão 3.155. Antes dele vem a [página 0](0-para-que-serve.md) (para que o app serve); depois, o fluxo de dados e as telas. São 47 tabelas: 11 ficam como estão, 20 hoje estão em mais de um lugar e viram uma só, 14 faltam ou estão escondidas no código, e 2 dependem de uma decisão sua. Clique num cartão para abrir a página; para voltar, use o link “Índice” no alto de cada página. A lista de A a Z está mais abaixo. Há 22 perguntas em aberto, cada uma na página do seu assunto (B, C, E, F, G, I, J, K, M, N e O). **Em que pé está:** ainda não revisado por outra pessoa (página P) e nada tem o seu “pode”. As páginas Q e R não são proposta: mostram como o app é hoje, para consulta.

**Legenda das cores:** cinza = Fica como está · laranja = Hoje em mais de um lugar: vira um só · verde = Falta hoje, ou está escondido no código · roxo = Sai, ou a decidir

### Comece aqui

- [0 · Para que serve](0-para-que-serve.md): Para que serve, para quem, o que faz e o que fica de fora
- [A · Mapa das chaves](1A-mapa-das-chaves.md): Só as chaves, e as linhas que conectam as tabelas

### O dinheiro

- [B · Lançamento](1B-lancamento.md): A transação financeira: 35 campos
- [C · Categoria e subcategoria](1C-categoria-e-subcategoria.md): As 12 categorias, as subcategorias e as regras

### Quem e onde

- [D · Pessoa, conta e cartão: mapa](1D-pessoa-conta-e-cartao-mapa.md): Quem aponta para quem
- [E · Pessoa e acesso](1E-pessoa-e-acesso.md): 16 campos da pessoa; quem entra no app
- [F · Conta, conexão e saldo](1F-conta-conexao-e-saldo.md): O banco, como chegam os extratos, o saldo de cada dia
- [G · Cartão e finais](1G-cartao-e-finais.md): A fatura e os números: físico, virtual, adicional

### As outras tabelas

- [H · Campos de toda tabela](1H-campos-de-toda-tabela.md): id, datas, de onde veio, quem vê, travado
- [I · Dia a dia](1I-dia-a-dia.md): 11 tabelas: compromisso, vencimento, orçamento…
- [J · Trabalho, viagem e veículo](1J-trabalho-viagem-e-veiculo.md): 7 tabelas: salário, benefício, viagem, RachAÍ…
- [K · Investimento e patrimônio](1K-investimento-e-patrimonio.md): 8 tabelas: ativo, movimentação, bem, dívida…
- [L · Imposto de renda e empresa](1L-imposto-de-renda-e-empresa.md): 7 tabelas: declaração, documentos, empresa…

### Para decidir e conferir

- [M · Escondido no código](1M-escondido-no-codigo.md): O que hoje é remendo e vira campo ou tabela
- [N · Ideias do Sure](1N-ideias-do-sure.md): 19 boas práticas, comparadas com hoje
- [O · Tamanho e acesso](1O-tamanho-e-acesso.md): As 47 tabelas: quantas linhas, quem vê e quem muda
- [P · Revisão](1P-revisao.md): Quem revisou o quadro, e o que tem o seu “pode”

### Para consulta: como o app é hoje (versão 3.155)

- [Q · Consulta: o que o app guarda hoje](1Q-consulta-o-que-o-app-guarda-hoje.md): As cerca de 60 listas que o app guarda hoje
- [R · Consulta: tipos e duplicidades de hoje](1R-consulta-tipos-e-duplicidades-de-hoje.md): Os tipos de hoje e os dez casos de coisa repetida

## Todas as tabelas, de A a Z

| Tabela | Onde está | Situação |
| --- | --- | --- |
| **ACESSO À FAMÍLIA** | [E · Pessoa e acesso](1E-pessoa-e-acesso.md) | Fica |
| **AGENDA de resgates** | [K · Investimento e patrimônio](1K-investimento-e-patrimonio.md) | Fica |
| **A RECEBER** | [I · Dia a dia](1I-dia-a-dia.md) | Fica |
| **ARQUIVO** | [I · Dia a dia](1I-dia-a-dia.md) | Vira um só |
| **ATIVO (a carteira)** | [K · Investimento e patrimônio](1K-investimento-e-patrimonio.md) | Vira um só |
| **BEM (imóvel, carro, FGTS)** | [K · Investimento e patrimônio](1K-investimento-e-patrimonio.md) | Vira um só |
| **BENEFÍCIO** | [J · Trabalho, viagem e veículo](1J-trabalho-viagem-e-veiculo.md) | Vira um só |
| **CARTÃO** | [G · Cartão e finais](1G-cartao-e-finais.md) | Vira um só |
| **CATEGORIA** | [C · Categoria e subcategoria](1C-categoria-e-subcategoria.md) | Falta hoje |
| **COMPRA PARCELADA** | [I · Dia a dia](1I-dia-a-dia.md) | Fica |
| **COMPROMISSO** | [I · Dia a dia](1I-dia-a-dia.md) | Vira um só |
| **COMPROVANTE** | [I · Dia a dia](1I-dia-a-dia.md) | Vira um só |
| **CONEXÃO COM O BANCO** | [F · Conta, conexão e saldo](1F-conta-conexao-e-saldo.md) | Falta hoje |
| **CONTA** | [F · Conta, conexão e saldo](1F-conta-conexao-e-saldo.md) | Vira um só |
| **CONTAS DA EMPRESA** | [L · Imposto de renda e empresa](1L-imposto-de-renda-e-empresa.md) | Fica |
| **COTAÇÕES** | [K · Investimento e patrimônio](1K-investimento-e-patrimonio.md) | Fica |
| **DECLARAÇÃO DO IR** | [L · Imposto de renda e empresa](1L-imposto-de-renda-e-empresa.md) | Vira um só |
| **DEDUÇÕES** | [L · Imposto de renda e empresa](1L-imposto-de-renda-e-empresa.md) | Fica |
| **DÍVIDA** | [K · Investimento e patrimônio](1K-investimento-e-patrimonio.md) | Vira um só |
| **DOCUMENTO DO IR** | [L · Imposto de renda e empresa](1L-imposto-de-renda-e-empresa.md) | Fica |
| **EMPRESA (PJ)** | [L · Imposto de renda e empresa](1L-imposto-de-renda-e-empresa.md) | Vira um só |
| **ESTABELECIMENTO** | [I · Dia a dia](1I-dia-a-dia.md) | Falta hoje |
| **FINAL DO CARTÃO** | [G · Cartão e finais](1G-cartao-e-finais.md) | Falta hoje |
| **FOTO DO PATRIMÔNIO** | [K · Investimento e patrimônio](1K-investimento-e-patrimonio.md) | Vira um só |

| Tabela | Onde está | Situação |
| --- | --- | --- |
| **IMPORTAÇÃO** | [I · Dia a dia](1I-dia-a-dia.md) | Vira um só |
| **INSTITUIÇÃO (bancos, corretoras)** | [M · Escondido no código](1M-escondido-no-codigo.md) | Falta hoje |
| **LANÇAMENTO** | [B · Lançamento](1B-lancamento.md) | Vira um só |
| **LUGARES e TRAJETOS** | [J · Trabalho, viagem e veículo](1J-trabalho-viagem-e-veiculo.md) | A decidir |
| **META** | [K · Investimento e patrimônio](1K-investimento-e-patrimonio.md) | Fica |
| **MOVIMENTAÇÃO** | [K · Investimento e patrimônio](1K-investimento-e-patrimonio.md) | Falta hoje |
| **ORÇAMENTO** | [I · Dia a dia](1I-dia-a-dia.md) | Vira um só |
| **PERFIL DO INVESTIDOR** | [M · Escondido no código](1M-escondido-no-codigo.md) | Falta hoje |
| **PESSOA** | [E · Pessoa e acesso](1E-pessoa-e-acesso.md) | Vira um só |
| **PESSOAL × EMPRESA** | [L · Imposto de renda e empresa](1L-imposto-de-renda-e-empresa.md) | Vira um só |
| **PRÉ-AUTORIZAÇÃO** | [I · Dia a dia](1I-dia-a-dia.md) | A decidir |
| **PROCESSO DO IR** | [L · Imposto de renda e empresa](1L-imposto-de-renda-e-empresa.md) | Fica |
| **RACHAÍ (a mesa)** | [J · Trabalho, viagem e veículo](1J-trabalho-viagem-e-veiculo.md) | Fica |
| **REGRA DE CATEGORIA** | [C · Categoria e subcategoria](1C-categoria-e-subcategoria.md) | Falta hoje |
| **RESPOSTA GUARDADA** | [M · Escondido no código](1M-escondido-no-codigo.md) | Falta hoje |
| **SALÁRIO** | [J · Trabalho, viagem e veículo](1J-trabalho-viagem-e-veiculo.md) | Falta hoje |
| **SALDO DO DIA** | [F · Conta, conexão e saldo](1F-conta-conexao-e-saldo.md) | Falta hoje |
| **SUBCATEGORIA** | [C · Categoria e subcategoria](1C-categoria-e-subcategoria.md) | Falta hoje |
| **TRANSFERÊNCIA** | [I · Dia a dia](1I-dia-a-dia.md) | Falta hoje |
| **VEÍCULO** | [J · Trabalho, viagem e veículo](1J-trabalho-viagem-e-veiculo.md) | Vira um só |
| **VENCIMENTO** | [I · Dia a dia](1I-dia-a-dia.md) | Falta hoje |
| **VIAGEM** | [J · Trabalho, viagem e veículo](1J-trabalho-viagem-e-veiculo.md) | Vira um só |
| **VÍNCULO DE TRABALHO** | [J · Trabalho, viagem e veículo](1J-trabalho-viagem-e-veiculo.md) | Vira um só |

O passo seguinte, depois do esquema decidido, é a página [2 · Fluxo de dados](2-fluxo-de-dados.md).

## Ligações (as setas do desenho)

- 1 · Esquema de dados (estamos aqui) → 2 · Fluxo de dados
- 2 · Fluxo de dados → 3 · Telas
- 3 · Telas → 4 · Construir o app novo
- 0 · Para que serve → 1 · Esquema de dados (estamos aqui)

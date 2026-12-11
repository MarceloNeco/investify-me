<!-- Fonte do quadro de projeto do MoneyTRIO. Página do quadro: F · Conta, conexão e saldo -->

← [Índice do esquema de dados](1-esquema-de-dados.md)

# F · Conta, conexão e saldo

Junta o que hoje está em vários lugares: o banco cadastrado à mão, a conta que o banco conectado manda e o nome do banco escrito no lançamento. A tabela Conexão com o banco responde à sua pergunta “como esta conta recebe os extratos?”: hoje essa informação não existe em lugar nenhum.

**Legenda das cores:** cinza = Fica como está · laranja = Hoje em mais de um lugar: vira um só · verde = Falta hoje, ou está escondido no código · roxo = Sai, ou a decidir

## CONTA

**Tamanho:** cerca de 5 linhas hoje e 8 em 3 anos, por família (estimativa).

**Acesso:** linha a linha (da casa ou reservada). Quem vê pode mudar. Há uma pergunta em aberto, no fim da página, sobre escolher conta por conta quem vê e quem mexe.

| Campo | O que guarda | Dado de pessoa? | Hoje no código (3.155) | Situação (proposta) |
| --- | --- | --- | --- | --- |
| **id da conta** (chave) | Identificador único da conta. | não | Hoje são dois ids: o do banco cadastrado à mão (`bancos`) e o da conta que o banco conectado manda (`saldos_banco`). | Vira um só |
| banco | Qual banco: código, nome e CNPJ, da lista de bancos do Brasil. | sim | No cadastro à mão existe completo (`cod`, `nome`, `cnpj`); na conta conectada é só o nome em texto (`banco`). A lista de bancos é fixa no código. | Vira um só; a lista de bancos vira tabela |
| tipo | Conta corrente, poupança ou conta de investimento. | não | Existe só na conta conectada (`tipo`: conta, poupanca, cartao, investimento). Cartão e investimento estão misturados nessa mesma lista. | Fica; cartão e investimento vão para as tabelas deles |
| apelido | O nome que você dá (“Conta da casa”). | não | Existe só no cadastro à mão (`apelido`). | Fica |
| final da conta | Os últimos números, para reconhecer. | sim | Existe só na conta conectada (`final`). | Fica |
| id da pessoa (titular) → | De quem é a conta. Aponta para PESSOA. | sim | Existe como texto, só na conta conectada (`dono`). | Fica, apontando pelo id |
| id da empresa (se a conta for da empresa) → | Conta pessoal ou conta da empresa (PJ). Quando é da empresa, aponta para EMPRESA. | sim | Não é campo. A conta da empresa fica escrita dentro da ficha da empresa, e o app descobre qual conta conectada é dela comparando nomes. | Escondido no código: vira campo |
| moeda | Real, dólar… | não | Existe (`moeda`). | Fica |
| saldo e data do saldo | Quanto tem, e de quando é essa informação. | sim | Existe na conta conectada (`saldo`, `data`). | Fica |
| saldo de abertura | O ponto de partida para comparar o saldo do banco com o saldo pelo app. | sim | Existe (`abertura`). | Fica |
| histórico do saldo | Um saldo por dia, dos últimos 90 dias. | sim | Existe como lista dentro da conta (`hist`). | Sai: vira a tabela SALDO DO DIA, nesta página |
| id da conexão → | Como a conta recebe os extratos. Aponta para CONEXÃO COM O BANCO. Vazio: à mão ou por arquivo. | não | Não existe. O app só sabe que a conta é conectada porque ela chegou pelo banco conectado. | Escondido no código: vira campo |
| id no banco | O número da conta no Open Finance. Impede duplicar. | sim | Existe (`contaId`). | Fica |
| criado em, alterado em | Quando nasceu e quando mudou. | não | Um em cada lista: `criadoEm` no cadastro à mão, `atualizadoEm` na conectada. | Vira um só |
| ativa | Para esconder conta encerrada sem apagar. | não | Não existe. Conta zerada há 90 dias só fica recolhida na tela. | Falta hoje |

## CONEXÃO COM O BANCO (nova)

Uma conexão cobre as contas, os cartões e os investimentos de um banco.

**Tamanho:** cerca de 3 linhas hoje e 5 em 3 anos, por família (estimativa).

**Acesso:** sempre reservada: só quem vê tudo. Só quem autorizou no banco renova ou desliga a conexão.

| Campo | O que guarda | Dado de pessoa? | Hoje no código (3.155) | Situação (proposta) |
| --- | --- | --- | --- | --- |
| **id da conexão** (chave) | Identificador único da conexão. | não | Não existe como tabela no app. | Falta hoje |
| jeito | Open Finance (pelo Pluggy), arquivo (extrato, planilha, PDF) ou à mão. | não | Não é campo: fica implícito na origem de cada lançamento. | Escondido no código: vira campo |
| banco | Qual instituição foi conectada. Uma conexão cobre as contas, os cartões e os investimentos daquele banco. | sim | Não existe. | Falta hoje |
| id da pessoa (quem autorizou) → | Quem deu a autorização no banco. Aponta para PESSOA. | sim | Não existe. | Falta hoje |
| situação | Ativa, parada (sem novidade há dias) ou vencida (precisa autorizar de novo). | não | Não existe. É a falta “aviso de banco parado”, da página 1. | Falta hoje |
| última atualização | Quando chegou dado pela última vez. | não | Existe só por conta (`atualizadoEm`). | Fica, passa para cá |
| quem entrega | O serviço que busca os dados no banco. | não | Existe na nuvem: nome, criado em, desligado em. | Fica |

## SALDO DO DIA (nova)

Um saldo por conta e por dia. É o que deixa comparar “o banco diz” com “o app calcula” e desenhar a evolução sem refazer a conta toda vez.

**Tamanho:** hoje não é tabela (a conta guarda os últimos 90 dias: cerca de 360 saldos). Como tabela, 4 contas dão cerca de 1.500 linhas por ano e 5.800 em 3 anos, por família (estimativa). É a segunda maior.

**Acesso:** o mesmo da conta a que o saldo pertence. Ninguém muda à mão: vem do banco ou do cálculo do app.

| Campo | O que guarda | Dado de pessoa? | Hoje no código (3.155) | Situação (proposta) |
| --- | --- | --- | --- | --- |
| **id do saldo** (chave) | Identificador único. | não | Não existe: o saldo de cada dia é um item de uma lista dentro da conta. | Falta hoje |
| id da conta → | De qual conta é o saldo. Aponta para CONTA. | sim | Implícito (a lista mora dentro da conta). | Fica, apontando pelo id |
| data | O dia. | não | Existe (`hist`: data e saldo; só os últimos 90 dias). | Fica, sem o corte de 90 dias |
| saldo | Quanto tinha no fim do dia. | sim | Existe. | Fica |
| de onde veio | O banco informou, o app calculou pelos lançamentos, ou você acertou à mão. | não | Hoje são três lugares: o histórico do banco (`hist`), os acertos à mão (lista `saldo_ajustes`) e a conta feita na hora. | Vira um só |

## Perguntas em aberto

A conta da empresa (PJ) fica na mesma tabela CONTA, com a marca “da empresa”?

> **Recomendação:** Sim
>
> **Resposta do dono:** (em branco)

A conexão com o banco vira tabela própria? Uma autorização do Open Finance cobre várias contas e cartões do mesmo banco.

> **Recomendação:** Sim
>
> **Resposta do dono:** (em branco)

O Sure deixa escolher, conta por conta, quem da família vê e quem mexe. Hoje o MoneyTRIO separa “da casa” e “reservado” registro por registro. Quer também por conta?

> **Recomendação:** Sim: a conta ganha “quem vê”, e o lançamento herda da conta
>
> **Resposta do dono:** (em branco)

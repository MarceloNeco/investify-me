<!-- Fonte do quadro de projeto do MoneyTRIO. Página do quadro: B · Lançamento -->

← [Índice do esquema de dados](1-esquema-de-dados.md)

# B · Lançamento

Uma linha para cada movimento de dinheiro: salário, pagamento, aplicação, transferência, tudo é um lançamento. Dos 35 campos, 17 ficam como estão, 9 hoje estão em mais de um lugar e viram um só, 7 faltam ou estão escondidos no código, e 2 saem.

**Legenda das cores:** cinza = Fica como está · laranja = Hoje em mais de um lugar: vira um só · verde = Falta hoje, ou está escondido no código · roxo = Sai do lançamento

## LANÇAMENTO: a transação financeira

Uma linha para cada movimento de dinheiro. Em negrito, os campos que você citou: o identificador, o tipo e a categoria. A seta (→) marca as chaves que apontam para outra tabela.

**Tamanho:** cerca de 3.000 linhas hoje e 12.000 em 3 anos, por família (estimativa). É a maior tabela do app.

**Acesso:** linha a linha, pelo campo “quem vê” (página H): o que é da casa, vê quem entra no app da família; o que é reservado, só quem vê tudo (chefe e responsáveis). Quem vê pode mudar.

| Campo | O que guarda | Dado de pessoa? | Hoje no código (3.155) | Situação (proposta) |
| --- | --- | --- | --- | --- |
| **id do lançamento** (chave) | Identificador único do registro. Nunca muda e nunca se repete. É por ele que as outras tabelas apontam para cá. | não | Existe: letra “g” + hora + sorteio (`id`). Cada lista do app inventa o seu formato. | Um formato só em todas as tabelas |
| criado em | Quando o registro nasceu. | não | Existe (`criadoEm`). | Fica |
| alterado em | Quando mudou pela última vez, e por quem. | não | Só existe na cópia da nuvem, não no lançamento. | Falta hoje |
| apagado em | Quando foi para a lixeira. O registro não some: fica marcado. | não | Só existe na cópia da nuvem. | Falta hoje |
| **tipo** | Entrada, saída, transferência, aplicação, resgate ou estorno. | não | Não existe como campo. O app deduz pelo grupo da categoria; estorno, resgate e “entre contas” são marcas à parte (`fluxo`, `estorno`, `resgate`, `lado`). | Escondido no código: vira campo |
| valor | Sempre positivo. Quem diz se o dinheiro entra ou sai é o tipo. | sim | Existe (`valor`), mas estorno e resgate são guardados negativos. | Fica, com regra mais simples |
| data | Dia em que aconteceu. | sim | Existe (`data`). | Fica |
| hora | Hora, quando o banco informa. | sim | Existe em parte dos lançamentos (`hora`). | Fica |
| data da cobrança | Compra no cartão: o dia em que a fatura cobra. | sim | Existe (`dataCobranca`). | Fica |
| descrição | O texto que a pessoa vê e pode editar. | sim | Existe (`desc`). | Fica |
| descrição do banco | O texto original que veio do banco, sem mexer. | sim | Existe (`descRobo`). | Fica |
| **id da categoria →** | Aponta para a tabela CATEGORIA. | sim | Existe como palavra fixa (`grupo`). | Fica, apontando pelo id |
| **id da subcategoria →** | Aponta para a tabela SUBCATEGORIA. | sim | Existe como texto livre (`sub`): um erro de digitação cria outra subcategoria. | Fica, apontando pelo id |
| entra no IR | Marca se conta para o imposto de renda. | sim | Existe (`irpf`). | Fica |
| frequência | Mensal, anual, pontual… | não | Existe em cada lançamento (`per`). | Sai: passa a vir da subcategoria ou do compromisso |
| id da pessoa (quem pagou) → | Aponta para a tabela PESSOA. | sim | Existe duas vezes: o nome em texto e o id (`quem`, `quemId`). | Vira um só |
| id da pessoa (para quem) → | O beneficiário (saúde, escola, IR). Aponta para PESSOA. | sim | Existe duas vezes (`paraQuem`, `paraQuemId`). | Vira um só |
| id da conta → | De qual conta saiu ou em qual entrou. Aponta para CONTA. | sim | Existe em três formas: texto, id do banco e saldo do banco conectado (`conta`, `bancoId`). | Vira um só |
| id do cartão → | Se foi no cartão, qual. Aponta para CARTÃO. | sim | Existe (`cartaoId`). | Fica |
| id do final do cartão → | Qual número do cartão foi usado: o físico, um virtual ou o adicional. Aponta para FINAL DO CARTÃO (página G). | sim | Existe em dois campos (`finalCartao`, `contaCartao`). | Vira um só |
| como pagou | Pix, crédito, débito, boleto… (lista fixa). | não | Existe em duas listas, a antiga em texto e a nova (`forma`, `formaId`). | Vira um só |
| loja ou favorecido | Quem recebeu: nome, CNPJ e tipo de loja. | sim | Existe (`contraparte`). | Fica, apontando para ESTABELECIMENTO (página I) |
| origem | Por onde entrou: à mão, banco, arquivo, foto, e-mail… (lista fixa). | não | Existe (`origem`). Em outras listas do app a mesma palavra quer dizer outra coisa. | Fica |
| id no banco | O número do lançamento no banco. Impede importar duas vezes. | sim | Existe em dois campos, um para arquivo e outro para banco conectado (`ofxId`, `idRobo`). | Vira um só |
| conferência | A conferir ou conferido; quando e por quem. | não | Existe em seis marcas (`revisar`, `confianca`, `roboSugeriu`, `editadoPessoa`, `confirmadoEm`, `aConfirmar`). | Vira um só |
| id do arquivo → | Nota, recibo ou PDF guardado. Aponta para ARQUIVO. | sim | Existe por dois caminhos (`comprovantes`, `arquivos`). | Vira um só |
| id do compromisso → | Se nasceu de uma conta fixa. Aponta para COMPROMISSO. | não | Existe (`recorrenteId`). | Fica |
| id do lançamento (estorno de) → | Se é estorno, aponta para o lançamento original. | não | Existe (`estornoDe`). | Fica |
| id do lançamento (outro lado) → | Transferência: aponta para o lançamento do outro lado. | não | Não existe. O app casa os dois na hora, por valor, banco e data; e há uma segunda lista só de transferências. | Escondido no código: vira campo |
| id da movimentação → | Aplicação e resgate: aponta para a MOVIMENTAÇÃO no InvestifyONE. | não | Não existe: os dois lados não se conhecem. | Falta hoje |
| ids de viagem, carro, compra parcelada, fatura e RachAÍ → | Ligações com as outras tabelas. | não | Existem (`viagem`, `veiculoId`, `compraId`, `faturaId`, `divisao`). | Fica |
| detalhes do salário e do desconto | Salário bruto, abatimento por pontos, preço cheio. | sim | Existem soltos em todo lançamento (`bruto`, `salBase`, `abat`, `cheio`). | Sai: vai para uma tabela de detalhes, só de quem tem |
| favorito | Marca da pessoa. | não | Existe (`favorito`). | Fica |
| parcela nº e de quantas | Por exemplo, 3 de 10. | não | Não é campo: o app lê do texto da descrição. | Escondido no código: vira campo |
| id da empresa → | Quando o lançamento é da empresa (PJ), e não da casa. | sim | Não é campo: o app deduz pelo texto, de quatro jeitos. | Escondido no código: vira campo |

---

*Ao lado, na coluna da direita do quadro:*

## Perguntas em aberto

O tipo (entrada, saída, transferência…) vira campo do lançamento, em vez de ser deduzido da categoria?

> **Recomendação:** Sim
>
> **Resposta do dono:** (em branco)

A frequência (mensal, anual, pontual) sai do lançamento e passa a vir da subcategoria ou do compromisso?

> **Recomendação:** Sim
>
> **Resposta do dono:** (em branco)

O valor fica sempre positivo, e o tipo diz se entra ou sai (hoje estorno e resgate são negativos)?

> **Recomendação:** Sim
>
> **Resposta do dono:** (em branco)

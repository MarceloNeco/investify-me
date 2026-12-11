<!-- Fonte do quadro de projeto do MoneyTRIO. Página do quadro: C · Categoria e subcategoria -->

← [Índice do esquema de dados](1-esquema-de-dados.md)

# C · Categoria e subcategoria

As categorias deixam de ser uma lista escrita no código e viram tabelas: a categoria mestre, a subcategoria (uma tabela só, em que cada linha diz a que categoria pertence) e as regras que classificam sozinhas.

**Legenda das cores:** cinza = Fica como está · laranja = Hoje em mais de um lugar: vira um só · verde = Falta hoje, ou está escondido no código

## CATEGORIA: a tabela mestre

**Tamanho:** 12 linhas de fábrica, iguais para todas as famílias; cerca de 14 em 3 anos, se a família puder criar (pergunta em aberto).

**Acesso:** todos veem. As de fábrica a família não muda; as da casa, só quem vê tudo.

| Campo | O que guarda | Dado de pessoa? | Hoje no código (3.155) | Situação (proposta) |
| --- | --- | --- | --- | --- |
| **id da categoria** (chave) | Identificador único. | não | A chave hoje é o próprio nome em maiúsculas (HABITACAO). | Um formato só em todas as tabelas |
| nome | O nome que aparece na tela, em PT, EN e ES. | não | Existe (`nome`). | Fica |
| tipo | A que tipo de lançamento serve: saída, entrada ou aplicação. | não | Existe (`fluxo`). | Fica |
| ordem | A posição na lista. | não | Existe, numa lista à parte. | Fica |
| ícone e cor | Como aparece nas telas e nos gráficos. | não | Existem (`ico`, `cor`). | Fica |
| índice de inflação | Qual índice do IBGE corrige esta categoria. | não | Existe (`ipca`). | Fica |
| descrição | Texto de ajuda: o que entra aqui. | não | Existe (`desc`). | Fica |
| de fábrica ou da casa | Se veio com o app ou foi criada pela família. | não | Não existe: as 11 são fixas no código; a família não cria nem renomeia. | Novo |
| ativa | Para esconder sem apagar. | não | Não existe. | Novo |

## SUBCATEGORIA: uma tabela só

Em vez de uma tabela para cada categoria, uma tabela só, em que cada linha diz a que categoria pertence. Dá o mesmo resultado na tela e é bem mais simples de manter: criar uma categoria nova não exige criar tabela nova.

**Tamanho:** cerca de 80 linhas hoje e 110 em 3 anos, por família (estimativa).

**Acesso:** todos veem; só quem vê tudo cria, renomeia e esconde.

| Campo | O que guarda | Dado de pessoa? | Hoje no código (3.155) | Situação (proposta) |
| --- | --- | --- | --- | --- |
| **id da subcategoria** (chave) | Identificador único. | não | Não existe: a subcategoria é só o texto escrito em cada lançamento. | Novo |
| **id da categoria →** | A que categoria pertence. Aponta para CATEGORIA. | não | Existe de forma indireta: uma lista de nomes por grupo. | Fica, apontando pelo id |
| nome | O nome que aparece na tela. | não | Existe, como texto livre. | Fica |
| nomes antigos | Apelidos que levam a esta subcategoria. | não | Existe, nas configurações (`subAlias`). | Fica |
| de fábrica ou da casa | Se veio com o app ou foi criada pela família. | não | Não há lista de fábrica: elas nascem dos lançamentos, dos compromissos e do que a pessoa cria; só 8 são fixas no código. | Novo |
| frequência padrão | Ex.: Condomínio é mensal, IPTU é anual. | não | Hoje está em cada lançamento. | Novo |
| entra no IR por padrão | Ex.: Consulta médica já nasce marcada. | não | Hoje a regra está espalhada pelo código. | Novo |
| ativa | Para esconder sem apagar. | não | Não existe. | Novo |

## Listas fixas: os valores permitidos

| Lista | Valores propostos | Hoje no código |
| --- | --- | --- |
| Tipo de lançamento | entrada, saída, transferência, aplicação, resgate, estorno | Não é lista: vem do grupo e de três marcas. |
| Origem | à mão, banco conectado, arquivo, foto, print, e-mail, contrato, declaração, RachAÍ, compromisso | 13 palavras; quatro delas se juntam em duas. |
| Como pagou | crédito, débito, Pix, transferência, boleto, boleto agendado, débito automático, tarifa, espécie, vale, outra | Duas listas, de 7 e de 12 valores. “Resgate” sai daqui: vira tipo. |
| Conferência | a conferir, conferido | Seis marcas diferentes. |

---

*Ao lado, na coluna da direita do quadro:*

## As 12 categorias propostas

| Categoria | Tipo | Subcategorias de fábrica (exemplos) | O que muda |
| --- | --- | --- | --- |
| Renda | entrada | Salário, pró-labore, aluguel recebido, restituição, rescisão, FGTS | Igual |
| Habitação | saída | Aluguel ou prestação, condomínio, IPTU, luz, água, gás, internet, reforma, quem ajuda em casa | Perde o mercado |
| **Mercado** | saída | Supermercado, feira, açougue, padaria, entrega de mercado | Nova. Hoje é “Habitação › Supermercado” |
| Dependentes | saída | Escola, cursos, roupa e saúde de quem depende de você | Igual |
| Saúde | saída | Plano, consultas, exames, cirurgias, farmácia, terapias | Igual |
| Veículo | saída | Prestação, seguro, combustível, manutenção, IPVA, estacionamento, multa | Igual |
| Transporte | saída | Táxi, aplicativo, metrô, ônibus, trem | Igual |
| Lazer | saída | Restaurante, bar, viagem, hotel, passagem, cinema, streaming | Igual |
| Pessoal | saída | Roupa, cabeleireiro, academia, cursos, presente, IA e software, seguro de vida | Igual |
| Bancários | saída | Tarifa, anuidade, IOF, TED e DOC | Igual |
| Investimento | aplicação | Aplicação e resgate | Igual |
| Sem categoria | saída | O que chegou sem categoria e espera a pessoa | Hoje se chama “Sem grupo” |

**Mercado** vira categoria própria, como você pediu: assim dá para ver quanto vai para a comida de casa sem misturar com aluguel, condomínio e contas. **Farmácia** fica em Saúde: remédio é saúde mesmo quando é comprado no mercado. O que resolve a dúvida é o relatório poder ser visto pelos dois níveis, categoria e subcategoria.

## REGRA DE CATEGORIA (nova)

Uma linha para cada regra que classifica um lançamento sozinha. O lançamento guarda quem classificou: você, uma regra, a IA ou o banco.

**Tamanho:** cerca de 80 linhas hoje e 250 em 3 anos, por família (estimativa).

**Acesso:** só quem vê tudo vê e muda.

| Campo | O que guarda | Dado de pessoa? | Hoje no código (3.155) | Situação (proposta) |
| --- | --- | --- | --- | --- |
| **id da regra** (chave) | Identificador único da regra. | não | Não existe: não há tabela de regras. | Falta hoje |
| quando | A condição: um texto que vem do banco, um estabelecimento →, um tipo de loja, ou uma pessoa →. | sim | A lógica está espalhada no código: 22 palavras para compromissos, 14 tipos de loja, 11 relações de pessoa, as regras da empresa, e o que o app aprendeu de cada loja, solto nas configurações. | Escondido no código: vira campo |
| então | O que a regra preenche: subcategoria → (e, por ela, a categoria) e, se quiser, “para quem” →. | sim | Idem. | Escondido no código: vira campo |
| ordem | Qual regra vale quando duas servem. Ideia do Sure: as regras rodam em ordem. | não | Hoje a ordem é a do código. | Falta hoje |
| quem criou | Você, ou o app (que aprendeu com as suas correções). | não | Não existe. | Falta hoje |
| ativa | Para desligar uma regra sem apagar. | não | Existe só para a regra da relação de pessoa (`regraDesligada`). | Vira um só |

## Perguntas em aberto

O nome “Mercado”: uma tela do InvestifyONE (a das cotações) também se chama Mercado. A categoria fica com esse nome?

> **Recomendação:** Sim: são lugares diferentes do app
>
> **Resposta do dono:** (em branco)

Restaurante e entrega de comida continuam em Lazer, ou vão para junto do Mercado numa categoria “Alimentação”?

> **Recomendação:** Continuam em Lazer; Mercado é só a comida de casa
>
> **Resposta do dono:** (em branco)

A família pode criar categoria nova, ou só subcategoria?

> **Recomendação:** Só subcategoria; as categorias ficam poucas e de fábrica
>
> **Resposta do dono:** (em branco)

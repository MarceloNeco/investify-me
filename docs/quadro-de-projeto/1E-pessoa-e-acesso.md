<!-- Fonte do quadro de projeto do MoneyTRIO. Página do quadro: E · Pessoa e acesso -->

← [Índice do esquema de dados](1-esquema-de-dados.md)

# E · Pessoa e acesso

Todo mundo que aparece no dinheiro da casa: a família, quem é próximo e as empresas. Ter ficha de pessoa não é o mesmo que ter login: um filho que não usa o app é uma pessoa com o papel “dependente”, sem acesso. A coluna “Hoje no código” é fato; a coluna “Situação” é a minha proposta.

**Legenda das cores:** cinza = Fica como está · laranja = Hoje em mais de um lugar: vira um só · verde = Falta hoje, ou está escondido no código · roxo = Sai, ou a decidir

## PESSOA

**Tamanho:** cerca de 8 linhas hoje e 12 em 3 anos, por família (estimativa).

**Acesso:** quem entra no app vê as pessoas da casa; só quem vê tudo cria, muda e arquiva (proposta: hoje isso não está levantado campo a campo).

| Campo | O que guarda | Dado de pessoa? | Hoje no código (3.155) | Situação (proposta) |
| --- | --- | --- | --- | --- |
| **id da pessoa** (chave) | Identificador único da pessoa. Não é o mesmo id de um lançamento: cada tabela tem o seu. O lançamento guarda este id no campo “quem pagou”; o cartão, no campo “titular”. | não | Existe (`id`: “ps” + hora + sorteio). | Um formato só em todas as tabelas |
| tipo | Família (mora com você), pessoa próxima (não mora com você) ou empresa. | não | Existe (`tipo`: casa, outra, empresa). | Fica |
| papel na casa | Responsável ou dependente. Só para quem é da família. Filho que não usa o app é uma pessoa com papel “dependente”. | sim | Existe (`papel`: responsavel, dependente). Vazio, o app deduz. | Fica |
| relação | Para pessoa próxima: diarista, babá, pai, sogra, inquilino… (14 opções). Hoje serve de regra: Pix para a diarista vira Habitação › Diarista. | sim | Existe (`relacao`, `regraDesligada`). A lista das 14 relações e a categoria de cada uma são fixas no código. | Fica; a regra passa para REGRA DE CATEGORIA |
| nome | O nome que aparece no app. | sim | Existe (`nome`). | Fica |
| nome completo | Para reconhecer a pessoa no extrato do banco. | sim | Existe em dois formatos: inteiro (`completo`) e em pedaços, do jeito antigo (`meio`, `sobrenome`). | Vira um só |
| como aparece no banco | Os jeitos como o nome dela vem no extrato e no Pix. | sim | Existe (`banco`, uma lista). | Fica |
| nomes antigos | Apelidos e nomes de antes, para os registros velhos continuarem achando a pessoa. | sim | Existe em três campos (`aliases`, `apelido`, `codigo`). | Vira um só |
| e-mail | Para convidar a pessoa para o app. Só para a família. | sim | Existe (`email`). | Fica |
| id do acesso → | O login dela no app. Aponta para ACESSO À FAMÍLIA. Vazio: não usa o app. | sim | Existe em dois campos (`uid`, `perfil`), e “quem sou eu” fica solto nas configurações (`vcEu`). | Vira um só |
| CNPJ | Só para empresa. CPF nunca é guardado, por segurança. | sim | Existe (`cnpj`; e `cnpjs`, `idps` para reconhecer pagamentos). | Fica |
| dependente no imposto de renda | Se entra como dependente na declaração do IR. | sim | Não é campo: o app liga a pessoa à declaração comparando o nome. | Escondido no código: vira campo |
| arquivada | Esconde sem apagar. Quem tem lançamento nunca é apagado. | não | Existe (`arquivada`). | Fica |
| a conferir | Ficha que o app criou sozinho e espera você confirmar. | não | Existe em duas marcas (`revisar`, `familiaConfirmada`). | Vira um só |
| criado em | Quando a ficha nasceu. | não | Existe (`criadoEm`). | Fica |
| alterado em | Quando mudou pela última vez. | não | Não existe. | Falta hoje |

## ACESSO À FAMÍLIA: quem entra no app

Fica na plataforma SolverONE, que é a mesma para todos os apps. Ainda não levantei o que cada papel pode fazer, um por um.

**Tamanho:** 2 linhas hoje e 3 em 3 anos, por família (estimativa).

**Acesso:** fica na plataforma SolverONE. O chefe define quem entra e o que cada um vê; o que cada papel pode fazer ainda não foi levantado.

| Campo | O que guarda | Dado de pessoa? | Hoje no código (3.155) | Situação (proposta) |
| --- | --- | --- | --- | --- |
| **id do acesso** (chave) | Identificador único do acesso. | não | Existe na plataforma SolverONE, fora do MoneyTRIO (lista de membros da família). | Fica |
| id da família → | A que família o acesso pertence. | não | Existe (`grupo_id`). | Fica |
| login | A conta com que a pessoa entra (e-mail e senha, Google). | sim | Existe na plataforma (`user_id`, `email`). | Fica |
| papel de acesso | Chefe da família (administra), responsável ou criança. | sim | Existe (`papel`: chefe, responsavel, crianca). No MoneyTRIO o chefe aparece primeiro e é sempre responsável; só ele escolhe quem vê o quê. | Parecido com o “papel na casa”: ver a pergunta abaixo |
| o que vê | Só a parte da casa, ou também a parte reservada. | não | Existe, marcado em cada registro (`escopo`: casa, reservado). | Fica |

## Perguntas em aberto

“Papel na casa” (responsável, dependente) e “papel de acesso” (chefe, responsável, criança) são parecidos. Viram um campo só?

> **Recomendação:** Continuam dois: um diz quem a pessoa é na família; o outro, o que ela pode fazer no app
>
> **Resposta do dono:** (em branco)

O que o chefe da família pode fazer a mais que os outros responsáveis?

> **Recomendação:** Convidar e tirar pessoas, escolher quem vê o quê, conectar e desconectar banco
>
> **Resposta do dono:** (em branco)

<!-- Fonte do quadro de projeto do MoneyTRIO. Página do quadro: G · Cartão e finais -->

← [Índice do esquema de dados](1-esquema-de-dados.md)

# G · Cartão e finais

Um cartão é uma fatura, não um número. Os números (o físico, os virtuais, o adicional) ficam na tabela Final do cartão: é ali que mora o cartão virtual. Isso já funciona no código desde a versão 3.102, como uma lista dentro do cartão. O lançamento guarda o cartão e também o final usado; a fatura e os relatórios somam por cartão.

**Legenda das cores:** cinza = Fica como está · laranja = Hoje em mais de um lugar: vira um só · verde = Falta hoje, ou está escondido no código · roxo = Sai, ou a decidir

## CARTÃO

**Tamanho:** cerca de 3 linhas hoje e 5 em 3 anos, por família (estimativa).

**Acesso:** linha a linha (da casa ou reservado). Quem vê pode mudar.

| Campo | O que guarda | Dado de pessoa? | Hoje no código (3.155) | Situação (proposta) |
| --- | --- | --- | --- | --- |
| **id do cartão** (chave) | Identificador único do cartão. Um cartão é uma fatura, não um número. | não | Existe (`id`: “ct” + hora + sorteio). | Um formato só em todas as tabelas |
| apelido | O nome que você dá. | não | Existe (`apelido`). | Fica |
| crédito ou débito | O tipo do cartão. | não | Existe (`tipo`: credito, debito). | Fica |
| bandeira | Visa, Mastercard… | não | Existe (`bandeira`). A lista de bandeiras é fixa no código. | Fica |
| id da conta → | De qual banco é, e de qual conta sai o pagamento da fatura. Aponta para CONTA. | sim | Existe em quatro lugares: o banco cadastrado (`bancoId`), a conta do cartão no Open Finance (`contaId`, `contaNome`) e a conta que paga a fatura, guardada numa lista solta nas configurações (`contaFatura`). | Vira um só |
| id da pessoa (titular) → | O dono do cartão. Aponta para PESSOA. | sim | Existe duas vezes: nome em texto e id (`titular`, `titularId`). | Vira um só |
| id da pessoa (quem usa) → | Quem costuma usar; vira o “quem pagou” das compras. Aponta para PESSOA. | sim | Existe duas vezes (`usa`, `usaId`). | Vira um só |
| dia em que fecha, dia em que vence | As datas da fatura. | não | Existem (`fecha`, `vence`). | Fica |
| limite | O limite do cartão. | sim | Existe (`limite`). | Fica |
| validade | Opcional. O número inteiro, o código de segurança e a senha nunca são guardados. | sim | Existe (`validade`). | Fica |
| final principal | Os 4 últimos dígitos do cartão físico. | sim | Existe (`fim`), repetido dentro da lista de finais. | Sai: fica só em FINAL DO CARTÃO |
| fatura aberta, limite disponível | O que o banco informa agora. | sim | Existe em outras duas listas: a dos saldos do banco conectado e a das faturas (`faturas_cartao`). | Vira um só |
| criado em | Quando o cadastro nasceu. | não | Existe (`criadoEm`). | Fica |
| alterado em, ativo | Quando mudou; esconder cartão cancelado sem apagar. | não | Não existem. | Falta hoje |

## FINAL DO CARTÃO (nova)

**Tamanho:** cerca de 6 linhas hoje e 15 em 3 anos, por família (estimativa); cresce com os cartões virtuais.

**Acesso:** o mesmo do cartão a que o final pertence.

| Campo | O que guarda | Dado de pessoa? | Hoje no código (3.155) | Situação (proposta) |
| --- | --- | --- | --- | --- |
| **id do final do cartão** (chave) | Identificador único do final. | não | Não existe: os finais são uma lista dentro do cartão. | Falta hoje |
| id do cartão → | A que cartão (fatura) este final pertence. Aponta para CARTÃO. | sim | Existe: é a lista `finais` dentro do cartão. | Fica, apontando pelo id |
| final | Os 4 últimos dígitos. | sim | Existe (`fim`). | Fica |
| tipo | Físico, virtual, virtual de uso único, virtual permanente, adicional ou “não sei”. | não | Existe (`tipo`: fisico, virtual, unico, permanente, adicional, naosei). | Fica |
| id da pessoa (titular) → | No adicional: de quem é. Aponta para PESSOA. | sim | Existe duas vezes (`titular`, `titularId`). | Vira um só |
| id da pessoa (quem usa) → | O virtual permanente pode ser de outra pessoa. Aponta para PESSOA. | sim | Existe duas vezes (`usa`, `usaId`). | Vira um só |
| a conferir | Final novo que entrou sozinho e espera você dizer o tipo. | não | Existe (`novo`). | Vira a conferência única |
| “não é meu” | Final que você disse que não é de nenhum cartão seu, para o app não perguntar de novo. | não | Não é campo: fica numa lista solta nas configurações do app. | Escondido no código: vira campo |
| antigo | Virtual sem compra há 6 meses: fica escondido, nunca apagado. | não | Não é campo: o app calcula pela última compra. | Fica como cálculo |

## Perguntas em aberto

Cartão virtual de uso único: o final fica guardado para sempre, ou só enquanto houver compra dele?

> **Recomendação:** Fica guardado e escondido; o histórico precisa dele
>
> **Resposta do dono:** (em branco)

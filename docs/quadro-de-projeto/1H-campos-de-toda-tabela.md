<!-- Fonte do quadro de projeto do MoneyTRIO. Página do quadro: H · Campos de toda tabela -->

← [Índice do esquema de dados](1-esquema-de-dados.md)

# H · Campos de toda tabela

Hoje cada lista resolve estes campos de um jeito. No esquema novo, toda tabela nasce com eles, sempre com o mesmo nome.

**Legenda das cores:** cinza = Fica como está · laranja = Hoje em mais de um lugar: vira um só · verde = Falta hoje, ou está escondido no código · roxo = Sai, ou a decidir

## Os campos que toda tabela deveria ter

| Tabela | Hoje no código (3.155) | O que achei | Proposta |
| --- | --- | --- | --- |
| **id** | Cada lista monta o id do seu jeito (uma letra + a hora + um sorteio). Quatro listas não têm id: vencimento, agenda de resgates, extrato importado e foto do patrimônio. | Dois prefixos se repetem: “vc” vale para veículo e para vínculo de trabalho; “p” vale para ativo, meta e processo do IR. O ativo tem 5 formatos de id. | Um formato só, em todas as tabelas |
| **criado em** | Existe em parte das listas. | Falta em: orçamento, vencimento, transferência, ativo, bem, dívida, salário, contas da empresa. | Passa a existir em todas |
| **alterado em** | Não existe em quase nenhuma lista; só a cópia da nuvem sabe. | Na dívida e no ativo o campo com esse nome guarda outra coisa (a data do saldo, ou só o dia). | Passa a existir em todas |
| **de onde veio** | Existe no lançamento e em algumas listas, cada uma com as suas palavras. | No ativo não é campo: o app deduz de três campos. Em “a receber” o campo com esse nome guarda outra coisa. | Um campo só, com a mesma lista de valores: digitado, banco conectado, arquivo, foto, e-mail, declaração |
| **quem vê** | Existe (`escopo`: da casa ou reservado). | No veículo é lido e nunca gravado; no ativo é ignorado (é sempre reservado). | Vale igual em todas |
| **travado** | Não existe. | Hoje, o que você corrige à mão pode ser mudado de novo por uma regra ou pelo banco. | Ideia do Sure: o campo que você editou fica travado |
| **arquivado** | Existe na pessoa e no compromisso. | Falta em conta, cartão e ativo: hoje ou apaga, ou fica na tela. | Passa a existir onde faz sentido esconder sem apagar |

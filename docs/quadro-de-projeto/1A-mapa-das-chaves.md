<!-- Fonte do quadro de projeto do MoneyTRIO. Página do quadro: A · Mapa das chaves -->

← [Índice do esquema de dados](1-esquema-de-dados.md)

# A · Mapa das chaves

Cada tabela é uma lista, e cada linha dela é um registro com um identificador só dele. Para não confundir, o identificador leva o nome da tabela: **id da pessoa**, **id do cartão**, **id da conta**. Uma tabela aponta para outra guardando o id dela, com o mesmo nome e uma seta: o **id da conta →** que aparece no Lançamento, no Compromisso e no Cartão é sempre o id da mesma tabela, a Conta. No centro está o Lançamento, a transação financeira. Neste mapa cada tabela mostra **só as suas chaves** (com contorno), não todos os campos: a Pessoa, por exemplo, tem 16 campos, e eles estão na página E.

**Legenda das cores:** cinza = Fica como está · laranja = Hoje em mais de um lugar: vira um só · verde = Falta hoje, ou está escondido no código

Como o app é hoje: páginas [Q](1Q-consulta-o-que-o-app-guarda-hoje.md) e [R](1R-consulta-tipos-e-duplicidades-de-hoje.md). Depois do esquema: [2 · Fluxo de dados](2-fluxo-de-dados.md).

## Só as chaves de cada tabela (os campos estão nas páginas B a L)

### PESSOA

- **id da pessoa**

### LANÇAMENTO

- **id do lançamento**
- id da pessoa (quem pagou) →
- id da pessoa (para quem) →
- id do cartão →
- id da conta →
- id da subcategoria →
- id da categoria →
- id da movimentação →
- id do arquivo →
- id do compromisso →

### REGRA DE CATEGORIA (nova) *(verde)*

- **id da regra**
- id da subcategoria →

**A corrente das categorias:** a regra aponta para a subcategoria, e a subcategoria aponta para a categoria. Por isso basta uma tabela só de subcategorias.

**Como ler:** o campo em negrito é o id da própria tabela. O campo com seta (→) guarda o id de outra tabela, e a linha leva até ela. Entre parênteses vai o papel: em **id da pessoa (quem pagou) →**, o lançamento guarda o id da pessoa que pagou. O compromisso também guarda o id da subcategoria: deixei essa linha de fora para o mapa não embaralhar.

### CARTÃO

- **id do cartão**
- id da conta →
- id da pessoa (titular) →

### ORÇAMENTO

- **id do orçamento**
- id da subcategoria →
- id da categoria →

### SUBCATEGORIA (nova) *(verde)*

- **id da subcategoria**
- id da categoria →

### CONTA (hoje em 5 lugares) *(laranja)*

- **id da conta**
- id da pessoa (titular) →

### CATEGORIA

- **id da categoria**

### MOVIMENTAÇÃO (investimento)

- **id da movimentação**

### COMPROMISSO

- **id do compromisso**
- id da conta →
- id da pessoa (quem paga) →

### ARQUIVO (hoje em 2 listas) *(laranja)*

- **id do arquivo**

## Ligações (as setas do desenho)

- LANÇAMENTO · id da pessoa (quem pagou) → PESSOA · id da pessoa
- LANÇAMENTO · id da pessoa (para quem) → PESSOA · id da pessoa
- LANÇAMENTO · id do cartão → CARTÃO · id do cartão
- LANÇAMENTO · id da conta → CONTA (hoje em 5 lugares) · id da conta
- CARTÃO · id da conta → CONTA (hoje em 5 lugares) · id da conta
- COMPROMISSO · id da conta → CONTA (hoje em 5 lugares) · id da conta
- CARTÃO · id da pessoa (titular) → PESSOA · id da pessoa
- CONTA (hoje em 5 lugares) · id da pessoa (titular) → PESSOA · id da pessoa
- COMPROMISSO · id da pessoa (quem paga) → PESSOA · id da pessoa
- LANÇAMENTO · id do compromisso → COMPROMISSO · id do compromisso
- LANÇAMENTO · id da subcategoria → SUBCATEGORIA (nova) · id da subcategoria
- LANÇAMENTO · id da categoria → CATEGORIA · id da categoria
- LANÇAMENTO · id da movimentação → MOVIMENTAÇÃO (investimento) · id da movimentação
- LANÇAMENTO · id do arquivo → ARQUIVO (hoje em 2 listas) · id do arquivo
- REGRA DE CATEGORIA (nova) · id da subcategoria → SUBCATEGORIA (nova) · id da subcategoria
- SUBCATEGORIA (nova) · id da categoria → CATEGORIA · id da categoria
- ORÇAMENTO · id da subcategoria → SUBCATEGORIA (nova) · id da subcategoria
- ORÇAMENTO · id da categoria → CATEGORIA · id da categoria

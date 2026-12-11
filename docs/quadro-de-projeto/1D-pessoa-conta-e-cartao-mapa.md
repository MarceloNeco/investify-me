<!-- Fonte do quadro de projeto do MoneyTRIO. Página do quadro: D · Pessoa, conta e cartão: mapa -->

← [Índice do esquema de dados](1-esquema-de-dados.md)

# D · Pessoa, conta e cartão: mapa

Quase tudo aponta para a Pessoa. O Final aponta para o Cartão (muitos finais, um cartão só), o Cartão aponta para a Conta, e a Conta aponta para a Conexão com o banco. Aqui aparecem só as chaves; todos os campos estão nas páginas E, F e G.

**Legenda das cores:** cinza = Fica como está · laranja = Hoje em mais de um lugar: vira um só · verde = Falta hoje, ou está escondido no código

**Como ler:** o campo em negrito é o id da própria tabela, e cada tabela tem o seu: id da pessoa, id do cartão, id da conta. O campo com seta (→) guarda o id de outra tabela, com o mesmo nome, e a linha leva até ela. Entre parênteses vai o papel da pessoa: titular, quem usa, quem autorizou.

### FINAL DO CARTÃO (nova) *(verde)*

- **id do final do cartão**
- id da pessoa (titular) →
- id da pessoa (quem usa) →
- id do cartão →

### CARTÃO

- **id do cartão**
- id da pessoa (titular) →
- id da pessoa (quem usa) →
- id da conta →

### PESSOA

- **id da pessoa**
- id do acesso →

### ACESSO À FAMÍLIA (login)

- **id do acesso**

### SALDO DO DIA (nova) *(verde)*

- **id do saldo**
- id da conta →

### CONTA (hoje em 5 lugares) *(laranja)*

- **id da conta**
- id da pessoa (titular) →
- id da conexão →

### CONEXÃO COM O BANCO (nova) *(verde)*

- **id da conexão**
- id da pessoa (quem autorizou) →

## Ligações (as setas do desenho)

- PESSOA · id do acesso → ACESSO À FAMÍLIA (login) · id do acesso
- FINAL DO CARTÃO (nova) · id da pessoa (titular) → PESSOA · id da pessoa
- FINAL DO CARTÃO (nova) · id da pessoa (quem usa) → PESSOA · id da pessoa
- CARTÃO · id da pessoa (titular) → PESSOA · id da pessoa
- CARTÃO · id da pessoa (quem usa) → PESSOA · id da pessoa
- CONTA (hoje em 5 lugares) · id da pessoa (titular) → PESSOA · id da pessoa
- CONEXÃO COM O BANCO (nova) · id da pessoa (quem autorizou) → PESSOA · id da pessoa
- FINAL DO CARTÃO (nova) · id do cartão → CARTÃO · id do cartão
- CARTÃO · id da conta → CONTA (hoje em 5 lugares) · id da conta
- CONTA (hoje em 5 lugares) · id da conexão → CONEXÃO COM O BANCO (nova) · id da conexão
- SALDO DO DIA (nova) · id da conta → CONTA (hoje em 5 lugares) · id da conta

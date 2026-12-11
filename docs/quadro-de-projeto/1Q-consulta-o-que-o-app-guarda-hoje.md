<!-- Fonte do quadro de projeto do MoneyTRIO. Página do quadro: Q · Consulta: o que o app guarda hoje -->

← [Índice do esquema de dados](1-esquema-de-dados.md)

# MoneyTRIO: o modelo de dados (o que o app guarda)

Para consulta: como é hoje, pelo código da versão 3.155 (não é a proposta; a proposta está nas páginas A a N). O app guarda cerca de 60 listas; aqui estão as principais, agrupadas por assunto. No centro fica o Lançamento: quase tudo aponta para ele ou para o Compromisso. Em laranja, o que hoje mora em mais de um lugar e pode virar uma coisa só no app novo (a lista completa está na página P). Sem preenchimento, o que o app calcula na hora e não guarda.

**Legenda das cores:** azul = Os dois centros · laranja = Mora em mais de um lugar · cinza = Guardado num lugar só · cinza = Calculado na hora, não é guardado

### Cadastros: quem e onde

- **Pessoa**: no cadastro e como texto solto *(laranja)*
- **Grupo e categoria**: 11 grupos fixos; categorias livres
- **Banco**: cadastro do banco
- **Conta e saldo**: em 5 formatos diferentes *(laranja)*
- **Cartão**: fecha, vence, limite, finais
- **Fatura**: calculada e em mais 2 listas *(laranja)*
- **Loja conhecida**: classifica sozinha pelo nome
- **Regra de categoria**: não existe: está espalhada

### Dia a dia (BudgetONE)

- **Lançamento**: data · valor · categoria · quem pagou · para quem · como pagou · conta ou cartão · de onde veio *(azul)*
- **Compromisso**: conta fixa, assinatura, parcela, aluguel; também o salário e o benefício *(azul)*
- **Comprovante**: do e-mail; liga a um lançamento
- **Compra parcelada**: de canhoto ou print
- **Vencimento do mês**: pendente, agendado, pago
- **Detalhes do compromisso**: seguro, assinatura, boleto
- **A receber**: estorno e reembolso
- **Ainda não cobrado**: compra no cartão em espera
- **Orçamento**: limite por categoria
- **Plano de saúde**: plano, benefício e compromisso *(laranja)*
- **Viagem**: em 4 listas diferentes *(laranja)*
- **RachAÍ**: mesas e viagens
- **Carro**: centro de custo e também bem *(laranja)*
- **IPTU e IPVA**: calculados pelo texto
- **Transferência**: entre contas da família
- **Recibo do exterior**: moeda e IOF

### Investimentos (InvestifyONE)

- **Posição**: ativo, quantidade, preço médio
- **Movimentação**: a aplicação também é lançamento *(laranja)*
- **Extrato importado**: para não importar duas vezes
- **Resgate programado**: data e ativo
- **Meta**: alvo e prazo
- **Cotação**: só no aparelho

### Imposto e empresa (FiscalONE)

- **Declaração do IR**: bens, fontes, pagamentos
- **Documento do IR**: informe, recibo, nota
- **Empresa**: CNPJ, regime, documentos
- **Contas da empresa**: a pagar e a receber
- **Dedução**: calculada dos lançamentos
- **Dependente**: é uma Pessoa com esse papel

### Apoio

- **Arquivo guardado**: PDF e foto, cifrados
- **Importação**: para desfazer em 7 dias
- **Configurações**: preferências e memórias
- **Pendência**: calculada na hora

**Onde tudo isso mora:** sem conta, fica só no aparelho. Com conta, cada item vira um registro cifrado na nuvem, todos na mesma tabela, e os arquivos (PDF e foto) vão para um depósito de arquivos, também cifrados. Quem vê o quê depende do papel da pessoa na família.

### Renda e patrimônio (BudgetONE)

- **Salário**: compromisso, vínculo e lançamentos *(laranja)*
- **Vínculo de trabalho**: empregador, cargo, datas
- **Benefício**: vale e plano, ligados ao salário
- **Bem**: imóvel, carro, FGTS, previdência
- **Dívida**: financiamento e consórcio
- **Patrimônio por mês**: foto de cada mês

## Ligações (as setas do desenho)

- Dia a dia (BudgetONE) · Lançamento → Dia a dia (BudgetONE) · Compromisso
- Dia a dia (BudgetONE) · Lançamento → Cadastros: quem e onde
- Dia a dia (BudgetONE) · Comprovante → Dia a dia (BudgetONE) · Lançamento
- Dia a dia (BudgetONE) · Compra parcelada → Dia a dia (BudgetONE) · Lançamento
- Dia a dia (BudgetONE) · Vencimento do mês → Dia a dia (BudgetONE) · Compromisso
- Dia a dia (BudgetONE) · Detalhes do compromisso → Dia a dia (BudgetONE) · Compromisso

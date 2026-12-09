# Anamnese de produto do Sure (fork comunitário do Maybe Finance)

Foco: PRODUTO, UX e MODELO DE DADOS, para inspirar o redesenho do MoneyTRIO (PWA de finanças da família, Brasil).
Fonte: clone de `github.com/we-promise/sure` (Rails, AGPL-3) em
`/tmp/claude-0/-home-user/9770bcd7-8616-50c2-905b-e78cf501dd05/scratchpad/sure/src`.
Todos os caminhos abaixo são relativos a essa pasta `src/`.

Legenda usada no texto:

- **[visto]**: li no código, no esquema do banco, nas rotas ou nos textos de tradução.
- **[inferido]**: conclusão minha a partir do que li, sem ter rodado o app. Não rodei nada nem instalei nada.

Aviso de licença (para o redesenho): o Sure é AGPL-3. Copiar **ideias**, fluxos e modelo conceitual é livre; copiar
**código** ou textos literais para o MoneyTRIO obrigaria a abrir o código do MoneyTRIO sob AGPL. Use este documento como
referência de conceito, não como fonte de código.

---

## 0. Resumo em uma página

- É um app de "patrimônio + fluxo de caixa" de uma **família** (Family), com vários usuários e papéis, contas de 9 tipos
  (ativos e passivos), um **razão único de lançamentos** (Entry) com três naturezas (Transaction, Valuation, Trade), saldos
  diários **materializados** numa tabela própria (`balances`), e camadas por cima: categorias em 2 níveis, tags,
  estabelecimentos (merchants), regras automáticas, orçamento mensal por categoria com "rolagem", contas a pagar
  recorrentes (Bills) com detecção automática, metas (Goals), investimentos com lotes (FIFO/média), relatórios,
  "Insights" automáticos e um assistente de IA com ~55 funções.
- O fork Sure cresceu MUITO além do Maybe original: hoje são 169 tabelas em `db/schema.rb` (3.503 linhas), cerca de 30
  integrações bancárias/corretoras/cripto, importação de CSV/QIF/PDF (com IA), cofre de extratos, compartilhamento de
  conta por usuário, orçamentos pessoais e da casa, ICS de contas a pagar, MCP para agentes externos, app macOS (Tauri) e
  app Flutter.
- Decisões de desenho mais copiáveis: (1) **classificação receita/despesa pelo sinal do valor**, não pela categoria;
  (2) **"kind" da transação** (normal, transferência, pagamento de cartão, pagamento de empréstimo, aporte em investimento,
  "pontual") decidindo o que entra no orçamento; (3) **transferência = par de duas transações** ligadas por uma tabela
  `transfers`, com casamento automático e "rejeições" memorizadas; (4) **atributos travados** (`locked_attributes`) para
  que a sincronização nunca sobrescreva o que a pessoa editou; (5) **proveniência da categoria** (pessoa, regra, IA,
  classificador bayesiano) visível na tela; (6) saldo de conta = âncora + fluxos, com âncora de abertura, âncora atual e
  "reconciliações".
- Para uma família brasileira: pt-BR está ~97 % traduzido e o formato `R$ 1.234,56` existe, mas **não há Pix, boleto,
  fatura de cartão como entidade, compra parcelada distribuída nas faturas, 13º, IRPF, Open Finance Brasil, nem OFX**. As
  **categorias padrão nem têm tradução pt-BR** (caem para inglês). Detalhes na seção 6.

---

## 1. Inventário de funcionalidades (agrupado)

### 1.1 Navegação geral (onde cada coisa mora)

[visto] `app/views/layouts/application.html.erb` (linhas 1-22) e `app/helpers/application_helper.rb` (linhas 120-195):

- Barra lateral estreita (desktop, 84 px) ou barra inferior (celular) com: **Início** (painel), **Transações**,
  **Contas a pagar** (Bills, só para quem tem "recursos em prévia" ligados e detecção de recorrência ativa),
  **Relatórios**, **Orçamentos** (ou **Planejamento** = hub de Orçamentos + Metas, na prévia), **Carteira** (Portfolio,
  prévia, só desktop) e **Assistente** (só no celular; no desktop o assistente fica num painel lateral à direita).
- Painel lateral esquerdo redimensionável com a **lista de contas** em abas "Todas / Ativos / Dívidas", agrupadas por
  tipo, com reordenação manual por arrastar e "expandir/recolher tudo" (`app/views/accounts/_account_sidebar_tabs.html.erb`).
- Painel lateral direito com o **chat do assistente** (`application.html.erb` linha ~214, `chat-container`).
- Topo no celular: botão do painel de contas, botão de Insights, logo central, **botão de privacidade (olho)** e menu do
  usuário.
- **Modo privacidade** [visto]: botão olho que borra valores marcados com a classe `privacy-sensitive` (presente em 110
  telas, `grep privacy-sensitive app/views`). Ótimo para abrir o app em público.
- **Recursos em prévia** por usuário (`users.preferences.preview_features_enabled`, `app/models/user.rb` linhas 70-76 e
  1042) com bolinha violeta no ícone do menu. Bills, Planejamento, Metas e Carteira estão atrás dessa bandeira.
- Layout "intro" [visto] (`users.ui_layout` = `dashboard` ou `intro`, `app/models/user.rb` linhas 79-83 e 1054-1067):
  usuários **convidados** (role `guest`) podem cair numa interface centrada no chat, sem barra lateral; a "Início" vira o
  chat. Ideia interessante para um membro da família que só quer perguntar.
- Configurações em seções (`app/views/settings/_settings_nav.html.erb`):
  - Geral: Contas, Sincronização bancária (só admin), Preferências, Aparência, Perfil, Segurança, Pagamento.
  - Transações: Categorias, Tags, Regras, Estabelecimentos, Transações recorrentes, Casamentos automáticos (auto
    matches), Cofre de extratos (só admin).
  - Avançado: Prompts de IA, Classificador, Uso de IA (tokens/custo), Chaves de API, MCP, Debug, Jobs, Auto-hospedagem,
    Importações, Exportações, SSO, Usuários, Saúde do sistema.
  - Outros: Guias, Novidades (changelog), Feedback.
  - Busca dentro das configurações com atalho `/` e `Esc` para voltar (`app/views/settings/_settings_search.html.erb`).

### 1.2 Contas e tipos de conta

[visto] `app/models/concerns/accountable.rb` linha 4: `TYPES = Depository Investment Crypto Property Vehicle OtherAsset
CreditCard Loan OtherLiability`. A coluna `accounts.classification` é **calculada no banco** (coluna virtual,
`db/schema.rb`, tabela `accounts`): Loan, CreditCard e OtherLiability = `liability`; o resto = `asset`.

| Tipo (tabela própria) | Ativo/Passivo | Subtipos [visto] | Campos específicos [visto em db/schema.rb] |
|---|---|---|---|
| Depository ("Dinheiro/Conta") | ativo | cash, checking, savings, hsa, cd, money_market (`app/models/depository.rb`) | só `subtype` |
| Investment | ativo | ~60 subtipos por país: EUA (401k, IRA...), Reino Unido (ISA, SIPP), Canadá (TFSA, RRSP...), Austrália (Super), Europa (PEA, Assurance Vie, Pillar 3a, Riester), Índia (23) — **nenhum do Brasil** (`app/models/investment.rb` linhas 11-60) | `subtype`; cada subtipo tem `tax_treatment` (tributável, diferido, isento, vantajoso) |
| Crypto | ativo | wallet, exchange | `tax_treatment` |
| Property (imóvel) | ativo | casa, apartamento, terreno, comercial, rural... (`app/models/property.rb`) | área, ano, provedor de avaliação automática (AVM: Rentcast, Realie, Chimnie, TerrascoutX), `cost_tag_id` (tag que agrupa custos do imóvel) |
| Vehicle | ativo | — | marca, modelo, ano, quilometragem |
| OtherAsset | ativo | — | — |
| CreditCard | passivo | credit_card | limite disponível, APR, anuidade, **dia de fechamento** (`statement_close_day`), **dia de vencimento** (`due_day`), pagamento mínimo, validade |
| Loan (empréstimo/financiamento) | passivo | mortgage, student, auto, home_equity, line_of_credit, business, other | taxa, tipo de taxa, prazo em meses, data de início, entrada, seguro, convenção de dias (30/360, actual/365), **tabela de taxa variável** (`variable_rate_schedule`), "só amortiza principal" |
| OtherLiability | passivo | — | — |

Detalhes de UX e regras das contas:

- Criar conta [visto em `docs/onboarding/guide.md` seção 6]: "Adicionar conta" → escolher tipo → "Informar saldo" (manual)
  ou "Conectar com <provedor>" (se configurado e se for admin) → nome, **saldo em uma data**, **data do saldo inicial**
  (padrão: dois anos atrás), subtipo.
- Estados da conta [visto] `app/models/account.rb` linhas 242-247 (AASM): `active`, `draft` (rascunho, por exemplo
  durante vinculação a provedor [inferido]), `disabled` (desativada, some das listas mas mantém histórico),
  `pending_deletion`.
- "Excluir dos relatórios" (`accounts.exclude_from_reports`) e "ativar/desativar" por rota (`config/routes.rb`:
  `toggle_active`, `toggle_exclude_from_reports`).
- Conta padrão do usuário (`users.default_account_id`, rotas `set_default`/`remove_default`) para pré-selecionar no
  formulário de lançamento.
- Dono da conta (`accounts.owner_id`) e **compartilhamento por pessoa** (tabela `account_shares`) com 3 níveis
  [visto `app/models/account_share.rb`]: `full_control`, `read_write` (pode anotar: categoria, tags, notas,
  estabelecimento), `read_only`; e `include_in_finances` (se aquela conta compartilhada entra nos números de quem a vê).
  Padrão da família: contas novas nascem "compartilhadas" ou "privadas" (`families.default_account_sharing`).
- Logo da conta: automático pelo domínio da instituição ou enviado pela pessoa (`logo_selection`, `institution_domain`).
- Cartão de crédito tem aba "Visão geral" com fatura [visto `config/locales/views/credit_cards/en.yml` linhas 20-95 e
  `app/models/credit_card.rb`]: "Fatura fecha em X (N dias)", "Vence em Y", "Saldo da fatura", "Desde a última fatura",
  "Pagamentos aplicados", "Pago / Parcialmente pago", juros estimados, alerta quando o pagamento fica no mínimo. Se não
  houver ciclo configurado, mostra estado vazio pedindo dia de fechamento e vencimento. **Atenção**: não existe entidade
  "fatura"; o ciclo é calculado a partir das datas das transações (ver seção 6).
- Empréstimo tem abas: visão geral, cronograma (amortização), progresso, pagamentos, **amortizações extras**
  (`app/views/loans/tabs/`).
- Imóvel tem tela de endereço, saldos históricos e "atualizar avaliação" por provedor (`config/routes.rb`, bloco
  `resources :properties`).
- Cada conta mostra **minigráfico** (sparkline) e o grupo por tipo também (`accountable_sparklines`).

### 1.3 Lançamentos (Transações)

Tela `/transactions` [visto `app/views/transactions/`]:

- Lista paginada com **resumo no topo** (totais do filtro: entradas, saídas, contagem; `_summary.html.erb`), abas
  "Transações" e "**Próximas**" (lançamentos futuros e recorrências projetadas; `_upcoming.html.erb`).
- **Busca + filtros** [visto `app/models/transaction/search.rb` linhas 182-216 e
  `app/views/transactions/searches/filters/`]: texto, conta, data (início/fim), tipo (receita/despesa/transferência),
  status (pendente/confirmado), status de conciliação, categoria (inclui "Sem categoria"), estabelecimento (inclui "Sem
  estabelecimento"), tag, valor (operador + valor, ou mínimo/máximo), **origem da categoria pela IA**, **tem anexo**,
  "atualizações de saldo" e "só contas ativas". Os filtros aparecem como "badges" removíveis; o filtro fica salvo na
  sessão (`clear_filter`).
- **Seleção múltipla** com barra de ações (`_selection_bar.html.erb`): editar em lote, excluir em lote.
- **Edição em lote** (drawer, `app/views/transactions/bulk_updates/new.html.erb`, textos em
  `config/locales/views/transactions/en.yml` linhas 9-30): data, nome, categoria, estabelecimento, tags, notas, status de
  conciliação, com "(sem alteração)" como padrão em cada campo.
- **Categorizar rápido** (wizard, `app/views/transactions/categorizes/`, textos linhas 279-310): agrupa as transações sem
  categoria por estabelecimento ou nome (`app/models/transaction/grouper/by_merchant_or_name.rb`), mostra "N transações
  sem categoria restantes", permite desmarcar exceções, atribuir uma categoria ao grupo inteiro e, com um clique, **criar
  a regra** "Futuras despesas com nome contendo X recebem esta categoria". Botões "Pular" e "Sair". Excelente padrão.
- Novo lançamento [visto `app/views/transactions/_form.html.erb`]: abas **Despesa | Receita | Transferência**
  (`shared/transaction_type_tabs`), nome com **autocompletar a partir do histórico** (`name_suggestions`), conta,
  **valor com calculadora embutida** (+ − × ÷; teclas para toque abrem sob o campo, porque o teclado numérico do celular
  não tem operadores; `app/views/shared/_money_field.html.erb` linhas 150-175), data, categoria, taxa de câmbio
  personalizada quando a moeda difere da conta.
- Opção de **gerar nome automático** quando vazio ("Categoria - Estabelecimento") por preferência da família
  (`families.auto_generate_transaction_names`, `app/models/entry.rb`).
- Detalhe da transação (drawer): nome, data, valor, categoria **com proveniência** (de onde veio: você, regra, IA,
  classificador; `_category_provenance.html.erb`, `Transaction::CategoryProvenance`), estabelecimento, tags, notas,
  **anexos** (até 10 por transação, 10 MB cada, imagens e PDF; `app/models/transaction.rb` linhas 18-31), "Excluir"
  (desconsiderar), "Pontual" (one-time), marcar como recorrente, **dividir** (split), converter em operação de
  investimento, casar como transferência, mesclar duplicata pendente, desbloquear (liberar edição pela sincronização),
  conciliar.
- **Dividir transação** (split) [visto `config/locales/views/splits/en.yml`, `entries.parent_entry_id`]: uma transação
  vira várias partes com categorias diferentes (ex.: compra no mercado = Supermercado + Farmácia); o pai fica escondido
  dos totais (`Entry.excluding_split_parents`), "Desfazer divisão" restaura.
- **Conciliação manual estilo talão de cheques** [visto `app/models/entry.rb`, enum `reconciled_status`]:
  não conciliado → compensado → conciliado, clicando no selo; só aparece em contas manuais.
- **Duplicatas pendentes**: quando o banco manda primeiro "pendente" e depois "confirmado", o app sugere mesclar
  (`pending_duplicate_merges`, `merge_duplicate`/`dismiss_duplicate`).
- Lançamento manual que depois chega pelo banco é **casado automaticamente** em vez de duplicar [visto no comentário de
  `app/models/entry.rb`, `Account::ProviderImportAdapter`].
- Lançamentos com data futura são "agendados": o saldo projetado da conta os soma (`Account#projected_balance_money`,
  `app/models/account.rb` linhas 45-85).

### 1.4 Transferências

[visto `app/models/transfer.rb`, `app/models/family/auto_transfer_matchable.rb`, tabelas `transfers` e
`rejected_transfers`]

- Uma transferência é **um par**: transação de saída numa conta + transação de entrada na outra, ligadas por uma linha em
  `transfers` (`outflow_transaction_id`, `inflow_transaction_id`, `status` pendente/confirmada, `notes`). Pode ter
  **transações de tarifa** penduradas (`fee_transactions`; tarifa de origem e de destino).
- O tipo ("kind") da perna de saída depende da conta de destino (`Transfer.kind_for_account`, linhas 38-58): para
  empréstimo = `loan_payment`; para cartão = `cc_payment`; para investimento/cripto = `investment_contribution` (a menos
  que a origem também seja investimento); senão `funds_movement`.
- **Casamento automático**: a cada sincronização o app procura pares de valores opostos em contas diferentes da mesma
  família, dentro de **4 dias** (até 30 dias para confirmar manualmente), com tolerância de câmbio de 10 % quando as
  moedas diferem (configurável por variável de ambiente). Fica "pendente" até a pessoa confirmar ou rejeitar.
- **Rejeições memorizadas** (`rejected_transfers`): se a pessoa disser "não é transferência", o par nunca mais é sugerido.
- Na lista aparece uma dica "**Transferência?**" quando há um par provável, com janela mais estreita (2 dias, 3 %), para
  não incomodar (linhas 14-19 do concern).
- Tela "Casamentos automáticos" nas configurações (`auto_matches`, com edição em lote) e possibilidade de desligar o
  casamento automático por família (`families.auto_match_transfers_disabled`).
- Transferência também pode virar recorrente (`mark_as_recurring`) e ter tags.

### 1.5 Categorias, subcategorias, tags e estabelecimentos

Detalhe completo na seção 3. Resumo:

- Categorias em **no máximo 2 níveis** (pai e filho; validação `category_level_limit`, `app/models/category.rb`
  linhas ~450-455), com cor (a subcategoria herda a cor do pai) e ícone (Lucide; o app **sugere o ícone pelo nome**,
  `ICON_KEYWORDS`).
- Tags simples com cor, muitas-para-muitas com transações.
- Estabelecimentos (merchants) com logo, site e cor; os que vêm do banco ficam separados dos criados pela família.
- Mesclar categorias, mesclar estabelecimentos, apagar com substituição, "restaurar padrão", "travar criação de
  categorias".

### 1.6 Regras (auto-categorização)

[visto `app/models/rule.rb`, `app/models/rule/registry/transaction_resource.rb`, `app/models/rule/condition_filter.rb`,
tabelas `rules`, `rule_conditions`, `rule_actions`, `rule_groups`, `rule_runs`]

- Uma regra tem nome, **data de vigência** (só vale para transações a partir dela), ativa/inativa, **posição** (ordem),
  grupo opcional, "parar de processar as próximas" (`stop_processing`) e "aplicar imediatamente".
- **Condições** (10 tipos): nome, valor, tipo (receita/despesa/transferência), estabelecimento, categoria, tag, detalhes,
  detalhe adicional, notas, conta. Condição **composta** com E/OU (`condition_type = "compound"`, `parent_id`).
- Operadores [visto linhas 14-40]: texto (contém, não contém, começa com, termina com, **regex**, igual, diferente, vazio,
  não vazio); número (>, >=, <, <=, =, ≠); seleção (=, ≠, vazio, não vazio).
- **Ações** (15): definir categoria, tags, estabelecimento, nome, notas; acrescentar às notas; rótulo de investimento;
  **excluir** (desconsiderar); **marcar como transferência/pagamento**; **dividir** a transação; **enviar e-mail de
  aviso**; preencher estabelecimentos semelhantes; categorizar pelo classificador bayesiano; **categorizar por IA**;
  detectar estabelecimento por IA.
- Grupos de regras (pastas), reordenação por arrastar (inclusive com teclado e toque, `app/views/rules/_drag_handle.html.erb`),
  "pré-visualizar quantas transações seriam afetadas" antes de aplicar (`confirm`/`apply`, `preview_rule`), "aplicar
  todas", histórico de execuções (`rule_runs`: processadas, modificadas, na fila, aguardando IA, erro).
- Avisos de "quer criar uma regra?" depois de recategorizar manualmente, que podem ser dispensados
  (`users.rule_prompt_dismissed_at`, `rule_prompts_disabled`).
- Importação/exportação de regras por CSV (`RuleImport`).

### 1.7 Classificação automática sem e com IA

- **Classificador bayesiano local** [visto `app/models/family/bayes_categorizer.rb`, comentário das linhas 1-13]:
  aprende com as transações já categorizadas da família (palavras do nome, notas, estabelecimento, conta, direção e faixa
  de valor), **sem provedor externo**, com tela de ajuste em Configurações → Classificador (rodar, avaliar, achar melhor
  configuração, travas). Limiar de confiança por família (`families.categorization_confidence_threshold`, padrão 0,7).
- **Limpador de descrições sem IA** [visto `app/models/transaction/label_normalizer.rb` e `.../dictionary.rb`]:
  transforma "CB 02/09 CARREFOUR" em "CARREFOUR" removendo marcadores por região (data, "COMPRA COM CARTÃO", "DÉBITO
  AUTOMÁTICO", "PIX ENVIADO", "TARIFA", "ESTORNO"...). Isso faz a detecção de recorrências e a categorização funcionarem
  mesmo sem IA. Para o MoneyTRIO, um dicionário brasileiro desses (Nubank, Itaú, "PAG*", "IFD*", "PIX QRS"...) tem muito
  valor [inferido].
- **IA** (opcional): auto-categorizar, detectar estabelecimento, sugerir nome, ler PDF, configurar conta a pagar, gerar
  textos de insights. Cada atribuição automática fica registrada em `data_enrichments` (fonte, valor, metadados) para
  mostrar a proveniência e poder desfazer.

### 1.8 Orçamentos

[visto `app/models/budget.rb`, `app/models/budget_category.rb`, tabelas `budgets`, `budget_categories`, `budget_shares`;
telas `app/views/budgets/`]

- Orçamento **mensal**, um por mês (rota `/budgets/:month_year`), com **renda esperada** e **gasto orçado** total, e um
  valor por categoria (`budget_categories.budgeted_spending`). Subcategorias ficam dentro do pai.
- **Rolagem** por categoria (`rollover_enabled`, `rolled_over_amount`): o que sobrou passa para o mês seguinte
  (envelope); a escolha "herda" para os meses seguintes (comentário linhas 169-174).
- "**Copiar mês anterior**" (`copy_previous`), "Disponível para distribuir", aviso de "distribuiu mais do que orçou"
  (`_over_allocation_warning.html.erb`), rosca de orçado x gasto, abas orçado/realizado.
- **Dinheiro em caixa ao lado do plano** (comentário linhas 220-280): mostra "quanto há de fato nas contas" e quanto
  está **reservado para metas**, separado do plano, para não confundir previsão com saldo. Ideia excelente.
- **Mês personalizado**: a família escolhe o dia em que o "mês" começa (1 a 28; `families.month_start_day`,
  `app/models/budget.rb` linha 50). Útil para quem recebe dia 5 ou dia 20.
- **Orçamento da casa e orçamentos pessoais** (`families.household_budget_enabled`, `families.personal_budgets`,
  `budgets.user_id`): cada membro pode ter o seu, e **compartilhar** com outro membro só leitura ou leitura+escrita
  (`budget_shares`); seletor de "dono" do orçamento (`_owner_switcher.html.erb`).
- O que entra no orçamento é decidido pelo "kind" da transação (seção 2.4): transferências comuns, pagamentos de cartão e
  lançamentos "pontuais" ficam fora; pagamento de empréstimo e aporte em investimento contam como despesa (o aporte pode
  deixar de contar, `families.investment_contributions_as_spending`).

### 1.9 Contas a pagar, assinaturas e recorrências (Bills)

[visto `app/models/recurring_transaction.rb` linhas 30-45, `docs/hosting/recurring-bills.md`, tabelas
`recurring_transactions`, `recurrence_rules`, `recurring_occurrences`, `recurring_allocations`,
`recurring_price_changes`, `recurring_match_rejections`, `recurring_transaction_suggestions`; telas `app/views/bills/`]

- **Detecção automática**: agrupa o histórico por estabelecimento/nome, valor parecido (tolerância padrão 7,5 %) e dia
  parecido; precisa de **3 ocorrências** para virar série. Nasce como **sugestão** numa faixa de revisão ("confirmar" ou
  "dispensar"); dispensar deixa uma "lápide" e nunca mais sugere. Roda após cada sincronização/importação e toda noite.
- Tipos (`bill_type`): conta (bill), **assinatura**, **parcelamento** (installment), **renda**, transferência, outro.
- Agenda flexível (`recurrence_rules`): semanal, mensal, anual, intervalo N, dia do mês (inclusive "último dia" = -1),
  "N-ésimo dia da semana" (ex.: 2ª segunda-feira), fim nunca / em data / **após N vezes** (parcelas), ajuste de fim de
  semana (pular, antes, depois). Existe coluna `holiday_calendar`, mas [inferido] ela só é exportada/importada, não há
  calendário de feriados implementado (`grep holiday_calendar app` só acha `data_exporter.rb` e `data_importer.rb`).
- Valor: fixo, média ou último; faixa mínima/máxima esperada; **detecção de reajuste de preço** (`recurring_price_changes`).
- Cada ocorrência (`recurring_occurrences`) tem status **agendada, paga, pulada, perdida**, pode ser **adiada**
  (snooze), ter valor sobrescrito, e é ligada a uma ou mais transações reais por **alocações** (`recurring_allocations`:
  automática, confirmada pela pessoa ou criada por ela; suporta pagamento parcial e um pagamento cobrindo várias contas).
- Campos práticos: débito automático (`autopay`), **link de pagamento** (`payment_url`), aviso N dias antes
  (`notify_days_before`), fim do período de teste (`trial_ends_on`), renovação (`renews_on`), cancelada em.
- Visões da tela Bills (`app/controllers/bills_controller.rb` linha 27): **Resumo**, **Todas**, **Calendário**,
  **Contracheque** ("o que vence antes do próximo pagamento?", `paycheck_planner.rb`, textos em
  `config/locales/views/bills/en.yml` linhas 15 e 158-226), e Histórico. KPIs do mês, "pulso do mês", total pago no ano,
  resumo de assinaturas.
- **Feed de calendário ICS** com token privado (`bills_feed/:token.ics`, `families.bills_feed_token`): as contas a pagar
  aparecem no Google Agenda/Apple Calendar da pessoa.
- Revisão por IA das contas e "configuração inteligente" de uma conta a partir de uma transação.

### 1.10 Patrimônio líquido e histórico de saldos

- Painel com gráfico de patrimônio (ativos − passivos) por período (`app/models/period.rb`: último dia, semana atual,
  7 dias, mês atual, mês passado, 30, 90 dias, ano atual, 365 dias, 5 anos, 10 anos, tudo).
- "Balanço" (balance sheet) agrupado por tipo de conta, com peso de cada grupo
  (`app/views/pages/dashboard/_balance_sheet.html.erb`, `_group_weight.html.erb`).
- Cada conta tem gráfico próprio de saldo diário (vem da tabela `balances`, ver seção 2.3).
- Atualização de valor por "reconciliação" (para imóvel, carro ou conta manual: "o saldo hoje é X"), que vira um
  lançamento do tipo Valuation.

### 1.11 Investimentos

[visto tabelas `holdings`, `holding_lots`, `holding_lot_disposals`, `trades`, `securities`, `security_prices`,
`security_splits`; `docs/onboarding/guide.md` seção 8]

- Operações (Trade): compra/venda com quantidade, preço, taxa, ativo; rótulos de atividade (Compra, Venda, Dividendo,
  Reinvestimento, Juros, Tarifa, Transferência, Aporte, Resgate, Câmbio...; `Transaction::ACTIVITY_LABELS`).
- Posições (Holding) diárias por ativo, com **custo médio ou FIFO** por conta (`accounts.cost_basis_method`), **lotes**
  com data de aquisição, baixas por venda, desdobramentos/grupamentos (`security_splits`).
- Custo de aquisição com prioridade **Manual > Calculado > Provedor**, e cadeado quando a pessoa edita (guia, seção 8).
- Classificação do ativo (classe e subclasse: ação, ETF, fundo, título, cripto, metal...; país, setor), com origem
  (provedor, manual, IA, padrão).
- Provedores de preço [visto `app/models/provider/`]: Yahoo Finance, Alpha Vantage, EODHD, Tiingo, Twelve Data, MOEX,
  Tinkoff. [inferido] O Yahoo cobre B3 (tickers `.SA`), mas nada no código trata B3, Tesouro Direto, CDB ou fundos
  brasileiros de forma especial.
- Hub **Carteira** (prévia, desktop): KPIs, desempenho, gráfico de índice, posições, contas
  (`app/views/portfolios/`).
- Converter uma transação comum em operação de investimento (`convert_to_trade`).

### 1.12 Várias moedas e câmbio

[visto tabelas `exchange_rates`, `exchange_rate_pairs`; `app/models/family.rb` linhas 184-243;
`app/models/income_statement/scoped_transactions_query.rb` linhas 23-33]

- A família tem **moeda principal** e uma lista de **moedas habilitadas** (`families.currency`,
  `families.enabled_currencies`). Cada conta tem a sua moeda; cada lançamento guarda valor + moeda **originais**.
- Conversão feita **na hora da consulta**, pela cotação do dia do lançamento (`ExchangeRate.rate_sql`), com tabela de
  cotações diárias. Sem cotação, o valor é **deixado de fora** (não contado como 1) e a tela avisa
  (`shared/exchange_rate_notes`).
- Taxa personalizada por transação (`transactions.extra.exchange_rate`), útil para compras no exterior no cartão.
- Provedor de câmbio padrão [visto] Frankfurter (BCE), que inclui BRL [inferido pela cobertura pública do BCE].

### 1.13 Importações

[visto `app/models/import.rb` linhas 50-75; tabelas `imports`, `import_rows`, `import_mappings`, `import_sessions`]

- Tipos: transações (CSV), operações de investimento (CSV), contas (CSV), **Mint**, **Actual**, **YNAB**, **Monarch**,
  categorias, regras, estabelecimentos, **PDF (com IA)**, **QIF**, e o próprio formato **Sure** (exportação completa,
  em pedaços).
- Assistente em passos [visto `config/routes.rb` bloco `resources :imports`]: Enviar arquivo → **Configurar** (mapear
  colunas: data, nome, valor, conta, categoria, tags, notas, moeda; separador; formato de data; **formato de número**
  incluindo `1.234,56`; convenção de sinal "entradas positivas" ou "colunas de tipo") → **Limpar** (corrigir linhas
  inválidas uma a uma) → **Mapear** (categoria do arquivo → categoria do app, conta → conta, tag → tag, com "criar se
  não existir") → **Confirmar** → Publicar. Pode **desfazer** uma importação inteira (`revert`) e aplicar um "modelo" de
  importação anterior (`apply_template`).
- **PDF com IA**: lê extrato de banco, de cartão, de investimento, contratos; extrai lançamentos para um rascunho de
  importação; faz "conferência de leitura" (`readback_verification`) e marca lançamentos já existentes como conciliados.
- **Cofre de extratos** (Statement Vault, `account_statements`): guarda PDF/CSV/XLSX de extratos por conta, detecta
  período, saldo inicial e final (reconhece rótulos em PT, entre outros idiomas; guia seção 7), sugere a conta pelos
  últimos 4 dígitos/nome do banco, e **compara o saldo do extrato com o saldo calculado** do app.
- **Não há OFX** [visto: `grep -ri ofx app config lib docs` não acha suporte].

### 1.14 Exportações

[visto `app/models/family/data_exporter.rb`]

- Exportação completa da família em **ZIP**: `accounts.csv`, `transactions.csv`, `trades.csv`, `categories.csv`,
  `merchants.csv`, `rules.csv`, `attachments.json` e `all.ndjson` (tudo, reimportável), processada em segundo plano com
  lista de exportações, download e cancelamento.
- Relatórios exportam o detalhamento de transações em CSV, têm **versão para impressão** e instruções para puxar dados
  no **Google Sheets** (`reports#print`, `google_sheets_instructions`).

### 1.15 Relatórios e painel

- **Painel (Início)** [visto `app/controllers/pages_controller.rb` linhas 10-40]: widgets **reordenáveis, ocultáveis e
  com largura/altura ajustável** ("modo personalizar"): feed de Insights, **Sankey de fluxo de caixa** (de onde vem e para
  onde vai o dinheiro), fluxo de dinheiro (barras dos últimos 6 meses), tendência de gastos (com comparação com até 5
  meses anteriores e filtro de categorias), rosca de saídas por categoria, rosca de fluxo, resumo de investimentos,
  gráfico de patrimônio, balanço. Cada widget só calcula se estiver visível.
- **Relatórios** [visto `app/controllers/reports_controller.rb` linhas 368-423]: patrimônio, tendências e insights,
  **gasto vs. normal** (comparado com a mediana), desempenho de investimentos, fluxos de investimento, detalhamento de
  transações por categoria, **maiores despesas**, desempenho do orçamento. Seções reordenáveis; seletor de período
  (mês, trimestre, ano, personalizado); filtro por tags.
- **Insights automáticos** [visto `app/models/insight/generators/`]: tarifas bancárias, conta não coberta pelo saldo,
  orçamento em risco, alerta de fluxo de caixa, peso dos compromissos fixos, dinheiro parado, mudança na parcela do
  empréstimo, meta "mantida" esgotada, marco de patrimônio, mudança na taxa de poupança, gasto fora do padrão, auditoria
  de assinaturas. Cada insight tem prioridade, pode ser lido/dispensado, gera push quando alto.

### 1.16 Metas (Goals)

[visto `app/models/goal.rb`, tabelas `goals`, `goal_accounts`, `goal_pledges`; `docs/llm-guides/goals.md`]

- Tipos: **pontual** (juntar X até a data Y) e **mantida** (ex.: reserva de emergência que se repõe).
- Alvo fixo ou "**N meses de despesas**" (calculado pela mediana dos gastos mensais).
- Progresso pelo **saldo** das contas vinculadas ou pelas **contribuições**.
- Liga uma ou várias contas, inteira ou com valor reservado (`goal_accounts.allocated_amount`).
- **Promessas de depósito** (pledges): "vou transferir R$ 500 para a meta"; o app reconhece a transferência quando ela
  chega e fecha a promessa; expira se não vier.
- Estados: ativa, pausada, concluída, arquivada; "consumir" a meta (registrar que o dinheiro foi gasto no objetivo);
  projeção, anel de progresso, cor e ícone.

### 1.17 Assistente de IA (chat)

[visto tabelas `chats`, `messages`, `tool_calls`, `llm_usages`; `app/models/assistant/function/` (55 arquivos)]

- Chat com histórico, título, repetir resposta, aviso de tempo esgotado. Três modos por família
  (`families.assistant_type`): embutido (OpenAI/Anthropic), externo (agente próprio via gateway) e "só MCP" (some o chat).
- Funções que o assistente pode chamar: ler contas, balanço, DRE (receitas/despesas), transações, sem categoria,
  orçamento, metas, holdings, contas a pagar, regras, tags, estabelecimentos, extratos, "plano do contracheque";
  **e também escrever**: criar/alterar/apagar transação, categoria, tag, regra (com pré-visualização), conta a pagar,
  registrar pagamento, criar meta, atualizar orçamento, casar/desfazer transferência, registrar avaliação, definir saldo
  inicial, enviar extrato.
- **Consentimento de IA por usuário** (`users.ai_enabled`), prompts editáveis por família (`ai_prompt_overrides`),
  medidor de tokens e custo estimado por operação (`llm_usages`, tela "Uso de IA").
- MCP para assistentes externos (Claude Desktop etc.) com token e escopo por usuário (`docs/hosting/mcp.md`).

### 1.18 Família, vários usuários, papéis e convites

[visto `app/models/user.rb` linha 68; `app/models/invitation.rb` linha 14; tabelas `families`, `users`,
`invitations`, `invite_codes`, `account_shares`, `budget_shares`, `impersonation_sessions`]

- Família com nome, país, moeda, idioma, fuso, formato de data, "apelido" (**Família** ou **Grupo**, `MONIKERS`).
- Papéis: `super_admin` (primeiro usuário da instalação), `admin`, `member`, `guest`. Convite por e-mail com papel
  (admin, member, guest), **convite em lote** (só member/guest), códigos de convite para cadastro em instalações
  fechadas.
- Só admin conecta bancos e vê o cofre de extratos.
- Compartilhamento por conta e por orçamento (já descritos), "incluir nas minhas finanças".
- Suporte com **personificação aprovada pelo usuário** (o admin pede, o usuário aprova, tudo registrado em log).
- Sair da família levando as próprias contas (código em `app/models/user.rb` ~linhas 460-470) [inferido].

### 1.19 Primeiro acesso (onboarding)

[visto `app/controllers/onboardings_controller.rb`, `app/views/onboardings/`]

1. Criar conta (na instalação nova, cai direto em "Criar conta").
2. **Perfil e família**: nome, nome da família, "Família ou Grupo", país.
3. **Preferências**: moeda, idioma, formato de data, com **pré-visualização ao vivo** (gráfico e valores de exemplo
   formatados; `preferences.html.erb` linhas 29-72).
4. **Ferramentas/IA**: quais ferramentas a pessoa já usa (para sugerir importação) e modo de IA.
5. (Versão paga) Período de teste.
6. Painel vazio "Nenhuma conta ainda" com chamada para adicionar conta (manual, conexão ou importação).

Depois: guias dentro do app (Configurações → Guias), "Novidades" (destaques da versão com "dispensar",
`release_highlights`), pesquisas de feedback por recurso (PostHog, `docs/llm-guides/feedback-surveys.md`).

### 1.20 Configurações e preferências

- Preferências da família: moeda, moedas extras, idioma, país, fuso, formato de data, **dia de início do mês**, gerar
  nomes automáticos, sincronizar ao entrar, conciliação manual, orçamento da casa/pessoal, aportes contam como gasto,
  casamento automático de transferências, recorrências ligadas.
- Preferências do usuário: tema (claro/escuro/sistema, atalho de teclado `t t`), período padrão do painel, ordem das
  contas, barra lateral, painel de IA, idioma próprio.
- Segurança: 2FA por app (TOTP) com códigos de recuperação, **passkeys (WebAuthn)**, SSO (OIDC), sessões ativas.
- Chaves de API com escopos e validade.

### 1.21 Notificações

- **Web push** (navegador/PWA; `web_push_subscriptions`, botão "testar notificação"), **push iOS** (`push_subscriptions`),
  e-mail por **ação de regra** ("me avise quando entrar transação X", `Rule::ActionExecutor::SendEmailNotification`,
  com deduplicação em `notification_deliveries`), push de insights de prioridade alta e de "orçamento em risco"
  (preferência `push_budget_warnings_enabled`), aviso N dias antes de conta a pagar, e o feed ICS.

### 1.22 Busca e filtros

- Filtros ricos na lista de transações (1.3), filtros nas regras (`app/views/rules/_filters.html.erb`), filtro de
  atividade por conta (`activity_filters`), filtros nos widgets do painel, busca nas configurações com `/`, busca em
  listas de categoria/tag/estabelecimento com teclado.

### 1.23 App de celular

[visto `mobile/README.md`, `mobile/lib/screens/`, `mobile/l10n.yaml`]

- Flutter (Android/iOS), login com OAuth, MFA, SSO, **trava por biometria**, painel, contas, lista de transações,
  criar/editar/dividir transação, orçamentos, fluxo de caixa, **calendário**, chat com o assistente, configurações,
  visualizador de log. O README diz "basic" (login e saldos); as telas mostram mais [inferido: README desatualizado].
- Traduções só em inglês e sueco (`mobile/lib/l10n/app_en.arb`, `app_sv.arb`). **Sem português.**

### 1.24 App desktop

[visto `desktop/README.md`] Casca macOS (Tauri 2 + WKWebView) que carrega o app web de um servidor que a pessoa indica;
sem modelo de dados próprio; `.dmg` sem assinatura Apple.

### 1.25 Auto-hospedagem e versão gerenciada

[visto `README.md`, `docs/hosting/`] Docker compose, Render (com/sem IA), PikaPods etc. Postgres + Redis + Sidekiq. Versão
gerenciada com assinatura Stripe (`subscriptions`). Primeiro usuário vira super admin.

### 1.26 API

[visto `config/routes.rb` bloco `namespace :api`, `docs/api/openapi.yaml`] REST v1 com login próprio (signup, login,
refresh, SSO), chaves de API, e recursos: contas, extratos, saldos, orçamentos, categorias, estabelecimentos, regras e
execuções, ativos e preços, tags, transações (com split), operações, posições, transferências, valorizações,
recorrências, exportações, importações em pedaços (sessões), uso, fluxo de caixa, "gasto vs normal", balanço, insights,
push, sincronização, chats.

### 1.27 Integrações bancárias (só no nível de funcionalidade)

[visto `app/models/*_item.rb` e `docs/onboarding/guide.md`] Plaid (EUA/UE), SimpleFIN, Lunch Flow, Enable Banking (UE),
TrueLayer (Reino Unido), Monobank (Ucrânia), Fio (Tchéquia), Redbark/Up (Austrália), Akahu (NZ), Mercury, Brex, Wise,
corretoras (IBKR, Questrade, SnapTrade, Trading 212, Trade Republic, Indexa, Sharesight), cripto (Coinbase, Binance,
Kraken, CoinSpot, CoinStats, carteiras on-chain), Apple FinanceKit. **Nenhuma brasileira** (sem Pluggy, Belvo ou Open
Finance Brasil; `grep -i "pluggy\|belvo\|openfinance"` vazio).

---

## 2. Modelo de dados

### 2.1 Esboço ER (texto)

```
Family (1) ─┬─< User (role: super_admin|admin|member|guest; preferences jsonb; ai_enabled)
            │      ├─< AccountShare >─ Account      (permission: full_control|read_write|read_only; include_in_finances)
            │      ├─< BudgetShare (owner → viewer, read_only|read_write)
            │      ├─< Chat ─< Message ─< ToolCall
            │      └─< Session, ApiKey, WebauthnCredential, PushSubscription, WebPushSubscription
            ├─< Invitation (email, role, token_digest, expires_at)
            ├─< Account ──(delegated type "accountable")──> Depository | Investment | Crypto | Property | Vehicle
            │      │                                         | OtherAsset | CreditCard | Loan | OtherLiability
            │      │   classification (virtual): asset | liability ; currency ; balance ; cash_balance
            │      │   status: active|draft|disabled|pending_deletion ; owner_id ; exclude_from_reports
            │      ├─< Entry ──(delegated type "entryable")──> Transaction | Valuation | Trade
            │      │      │  amount (+ = saída, − = entrada) ; currency ; date ; name ; notes ; excluded
            │      │      │  parent_entry_id (split) ; reconciled_status ; locked_attributes ; external_id/source
            │      │      └─ Transaction: category_id, merchant_id, kind, transfer_id, extra jsonb
            │      │             ├─< Tagging >─ Tag
            │      │             ├─ anexos (ActiveStorage, até 10)
            │      │             └─< DataEnrichment (proveniência: ai|bayes|rule|provider)
            │      ├─< Balance (1 linha por conta por dia; componentes caixa/não caixa; colunas calculadas)
            │      ├─< Holding (1 por ativo por dia) ── Security ─< SecurityPrice / SecuritySplit
            │      ├─< HoldingLot / HoldingLotDisposal
            │      ├─< AccountStatement (cofre de extratos)
            │      ├─< AccountProvider ── <Provedor>Account ── <Provedor>Item (conexão)
            │      └─< GoalAccount >─ Goal ─< GoalPledge
            ├─< Transfer (outflow_transaction_id, inflow_transaction_id, status) ─< fee transactions
            ├─< RejectedTransfer (par que a pessoa disse "não é transferência")
            ├─< Category (parent_id → Category; máx. 2 níveis; color; lucide_icon; last_used_at)
            ├─< Tag (name, color)
            ├─< Merchant  [STI: FamilyMerchant (da família) | ProviderMerchant (do banco, global)]
            │      └─ FamilyMerchantAssociation (família ↔ merchant do provedor; unlinked_at)
            ├─< RuleGroup ─< Rule ─┬─< RuleCondition (tipo, operador, valor; compound com parent_id)
            │                      ├─< RuleAction (tipo, valor)
            │                      └─< RuleRun (histórico)
            ├─< Budget (mês: start_date/end_date; user_id nulo = da casa) ─< BudgetCategory (valor, rollover)
            ├─< RecurringTransaction ─┬─< RecurrenceRule
            │                         ├─< RecurringOccurrence ─< RecurringAllocation >─ Entry
            │                         └─< RecurringPriceChange / RecurringMatchRejection
            ├─< Import (STI por tipo) ─< Import::Row / Import::Mapping
            ├─< Insight ; FamilyExport ; FamilyDocument ; LlmUsage ; Sync (polimórfico) ; SyncSchedule
            └─ ExchangeRate (global: from, to, date, rate)
```

### 2.2 Ideias centrais de desenho (e por quê importam para o MoneyTRIO)

1. **Conta polimórfica (delegated type)** [visto `app/models/account.rb` + tabela `accounts` com `accountable_type` e
   `accountable_id`; uma tabela pequena por tipo com os campos específicos]. A tabela `accounts` guarda o comum (nome,
   moeda, saldo, dono, estado); cada tipo guarda o seu (cartão: dia de fechamento/vencimento; empréstimo: taxa e prazo).
   Bom para o MoneyTRIO: "cartão" e "financiamento" ganham campos próprios sem poluir as outras contas.

2. **Razão único de lançamentos (Entry) com três naturezas** [visto tabela `entries`]: tudo que mexe no saldo é uma
   `Entry` (valor, moeda, data, nome, notas, excluído); o "tipo" de lançamento fica numa tabela à parte:
   - `Transaction`: gasto/receita/transferência, com categoria, estabelecimento, tags, kind.
   - `Valuation`: "o saldo neste dia é X" (âncora de abertura, âncora atual do banco, ou reconciliação), usado em
     imóvel, carro, conta manual e para corrigir deriva.
   - `Trade`: compra/venda de ativo (quantidade, preço, taxa).

3. **Sinal do valor** [visto `app/models/income_statement/scoped_transactions_query.rb` linha 20 e
   `docs/onboarding/guide.md` seções 3-5]: valor **positivo = saída** (despesa), **negativo = entrada** (receita),
   do ponto de vista da conta. Em conta de passivo (cartão), o saldo positivo é "quanto devo"; gastar aumenta, pagar
   diminui. A tela mostra com cores e textos amigáveis; o sinal é detalhe interno.

4. **Receita x despesa NÃO vem da categoria** [visto: migração `db/migrate/20260308113006_remove_classification_from_categories.rb`
   renomeou `categories.classification` para `classification_unused`; `Category.incomes`/`expenses` viraram "todas"]. A
   classificação é feita pelo sinal (entrada = receita), com exceções pelo kind (pagamento de empréstimo e aporte em
   investimento contam como despesa). Uma mesma categoria pode ter receitas e despesas (ex.: "Saúde" com reembolso do
   plano). **Lição forte**: evita a dor de categorias duplicadas "Receita: Reembolso" x "Despesa: Médico".

5. **"Kind" da transação decide o que conta no orçamento** [visto `app/models/transaction.rb` linhas 179-212]:
   - `standard`: normal, conta.
   - `funds_movement`: transferência entre contas próprias, **não conta**.
   - `cc_payment`: pagamento de fatura de cartão, **não conta** (os gastos do cartão já contaram; contar o pagamento
     duplicaria).
   - `loan_payment`: pagamento de empréstimo, **conta como despesa**.
   - `investment_contribution`: aporte, conta como despesa (configurável).
   - `one_time`: "pontual" (ex.: compra de um carro, IPVA anual?), **fica fora das médias do orçamento** mas continua
     categorizável e aparece nas listas.
   - Além do kind, `entries.excluded` = "desconsiderar" (some de orçamentos e relatórios, ex.: estorno que se anula).
   Para o MoneyTRIO isso resolve exatamente o problema "pagamento da fatura do cartão aparecendo como despesa".

6. **Transferência como par** (seção 1.4): duas transações + uma linha de ligação; casamento automático com janela de
   datas e tolerância de câmbio; rejeições memorizadas; tarifas penduradas.

7. **Saldos materializados por dia** [visto tabela `balances` e `app/models/balance/`]: para cada conta e dia há uma
   linha com saldo inicial (caixa e não caixa), entradas, saídas, ajustes, variação de mercado, e o saldo final é uma
   **coluna calculada pelo próprio banco** (`end_balance` virtual stored). Duas estratégias
   (`app/models/account/syncer.rb` linha 43):
   - **Forward** (conta manual): parte da âncora de abertura e soma os fluxos dia a dia; uma Valuation num dia "reseta"
     o saldo daquele dia e a diferença vira "ajuste".
   - **Reverse** (conta ligada a banco): parte do saldo atual informado pelo banco e volta no tempo subtraindo os fluxos;
     reconciliações intermediárias corrigem a deriva de transações faltantes.
   Gráficos, patrimônio e relatórios leem essa tabela, rápido. Recalcula em segundo plano a cada mudança (sync).
   Para o MoneyTRIO (PWA, talvez sem servidor pesado) [inferido]: dá para copiar a **ideia de âncoras + fluxos**, e
   materializar só saldos mensais ou calcular no aparelho.

8. **Atributos travados** (`locked_attributes` jsonb em quase todas as tabelas) [visto em `entries`, `transactions`,
   `accounts`, `credit_cards`...]: quando a pessoa edita um campo, ele fica travado e a sincronização com o banco ou a
   regra/IA não sobrescreve. Há botão "desbloquear". Essencial quando o MoneyTRIO tiver leitura automática (robô,
   OCR, Open Finance).

9. **Proveniência** (`data_enrichments`): cada valor preenchido automaticamente registra a fonte (IA, bayes, provedor) e
   pode ser "superado" por edição humana; a tela mostra "categorizado por regra X" ou "pela IA".

10. **Moeda sempre junto do valor** (`amount` + `currency` em entries, balances, budgets, goals...), conversão por cotação
    do dia na consulta, e nunca "1 para 1" sem cotação.

11. **Orçamento por mês como linhas reais** (`budgets` + `budget_categories`, criados sob demanda no primeiro acesso ao mês,
    `Budget.find_or_bootstrap`), e "rolagem" guardada como valor (`rolled_over_amount`) para o mês seguinte.

12. **Recorrência em três camadas**: série (regra) → ocorrência (cada vencimento, com status) → alocação (qual transação
    real pagou qual ocorrência, quanto). Isso permite "paga", "parcial", "atrasada", "pulada" e "um pagamento quitando
    duas contas".

13. **Lançamentos de outros apps/robôs entram com `external_id` + `source` únicos por conta** (idempotência), mais
    `idempotency_key` [visto validação em `app/models/entry.rb`]. Bom modelo para o robô de finanças do MoneyTRIO.

### 2.3 Tabelas principais (campos que importam)

Todas com `id uuid`. Extraído de `db/schema.rb`.

- `families`: name, country (padrão US), currency (padrão USD), locale (padrão en), timezone, date_format (padrão
  `%m-%d-%Y`), moniker (Family|Group), month_start_day (1-28), enabled_currencies[], default_account_sharing,
  household_budget_enabled, personal_budgets, investment_contributions_as_spending, auto_match_transfers_disabled,
  recurring_transactions_disabled, categories_locked, auto_generate_transaction_names, manual_reconciliation,
  assistant_type, ai_prompt_overrides, bayes_settings, categorization_confidence_threshold, bills_feed_token.
- `users`: family_id, role, first/last_name, email, locale (sobrepõe o da família), theme, default_period,
  default_account_id, default_account_order, ai_enabled, show_sidebar, show_ai_sidebar, ui_layout, onboarded_at,
  goals[], preferences jsonb (dashboard, prévia, push...), MFA, webauthn.
- `accounts`: ver 1.2 e 2.2.
- `entries`: account_id, amount, currency, date, name, notes, entryable_type/id, excluded, parent_entry_id,
  reconciled_status, import_id, external_id, source, idempotency_key, locked_attributes, user_modified.
- `transactions`: category_id, merchant_id, kind, transfer_id, extra jsonb (câmbio, pendente, dados do provedor),
  investment_activity_label, locked_attributes.
- `transfers`: outflow_transaction_id, inflow_transaction_id, amount, status, notes. `rejected_transfers`: o par.
- `valuations`: kind (reconciliation | opening_anchor | current_anchor).
- `trades`: security_id, qty, price, fee, currency.
- `balances`: account_id, date, currency, start_cash_balance, start_non_cash_balance, cash_inflows/outflows,
  non_cash_inflows/outflows, net_market_flows, cash_adjustments, non_cash_adjustments, flows_factor (+1/−1),
  start_balance/end_balance/end_cash_balance/end_non_cash_balance (calculadas).
- `categories`: family_id, name (único na família), color, lucide_icon, parent_id, last_used_at
  (`classification_unused` = legado).
- `tags`, `taggings` (polimórfico, só Transaction hoje).
- `merchants` (STI type, family_id nulo para os do provedor, logo_url, website_url, provider_merchant_id),
  `family_merchant_associations`.
- `rules`, `rule_conditions`, `rule_actions`, `rule_groups`, `rule_runs`.
- `budgets` (family_id, user_id, start_date, end_date, currency, budgeted_spending, expected_income),
  `budget_categories` (budget_id, category_id, budgeted_spending, rollover_enabled, rolled_over_amount),
  `budget_shares`.
- `recurring_transactions` e filhas (seção 1.9).
- `goals`, `goal_accounts`, `goal_pledges`.
- `imports`, `import_rows`, `import_mappings`, `import_sessions`, `import_source_mappings`.
- `account_statements` (cofre), `family_documents` (arquivos para a IA consultar).
- `chats`, `messages`, `tool_calls`, `llm_usages`.
- `insights` (tipo, título, corpo, fatos jsonb, período, prioridade, status, lido/dispensado).
- `syncs` (polimórfico, status, janela de datas, estatísticas), `sync_schedules`.
- `exchange_rates`, `exchange_rate_pairs`, `securities`, `security_prices`, `security_splits`, `holdings`,
  `holding_lots`, `holding_lot_disposals`.

### 2.4 Como as regras de negócio se encaixam (exemplos concretos)

- **Compra no cartão de R$ 100 (categoria Mercado)**: Entry +100 na conta CreditCard, kind `standard` → conta como despesa
  em Mercado; dívida do cartão sobe 100.
- **Pagamento da fatura de R$ 1.000 a partir da corrente**: Entry +1.000 na corrente (saída, kind `cc_payment`) e Entry
  −1.000 no cartão (entrada, kind `funds_movement`), ligadas por `transfers` → nenhuma das duas conta no orçamento; dívida
  cai 1.000; corrente cai 1.000.
- **Parcela do financiamento do carro**: transferência para a conta Loan → saída com kind `loan_payment` → conta como
  despesa no orçamento.
- **Aporte no Tesouro**: transferência para conta Investment → `investment_contribution` → conta como despesa se a família
  quiser, senão vai para "investimento".
- **Compra de geladeira (ocasional)**: marcar como "pontual" → aparece na lista e na categoria, mas não distorce a média
  mensal do orçamento.
- **Estorno**: marcar as duas como "desconsideradas" (excluded).

---

## 3. Categorias padrão, e como se gerenciam categorias, tags e estabelecimentos

### 3.1 Lista padrão (criada por "Usar categorias padrão", `Category.bootstrap!`)

[visto `app/models/category.rb`, método `default_categories` (~linhas 330-355) e `config/locales/models/category/en.yml`]

> **Só para referência.** Esta lista é do Sure (licença AGPL-3): não usar como semente do MoneyTRIO. A semente do
> MoneyTRIO vem da planilha da família (raio-x de 30/Nov, seção 2), escrita do zero.

Lista **plana** (sem subcategorias), 22 itens, cada um com cor e ícone Lucide:

| Chave | Inglês | Português de Portugal (arquivo pt-PT) | Cor | Ícone |
|---|---|---|---|---|
| income | Income | Rendimento | #22c55e | circle-dollar-sign |
| food_and_drink | Food & Drink | Comida e Bebida | #f97316 | utensils |
| groceries | Groceries | Supermercado | #407706 | shopping-bag |
| shopping | Shopping | Compras | #3b82f6 | shopping-cart |
| transportation | Transportation | Transportes | #0ea5e9 | bus |
| travel | Travel | Viagens | #2563eb | plane |
| entertainment | Entertainment | Entretenimento | #a855f7 | drama |
| healthcare | Healthcare | Saúde | #4da568 | pill |
| personal_care | Personal Care | Cuidados Pessoais | #14b8a6 | scissors |
| home_improvement | Home Improvement | Melhorias em Casa | #d97706 | hammer |
| mortgage_rent | Mortgage / Rent | Hipoteca / Renda | #b45309 | home |
| utilities | Utilities | Despesas domésticas | #eab308 | lightbulb |
| subscriptions | Subscriptions | Subscrições | #6366f1 | wifi |
| insurance | Insurance | Seguros | #0284c7 | shield |
| sports_and_fitness | Sports & Fitness | Desporto e Fitness | #10b981 | dumbbell |
| gifts_and_donations | Gifts & Donations | Ofertas e Doações | #61c9ea | hand-helping |
| taxes | Taxes | Impostos | #dc2626 | landmark |
| loan_payments | Loan Payments | Pagamentos de Empréstimos | #e11d48 | credit-card |
| services | Services | Serviços | #7c3aed | briefcase |
| fees | Fees | Taxas | #6b7280 | receipt |
| savings_and_investments | Savings & Investments | Poupanças e Investimentos | #059669 | piggy-bank |
| investment_contributions | Investment Contributions | Contribuições para Investimentos | #0d9488 | trending-up |

Categorias "sintéticas" (não gravadas): **Sem categoria** (#737373, ícone `circle-dashed`) e **Outros investimentos**.
Cores fixas especiais: transferência #444CE7, pagamento #db5a54, operação #e99537.

**Ponto crítico para o Brasil** [visto + inferido]: existe `config/locales/models/category/pt-PT.yml`, mas **não existe
`pt-BR.yml`** nessa pasta (é a única pasta de modelo sem pt-BR, junto com `config/locales/views/pdf_imports`). Com
`config.i18n.fallbacks = true` (`config/application.rb` linha 52), uma família em pt-BR [inferido] recebe as categorias
padrão **em inglês** ("Food & Drink", "Groceries"...). E mesmo o pt-PT usa termos de Portugal ("Renda", "Subscrições",
"Desporto").

Os nomes são gravados no idioma da família no momento da criação; o app reconhece o nome em qualquer idioma suportado
para não duplicar (`Category.localized_default_name_for`, `any_locale_display_name_matches?`).

### 3.2 Gerenciar categorias

[visto `config/routes.rb` bloco `resources :categories`, `app/models/category.rb`, `app/models/category/merger.rb`]

- Criar/editar com nome (único na família), pai opcional (só 2 níveis), cor (paleta de 10 cores ou livre; subcategoria
  herda a cor do pai e muda junto), ícone (seletor com ~150 ícones; sugestão automática pelo nome).
- **Apagar com substituição**: ao apagar, a pessoa escolhe para qual categoria mover as transações (ou deixar sem).
- **Mesclar** várias categorias numa.
- "Restaurar padrão" (`bootstrap`), "apagar todas", **travar criação** (a IA e a API não criam novas; importações e
  sincronizações ainda podem).
- Criação rápida dentro do seletor de categoria (digitar e Enter, `category-quick-create`).
- **Recentes no topo** do seletor (4 últimas usadas por escolha humana, `Category.recently_used_for`), depois a lista
  alfabética por hierarquia com seta "↳" nas filhas.
- Importar/exportar categorias por CSV (`CategoryImport`).

### 3.3 Gerenciar tags

[visto `app/models/tag.rb`, rotas `resources :tags`] Nome + cor; criar, editar, apagar **com substituição**, apagar todas;
seletor com busca por teclado; relatórios filtram por tag; imóvel usa uma tag para juntar seus custos
(`properties.cost_tag_id`). Uso típico [inferido]: "Viagem Bahia 2026", "Reforma", "Reembolsável".

### 3.4 Gerenciar estabelecimentos (merchants)

[visto `app/models/merchant.rb`, rotas `family_merchants`]

- Dois tipos: `ProviderMerchant` (vem do banco, compartilhado, com logo e site) e `FamilyMerchant` (criado pela família).
- Lista, criar, editar (nome, cor, site → logo), **mesclar** duplicados, **"melhorar"** com IA (achar site/logo),
  desvincular um merchant do provedor da família (`unlinked_at`).
- Página do estabelecimento mostra as transações dele (`resources :merchants, only: :show`).
- Detecção automática de estabelecimento por IA ou por semelhança ("preencher semelhantes").

---

## 4. Padrões de UX que valem copiar

### 4.1 Estrutura e telas

Lista de telas (a partir de `config/routes.rb` e `app/views/`):

- Início (painel personalizável) · Transações (lista, próximas, novo, detalhe, dividir, categorizar rápido, edição em lote)
- Contas (lista lateral, detalhe com abas atividade/visão geral/extratos/posições, nova conta por tipo, editar,
  compartilhamento, desvincular de banco)
- Contas a pagar (resumo, todas, calendário, contracheque, histórico, detalhe em gaveta)
- Orçamentos (mês, editar, categorias do orçamento, mover valor entre categorias)
- Metas (lista, nova, detalhe, consumir, promessas) · Planejamento (hub orçamento + metas)
- Relatórios (seções reordenáveis, impressão) · Carteira · Insights · Assistente (chat)
- Importações (lista + assistente em passos) · Exportações · Cofre de extratos
- Configurações (seção 1.1) · Onboarding (perfil, preferências, ferramentas) · Login/cadastro/MFA/passkey/SSO

### 4.2 Padrões específicos

1. **Gaveta lateral (drawer) para detalhes**: transação, conta a pagar, posição abrem por cima da lista, sem perder o
   lugar [visto `app/views/bills/drawer.html.erb`, detalhes de transação como turbo frame].
2. **Categorizar rápido agrupado + criar regra no mesmo gesto** (1.3). É o melhor recurso para reduzir trabalho mensal.
3. **Pergunta "criar regra?" depois de recategorizar à mão**, com opção de nunca mais perguntar.
4. **Calculadora dentro do campo de valor** com teclas na tela para toque (1.3).
5. **Modo privacidade** com um toque (olho).
6. **Painel personalizável**: mostrar/ocultar, mover, largura e altura por widget; widget oculto não consome
   processamento.
7. **Proveniência visível** ("por que essa categoria?") e **cadeado** em valores editados à mão.
8. **Estados vazios orientados à ação**: "Nenhuma conta ainda" com os três caminhos (conectar, importar, manual)
   [visto `config/locales/views/accounts/en.yml` linha 83]; componente `DS::EmptyState`; Bills vazio oferece "Encontrar
   transações recorrentes"; Metas e Carteira têm `_empty_state`.
9. **Pré-visualização de efeito** antes de ações em massa (regras: "afeta N transações"; importação: tela "Confirmar").
10. **Desfazer importação** inteira e **reversão** de mescla/divisão.
11. **Pré-visualização ao vivo das preferências** de formato no onboarding.
12. **Faixa de revisão** para sugestões automáticas (recorrências, transferências) com confirmar/dispensar e
    "lápide" que impede sugerir de novo.
13. **Lista "Próximas"** ao lado das transações e **saldo projetado** da conta com os lançamentos futuros.
14. **Feed ICS** das contas a pagar para a agenda do celular.
15. **"O que vence antes do próximo salário"** (visão Contracheque).
16. **Dinheiro em caixa ao lado do orçamento**, com o reservado para metas descontado.
17. **Seletor de período** padronizado (lista de presets, seção 1.10) e período padrão por usuário.
18. **Contas agrupadas por tipo** com subtotal e minigráfico, abas Ativos/Dívidas, ordem manual por arrastar.
19. **Novidades da versão** como destaque dispensável + changelog completo nas configurações.
20. **Pesquisa de feedback contextual por recurso** (ex.: no Sankey).

### 4.3 Atalhos de teclado

[visto `grep data-hotkey`] Poucos: `t t /` alterna tema, `/` foca a busca das configurações, `Esc` volta das
configurações, `j`/`k` e setas em algumas listas/chat, `Enter`/`Esc` em edições inline, reordenação por teclado. **Não há
paleta de comandos (Ctrl+K)** nem atalho global de "novo lançamento" [inferido pela ausência].

### 4.4 Sistema de design

[visto `design/tokens/sure.tokens.json`, `design/tokens/README.md`, `docs/llm-guides/design-system.md`,
`app/components/DS/`]

- Tokens no formato W3C DTCG (JSON único, versionado por semver) compilados para Tailwind v4. Tokens **funcionais**
  (`text-primary`, `bg-container`, `success`, `warning`, `destructive`, `info`), com variante escura em cada token.
- Fonte **Geist** e Geist Mono. Ícones **Lucide** via um helper único.
- Componentes `DS::*`: Alert, Button (primário, secundário, ghost, destrutivo, ícone), Card, CategorySelect,
  MerchantSelect, TagSelect, DetailRow, Dialog, Disclosure, EmptyState, ExpandToggle, FilledIcon, IconPicker, Link, Menu,
  Note, Pill, Popover, ProgressRing, ReviewRow, SearchInput, Section, SegmentedControl, Select, Sparkline, Tabs, Table
  (colunas numéricas alinhadas à direita com dígitos tabulares, cabeçalho fixo), Toggle, Tooltip.
- Regras do guia: nada de cor crua; formulário com uma ação termina em botão primário de largura total; com Cancelar, par
  à direita "Cancelar | Ação"; valores digitados à esquerda, valores exibidos à direita; alvo de toque de 44 px em
  botões de ícone; "pular para o conteúdo" para teclado.
- Para o MoneyTRIO [inferido]: a ideia de **tokens funcionais + um catálogo pequeno de componentes** combina com o
  "módulo comum" da plataforma SolverONE.

### 4.5 Idiomas

[visto `app/helpers/languages_helper.rb` linhas 158-179; `config/locales/`]

- 20 idiomas suportados na interface: en, fr, de, es, it, tr, nb, ca, ro, ru, pl, **pt-PT, pt-BR**, zh-CN, zh-TW, nl, hu,
  vi, uk, id. Organização: um arquivo YAML por tela/modelo e por idioma (`config/locales/views/<tela>/<idioma>.yml`,
  `config/locales/models/<modelo>/<idioma>.yml`), mais `defaults/` (datas e números do rails-i18n, 100+ idiomas).
- **pt-BR**: 183 arquivos (en tem 185); ~13.864 linhas contra 14.284 do inglês (~97 %). Faltam
  `config/locales/models/category/` (categorias padrão!) e `config/locales/views/pdf_imports/`. Tradução amostrada é
  natural ("Contas a pagar", "Planejamento", "Carteira", "Transações pontuais", "desconsideradas").
- Idioma por família com possibilidade de o usuário escolher outro (`users.locale`).
- Datas: formato escolhido na família (lista com `DD/MM/YYYY`), aplicado em `format_date`
  (`app/helpers/application_helper.rb`). Dinheiro: formato depende do **idioma da interface**, não da moeda
  (`lib/money/formatting.rb`): em pt-BR fica `R$ 1.234,56` (lista `EUROPEAN_SYMBOL_BEFORE = %i[nl pt-BR]`); se a pessoa
  usar a interface em inglês com BRL, vê `R$1,234.56`.
- App de celular: só inglês e sueco.

---

## 5. O que é forte e o que é fraco no geral (visão de produto)

Forte:

- Modelo contábil sério (razão, âncoras, saldos diários, lotes de investimento) sem expor contabilidade à pessoa.
- Automação com controle humano: sugestões revisáveis, travas, proveniência, rejeições memorizadas, desfazer.
- Família de verdade: papéis, compartilhamento por conta e por orçamento, orçamentos pessoais.
- Contas a pagar muito completas (detecção, ocorrências, alocações, reajuste, calendário, ICS).

Fraco ou arriscado (para um público leigo):

- **Complexidade enorme** (169 tabelas, ~30 integrações, muitos recursos em "prévia"). Muita coisa atrás de bandeiras;
  a experiência básica fica sobrecarregada de configurações (Classificador, prompts de IA, MCP...).
- O app de celular é secundário; a experiência principal é web desktop.
- Recursos dependentes de provedores dos EUA/Europa (preço de imóvel, bancos).
- Interface de sinais (positivo = saída) pode confundir quem importa planilhas [inferido; o guia precisa de uma seção
  inteira para explicar passivos].

---

## 6. Lacunas para uma família brasileira

| Necessidade | Situação no Sure | Evidência |
|---|---|---|
| **Pix** | Não existe conceito de produto; seria uma transação comum. Única menção: o limpador de descrições de extrato (pacote "pt", feito para Portugal + algumas palavras do Brasil) reconhece "PIX", "PIX RECEBIDO", "PIX ENVIADO" como marcadores de transferência a remover do nome. Sem chave Pix, sem "Pix agendado", sem QR, sem identificar a contraparte. | `app/models/transaction/label_normalizer/dictionary.rb` linhas 329-350 |
| **Boleto** | Não existe; "Contas a pagar" tem `payment_url`, mas não guarda linha digitável/código de barras, nem lê boleto. | tabela `recurring_transactions` |
| **Fatura do cartão** com fechamento e vencimento | **Parcial**: o cartão tem dia de fechamento e de vencimento e uma aba que calcula "saldo da última fatura", "desde a última fatura", "pago/parcial", juros estimados. Mas **não existe a entidade Fatura** (mês de referência, itens, valor fechado, status), e a compra entra pela **data da compra**, não pela fatura em que cai. Sem "melhor dia de compra". | `app/models/credit_card.rb`, `config/locales/views/credit_cards/en.yml` |
| **Compra parcelada (parcelado sem juros)** | **Não existe** no cartão. Há o tipo de conta a pagar `installment` com "fim após N vezes", que serve para carnê/financiamento, mas a compra de R$ 1.200 em 10x **não vira 10 parcelas nas 10 faturas**. Dividir (split) divide por categoria, não no tempo. | `app/models/recurring_transaction.rb` linha 37; `config/locales/views/splits/en.yml` |
| **Compra internacional no cartão (IOF, dólar do dia do fechamento)** | Parcial: taxa de câmbio por transação e tarifas, sem IOF. | `transactions.extra.exchange_rate` |
| **13º salário, férias, PLR** | Não existe; o único rastro é um comentário dizendo que a mediana evita distorção de "um mês com pagamento extra (bônus, décimo terceiro)". O recurso "pontual" (one_time) ajuda a tirar da média. | `app/models/insight/generators/fixed_commitments_ratio_generator.rb` linha 8 |
| **Salário com adiantamento (dia 20 e dia 5)** | Parcial e bom: dia de início do mês personalizado e visão "Contracheque" com o que vence antes do próximo pagamento. | `families.month_start_day`, `bills/paycheck` |
| **IR (IRPF): despesas dedutíveis, informes de rendimento, bens e direitos** | Não existe. Só há `tax_treatment` de contas de investimento (modelo EUA/UK/Canadá/Índia) e uma categoria "Taxes". | `app/models/investment.rb` |
| **Investimentos brasileiros** (Tesouro Direto, CDB, LCI/LCA, fundos, previdência PGBL/VGBL, FGTS, poupança) | Nenhum subtipo brasileiro; nenhum indexador (CDI, Selic, IPCA); renda fixa só como "fixed_income" genérico. | `app/models/investment.rb` regiões us, uk, ca, au, eu, in |
| **Open Finance Brasil** | Não existe nenhum agregador brasileiro (Pluggy, Belvo). | `app/models/provider/` |
| **OFX** (formato que bancos brasileiros exportam) | **Não suportado**. CSV, QIF e PDF sim. | `app/models/import.rb` linha 55 |
| **Formato BRL** | OK com interface em pt-BR (`R$ 1.234,56`); importação aceita número `1.234,56` e data `DD/MM/YYYY`. | `lib/money/formatting.rb`, `app/models/import.rb` linhas 69-74, `app/models/family.rb` linhas 22-35 |
| **Categorias em português do Brasil** | **Ausentes** (caem para inglês) e a lista é americana (sem "Educação/Escola", "Empregada/Diarista", "Condomínio", "IPTU/IPVA", "Farmácia", "Plano de saúde", "Pets"...). | seção 3.1 |
| **Subtipos de conta brasileiros** | Faltam: conta salário, conta de pagamento (carteiras digitais), poupança como produto, vale-refeição/alimentação (VR/VA, saldo que não é dinheiro livre), consórcio. | `app/models/depository.rb`, `app/models/loan.rb` |
| **Empréstimo brasileiro** (Price/SAC, consignado) | Parcial: há cronograma de amortização e taxa variável, mas sem escolha SAC x Price explícita [inferido: não há campo para sistema de amortização]. | tabela `loans` |
| **Feriados bancários** (vencimento que cai em feriado) | Coluna `holiday_calendar` existe mas não é usada; só ajuste de fim de semana. | `grep holiday_calendar app` |
| **CPF/CNPJ, nota fiscal (NFC-e) / QR de cupom** | Não existe; anexos de recibo sim (imagem/PDF), sem leitura. | `app/models/transaction.rb` linhas 18-31 |
| **App de celular em português** | Não (só en/sv). | `mobile/lib/l10n/` |
| **LGPD** | Não há tela de consentimento/termos específica de LGPD [inferido]; há exportação completa e exclusão de conta/dados ("reset"), que ajudam no direito de acesso e eliminação. | `config/routes.rb` (`users#reset`, `family_exports`) |

---

## 7. Sugestões diretas para o redesenho do MoneyTRIO (minha leitura)

Marcado como **[inferido]** por ser recomendação, não fato do código.

1. Adotar o trio **Conta (com tipo e campos próprios) → Lançamento (valor com sinal + moeda + data) → Natureza**
   (transação, ajuste de saldo, operação de investimento).
2. Classificar receita/despesa **pelo sentido do dinheiro**, e usar um campo "**tipo do lançamento**" para:
   normal, transferência entre contas da família, pagamento de fatura, parcela de financiamento, aporte, pontual.
   Isso resolve a fatura contada em dobro.
3. Criar a entidade **Fatura** que o Sure não tem: cartão → faturas (mês de referência, fechamento, vencimento, total,
   status), e **compra parcelada** como uma compra-mãe com N parcelas, cada uma caindo numa fatura.
4. Transferência como **par ligado**, com sugestão automática e "não é transferência" memorizado.
5. **Travas e proveniência** em tudo que o robô, o OCR ou o Open Finance preencherem.
6. **Categorizar rápido em grupo + "criar regra"** como rotina mensal da família.
7. Orçamento mensal por categoria com **mês começando no dia do salário**, "copiar mês anterior", rolagem opcional, e
   **saldo real ao lado do plano**.
8. Contas a pagar em três camadas (série → vencimento → pagamento), com **boleto/Pix** como dados do vencimento e feed
   de agenda.
9. Lista de categorias brasileira em PT/EN/ES desde o início, com ícone e cor, 2 níveis no máximo.
10. Modo privacidade (olho), calculadora no campo de valor, pré-visualização antes de ações em massa, desfazer importação.

---

## 8. Arquivos mais úteis para consulta futura

- Esquema: `db/schema.rb` (tabelas `families`, `users`, `accounts`, `entries`, `transactions`, `transfers`,
  `valuations`, `balances`, `categories`, `budgets`, `budget_categories`, `recurring_transactions`, `goals`, `rules`)
- Conta e tipos: `app/models/account.rb`, `app/models/concerns/accountable.rb`, `app/models/credit_card.rb`,
  `app/models/loan.rb`, `app/models/investment.rb`
- Lançamentos: `app/models/entry.rb`, `app/models/transaction.rb` (kinds, linhas 179-212), `app/models/valuation.rb`
- Transferências: `app/models/transfer.rb`, `app/models/family/auto_transfer_matchable.rb`
- Saldos: `app/models/balance/materializer.rb`, `forward_calculator.rb`, `reverse_calculator.rb`,
  `docs/hosting/balance-anchors.md`
- Receita x despesa: `app/models/income_statement/scoped_transactions_query.rb`
- Categorias: `app/models/category.rb`, `config/locales/models/category/*.yml`
- Regras: `app/models/rule/registry/transaction_resource.rb`, `app/models/rule/condition_filter.rb`
- Orçamento: `app/models/budget.rb`, `app/views/budgets/`
- Contas a pagar: `app/models/recurring_transaction.rb`, `docs/hosting/recurring-bills.md`, `app/views/bills/`
- Metas: `docs/llm-guides/goals.md`
- Importação: `app/models/import.rb`, `app/models/pdf_import.rb`
- UX: `app/views/layouts/application.html.erb`, `app/helpers/application_helper.rb`, `app/views/transactions/`,
  `app/views/shared/_money_field.html.erb`, `app/views/settings/_settings_nav.html.erb`
- Design: `design/tokens/sure.tokens.json`, `docs/llm-guides/design-system.md`, `app/components/DS/`
- Idiomas e dinheiro: `app/helpers/languages_helper.rb`, `lib/money/formatting.rb`, `config/currencies.yml` (BRL ~linha 1891)
- Guia do usuário: `docs/onboarding/guide.md`

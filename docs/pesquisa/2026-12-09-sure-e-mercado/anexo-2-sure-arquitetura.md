# Anamnese técnica do Sure (fork comunitário do Maybe Finance): arquitetura, integrações e práticas de engenharia

Material de pesquisa para orientar a reconstrução do MoneyTRIO. Leitura apenas: nada foi executado, instalado ou rodado.

- **Fonte:** clone raso de `github.com/we-promise/sure` em
  `/tmp/claude-0/-home-user/9770bcd7-8616-50c2-905b-e78cf501dd05/scratchpad/sure/src`
  (HEAD `8606e790`, 09/12/2026; 50 commits de primeiro pai, 328 commits ao todo no clone).
- **Escopo deste documento:** arquitetura, integrações e práticas de engenharia. Funcionalidades, UX e modelo de dados
  aparecem só onde explicam a arquitetura (outro agente cuida deles).
- **Caminhos:** todos relativos à raiz do clone (`src/`).
- **Legenda de confiança:**
  - **[código]**: lido no código-fonte;
  - **[doc]**: lido na documentação do próprio repositório (`docs/`, `AGENTS.md`, README), sem conferir no código;
  - **[inferido]**: dedução minha a partir das evidências, ainda não confirmada.
- **Fornecedores:** os nomes de fornecedores de IA, bancos e serviços aparecem só para descrever o que o código suporta. As
  conclusões e recomendações não dependem de fornecedor.

---

## 0. Resumo executivo (para quem tem 2 minutos)

1. **Stack:** Rails 8.1 (8.1.4.1), Ruby 3.4.13, PostgreSQL 18, Redis e Sidekiq 8 (com sidekiq-cron e sidekiq-unique-jobs).
   O front é Hotwire (Turbo e Stimulus), ViewComponent, importmap e Tailwind, **sem bundler de JS**. As chamadas de IA passam
   por RubyLLM, envolvido em "transportes" próprios. Não é SPA: as telas são renderizadas no servidor. [código: `Gemfile`,
   `Gemfile.lock`, `.ruby-version`, `config/importmap.rb`]
2. **Multi-inquilino por `Family`:** usuário, papéis (guest, member, admin, super_admin) e compartilhamento por conta. O
   isolamento fica na aplicação (`Current.family`, Pundit, escopos de acesso), não em RLS do banco. [código: `app/models/user.rb`,
   `app/policies/`, `docs/llm-guides/architecture.md`]
3. **Sincronização:** um modelo `Sync` com máquina de estados (AASM) organizado em árvore pai/filho. O `Family::Syncer` dispara
   um sync por conexão de banco e por conta manual. O `Account::Syncer` importa câmbio e preços e **materializa** saldos diários
   (cálculo "forward" para contas manuais e "reverse" para contas ligadas a banco). Depois do sync vêm o casamento de
   transferências e as regras. [código: `app/models/sync.rb`, `app/models/concerns/syncable.rb`, `app/models/family/syncer.rb`,
   `app/models/account/syncer.rb`, `app/models/balance/*`]
4. **Provedores bancários:** 28 conexões declaradas (EUA, UE, Reino Unido, Austrália, Nova Zelândia, Ucrânia, Tchéquia, cripto,
   corretoras). **Nenhuma brasileira** (Pluggy, Belvo ou Open Finance Brasil não aparecem no código). Há dois tipos de
   abstração:
   - *conceitos* trocáveis (câmbio, cotações, LLM, avaliação de imóveis) num `Provider::Registry`;
   - *adaptadores de conexão* (`Provider::Base` + `Provider::Factory` + `declares_connection`).

   Todo dado importado converge num único funil, `Account::ProviderImportAdapter`, que cuida de deduplicação, pendente→efetivado
   e proteção de edições do usuário. [código: `app/models/provider/*`, `app/models/account/provider_import_adapter.rb`]
5. **Importações manuais:** CSV com mapeamento em etapas, QIF, Mint, YNAB, Actual, Monarch e "SureImport" (NDJSON de ida e
   volta). **PDF de extrato bancário via IA**, com verificações determinísticas:
   - reconciliação: saldo inicial + linhas = saldo final;
   - "valor aparece no texto";
   - "data ancorada".

   **Não há parser por banco.** Há um parser de texto genérico e multilíngue que lê período e saldos. **OFX não foi encontrado.**
   [código: `app/models/import.rb`, `app/models/pdf_import.rb`, `app/models/ai/generations/extract_bank_statement.rb`,
   `app/models/account_statement/text_metadata_parser.rb`]
6. **IA:** é a parte mais madura e mais complexa do projeto. Tem:
   - uma matriz de roteamento por funcionalidade, com nível de consentimento e lista do que é enviado;
   - "capsules" do Sidekiq, para que nenhuma chamada de modelo ocupe um thread web;
   - uma linha em `llm_usages` por requisição, com custo estimado;
   - shadow runs, evals e cassetes;
   - um chat com ~40 ferramentas, as mesmas expostas por um servidor MCP para agentes externos.

   O código suporta endpoints compatíveis com OpenAI (inclusive locais: Ollama e llama.cpp), Anthropic nativo e um "juiz"
   de categorização. [código: `app/models/ai/*`, `app/models/assistant*`; doc: `docs/llm-guides/ai-pipeline.md`,
   `docs/hosting/ai.md`]
7. **Regras:** condições e ações; executam de cima para baixo com "top rule wins" e "stop processing"; regex seguro com
   timeout no Postgres; "aplicar já" após edição ou rodada noturna; prévia obrigatória antes de aplicar pela IA (preview token).
   [código: `app/models/rule.rb`, `app/models/rule/runner.rb`, `app/models/rule/safe_regex.rb`]
8. **Engenharia:**
   - ~1.510 arquivos de teste Minitest; RSpec só para documentar a API (rswag);
   - "testes de interface" compartilhados por provedores;
   - testes de arquitetura que travam regras de design (ex.: "nenhuma chamada de IA fora de job");
   - 4 cops RuboCop próprios e um script de CI que **proíbe teste que abra rede**;
   - Brakeman, bundler-audit, auditoria de importmap e scanner de segredos em PR (Pipelock).

   [código: `test/`, `.rubocop.yml`, `lib/rubocop/cop/sure/`, `script/ci/deny_provider_http.rb`, `.github/workflows/*.yml`]
9. **Comunidade:** ritmo altíssimo (50 PRs integrados em ~2 dias; PRs já passam de #6313), mas **concentrado**: 38 dos 50
   últimos PRs são de um único contribuidor. Licença **AGPL-3**. O modelo de receita é uma instância hospedada com
   "contribuição" mensal ou anual via Stripe e 45 dias de teste. [código: `git log`, `app/models/subscription.rb`, `LICENSE`]

---

## 1. Stack e estrutura

### 1.1 Versões e dependências principais [código]

| Camada | Escolha | Onde |
|---|---|---|
| Linguagem | Ruby 3.4.13 | `.ruby-version` |
| Framework | Rails `~> 8.1.0` (lock 8.1.4.1) | `Gemfile`, `Gemfile.lock` |
| Banco | PostgreSQL (`pg`); CI e compose usam `postgres:18`; com IA, a imagem `pgvector/pgvector:pg18-trixie` | `.github/workflows/ci.yml`, `compose.example*.yml` |
| Cache e fila | Redis 5.4+; Sidekiq 8.0.5, sidekiq-cron, sidekiq-unique-jobs | `Gemfile`, `config/sidekiq.yml`, `config/schedule.yml` |
| Front | Turbo 2.0.16, Stimulus 1.3.4, ViewComponent 4.14, importmap-rails, propshaft, tailwindcss-rails, Lookbook (catálogo de componentes) | `Gemfile`, `config/importmap.rb` |
| JS | Sem bundler; d3 via importmap; Biome para lint e formato | `package.json`, `biome.json` |
| Estados | AASM (máquinas de estado) e after_commit_everywhere | `Gemfile` |
| Autenticação | bcrypt, rotp (TOTP), webauthn (passkeys), OmniAuth (OIDC, Google, GitHub, SAML), Doorkeeper (OAuth2 servidor), JWT | `Gemfile` |
| Proteção | rack-attack, rack-cors, Pundit | `Gemfile`, `config/initializers/rack_attack.rb` |
| Bancos e pagamentos | gem `plaid` 41, `stripe`; demais provedores via Faraday e HTTParty | `Gemfile` |
| PDF e arquivos | `pdf-reader`, `image_processing` + `ruby-vips`; `pdftoppm` em processo filho | `Gemfile`, `app/models/document_file*` |
| IA | `ruby_llm` 2.2.3 (transporte), `ruby-openai`, `anthropic`; OpenTelemetry (OTLP) | `Gemfile` |
| Observabilidade | Sentry, Skylight, Logtail, rack-mini-profiler, vernier, PostHog (opcional) | `Gemfile` |
| Armazenamento | Active Storage (S3, GCS ou disco) | `Gemfile` |
| Push | `web-push` (VAPID) e `apnotic` (APNs) | `Gemfile` |

**Leitura [inferido]:** é um monólito Rails "omakase", com pouquíssimo JS próprio (148 controllers Stimulus e 68 componentes
Ruby) e toda regra de negócio em `app/models` (POROs e concerns, sem pasta de "services" para domínio). Isso é dito
explicitamente em `docs/llm-guides/architecture.md` ("Keep controllers thin and business logic in app/models/ … rather than
introducing service-object directories").

### 1.2 Estrutura de pastas relevante [código]

- `app/models/` tem centenas de arquivos. Cada provedor tem a sua família de arquivos: `<x>_item.rb` (a conexão),
  `<x>_account.rb` (a conta no provedor), `<x>_entry/` (processador de lançamento), `<x>_item/importer.rb` e `syncer.rb`.
- `app/models/provider/` reúne clientes HTTP, adaptadores, conceitos e o registro.
- `app/models/ai/` é a "encanação" de IA; `app/prompts/<nome>/` guarda os prompts como templates ERB (proibido prompt em heredoc).
- `app/models/assistant/function/` tem as ferramentas do chat e do MCP (uma classe por ferramenta).
- `app/components/DS/` é o design system em ViewComponents; tokens em `app/assets/tailwind/sure-design-system.css`.
- `app/data_migrations/` guarda migrações de dados separadas das de esquema.
- `db/schema.rb` tem 169 tabelas e há 540 migrações em `db/migrate/`.
- `lib/` traz `money.rb` (aritmética monetária que **recusa misturar moedas**), `csv_sanitizer.rb` (defesa contra injeção de
  fórmula em CSV), `calver.rb`, `rubocop/cop/sure/*` e `generators/provider` (gerador de novo provedor).
- `mobile/` (Flutter), `desktop/` (Tauri 2, macOS) e `charts/sure` (Helm).
- `docs/`: `llm-guides/` (guias para humanos e agentes de IA), `hosting/`, `api/` (com `openapi.yaml`), `providers/`,
  `releases/` e `roadmap.md`.

### 1.3 Modos de aplicação [código]

`config/application.rb:57` define `config.app_mode`: `self_hosted` quando `SELF_HOSTED=true` ou `SELF_HOSTING_ENABLED=true`, e
`managed` nos demais casos. O modo gerenciado liga a assinatura (Stripe) e a limpeza de famílias em teste vencido
(`app/models/family/subscribeable.rb`, `app/models/hosted_usage.rb`). A disponibilidade de provedores muda conforme o modo e as
chaves presentes.

### 1.4 Configuração em camadas [código]

Os provedores leem `ENV[...]` primeiro e, se não houver, `Setting.<campo>` (gem `rails-settings-cached`, editável na tela de
self-hosting). Exemplo: `app/models/provider/registry.rb` (`ENV["TWELVE_DATA_API_KEY"].presence || Setting.twelve_data_api_key`).
Para IA, a leitura de ENV ficou **proibida** fora de `Ai::LegacyEnvConfig` por um cop próprio (`Sure/NoAiEnv`, em
`.rubocop.yml`), cuja lista de exceções "só pode encolher".

---

## 2. Multi-inquilino, usuários, autenticação e API

### 2.1 Família como inquilino [código e doc]

- `Family` é dona de contas, usuários, assinatura e preferências. `User` pertence a uma família, com
  `enum :role { guest, member, admin, super_admin }` (`app/models/user.rb:68`).
- A conta tem **dono opcional** e regras de compartilhamento (`account_share.rb`, `account_sharings_controller.rb`). Por isso,
  ser da família não basta: há escopos como `User#accessible_accounts` e `finance_accounts` (`app/models/user.rb:231-237`).
- A regra para colaboradores é: "Use `Current.user` e `Current.family`, nunca `current_user`" (`AGENTS.md`).
- Pundit cobre conta, família, usuário e provedor SSO (`app/policies/`).
- **O isolamento é feito pela aplicação**: escopos ActiveRecord, sem RLS no Postgres [inferido a partir do schema e dos
  escopos]. No MoneyTRIO (Supabase), o equivalente correto é RLS mais funções `SECURITY DEFINER`, como as diretrizes da
  plataforma já pedem.
- Os testes de integração verificam autorização de anexos e de exportações
  (`test/integration/active_storage_*_authorization_test.rb`) e o modo leitura de guest (`guest_read_only_config_test.rb`).

### 2.2 Autenticação [código]

- **Sessão por cookie** (`Session` pertence a `User`; `sessions_controller.rb`, `cookie_sessions_controller.rb`), com limpeza
  diária de sessões (`SessionCleanerJob` em `config/schedule.yml`).
- **MFA:** TOTP com `rotp`; o `otp_secret` é guardado cifrado de forma determinística (`app/models/user.rb:13`). Há códigos de
  backup e **passkeys/WebAuthn** (`webauthn_credential.rb`, `passkey_sessions_controller.rb`, `config/initializers/webauthn.rb`).
- **SSO:** OIDC, Google, GitHub e SAML via OmniAuth, com provedores OIDC **dinâmicos vindos do banco**
  (`sso_provider.rb`, `OmniauthProviderRegistry.register_dynamic_database_oidc_provider` em `config/initializers/omniauth.rb`).
  Há auditoria e bloqueio de identidades (`sso_audit_log.rb`, `sso_identity_block.rb`) e um testador de provedor
  (`sso_provider_tester.rb`).
- **Limites de taxa** com rack-attack para o token e o registro OAuth, MFA/WebAuthn, passkeys e admin
  (`config/initializers/rack_attack.rb:9-42`). Os comentários explicam limites por IP **e** por e-mail.
- **Impersonação** com log (`impersonation_session.rb`, `impersonation_session_log.rb`) e **log de auditoria de segurança**
  cifrado (`security_audit_log.rb`).

### 2.3 API externa `/api/v1` [código e doc]

- `app/controllers/api/v1/base_controller.rb` aceita **OAuth2 (Doorkeeper)** ou **`X-Api-Key`**; sem CSRF; JSON forçado; limite
  de taxa por chave; log de uso (`ApiUsageTracking`).
- `ApiKey` é uma chave opaca de 64 hex (`SecureRandom.hex(32)`), com escopos, origem (web, mobile, monitoring), expiração e
  revogação. **A chave é guardada com cifra determinística, não com hash** (`app/models/api_key.rb:7-9, 36-42`).
  - [inferido] Isso permite reexibir a chave, mas é mais fraco que guardar só o SHA-256 (o padrão que o `motor-intake` já usa).
    Não copiar.
- O app móvel tem endpoints próprios (`api/v1/auth_controller.rb`: signup, login, refresh, troca SSO).
- **Documentação da API:** specs rswag em `spec/requests/api/v1/` geram `docs/api/openapi.yaml`.
  - Regra do repositório: o comportamento é testado em Minitest e o rswag **só documenta**.
  - O CI roda os specs para garantir que "toda requisição documentada ainda recebe a resposta documentada" (job
    `test_api_docs` em `.github/workflows/ci.yml`).
  - Há um checklist pós-commit de consistência de API (`docs/llm-guides/api-endpoint-consistency.md`) e um teste que fiscaliza
    essa regra (`test/api_endpoint_consistency_rule_test.rb`).
- **MCP:** `POST /mcp` (JSON-RPC 2.0, `app/controllers/mcp_controller.rb`) com OAuth 2.0 + registro dinâmico de cliente
  (`/.well-known/oauth-*`, `POST /register`) ou token estático (`MCP_API_TOKEN` + `MCP_USER_EMAIL`). O README do MCP avisa que
  as ferramentas **escrevem** dados. [doc: `docs/hosting/mcp.md`]

### 2.4 Webhooks [código]

- Recebidos: `POST /webhooks/plaid`, `/webhooks/plaid_eu` e `/webhooks/stripe` (`config/routes.rb:1066-1070`,
  `app/controllers/webhooks_controller.rb`).
- A **assinatura é verificada** antes de qualquer ação (`validate_webhook!` com o cabeçalho `Plaid-Verification`; assinatura
  Stripe).
- O webhook **só agenda um sync** (`plaid_item.sync_later`) ou marca `requires_update` em `ITEM_LOGIN_REQUIRED`; nunca aplica
  dados diretamente (`app/models/plaid_item/webhook_processor.rb`).
- Erros no processador são capturados para responder 200 e manter o endpoint saudável do lado do provedor.
- Não há webhooks **de saída** para terceiros. As notificações são push web, push iOS e e-mail de regra.

### 2.5 Criptografia em repouso [código]

- Usa **Active Record Encryption** (do lado do servidor), opcional: se as chaves não estiverem configuradas, grava em texto
  claro (`app/models/concerns/encryptable.rb`).
- Ficam cifrados:
  - tokens de acesso de provedor (`plaid_item.access_token`, `simplefin_item.access_url`, determinísticos);
  - **payloads brutos** dos provedores (`raw_payload`, `raw_transactions_payload`, `raw_holdings_payload`);
  - e-mail, nome e sobrenome do usuário, segredo TOTP, inscrições de push e convites.

  Lista: `grep encrypts app/models` (25 modelos).
- **Valores, nomes de transação e categorias ficam em claro**, e é isso que permite regras e relatórios em SQL.
- A rotação de chaves está documentada passo a passo (`docs/hosting/encryption.md`). O boot avisa quando o `SECRET_KEY_BASE` é
  um valor público conhecido. [doc]
- Há um job de CI separado que roda **só os testes de criptografia** com chaves descartáveis (`ci.yml`, passo
  "Encryption tests").
- **Contraste com o MoneyTRIO [inferido]:** o MoneyTRIO cifra no cliente. A escolha do Sure (cifrar no servidor só o que é
  segredo ou bruto) é o que viabiliza regras, deduplicação e IA no servidor. Ao reconstruir o MoneyTRIO, é preciso decidir
  campo a campo o que o servidor precisa enxergar para deduplicar e aplicar regras. Se valor, data e descrição forem cifrados
  no cliente, deduplicação e regras terão de rodar no cliente.

---

## 3. Pipeline de sincronização (o coração do sistema)

### 3.1 `Syncable` e `Sync` [código]

`app/models/concerns/syncable.rb` é incluído em `Family`, `Account` e em todo `<Provedor>Item`.

- `sync_later(parent_sync:, window_start_date:, window_end_date:)` roda **numa transação, com lock na linha do syncable**:
  - se já existe um sync "visível" (pendente ou em andamento, com menos de 5 min e sem pedido de cancelamento), **não cria
    outro**: só alarga a janela de datas (`expand_window_if_needed`) e liga o pai;
  - caso contrário, cria um `Sync` e enfileira `SyncJob`.
- O sync é "visível" por 5 min (`Sync::VISIBLE_FOR`) para não ficar preso a um sync cujo job se perdeu num restart.
- **Estados AASM:** `pending → syncing → completed | failed`, além de `stale` (`app/models/sync.rb:31-55`).
  `Sync.clean` marca como `stale` o que está incompleto há mais de 24 h (`STALE_AFTER`), via `SyncCleanerJob` a cada hora.
- **Árvore:** `parent_id` e `children`. Cada sync, ao terminar, chama `finalize_if_all_children_finalized`, que trava a linha,
  só finaliza quando todos os filhos terminaram, falha se algum filho falhou, roda o pós-sync e então propaga para o pai
  (`sync.rb:275-311`).
- **Cancelamento cooperativo:** `request_cancel!` marca `cancel_requested_at`. Filhos pendentes viram `stale` na hora; filhos
  rodando terminam "honestamente" e a árvore resolve como `stale`, sem pós-sync. Os jobs consultam o banco (não o objeto em
  memória) para saber se foram cancelados (`cancel_requested?`).
- **Pedido de re-sync completo** (`full_resync_requested`), quando um dado muda durante um sync parcial.
- **Fuso horário:** `Sync#perform` roda em `Time.use_zone(family.resolved_time_zone)`, porque datas "de hoje" num worker sem
  request cairiam em UTC (`sync.rb:186-191`).
- **Alarme de abuso:** mais de 10 syncs no dia para o mesmo syncable gera alerta no Sentry (`report_warnings`).
- **Estatísticas por sync** (`sync_stats` JSON, `app/models/concerns/sync_stats/collector.rb`): contas, transações e holdings
  importadas, e "saúde". Alimentam a UI de status.

### 3.2 Família → conexões → contas [código]

- `Family::Syncer#perform_sync` (`app/models/family/syncer.rb`) agenda um sync filho para **toda associação `*_items` cujo
  modelo inclua `Syncable`**, descoberta por **reflexão**: um provedor novo entra no sync noturno sem lista manual. Agenda
  também as contas manuais.
- O pós-sync da família faz:
  - `auto_match_transfers!` (casar transferências entre contas);
  - preencher logos de comerciantes;
  - `ApplyRulesJob` (regras), que depois aquece o cache de relatórios.
- **Cada conexão segue fases explícitas** (ex.: `app/models/plaid_item/syncer.rb`):
  1. importar dados brutos do provedor;
  2. processar o bruto em contas e lançamentos internos;
  3. coletar estatísticas e marcar `pending_account_setup` se houver conta não ligada;
  4. agendar os syncs das contas (recalcular saldos) como filhos;
  5. registrar estatísticas e saúde.

  Cada fase escreve um `status_text` que a UI mostra.
- **Bruto primeiro, processamento depois:** o JSON do provedor fica guardado (cifrado) na conta do provedor, e um "processor" o
  transforma. Assim dá para **reprocessar sem chamar o provedor de novo** e depurar com o payload real.
- **Cursor incremental:** o Plaid usa `/transactions/sync` com `next_cursor`, salvo **só depois** que tudo foi importado
  (`app/models/plaid_item/importer.rb:56-71`). Também processa `removed` (transações apagadas pelo banco)
  (`app/models/plaid_account/transactions/processor.rb:18,79`).

### 3.3 Conta: saldo materializado [código]

`Account::Syncer#perform_sync` (`app/models/account/syncer.rb`):

1. `import_market_data`: câmbio e cotações de que a conta precisa. Falha aqui **não derruba o sync** (há fallback).
2. `Balance::Materializer`: a estratégia é `:reverse` se a conta é ligada a provedor e `:forward` se é manual.
3. Ajustes específicos de provedor (ex.: saldos históricos da Interactive Brokers).
4. **Diagnóstico:** se a data do "anchor" do saldo e a da última posição do provedor divergem, registra um `DebugLogEntry`. O
   registro só é escrito **quando a divergência muda**, para não poluir o log (os comentários citam os issues #3815 e #3874).

Sobre o `Balance::Materializer` (`app/models/balance/materializer.rb`):

- trava a linha da conta (`account.lock!`) para serializar materializações e **evitar deadlock**;
- materializa holdings, calcula e **upserta saldos em lotes de 2.000** (para limitar memória);
- apaga saldos órfãos (`purge_stale_balances`) e atualiza saldo e caixa da conta.

**Forward e reverse:**

- `Balance::ForwardCalculator` (contas manuais) parte do saldo inicial e soma os fluxos dia a dia. Uma `Valuation` (valor
  absoluto informado) reseta o saldo naquele dia. Há **modo incremental** com `window_start_date`, que lê o saldo persistido
  da véspera e cai para o recálculo completo quando a conta é multimoeda ou tem componente não-caixa.
- `Balance::ReverseCalculator` (contas ligadas) parte do **anchor atual** (saldo informado pelo banco hoje) e anda **para
  trás**. "Reconciliation waypoints" (valuations de reconciliação) resetam o fim do dia naquele ponto para "neutralizar o
  desvio de transações que faltam" (`reverse_calculator.rb:34-45`).
- **Tabela `balances`** (`db/schema.rb:290-315`): os componentes ficam separados (`start_cash_balance`, `cash_inflows`,
  `cash_outflows`, `cash_adjustments`, `non_cash_*`, `net_market_flows`, `flows_factor`). `end_balance`, `end_cash_balance` e
  `start_balance` são **colunas geradas armazenadas do Postgres** (`t.virtual ... stored: true`). Há índice único por
  (conta, data, moeda).
- **Âncoras ("anchors")**: existe uma flag `BALANCE_REUSE_EXPLAINED_ANCHOR`, desligada por padrão. Ela decide se um anchor
  antigo "explicado" pelas transações importadas avança ou vira waypoint. A documentação traz **rollout, rollback e aviso de
  irreversibilidade** (`docs/hosting/balance-anchors.md`). [doc]
- **Convenção de sinal** (para não errar): em lançamentos de caixa, **valor negativo = entrada e positivo = saída**. Em cartão
  de crédito, negativo é pagamento (reduz a dívida). Valuation é valor absoluto, sem sinal de movimento.
  (`docs/llm-guides/architecture.md`, seção "Accounts, balances and entries") [doc]

### 3.4 Agendamento [código]

- `config/schedule.yml` (sidekiq-cron) tem 20 entradas. Exemplos: `SyncCleanerJob` (de hora em hora), `SyncHourlyJob` (só para
  provedores que optam), `SyncScheduledItemsJob` (a cada 15 min), `DataCleanerJob`, `DebugLogCleanupJob`,
  `InactiveFamilyCleanerJob`, `SessionCleanerJob`, `GenerateRecurringOccurrencesJob`, `GenerateInsightsJob` e
  `Ai::GenerationDeliveryJob`.
- `import_market_data` é agendado dinamicamente por um `MarketDataScheduler` (comentário em `schedule.yml:5`).
- **Agenda por conexão** (`app/models/sync_schedule.rb`): intervalos `[15, 30, 60, 120, 240, 360, 720]` min, alinhados ao
  relógio. A justificativa está no comentário: o custo do sync varia por provedor ("Plaid bills per transactions refresh and
  banks rate-limit").
- **AutoSync no login:** pede um sync da família uma vez por dia, se a família habilitou (`app/controllers/concerns/auto_sync.rb`).
  [doc]
- Depois do sync, a UI recebe **um toast via Turbo Stream**, não um refresh de página, para não destruir formulário em edição
  (`app/models/family/sync_complete_event.rb`).

### 3.5 Filas e capacidade [código]

`config/sidekiq.yml`:

- **Capsule padrão** com filas ponderadas: `scheduled` 10, `high` 4, `medium` 2, `low` 1, `default` 1.
- Duas **capsules de IA** com threads próprios (`ai_chat` para `ai_interactive`; `ai` para `ai_prompt` e `ai_background`),
  para que **um modelo lento não trave syncs**.
- `RAILS_AI_MAX_THREADS=0` tira a IA de um worker.
- A página de saúde do sistema avisa se nenhum worker consome as filas de IA (`docs/hosting/ai.md`, "Where AI jobs run"). [doc]

---

## 4. Provedores bancários e de dados

### 4.1 Inventário de conexões (`declares_connection`) [código]

Extraído de `app/models/provider/*_adapter.rb` (região, tipo, maturidade declarada):

| Chave | Região | Tipo | Maturidade |
|---|---|---|---|
| plaid (US e EU) | US (e EU) | Banco | stable, "Paid" |
| simplefin | US | Banco, investimento | stable |
| lunchflow | Global | Banco | stable |
| enable_banking | EU | Banco | beta |
| truelayer | UK | Banco | alpha |
| financekit (carteira do sistema iOS) | US / UK | Banco | beta |
| mercury, brex, sophtron | US | Banco | beta/alpha |
| wise | Global | Banco | beta |
| up, redbark | AU | Banco | beta |
| akahu | NZ | Banco, investimento | beta |
| monobank | UA | Banco | alpha |
| fio | CZ | Banco | alpha |
| trade_republic | EU | Banco, investimento | beta |
| snaptrade | US / CA | Investimento | beta |
| ibkr, sharesight | Global | Investimento | beta/alpha |
| questrade | CA | Investimento | beta |
| trading212, indexa_capital | EU / ES | Investimento | alpha |
| binance, coinbase, kraken, coinstats | Global | Cripto | beta |
| coinspot | AU | Cripto | beta |
| onchain_wallet | Global | Cripto (carteiras on-chain) | alpha |

**Brasil:** nenhuma ocorrência de Pluggy, Belvo ou Open Finance Brasil (`grep -ri "pluggy|belvo"` sem resultado). O único
vestígio brasileiro é o dicionário de rótulos com "PIX RECEBIDO/ENVIADO", "SAQUE", "TARIFA" e "ESTORNO"
(`app/models/transaction/label_normalizer/dictionary.rb:330-350`), dentro do pacote "pt", e a tradução `pt-BR` das telas.

### 4.2 Duas abstrações de provedor [código]

**(a) Conceitos trocáveis**, em `Provider::Registry` (`app/models/provider/registry.rb`):

- `CONCEPTS = %i[exchange_rates securities llm property_valuations]`;
- cada conceito lista os provedores disponíveis, e cada provedor é um método que devolve a instância **ou `nil` se faltar
  chave** (assim, "não configurado" não vira erro);
- interfaces em `app/models/provider/*_concept.rb` (ex.: `ExchangeRateConcept` define `Rate = Data.define(:date, :from, :to, :rate)`);
- base `Provider` (`app/models/provider.rb`): **todo método de provedor devolve `Provider::Response(success?, data, error)`**
  por meio de `with_provider_response`, que transforma exceções em erro tipado (com `failure_code` para a UI decidir a
  mensagem);
- o domínio escolhe o provedor por concerns `Provided` (ex.: `ExchangeRate::Provided`, `Security::Provided`), nunca chamando o
  registry espalhado.

**(b) Adaptadores de conexão bancária**, em `Provider::Base` + `Provider::Factory` (`app/models/provider/base.rb`,
`factory.rb`):

- cada adaptador se registra (`Provider::Factory.register("AcmeAccount", self)`) e declara `declares_connection key:, name:,
  panel:, metadata: {region:, kinds:, maturity:, logo_*, domain:}, lists:`;
- dessa declaração derivam: o painel de configuração, a lista de status de conexões (`ProviderConnectionStatus::PROVIDERS`), os
  logos (`Provider::Metadata`) e as listas de contas;
- módulos opcionais `Provider::Syncable` e `Provider::InstitutionMetadata`; `supported_account_types`;
- `member_connectable?`: só admin conecta, a menos que o item declare `credential_scope :per_connection`;
- **gerador de código:** `rails g provider:family <nome> campo:tipo:secret` (credencial por família) ou `provider:global`
  (credencial da instalação) (`lib/generators/provider`, `docs/api/rails_provider_generator.md`).
  - Armadilha: o scaffold deixa `TODO: Customize...`, e esses TODOs **chegaram à produção** em `mercury_item.rb` e
    `indexa_capital_account/activities_processor.rb`.

**Modelo de dados por conexão** [código]: `<X>Item` (a conexão, com credencial cifrada, status e `raw_payload`) tem muitos
`<X>Account` (as contas do provedor, com payloads brutos). O `AccountProvider` é a ponte polimórfica entre a `Account` interna
e a conta do provedor (`app/models/account_provider.rb`), o que permite **mais de um provedor por conta** (o índice único de
lançamentos é por `(account_id, source, external_id)`).

### 4.3 O funil único de importação: `Account::ProviderImportAdapter` [código]

`app/models/account/provider_import_adapter.rb` (1.363 linhas) é o ponto onde todo provedor grava transações, trades e
holdings. Ordem de decisões em `import_transaction(...)` (linhas 39-380):

1. **Identidade:** procura por `external_id` **e** `source`. Índice único parcial `index_entries_on_account_source_and_external_id`
   (`db/schema.rb:752`).
2. **Colisão de tipo:** o mesmo `external_id` num `Trade` é erro.
3. **Proteção:** `Entry#protected_from_sync?` = `excluded? || user_modified? || import_locked?` (`app/models/entry.rb:618`).
   - Entrada protegida **não é sobrescrita**.
   - Exceção: o "pendente → efetivado" limpa o flag de pendente mesmo em entrada editada pelo usuário.
   - O namespace do provedor em `extra` é atualizado, mas só o namespace declarado.
4. **Reivindicar duplicata manual ou de CSV:** em entrada nova, `find_duplicate_transaction(date, amount, currency)` busca, na
   mesma conta, mesmo valor, mesma moeda e mesma data (ou janela), **sem `external_id`**, que não seja filha de split
   (`linhas 840-880`). Se a duplicata é protegida, só liga o `external_id` e não altera nada. Se não é, "reivindica".
   - Lançamento **agendado** (conta prevista lançada antes pelo usuário) é reivindicado mesmo protegido, para pegar a data e o
     estado do banco.
5. **Pendente → efetivado:**
   - prioridade 1: o id de ligação do provedor (`pending_transaction_id` no Plaid);
   - prioridade 2: **valor exato**, olhando só para trás (data do pendente ≤ data do efetivado).

   A entrada reivindicada guarda o `external_id` antigo para não ser recriada no próximo sync.
6. **Enriquecimento respeitando travas:** `enrich_attribute` (concern `Enrichable`, `app/models/concerns/enrichable.rb`).
   - Cada atributo tem um `locked_attributes` (jsonb).
   - Edição do usuário trava; regra e IA só escrevem em atributo destravado.
   - Cada enriquecimento vira `DataEnrichment` com a fonte (ex.: `source: "ai"`).
7. **Classificação do tipo** (`kind`): conta de empréstimo ou cartão vira `loan_payment`/`cc_payment`; perna de transferência
   herda o tipo da transferência.
8. **Depois de salvar:** para transação nova e efetivada, procura um pendente "parecido" com até 30 % de diferença (gorjeta) e
   **só sugere**, guardando a sugestão no pendente para revisão humana (`pending_duplicate_merges_controller.rb`). Nunca funde
   sozinho.

Outras regras documentadas [doc: `docs/llm-guides/providers.md`]:

- **Metadados do provedor** ficam em `Transaction#extra["<provedor>"]`. Por padrão são mesclados em profundidade; quem é
  "dono" do namespace passa `replace_extra_namespaces: ["plaid"]` para que o snapshot substitua.
- **Pendentes:** a lista `Transaction::PENDING_PROVIDERS` diz quem fornece pendência. Cada provedor tem sua regra de detecção
  e um interruptor (`SIMPLEFIN_INCLUDE_PENDING`, `PLAID_INCLUDE_PENDING`, `Setting.syncs_include_pending` etc.).
  - Caso difícil: o Monobank liquida um "hold" com **outro id**. A reconciliação é por valor e data, e o hold que some só é
    podado se a requisição realmente cobriu aquele período, nunca quando a entrada é protegida.
- **Nome da transação:** quando o provedor dá "nome limpo" e "descrição do banco", o nome vira "limpo - descrição". O custo
  (regras `=`/`!=` que param de casar) foi tratado com um filtro especial com garantias explícitas: exato, condicionado à
  origem, sensível a maiúsculas, seguro com NULL. Tudo em `Rule::ConditionFilter::TransactionName`.
- **Depuração do payload bruto:** desligada por padrão. Em provedores cujo payload tem dado pessoal, ela só liga em ambiente
  local (`Rails.env.local?`).
  - Exemplo de armadilha: o Fio coloca o token **na URL**, então URL resolvida nunca pode ir para exceção ou log.
- **Wise:** regras longas de cobertura, limite de exclusão por sync ("no máximo max(5, 10 %) das entradas por sync") e
  migração de linhas entre fontes. Há travas contra **apagar dados em massa por resposta parcial do provedor**.

### 4.4 Câmbio e cotações [código]

- **Câmbio:** provedores `twelve_data`, `yahoo_finance`, `moex_public` e `frankfurter` (`registry.rb`).
  - Escolha: ENV, depois `Setting`, depois o padrão. **Sem chave, cai no Frankfurter (sem chave)**
    (`app/models/exchange_rate/provided.rb`).
  - Busca no cache local, depois a taxa mais próxima dos últimos 5 dias (fins de semana), depois o provedor. Se o provedor
    não tem o par, tenta **cruzar via USD** (`ExchangeRate::UsdCross`).
  - Numa request web usando o fallback, faz uma tentativa curta e, em caso de timeout, **pula o provedor por 1 min**
    (`FALLBACK_DOWN_KEY`), para a tela não travar.
- **Validação central de taxa:** o módulo `RateValidation` é *prepended* em todo provedor de câmbio. Taxa zero, negativa, NaN
  ou infinita vira falha (ou é descartada da série) e gera um `DebugLogEntry`. Há ainda uma **constraint no banco**. O motivo
  está no comentário: uma taxa zero gravada zerou todos os saldos naquela moeda (issue #1187)
  (`app/models/provider/exchange_rate_concept.rb:7-55`).
- **Cotações (securities):** `twelve_data`, `yahoo_finance`, `tiingo`, `eodhd`, `alpha_vantage`, `mfapi`, `binance_public`,
  `moex_public`, `tinkoff_invest` e `mansa`.
  - É uma lista ordenada de provedores habilitados. Se o primeiro não pode ser construído (falta chave), o **Yahoo (sem
    chave) assume a primeira posição** e isso é registrado em log (`app/models/security/provided.rb`).
  - Há guia completo para novo provedor de cotação (`docs/llm-guides/adding-a-securities-provider.md`). [doc]
- **Avaliação de imóveis** (`rentcast`, `realie`, `chimnie`, `terrascoutx`) é atualizada mensalmente por job.
- **Money:** `lib/money.rb` **lança `Money::CurrencyMismatchError`** ao somar ou comparar moedas diferentes em dev e teste. Em
  produção, reporta e segue. A conversão exige `exchange_to(moeda, date:)`. Há um teste dedicado a caminhos multimoeda
  (`test/integration/mixed_currency_test.rb`). [doc e código]

### 4.5 Diagnóstico para suporte [código]

`DebugLogEntry.capture(category:, level:, message:, source:, provider_key:, family:, account:, account_provider:, metadata:)`
(`app/models/debug_log_entry.rb`) grava incidentes **no banco**, filtráveis pelo super-admin em `/settings/debug`, e é limpo
por job diário. A regra para colaboradores é preferir isso a `Rails.logger` em falhas relevantes de provedor
(`docs/llm-guides/providers.md`, "Support diagnostics").

---

## 5. Importações manuais (CSV, QIF, PDF)

### 5.1 Tipos e fluxo [código]

`Import::TYPES` = `TransactionImport TradeImport AccountImport MintImport ActualImport YnabImport MonarchImport CategoryImport
RuleImport MerchantImport PdfImport QifImport SureImport` (`app/models/import.rb:55`).

- **OFX não aparece** (busca por "ofx" em `app/` e `lib/` só encontrou uma fonte de tipografia).
- O fluxo da UI segue os controllers de `app/controllers/import/`: `uploads → configurations → cleans → mappings → confirms`,
  com `rows` e seleção de categorias QIF.
  - Mapeamentos de conta, tipo de conta, categoria e tag ficam em `app/models/import/*_mapping.rb`.
  - `Import#dry_run`, `publishable?`, `publish_later`, `revert_later`/`revert` (`import.rb:281-573`).
  - **Importação reversível** e com "claim" de publicação sob lock de linha (`publish(publish_token:)`), para evitar publicar
    duas vezes.
- **Ceifador de importações travadas:** `Import.clean` / `reap_stuck!` levam a `revert_failed` ou recuperam o "claim" perdido
  e registram `DebugLogEntry` (`import.rb:160-210`; `pdf_import.rb:31-75`).
- **Deduplicação no CSV:** `TransactionImport` usa o mesmo `find_duplicate_transaction` do funil de provedores. Ao achar
  duplicata, atualiza categoria, tags e notas e marca `import_locked = true` para que **o sync do provedor não sobrescreva**
  (`app/models/transaction_import.rb:47-70`).
- **Encoding:** detecção com `rchardet`. **Injeção de fórmula em CSV de exportação:** `lib/csv_sanitizer.rb` (CWE-1236), com
  cuidado para não transformar valor negativo em texto e para manter o escape injetivo.
- **Exportação e importação completas da família** em NDJSON sem perdas (`SureImport`, `family_exports`), com backup e e2e de
  backup no CI (`.github/workflows/backup-e2e.yml`, `test/shell/sure_backup_e2e.sh`).

### 5.2 PDF de extrato: IA + verificações determinísticas [código]

Não há "um parser por banco". A arquitetura tem três camadas:

**(1) Cofre de extratos (`AccountStatement`)** (`app/models/account_statement.rb`, `account_statement/*`):

- guarda o arquivo com `content_sha256`; upload repetido levanta `DuplicateUploadError` e reaproveita o existente;
- **cobertura mensal** por conta: coberto, faltando, duplicado, ambíguo ou divergente (`account_statement/coverage.rb`);
- casamento com a conta (`account_matcher.rb`) e detecção de metadados por nome de arquivo e pelo texto do PDF
  (`metadata_detector.rb`).

**(2) Parser de texto genérico** (`account_statement/text_metadata_parser.rb`):

- lê **período, IBAN (últimos 4) e saldos inicial e final** "sem saber qual banco escreveu";
- meses e rótulos em italiano, inglês, alemão, francês, espanhol, holandês e **português** ("janeiro … dezembro", "até");
- preferência: (1) tabela-resumo em que "inicial + entradas − saídas = final"; (2) rótulo de saldo inicial e final na mesma
  linha;
- marcadores CR/DR.

O commit mais recente do clone (`8606e790`, PR #6287) ilustra bem a manutenção disso: quatro bugs em dois bancos.

- saldo sem moeda;
- rótulo sem espaço ("OPENINGBALANCE");
- saldo final na página 3, quando o detector lia só 2 (`MAX_PDF_METADATA_PAGES = 2`);
- uma linha de transação contendo "CLOSING BALANCE".

Cada correção é **genérica**, mas veio de um banco concreto, com teste.

**(3) Extração por IA** (`app/models/ai/pdf_reading.rb`, `app/models/ai/generations/extract_bank_statement.rb`):

- **Quatro formas de ler:** `pdf` (o arquivo direto, se o modelo aceita documentos), `text` (camada de texto, página a página,
  em lotes por token), `images` (páginas a 150 dpi, se o modelo tem visão) e `ocr` (um modelo de OCR transcreve, depois o modelo
  de texto lê).
  - O modo "Auto" tenta nessa ordem, **começando pela forma que funcionou da última vez para a mesma conta e modelo**
    (`Ai::PdfReading::Remembered`).
  - A pessoa pode forçar uma forma ("Read as").
- **Classificação antes da extração:** lê até 3 lotes para decidir se é extrato (`CLASSIFY_BATCHES`); se não for, não extrai.
- **Esquema estrito** da saída: banco, titular, conta, moeda, período, saldos e transações com data, descrição, valor (negativo
  = saída), referência e categoria.
- **Junção de lotes:** descarta a primeira linha de um lote quando ela repete a última do anterior (corte de tabela entre
  páginas, issue #846). Linhas iguais em outros pontos são mantidas, porque são duas compras.
- **Verificações sem saber a resposta** (`Checks`):
  - `reconciles`: saldo inicial + soma das linhas = saldo final, preferindo os saldos lidos pelo parser de texto, porque
    "modelos escrevem números para fechar a conta";
  - `amounts_in_source`: todo valor extraído aparece no texto lido;
  - `dates_anchored`: fração das linhas cuja data é a última impressa até 120 caracteres antes do valor (limite 0,5);
  - `complete`: nenhuma página pulada.

  O comentário relata que nas extrações registradas as verificações "passaram em todas as 14 certas e falharam em todas as 12
  erradas".
- **Datas sem ano** ("--MM-DD") são resolvidas contra o período do extrato, com folga de 7 dias. Na dúvida, ficam sem
  resolver e a verificação acusa, em vez de chutar.
- **Regra de ouro:** "Never drop an extraction". A que falha nas verificações é **mantida e marcada para revisão humana**; nada
  vai direto para o livro sem passar pela tela de revisão. [doc: `docs/llm-guides/ai-pipeline.md`, seção Documents]
- **Arquivos só via `DocumentFile`:** `pdftoppm` roda **em processo filho endurecido**; foto passa por libvips com allowlist de
  loaders, limite de pixels e remoção de EXIF e GPS (`app/models/document_file/*`).
- **O arquivo não vai para a "Files API" do fornecedor** na extração; vai inline, e eventos de log só guardam nome e tamanho.
  [doc]
- Fixtures: só **extratos públicos de amostra** (`test/fixtures/files/statements/`) e fotos de teste
  (`test/fixtures/files/photos/`). [doc]

---

## 6. IA: arquitetura

### 6.1 Duas "pipelines" [doc: `docs/hosting/ai.md`]

1. **Chat** (conversacional, com ferramentas). Três modos:
   - `builtin`: o app chama o modelo e executa as ferramentas;
   - `external`: delega a conversa inteira a um agente remoto, que chama o Sure de volta via MCP;
   - `mcp_only`: sem chat no app, só MCP.
2. **Gerações estruturadas em segundo plano:** categorizar, detectar e enriquecer comerciantes, configurar contas recorrentes
   (bills) e ler PDF.

### 6.2 Encanação (transportes, contexto e uso) [doc e código]

- `Ai::Transport.for(endpoint)`: `Compatible` (servidores compatíveis com a API de chat completions, incluindo locais) e
  `Anthropic` (nativo), sobre RubyLLM.
  - Regras: **o transporte não lê ENV, Setting nem banco**; recebe `Ai::Config::Endpoint` e `Model`.
  - **Clientes HTTP só em `Ai::Transport::Http`** (timeout, TLS, proxy). Um teste de contrato falha se alguém instanciar
    cliente fora dali (`test/architecture/ai_transport_contract_test.rb`).
- **Retentativas só do lado do Sure** (o RubyLLM fica com `max_retries = 0`), para poder parar com saldo esgotado e checar o
  orçamento de tempo entre tentativas.
- **Erros só `Ai::Error`**, com mensagens **limpas dos segredos do endpoint** antes de logar.
- **`Ai::CallContext.call`** envolve toda chamada. `UsageSubscriber` grava **uma linha em `llm_usages` por requisição**
  (família, operação, tokens, tokens de cache, custo estimado, status, `call_id`) (`app/models/llm_usage.rb`).
  - O preço vem de `config/llm_pricing.yml`, atualizado por um workflow que **abre PR** para revisão humana
    (`.github/workflows/llm-pricing.yml`).
- **Rastreamento** em dois modos mutuamente exclusivos:
  - `content`: prompts e respostas vão para um backend de traces;
  - `metadata`: só modelo, tokens e latência via OTLP, **sem dados financeiros**.

  Os health probes nunca são rastreados. [doc: `docs/hosting/ai.md`, "Tracing modes"]

### 6.3 Roteamento, consentimento e inventário do que é enviado [doc e código]

- **`Ai::Routes::MATRIX`** (`app/models/ai/routes.rb`): cada funcionalidade tem uma **lane** (interactive, prompt ou
  background), **necessidades** (tools, structured_output, ocr, embedding…), **nível de consentimento** (do usuário ou da
  família) e **`sends:`** (lista legível do que sai do servidor).
  - A tabela vai para a documentação por tarefa rake (`bin/rails ai:routes_doc`), e um teste falha se ela estiver desatualizada.
  - Exemplo: `categorize` envia "nomes de transação, valores, categorias sugeridas pelo banco, nomes das suas categorias".
- **Pergunta-se ao roteador, nunca ao provedor:** `Ai.available?(:feature, family:, user:)`, `requires_ai :feature` no
  controller e `ai_feature_available?` na view.
- **Consentimento:**
  - funcionalidade "user" exige o interruptor de IA da pessoa (`users.ai_enabled`);
  - funcionalidade "family" exige que um admin da família tenha ligado;
  - **subir um PDF é o próprio pedido** (dispensa o interruptor).

  Job em segundo plano sem consentimento falha com `no_family_consent`, e a regra mostra o motivo.
- **Ferramenta de IA declara a funcionalidade** (`ai_feature :extract_pdf`) e só aparece no chat e no MCP quando ela está
  disponível.

### 6.4 "Capsule": nenhuma chamada de modelo no thread web [doc e código]

- Toda chamada (`generate`, `judge`, `embed`, `ocr`, `probe`) roda **dentro de um job** numa fila de IA.
- `Ai::Capsule.check!` **lança exceção em dev e teste** se uma chamada sair fora do capsule.
- O cop `Sure/AiOutsideCapsule` e o teste `test/architecture/ai_capsule_only_test.rb` travam a regra.
- Só os evals (linha de comando) podem sair do capsule.
- Ferramentas de IA chamadas pelo MCP rodam em `Ai::ToolJob`, que grava a resposta em `Ai::SharedState`; **a web faz polling**,
  em vez de segurar um thread.

### 6.5 Gerações (categorização, comerciantes, extrato) [doc e código]

- Cada funcionalidade é **um arquivo pequeno** (`app/models/ai/generations/*.rb`: feature, prompt, schema, batch, merge), mais
  uma **pasta de prompt** (`app/prompts/<nome>/instructions.txt.erb` e `input.txt.erb`, com variantes por fornecedor e
  `_simple` para modelos pequenos) e um **"requester" de domínio** (ex.: `Family::AutoCategorizer`), que diz o que mandar e como
  aplicar a resposta.
- **Um só job** (`Ai::GenerationJob`) cuida de failover, parsing tolerante, coerção ao schema (`Ai::Schema`) e lotes
  (`Ai::Batch`).
  - Contexto estourado: o lote é **dividido ao meio**.
  - Saída inválida: passa para a próxima rota; se nenhuma responde, **bissecta** para achar a transação que quebra.
  - Indisponibilidade: **marca a rota como "down" por 60 s** (`Ai::DownMarks`).
- **Execuções como outbox:** o próximo passo fica em `next_job`. Um job de entrega (`Ai::GenerationDeliveryJob`, a cada 15 min)
  re-enfileira passos perdidos com backoff exponencial de horas. Uma execução abandonada por uma semana é encerrada e avisada.
- **Aplicação conservadora** (`app/models/family/auto_categorizer.rb:40-70`):
  - o prompt pede "prefira null a falso positivo", só com 60 %+ de confiança (`app/prompts/categorize_transactions/instructions.txt.erb`);
  - decisão de baixa confiança é **retida** (fica sem categoria e destravada) em vez de aplicada e travada, porque "aplicar um
    chute e travar é pior que deixar em branco";
  - o que é aplicado vira `enrich_attribute(..., source: "ai")` + `lock_attr!`; edição do usuário sempre vence;
  - o "cache de IA" são justamente essas travas e enriquecimentos. Resetar o cache destrava o que a IA marcou, mas **preserva
    edições do usuário** (`docs/hosting/ai.md`, "AI Cache Management").
- **Categorização sem IA:** existe um **classificador bayesiano** local (`Family::BayesCategorizer`, ação de regra "Categorize
  with the classifier (no AI)"), "grátis", oferecido sem provedor e com avaliação própria (`family/bayes_evaluation.rb`).
- **Normalização de rótulos sem IA:** `Transaction::LabelNormalizer` tira marcadores de "trilho" (cartão, débito automático,
  transferência, saque, tarifa, estorno) e datas embutidas, para que recorrências e comerciantes agrupem. O comentário explica
  que, sem isso, "CB 02/09 CARREFOUR" e "CB 04/10 CARREFOUR" nunca formariam uma série recorrente
  (`app/models/transaction/label_normalizer.rb`).
- **Juiz e shadow runs:** um modelo de decisão pode responder a categorização. Uma fração das chamadas é repetida numa rota
  "sombra", cujo resultado **nunca é aplicado**, só comparado item a item em `Ai::Comparison` (apagado após 90 dias). O job
  sombra recebe só um *fingerprint* (ids e digests), não os dados, porque argumentos de job ficam no Redis e na UI do Sidekiq.

### 6.6 Chat e ferramentas [código e doc]

- **Registro único** `Assistant.function_classes(user)` (`app/models/assistant.rb`) para o chat interno e o MCP. São ~40
  ferramentas, de leitura (get_transactions, get_accounts, get_balance_sheet, get_income_statement, get_budget, get_holdings,
  get_rules…) e de escrita (create/update/delete_transaction, create_rule, apply_rule, update_budget, match_transfer…).
  - Ferramentas **preview** só aparecem para quem optou.
  - **Guest** não recebe ferramentas que mudam a configuração da família.
- **Padrão de segurança para ações em massa:** `preview_rule` devolve contagem e amostra e emite um `preview_token`, que
  `apply_rule` exige. A descrição da ferramenta manda o modelo conferir a amostra antes de aplicar
  (`app/models/assistant/function/preview_rule.rb`).
- **Laço de respostas** (`Assistant::Responder`): limite de **rodadas** (padrão 8). Na última rodada **não se oferecem
  ferramentas**, forçando resposta em texto. Erros de ferramenta voltam como `{error:, hint:}` e o modelo tenta **uma** vez.
- **Prompt de sistema:** um prefixo estático byte a byte (cacheável) mais um bloco "Session context" (data, formatos, moeda,
  lista de contas e categorias). A lista **colapsa para contagens** acima de 25 contas ou 60 categorias, ou com janela pequena.
  O admin da família pode trocar a parte estática.
- **Agentes externos e segurança:** Pipelock (proxy opcional) analisa tráfego de saída para o modelo e de entrada no `/mcp`,
  procurando prompt injection, envenenamento de ferramenta e vazamento de segredos (DLP), com recibos assinados.
  - Ressalva honesta da documentação: sem interceptação TLS, o corpo HTTPS **não** é inspecionado, e o Compose não impede
    bypass. [doc: `docs/hosting/pipelock.md`]

### 6.7 Documentos e busca [doc e código]

- Embeddings via `Ai::Embeddings`, com vector store em pgvector local, no serviço do fornecedor ou em Qdrant
  (`app/models/vector_store/*`). `VectorStore::Pgvector.available?` degrada com elegância se a extensão não existe.
- A busca usa **só o primeiro modelo de embedding da rota, sem failover**, porque vetores de modelos diferentes não se comparam.

### 6.8 Controle de custo (o que existe e o que não existe)

**Existe:**

- medição por requisição com custo estimado (`llm_usages`) e tela de uso;
- tamanho de lote configurável (`LLM_MAX_ITEMS_PER_CALL`, padrão 25) e corte por janela de contexto;
- orçamento de tempo por turno de chat;
- limite de rodadas de ferramenta;
- "cache" por travas (não reenviar o que já foi categorizado);
- alerta do custo antes de "reset AI cache", com tabela de custo aproximado;
- suporte a modelos locais;
- marcação "down" para não insistir numa rota fora do ar.

[doc e código]

**Não encontrei** teto de gasto por família ou por mês que bloqueie chamadas. A busca por `spend`, `monthly_limit` e
`cost_limit` em `app/models/ai` e `llm_usage` não encontrou nada. [inferido: não há teto rígido; o controle é por medição e
configuração.]

### 6.9 Qualidade de IA [doc e código]

- **Prompts com golden files:** `test/architecture/ai_prompts_test.rb` renderiza cada prompt e compara com
  `test/fixtures/files/ai_prompts/`. Mudança de prompt é **PR próprio**, com label `ai-live`.
- **Evals:** `app/models/eval/` (datasets, métricas de categorização, comerciantes e chat, calibração, relatórios de
  discordância, runner bayesiano), dados em `db/eval_data/`, workflows `ai-evals.yml` (respostas gravadas, em toda mudança de
  IA), `ai-live.yml`, `llm-evals.yml` e `ai-e2e.yml` (modelos gratuitos ao vivo, em tags de release).
- **Teste com IA simulada:** `stub_ai(:categorize, returns: …)` responde sem HTTP, mas passa por coerção, failover,
  instrumentação e requester.

---

## 7. Motor de regras

### 7.1 Modelo [código]

- `Rule` (família, `resource_type` = só "transaction" hoje, `active`, `apply_immediately`, `effective_date`, `position`,
  `rule_group`) tem muitas `Rule::Condition` (com subcondições compostas, sem aninhamento duplo) e muitas `Rule::Action`
  (`app/models/rule.rb`).
- **Filtros de condição:** conta, detalhe adicional, valor, categoria, detalhes, comerciante, nome, notas, tag e tipo
  (`app/models/rule/condition_filter/*`).
  - Operadores de texto: `=`, `!=`, `like`, `not_like` e `matches_regex`.
- **Ações:**
  - definir categoria, comerciante, nome, notas (ou acrescentar), tags;
  - excluir;
  - marcar como transferência ou pagamento;
  - rótulo de investimento;
  - **dividir** (split), que tem de ser a única ação;
  - **categorizar com IA**, **detectar comerciantes com IA**, **categorizar com o bayesiano** e **preencher comerciantes
    parecidos**;
  - **enviar e-mail** (`app/models/rule/action_executor/*`).
- **Validações:** pelo menos uma ação, sem ações duplicadas, sem conflito entre "substituir notas" e "acrescentar notas", split
  sozinho.
- **Importar e exportar regras** (`RuleImport`). Grupos de regras com ordem compartilhada.

### 7.2 Execução [código]

`Rule::Runner` (`app/models/rule/runner.rb`):

- **De cima para baixo** por `position`.
- **"Top rule wins":** quando uma regra define um atributo numa transação, as de baixo não mexem nele na mesma execução.
  Tags somam e não reivindicam.
- **"Stop processing":** a transação casada não é tocada pelas regras de baixo.
- **Aplicar uma regra isolada roda antes as ativas acima dela**, para dar o mesmo resultado da execução completa.
- **Uma execução por família por vez**, com *advisory lock* do Postgres. Lock ocupado levanta `LockBusy` e o job tenta de novo.
- `RuleRun` registra cada execução. Ações de IA **contam as transações aguardando** (`transactions_awaiting_ai`) e as fecham
  conforme os lotes voltam; há um endpoint de progresso (`GET /api/v1/rule_runs/:id/progress`).

**Quando rodam** [código e doc]:

- **depois de todo sync da família** (`Family::Syncer#perform_post_sync` → `ApplyRulesJob`);
- **"aplicar já"** depois de edição manual, em massa, pela API ou pelo assistente (`Rule.apply_immediately_later`), de forma
  best-effort: a rodada noturna cobre falhas;
- **retroativamente** pelo botão "Apply", com opção de ignorar travas (`ignore_attribute_locks`) só para as regras pedidas.

**Conflitos com o usuário:** regra nunca sobrescreve atributo travado por edição do usuário, a não ser no re-apply explícito
(`Enrichable#enrich_attributes(..., ignore_locks:)`).

**Segurança e desempenho:**

- `Rule::SafeRegex`: recusa back-references (exponenciais no Postgres), testa a compilação ao salvar, limita o tamanho a 200 e
  executa sob `statement_timeout` de 5 s. Regex que estoura o tempo conta como "não casou" na tela.
- Listas grandes de ids vão como **um array** (`= ANY(?::uuid[])`), por causa do limite de 65.535 binds do Postgres.

**E-mail por regra:** ao ligar uma regra com ação de e-mail, as transações que **já** casam são gravadas como "baseline", para
só avisar as novas. Se essa consulta estoura o tempo, **a regra é desligada** e isso é registrado. (Raciocínio longo nos
comentários de `rule.rb:56-120`.)

---

## 8. Qualidade e práticas de engenharia

### 8.1 Testes [código e doc]

- **Minitest + fixtures** (92 arquivos de fixture), Mocha, VCR (29 cassetes) e WebMock. **~1.510 arquivos `*_test.rb`**
  espelhando `app/`.
- RSpec/rswag (36 specs) **só para OpenAPI** (`AGENTS.md`, `docs/llm-guides/testing.md`).
- Regra de fixtures: "normalmente duas ou três por modelo; casos de borda criados dentro do teste".
- **Testes de interface compartilhados** (`test/interfaces/`): `syncable`, `exchange_rate_provider`, `security_provider`,
  `llm`, `import`, `accountable_resource`, `entryable_resource`. Cada provedor novo inclui o módulo e herda o contrato.
  - Exemplos: "`sync_later` não enfileira o job dentro de uma transação aberta"; "um segundo pedido de sync alarga a janela
    em vez de criar outro" (`test/interfaces/syncable_interface_test.rb`).
- **Testes de arquitetura** (`test/architecture/`, 20+ arquivos, quase todos de IA): contrato de transporte, só-capsule,
  matriz de roteamento atualizada, schemas válidos, shadow nunca grava, prompts golden. Há ainda CSP sem script inline e
  símbolos de moeda.
- **Testes de integração** de segurança: CORS, CSP, rack-attack, autorização de anexos, concorrência de refresh OAuth, acesso à
  UI do Sidekiq.
- **Testes de workflow do CI** (`test/workflows/`: release, notas de release, preço de LLM, release mobile) e **e2e de backup em
  shell** (`test/shell/sure_backup_e2e.sh`).
- **Testes de sistema** (Capybara + Selenium), divididos em 3 shards e rodados em série porque "flakam quando paralelos".
- **IA ao vivo** só com `AI_LIVE=1` ou `AI_E2E=1`; cassetes gravados com `RECORD_CASSETTES=1`.

### 8.2 Barreira de rede nos testes [código]

`script/ci/deny_provider_http.rb` roda **antes do app subir** no CI e falha se qualquer arquivo de teste chamar
`WebMock.allow_net_connect!`, `VCR.turn_off!`, `ignore_hosts`, `record: :all/:new_episodes/:once` etc. Há uma allowlist mínima
(helper de IA ao vivo e o próprio teste da regra). O objetivo declarado é impedir que um teste alcance um provedor com chave
real.

### 8.3 CI (`.github/workflows/`) [código]

- `pr.yml` chama `ci.yml`. Mudanças só em `charts/`, `mobile/` ou `desktop/` não rodam a suíte Rails; há workflows próprios
  para esses casos (`chart-ci`, `mobile-ci`, `flutter-build`).
- **Jobs do `ci.yml`:**
  - `scan_ruby`: Brakeman + `bundler-audit check --update`;
  - `scan_js`: `bin/importmap audit` com retentativa;
  - `lint`: RuboCop (`rubocop-rails-omakase` + cops próprios);
  - `lint_js`: Biome;
  - `test_unit` em 2 shards, com um passo extra que **roda só os testes de criptografia com chaves descartáveis**;
  - `test_api_docs`: rswag;
  - `test_system` em 3 shards, com screenshots de falha como artefato.

  Jobs agregadores (`test_unit`, `test_system`) dão **uma verificação única para a proteção de branch**.
- Actions **fixadas por SHA** e `persist-credentials: false` em todo checkout.
- **Pipelock em PR** (`pipelock.yml`): analisa o *diff* em busca de segredos e riscos de agente e falha o PR se achar.
  Comentários `# pipelock:ignore` marcam falsos positivos conhecidos.
- **Outros workflows:** `publish.yml` (imagens Docker), `helm-publish`/`chart-release`, `desktop-release`, `mobile-release`,
  `ios-testflight`, `google-play-upload`, `update-docs`, `llm-pricing` (abre PR), `sync-maybe-sure.yml` (espelha para outro
  repositório da organização), `backup-e2e` e os de IA citados.
- Dependabot configurado. Revisores automáticos: CodeRabbit (`.coderabbit.yaml`), Gemini Code Assist (`.gemini/config.yaml`),
  DeepWiki e Dosu (README).

### 8.4 Lint e cops próprios [código]

`lib/rubocop/cop/sure/`:

- `SortedList`: listas ordenadas;
- `NoAiEnv`: sem ENV de IA fora do lugar certo;
- `NoPromptHeredoc`: prompt grande só em arquivo de prompt;
- `AiOutsideCapsule`.

Cada um tem teste que garante que a allowlist **só encolhe**. Há também ERB Lint (`.erb_lint.yml`), i18n-tasks
(`test/i18n_test.rb`) e Biome para JS.

### 8.5 Convenções para colaboradores humanos e de IA [código e doc]

- `AGENTS.md` é a **fonte única**. `CLAUDE.md` contém só `@AGENTS.md`. Cursor (`.cursor/rules/*.mdc`), Copilot
  (`.github/copilot-instructions.md`) e Junie (`.junie/guidelines.md`) apontam para ele. A decisão e o histórico estão em
  `docs/llm-guides/harness-adapters.md` e `instruction-preservation-map.md`.
  - É o mesmo padrão que `motor-commrouter` e `motor-intake` já usam.
- **Regras notáveis do `AGENTS.md`:**
  - não subir servidor, não rodar migração sozinho, não mexer em credenciais;
  - comentários explicam a **intenção e a restrição atuais**, não o "diário" (histórico vai no commit e no PR);
  - commit com assunto imperativo de até 72 caracteres;
  - PR com problema, comportamento resultante, validação e screenshots;
  - **checklist pré-PR completo** (testes, sistema, lint, Biome, Brakeman);
  - mudança de UI só com tokens do design system e componentes `DS::*`; "se a mesma forma aparece duas vezes, proponha um
    primitivo";
  - mudar CSS do design system exige permissão explícita.
- **Guias por tarefa** em `docs/llm-guides/`: arquitetura, testes, UI, design system, API, provedores, novo provedor de
  cotação, pipeline de IA, novo "juiz", gating de preview, metas e o "harness" de patrimônio.
- **Funcionalidade em preview:** um único interruptor por usuário (`users.preferences["preview_features_enabled"]`). As rotas
  e a navegação são protegidas por `require_preview_features!`. Quando estabiliza, um PR pequeno remove a trava
  (`docs/llm-guides/gating-a-preview-feature.md`).

### 8.6 Estilo do código: um aviso [inferido]

O código é **muito comentado**, com parágrafos inteiros explicando concorrência, ordem de locks e casos de borda de provedor. O
`provider_import_adapter.rb` tem 1.363 linhas, o `pdf_import.rb` 975 e o `rule.rb` mais de 500.

- **Bom:** o raciocínio fica junto do código.
- **Custo:** classes enormes e alta carga cognitiva.

A própria regra do `AGENTS.md` ("comentários sem diário") sugere que o projeto já sente esse peso.

### 8.7 Docker, self-hosting, Helm, versão [código e doc]

- **`Dockerfile`** de produção. **`compose.example.yml`** sobe `web`, `worker` (Sidekiq), `db` (Postgres 18), `db-version-check`
  (impede subir com versão de Postgres errada), `redis`, **`backup`** e **`backup-offsite`** (rclone).
- **`compose.example.ai.yml`** acrescenta Postgres com pgvector, Pipelock, Ollama, uma UI web para ele e um gateway de agente
  externo.
- **Helm** `charts/sure`: dependências opcionais **CloudNativePG** e **redis-operator**; HPA para web e worker; job de
  migração; cronjobs; Pipelock; ServiceMonitor; testes do chart.
- **Instalação em 1 clique** em vários hosts (Render, PikaPods, Hostim, Weeny, CoreHost) (README).
- **Versão:** transição para **CalVer** `vYYYY.M.D-alpha|rc.N` (data UTC da tag), com alias temporário `0.7.7-alpha.3`.
  `.sure-version` é gerado no build, nunca versionado. No máximo um alpha e um stable por dia UTC; RC numerado.
  (`docs/releases/versioning.md`, `lib/calver.rb`)
- **Suporte de segurança:** branches `vX.Y.Z-release-branch` para hotfix; vulnerabilidade reportada **por DM no Discord**
  (`SECURITY.md`). [inferido: canal informal; não há e-mail nem programa de divulgação.]

### 8.8 Clientes móvel e desktop [código e doc]

- **Mobile:** Flutter (`mobile/pubspec.yaml`: `http`, `provider`, `flutter_secure_storage`, **`sqflite`**, `connectivity_plus`,
  biometria).
  - Fala **só pela API `/api/v1`**, com OAuth móvel ou API key (`test/integration/oauth_mobile_test.rb`).
  - **Offline-first:** SQLite local, criação de transações offline, fila de pendentes sincronizada ao voltar a rede,
    "**o servidor ganha** no conflito", banner de conectividade e selos por transação (pendente, falhou, sincronizado)
    (`mobile/docs/OFFLINE_FEATURES.md`).
  - O escopo declarado é "básico": login, saldos, transações, chat (`docs/clients.md`).
- **Desktop:** Tauri 2, **macOS**, uma "casca" nativa que renderiza o app web; pede a URL do servidor e checa `/up`
  (`desktop/`, `docs/clients.md`). Não tem modelo de dados próprio.
- **PWA:** manifest e service worker servidos pelo Rails (`config/routes.rb`, `pwa_controller.rb`), com push web (VAPID).

---

## 9. Saúde do projeto e da comunidade

- **Origem:** fork comunitário do Maybe Finance. A empresa abandonou o produto em 2023 depois de gastar "quase US$ 1 milhão",
  abriu o código, tentou uma versão hospedada e desistiu (README). O nome "Maybe" é marca registrada e não pode ser usado.
- **Ritmo** (`git log`):
  - os 50 commits de primeiro pai (PRs integrados) cobrem **07/12 a 09/12/2026**, cerca de 25 PRs por dia nesses dias;
  - os números de PR passam de **#6313**;
  - os 328 commits do clone (incluindo commits internos dos PRs) vão de **14/10 a 09/12/2026**, com picos de 64 commits num dia.
- **Concentração** [código: `git log --first-parent --format=%an`]:
  - 38 dos 50 PRs recentes são de um único autor (jaysbeekay); 23 commits de Juan José Mata (que faz os bumps de versão de
    compatibilidade; [inferido] mantenedor principal); o resto se espalha por ~20 pessoas e bots ("Sure Admin (bot)",
    dependabot, sentry);
  - **risco de "bus factor"** [inferido].
- **Uso de assistentes de IA** nos PRs é visível por trailers de coautoria em alguns commits, e as descrições de PR seguem um
  modelo ("Problem", "Fork pre-flight": o autor roda o CI no próprio fork antes). [código: corpo dos commits]
- **Governança** (`CONTRIBUTING.md`):
  - não se atribuem issues;
  - entre PRs concorrentes, vence "o mais sucinto e eficiente dentro do escopo";
  - **prioridade a quem já contribuiu**;
  - a visão fica na Wiki;
  - Discord como canal principal.
- **Roadmap:** `docs/roadmap.md`, num formato mínimo lido pelo site (fases: curto prazo "estabilizar", médio "expandir", longo
  "abrir a plataforma com cuidado"). Itens como "Localization and country support" e "AI controls and transparency".
- **Monetização** [código e inferido]:
  - modo `managed` com Stripe; o `Subscription` chama os planos de "Monthly Contribution" e "Annual Contribution"; **teste de
    45 dias** (`app/models/subscription.rb`);
  - instâncias do projeto: `app.sure.am` e `demo.sure.am` (`app/models/hosted_usage.rb`);
  - limpeza de famílias inativas e de testes vencidos;
  - [inferido] receita por contribuição na versão hospedada; self-host gratuito. Os botões de 1 clique de terceiros (alguns com
    UTM) podem ser parcerias, mas isso não é visível no código.
- **Licença AGPL-3** (`LICENSE`). Implicações para o MoneyTRIO (não é parecer jurídico):
  - **Reaproveitar código** (copiar ou traduzir trechos para JS ou Python, inclusive prompts, dicionários como o do
    `LabelNormalizer`, schemas, fixtures e textos de tradução) tende a tornar o MoneyTRIO **obra derivada**. Ele teria de ser
    licenciado em AGPL-3, e quem usa pela rede teria direito ao código-fonte completo (cláusula de rede, seção 13). Isso
    conflita com repositórios privados (o robô de finanças é privado).
  - **Reaproveitar ideias, arquitetura e padrões** (máquina de estados de sync, funil de importação, verificações de extrato,
    "top rule wins") **não** é cópia de expressão. É seguro reimplementar do zero ("sala limpa"), descrevendo o comportamento
    com as próprias palavras, como este documento faz.
  - Recomendação prática [inferido]: **não colar código, prompts nem listas** do Sure no MoneyTRIO. Usar estas notas como
    especificação de comportamento e escrever do zero.

---

## 10. Lições para o MoneyTRIO

Contexto do MoneyTRIO (do pedido):

- PWA em JS puro + Supabase/Postgres, com cifra no cliente;
- robô Python privado que puxa dados do Pluggy (Open Finance Brasil) e lê PDFs e extratos de banco.

As lições abaixo são **recomendações [inferido]**, cada uma ancorada no que foi visto no Sure.

### 10.1 Abstração de provedor para Pluggy (e Belvo no futuro)

1. **Dois níveis**, como no Sure:
   - *cliente HTTP* do provedor (só fala com a API e devolve `Resposta(ok, dados, erro)` com código de falha);
   - *adaptador* que declara metadados (chave, nome, região, tipos de conta, maturidade) e sabe transformar o bruto em
     lançamentos.

   No robô Python: `leitores/pluggy.py` como cliente; um adaptador por provedor; um "registro" com a lista declarada.
   Belvo entraria como **outro adaptador, sem tocar o funil**.
2. **Bruto primeiro, processamento depois:** guardar o JSON do Pluggy, por item e conta, numa tabela de payload bruto
   (cifrada, com retenção definida) e processar numa segunda fase. Isso dá: reprocessar sem nova chamada (e sem custo de API),
   depurar com dado real e **testar o processador com fixtures gravadas** sem rede. (Sure: `PlaidItem::Syncer` fases 1 e 2;
   `raw_*_payload` cifrados.)
3. **Cursor salvo só no fim:** o cursor ou "última data" de sync só avança depois que tudo foi gravado (Sure:
   `plaid_item/importer.rb:70-71`; Wise: "coverage moves on only when the rows reached every payload").
4. **Um funil único de gravação** (equivale ao `ProviderImportAdapter`), pelo qual passam Pluggy, PDF, CSV e lançamento manual:
   - identidade = `(conta, origem, id_externo)` com **índice único parcial** no Postgres;
   - flags de proteção: `editado_pelo_usuario`, `travado_por_importacao`, `excluido` e `atributos_travados` (jsonb). O sync
     **nunca** sobrescreve o que o usuário mexeu;
   - **reivindicar duplicata manual** (mesma conta, valor, moeda e data, sem id externo) em vez de duplicar;
   - pendente → efetivado: primeiro pelo id de ligação do provedor, se existir; senão por valor exato, olhando só para trás.
     Casamento "aproximado" (ex.: gorjeta, IOF) **só vira sugestão** para a pessoa confirmar.

   Isso conversa direto com a regra da plataforma "IA propõe, pessoa confirma".
5. **Metadados do provedor em namespace** (`extra.pluggy.*`), com opção "substituir o namespace inteiro" quando o provedor é
   dono dele, para não deixar campo velho grudado.
6. **Tolerância a resposta parcial:** nunca apagar lançamentos em massa porque o provedor "não mandou". Limite de exclusão por
   sync (o Sure usa max(5, 10 %)), só dentro do período realmente coberto e nunca em entrada protegida (Sure: Wise e Monobank).
7. **Testes de contrato por tipo de provedor** (o equivalente aos `test/interfaces/*`): uma suíte que todo adaptador precisa
   passar, com respostas gravadas.
8. **Proibir rede nos testes** com um script tipo `deny_provider_http.rb`, rodado no CI antes de tudo. No robô: um teste que
   falha se algum teste importar `requests` sem mock, ou se houver cassete gravando ao vivo.
9. **Credenciais:** tokens do provedor cifrados no servidor. Chaves de máquina **com hash** (SHA-256), não com cifra
   reversível como a `ApiKey` do Sure.

### 10.2 PDF por banco, com testes

O Sure **não** tem parser por banco: usa IA mais verificações e um parser genérico de saldos. O MoneyTRIO já tem parsers
Python por banco (leitores de fatura de cartão e de declaração). A recomendação é **manter os parsers
determinísticos por banco e adotar a camada de verificação do Sure por cima**:

1. **Verificações independentes da resposta**, em toda extração (parser ou IA):
   - **fecha a conta:** saldo anterior + soma dos lançamentos = saldo final, ou total da fatura. Usar o saldo lido por regex
     do texto, não o "inventado" pelo modelo;
   - **valor no texto:** cada valor extraído aparece literalmente no texto do PDF;
   - **data ancorada:** a data impressa perto do valor confere;
   - **completo:** nenhuma página pulada.
2. **Nunca descartar uma extração.** A que falha fica marcada "para revisar" na tela, em vez de sumir ou entrar direto. Isso
   conversa com a regra do leitor-ocr ("prefira deixar o campo Valor vazio em vermelho a mostrar um valor errado").
3. **Datas sem ano** (comum em fatura de cartão brasileira, "15/03") resolvidas contra o período da fatura, inclusive na virada
   dezembro→janeiro. Na dúvida, não resolver e acusar.
4. **Junção entre páginas:** se a primeira linha de uma página repete a última da anterior, descartar só essa. Duas linhas
   iguais em outros pontos são duas compras.
5. **Cada bug de banco vira um teste de regressão**, como no commit `8606e790`, que corrigiu quatro padrões (saldo sem moeda,
   rótulo sem espaço, saldo na 3ª página, linha de transação com o rótulo "saldo final"). Fixtures **só com documentos
   fictícios ou amostras públicas** (o Sure usa extratos públicos de amostra; a regra do repositório público do leitor-ocr
   exige o mesmo).
6. **Lembrar o "jeito que funcionou"** por conta ou banco (Sure: `Ai::PdfReading::Remembered`) para começar pela estratégia
   certa na próxima vez.
7. **Cofre de extratos com SHA-256** (upload repetido é detectado) e **cobertura mensal** (coberto, faltando, duplicado,
   divergente) por conta. É barato e dá à família uma visão de "que meses faltam".
8. **Arquivo em processo isolado** (render de PDF em processo filho, foto com metadados GPS e EXIF removidos), também no lado
   do `motor-intake` e do leitor.

### 10.3 Motor de regras

1. **Modelo:** condições (com operadores e uma lista de campos) e ações, por família. **Ordem explícita** (`position`),
   **"a regra de cima vence"** por atributo e **"parar aqui"**.
2. **Edição do usuário trava o atributo;** regra e IA só escrevem em atributo destravado. Cada escrita automática registra a
   fonte (`fonte: "regra:123"`, `"ia"`, `"pluggy"`), para depois desfazer só o que a IA fez.
3. **Quando roda:** depois de cada importação (robô ou PDF), "aplicar já" depois de uma edição e "aplicar a tudo" retroativo
   sob demanda. **Uma execução por família por vez** (advisory lock no Postgres).
4. **Prévia antes de aplicar em massa:** contagem + amostra + token, obrigatório para quem aplica (inclusive o AssistONE ou
   outra IA). É o padrão `preview_rule` → `apply_rule`.
5. **Regex seguro:** limite de tamanho, sem back-reference, teste de compilação ao salvar e `statement_timeout`.
6. **Categorizador sem IA primeiro:** normalizador de rótulos (tirar "PIX ENVIADO", "COMPRA CARTAO", datas embutidas) e um
   classificador simples (bayesiano) treinado nas categorizações da própria família. **Grátis**, sem enviar dado para fora; a
   IA fica para o que sobrar. Combina com a regra de custo zero.
   - Para o Brasil, o dicionário precisa de rótulos de bancos brasileiros (PIX, TED, DOC, boleto, IOF, tarifa, estorno,
     parcela "03/10"). **Escrever do zero**: não copiar o dicionário AGPL.

### 10.4 Saldo materializado e status de sync

1. **Saldo diário materializado** numa tabela (conta, data, moeda) com componentes separados (saldo inicial, entradas, saídas,
   ajustes) e **colunas geradas** no Postgres para o saldo final. Supabase suporta `GENERATED ALWAYS AS (...) STORED`.
2. **Dois jeitos de calcular:**
   - conta manual = **para frente**, a partir do saldo inicial;
   - conta ligada ao Pluggy = **para trás**, a partir do saldo que o banco informa hoje.

   Valores informados pelo banco em datas passadas viram **pontos de reconciliação**, que zeram o desvio acumulado por
   transações faltantes.
3. **Recálculo incremental** a partir de uma data (janela), com fallback para o completo quando for arriscado (multimoeda).
4. **Status de sync como entidade:**
   - tabela `sync` com estados `pendente → rodando → ok | falhou | velho`;
   - pai e filhos (família → conexão → conta);
   - "visível por 5 min" e "velho após 24 h" (limpeza de hora em hora);
   - **pedido repetido não cria outro sync, só alarga a janela**;
   - cancelamento cooperativo;
   - `texto_status` por fase ("Importando contas…", "Calculando saldos…").

   No MoneyTRIO isso vira uma tabela no Supabase, escrita pelo robô (GitHub Actions) e lida pela PWA. Combina com a diretriz
   `Fundo` (pílula de andamento) e com a regra 14 do `motor-intake` ("processar só quando há novidade; uma fonte fora não para
   as outras").
5. **Diagnóstico estruturado** numa tabela (`categoria`, `nível`, `origem`, `provedor`, `família`, `conta`, `metadados`), com
   retenção curta. Registrar **só quando muda** (o Sure só loga a divergência de anchor quando ela muda). Nunca com PII
   (endereço, assunto, conteúdo).
6. **Fim do sync avisa com um toast**, não recarrega a tela, para não apagar formulário em edição.
7. **Agenda por conexão** (15 min a 12 h), alinhada ao relógio, porque cada fonte tem custo e limite diferentes. O Pluggy cobra
   ou limita por atualização [inferido], então isso importa.

### 10.5 IA: o que copiar como ideia

O porteiro `solverone-ia` já é a peça central da plataforma (decisão D-A17). O Sure mostra como deixá-lo bom:

1. **Matriz por funcionalidade:** lane, necessidades, **nível de consentimento** e **lista do que é enviado**, com a tabela
   publicada para a pessoa. É ouro para a LGPD (transparência sobre o que sai do aparelho e do servidor).
2. **Uma linha de uso por requisição**, com tokens, cache, custo estimado, status e `call_id`. O preço vem de um arquivo
   atualizado por PR revisado.
3. **IA só em job**, nunca no caminho síncrono da tela. Na plataforma: Edge Function enfileira e o resultado chega por polling
   ou realtime (o padrão `Ai::ToolJob` + `SharedState`).
4. **Resposta estruturada com schema estrito**, parsing tolerante, divisão do lote quando estoura o contexto e "marcar rota fora
   do ar por 60 s".
5. **Aplicar só com confiança:** abaixo do limiar, reter (não aplicar e não travar).
6. **Evals e golden de prompt:** mudança de prompt é PR próprio, com comparação contra respostas gravadas. Shadow run para
   trocar de modelo com segurança.
7. **Ferramentas de escrita com prévia + token**, limite de rodadas e "última rodada sem ferramentas" para fechar em texto.
8. **O que o Sure não tem e a plataforma deveria ter:** um **teto de gasto** por família ou mês no porteiro. O Sure só mede.

### 10.6 Engenharia e processo

1. **`AGENTS.md` como fonte única**, com `CLAUDE.md` importando. Já é o padrão dos motores e pode ser estendido aos apps.
2. **Guias por tarefa** curtos (provedor, PDF, regras, IA), referenciados pelo arquivo de instruções.
3. **Testes de arquitetura** que travam decisões ("nenhuma chamada a provedor de IA fora do porteiro", "nenhum segredo em
   arquivo", "toda tabela com RLS"), com **allowlist que só encolhe**.
4. **CI com scanner de segredos no diff do PR**, actions fixadas por SHA e `persist-credentials: false`.
5. **Funcionalidade em preview** atrás de um único interruptor por pessoa, liberada por PR pequeno quando estabilizar. Encaixa
   nos interruptores do RootifyONE.
6. **Flags perigosas com rollout e rollback escritos** (como o `balance-anchors.md`): o que muda, o que fica irreversível e o
   backup antes.

### 10.7 Armadilhas que o Sure já pagou (para não repetir)

| Armadilha | Onde se vê | O que fazer no MoneyTRIO |
|---|---|---|
| Taxa de câmbio zero gravada zerou saldos | `exchange_rate_concept.rb` (#1187) | Validar na fronteira (zero, negativa, NaN) + constraint no banco |
| Data do saldo do banco um dia diferente da das posições virou "caixa fantasma" | `account/syncer.rb` (#3815, #3874) | Datar o saldo pela data que o provedor informa; diagnosticar a divergência |
| Linha repetida no corte de página do PDF | `extract_bank_statement.rb` (#846) | Regra de junção entre lotes e páginas |
| Sync "preso" após deploy ou restart do worker | `syncable.rb`, `sync.rb` | Janela "visível" curta + "velho" após 24 h + limpeza periódica |
| Histórico limitado do provedor (vendas sem compra) | `balance/materializer.rb` | Detectar posição negativa e cair para outra estratégia, por ativo |
| Deadlocks entre materializações | `balance/materializer.rb`, `entry.rb` | Sempre travar na mesma ordem (conta → transação → lançamento) |
| Limite de 65.535 parâmetros no Postgres | `rule.rb` (`= ANY(?::uuid[])`) | Passar listas de ids como um array |
| Mudar o formato do nome quebrou regras `=` silenciosamente | `providers.md`, "Transaction naming" | Mudança de formato de dado que regras leem precisa de plano de compatibilidade |
| Pendente liquidado com outro id | Monobank em `providers.md` | Reconciliar por valor e data, podar só o que a requisição cobriu |
| Payload bruto com PII em log de depuração | Up, Monobank, Fio em `providers.md` | Depuração bruta só local; token nunca em URL logada |
| Scaffold de gerador com TODO indo para produção | `mercury_item.rb`, `indexa_capital_account/activities_processor.rb` | Checagem de "TODO do gerador" no CI |
| Sprawl de provedores (28 conexões, muitas alpha) | `provider/*_adapter.rb` | Poucos provedores bem cuidados (Pluggy primeiro); maturidade declarada e visível |
| Classes gigantes e comentário-diário | adapter de 1.363 linhas | Dividir por responsabilidade cedo; histórico no commit, não no comentário |
| Dependência de uma pessoa | `git log` | Documentação de passagem (HANDOFF) e ficha por unidade (SDD), como a plataforma já faz |

### 10.8 O que **não** se aplica ou exige adaptação

- **Sidekiq e Redis.** No MoneyTRIO, o equivalente é o GitHub Actions (robô) + Supabase (pg_cron, Edge Functions, filas em
  tabela). O padrão "outbox" de execução (passo seguinte gravado na mesma transação, re-entrega por job periódico) funciona
  igual com tabelas.
- **Isolamento por escopo de aplicação.** No Supabase, o isolamento deve ser **RLS + funções `SECURITY DEFINER`** (regra da
  plataforma). Não imitar a confiança total na camada de aplicação.
- **Cifra no servidor e não no cliente.** Escolha oposta à do MoneyTRIO. Rever caso a caso o que precisa ficar legível no
  servidor para deduplicar, aplicar regras e reconciliar saldos. Se ficar cifrado no cliente, essas funções migram para o
  cliente (PWA) ou para o robô, que tem a chave.
- **OFX.** O Sure não tem. Se os bancos brasileiros da família exportam OFX, é uma lacuna que o MoneyTRIO pode cobrir com um
  parser simples e determinístico (OFX é estruturado).

---

## Apêndice A: arquivos-chave para consulta rápida

| Tema | Arquivo |
|---|---|
| Regras para colaboradores | `AGENTS.md`, `docs/llm-guides/README.md`, `docs/llm-guides/architecture.md` |
| Sync | `app/models/concerns/syncable.rb`, `app/models/sync.rb`, `app/models/family/syncer.rb`, `app/models/account/syncer.rb`, `app/models/sync_schedule.rb` |
| Saldos | `app/models/balance/materializer.rb`, `forward_calculator.rb`, `reverse_calculator.rb`, `db/schema.rb:290` |
| Provedores | `app/models/provider.rb`, `provider/registry.rb`, `provider/base.rb`, `provider/factory.rb`, `provider/*_adapter.rb` |
| Funil de importação | `app/models/account/provider_import_adapter.rb`, `app/models/concerns/enrichable.rb`, `app/models/entry.rb` |
| Guia de provedores | `docs/llm-guides/providers.md`, `docs/api/rails_provider_generator.md` |
| Câmbio e cotações | `app/models/exchange_rate/provided.rb`, `provider/exchange_rate_concept.rb`, `security/provided.rb`, `lib/money.rb` |
| Importações | `app/models/import.rb`, `transaction_import.rb`, `qif_import.rb`, `app/controllers/import/*` |
| PDF | `app/models/pdf_import.rb`, `app/models/ai/pdf_reading.rb`, `app/models/ai/generations/extract_bank_statement.rb`, `app/models/account_statement/*`, `app/models/document_file/*` |
| IA | `docs/llm-guides/ai-pipeline.md`, `docs/hosting/ai.md`, `app/models/ai/*`, `app/models/llm_usage.rb`, `app/prompts/*` |
| Chat e MCP | `app/models/assistant.rb`, `app/models/assistant/function/*`, `app/controllers/mcp_controller.rb`, `docs/hosting/mcp.md` |
| Regras | `app/models/rule.rb`, `rule/runner.rb`, `rule/safe_regex.rb`, `rule/condition_filter/*`, `rule/action_executor/*` |
| Rótulos e classificador | `app/models/transaction/label_normalizer.rb`, `family/bayes_categorizer.rb` |
| Segurança | `config/initializers/rack_attack.rb`, `app/models/concerns/encryptable.rb`, `docs/hosting/encryption.md`, `pipelock.example.yaml`, `docs/hosting/pipelock.md` |
| CI | `.github/workflows/ci.yml`, `pr.yml`, `pipelock.yml`, `script/ci/deny_provider_http.rb`, `.rubocop.yml`, `lib/rubocop/cop/sure/*` |
| Testes | `test/interfaces/*`, `test/architecture/*`, `test/integration/*`, `docs/llm-guides/testing.md` |
| Deploy | `Dockerfile`, `compose.example.yml`, `compose.example.ai.yml`, `charts/sure/*`, `docs/releases/versioning.md` |
| Clientes | `docs/clients.md`, `mobile/docs/OFFLINE_FEATURES.md`, `desktop/README.md` |

## Apêndice B: o que ficou de fora ou não foi verificado

- Não foram lidos em profundidade:
  - os processadores de cada provedor além de Plaid, SimpleFIN e o guia de Wise e Monobank;
  - o casamento automático de transferências (`family/auto_transfer_matchable.rb`);
  - recorrências e bills;
  - relatórios e insights;
  - o app Flutter por dentro.
- **Desempenho real** não foi medido (só há o painel público citado no README).
- **Números de teste** vêm de contagem de arquivos (`find`), não de execução.
- **Não foi verificado se o CI passa.**

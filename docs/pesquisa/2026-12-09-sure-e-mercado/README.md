# Pesquisa para o novo MoneyTRIO: o Sure (ex-Maybe) e o mercado

09/Dez/2026 · pesquisa feita a pedido do dono, antes de reorganizar o backlog no EaglePlanONE.
Só leitura: nenhum código do MoneyTRIO foi alterado. Sem dados pessoais.

**Como usar este documento:** ele é o insumo para escrever as features do MoneyTRIO novo. Quando o EaglePlanONE estiver
pronto, cada item da seção 7 vira uma feature (ou é descartado), e as perguntas da seção 8 são respondidas pelo dono.
Os três anexos têm o detalhe, com o caminho de cada arquivo do Sure citado:

| Anexo | O que tem |
|---|---|
| [anexo-1-sure-produto.md](anexo-1-sure-produto.md) | Anamnese de produto: todas as funções, telas, modelo de dados, categorias padrão, padrões de tela, lacunas para o Brasil (~920 linhas) |
| [anexo-2-sure-arquitetura.md](anexo-2-sure-arquitetura.md) | Anamnese técnica: sincronização, provedores de banco, leitura de PDF, IA, regras, testes e CI, armadilhas que eles já pagaram (~1.150 linhas) |
| [anexo-3-mercado.md](anexo-3-mercado.md) | Mercado: 25 apps do Brasil e de fora, preços, por que Guiabolso, Olivia, Mint e Maybe morreram, fontes com link (~480 linhas) |
| [anexo-4-sure-design.md](anexo-4-sure-design.md) | Design: como são as telas do Sure (com links para as imagens oficiais), estilo, o que serve e o que não serve para o MoneyTRIO |
| [anamnese-navegacao.md](anamnese-navegacao.md) | Anamnese do MoneyTRIO 3.155, rodadas 1 a 4 (BudgetONE), mascarada |
| [anamnese-consolidada.md](anamnese-consolidada.md) | Anamnese das 8 rodadas: Configurações, Segurança, 📥, InvestifyONE, FiscalONE, proposta do dono e 15 regras para o protótipo novo |
| [arquitetura-nova.md](arquitetura-nova.md) | Fase 1 do MoneyTRIO novo (10/Dez/2026): onde fica cada uma das 1.294 funções, com as decisões do dono. Os 3 apps continuam; 25 itens de menu viram 12. Inventário linha a linha nos 4 arquivos `arquitetura-nova-inventario-*.md` |

---

## 1. Resumo em 12 linhas

1. **O Sure é o Maybe que não morreu.** A Maybe captou US$ 1,45 milhão, gastou "quase US$ 1 milhão" em 18 meses, chegou a
   ~50 clientes pagantes e desistiu (produto fechado em 2023, código aberto em 2024, fim em Jul/2025). A comunidade
   continuou como **Sure**: muito ativo (mudança ontem), 169 tabelas, ~30 bancos e corretoras (nenhum do Brasil),
   assistente de IA, app de celular e API.
2. **O que ele tem de melhor não é tela, é base:** lançamento num livro único, saldo diário guardado por conta,
   transferência como par, "tipo do lançamento" que evita contar fatura em dobro, categorias administráveis, motor de
   regras com prévia, e **nada que a pessoa editou é sobrescrito** pelo banco ou pela IA. É exatamente a base que o
   raio-x de 30/Nov disse que falta no MoneyTRIO.
3. **O MoneyTRIO tem o que o Sure não tem e o mercado também não:** Open Finance Brasil, fatura de cartão com parcelas e
   conferência com o PDF, holerite/Carteira de Trabalho/FGTS/IRPF, família com papéis (chefe, responsáveis,
   dependentes) e parte reservada, cifra de ponta a ponta, e-mail da família que recebe documentos.
4. **Licença AGPL-3:** podemos copiar **ideias**; **não** podemos copiar código, textos, listas ou prompts deles sem
   abrir o código do MoneyTRIO. Tudo que vier daqui é reescrito do zero.
5. **Mercado:** a reclamação nº 1 em qualquer app é a **sincronização com o banco** (34 % das notas ruins), depois o
   **preço** (22 %) e a **categoria errada** (17 %).
6. **Espaço vazio que ninguém ocupa:** família de verdade (papéis e privacidade por pessoa), fatura brasileira de vários
   bancos conferida com o PDF, e importação de contracheque.
7. **Quem sobreviveu cobra uma assinatura clara** (Monarch, YNAB, Organizze). Quem viveu de anúncio ou de vender crédito
   (Mint, Guiabolso) foi desligado, e o usuário perdeu o histórico.
8. **A lição da Maybe serve direto para nós:** construir demais antes de ter gente usando, capricho em casos raros e
   confiar num agregador só. O MoneyTRIO já sofre dos dois primeiros (103 módulos, ~70 "tabelas").
9. **Padrões de tela que todos elogiam:** um número só na entrada ("quanto ainda dá para gastar"), IA que propõe e a
   pessoa aprova, tela própria de assinaturas, design limpo com menos coisa na tela.
10. **Recomendação:** o MVP novo nasce da base (seção 7, bloco A), com poucas telas, e reaproveita o encanamento que
    funciona (robô, leitores, nuvem cifrada, e-mail).
11. **Decisão que pesa:** a cifra no aparelho. O Sure deixa valores legíveis no servidor para aplicar regras e
    deduplicar; no MoneyTRIO isso tem de rodar no app ou no robô. Pergunta P-3.
12. Na seção 8 estão as 10 perguntas que o dono precisa responder para virar backlog.

---

## 2. O Sure em uma página

**O que é:** app de "patrimônio + fluxo de caixa" de uma família, feito em Rails (telas renderizadas no servidor),
Postgres, Redis e Sidekiq. A pessoa instala no próprio servidor (Docker) ou paga a versão hospedada ("contribuição" via
Stripe, 45 dias de teste). Tem app de celular (Flutter, só inglês e sueco), casca para Mac, API REST e servidor MCP.

**Telas:** Início (painel com blocos que a pessoa liga, desliga, move e redimensiona) · Transações (lista, "Próximas",
categorizar rápido, edição em lote) · Contas (agrupadas por tipo, ativos e dívidas) · Contas a pagar · Orçamentos e Metas
("Planejamento") · Relatórios · Carteira · Assistente (chat) · Importações · Configurações (Geral, Transações, Avançado).

**Modelo de dados (o coração):**

```
Família ── Pessoas (admin, membro, convidado) ── compartilhamento por conta e por orçamento
   └── Contas (9 tipos: conta/dinheiro, investimento, cripto, imóvel, veículo, outro bem,
   │           cartão de crédito, empréstimo, outra dívida — cada tipo com campos próprios)
   │      └── Lançamentos (livro único), de 3 naturezas:
   │             · Transação (categoria, estabelecimento, tags, notas, anexos, "tipo")
   │             · Ajuste de saldo ("hoje o saldo é X")
   │             · Operação de investimento (compra, venda, quantidade, preço)
   │      └── Saldos diários gravados (calculados, não digitados)
   │      └── Posições de investimento (com lotes)
   ├── Categorias (2 níveis, cor, ícone) · Tags · Estabelecimentos (com logo)
   ├── Regras (condições E/OU → ações), em ordem, com prévia e histórico
   ├── Transferências (par saída + entrada) e "não é transferência" memorizado
   ├── Orçamento do mês (por categoria, com rolagem) · Metas (com promessas de depósito)
   ├── Contas a pagar: série → vencimento → pagamento (pago, parcial, pulado, perdido)
   └── Importações (com desfazer) · Cofre de extratos · Chats com a IA · Sincronizações
```

**Ideias de desenho que valem ouro (detalhe no anexo 1, seção 2.2):**

- **Entrada ou saída pelo sentido do dinheiro**, não pela categoria.
- **"Tipo do lançamento"**: normal, transferência, pagamento de fatura, parcela de financiamento, aporte, pontual. Só o
  "normal" conta no orçamento: a fatura paga não aparece em dobro, e o gasto pontual (uma TV) não distorce a média.
- **Transferência = par** de lançamentos ligados. O app sugere o par (valores opostos em até 4 dias), a pessoa confirma,
  e o "não é" fica memorizado.
- **Campo travado**: o que a pessoa editou o banco, a regra e a IA não mudam mais.
- **Proveniência**: cada categoria mostra de onde veio (você, regra, IA, classificador), e dá para desfazer só o que a
  IA fez.
- **Saldo diário guardado**: conta manual soma para frente a partir do saldo inicial; conta ligada ao banco calcula para
  trás a partir do saldo que o banco informa hoje.

---

## 3. Comparação: Sure × MoneyTRIO (hoje, versão 3.155)

Legenda: ✅ tem bem · ◐ tem em parte ou mal resolvido · ❌ não tem.

### 3.1 O que nós temos e eles também (quem faz melhor)

| Função | MoneyTRIO | Sure | Quem faz melhor e o que aprender |
|---|---|---|---|
| Família com várias pessoas | ✅ chefe, responsáveis, dependentes, parte da casa e parte reservada | ✅ admin, membro, convidado; conta compartilhada por pessoa (controle total, editar, só ver) | **Nós** nos papéis; **eles** no compartilhamento por conta e no orçamento pessoal + da casa |
| Categorias | ◐ não há tabela: lista deduzida dos lançamentos; só renomear | ✅ tabela, 2 níveis, cor, ícone, juntar, apagar com substituição | **Eles**. É a primeira coisa a copiar (ideia) |
| Regras de classificação | ◐ no robô e no app, com nomes diferentes; regras aprendidas soltas | ✅ motor único: condições, ações, ordem, "parar aqui", prévia, histórico | **Eles** |
| Orçamento | ◐ por categoria com alerta e projeção do mês | ✅ mensal, rolagem, copiar mês anterior, dia de início do mês, caixa real ao lado | **Eles** |
| Contas fixas, assinaturas, recorrências | ◐ espalhado em ~10 módulos (contas fixas, assinaturas, agendamentos, débito automático, seguros…) | ✅ uma entidade só, em 3 camadas, com detecção automática e reajuste de preço | **Eles** no modelo; **nós** no "débito não caiu" e no "cobrou depois do fim" |
| Dividir um lançamento | ✅ por pessoa (dividir) | ✅ por categoria (split) | Empate: juntar os dois |
| Cartão de crédito | ✅ faturas, conferência com o PDF, parcelados | ◐ só dia de fechamento e vencimento, sem fatura nem parcelas | **Nós** |
| Investimentos | ✅ carteira, posições, cotações, exterior, indicadores do BCB | ✅ posições, lotes, custo médio, carteira | Empate; o nosso é brasileiro (CDI, Tesouro…), o deles tem lotes |
| Importar arquivos | ✅ PDF por banco, OFX, CSV, XLSX, prints, declaração | ✅ CSV com assistente de mapeamento, QIF, PDF por IA, importa de outros apps | **Nós** em formatos brasileiros; **eles** no assistente de mapeamento e no "importar de outro app" |
| Desfazer importação | ✅ | ✅ | Empate |
| Previsão e fluxo | ✅ fluxo, projeção, saldo previsto | ◐ "Próximas" e saldo projetado da conta | **Nós** |
| Patrimônio | ◐ espalhado (mês, ilíquido, bens) | ✅ ativos − dívidas com gráfico por período | **Eles** (passivos como conta de verdade) |
| Assistente de IA | ◐ AssistONE (ajuda) + "Perguntar à IA" | ✅ chat com 55 funções que leem e escrevem, com prévia | **Eles** no alcance; ver P-7 |
| Digital / passkey | ✅ | ✅ (mais TOTP e SSO) | Empate |
| Testes automáticos | ✅ 165 arquivos, trava no GitHub | ✅ ~1.500 arquivos, testes de arquitetura, rede proibida nos testes | **Eles** nas travas de arquitetura |
| Idiomas | ✅ PT/EN/ES | ◐ 20 idiomas, pt-BR ~97 %, mas categorias sem pt-BR e celular sem português | **Nós** para o Brasil |

### 3.2 O que eles têm e nós não

Marcado com a sugestão: **A** = base do MVP · **B** = logo depois · **C** = talvez um dia · **✗** = não serve.

| Função do Sure | Por que importa | Sugestão |
|---|---|---|
| Lançamento em livro único + "tipo do lançamento" | Acaba com fatura em dobro, transferência como gasto, média distorcida | **A** |
| Contas e cartões como cadastro com tipo e campos (inclusive dívidas) | Hoje bancos, cartões, dívidas e consórcio são coleções separadas | **A** |
| Categorias administráveis (2 níveis, cor, ícone, juntar, mover) | O maior buraco do raio-x | **A** |
| Transferência como par, com sugestão e "não é" memorizado | Pix entre contas da família deixa de virar gasto | **A** |
| Campo travado + proveniência ("de onde veio essa categoria?") | Confiança: o robô nunca desfaz o que a pessoa corrigiu | **A** |
| Motor de regras único com prévia ("afeta N lançamentos") | Uma fonte só de classificação para robô e app | **A** |
| Categorizar rápido em grupo + "criar regra" no mesmo toque | Reduz o trabalho do mês a minutos | **A** |
| Normalizador de descrições + classificador local (sem IA) | Grátis, sem mandar dado para fora; a IA fica para o resto | **B** (dicionário brasileiro escrito do zero) |
| Saldo diário guardado por conta + "o saldo hoje é X" | Gráfico de saldo e conferência com o banco sem recalcular tudo | **B** |
| Status de sincronização como tabela (pendente, rodando, ok, falhou, velho) | Mostrar "atualizado há 2 dias" com honestidade (reclamação nº 1 do mercado) | **A** |
| Contas a pagar em 3 camadas, detecção por 3 ocorrências, reajuste | Junta ~10 módulos nossos num só | **A** (modelo) / **B** (detecção) |
| "O que vence antes do próximo salário" | Pergunta real da família | **B** |
| Feed de agenda (ICS) das contas a pagar | Vencimentos aparecem no Google Agenda sem integração nova | **C** (regra zero) |
| Orçamento com mês começando no dia do salário, rolagem, copiar mês anterior | Simples e pedido | **B** |
| Orçamento pessoal + da casa, compartilhável | Combina com os nossos papéis | **C** |
| Metas com "promessa de depósito" | Reserva de emergência, viagem | **C** |
| Painel com blocos personalizáveis, Sankey (de onde vem e para onde vai) | Visual elogiado | **B** (poucos blocos) |
| "Gasto fora do normal" (comparado com a mediana) e insights automáticos | Avisos úteis sem IA | **B** |
| Modo privacidade (olho que borra os valores) | Abrir o app em público | **A** (barato) |
| Calculadora dentro do campo de valor | "45+32" ao lançar | **B** |
| Gaveta lateral para detalhe (não perde o lugar na lista) | Padrão de tela limpo | **A** (no design) |
| Estado vazio com os 3 caminhos (conectar, importar, manual) | Primeiro uso claro | **A** |
| Faixa de revisão para sugestões (confirmar / dispensar, sem insistir) | "IA propõe, pessoa confirma" | **A** |
| Cofre de extratos com cobertura por mês (coberto, faltando, divergente) | Mostra que mês falta de cada banco | **B** |
| Leitura de PDF com verificação: "saldo inicial + lançamentos = saldo final", "cada valor aparece no texto" | Pega leitura errada antes de entrar | **A** (nos leitores que já temos) |
| Exportação completa da família (ZIP com tudo, reimportável) | Os dados são da família; LGPD | **B** |
| Importar de outro app (Mobills, Organizze, planilha) | Porta de entrada para novos usuários | **C** |
| API e MCP ("conversar com os seus dados") | Já previsto no raio-x, seção 12 | **C** (regra zero) |
| Chat de IA que também escreve, com prévia + token | Poderoso, mas arriscado | **C** (ver P-7) |
| Tokens de design (cores e tamanhos com nome) + catálogo pequeno de componentes | Design consistente | **A** (no Claude Design) |
| Testes que travam decisões ("nenhuma IA fora do porteiro", "rede proibida nos testes") | Evita o "conserta um, quebra dois" | **A** |
| Recursos em "prévia" atrás de um interruptor por pessoa | Testar sem atrapalhar a família | **A** (interruptores do RootifyONE) |
| 28 integrações de banco de fora, imóvel com avaliação automática, cripto | Não servem no Brasil | **✗** |
| Conciliação "estilo talão de cheques" | Pouco útil com Open Finance | **✗** |

### 3.3 O que nós temos e eles não

Isto é o **diferencial** do MoneyTRIO. Nenhum app do mercado pesquisado faz a maior parte disso junto.

| Função | Onde está hoje | Manter no novo? |
|---|---|---|
| Open Finance Brasil (Pluggy) pelo robô | robô | ✅ sim, principal |
| Leitores de PDF por banco (faturas, extratos) e OFX | robô + app | ✅ sim, com a verificação do Sure por cima |
| E-mail da família que recebe documentos (moneytrio@) | motor-intake | ✅ sim |
| Fatura de cartão: conferência com o PDF, parcelas, ficha da compra parcelada | app | ✅ sim (o mercado não tem) |
| Holerite, Carteira de Trabalho, FGTS, vínculos, 13º, férias | app | ✅ sim (o mercado não tem) |
| Declaração do IR (.DEC e PDF), deduções, FiscalONE, PJ × CLT | app | ◐ decidir no EaglePlanONE (P-5) |
| Família com papéis e parte reservada ("dois cofres") | app + banco | ✅ sim (o maior espaço vazio do mercado) |
| Cifra de ponta a ponta, PIN, digital, aprovação de aparelho novo | app + banco | ✅ sim (ver P-3) |
| Pix, boleto, débito automático, "débito não caiu" | app | ✅ sim |
| Investimentos brasileiros, indicadores do BCB, exterior com PTAX | InvestifyONE | ◐ decidir (P-5) |
| Veículos (FIPE), seguros, plano de saúde, consórcio, dívidas | app | ◐ viram "compromisso com tipo" |
| RachAí (dividir conta entre pessoas de fora) | app | ◐ candidato a sair do MVP |
| Planilha espelho no Google | robô | ◐ decidir (P-9) |
| Contas de terceiros que chegam no e-mail | app | ◐ |
| PT/EN/ES, uso sem internet, trabalho em segundo plano (Fundo), AssistONE | plataforma | ✅ regra da plataforma |
| Insights de compras recorrentes (remédios, café) por consumo | registrado em 01/Dez | ◐ backlog (ideia #66) |

---

## 4. Boas práticas de engenharia para copiar (como ideia)

Detalhe no anexo 2, seção 10. As que resolvem o "conserta um, quebra dois":

1. **Um funil único de gravação**: Pluggy, PDF, planilha e lançamento manual passam pelo mesmo caminho, que deduplica
   (conta + origem + id do banco), respeita o campo travado e "reivindica" o lançamento manual quando o banco traz o
   mesmo.
2. **Guardar o dado bruto do banco e processar depois**: reprocessa sem chamar o Pluggy de novo e permite testar com
   dados gravados (fictícios no repositório público).
3. **A data da última sincronização só avança no fim**, depois que tudo foi gravado.
4. **Nunca apagar em massa porque o banco "não mandou"**: limite de exclusões por sincronização.
5. **Cada erro de leitura de banco vira um teste** (o Sure fez isso ontem com 4 padrões de PDF).
6. **Testes que travam decisões de arquitetura**, com lista de exceções que só diminui.
7. **Testes não podem acessar a internet** (um script no CI reprova).
8. **IA só em segundo plano**, uma linha de uso por chamada (tokens e custo), lista pública do que é enviado, e
   aplicação só acima de um nível de confiança. **O que o Sure não tem e nós devemos ter: teto de gasto** no porteiro
   `solverone-ia`.
9. **`AGENTS.md` como fonte única de regras** para quem programa (humano ou IA), com guias curtos por tarefa.

**Armadilhas que eles já pagaram** (anexo 2, seção 10.7): câmbio zero que zerou saldos; linha repetida no corte de página
do PDF; sincronização "presa" depois de reiniciar; mudança no formato do nome que quebrou regras sem aviso; dado bruto
com informação pessoal em log; dezenas de integrações meio prontas; uma pessoa só fazendo quase tudo.

---

## 5. O mercado em uma página

Detalhe e fontes no anexo 3.

| App | Banco automático | Família | Fatura BR | Preço (Dez/2026) | Destaque |
|---|---|---|---|---|---|
| Organizze | Open Finance (planos Conectado) | só etiqueta | limite e vencimento | R$ 39 / 49 / 79 por mês | plano manual + plano conectado |
| Mobills | sim (Premium) | casal no mesmo login | contas e faturas juntas | R$ 99,90/ano (loja varia) | o mais conhecido |
| Meu Dinheiro | sim + lê SMS, notificação e WhatsApp | usuários adicionais | lembretes | 12 meses grátis | vários caminhos para o dado |
| Pierre (CloudWalk) | Open Finance, +100 instituições | não | parcelas | grátis + PRO | IA em conversa |
| Bancos (Nubank, Itaú, Inter) | outros bancos via Open Finance | não | só o próprio cartão | grátis | "Minhas Assinaturas" do Nubank |
| YNAB | sim (fora) | até 6 pessoas | cartão como dívida | US$ 109/ano | método base zero, fãs fiéis |
| Monarch | sim | membros grátis, todos veem tudo | parcial | US$ 99,99/ano | ~US$ 100 mi/ano (estimado) |
| Copilot | sim | até 3 pessoas | parcial | US$ 109/ano | design mais elogiado; IA que pergunta antes |
| PocketGuard | sim | ? | parcial | US$ 74,99/ano | um número só: "quanto ainda posso gastar" |
| Actual Budget (aberto) | **Pluggy** (Brasil) | arquivo compartilhado | parcial | grátis | prova que Pluggy + app aberto funciona |
| Guiabolso / Olivia / Mint / Maybe | — | — | — | **encerrados** | grátis com crédito ou anúncio, ou ciclo longo demais |

**Lições:**

- **Copiar:** um número claro na entrada; IA que propõe e a pessoa aprova; assinaturas numa tela própria; família na
  mesma assinatura **com papéis de verdade**; fatura brasileira; mais de um caminho para o dado chegar; exportar tudo a
  qualquer hora; menos coisa na tela.
- **Evitar:** depender de uma fonte só de banco (e esconder quando ela atrasa); construir demais antes de ter gente
  usando; "todo mundo vê tudo" na família; custo fixo de agregador maior que a receita (Pluggy pago ~R$ 2.500/mês,
  relato não oficial; hoje usamos o Meu Pluggy, grátis).

---

## 6. O que isso muda no plano de retomada

O raio-x de 30/Nov já propunha: tabelas administráveis → lançamento com ids → uma fonte só de regras → telas. A pesquisa
**confirma a ordem** e acrescenta 5 peças que não estavam no raio-x:

1. **"Tipo do lançamento"** (normal, transferência, pagamento de fatura, parcela, aporte, pontual).
2. **Transferência como par**, com sugestão e "não é" memorizado.
3. **Campo travado + proveniência** em tudo que o robô, o OCR ou o Open Finance preenchem.
4. **Status de sincronização** visível ("atualizado há X").
5. **Verificação "fecha a conta"** em todo leitor de PDF.

---

## 7. Candidatos a feature (para levar ao EaglePlanONE)

Lista crua, para o dono marcar. Não é backlog aprovado.

**A. Base (sem isto nada fica de pé)**
- A1 Cadastros: grupos, categorias (2 níveis, entrada e saída), meios de pagamento, contas e cartões (com tipo, inclusive
  dívidas), pessoas e empresas, com criar, renomear, juntar, mover e desativar.
- A2 Lançamento único com ids, sentido do dinheiro, "tipo do lançamento", origem e campos travados.
- A3 Transferência como par, com sugestão e "não é" memorizado.
- A4 Regras únicas (robô e app leem a mesma), com prévia e ordem.
- A5 Funil único de entrada (Pluggy, PDF, OFX, planilha, manual) com deduplicação e status de sincronização.
- A6 Compromissos num modelo só (conta fixa, assinatura, salário, parcela, seguro, imposto…): série → vencimento →
  pagamento.
- A7 Cartão → faturas → compras e parcelas, conferência com o PDF.
- A8 Migração dos dados atuais para a base nova (com desfazer).
- A9 Primeiro acesso de uma família nova + conexão do banco guiada (desenhada a partir da jornada da família beta).
- A10 Dados no banco cifrados pelo servidor e um jeito só de entrar em todo aparelho (P-3).

**B. Primeiras telas (MVP)**
- B1 Entrada com um número claro ("quanto ainda dá para gastar este mês") e poucos blocos.
- B2 Lançamentos com filtros, gaveta de detalhe, edição em lote, categorizar rápido + criar regra.
- B3 Contas a pagar e assinaturas (com "o que vence antes do próximo salário").
- B4 Faturas do cartão.
- B5 Orçamento do mês (dia de início = dia do salário, copiar mês anterior).
- B6 Fluxo e projeção (de onde vem, para onde vai).
- **B8 Evolução e composição do dinheiro (pedido do dono, 09/Dez/2026, inspirado no painel do Sure):**
  - **diagrama de faixas (Sankey) "de onde vem, para onde vai":** à esquerda as entradas por origem (salário, PJ,
    rendimentos, outras), no meio o total, à direita os grupos e as categorias de gasto e, embaixo, **a sobra** (ou o que
    faltou). Período escolhido (mês, 3 meses, ano), tocar numa faixa abre os lançamentos dela;
  - **patrimônio numa linha só**, com o número grande e a variação contra o período anterior (verde/vermelho);
  - **gasto acumulado do mês × mês anterior** na mesma linha;
  - **rosca das saídas com a tabela "categoria · valor · peso"** embaixo;
  - tudo em R$, PT/EN/ES, com desenho próprio e **funcionando no celular**. Referência guardada em
    `referencias-sure/` (só para estudo, não copiar).
- B7 Modo privacidade, estados vazios com os 3 caminhos, faixa de revisão das sugestões.

**C. Depois do MVP**
- Renda (holerite, Carteira de Trabalho, FGTS, 13º) · Investimentos · IR · metas · orçamento pessoal · saldo diário e
  patrimônio com dívidas · cofre de extratos com cobertura · insights ("fora do normal") · exportação completa · MCP
  próprio · feed de agenda · importar de outros apps · RachAí.

---

## 8. Perguntas para o dono (respondidas antes de virar backlog)

Respondidas em 09/Dez/2026: P-1, P-2, P-3 e P-4; em parte P-5 e P-6 (ver 8.1).

- **P-1 Para quem é o MoneyTRIO novo?** Só a nossa família por enquanto, ou já pensando em outras famílias (produto)? Muda
  preço, suporte, Pluggy pago e o tamanho do MVP.
- **P-2 Método de orçamento:** só acompanhar (o app mostra para onde foi), "um número" (quanto ainda dá para gastar) ou
  base zero (cada real recebe um destino, como no YNAB)?
- **P-3 Cifra:** manter a cifra no aparelho (mais privado; regras e deduplicação rodam no app ou no robô) ou cifra no
  servidor, como banco de aplicativo (o motor-intake já segue esse modelo desde 28/Nov)?
- **P-4 Um app ou três?** BudgetONE, InvestifyONE e FiscalONE continuam como três áreas, ou o MVP é só o BudgetONE?
- **P-5 O que entra no MVP** entre renda, investimentos, IR e PJ?
- **P-6 Família:** cada pessoa terá orçamento próprio e contas privadas ("meu, seu, nosso"), ou só a parte reservada de
  hoje?
- **P-7 IA:** só sugerir (você confirma) ou também agir com prévia? Chat dentro do app ou MCP para o assistente que você
  já usa?
- **P-8 Celular ou computador primeiro** no design novo?
- **P-9 A planilha:** continua como espelho, vira só exportação, ou sai?
- **P-10 O que sai:** RachAí, viagens, material escolar, aluguel, consumo, loja nova, salto de preço (os candidatos a
  descarte do raio-x, seção 7)?

### 8.1 Respostas do dono (09/Dez/2026)

**P-1 Para quem: uso da família, com beta em outra família e porta aberta para o mercado.**

- O MoneyTRIO é, primeiro, de uso pessoal da família do dono.
- **Beta:** uma segunda família (outro grupo de usuários, **sem nenhuma ligação** com a primeira) vai usar o app, com o
  banco conectado pelo Pluggy.
- **A instalação da conexão com o banco dessa família é a pesquisa:** registrar a jornada passo a passo (telas, tempo,
  onde travou, o que precisou de ajuda) para ver quanto dá para automatizar. Não é trivial e pode ser a maior fricção
  para outras famílias.
- **Aspiração:** deixar o app disponível para quem quiser usar (de graça ou não, a decidir), sem competir com os grandes
  e sem depender dele para ganhar dinheiro.
- **O que muda no plano:**
  - várias famílias desde o primeiro dia, isoladas entre si (o banco já separa por grupo);
  - nova feature **A9: primeiro acesso de uma família nova + conexão do banco guiada**, desenhada a partir da jornada do
    beta;
  - risco a conferir: o "Meu Pluggy" grátis é por pessoa; para outras famílias, cada uma cria o seu. Se um dia for
    produto aberto ao público, entra a comparação com o Pluggy pago e a Belvo (raio-x, seção 12).

**P-2 Orçamento: cada centavo contabilizado; nem todo centavo categorizado.**

- Todo real que entra ou sai tem de estar no app (o saldo das contas fecha com os lançamentos).
- Pode existir um grupo **"Gastos gerais"** para o que não vale categorizar, **desde que** não seja recorrente e não
  passe de uma fatia pequena do total. Se passar, o app avisa. O limite (por exemplo, 5 %) fica para a ficha.
- O objetivo é saber **para onde vai o dinheiro ao longo do tempo**: dependentes, educação, lazer, restaurante, casa,
  mercado. Inclui a **variação de preço** (o que subiu, o que não subiu), a estatística por linha de custo e o mesmo
  para as receitas.
- Isso serve ao **planejamento**: onde cortar, onde dá para gastar mais, quanto sobra.
- **Três visões continuam** (responde a P-4): orçamento da casa (BudgetONE), investimentos (InvestifyONE) e fiscal para
  quem é empresário (FiscalONE).
- **Persona principal** (sem dados pessoais): casal com dois dependentes. Cada adulto tem a sua conta e há uma conta
  conjunta. Os dois acessam o orçamento da casa. Um dos adultos tem empresa (PJ), presta serviço, já foi CLT, tem
  iniciativas próprias e investe no Brasil e no exterior. Responde em parte a P-5 e a P-6: investimentos e fiscal
  importam; "meu, seu, nosso" nas contas.

**P-3 Onde ficam os dados e como se entra: no banco, protegidos pelo servidor; um jeito só de entrar.**

- **Nada mora só no aparelho.** Formatar o celular ou trocar de computador não pode perder nada.
- Os dados ficam **no banco de dados, cifrados pelo servidor**, com as chaves guardadas no cofre do próprio banco (Vault),
  que ninguém vê. Quem pode ver o quê é decidido pelo login e pelo papel na família, conferido pelo banco a cada pedido.
  É o modelo "seguro como app de banco" que o `motor-intake` adotou em 28/Nov/2026.
- **Um jeito só de entrar, igual em todo aparelho**, no padrão de mercado: conta (e-mail ou Google) e digital/rosto por
  passkey sincronizada pelo Google ou pela Apple. Nada de PIN diferente por aparelho, nem de aprovar um aparelho pelo
  outro.
- **O que muda no plano:**
  - sai a cifra feita no aparelho com a chave da família;
  - sai o PIN por aparelho;
  - sai a aprovação de aparelho novo.
  - As regras, a deduplicação e o funil único (seção 4) podem rodar no servidor, como no Sure, o que simplifica muito.
  - Precisa de ficha própria com: migração dos dados de hoje, permissões no banco (RLS e funções com permissão
    explícita), cópia de segurança e LGPD.
  - **Muda uma regra da plataforma** ("documentos vão para a nuvem só cifrados no aparelho"). O registro vai para a
    conversa de diretrizes, pela Ponte, depois de o dono ver os itens.

**Ainda em aberto:** P-5 (o que entra no **MVP**, não no produto), P-6 (detalhe: orçamento pessoal ou só contas
"meu, seu, nosso"), P-7, P-8, P-9 e P-10.

---

## 9. Licença: o que podemos e o que não podemos

O Sure é **AGPL-3**. Na prática (não é parecer jurídico):

- ✅ **Pode:** estudar, usar as ideias, os conceitos de modelo de dados e os padrões de tela, e reescrever do zero.
- ❌ **Não pode** sem abrir todo o código do MoneyTRIO sob a mesma licença: copiar ou traduzir código, textos de tela,
  listas (categorias, dicionário de descrições), prompts de IA ou arquivos de teste deles.
- Por isso este documento descreve **o que** eles fazem, nunca cola o código.

---

*Fontes:* repositório github.com/we-promise/sure (cópia de 09/Dez/2026, último commit 8606e790 de 08/Dez/2026), lido
arquivo por arquivo; páginas oficiais e notícias listadas no anexo 3; raio-x do MoneyTRIO de 30/Nov/2026.

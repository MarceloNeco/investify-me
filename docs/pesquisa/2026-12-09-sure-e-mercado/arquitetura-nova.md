# Arquitetura nova do MoneyTRIO — Fase 1: onde fica cada função

- **Data:** 10/Dez/2026.
- **Base:** MoneyTRIO 3.155, código da `main` (o app atual está congelado; nada nele foi alterado).
- **O que é:** a proposta de **onde fica cada função** no app novo.
- **O que não é:** não tem desenho de tela, não tem protótipo e não tem código. Isso é a Fase 2.
- **Como foi feito:** li o código tela por tela (`index.html`, `modulos/*.js`, `nuvem.js`) e cruzei com a anamnese
  das 8 rodadas, a pesquisa do Sure e a diretriz da plataforma. **Não rodei o app no navegador**: o que só aparece
  em certas condições foi lido no código, não visto na tela.
- **Dados:** nenhum dado pessoal. Onde precisa de exemplo, uso "Pessoa A", "Empresa 1", "Loja 1" e "R$ ●●●".

## Resumo em um minuto

1. **Faz sentido decidir a lógica antes do protótipo?** Sim. É o que este documento faz. Com ele aprovado, o
   Claude Design recebe uma lista fechada de telas e do que vai dentro de cada uma, e não tem como "espalhar".
2. **Inventário:** achei **1.294 funções** no app de hoje (telas, itens de menu, cartões, janelas e botões).
3. **Nenhuma some sem você decidir.** Cada uma das 1.294 tem um lugar novo escrito ao lado:

| O que acontece | Linhas |
|---|---|
| Fica, no lugar novo | 998 |
| Junta com outra igual (hoje aparece em 2 lugares ou mais) | 210 |
| Sai do 📥 e vai para outro lugar (você já pediu isso na anamnese) | 14 |
| Some porque os 3 apps viram um só (tela de escolher o app, seletor de apps) | 9 |
| **SUGESTÃO: tirar** (8 assuntos; você decide, seção 3.3) | 61 |
| Não existe hoje, mas a diretriz ou a anamnese pedem | 2 |

4. **Estrutura nova:** **7 módulos**, cada um com 3 ou 4 abas (25 abas no total), no máximo 3 níveis.

| Hoje | Depois |
|---|---|
| 3 apps, 25 telas de menu e mais 10 telas escondidas | 1 app, 7 módulos |
| Configurações: 39 cartões em 4 abas por app | 7 grupos por assunto |
| 📥: 15 grupos | 5 grupos, com Urgente no topo |
| Salário cadastrado em 7 lugares ou mais | 1 lugar (Renda) |
| Patrimônio em 5 ou 6 lugares, com 3 valores | 1 lugar (Patrimônio) |
| 4 jeitos de mandar arquivo ou foto | 1 botão "+ Novo" |

5. **O que preciso de você:** responder as 12 perguntas da seção 5. As mais importantes são a 1, a 2, a 3 e a 9.

---

## 1. Inventário de todas as funções

O inventário completo, linha a linha, está em 4 arquivos ao lado deste (ficaram separados porque juntos passam de
300 mil letras e travam no celular). Cada linha tem: **id · função · tipo · onde está hoje · lugar novo · fonte no
código**.

| Arquivo | O que cobre | Funções |
|---|---|---|
| [Parte A](arquitetura-nova-inventario-a-budgetone.md) | BudgetONE | 300 |
| [Parte B](arquitetura-nova-inventario-b-investify-fiscal.md) | InvestifyONE (125) e FiscalONE (133) | 258 |
| [Parte C](arquitetura-nova-inventario-c-pendencias-entradas.md) | 📥 Pendências (224), entradas de dados (114) e telas de conferência (19) | 357 |
| [Parte D](arquitetura-nova-inventario-d-casca-configuracoes.md) | Casca: topo, menus, entrar, segurança, ajuda (195). Configurações (184) | 379 |
| | **Total** | **1.294** |

A letra do id diz de onde a função é: `B` BudgetONE · `I` InvestifyONE · `F` FiscalONE · `P` 📥 · `E` entradas de
dados · `V` conferências · `G` casca · `C` Configurações.

### 1.1 Quantas funções tem cada tela hoje

**BudgetONE (300)**

| id | Tela ou peça | Onde está hoje | Funções |
|---|---|---|---|
| B-FIL | Barra de filtros | topo de 5 telas | 12 |
| B-ARQ | Carregar arquivos e fotos | Lançamentos e telas vazias | 4 |
| B-PAI | Painel | menu | 38 |
| B-LAN | Lançamentos (com a janela do lançamento) | menu | 44 |
| B-CUS | Custos (3 abas, mais a janela do compromisso) | menu | 73 |
| B-REN | Renda | menu | 27 |
| B-FLU | Fluxo | menu | 13 |
| B-PRO | Projeção | menu | 11 |
| B-PRE | Preços | menu | 5 |
| B-RAC | RachAI | menu | 16 |
| B-VIA | Viagens | fora do menu (abre por Custos) | 8 |
| B-CAR | Carro | fora do menu (abre por Custos) | 7 |
| B-MAT | Material escolar | fora do menu (abre por Custos) | 6 |
| B-DES | Deslocamentos | fora do menu, sem entrada que eu tenha achado | 8 |
| B-SAU | Plano de saúde | fora do menu (abre por Custos e pelo FiscalONE) | 5 |
| B-REC | A receber | fora do menu (abre pelo Painel e por Custos) | 9 |
| B-PRF | Profissionais | fora do menu (só pelo 📥) | 2 |
| B-NFS | NFs que faltam | fora do menu (abre por Lançamentos) | 6 |
| B-CNF | A confirmar, por origem | fora do menu (abre por Lançamentos) | 6 |

**InvestifyONE (125)**

| id | Tela ou peça | Onde está hoje | Funções |
|---|---|---|---|
| I-PAI | Painel | menu | 28 |
| I-CAR | Carteira, parte Investimentos | menu | 21 |
| I-BEN | Carteira, parte Bens | aba da Carteira | 12 |
| I-DIV | Carteira, parte Dívidas | aba da Carteira | 8 |
| I-ENT | Entradas de dados da Carteira | botões da Carteira e de Movimentações | 12 |
| I-MOV | Movimentações | menu | 12 |
| I-MER | Mercado | menu | 9 |
| I-NOT | Notícias | menu | 5 |
| I-PRG | Prognóstico | menu | 9 |
| I-COA | Invest Coach | menu | 5 |
| I-GLO | Glossário | menu | 4 |

**FiscalONE (133)**

| id | Tela ou peça | Onde está hoje | Funções |
|---|---|---|---|
| F-GER | Peças que se repetem (ano, pessoa, fita de avisos) | várias telas | 5 |
| F-SAL | Cadastro de salário | Painel e Imposto do ano | 7 |
| F-PAI | Painel | menu | 9 |
| F-IMP | Imposto do ano | menu | 10 |
| F-PJC | PJ × CLT | menu | 4 |
| F-DEC | Declarações | menu | 17 |
| F-PRC | Restituição e processos | menu | 10 |
| F-DOC | Documentos do IR | menu | 16 |
| F-DED | Deduções | menu | 8 |
| F-PIR | Pasta do IR | fora do menu (abre por Deduções) | 7 |
| F-NFS | NFs que faltam | fora do menu | 5 |
| F-SAU | Plano de saúde | fora do menu | 3 |
| F-EMP | Cofre da empresa | menu | 10 |
| F-PJ | PJ | menu | 22 |

**📥 Pendências, entradas de dados e conferências (357)**

| id | Tela ou peça | Onde está hoje | Funções |
|---|---|---|---|
| P-TOP | Botão 📥, janela, busca, ordem, rodapé | topo de toda tela | 18 |
| P-GRP | Os 15 grupos, com os itens e os botões de cada item | janela do 📥 | 206 |
| E-CAR | Porta única "Carregar arquivos e fotos" e o "O que é isto?" | Lançamentos, Carteira, FiscalONE | 17 |
| E-MAN | Digitar à mão (lançamento, conta fixa, salário, investimento…) | várias telas | 29 |
| E-FOT | Foto, print e leitura de papel | várias telas | 18 |
| E-ARQ | Arquivos e extratos | várias telas | 24 |
| E-IR | Entradas do imposto de renda | FiscalONE e 📥 | 13 |
| E-ROB | Robô do banco, e-mail e senhas de arquivo | Configurações, Painel, 📥 | 13 |
| V | Telas e janelas de conferência | Lançamentos e 📥 | 19 |

**Casca e Configurações (379)**

| id | Tela ou peça | Onde está hoje | Funções |
|---|---|---|---|
| G-HUB | Tela de escolher o app e seletor de apps | ao entrar; nome do app no topo | 15 |
| G-TOP | Topo: ☰, nome, fita, ✨ IA, 🔍, 📥, ☁, 👤 | toda tela | 23 |
| G-AVA | Menu do avatar (👤) | topo | 12 |
| G-FIT | Fita que corre no topo | toda tela | 10 |
| G-LAT | Menu lateral, calendário pequeno, nível das explicações | ☰ | 15 |
| G-BXO | Barra de baixo do celular | rodapé | 6 |
| G-ENT | Entrar, PIN, aparelho novo, família, conta local antiga | antes e depois de entrar | 51 |
| G-SEG | Janela "Segurança e aparelhos" | 👤, ☁ e Configurações | 27 |
| G-AJU | Ajuda, voz, anúncios, novidades, termos, instalar, segundo plano | várias | 36 |
| C-TOD | Configurações, aba Compartilhadas (22 cartões) | 👤 → Configurações | 120 |
| C-INV | Configurações, aba InvestifyONE (5 cartões) | idem | 19 |
| C-BUD | Configurações, aba BudgetONE (10 cartões) | idem | 43 |
| C-FIS | Configurações, aba FiscalONE (2 cartões) | idem | 2 |

Sobre a contagem de cartões: são **39 cartões diferentes**. A anamnese contou 41 porque o cartão "Família no
MoneyTRIO" não tem aba própria e aparece nas quatro.

### 1.2 O que o inventário mostrou e a anamnese ainda não tinha

1. **Funções que existem no código, mas não achei por onde entrar:**
   - Deslocamentos (B-DES): a tela existe; nenhum botão do menu leva até ela.
   - "Viagens do RachAI" nos gastos planejados (B-RAC-16): o cartão está registrado, mas a aba não o desenha.
   - "Profissionais para confirmar" em Custos (B-PRF-02): só aparece pelo 📥.
   - "👪 Visão da família" no rodapé do 📥 (P-TOP-16): registrado, mas a janela não desenha.
   - "Ler nota, cupom ou comprovante", "Importar arquivo" e "Importar extratos" (E-FOT-01, E-ARQ-01, E-ARQ-02):
     continuam no código, e o caminho que achei é só pelos atalhos do assistente.
2. **O mesmo assunto em vários lugares.** Os piores: Instalar (4 lugares), Segurança e aparelhos (4), Sair (5),
   Bloquear (5), digital (6), salário (7 ou mais), "Buscar no banco agora" (3), Google Drive (3), tema (2), nível das
   explicações (2), barra de baixo (3 cartões iguais).
3. **Dois sistemas de conta convivem:** a conta SolverONE na nuvem e uma conta local antiga do aparelho, com
   visitante, membro, premium, anunciante e administrador (G-ENT-30 a 36).
4. **Não existe no código** (e a diretriz pede): 💬 opinião em toda tela e a pergunta do dia (G-AJU-10). Também
   não existe "confirmar vários" no 📥 (P-TOP-18), que a anamnese pede.
5. **"Colar print" só aparece para quem está na visão "Só a casa"** (B-LAN-07). Quem vê tudo usa o botão único.

---

## 2. A arquitetura nova

### 2.1 As regras que usei

1. **Um app só.** Os três apps viram módulos do mesmo app. Ninguém escolhe app antes de começar.
2. **Cada módulo responde a uma pergunta da pessoa** ("como está o mês?", "o que tenho de pagar?").
3. **No máximo 3 níveis:** módulo → aba → seção. Ver ou editar um item abre uma **gaveta de lado** (no celular,
   tela cheia). A gaveta não conta como nível, porque a pessoa não sai de onde está.
4. **Cada coisa mora num lugar só.** Nos outros lugares aparece um resumo que leva até lá. Não aparece uma cópia.
5. **As funções aparecem aos poucos:**
   - o módulo Investimentos só aparece para quem investe;
   - "Minha empresa (PJ)" só aparece para quem tem empresa;
   - "Restituição e processos" só aparece quando há algo para acompanhar;
   - tela sem dado mostra 3 caminhos para começar, e não uma tela vazia.
6. **Configurações por assunto**, nunca por app.
7. **AssistONE:** só digo onde ele aparece. O balão, o tour e a busca são da conversa ASSISTONE.

### 2.2 O que fica igual em toda tela

| Peça | O que é | De onde vem |
|---|---|---|
| Topo, à esquerda | ☰ e o nome "MoneyTRIO" | G-TOP-01, G-TOP-02 |
| Topo, à direita | idioma (🇧🇷 PT · 🇺🇸 EN · 🇪🇸 ES) · 🔍 · 📥 · ⚙ · 🏠 · 👤, na ordem da diretriz | G-TOP-05 a 08 |
| 🏠 | volta para o módulo Início | no lugar do seletor de apps (G-HUB-13) |
| 📥 | o selo conta só o que é urgente | P-TOP-01, P-TOP-02 |
| ☰ | os 7 módulos e o grupo "Ajuda e mais" | no lugar dos 3 menus (G-LAT-02 a 04) |
| Botão **"+ Novo"** | um botão só, em toda tela, para tudo que entra no app | no lugar de B-LAN-03, B-ARQ-01, B-CUS-02, I-CAR-05, I-MOV-03 e outros |
| Barra de favoritos | até 5 atalhos que a pessoa escolhe; uma barra só | no lugar das 3 barras (G-BXO) |
| AssistONE | canto de toda tela (só o lugar) | G-AJU-05 |
| 👤 | minha conta, "Dados salvos", tema, todos os apps, sair | G-AVA |

**O que o "+ Novo" abre** (uma folha com poucas opções; a primeira muda conforme o módulo em que a pessoa está):

- Gasto ou entrada à mão.
- **Foto, print ou arquivo.** É a porta única de hoje: o app diz o que o arquivo parece ser ("O que é isto?") e
  leva ao lugar certo. Serve para nota, extrato, boleto, contrato, apólice, holerite, informe, declaração,
  posições e FGTS.
- Recebi em dinheiro.
- Conta ou compromisso (conta fixa, assinatura, seguro, valor a receber, transferência agendada, importar de
  planilha, passo a passo).
- Renda.
- Investimento ou movimentação (só para quem tem o módulo Investimentos).
- Anotar preço.

**O que sai do topo:** a fita (seção 3.3), o ✨ IA (pergunta 8) e a ☁ (passa a morar em 👤 → "Dados salvos" e só
volta ao topo quando há problema).

### 2.3 Os 7 módulos

| # | Módulo | Pergunta que responde | Abas (nível 2) | Vem de |
|---|---|---|---|---|
| 1 | **Início** | Como está o mês? | Este mês · Fluxo · Futuro | Painel, Fluxo, Projeção e Preços do BudgetONE |
| 2 | **Lançamentos** | O que entrou e o que saiu? | Todos · A conferir · Importações · Dividir conta | Lançamentos, telas de conferência, RachAI |
| 3 | **Contas e orçamento** | O que tenho de pagar e quanto posso gastar? | A pagar e a receber · Compromissos · Orçamento · Planejados | Custos e as telas escondidas dele |
| 4 | **Renda** | De onde vem o dinheiro? | Visão geral · Trabalho · Benefícios e outras rendas | Renda e os 7 cadastros de salário |
| 5 | **Patrimônio** | Quanto eu tenho e quanto devo? | Resumo · Contas e saldos · Bens · Dívidas | Fluxo, Painel e Carteira do InvestifyONE |
| 6 | **Imposto** | Quanto de imposto, e o que falta? | Imposto do ano · Documentos e deduções · Minha empresa (PJ) · Simulações | as 10 telas do FiscalONE |
| 7 | **Investimentos** (opcional) | Como vão os meus investimentos? | Carteira · Mercado · Prognóstico | InvestifyONE |

No ☰ entra também o grupo fixo **"Ajuda e mais"**: Aprender, Ajuda e tutorial (AssistONE), Dar opinião.

#### Módulo 1 — Início

| Aba | O que tem dentro (nível 3) | Vem de |
|---|---|---|
| **Este mês** | O número "ainda dá para gastar", com "como calculei" | B-PAI-24 (hoje esse número não existe sozinho) |
| | "Precisa de você": um atalho para o 📥 → Urgente | B-PAI-08 a 14 (hoje são cópias do 📥) |
| | Entrou · Saiu · Sobrou · Custo de viver | B-PAI-04 a 07 |
| | Para onde foi | B-PAI-34 |
| | Resumo dos limites (leva a Orçamento) | B-PAI-22 |
| | O que vem por aí (leva a A pagar) | B-PAI-30 |
| | Gastos da família (visão "Só a casa") | B-PAI-21 |
| **Fluxo** | Mês a mês | B-PAI-35 |
| | Por ano: entrou, saiu, investiu, sobrou | B-FLU-08 |
| | Indicadores do mês | B-PAI-15 |
| | As dez maiores contas | B-PAI-37 |
| **Futuro** | Projeção: quanto a mesma vida vai custar | B-PRO |
| | Os meses caros do ano | B-PAI-36 |
| | Preços: o que subiu | B-PRE |

O Painel de hoje tem 38 funções em cerca de 21 telas de rolagem. O "Este mês" fica com 7 blocos.

#### Módulo 2 — Lançamentos

| Aba | O que tem dentro (nível 3) | Vem de |
|---|---|---|
| **Todos** | Lista com filtros e busca | B-LAN-11 a 19, B-FIL |
| | Filtro "Transferências entre contas" | B-LAN-18 |
| | Gaveta do lançamento: dividir, nota fiscal, virar compromisso, estorno, viagem, carro, fatura | B-LAN-20 a 44 |
| **A conferir** | Por origem, com "confirmar vários" | B-CNF, B-LAN-05, P-GRP-03 |
| | Possíveis repetidos | B-LAN-10 |
| | Comprovantes | B-LAN-09, P-GRP-08 |
| | Recibos esperando o cartão | P-GRP-09 |
| | No cartão, ainda não cobrado | B-LAN-06 |
| | Faturas do cartão | V-08 (hoje não tem lugar próprio) |
| **Importações** | O que entrou por arquivo, pelo robô e por e-mail | E-ROB-01, E-ARQ-01 |
| | Desfazer importação (7 dias) | I-CAR-07 |
| | Arquivos guardados | E-ARQ-15 |
| **Dividir conta** (RachAí) | Mesas · Viagens | B-RAC |

A aba "A conferir" e o grupo "Conferir lançamentos" do 📥 mostram **a mesma lista**. O 📥 avisa; a aba é a casa.

#### Módulo 3 — Contas e orçamento

| Aba | O que tem dentro (nível 3) | Vem de |
|---|---|---|
| **A pagar e a receber** | Vencimentos | B-CUS-16 a 24 |
| | Agenda: calendário com legenda | B-CUS-26 e o calendário do menu (G-LAT-06) |
| | Saldo previsto das contas | B-CUS-27, B-PAI-31 |
| | A receber: estornos e reembolsos | B-REC |
| **Compromissos** | Lista de contas fixas, com a gaveta de cada uma | B-CUS-37 a 58 |
| | Assinaturas · Seguros · Parcelados no cartão · Transferências agendadas · Plano de saúde | B-CUS-31, 32, 62, 34; B-SAU |
| | "Encontrei N que se repetem" | B-CUS-45, P-GRP-07 |
| **Orçamento** | Limites por categoria | B-PAI-22, B-PAI-23 |
| | Por categoria: previsto × realizado | B-CUS-15, B-FLU-09 a 13 |
| | Gastos pontuais | B-CUS-25 |
| | Por assunto: Veículo · Habitação · Dependentes | B-CUS-64 a 66, B-CAR, B-DES |
| | Acompanhar um custo, com os ajustes da categoria | B-CUS-67 a 70, C-BUD-01 |
| **Planejados** | Impostos do ano (IPTU, IPVA) | B-CUS-59 |
| | Viagens e eventos | B-CUS-60, B-CUS-61, B-VIA |
| | Material escolar | B-CUS-63, B-MAT |

#### Módulo 4 — Renda

| Aba | O que tem dentro (nível 3) | Vem de |
|---|---|---|
| **Visão geral** | Entrou por mês · De onde vem · A renda ao longo do tempo | B-REN-05 a 07 |
| **Trabalho** | Vínculos de trabalho e a linha do tempo dos valores | B-REN-08 a 13 |
| | **O cadastro de salário, o único do app** | B-REN-23 a 26, F-SAL, C-BUD-06, C-BUD-10, C-INV-05, C-FIS-02, I-PAI-25, I-PRG-02 |
| | Ler holerite · Importar histórico (Carteira de Trabalho, FGTS, holerites) | B-REN-09, B-REN-24 |
| | Faturamento das empresas: resumo, que leva a Imposto → Minha empresa | B-REN-14 |
| **Benefícios e outras rendas** | Benefícios e vales · Outras rendas | B-REN-15 a 20 |

#### Módulo 5 — Patrimônio

| Aba | O que tem dentro (nível 3) | Vem de |
|---|---|---|
| **Resumo** | Patrimônio líquido = investimentos + bens − dívidas, com "como calculei" | B-FLU-04, I-PAI-04 |
| | Evolução (bruto · líquido) | B-FLU-06, I-PAI-07 |
| | Quanto tempo dura | B-PRO-09 |
| | Patrimônio declarado no IR | F-DEC-14, I-PAI-26 |
| **Contas e saldos** | É a "Conferência com o banco": contas, poupança, cartões, investimentos | B-PAI-16 a 19 |
| **Bens** | Imóveis, carro, FGTS, previdência bloqueada, participação em empresa | I-BEN, B-CAR-02 |
| **Dívidas** | Dívidas, financiamentos e consórcios, com "+ Dívida" no topo | I-DIV, B-PAI-25 a 28 |

#### Módulo 6 — Imposto

| Aba | O que tem dentro (nível 3) | Vem de |
|---|---|---|
| **Imposto do ano** | Um número: a restituir ou a pagar | F-PAI-03, F-IMP-04 |
| | Completa × simplificada · Mês a mês · 13º | F-IMP-06 a 09 |
| | Restituição e processos (só quando há) | F-PRC |
| **Documentos e deduções** | Declarações | F-DEC |
| | Documentos | F-DOC |
| | Deduções | F-DED |
| | Pasta do IR | F-PIR |
| | Notas que faltam | B-NFS, F-NFS |
| | Saúde: profissionais conhecidos | B-PRF-01 |
| **Minha empresa (PJ)** (só com empresa) | Cadastro e documentos | F-EMP |
| | O mês, notas e DAS, a receber e a pagar, fluxo de caixa, pacote do contador | F-PJ |
| **Simulações** | PJ × CLT | F-PJC |
| | Bruto → líquido | C-BUD-06b |

#### Módulo 7 — Investimentos (opcional)

| Aba | O que tem dentro (nível 3) | Vem de |
|---|---|---|
| **Carteira** | Posições (com a gaveta do ativo e "De onde vem cada número") | I-CAR |
| | Desempenho: rentabilidade, contra os índices, divisão, câmbio | I-PAI-09 a 23 |
| | Histórico: movimentações, documentação, eventos no exterior | I-MOV, I-CAR-08 |
| **Mercado** | Gráficos, moedas, indicadores, consultar cotação, fita de cotações | I-MER, G-FIT-02 |
| **Prognóstico** | Cenários, metas, perfil de risco e alocação, renda passiva | I-PRG, I-PAI-16 a 19 |

O Painel do InvestifyONE deixa de ser tela: o patrimônio, os bens e as dívidas vão para o módulo Patrimônio; o
resto vira a seção "Desempenho" da Carteira.

#### Ajuda e mais → Aprender

- **Aulas** (o Invest Coach: I-COA) e **Glossário** (I-GLO, mais os termos fiscais de F-PJ-18).
- Fica aberto para todos, mesmo para quem não tem o módulo Investimentos.
- O ⓘ de qualquer tela leva ao termo no Glossário.

### 2.4 Configurações: 7 grupos por assunto

São os 7 grupos que você propôs na anamnese. Aqui está em qual grupo cai cada um dos 39 cartões de hoje.

| # | Grupo | O que tem dentro | Cartões de hoje |
|---|---|---|---|
| 1 | **Eu e a família** | Minha conta · Pessoas · Família: quem vê o quê | C-TOD-03, C-TOD-22 |
| 2 | **Segurança e aparelhos** | Uma tela só: Seus dados · Entrar e bloquear · Seus aparelhos · Sair | C-TOD-02, G-SEG |
| 3 | **Dados e backup** | Onde os dados ficam, baixar e restaurar cópia · Google Drive · Planilha espelho · Avançado (Limpar e recarregar, Apagar tudo) | C-TOD-12, C-TOD-14, C-TOD-04, C-BUD-03 |
| 4 | **Avisos** | Quais avisos, horário silencioso, antecedência · Salto de preço | C-TOD-19, C-TOD-05 |
| 5 | **Aparência e idioma** | Idioma · Tema, letra e animações · Moeda e formatos · Nível das explicações · Ajuda na tela · Barra de atalhos | C-TOD-17, C-TOD-01, C-INV-04, C-BUD-09, C-FIS-01 |
| 6 | **Bancos e contas** | Bancos e cartões · Feriados · De onde os dados chegam (robô do banco, e-mails, contas de outras pessoas, dados para abrir arquivos com senha) · Cotações (fita, chaves, de onde vêm) · Como o app conta | C-BUD-04, C-BUD-05, C-BUD-02, C-TOD-10, C-TOD-06, C-TOD-07, C-INV-01, C-TOD-11, C-INV-03, C-INV-02, C-BUD-08 |
| 7 | **Instalar o app** | Um lugar só | C-TOD-08, C-TOD-20 |
| | Rodapé "Sobre o app" | Versão e novidades · Termos e privacidade | C-TOD-15, C-TOD-16 |

**Cartões que saem de Configurações:**

- Os 4 cartões de salário (C-BUD-06, C-BUD-10, C-INV-05, C-FIS-02) vão para Renda → Trabalho. As calculadoras
  vão para Imposto → Simulações.
- "Renomear categoria" (C-BUD-01) vai para onde a categoria aparece: Contas e orçamento → Orçamento.
- 6 cartões estão na lista de sugestões de tirar (seção 3.3): C-TOD-09, C-TOD-13, C-TOD-18, C-TOD-21, C-BUD-07
  e parte do C-INV-01.

A tela de Configurações ganha busca e índice. Hoje são 21 cartões numa aba só, sem busca.

### 2.5 📥 Pendências: 5 grupos

São os 5 grupos que você propôs. Aqui está para onde vai cada um dos 15 grupos de hoje.

| Grupo novo | Grupos de hoje que entram | Observação |
|---|---|---|
| **1. Urgente** | Conta vai ficar negativa (P-GRP-02) · Contas atrasadas (P-GRP-04) · "Transfira para a PJ até…" (P-GRP-05.3) | O selo do 📥 conta só este grupo |
| **2. Conferir lançamentos** | Confirmar classificação (P-GRP-03) · Comprovantes (P-GRP-08) · Recibos (P-GRP-09) · Trabalho e renda (P-GRP-13) · "vendeu?" (P-GRP-15.5) | Com filtro, busca e "confirmar vários". É a mesma lista de Lançamentos → A conferir |
| **3. Falta documento** | Documentos que o app pede (P-GRP-10) · Declaração do IR que chegou (P-GRP-01) · Documento da empresa vencendo (P-GRP-15.2) | |
| **4. A receber e acompanhar** | Valores a receber (P-GRP-06) · Parece conta fixa (P-GRP-07, P-GRP-15.11) · Dívidas e parcelas (P-GRP-14) · Sugestões da empresa (P-GRP-05.1, 05.2, 05.4) | |
| **5. Avisos** | Foi viagem? (P-GRP-11) · Avisos do app (P-GRP-15) · Avisos anuais da empresa (P-GRP-05.5 a 05.7) | |

**O que sai do 📥** (você já tinha pedido na anamnese):

- "Família e segurança" (P-GRP-12) vai para ⚙ → Segurança e aparelhos e ⚙ → Eu e a família.
- "Conta que vence em breve" (P-GRP-15.1) vai para Início → "O que vem por aí". Aviso de vencimento num lugar só.
- Mensagens de coisa já feita: "juntei 2 lançamentos iguais" (P-GRP-03.12), "caiu o estorno" (P-GRP-06.2) e
  "a caução foi liberada" (P-GRP-15.6). Viram um registro no lugar onde o assunto mora, com "Desfazer" quando
  couber.

### 2.6 Como a proposta cumpre as 15 regras da anamnese

| Regra | Como aparece na arquitetura |
|---|---|
| 1. Uma fonte por número | Patrimônio só em Patrimônio; salário só em Renda; custo do mês só em Início; contagem só no 📥 |
| 2. Todo número diz de onde vem | "Como calculei" nos números de Início, Patrimônio e Imposto do ano |
| 3. O tipo do lançamento decide se conta | Fica na gaveta do lançamento; transferência entre contas é filtro, não gasto |
| 4. Patrimônio é líquido | Patrimônio → Resumo junta investimentos, bens e dívidas |
| 5. Não pedir de novo | Minha empresa e Imposto do ano leem de Renda e de Lançamentos |
| 6. Por assunto, não por app | 7 módulos; Configurações em 7 grupos; um Instalar; um seletor de idioma |
| 7. 📥 curto | 5 grupos; selo só do Urgente; "confirmar vários"; nada repetido |
| 8. Automação antes de revisão | É regra de cálculo, não de lugar. Fica anotada para a construção |
| 9. Largura por tipo de janela | Fase 2. Aqui só fixo que detalhe abre em gaveta |
| 10. Ajuda igual em todo lugar | ⓘ em todo termo; nível das explicações em Aparência e idioma; Glossário único |
| 11. Linguagem de leigo | Nomes dos módulos são do dia a dia; jargão vai para "Avançado" ou sai (seção 3.3) |
| 12. Painel curto, com índice | Início → Este mês com 7 blocos; "+ Dívida" no topo de Dívidas |
| 13. Sugestão de dinheiro com aviso | Vale para Prognóstico e Simulações. Texto na Fase 2 |
| 14. Navegação previsível | Nenhuma tela escondida: as 10 telas fora do menu ganham lugar fixo |
| 15. Calendário com legenda | Contas e orçamento → A pagar e a receber → Agenda |

---

## 3. Rastreabilidade: função antiga → lugar novo

A tabela **linha a linha** (1.294 linhas) está na coluna "lugar novo" dos 4 arquivos da seção 1. Aqui vai o
resumo por tela, o que junta e o que eu sugiro tirar.

### 3.1 Cada tela de hoje → lugar novo

| App | Tela de hoje | Lugar novo |
|---|---|---|
| Budget | Painel | Início → Este mês. Indicadores e "Mês a mês" → Início → Fluxo. Meses caros → Início → Futuro. Conferência com o banco → Patrimônio → Contas e saldos. Dívidas → Patrimônio → Dívidas. "Precisa da sua atenção" → 📥 |
| Budget | Lançamentos | Lançamentos → Todos. Os botões do topo → "+ Novo" e Lançamentos → A conferir |
| Budget | Custos | Contas e orçamento (4 abas) |
| Budget | Renda | Renda (3 abas) |
| Budget | Fluxo | Início → Fluxo. O gráfico de patrimônio → Patrimônio → Resumo. "Por categoria" → Contas e orçamento → Orçamento |
| Budget | Projeção | Início → Futuro. "Quanto tempo a carteira aguenta" → Patrimônio → Resumo |
| Budget | Preços | Início → Futuro → Preços |
| Budget | RachAI | Lançamentos → Dividir conta |
| Budget | Viagens · Material escolar (escondidas) | Contas e orçamento → Planejados |
| Budget | Carro · Deslocamentos (escondidas) | Contas e orçamento → Orçamento → Veículo. O cadastro do carro → Patrimônio → Bens |
| Budget | Plano de saúde (escondida) | Contas e orçamento → Compromissos |
| Budget | A receber (escondida) | Contas e orçamento → A pagar e a receber |
| Budget | A confirmar, por origem (escondida) | Lançamentos → A conferir |
| Budget | NFs que faltam · Profissionais (escondidas) | Imposto → Documentos e deduções |
| Investify | Painel | Patrimônio → Resumo e Investimentos → Carteira → Desempenho |
| Investify | Carteira (Investimentos) | Investimentos → Carteira → Posições |
| Investify | Carteira (Bens) | Patrimônio → Bens |
| Investify | Carteira (Dívidas) | Patrimônio → Dívidas |
| Investify | Movimentações | Investimentos → Carteira → Histórico |
| Investify | Mercado | Investimentos → Mercado |
| Investify | Notícias | SUGESTÃO: tirar (seção 3.3) |
| Investify | Prognóstico | Investimentos → Prognóstico |
| Investify | Coach · Glossário | Ajuda e mais → Aprender |
| Fiscal | Painel · Imposto do ano · Restituição e processos | Imposto → Imposto do ano |
| Fiscal | Declarações · Documentos do IR · Deduções · Pasta do IR | Imposto → Documentos e deduções |
| Fiscal | Cofre da empresa · PJ | Imposto → Minha empresa (PJ) |
| Fiscal | PJ × CLT | Imposto → Simulações |
| Os 3 | Configurações (4 abas) | ⚙ com 7 grupos (seção 2.4) |
| Os 3 | 📥 (15 grupos) | 📥 com 5 grupos (seção 2.5) |
| Os 3 | Tela de escolher o app | Some. O app abre direto no Início |
| Os 3 | Janela "Segurança e aparelhos" | ⚙ → Segurança e aparelhos |

### 3.2 O que junta (as principais)

| O que | Hoje | Depois |
|---|---|---|
| Cadastro de salário | 7 lugares nos 3 apps e em Configurações | Renda → Trabalho |
| Patrimônio | Fluxo, Projeção, Painel e Carteira do Investify, fita | Patrimônio → Resumo |
| Dívidas | Painel do Budget, Painel e Carteira do Investify | Patrimônio → Dívidas |
| "Quanto tempo o dinheiro dura" | Projeção e Prognóstico, com respostas diferentes | Patrimônio → Resumo |
| Mandar foto, print ou arquivo | Carregar, Colar print, Ler comprovante, Importar arquivo | "+ Novo" → Foto, print ou arquivo |
| Lista "a conferir" | Lançamentos, tela escondida e 📥 | Lançamentos → A conferir (o 📥 só aponta) |
| "Por categoria" | Custos e Fluxo | Contas e orçamento → Orçamento |
| Lista de viagens | Custos, tela antiga de Viagens e RachAI | Contas e orçamento → Planejados |
| NFs que faltam e Plano de saúde | Telas do Budget que abrem pelo Fiscal | Um lugar cada (Imposto; Contas e orçamento) |
| PJ × CLT | Tela do Fiscal e botão em Configurações | Imposto → Simulações |
| Instalar o app | Menu, 2 cartões e convite | ⚙ → Instalar o app |
| Sair, bloquear, digital, aparelhos | 4 a 6 lugares cada | ⚙ → Segurança e aparelhos |
| "Buscar no banco agora" | 3 botões | ⚙ → Bancos e contas → De onde os dados chegam |
| Barra de baixo | 3 cartões iguais, um por app | ⚙ → Aparência e idioma → Barra de atalhos |
| Tema e nível das explicações | Menu do avatar, rodapé do menu e Configurações | ⚙ → Aparência e idioma (o atalho de tema continua no 👤) |
| Versão e termos | Tela inicial, rodapé e 2 cartões | ⚙ → rodapé "Sobre o app" |
| Glossário | Tela do Investify, janela do ⓘ e glossário fiscal da PJ | Ajuda e mais → Aprender |
| Calendário | Rodapé do menu e Agenda de Custos | Contas e orçamento → Agenda |

### 3.3 SUGESTÃO: tirar (quem decide é você)

São 8 assuntos (61 linhas do inventário). Se a resposta for "não", cada um já tem um lugar reservado.

| # | O que | ids | Motivo | Se você disser "não tira", fica em |
|---|---|---|---|---|
| 1 | Tela **Notícias** e as escolhas das manchetes | I-NOT-01 a 05; C-INV-01e a 01g | A anamnese viu cerca de 66 manchetes com lixo; a fita repete as mesmas | Investimentos → Mercado, só com notícias dos ativos da carteira |
| 2 | **Fita do BudgetONE e do FiscalONE** (a de cotações fica) | G-FIT-04 a 08; F-GER-04; C-BUD-07 | Repete o Início e o 📥. Você já pediu aviso de vencimento num lugar só | Uma linha de avisos no Início |
| 3 | **Conta local antiga** (visitante, membro, premium, anunciante, administrador, tela de bloqueio da carteira no arquivo) | G-ENT-30 a 36; C-TOD-18; C-TOD-21; G-AJU-09b | É de antes da nuvem. A anamnese pede "sem papéis antigos" e você decidiu um jeito só de entrar | Os painéis de administrador e de anunciante iriam para o RootifyONE |
| 4 | **"Levar a carteira para dentro do site (com senha)"** | C-TOD-13; C-TOD-12g | Jeito de antes da nuvem, com guia de publicar no repositório | ⚙ → Dados e backup → Avançado |
| 5 | **"Manter espelho em cookie"** | C-TOD-12b | De antes da nuvem; com os dados no banco perde o sentido | ⚙ → Dados e backup → Avançado |
| 6 | **"Google Drive · plataforma"** | C-TOD-09 | É configuração da plataforma, só sua, cheia de jargão | RootifyONE |
| 7 | **"Varredura da tradução"** | C-TOD-17c | Ferramenta de quem desenvolve | RootifyONE ou tela de teste |
| 8 | **Tema animado e fundo animado** | C-TOD-01d; G-AJU-23 | Você pediu visual sóbrio e minimalista; "Reduzir animações" já cobre | ⚙ → Aparência e idioma |

### 3.4 O que some sem ser sugestão minha

- **Tela de escolher o app e seletor de apps** (G-HUB, 9 linhas): somem porque a sua proposta é um app só.
- **PIN por aparelho e aprovação de aparelho novo** (G-ENT-06 a 16, G-SEG-02): mudam pela sua decisão P-3 (um
  jeito só de entrar, com passkey). No inventário estão marcados "MUDA pela decisão P-3", e não como tirar.
- **14 itens que saem do 📥** (seção 2.5): continuam existindo, em outro lugar.

### 3.5 O que eu não mexi

- **AssistONE** (15 linhas marcadas): só anotei o lugar. O balão, o tour, a busca e os atalhos por tela são da
  conversa ASSISTONE. Quando a arquitetura for aprovada, o tour e o pacote de conhecimento vão precisar seguir
  as telas novas; isso se pede na Ponte.
- **Central antiga "Assist ONE" de 4 abas** (G-AJU-04) e **✨ IA** (G-TOP-04): ver pergunta 8.

---

## 4. As 8 tarefas do dia a dia: cliques hoje × depois

**Como contei:** a partir do app já aberto e com a pessoa dentro. Hoje ele abre na tela de escolher o app; depois
abre no Início. Digitar e bater a foto não contam como clique. Os cliques de hoje foram contados pelo código e pela anamnese, não
com cronômetro. Os de depois são a meta para o protótipo.

| # | Tarefa | Hoje | Depois |
|---|---|---|---|
| 1 | **Lançar um gasto à mão** | **4**: BudgetONE · Lançamentos · + Novo · Salvar | **3**: + Novo · Gasto · Salvar (de qualquer tela) |
| 2 | **Guardar a foto de um comprovante** | **6**: BudgetONE · Lançamentos · Carregar · Tirar foto · escolher "Nota, recibo ou conta" · confirmar o resultado | **4**: + Novo · Foto · confirmar o palpite · confirmar o resultado |
| 3 | **Ver quanto ainda dá para gastar no mês** | **1 + rolagem longa**, e a resposta não existe: o mais próximo ("Falta prevista") está a cerca de 7.000 px no Painel | **0**: é o primeiro número do Início |
| 4 | **Marcar uma conta como paga** | **5**: BudgetONE · Custos · (rolar até Vencimentos) · tocar no vencimento · marcar a situação · Pronto | **2**: Contas e orçamento · ✓ na linha. Ou **1**, pelo "O que vem por aí" do Início |
| 5 | **Confirmar o que o robô classificou** | **2 + 1 por item**: 📥 · Confirmar classificação · "Confirmar" em cada um (a anamnese contou 318 itens no grupo) | **4 para a lista toda**: 📥 · Conferir lançamentos · marcar os certos · Confirmar |
| 6 | **Conferir a fatura do cartão** | **Sem lugar próprio**: 📥 · Comprovantes a conferir · procurar a linha da fatura entre dezenas | **3**: Lançamentos · A conferir · a fatura |
| 7 | **Ver quanto eu tenho (patrimônio)** | **1**, mas é o valor bruto, e ele aparece em 5 ou 6 lugares com 3 valores | **1**: Patrimônio, com um valor só, já descontando as dívidas |
| 8 | **Mudar um aviso** (por exemplo, o horário silencioso) | **4 + procurar**: 👤 · Configurações · aba Compartilhadas · achar o cartão entre 22 · abrir | **2**: ⚙ · Avisos |

**Onde não há ganho de cliques, e eu digo:** ver o imposto a restituir ou a pagar continua em 1 clique (hoje
FiscalONE, depois Imposto). O ganho ali é o número aparecer uma vez só, e não em duas telas com os mesmos 4
indicadores.

---

## 5. Perguntas para você

Em cada uma digo o que eu faria. As que mais mudam o protótipo são a 1, a 2, a 3 e a 9.

1. **Os nomes BudgetONE, InvestifyONE e FiscalONE somem dos menus?**
   Eu faria: sim. O app se chama MoneyTRIO, e os módulos têm nomes do dia a dia (Investimentos, Imposto).
2. **Renda é um módulo próprio (7 módulos) ou entra em outro (6)?**
   Eu faria: módulo próprio. O salário alimenta o Imposto, o Prognóstico e o Início; escondido, ele some.
3. **Fluxo e Futuro como abas do Início, ou telas próprias, como no seu protótipo (Acompanhar / Planejar)?**
   Eu faria: abas do Início. É o que mantém 7 módulos. Com telas próprias seriam 9 itens no menu.
4. **RachAí dentro de Lançamentos ("Dividir conta") e Preços dentro de Início → Futuro: pode ser?**
   No seu protótipo os dois estavam em "Ferramentas". Eu faria como está aqui, para não criar um oitavo item.
5. **Quem recebe a visão "Só a casa" vê quais módulos?**
   Eu faria: Início, Lançamentos e Contas e orçamento. Não vê Renda, Patrimônio, Imposto nem Investimentos.
6. **Deslocamentos (lugares e trajetos) continua?**
   Hoje a tela existe, mas não achei por onde entrar. Eu faria: fica, dentro de Orçamento → Veículo.
7. **O modo "usar só neste aparelho, sem conta" sai?**
   A sua decisão P-3 diz "nada mora só no aparelho". Eu entendo que esse modo sai, junto com os botões "Levar
   para a nuvem" e "Usar só neste aparelho" (G-ENT-01e, G-ENT-19, G-SEG-01d, G-SEG-05c). Confirma?
8. **Perguntar à IA num lugar só, dentro do AssistONE?**
   Hoje há o ✨ do topo, com a chave que a pessoa cola, e o "Perguntar" do AssistONE. A regra da plataforma diz
   que toda IA passa pelo porteiro. Eu faria: um lugar só, o do AssistONE. Depende da conversa ASSISTONE.
9. **As 8 sugestões de tirar (seção 3.3): sim ou não para cada uma?**
10. **"Família: quem vê o quê" fica em "Eu e a família" ou em "Segurança e aparelhos"?**
    Na anamnese aparece dos dois jeitos. Eu faria: Eu e a família.
11. **Como o módulo Investimentos aparece?**
    Eu faria: aparece sozinho quando a pessoa cadastra um investimento ou quando o banco manda um; e dá para
    ligar ou desligar em ⚙ → Eu e a família.
12. **Reservo lugar no protótipo para o que hoje não existe?**
    São: o número "ainda dá para gastar", o "confirmar vários", a 💬 opinião e a pergunta do dia (a diretriz
    pede) e o "olho" que esconde os valores (ideia do Sure). Eu reservaria o lugar; construir é outra decisão
    sua, pela regra zero.

---

## 6. Para os outros sistemas e limites deste documento

**O que cada um precisaria saber desta entrega:**

- **RootifyONE:** nada muda agora. Se as sugestões 3, 6 e 7 forem aceitas, três coisas passam a ser dele: os
  painéis de administrador e de anunciante, a configuração "Google Drive · plataforma" e a "Varredura da
  tradução".
- **ArchONE:** nenhum recurso novo ou removido; nenhuma ligação nova; nenhuma mudança de estado ou capacidade.
  São só 5 arquivos de documento numa branch.
- **EaglePlanONE:** item do roadmap "MoneyTRIO novo — Fase 1 (onde fica cada função)" entregue para a sua
  revisão. A Fase 2 (protótipo) depende das respostas da seção 5.
- **Definição de pronto (12 pontos):** vale o ponto 12 (registro), que é este documento. Os outros 11 não se
  aplicam hoje, porque nada do app mudou.

**Limites:**

1. O inventário veio da leitura do código. Não abri o app. Ordem de cartões e o que aparece em cada condição
   podem diferir um pouco da tela.
2. Os cliques de "hoje" foram contados pelo código e pela anamnese.
3. A coluna "lugar novo" foi escrita por regra, por faixa de ids. Conferi que as 1.294 linhas têm destino, mas
   uma função pode merecer um lugar melhor quando o protótipo existir.
4. Nomes de bancos e de corretoras que aparecem nos textos do app foram trocados por nomes genéricos.

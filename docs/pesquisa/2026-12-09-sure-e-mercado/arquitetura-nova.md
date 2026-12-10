# Arquitetura nova do MoneyTRIO — Fase 1: onde fica cada função

- **Data:** 10/Dez/2026. **Versão 3** (corrigida duas vezes no mesmo dia, depois das respostas do dono).
- **Base:** MoneyTRIO 3.155, código da `main` (o app atual está congelado; nada nele foi alterado).
- **O que é:** a proposta de **onde fica cada função** no app novo.
- **O que não é:** não tem desenho de tela, não tem protótipo e não tem código. Isso é a Fase 2.
- **Como foi feito:** li o código tela por tela (`index.html`, `modulos/*.js`, `nuvem.js`) e cruzei com a anamnese
  das 8 rodadas, a pesquisa do Sure e a diretriz da plataforma. **Não rodei o app no navegador**: o que só aparece
  em certas condições foi lido no código, não visto na tela.
- **Dados:** nenhum dado pessoal. Onde precisa de exemplo, uso "Pessoa A", "Empresa 1", "Loja 1" e "R$ ●●●".

## O que mudou desde a versão 1 (decisões do dono em 10/Dez/2026)

Na versão 1 eu juntei os três apps num app só, com 7 partes. **Estava errado.** A anamnese diz "um app da família
com Patrimônio e área Imposto" e eu li ao pé da letra. O dono corrigiu:

| # | Decisão do dono | O que mudou no documento |
|---|---|---|
| 1 | **Os 3 apps e os 3 nomes continuam** (BudgetONE, InvestifyONE, FiscalONE). A separação é estratégica | A tela inicial com os 3 apps continua. O que encolhe é o menu **dentro** de cada app |
| 2 | **Renda faz parte do BudgetONE** (custo e renda juntos: é o resultado da família) | Renda é um item do menu do BudgetONE, ao lado de Custos |
| 3 | **Notícias ficam** | A tela Notícias continua, dentro de Mercado. A faixa de cotações e manchetes do InvestifyONE continua |
| 4 | **Tema animado e fundo animado ficam** | Saíram da lista de sugestões de tirar |
| 5 | **Fluxo e Futuro: opção A** (botões no alto do Painel). O layout pode ser ajustado depois | O menu do BudgetONE fica com 5 itens |
| 6 | **Nenhuma fita sai.** As 3 ficam; "de repente podem ser desligadas pelo RootifyONE" | As fitas do BudgetONE e do FiscalONE saíram das sugestões. Liga e desliga num cartão só de Configurações; o interruptor no RootifyONE fica reservado (seção 6) |
| 7 | **Conta local antiga: tirar tudo.** O dono quer um login só, seguro, com mais de uma confirmação (MFA) | 25 linhas passam de "sugestão" para "sai por decisão do dono" |
| 8 | **Espelho em cookie e varredura da tradução: saem** | 2 linhas passam para "sai por decisão do dono" |
| 9 | **O leitor de arquivos e a ligação com os bancos (Open Finance) não podem se perder.** A ligação com os bancos é o maior ganho; o pai do dono será a segunda família | Seção nova 2.7. A ligação com os bancos ganha nome de leigo e lugar de destaque |

Das 8 sugestões de tirar da versão 1, sobraram 2 esperando resposta (seção 3.3). As perguntas estão na seção 5.

## Resumo em um minuto

1. **Inventário:** achei **1.294 funções** no app de hoje (telas, itens de menu, cartões, janelas e botões).
2. **Nenhuma some sem você decidir.** Cada uma das 1.294 tem um lugar novo escrito ao lado:

| O que acontece | Linhas |
|---|---|
| Fica (no mesmo lugar ou num lugar novo) | 1.034 |
| Junta com outra igual (hoje aparece em 2 lugares ou mais) | 209 |
| Sai do 📥 e vai para outro lugar (você já pediu isso na anamnese) | 14 |
| **Sai por decisão sua** (conta local antiga, espelho em cookie, varredura da tradução) | 27 |
| **SUGESTÃO: tirar**, esperando a sua resposta (2 assuntos, seção 3.3) | 8 |
| Não existe hoje, mas a diretriz ou a anamnese pedem | 2 |

3. **Estrutura nova:** os mesmos 3 apps, com menus menores.

| | Hoje | Depois |
|---|---|---|
| BudgetONE | 8 itens no menu e 10 telas fora do menu | **5 itens**: Painel · Lançamentos · Custos · Renda · Patrimônio |
| InvestifyONE | 8 itens no menu | **3 itens**: Carteira · Mercado · Prognóstico |
| FiscalONE | 9 itens no menu | **4 itens**: Imposto do ano · Documentos e deduções · Minha empresa (PJ) · Simulações |
| Total de itens de menu | 25 | 12 |
| Telas fora do menu | 10 | nenhuma: todas ganham lugar fixo |
| Configurações | 39 cartões em 4 abas, uma por app | 7 grupos por assunto, uma tela só para os 3 apps |
| 📥 Pendências | 15 grupos | 5 grupos, com Urgente no topo |
| Cadastro de salário | 7 lugares ou mais | 1 lugar (BudgetONE → Renda) |
| Patrimônio | 5 ou 6 lugares, com 3 valores | 1 lugar (BudgetONE → Patrimônio) |
| Mandar arquivo ou foto | 4 jeitos | 1 botão "+ Novo" |

4. **O leitor e os bancos:** tudo o que o app lê hoje (foto, print, PDF, CSV, Excel, OFX, texto) e a ligação com os
   bancos continuam. Nenhuma das 133 funções de entrada de dados e de conferência está marcada para sair (seção 2.7).
5. **O que preciso de você:** responder as perguntas da seção 5. A 1 já foi respondida. A que mais muda o protótipo é a 2.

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

**Três palavras que uso daqui para a frente:**

- **Item do menu:** o que aparece na lista do ☰ (e na barra de baixo do celular). Ex.: hoje "Painel", "Lançamentos".
- **Aba:** um botão no alto da tela que troca o conteúdo sem sair dela. Hoje a tela Custos já funciona assim, com
  três abas: [Gestão de gastos] [Gastos planejados] [Detalhamento].
- **Gaveta:** a janela que abre de lado para ver ou editar um item (no celular, tela cheia). Fecha e a pessoa
  continua onde estava.

### 2.1 As regras que usei

1. **Os 3 apps continuam**, com os mesmos nomes e a mesma tela inicial. O que diminui é a quantidade de itens no
   menu de cada app.
2. **Cada item do menu responde a uma pergunta da pessoa** ("como está o mês?", "o que tenho de pagar?").
3. **Dentro de cada app, no máximo 3 níveis:** item do menu → aba → seção. Ver ou editar um item abre uma gaveta;
   a gaveta não conta como nível, porque a pessoa não sai de onde está.
4. **Cada coisa mora num app só e num lugar só.** Nos outros lugares aparece um resumo que leva até lá, nunca uma
   cópia. Ex.: o salário é cadastrado no BudgetONE → Renda; o FiscalONE e o InvestifyONE leem de lá.
5. **As funções aparecem aos poucos:**
   - o InvestifyONE só aparece na tela inicial para quem investe (pergunta 10);
   - "Minha empresa (PJ)" só aparece para quem tem empresa;
   - "Restituição e processos" só aparece quando há algo para acompanhar;
   - tela sem dado mostra 3 caminhos para começar, e não uma tela vazia.
6. **Configurações por assunto**, nunca por app: uma tela só, igual nos 3 apps.
7. **AssistONE:** só digo onde ele aparece. O balão, o tour e a busca são da conversa ASSISTONE.

### 2.2 O que fica igual em toda tela, nos 3 apps

| Peça | O que é | De onde vem |
|---|---|---|
| Topo, à esquerda | ☰ e o nome do app. Tocar no nome abre o seletor de apps, como hoje | G-TOP-01, G-TOP-02, G-HUB-13 |
| Topo, à direita | idioma (🇧🇷 PT · 🇺🇸 EN · 🇪🇸 ES) · 🔍 · 📥 · ⚙ · 🏠 · 👤, na ordem da diretriz | G-TOP-05 a 08 |
| 🏠 | volta para a tela inicial do MoneyTRIO, com os 3 apps | G-HUB-01 |
| 📥 | o selo conta só o que é urgente | P-TOP-01, P-TOP-02 |
| ☰ | os itens do app em que a pessoa está e o grupo "Ajuda e mais" | G-LAT-02 a 04 |
| Botão **"+ Novo"** | um botão só, em toda tela (também na tela inicial), para tudo que entra no app | no lugar de B-LAN-03, B-ARQ-01, B-CUS-02, I-CAR-05, I-MOV-03 e outros |
| Barra de favoritos | no celular, até 5 atalhos que a pessoa escolhe; uma barra por app, como hoje | G-BXO |
| AssistONE | canto de toda tela (só o lugar) | G-AJU-05 |
| 👤 | minha conta, "Dados salvos", tema, todos os apps, sair | G-AVA |

**O que o "+ Novo" abre** (uma folha com poucas opções; a primeira muda conforme o app em que a pessoa está):

- Gasto ou entrada à mão.
- **Foto, print ou arquivo.** É a porta única de hoje: o app diz o que o arquivo parece ser ("O que é isto?") e
  leva ao lugar certo, no app certo. Serve para nota, extrato, boleto, contrato, apólice, holerite, informe,
  declaração, posições e FGTS.
- Recebi em dinheiro.
- Conta ou compromisso (conta fixa, assinatura, seguro, valor a receber, transferência agendada, importar de
  planilha, passo a passo).
- Renda.
- Investimento ou movimentação (só para quem usa o InvestifyONE).
- Anotar preço.

**A faixa que corre no topo (a "fita"):** continua nos 3 apps, por decisão do dono. No InvestifyONE passa cotações
e manchetes; no BudgetONE, avisos do mês; no FiscalONE, prazos do IR. Liga e desliga num cartão só de
Configurações (seção 2.4).

**O que sai do topo:** o ✨ IA (pergunta 6) e a ☁ (passa a morar em 👤 → "Dados salvos" e só volta ao topo quando
há problema).

### 2.3 Os 3 apps e os 12 itens de menu

| App | Item do menu | Pergunta que responde | Abas | Vem de |
|---|---|---|---|---|
| **BudgetONE** | **Painel** | Como está o mês? | Este mês · Fluxo · Futuro | Painel, Fluxo, Projeção e Preços |
| | **Lançamentos** | O que entrou e o que saiu? | Todos · A conferir · Importações · Dividir conta | Lançamentos, telas de conferência, RachAI |
| | **Custos** | O que tenho de pagar e quanto posso gastar? | A pagar e a receber · Compromissos · Orçamento · Planejados | Custos e as telas fora do menu que abrem por ele |
| | **Renda** | De onde vem o dinheiro? | Visão geral · Trabalho · Benefícios e outras rendas | Renda e os 7 cadastros de salário |
| | **Patrimônio** | Quanto eu tenho e quanto devo? | Resumo · Contas e saldos · Bens · Dívidas | Fluxo, Painel do BudgetONE; Painel e Carteira do InvestifyONE |
| **InvestifyONE** | **Carteira** | O que eu tenho investido e como está indo? | Posições · Desempenho · Histórico | Painel, Carteira e Movimentações |
| | **Mercado** | Como está o mercado? | Cotações · Notícias | Mercado e Notícias |
| | **Prognóstico** | Aonde isso me leva? | (sem abas) | Prognóstico |
| **FiscalONE** | **Imposto do ano** | Quanto de imposto, a pagar ou a restituir? | (sem abas; "Restituição e processos" aparece quando há) | Painel, Imposto do ano, Restituição e processos |
| | **Documentos e deduções** | O que falta para declarar? | Declarações · Documentos · Deduções · Pasta do IR | Declarações, Documentos do IR, Deduções, Pasta do IR, NFs que faltam, Profissionais |
| | **Minha empresa (PJ)** | Como vai a empresa? | Cadastro e documentos · O mês da empresa | Cofre da empresa e PJ |
| | **Simulações** | E se…? | PJ × CLT · Bruto → líquido | PJ × CLT e as calculadoras de Configurações |

No ☰ dos 3 apps entra também o grupo fixo **"Ajuda e mais"**: Aprender, Ajuda e tutorial (AssistONE), Dar opinião.

#### BudgetONE → Painel

| Aba | O que tem dentro | Vem de |
|---|---|---|
| **Este mês** | O número "ainda dá para gastar", com "como calculei" | B-PAI-24 (hoje esse número não existe sozinho) |
| | "Precisa de você": um atalho para o 📥 → Urgente | B-PAI-08 a 14 (hoje são cópias do 📥) |
| | Entrou · Saiu · Sobrou · Custo de viver | B-PAI-04 a 07 |
| | Para onde foi | B-PAI-34 |
| | Resumo dos limites (leva a Custos → Orçamento) | B-PAI-22 |
| | O que vem por aí (leva a Custos → A pagar e a receber) | B-PAI-30 |
| | Gastos da família (visão "Só a casa") | B-PAI-21 |
| **Fluxo** | Mês a mês | B-PAI-35 |
| | Por ano: entrou, saiu, investiu, sobrou | B-FLU-08 |
| | Indicadores do mês | B-PAI-15 |
| | As dez maiores contas | B-PAI-37 |
| **Futuro** | Projeção: quanto a mesma vida vai custar | B-PRO |
| | Os meses caros do ano | B-PAI-36 |
| | Preços: o que subiu | B-PRE |

O Painel de hoje tem 38 funções em cerca de 21 telas de rolagem. A aba "Este mês" fica com 7 blocos. O dono
aprovou as 3 abas em 10/Dez/2026 ("a gente pode fazer ajustes no layout, se necessário").

#### BudgetONE → Lançamentos

| Aba | O que tem dentro | Vem de |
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

#### BudgetONE → Custos

Hoje as abas são [Gestão de gastos] [Gastos planejados] [Detalhamento]. Passam a ser 4, com nomes do dia a dia.

| Aba | O que tem dentro | Vem de |
|---|---|---|
| **A pagar e a receber** | Vencimentos | B-CUS-16 a 24 |
| | Agenda: calendário com legenda | B-CUS-26 e o calendário pequeno do menu (G-LAT-06) |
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

#### BudgetONE → Renda

| Aba | O que tem dentro | Vem de |
|---|---|---|
| **Visão geral** | Entrou por mês · De onde vem · A renda ao longo do tempo | B-REN-05 a 07 |
| **Trabalho** | Vínculos de trabalho e a linha do tempo dos valores | B-REN-08 a 13 |
| | **O cadastro de salário, o único dos 3 apps** | B-REN-23 a 26, F-SAL, C-BUD-06, C-BUD-10, C-INV-05, C-FIS-02, I-PAI-25, I-PRG-02 |
| | Ler holerite · Importar histórico (Carteira de Trabalho, FGTS, holerites) | B-REN-09, B-REN-24 |
| | Faturamento das empresas: resumo, que leva ao FiscalONE → Minha empresa (PJ) | B-REN-14 |
| **Benefícios e outras rendas** | Benefícios e vales · Outras rendas | B-REN-15 a 20 |

#### BudgetONE → Patrimônio (item novo)

Hoje o patrimônio aparece em 5 ou 6 lugares, com 3 valores diferentes, e os bens e as dívidas ficam dentro da
Carteira do InvestifyONE. Quem não investe também tem carro, casa e financiamento; por isso proponho o Patrimônio
no BudgetONE (pergunta 2).

| Aba | O que tem dentro | Vem de |
|---|---|---|
| **Resumo** | Patrimônio líquido = investimentos + bens − dívidas, com "como calculei" | B-FLU-04, I-PAI-04 |
| | Evolução (bruto · líquido) | B-FLU-06, I-PAI-07 |
| | Quanto tempo dura | B-PRO-09 |
| | Patrimônio declarado no IR | F-DEC-14, I-PAI-26 |
| **Contas e saldos** | É a "Conferência com o banco": contas, poupança, cartões, investimentos | B-PAI-16 a 19 |
| **Bens** | Imóveis, carro, FGTS, previdência bloqueada, participação em empresa | I-BEN, B-CAR-02 |
| **Dívidas** | Dívidas, financiamentos e consórcios, com "+ Dívida" no topo | I-DIV, B-PAI-25 a 28 |

O valor dos investimentos dentro do Patrimônio é lido do InvestifyONE (um total, com link para a Carteira).

#### InvestifyONE → Carteira · Mercado · Prognóstico

| Item | Aba | O que tem dentro | Vem de |
|---|---|---|---|
| **Carteira** | Posições | A lista de investimentos, com a gaveta do ativo e "De onde vem cada número" | I-CAR |
| | Desempenho | Rentabilidade, comparação com os índices, divisão, câmbio | I-PAI-09 a 23 |
| | Histórico | Movimentações, documentação, eventos no exterior | I-MOV, I-CAR-08 |
| **Mercado** | Cotações | Gráficos, moedas, indicadores, consultar cotação | I-MER |
| | Notícias | A tela Notícias de hoje | I-NOT |
| **Prognóstico** | | Cenários, metas, perfil de risco e alocação, renda passiva | I-PRG, I-PAI-16 a 19 |

- O InvestifyONE passa a **abrir na Carteira**. O Painel de hoje deixa de ser um item: os gráficos dele viram a
  aba "Desempenho", e o patrimônio, os bens e as dívidas vão para o BudgetONE → Patrimônio.
- A **fita de cotações e manchetes** continua no topo do InvestifyONE (G-FIT-01 a 03).
- Coach e Glossário vão para "Ajuda e mais → Aprender", abertos nos 3 apps.

#### FiscalONE → os 4 itens

| Item | O que tem dentro | Vem de |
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

O FiscalONE passa a **abrir em "Imposto do ano"**. O Painel de hoje repete os mesmos 4 indicadores dessa tela.

#### Ajuda e mais → Aprender (igual nos 3 apps)

- **Aulas** (o Invest Coach: I-COA) e **Glossário** (I-GLO, mais os termos fiscais de F-PJ-18).
- Fica aberto para todos, mesmo para quem não usa o InvestifyONE.
- O ⓘ de qualquer tela leva ao termo no Glossário.

### 2.4 Configurações: uma tela só, 7 grupos por assunto

Hoje Configurações tem 4 abas (Compartilhadas, InvestifyONE, BudgetONE, FiscalONE). Passa a ter os 7 grupos que
você propôs na anamnese, iguais nos 3 apps. Aqui está em qual grupo cai cada um dos 39 cartões de hoje.

| # | Grupo | O que tem dentro | Cartões de hoje |
|---|---|---|---|
| 1 | **Eu e a família** | Minha conta · Pessoas · Família: quem vê o quê | C-TOD-03, C-TOD-22 |
| 2 | **Segurança e aparelhos** | Uma tela só: Seus dados · Entrar e bloquear · Seus aparelhos · Sair | C-TOD-02, G-SEG |
| 3 | **Dados e backup** | Onde os dados ficam, baixar e restaurar cópia · Google Drive · Planilha espelho · Avançado (Limpar e recarregar, Apagar tudo) | C-TOD-12, C-TOD-14, C-TOD-04, C-BUD-03 |
| 4 | **Avisos** | Quais avisos, horário silencioso, antecedência · Salto de preço | C-TOD-19, C-TOD-05 |
| 5 | **Aparência e idioma** | Idioma · Tema, letra e animações (com o tema e o fundo animados) · Moeda e formatos · Nível das explicações · Ajuda na tela · Barra de atalhos · Fita do topo (um cartão, com os 3 apps) | C-TOD-17, C-TOD-01, C-INV-04, C-BUD-09, C-FIS-01, C-INV-01, C-BUD-07 |
| 6 | **Bancos e contas** | **Bancos ligados (Open Finance)**, primeiro item · Bancos e cartões · Feriados · De onde mais os dados chegam (e-mails, contas de outras pessoas, dados para abrir arquivos com senha) · Cotações (chaves, de onde vêm) · Como o app conta | C-BUD-02, C-BUD-04, C-BUD-05, C-TOD-10, C-TOD-06, C-TOD-07, C-TOD-11, C-INV-03, C-INV-02, C-BUD-08 |
| 7 | **Instalar o app** | Um lugar só | C-TOD-08, C-TOD-20 |
| | Rodapé "Sobre o app" | Versão e novidades · Termos e privacidade | C-TOD-15, C-TOD-16 |

**Cartões que saem de Configurações:**

- Os 4 cartões de salário (C-BUD-06, C-BUD-10, C-INV-05, C-FIS-02) vão para BudgetONE → Renda → Trabalho. As
  calculadoras vão para FiscalONE → Simulações.
- "Renomear categoria" (C-BUD-01) vai para onde a categoria aparece: BudgetONE → Custos → Orçamento.
- 2 cartões saem por decisão do dono: "Conta" (C-TOD-18) e "Entrar e compartilhar" (C-TOD-21), da conta local antiga.
- 2 cartões estão nas sugestões de tirar, esperando resposta (seção 3.3): C-TOD-09 e C-TOD-13.

Os 3 cartões "Barra de baixo" (um por app) viram um cartão só, com os 3 apps dentro. A tela de Configurações
ganha busca e índice; hoje são 21 cartões numa aba só, sem busca.

### 2.5 📥 Pendências: 5 grupos

São os 5 grupos que você propôs. O 📥 é um só para os 3 apps, como hoje. Aqui está para onde vai cada um dos 15
grupos de hoje.

| Grupo novo | Grupos de hoje que entram | Observação |
|---|---|---|
| **1. Urgente** | Conta vai ficar negativa (P-GRP-02) · Contas atrasadas (P-GRP-04) · "Transfira para a PJ até…" (P-GRP-05.3) | O selo do 📥 conta só este grupo |
| **2. Conferir lançamentos** | Confirmar classificação (P-GRP-03) · Comprovantes (P-GRP-08) · Recibos (P-GRP-09) · Trabalho e renda (P-GRP-13) · "vendeu?" (P-GRP-15.5) | Com filtro, busca e "confirmar vários". É a mesma lista de BudgetONE → Lançamentos → A conferir |
| **3. Falta documento** | Documentos que o app pede (P-GRP-10) · Declaração do IR que chegou (P-GRP-01) · Documento da empresa vencendo (P-GRP-15.2) | |
| **4. A receber e acompanhar** | Valores a receber (P-GRP-06) · Parece conta fixa (P-GRP-07, P-GRP-15.11) · Dívidas e parcelas (P-GRP-14) · Sugestões da empresa (P-GRP-05.1, 05.2, 05.4) | |
| **5. Avisos** | Foi viagem? (P-GRP-11) · Avisos do app (P-GRP-15) · Avisos anuais da empresa (P-GRP-05.5 a 05.7) | |

**O que sai do 📥** (você já tinha pedido na anamnese):

- "Família e segurança" (P-GRP-12) vai para ⚙ → Segurança e aparelhos e ⚙ → Eu e a família.
- "Conta que vence em breve" (P-GRP-15.1) vai para BudgetONE → Painel → "O que vem por aí". Aviso de vencimento
  num lugar só.
- Mensagens de coisa já feita: "juntei 2 lançamentos iguais" (P-GRP-03.12), "caiu o estorno" (P-GRP-06.2) e
  "a caução foi liberada" (P-GRP-15.6). Viram um registro no lugar onde o assunto mora, com "Desfazer" quando
  couber.

### 2.6 Como a proposta cumpre as 15 regras da anamnese

| Regra | Como aparece na arquitetura |
|---|---|
| 1. Uma fonte por número | Patrimônio só em BudgetONE → Patrimônio; salário só em BudgetONE → Renda; custo do mês só no Painel; contagem só no 📥 |
| 2. Todo número diz de onde vem | "Como calculei" nos números do Painel, do Patrimônio e do Imposto do ano |
| 3. O tipo do lançamento decide se conta | Fica na gaveta do lançamento; transferência entre contas é filtro, não gasto |
| 4. Patrimônio é líquido | Patrimônio → Resumo junta investimentos, bens e dívidas |
| 5. Não pedir de novo | O FiscalONE e o InvestifyONE leem o salário e os lançamentos do BudgetONE; ninguém cadastra duas vezes |
| 6. Por assunto, não por app | Os 3 apps continuam, mas cada assunto mora num só; Configurações em 7 grupos; um Instalar; um seletor de idioma |
| 7. 📥 curto | 5 grupos; selo só do Urgente; "confirmar vários"; nada repetido |
| 8. Automação antes de revisão | A ligação com os bancos é a primeira opção de quem começa (seção 2.7). O resto é regra de cálculo, anotada para a construção |
| 9. Largura por tipo de janela | Fase 2. Aqui só fixo que detalhe abre em gaveta |
| 10. Ajuda igual em todo lugar | ⓘ em todo termo; nível das explicações em Aparência e idioma; Glossário único |
| 11. Linguagem de leigo | Nomes de itens e abas são do dia a dia; "robô" vira "Bancos ligados"; jargão vai para "Avançado" ou sai (seção 3.3) |
| 12. Painel curto, com índice | BudgetONE → Painel → Este mês com 7 blocos; "+ Dívida" no topo de Dívidas |
| 13. Sugestão de dinheiro com aviso | Vale para Prognóstico e Simulações. Texto na Fase 2 |
| 14. Navegação previsível | Nenhuma tela fora do menu: as 10 de hoje ganham lugar fixo |
| 15. Calendário com legenda | BudgetONE → Custos → A pagar e a receber → Agenda |

### 2.7 O leitor de arquivos e a ligação com os bancos: o que não se perde

O dono pediu em 10/Dez/2026: o leitor e a ligação com os bancos não podem se perder, e a ligação com os bancos é
o maior ganho do app. O inventário tem **114 funções de entrada de dados e 19 de conferência; nenhuma está
marcada para sair.** O que muda é a porta: hoje são 4 jeitos de mandar um arquivo; passa a ser um botão só.

**O que o app lê hoje e continua lendo** (tudo pelo "+ Novo" → Foto, print ou arquivo; o app diz o que parece ser
e a pessoa confirma):

| O que | Como chega | Onde o resultado aparece | ids |
|---|---|---|---|
| Canhoto de maquininha, nota, cupom, recibo | foto, print, PDF | Lançamentos → A conferir, em 4 blocos: já está no banco · parecido, confirme · não veio do banco · valor em dúvida | E-FOT-01, E-FOT-02 |
| Print do app do banco | imagem ou colar (passa a valer para todos, não só na visão "Só a casa") | Lançamentos → A conferir | E-FOT-03 |
| Extrato do banco | CSV · TXT · XML · OFX · XLSX · DOCX · PDF (não lê .xls e .doc antigos) | Lançamentos → Importações, com prévia: novos, repetidos, parecidos | E-ARQ-01 |
| Planilha de gastos ou de contas | Excel ou CSV | Lançamentos → Importações; Custos → Compromissos | E-ARQ-01b, E-ARQ-06 |
| Texto colado | colar | o mesmo funil | E-FOT-01c, E-ARQ-02a |
| Contrato com valores, boleto, apólice de seguro | PDF ou foto | Custos → Compromissos ("Conferir o que foi lido") | E-ARQ-05, 07, 08; E-CAR-04h |
| Holerite, Carteira de Trabalho, extrato do FGTS, extrato do vale | PDF, TXT ou foto | Renda → Trabalho; Patrimônio → Bens | E-FOT-05 a 07; E-ARQ-09, 10 |
| Extrato de investimento e posições | PDF, CSV, texto colado, arquivo de posições | InvestifyONE → Carteira | E-ARQ-02, E-ARQ-03 |
| Informe de rendimentos, declaração do IR, notas fiscais | PDF, arquivo da declaração | FiscalONE → Documentos e deduções | E-IR, E-ARQ-11, E-ARQ-12 |
| Extrato do banco da empresa | CSV ou OFX | FiscalONE → Minha empresa (PJ) | E-ARQ-04 |
| Cartão (para cadastrar) | foto ou print; a foto não é guardada | ⚙ → Bancos e contas → Bancos e cartões | E-FOT-04 |
| Qualquer um dos acima, pelo "Compartilhar" do celular | imagem, PDF, CSV, TXT, XML | o mesmo funil | E-CAR-07 |
| Comprovantes e recibos que chegam por e-mail | e-mail encaminhado | Lançamentos → A conferir | E-ROB-04, E-ROB-05 |

**A ligação com os bancos (Open Finance)**

*Como é hoje, pelo código e pelas pendências já registradas:*

- Os bancos são ligados **fora do app**, no site do serviço de Open Finance (Pluggy). Um programa que roda
  sozinho (no código e em algumas telas ele se chama "robô") busca os dados e entrega ao app.
- Dentro do app isso aparece em pedaços: o cartão "Dados do banco" em Configurações → BudgetONE, 3 botões de
  "buscar agora" em lugares diferentes, a "Conferência com o banco" no Painel e os lançamentos com a origem "robô".
- **Não existe no app** um passo a passo "Ligar meu banco". Está registrado como pendência N53 (dono, 11/Nov/2026:
  registrar, não construir ainda). A pendência N17 (dono, 03/Nov/2026) já dizia que "robô" é técnico demais.

*O que eu proponho:*

| # | Proposta | Lugar |
|---|---|---|
| 1 | Nome de leigo: **"Bancos ligados (Open Finance)"**. A palavra "robô" sai das telas | em todo lugar |
| 2 | Um lugar fixo, o **primeiro item** de "Bancos e contas": quais bancos estão ligados, quando foi a última entrega, um botão só "Buscar agora" e "Ligar outro banco" | ⚙ → Bancos e contas |
| 3 | Para quem começa do zero, **"Ligar meu banco" é o primeiro dos 3 caminhos** da tela vazia (os outros: mandar um extrato; lançar à mão) | BudgetONE → Painel, tela vazia |
| 4 | O que o banco mandou aparece num lugar só, e o que precisa de confirmação em outro | Lançamentos → Importações; Lançamentos → A conferir |
| 5 | Banco × app (saldos e faturas) | Patrimônio → Contas e saldos |
| 6 | **NÃO EXISTE HOJE, lugar reservado:** o passo a passo "Ligar meu banco" (pendência N53) | abre pelos itens 2 e 3 |
| 7 | **NÃO ACHEI HOJE, lugar reservado:** aviso quando um banco para de entregar | 📥 → Urgente |

A instalação para a segunda família é o teste de campo dessa parte: cada tela fotografada vira um passo do
roteiro "Ligar meu banco" e mostra o que dá para automatizar. Construir os itens 6 e 7 é decisão do dono, pela
regra zero; aqui eu só reservo o lugar.

---

## 3. Rastreabilidade: função antiga → lugar novo

A tabela **linha a linha** (1.294 linhas) está na coluna "lugar novo" dos 4 arquivos da seção 1. Aqui vai o
resumo por tela, o que junta e o que eu sugiro tirar.

### 3.1 Cada tela de hoje → lugar novo

| App | Tela de hoje | Lugar novo |
|---|---|---|
| BudgetONE | Painel | BudgetONE → Painel → Este mês. Indicadores e "Mês a mês" → aba Fluxo. Meses caros → aba Futuro. Conferência com o banco → Patrimônio → Contas e saldos. Dívidas → Patrimônio → Dívidas. "Precisa da sua atenção" → 📥 |
| BudgetONE | Lançamentos | BudgetONE → Lançamentos → Todos. Os botões do topo → "+ Novo" e Lançamentos → A conferir |
| BudgetONE | Custos | BudgetONE → Custos (4 abas) |
| BudgetONE | Renda | BudgetONE → Renda (3 abas) |
| BudgetONE | Fluxo | BudgetONE → Painel → Fluxo. O gráfico de patrimônio → Patrimônio → Resumo. "Por categoria" → Custos → Orçamento |
| BudgetONE | Projeção | BudgetONE → Painel → Futuro. "Quanto tempo a carteira aguenta" → Patrimônio → Resumo |
| BudgetONE | Preços | BudgetONE → Painel → Futuro → Preços |
| BudgetONE | RachAI | BudgetONE → Lançamentos → Dividir conta |
| BudgetONE | Viagens · Material escolar (fora do menu) | BudgetONE → Custos → Planejados |
| BudgetONE | Carro · Deslocamentos (fora do menu) | BudgetONE → Custos → Orçamento → Veículo. O cadastro do carro → Patrimônio → Bens |
| BudgetONE | Plano de saúde (fora do menu) | BudgetONE → Custos → Compromissos |
| BudgetONE | A receber (fora do menu) | BudgetONE → Custos → A pagar e a receber |
| BudgetONE | A confirmar, por origem (fora do menu) | BudgetONE → Lançamentos → A conferir |
| BudgetONE | NFs que faltam · Profissionais (fora do menu) | FiscalONE → Documentos e deduções |
| InvestifyONE | Painel | InvestifyONE → Carteira → Desempenho. O patrimônio total → BudgetONE → Patrimônio → Resumo |
| InvestifyONE | Carteira (Investimentos) | InvestifyONE → Carteira → Posições |
| InvestifyONE | Carteira (Bens) | BudgetONE → Patrimônio → Bens |
| InvestifyONE | Carteira (Dívidas) | BudgetONE → Patrimônio → Dívidas |
| InvestifyONE | Movimentações | InvestifyONE → Carteira → Histórico |
| InvestifyONE | Mercado | InvestifyONE → Mercado → Cotações |
| InvestifyONE | Notícias | InvestifyONE → Mercado → Notícias (fica, decisão do dono) |
| InvestifyONE | Prognóstico | InvestifyONE → Prognóstico |
| InvestifyONE | Coach · Glossário | Ajuda e mais → Aprender (nos 3 apps) |
| FiscalONE | Painel · Imposto do ano · Restituição e processos | FiscalONE → Imposto do ano |
| FiscalONE | Declarações · Documentos do IR · Deduções · Pasta do IR | FiscalONE → Documentos e deduções |
| FiscalONE | Cofre da empresa · PJ | FiscalONE → Minha empresa (PJ) |
| FiscalONE | PJ × CLT | FiscalONE → Simulações |
| Os 3 | Tela inicial com os 3 apps e seletor de apps | Ficam como estão |
| Os 3 | Configurações (4 abas) | ⚙ com 7 grupos (seção 2.4) |
| Os 3 | 📥 (15 grupos) | 📥 com 5 grupos (seção 2.5) |
| Os 3 | Janela "Segurança e aparelhos" | ⚙ → Segurança e aparelhos |

### 3.2 O que junta (as principais)

| O que | Hoje | Depois |
|---|---|---|
| Cadastro de salário | 7 lugares nos 3 apps e em Configurações | BudgetONE → Renda → Trabalho |
| Patrimônio | Fluxo, Projeção, Painel e Carteira do InvestifyONE | BudgetONE → Patrimônio → Resumo |
| Dívidas | Painel do BudgetONE, Painel e Carteira do InvestifyONE | BudgetONE → Patrimônio → Dívidas |
| "Quanto tempo o dinheiro dura" | Projeção e Prognóstico, com respostas diferentes | BudgetONE → Patrimônio → Resumo |
| Mandar foto, print ou arquivo | Carregar, Colar print, Ler comprovante, Importar arquivo | "+ Novo" → Foto, print ou arquivo |
| Lista "a conferir" | Lançamentos, tela fora do menu e 📥 | BudgetONE → Lançamentos → A conferir (o 📥 só aponta) |
| "Por categoria" | Custos e Fluxo | BudgetONE → Custos → Orçamento |
| Lista de viagens | Custos, tela antiga de Viagens e RachAI | BudgetONE → Custos → Planejados |
| NFs que faltam e Plano de saúde | Telas do BudgetONE que abrem pelo FiscalONE | Um lugar cada (FiscalONE → Documentos e deduções; BudgetONE → Custos → Compromissos) |
| PJ × CLT | Tela do FiscalONE e botão em Configurações | FiscalONE → Simulações |
| Instalar o app | Menu, 2 cartões e convite | ⚙ → Instalar o app |
| Sair, bloquear, digital, aparelhos | 4 a 6 lugares cada | ⚙ → Segurança e aparelhos |
| "Buscar no banco agora" | 3 botões | ⚙ → Bancos e contas → De onde os dados chegam |
| Configuração da barra de baixo | 3 cartões iguais, um por app | ⚙ → Aparência e idioma → Barra de atalhos (um cartão, com os 3 apps) |
| Tema e nível das explicações | Menu do avatar, rodapé do menu e Configurações | ⚙ → Aparência e idioma (o atalho de tema continua no 👤) |
| Versão e termos | Tela inicial, rodapé e 2 cartões | ⚙ → rodapé "Sobre o app" |
| Glossário | Tela do InvestifyONE, janela do ⓘ e glossário fiscal da PJ | Ajuda e mais → Aprender |
| Calendário | Rodapé do menu e Agenda de Custos | BudgetONE → Custos → A pagar e a receber → Agenda |

### 3.3 O que sai, e o que ainda espera a sua resposta

**Sai por decisão do dono em 10/Dez/2026 (27 linhas do inventário):**

| O que | O que era, na tela | ids |
|---|---|---|
| **Conta local antiga** ("pode tirar tudo") | O jeito de entrar de antes da nuvem: apelido e senha guardados só no aparelho, com tipos de pessoa (visitante, membro, premium, anunciante, administrador). Sobravam os cartões "Conta" e "Entrar e compartilhar", a janela "Entrar / Criar conta / Esqueci a senha", a tela de bloqueio "da carteira cifrada" e os painéis do administrador e do anunciante. O dono quer um login só, seguro, com mais de uma confirmação (MFA) | G-ENT-30 a 36; C-TOD-18; C-TOD-21; G-AJU-09b |
| **"Manter espelho em cookie"** | Uma caixinha em "Onde seus dados ficam salvos" que guardava uma segunda cópia dos dados no navegador. É de antes da nuvem | C-TOD-12b |
| **"Varredura da tradução"** | Uma caixa dentro de "Idioma" que lista os textos que faltam traduzir. Sai do app; se a conferência ainda for útil, o lugar é o RootifyONE | C-TOD-17c |

**SUGESTÃO: tirar, esperando a sua resposta (2 assuntos, 8 linhas):**

**1. "Levar a carteira para dentro do site (com senha)"**

- *O que é:* "carteira", aqui, é o nome antigo que o app dá para **todos os seus dados** (vem do tempo em que o
  app era só a carteira de investimentos). O cartão pede uma senha e monta uma cópia do site com os seus dados
  embaralhados dentro, para você publicar na internet por cima do site atual. Era o jeito de abrir os dados em
  outro aparelho antes de existir a nuvem.
- *Por que eu tiraria:* a nuvem já faz isso sozinha, e o cartão pede para a pessoa publicar um arquivo no GitHub.
- *Se ficar:* ⚙ → Dados e backup → Avançado.
- *ids:* C-TOD-13; C-TOD-12g.

**2. "Google Drive · plataforma"**

- *O que é:* não é a planilha. Em Configurações há 3 coisas com "Google" no nome:
  - "Planilha espelho": o link da sua planilha. **Fica.**
  - "Sincronizar com o Google Drive": o backup dos seus dados no seu Drive. **Fica.**
  - "Google Drive · plataforma": um cartão que **só aparece para você**, onde se digitam 3 códigos do painel do
    Google para o botão de backup funcionar para todo mundo. Digita-se uma vez e nunca mais.
- *Por que eu tiraria do app:* é ajuste de quem administra a plataforma, não de quem usa o MoneyTRIO. A sugestão
  é **mover para o RootifyONE**, não apagar.
- *Se ficar:* ⚙ → Dados e backup → Avançado, visível só para o dono.
- *id:* C-TOD-09.

**O que saiu das sugestões por decisão sua e fica no app:** a tela Notícias com as escolhas das manchetes, o
tema e o fundo animados e as fitas do BudgetONE e do FiscalONE.

### 3.4 O que muda sem ser sugestão minha

- **PIN por aparelho e aprovação de aparelho novo** (G-ENT-06 a 16, G-SEG-02): mudam pela sua decisão P-3 (um
  jeito só de entrar, com passkey). No inventário estão marcados "MUDA pela decisão P-3", e não como tirar.
- **14 itens que saem do 📥** (seção 2.5): continuam existindo, em outro lugar.

### 3.5 O que eu não mexi

- **AssistONE** (15 linhas marcadas): só anotei o lugar. O balão, o tour, a busca e os atalhos por tela são da
  conversa ASSISTONE. Quando a arquitetura for aprovada, o tour e o pacote de conhecimento vão precisar seguir
  as telas novas; isso se pede na Ponte.
- **Central antiga "Assist ONE" de 4 abas** (G-AJU-04) e **✨ IA** (G-TOP-04): ver pergunta 6.

---

## 4. As 8 tarefas do dia a dia: cliques hoje × depois

**Como contei:** a partir da tela inicial do MoneyTRIO (a dos 3 apps), nos dois casos. Entrar num app conta 1
clique. Digitar e bater a foto não contam. Os cliques de hoje foram contados pelo código e pela anamnese, não com
cronômetro. Os de depois são a meta para o protótipo.

| # | Tarefa | Hoje | Depois |
|---|---|---|---|
| 1 | **Lançar um gasto à mão** | **4**: BudgetONE · Lançamentos · + Novo · Salvar | **3**: + Novo · Gasto · Salvar (de qualquer tela, até da tela inicial) |
| 2 | **Guardar a foto de um comprovante** | **6**: BudgetONE · Lançamentos · Carregar · Tirar foto · escolher "Nota, recibo ou conta" · confirmar o resultado | **4**: + Novo · Foto · confirmar o palpite · confirmar o resultado |
| 3 | **Ver quanto ainda dá para gastar no mês** | **1 + rolagem longa**, e a resposta não existe: o mais próximo ("Falta prevista") está a cerca de 7.000 px no Painel | **1**: BudgetONE. É o primeiro número do Painel |
| 4 | **Marcar uma conta como paga** | **5**: BudgetONE · Custos · (rolar até Vencimentos) · tocar no vencimento · marcar a situação · Pronto | **3**: BudgetONE · Custos · ✓ na linha. Ou **2**, pelo "O que vem por aí" do Painel |
| 5 | **Confirmar o que o robô classificou** | **2 + 1 por item**: 📥 · Confirmar classificação · "Confirmar" em cada um (a anamnese contou 318 itens no grupo) | **4 para a lista toda**: 📥 · Conferir lançamentos · marcar os certos · Confirmar |
| 6 | **Conferir a fatura do cartão** | **Sem lugar próprio**: 📥 · Comprovantes a conferir · procurar a linha da fatura entre dezenas | **4**: BudgetONE · Lançamentos · A conferir · a fatura |
| 7 | **Ver quanto eu tenho (patrimônio)** | **1**: InvestifyONE. Mas é o valor bruto, e ele aparece em 5 ou 6 lugares com 3 valores | **2**: BudgetONE · Patrimônio. Um valor só, já descontando as dívidas |
| 8 | **Mudar um aviso** (por exemplo, o horário silencioso) | **4 + procurar**: 👤 · Configurações · aba Compartilhadas · achar o cartão entre 22 · abrir | **2**: ⚙ · Avisos |

**Onde não há ganho de cliques, e eu digo:**

- Tarefa 7: ver o patrimônio passa de 1 para 2 cliques. O ganho é ser um valor só, e o certo (líquido).
- Ver o imposto a restituir ou a pagar continua em 1 clique (FiscalONE). O ganho ali é o número aparecer uma vez
  só, e não em duas telas com os mesmos 4 indicadores.

---

## 5. Perguntas para você

Em cada uma digo **como é hoje**, **o que eu proponho** e **qual é a outra opção**. Pode responder só com o número
e "A" ou "B". A que mais muda o protótipo é a 2.

**1. Fluxo e Projeção: botões dentro do Painel, ou continuam no menu do BudgetONE?** — **RESPONDIDA em 10/Dez/2026: opção A.**

- O Painel ganha 3 botões no alto, [Este mês] [Fluxo] [Futuro]. O menu do BudgetONE fica com 5 itens. O layout
  pode ser ajustado na Fase 2.

**2. Patrimônio (bens e dívidas) passa para o BudgetONE?**

- *Hoje:* imóvel, carro, FGTS, financiamento e consórcio ficam dentro da Carteira do InvestifyONE. O total do
  patrimônio aparece em 5 ou 6 lugares dos dois apps, com 3 valores diferentes.
- *A (o que eu proponho):* um item novo "Patrimônio" no BudgetONE, com Resumo, Contas e saldos, Bens e Dívidas.
  O InvestifyONE fica só com os investimentos e manda o total para lá. Motivo: quem não investe também tem casa,
  carro e dívida.
- *B:* bens e dívidas continuam no InvestifyONE (um quarto item "Patrimônio" lá), e o BudgetONE mostra só um
  resumo com link.

**3. Quem recebe a visão "Só a casa" vê o quê?**

- *Hoje:* a pessoa convidada como "Só a casa" vê uma parte reduzida do BudgetONE.
- *O que eu proponho:* ela vê Painel, Lançamentos e Custos do BudgetONE. Não vê Renda, Patrimônio, InvestifyONE
  nem FiscalONE. Está certo, ou ela deve ver mais alguma coisa?

**4. A tela "Deslocamentos" (lugares e trajetos de carro) continua?**

- *Hoje:* a tela existe no código, mas não achei nenhum botão que leve até ela.
- *O que eu proponho:* fica, dentro de BudgetONE → Custos → Orçamento → Veículo. A outra opção é tirar.

**5. O modo "usar só neste aparelho, sem conta" sai?**

- *Hoje:* na tela de entrar existe o botão "Usar o MoneyTRIO só neste aparelho (sem conta, sem nuvem)". Os dados
  ficam só naquele celular ou computador.
- *O que eu entendo:* a sua decisão "nada mora só no aparelho" tira esse modo, junto com os botões "Levar para a
  nuvem" e "Usar só neste aparelho" (G-ENT-01e, G-ENT-19, G-SEG-01d, G-SEG-05c). Confirma?

**6. Perguntar à IA num lugar só, dentro do AssistONE?**

- *Hoje:* há dois lugares. O botão ✨ IA no topo (a pessoa cola uma chave dela) e o "Perguntar" do AssistONE.
- *O que eu proponho:* um lugar só, o do AssistONE. A regra da plataforma diz que toda IA passa pelo porteiro.
  Isso depende da conversa ASSISTONE; eu só reservo o lugar.

**7. RachAí dentro de Lançamentos, e Preços dentro do Painel: pode ser?**

- *Hoje:* "RachAI" e "Preços" são itens do menu do BudgetONE.
- *A (o que eu proponho):* RachAí vira o botão "Dividir conta" no alto da tela Lançamentos; Preços vira uma
  seção de Painel → Futuro. Nenhum dos dois some; só deixam de ocupar o menu.
- *B:* os dois continuam no menu (o menu sobe de 5 para 7 itens).

**8. As 2 sugestões de tirar que sobraram (seção 3.3): sim ou não para cada uma?**

- *8a.* "Levar a carteira para dentro do site": tirar?
- *8b.* "Google Drive · plataforma": mover para o RootifyONE?
- (Já respondidas: as fitas ficam; a conta local antiga, o espelho em cookie e a varredura da tradução saem.)

**9. "Família: quem vê o quê" fica em qual grupo de Configurações?**

- *A (o que eu proponho):* em "Eu e a família". *B:* em "Segurança e aparelhos". Na anamnese aparece dos dois jeitos.

**10. Para quem não investe, como o InvestifyONE aparece?**

- *Hoje:* os 3 apps aparecem sempre na tela inicial.
- *O que eu proponho:* para você nada muda. Para quem não tem nenhum investimento, o cartão do InvestifyONE
  aparece menor, com "Começar a investir"; ele vira cartão normal sozinho, quando a pessoa cadastra um
  investimento ou quando o banco manda um. Dá para ligar ou desligar em ⚙ → Eu e a família.

**11. Reservo lugar no protótipo para o que hoje não existe?**

- São: o número "ainda dá para gastar", o "confirmar vários" no 📥, a 💬 opinião e a pergunta do dia (a diretriz
  pede) e o "olho" que esconde os valores (ideia do Sure).
- *O que eu proponho:* reservar o lugar. Construir é outra decisão sua, pela regra zero.

---

## 6. Para os outros sistemas, referências da Fase 2 e limites

**O que cada um precisaria saber desta entrega:**

- **RootifyONE:** nada muda agora. Ficam anotados para ele, todos pela regra zero (listar e confirmar antes):
  um interruptor para ligar e desligar as fitas do topo (ideia do dono em 10/Dez/2026); a conferência da
  tradução, se ainda for útil; e, se a sugestão 2 da seção 3.3 for aceita, a configuração "Google Drive ·
  plataforma".
- **ArchONE:** nenhum recurso novo ou removido; nenhuma ligação nova; nenhuma mudança de estado ou capacidade.
  São só 5 arquivos de documento numa branch.
- **EaglePlanONE:** item do roadmap "MoneyTRIO novo — Fase 1 (onde fica cada função)" entregue para a sua
  revisão. A Fase 2 (protótipo) depende das respostas da seção 5.
- **Definição de pronto (12 pontos):** vale o ponto 12 (registro), que é este documento. Os outros 11 não se
  aplicam hoje, porque nada do app mudou.

**Referências de desenho para a Fase 2** (o dono indicou em 10/Dez/2026; **não foram usadas nesta fase**, que não
tem desenho; li só a página inicial de cada repositório):

| Repositório | O que é | Licença (segundo a página) | Como entraria na Fase 2 |
|---|---|---|---|
| `VoltAgent/awesome-design-md` | Coleção de arquivos `DESIGN.md`: a descrição do visual de sites conhecidos (cores, letras, componentes), com várias marcas de finanças | MIT | Ler 2 ou 3 como referência de estilo sóbrio. Não copiar a identidade visual de um banco real |
| `nexu-io/open-design` | Ferramenta aberta para desenhar com agentes de IA, com uma biblioteca de sistemas de design e de modelos | Apache-2.0 | Consultar os modelos. Instalar a ferramenta seria coisa nova no ambiente: só com a regra zero |

**Limites:**

1. O inventário veio da leitura do código. Não abri o app. Ordem de cartões e o que aparece em cada condição
   podem diferir um pouco da tela.
2. Os cliques de "hoje" foram contados pelo código e pela anamnese.
3. A coluna "lugar novo" foi escrita por regra, por faixa de ids. Conferi que as 1.294 linhas têm destino, mas
   uma função pode merecer um lugar melhor quando o protótipo existir.
4. Nomes de bancos e de corretoras que aparecem nos textos do app foram trocados por nomes genéricos.
5. Não testei nada: são documentos. O app não foi alterado.

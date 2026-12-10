# Inventário linha a linha — Parte D — Casca (topo, menus, entrar) e Configurações

Anexo de [arquitetura-nova.md](arquitetura-nova.md) (Fase 1). MoneyTRIO 3.155, lido do código da `main` em 10/Dez/2026.
Versão 6 (10/Dez/2026): os 3 apps continuam e as decisões do dono do mesmo dia já estão aplicadas.

**Como ler**

- Cada linha é uma função que existe hoje na tela: tela, item de menu, cartão, janela ou botão que faz algo.
- **id**: código da função. A letra diz de onde ela é: `B` BudgetONE · `I` InvestifyONE · `F` FiscalONE · `P` 📥 Pendências · `E` entradas de dados · `V` telas de conferência · `G` casca (topo, menus, entrar) · `C` Configurações.
- **onde está hoje**: o caminho de cliques no app atual.
- **lugar novo**: onde a função fica na arquitetura nova. O caminho começa pelo app (BudgetONE, InvestifyONE ou FiscalONE), depois o item do menu, depois a aba. Pode dizer também:
  - "junta com X": hoje a mesma função aparece em mais de um lugar; passa a ter um só.
  - "sai do 📥": o dono já pediu na anamnese; a função continua, em outro lugar.
  - "SAI (decisão do dono em 10/Dez/2026)": o dono mandou tirar.
  - "SUGESTÃO: tirar": só uma sugestão, com o motivo. **Quem decide é o dono.**
  - "NÃO EXISTE HOJE": não achei no código.
- **fonte no código**: arquivo e linha (sem nome de arquivo = `index.html`).
- "⚙" quer dizer Configurações. "Gaveta" é a janela que abre de lado para ver ou editar um item. "Aba" é um botão no alto da tela que troca o conteúdo sem sair dela.
- Nenhum dado pessoal: os exemplos usam "Pessoa A", "Empresa 1", "Loja 1" e "R$ ●●●".

**Total desta parte: 379 funções.**


### 1.1 Tela de escolha do app e seletor de apps (G-HUB)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| G-HUB-01 | Tela inicial "MoneyTRIO" (escolha do app) | tela | Abre ao entrar; volta por "⌂ Início" no seletor de apps | fica (o dono decidiu em 10/Dez/2026: os 3 apps continuam) → tela inicial do MoneyTRIO, com os 3 apps; é para onde o 🏠 leva | 9969-10021; chamada 30642; `#hubTela` 24 |
| G-HUB-02 | Marca "MoneyTRIO" + frase "Três ferramentas, três visões, o mesmo dinheiro." | texto | Tela inicial, topo | fica (o dono decidiu em 10/Dez/2026: os 3 apps continuam) → tela inicial do MoneyTRIO, com os 3 apps; é para onde o 🏠 leva | 9991; texto 352 |
| G-HUB-03 | Cartão 🧮 BudgetONE (ícone, nome, frase, lista de 3 itens, rodapé com nº de lançamentos e período) | botão | Tela inicial → toque abre o app | fica (o dono decidiu em 10/Dez/2026: os 3 apps continuam) → tela inicial do MoneyTRIO, com os 3 apps; é para onde o 🏠 leva | 9899-9909; 9969-10021; `abrirApp` 10023 |
| G-HUB-04 | Cartão 📈 InvestifyONE (idem; rodapé com nº de ativos e instituições) | botão | Tela inicial → toque abre o app | fica (o dono decidiu em 10/Dez/2026: os 3 apps continuam) → tela inicial do MoneyTRIO, com os 3 apps; é para onde o 🏠 leva | 9899-9909; 9969-10021 |
| G-HUB-05 | Cartão 🧾 FiscalONE (idem; rodapé com IR na fonte e declarações) | botão | Tela inicial → toque abre o app | fica (o dono decidiu em 10/Dez/2026: os 3 apps continuam) → tela inicial do MoneyTRIO, com os 3 apps; é para onde o 🏠 leva | 9899-9909; 9969-10021 |
| G-HUB-06 | Texto "onde os dados ficam" (nuvem cifrada × só neste aparelho) | texto | Tela inicial, rodapé | ⚙ → Dados e backup (texto "onde os dados ficam", um só) | 10009-10016 |
| G-HUB-07 | Botão "MoneyTRIO <versão> · <data>" (abre "O que mudou") | botão | Tela inicial, rodapé | junta com C-TOD-15 → ⚙ → rodapé "Sobre o app" | 10018-10019; `verMudancas` 28162-28168 |
| G-HUB-08 | Regra: com 1 app visível, pula a tela inicial e abre o app direto | regra | Automático ao entrar | fica (o dono decidiu em 10/Dez/2026: os 3 apps continuam) → regra continua | `mostrarHub` 10035 |
| G-HUB-09 | Regra: na visão "Só a casa" só o BudgetONE aparece | regra | Automático | regra continua como padrão: quem recebe "Só a casa" vê só o BudgetONE (Painel, Lançamentos e Custos); quem administra as finanças da casa pode liberar mais em ⚙ → Eu e a família → Família (quem vê o quê) | `appsVisiveis` 9912; `modulos/visao-casa.js` |
| G-HUB-10 | Ícone ☁ de estado da nuvem, solto no canto (abre "Segurança e aparelhos") | botão | Tela inicial, canto (só com nuvem) | junta com G-AVA-03 → 👤 menu da pessoa → "Dados salvos" → ⚙ → Segurança e aparelhos | `nuvem.js:2250-2266` |
| G-HUB-11 | Botão "☁️ Entrar na nuvem" (para quem usa só neste aparelho) | botão | Canto da tela, no modo "só neste aparelho" | junta com G-AVA-03 → 👤 menu da pessoa → "Dados salvos" → ⚙ → Segurança e aparelhos | `nuvem.js:3457-3466` |
| G-HUB-12 | Personagem do AssistONE (só o lugar: canto da tela inicial) | botão | Tela inicial, canto (interruptor `assistone`) | AssistONE (só o lugar; quem decide é a conversa ASSISTONE) | `#assistOne` 258; alvo do passeio `modulos/tour.js:57` |
| G-HUB-13 | Seletor de apps no nome do app (▲ nome ▾, "Trocar de app ou voltar ao início") | ícone do topo | Topo de qualquer app → toque no nome | fica (o dono decidiu em 10/Dez/2026: os 3 apps continuam) → o seletor de apps continua no nome do app; o 🏠 do topo também leva à tela inicial | `#btnMarca` 35-41; caixa 42; `alternarMenuApps` 10104; 29440-29446 |
| G-HUB-13a | Item "⌂ Início — MoneyTRIO · os três apps juntos" | item de menu | Topo → nome do app → Início | fica (o dono decidiu em 10/Dez/2026: os 3 apps continuam) → o seletor de apps continua no nome do app; o 🏠 do topo também leva à tela inicial | `menuDeApps` 10082-10102; 29682 |
| G-HUB-13b | Itens com os OUTROS apps (o app atual não aparece na lista) | item de menu | Topo → nome do app → outro app | fica (o dono decidiu em 10/Dez/2026: os 3 apps continuam) → o seletor de apps continua no nome do app; o 🏠 do topo também leva à tela inicial | 10082-10102 |

### 1.2 Cabeçalho / topo (G-TOP)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| G-TOP-01 | ☰ Menu — no celular abre a gaveta lateral; no computador recolhe ou abre a barra lateral (lembra a escolha) | ícone do topo | Topo, à esquerda | Topo (igual em toda tela): ☰ (as telas do app em que a pessoa está + grupo "Ajuda e mais") | `#btnMenu` 32; 29352-29372 |
| G-TOP-02 | ▲ nome do app ▾ (seletor de apps) | ícone do topo | Topo, ao lado do ☰ (ver G-HUB-13) | Topo (igual em toda tela): nome do app, com o seletor de apps | 35-42 |
| G-TOP-03 | Fita de cotações / avisos (ver seção 1.4) | faixa | Topo, no meio | Topo dos 3 apps (o dono decidiu em 10/Dez/2026: as três fitas ficam; ver G-FIT) | `#fita` 45 |
| G-TOP-04 | ✨ IA (abre a janela "✨ IA") | ícone do topo | Topo, à direita (interruptor `ia`) | AssistONE → Perguntar (o dono decidiu em 10/Dez/2026: perguntar à IA só no AssistONE; o ✨ do topo sai; a IA dentro de uma função, como "Ler com a IA" do leitor, continua na função; o como é da conversa ASSISTONE) | `#btnIA` 48; ação `ia-abrir` 30010 |
| G-TOP-04a | Janela "✨ IA" (perguntar à IA sobre os próprios dados) | janela | Topo → ✨; ou avatar → "Perguntar à IA" | AssistONE → Perguntar (o dono decidiu em 10/Dez/2026: perguntar à IA só no AssistONE; o ✨ do topo sai; a IA dentro de uma função, como "Ler com a IA" do leitor, continua na função; o como é da conversa ASSISTONE) | `IA.render` 25055-25167 |
| G-TOP-04b | Aviso "Desligado pela administração da SolverONE" | aviso | Janela IA (quando o interruptor está desligado) | AssistONE → Perguntar (o dono decidiu em 10/Dez/2026: perguntar à IA só no AssistONE; o ✨ do topo sai; a IA dentro de uma função, como "Ler com a IA" do leitor, continua na função; o como é da conversa ASSISTONE) | 25055-25167 |
| G-TOP-04c | Aviso "A IA é para membros" + botão "Entrar" | botão | Janela IA (visitante) | AssistONE → Perguntar (o dono decidiu em 10/Dez/2026: perguntar à IA só no AssistONE; o ✨ do topo sai; a IA dentro de uma função, como "Ler com a IA" do leitor, continua na função; o como é da conversa ASSISTONE) | 25055-25167 |
| G-TOP-04d | Lista "Escolha o provedor…" (Google Gemini, OpenAI, Anthropic Claude; cada um com "✓ chave salva" ou "sem chave") | campo | Janela IA | AssistONE → Perguntar (o dono decidiu em 10/Dez/2026: perguntar à IA só no AssistONE; o ✨ do topo sai; a IA dentro de uma função, como "Ler com a IA" do leitor, continua na função; o como é da conversa ASSISTONE) | 25055-25167; `PROVEDORES_IA` 24745, 24747, 24784, 24814 |
| G-TOP-04e | Botão "colar a chave" / "trocar a chave" | botão | Janela IA | AssistONE → Perguntar (o dono decidiu em 10/Dez/2026: perguntar à IA só no AssistONE; o ✨ do topo sai; a IA dentro de uma função, como "Ler com a IA" do leitor, continua na função; o como é da conversa ASSISTONE) | ação `ia-chave` 30014 |
| G-TOP-04f | Botão "esquecer" (apaga a chave guardada) | botão | Janela IA | AssistONE → Perguntar (o dono decidiu em 10/Dez/2026: perguntar à IA só no AssistONE; o ✨ do topo sai; a IA dentro de uma função, como "Ler com a IA" do leitor, continua na função; o como é da conversa ASSISTONE) | ação `ia-esquecer`, 25055-25167 |
| G-TOP-04g | Linha "✓ Chave salva: …" e links "onde criar a chave" | texto | Janela IA | AssistONE → Perguntar (o dono decidiu em 10/Dez/2026: perguntar à IA só no AssistONE; o ✨ do topo sai; a IA dentro de uma função, como "Ler com a IA" do leitor, continua na função; o como é da conversa ASSISTONE) | 25055-25167 |
| G-TOP-04h | Campo da pergunta + botão "Perguntar" | campo | Janela IA | AssistONE → Perguntar (o dono decidiu em 10/Dez/2026: perguntar à IA só no AssistONE; o ✨ do topo sai; a IA dentro de uma função, como "Ler com a IA" do leitor, continua na função; o como é da conversa ASSISTONE) | `#iaPergunta`, ação `ia-perguntar` 25055-25167 |
| G-TOP-04i | 🎤 falar a pergunta | botão | Janela IA (interruptor `voz`) | AssistONE → Perguntar (o dono decidiu em 10/Dez/2026: perguntar à IA só no AssistONE; o ✨ do topo sai; a IA dentro de uma função, como "Ler com a IA" do leitor, continua na função; o como é da conversa ASSISTONE) | `#iaMic` 25109 |
| G-TOP-04j | Caixa "Deixar a IA ver os nomes que eu escrevi nos lançamentos" | campo | Janela IA | AssistONE → Perguntar (o dono decidiu em 10/Dez/2026: perguntar à IA só no AssistONE; o ✨ do topo sai; a IA dentro de uma função, como "Ler com a IA" do leitor, continua na função; o como é da conversa ASSISTONE) | `#iaNomes` 25055-25167 |
| G-TOP-04k | "Veja exatamente o que sai daqui junto com a pergunta" (abre e mostra) | campo | Janela IA | AssistONE → Perguntar (o dono decidiu em 10/Dez/2026: perguntar à IA só no AssistONE; o ✨ do topo sai; a IA dentro de uma função, como "Ler com a IA" do leitor, continua na função; o como é da conversa ASSISTONE) | 25055-25167 |
| G-TOP-04l | Conversa da sessão (perguntas e respostas) + aviso final | texto | Janela IA | AssistONE → Perguntar (o dono decidiu em 10/Dez/2026: perguntar à IA só no AssistONE; o ✨ do topo sai; a IA dentro de uma função, como "Ler com a IA" do leitor, continua na função; o como é da conversa ASSISTONE) | 25055-25167 |
| G-TOP-05 | 🔍 Busca — abre a central "Assist ONE" na aba "🔎 Buscar" | ícone do topo | Topo, à direita | Topo (igual em toda tela): 🔍 | `#btnBusca` 49; `ligarAssist` 28488-28495 |
| G-TOP-06 | 📥 Pendências (só o botão) — abre a janela "Pendências" | ícone do topo | Topo, à direita | Topo (igual em toda tela): 📥 (o selo passa a contar só o Urgente) | `#btnInbox` 50-51; `abrirInbox` 28848 |
| G-TOP-06a | Selo com o número de pendentes ("99+" quando passa) | ícone do topo | Sobre o 📥 | Topo (igual em toda tela): 📥 (o selo passa a contar só o Urgente) | `#inboxN` 51; `renderInboxN` 28793-28804 |
| G-TOP-06b | Botão "🔔 Avisos" (leva para Config) e "Fechar" no rodapé da janela Pendências | botão | Topo → 📥 → rodapé | junta com P-TOP-13 → ⚙ → Avisos | 28885-28886 |
| G-TOP-07 | ☁ Estado da nuvem (☁️ Dados salvos · ⏳ guardando · 📴 sem internet · ⚠️ não aceitos); toque abre "Segurança e aparelhos" | ícone do topo | Topo, ao lado do avatar (só com nuvem; posto pela nuvem) | sai do topo → 👤 menu da pessoa → "Dados salvos" e ⚙ → Segurança e aparelhos (no topo só aparece quando há problema) | `nuvem.js:2250-2300` |
| G-TOP-08 | 👤 Avatar (iniciais) + nome no computador — abre o menu do avatar | ícone do topo | Topo, canto direito | Topo (igual em toda tela): 👤 | `#btnPerfil` 54-59; `renderPerfilTopo` 28580 |
| G-TOP-09 | Barra fina de andamento (aparece quando algo está sendo processado) | faixa | Embaixo do topo | fica igual (andamento do trabalho em segundo plano) | `#barraAndamento` 62; `Fundo.renderBarra` 13409-13425 |

### 1.3 Menu do avatar (G-AVA)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| G-AVA-01 | Cabeçalho: iniciais, nome, e-mail, papel · como entrou, "conectado desde" | texto | Topo → avatar | 👤 menu da pessoa | `htmlPerfilMenu` 28592-28602; `identidade` 28561 |
| G-AVA-02 | ⚙️ Configurações | item de menu | Topo → avatar | Topo (igual em toda tela): ⚙ (e continua no 👤) | 28603 |
| G-AVA-03 | ☁ "Dados salvos · hh:mm" (subtítulo "Segurança e aparelhos") | item de menu | Topo → avatar (só com nuvem) | 👤 menu da pessoa → "Dados salvos" → ⚙ → Segurança e aparelhos | 28604-28605; ação 28664; `nuvem.js:2289` |
| G-AVA-04 | 🎨 Tema: 🌙 Escuro · 🦪 Pérola · ☀️ Claro | item de menu | Topo → avatar | junta com C-TOD-01c → ⚙ → Aparência e idioma (o atalho de tema continua no 👤) | 28607-28609; `acaoPerfil` 28645-28694 |
| G-AVA-05 | ⟳ "Atualizar cotações" + hora da última | item de menu | Topo → avatar | InvestifyONE → Mercado → "Atualizar cotações" (sai do 👤) | 28610-28612 |
| G-AVA-06 | 📄 "Planilha espelho" (abre a planilha, ou "colar o link") | item de menu | Topo → avatar | junta com C-TOD-04 → ⚙ → Dados e backup → Planilha espelho | 28613; `modulos/espelho.js` |
| G-AVA-07 | 💡 "Ajuda e tutorial" | item de menu | Topo → avatar | ☰ → Ajuda e mais → Ajuda e tutorial (AssistONE) | 28614 |
| G-AVA-08 | ✨ "Perguntar à IA" | item de menu | Topo → avatar (só para quem tem o serviço `ia`) | junta com G-TOP-04 → AssistONE → Perguntar | 28615 |
| G-AVA-09 | 🏠 "Todos os apps (portal)" ↗ (abre o portal da plataforma em outra aba) | item de menu | Topo → avatar | 👤 menu da pessoa → Todos os apps (portal) | 28616 |
| G-AVA-10 | 🔑 "Entrar" | item de menu | Topo → avatar (visitante) | 👤 menu da pessoa → Entrar / Sair | 28617 |
| G-AVA-11 | ⏏ "Sair" | item de menu | Topo → avatar (com conta) | 👤 menu da pessoa → Entrar / Sair | 28618 |
| G-AVA-12 | 🔒 "Sair e bloquear neste aparelho" (pede confirmação) | item de menu | Topo → avatar (carteira cifrada dentro do arquivo) | junta com G-SEG-02c → ⚙ → Segurança e aparelhos → Bloquear agora | 28619 |

### 1.4 Fita de cotações / notícias / avisos (G-FIT)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| G-FIT-01 | Fita que corre no topo (um trilho só; o conteúdo muda conforme o app) | faixa | Topo de qualquer app | InvestifyONE: topo (a fita de cotações e manchetes continua; liga e desliga em ⚙ → Aparência e idioma → Fita do topo (um cartão só, com os 3 apps dentro)) | `renderFita` 28397-28472; `#fita` 45 |
| G-FIT-02 | InvestifyONE: cotações (IBOV, IFIX, DÓLAR, EURO, BTC, ETH, SELIC, CDI, IPCA 12M, papéis livres da B3 e os ativos da carteira) | faixa | Topo, no InvestifyONE | InvestifyONE: topo (a fita de cotações e manchetes continua; liga e desliga em ⚙ → Aparência e idioma → Fita do topo (um cartão só, com os 3 apps dentro)) | `cotacoesDaFita` 28359-28395 |
| G-FIT-03 | InvestifyONE: manchetes 📰 (cada uma é um link); modos "Cotações + manchetes", "Só cotações", "Só manchetes" | faixa | Topo, no InvestifyONE | InvestifyONE: topo (a fita de cotações e manchetes continua; liga e desliga em ⚙ → Aparência e idioma → Fita do topo (um cartão só, com os 3 apps dentro)) | 28397-28472 |
| G-FIT-04 | BudgetONE: avisos (Contas a vencer; Dinheiro a entrar; Categoria que mudou; Como vai o mês; Custo de viver; Maior gasto do mês; O que vem por aí; Patrimônio) | faixa | Topo, no BudgetONE | BudgetONE: topo (o dono decidiu em 10/Dez/2026: a fita fica; liga e desliga em ⚙ → Aparência e idioma → Fita do topo (um cartão só, com os 3 apps dentro)) | `AVISOS_FITA` 9343-9352; `FitaBudget` 9354-9499; ponto `fita.budget` 28419 |
| G-FIT-05 | BudgetONE: 🏦 agendamentos vencendo (vem de módulo) | faixa | Topo, no BudgetONE | BudgetONE: topo (o dono decidiu em 10/Dez/2026: a fita fica; liga e desliga em ⚙ → Aparência e idioma → Fita do topo (um cartão só, com os 3 apps dentro)) | `modulos/agendamentos.js:89` |
| G-FIT-06 | BudgetONE: ⚠ assinatura cobrou de novo / 📺 assinatura vencendo (vem de módulo) | faixa | Topo, no BudgetONE | BudgetONE: topo (o dono decidiu em 10/Dez/2026: a fita fica; liga e desliga em ⚙ → Aparência e idioma → Fita do topo (um cartão só, com os 3 apps dentro)) | `modulos/assinaturas.js:151` |
| G-FIT-07 | FiscalONE: avisos do imposto de renda (prazos e pendências) | faixa | Topo, no FiscalONE (some se não houver aviso) | FiscalONE: topo (o dono decidiu em 10/Dez/2026: a fita fica; liga e desliga em ⚙ → Aparência e idioma → Fita do topo (um cartão só, com os 3 apps dentro)) | `Tax.avisos` 22535; ponto `fita.tax` 28407 |
| G-FIT-08 | FiscalONE: 🧾 notas fiscais de dedução faltando (vem de módulo) | faixa | Topo, no FiscalONE | FiscalONE: topo (o dono decidiu em 10/Dez/2026: a fita fica; liga e desliga em ⚙ → Aparência e idioma → Fita do topo (um cartão só, com os 3 apps dentro)) | `modulos/nf-ir.js:370` |
| G-FIT-09 | Pausar a fita ao passar o mouse ou segurar o dedo | gesto | Sobre a fita | InvestifyONE: topo (vale para a fita de cotações e manchetes) | dica em 27280 |
| G-FIT-10 | Ligar/desligar e ajustar a fita | campo | Ver C-INV-01 (Investify) e C-BUD-07 (BudgetONE) | ⚙ → Bancos e contas → Cotações | 27269-27291; 27538-27548 |

### 1.5 Barra lateral (G-LAT)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| G-LAT-01 | Barra lateral com as telas do app atual (gaveta no celular) | menu | ☰ no celular; fixa no computador | Topo (igual em toda tela): ☰ (as telas do app em que a pessoa está + grupo "Ajuda e mais") | `#sidenav` 71-85; `montarNav` 10045-10077 |
| G-LAT-02 | Itens do BudgetONE: 📊 Painel · 🧾 Lançamentos · 📌 Custos · 💰 Renda · 📈 Fluxo · 🔮 Projeção · 🏷️ Preços · 🍽️ RachAI · ⚙️ Configurações | item de menu | Barra lateral, no BudgetONE | os 25 itens dos três menus viram 12: BudgetONE 5, InvestifyONE 3, FiscalONE 4 (o resto vira aba dentro deles) | `ABAS.budget` 9916-9933; nomes 320-339 |
| G-LAT-02a | Fora do menu, só para atalho antigo já fixado: ✈️ Viagens · 🚗 Carro · 📚 Material escolar (abrem dentro de Custos) | item de menu | Barra de baixo de quem já tinha fixado | atalhos antigos passam a abrir BudgetONE → Custos → Planejados | 9927-9929 |
| G-LAT-03 | Itens do InvestifyONE: 📊 Painel · 💼 Carteira · 🧾 Movimentações · 🌎 Mercado · 📰 Notícias · 🔮 Prognóstico · 🎓 Coach · 📖 Glossário · ⚙️ Configurações | item de menu | Barra lateral, no InvestifyONE | os 25 itens dos três menus viram 12: BudgetONE 5, InvestifyONE 3, FiscalONE 4 (o resto vira aba dentro deles) | `ABAS.investify` 9934-9944 |
| G-LAT-04 | Itens do FiscalONE: 📊 Painel · 🧮 Imposto do ano · ⚖️ PJ × CLT · 📄 Declarações · 📁 Restituição e processos · 📎 Documentos do IR · 🩺 Deduções · 🏢 Cofre da empresa · 💼 PJ · ⚙️ Configurações | item de menu | Barra lateral, no FiscalONE | os 25 itens dos três menus viram 12: BudgetONE 5, InvestifyONE 3, FiscalONE 4 (o resto vira aba dentro deles) | `ABAS.tax` 9947-9958; nomes 342-349 |
| G-LAT-05 | "📲 Instalar o app" (fica no menu enquanto o app não estiver instalado) | item de menu | Barra lateral, fim da lista | junta com C-TOD-08 → ⚙ → Instalar o app (um lugar só, mais o convite único) | 10054; `modulos/abrir-no-chrome.js:154-160` |
| G-LAT-06 | Calendário pequeno do mês (só no BudgetONE) | calendário | Barra lateral, rodapé | BudgetONE → Custos → A pagar e a receber → Agenda (calendário com legenda de entrada, saída e pendente; sai do menu) | `#navCal` 75; `renderCalendarioMenu` 28508-28544; `Cal.html` 17313-17393 |
| G-LAT-06a | ‹ mês anterior · › próximo mês | botão | Calendário pequeno | BudgetONE → Custos → A pagar e a receber → Agenda (calendário com legenda de entrada, saída e pendente; sai do menu) | 17313-17393; 29531-29540 |
| G-LAT-06b | Título do mês ▾ ("escolher mês e ano") | botão | Calendário pequeno | BudgetONE → Custos → A pagar e a receber → Agenda (calendário com legenda de entrada, saída e pendente; sai do menu) | `data-calpular` 17313-17393 |
| G-LAT-06c | Botão "hoje" | botão | Calendário pequeno | BudgetONE → Custos → A pagar e a receber → Agenda (calendário com legenda de entrada, saída e pendente; sai do menu) | `data-calhoje` 17313-17393 |
| G-LAT-06d | Dia com ponto (tem compromisso) ou marca de feriado; toque abre a janela do dia | botão | Calendário pequeno | BudgetONE → Custos → A pagar e a receber → Agenda (calendário com legenda de entrada, saída e pendente; sai do menu) | `data-caldia` 17313-17393 |
| G-LAT-06e | Seta para recolher/abrir o calendário (recolhido mostra só "📅 mês de ano"; lembra a escolha no aparelho) | botão | Calendário pequeno | BudgetONE → Custos → A pagar e a receber → Agenda (calendário com legenda de entrada, saída e pendente; sai do menu) | `modulos/calendario-menu.js:56-93` |
| G-LAT-07 | Janela do dia: aviso de feriado 🎌, compromissos do dia, "Lançado neste dia", botões "+ Novo" e "Fechar" | janela | Calendário pequeno → toque num dia | BudgetONE → Custos → A pagar e a receber → Agenda (calendário com legenda de entrada, saída e pendente; sai do menu) | `abrirDia` 28191-28217 |
| G-LAT-08 | "Nível das explicações": Iniciante · Médio · Expert (só aparece no Coach, no Glossário e nas telas com ⓘ que muda por nível; com subtítulo do efeito) | campo | Barra lateral, rodapé | junta com C-TOD-01b → ⚙ → Aparência e idioma → Nível das explicações (e visível dentro de cada ⓘ) | `#navNivel` 76-83; 28525-28544; 29382-29384 |
| G-LAT-09 | Versão: não está na barra lateral; fica no rodapé da página (ver G-AJU-12) | texto | Rodapé do conteúdo | junta com C-TOD-15 → ⚙ → rodapé "Sobre o app" | 128-135 |

### 1.6 Barra de baixo do celular (G-BXO)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| G-BXO-01 | Barra de atalhos fixa embaixo (só no celular), com os atalhos do app atual | barra | Rodapé do celular | continua uma barra por app (até 5 favoritos); de fábrica, as telas do próprio app | `nav.tabbar` 170-172; `montarNav` 10055-10066 |
| G-BXO-02 | Atalhos de fábrica — BudgetONE: Painel, Lançamentos, Custos, Fluxo | botão | Rodapé do celular | continua uma barra por app (até 5 favoritos); de fábrica, as telas do próprio app | `mobile:true` em 9916-9933 |
| G-BXO-03 | Atalhos de fábrica — InvestifyONE: Painel, Carteira, Prognóstico, Coach | botão | Rodapé do celular | continua uma barra por app (até 5 favoritos); de fábrica, as telas do próprio app | 9934-9944 |
| G-BXO-04 | Atalhos de fábrica — FiscalONE: Painel, Imposto do ano, PJ × CLT, Declarações, Restituição e processos (PJ também é marcado, mas o limite é 5) | botão | Rodapé do celular | continua uma barra por app (até 5 favoritos); de fábrica, as telas do próprio app | 9947-9958; `MAX_BARRA` 13010 |
| G-BXO-05 | Escolher quais ficam e em que ordem (até 5): arrastar ⠿, setas ↑ ↓, × tirar, + pôr, "voltar ao padrão" | cartão | Config → aba do app → "A barra de baixo no celular" (ver C-INV-04, C-BUD-09, C-FIS-01) | ⚙ → Aparência e idioma → Barra de atalhos (um cartão só, com os 3 apps dentro) | `Barra.html` 13084-13135; `Barra.ligar` 13138-13180 |
| G-BXO-06 | Sem botão "Mais" na barra de verdade (a lista inteira é o ☰ do topo) | regra | Rodapé do celular | regra continua (sem "Mais") | comentário 10060-10062 |

### 1.7 Entrar, conta, PIN, digital, família (G-ENT)


### Conta SolverONE (nuvem)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| G-ENT-01 | Tela de entrada "☁️ MoneyTRIO" | tela | Ao abrir o app sem sessão | Entrar (antes dos apps) | `nuvem.js:2206` (`Tela`); `Portao.entrar` 2629-2667 |
| G-ENT-01a | Botão "Entrar com Google" | botão | Tela de entrada | Entrar (antes dos apps) | `nuvem.js:2629-2667` (`nvGo`) |
| G-ENT-01b | Campos E-mail e Senha + botão "Entrar com e-mail" | campo | Tela de entrada | Entrar (antes dos apps) | `nuvem.js:2629-2667` (`nvEm`, `nvPw`, `nvIn`) |
| G-ENT-01c | Botão "Criar conta" | botão | Tela de entrada | Entrar (antes dos apps) | `nuvem.js:2629-2667` (`nvNova`) |
| G-ENT-01d | Botão "Esqueci a senha" | botão | Tela de entrada | Entrar (antes dos apps) | `nuvem.js:2629-2667` (`nvEsq`) |
| G-ENT-01e | Botão "Usar o MoneyTRIO só neste aparelho (sem conta, sem nuvem)" | botão | Tela de entrada | SAI (decisão do dono em 10/Dez/2026) — o modo "só neste aparelho, sem conta" sai: nada mora só no aparelho | `nuvem.js:2629-2667` (`nvSoAqui`); 3456 |
| G-ENT-01f | Aviso de dados guardados só neste aparelho | aviso | Tela de entrada | Entrar (antes dos apps) | `nuvem.js:2629-2667` |
| G-ENT-01g | Aviso "Abrir no Chrome" (Android dentro de outro app, navegador da Samsung ou outro) | aviso | Tela de entrada | Entrar (antes dos apps) | `modulos/abrir-no-chrome.js:77-87` |
| G-ENT-02 | Confirmação do link recebido por e-mail ("Sim, sou eu" / "Não") | tela | Ao abrir o link do e-mail | Entrar (antes dos apps) | `nuvem.js:2669` |
| G-ENT-03 | "Nova senha da conta" ("Salvar a senha" / "Depois") | tela | Depois de "Esqueci a senha" | Entrar (antes dos apps) | `nuvem.js:2677` |
| G-ENT-04 | "Abrindo os seus dados… %" (andamento) | tela | Logo depois de entrar | Entrar (antes dos apps) | `nuvem.js:2689-2696` |
| G-ENT-05 | "Qual família?" (quem está em mais de uma; mostra o papel: chefe ou responsável) | tela | Depois de entrar | Entrar (antes dos apps) | `nuvem.js:2697` |
| G-ENT-06 | "Primeira vez neste aparelho" (aprovação de aparelho novo) | tela | Primeira entrada num aparelho | Entrar (antes dos apps) e ⚙ → Segurança e aparelhos — MUDA pela decisão P-3 do dono (um jeito só de entrar, com passkey): a aprovação de aparelho novo sai | `nuvem.js:2705-2756` |
| G-ENT-06a | "Aprovar pelo outro aparelho" | botão | Primeira vez neste aparelho | Entrar (antes dos apps) e ⚙ → Segurança e aparelhos — MUDA pela decisão P-3 do dono (um jeito só de entrar, com passkey): a aprovação de aparelho novo sai | `nuvem.js:2705-2756` (`nvApOutro`) |
| G-ENT-06b | "Pedir para alguém da família aprovar" | botão | Primeira vez neste aparelho | Entrar (antes dos apps) e ⚙ → Segurança e aparelhos — MUDA pela decisão P-3 do dono (um jeito só de entrar, com passkey): a aprovação de aparelho novo sai | `nuvem.js:2705-2756` (`nvApFam`) |
| G-ENT-06c | "Usar a digital (passkey)" | botão | Primeira vez neste aparelho | Entrar (antes dos apps) e ⚙ → Segurança e aparelhos — MUDA pela decisão P-3 do dono (um jeito só de entrar, com passkey): a aprovação de aparelho novo sai | `nuvem.js:2705-2756` (`nvApPasskey`); 1051-1081 |
| G-ENT-06d | "Tenho o código de recuperação antigo" | botão | Primeira vez neste aparelho | Entrar (antes dos apps) e ⚙ → Segurança e aparelhos — MUDA pela decisão P-3 do dono (um jeito só de entrar, com passkey): a aprovação de aparelho novo sai | `nuvem.js:2705-2756`; tela do código 2758-2790 |
| G-ENT-06e | "Voltar" e "Sair da conta" | botão | Primeira vez neste aparelho | Entrar (antes dos apps) e ⚙ → Segurança e aparelhos — MUDA pela decisão P-3 do dono (um jeito só de entrar, com passkey): a aprovação de aparelho novo sai | `nuvem.js:2705-2756` (`nvSairC`) |
| G-ENT-07 | Espera da aprovação: "Números para comparar" (6 números), "Não feche esta página…", "Cancelar", "Pedir de novo"; "O pedido venceu"; "Pedido recusado" | tela | Depois de pedir aprovação | Entrar (antes dos apps) e ⚙ → Segurança e aparelhos — MUDA pela decisão P-3 do dono (um jeito só de entrar, com passkey): a aprovação de aparelho novo sai | `nuvem.js:779-822` |
| G-ENT-08 | Aviso no aparelho antigo: "Pedido de acesso de …" ("Ver" / "Agora não") | aviso | Em qualquer tela do aparelho já aprovado | Entrar (antes dos apps) e ⚙ → Segurança e aparelhos — MUDA pela decisão P-3 do dono (um jeito só de entrar, com passkey): a aprovação de aparelho novo sai | `nuvem.js:868-874` |
| G-ENT-09 | Janela "Pedido de acesso": campo PIN, "Os números são iguais: aprovar", "Aprovar com a digital", "Não fui eu: recusar", "Agora não" | janela | Aviso → "Ver"; ou Segurança e aparelhos → "Ver pedidos de acesso" | Entrar (antes dos apps) e ⚙ → Segurança e aparelhos — MUDA pela decisão P-3 do dono (um jeito só de entrar, com passkey): a aprovação de aparelho novo sai | `nuvem.js:879-951` |
| G-ENT-10 | Aviso para a família: "Um aparelho novo entrou na sua conta…" ("Tirar" / "Está certo") | aviso | Aparece sozinho | Entrar (antes dos apps) e ⚙ → Segurança e aparelhos — MUDA pela decisão P-3 do dono (um jeito só de entrar, com passkey): a aprovação de aparelho novo sai | `nuvem.js:983-991` |
| G-ENT-11 | "Crie o PIN da sua conta SolverONE" (PIN de 6+ números, repetir, "Salvar o PIN", "Cancelar") | tela | Aviso "Criar agora"; Segurança e aparelhos; Família no MoneyTRIO | ⚙ → Segurança e aparelhos — MUDA pela decisão P-3 do dono (um jeito só de entrar, com passkey): o PIN por aparelho sai | `nuvem.js:2795-2820`; 2883-2912 |
| G-ENT-11a | Aviso "Crie o PIN da sua conta SolverONE (opcional)…" ("O que é isso?" / "Criar agora" / "Depois") | aviso | Aparece sozinho | ⚙ → Segurança e aparelhos — MUDA pela decisão P-3 do dono (um jeito só de entrar, com passkey): o PIN por aparelho sai | `nuvem.js:1027-1036` |
| G-ENT-11b | Janela "PIN da conta e aparelho novo" (O que é · É obrigatório? · Entrar num celular novo, passo a passo · "Entendi") | janela | "O que é isso?" | ⚙ → Segurança e aparelhos — MUDA pela decisão P-3 do dono (um jeito só de entrar, com passkey): o PIN por aparelho sai | `nuvem.js:2824-2850` |
| G-ENT-12 | "Digite o PIN da sua conta" (+ "Não lembro o PIN da conta: escolher outro") | tela | Aparelho novo, quando a conta já tem PIN | ⚙ → Segurança e aparelhos — MUDA pela decisão P-3 do dono (um jeito só de entrar, com passkey): o PIN por aparelho sai | `nuvem.js:2952-2974` |
| G-ENT-13 | "Trocar o PIN" (PIN atual, novo, repetir) | tela | Segurança e aparelhos → Trocar o PIN | ⚙ → Segurança e aparelhos — MUDA pela decisão P-3 do dono (um jeito só de entrar, com passkey): o PIN por aparelho sai | `nuvem.js:2926-2950` |
| G-ENT-14 | Confirmar com o "PIN deste aparelho" ("Continuar", "Usar a digital", "Bloquear agora", "Cancelar") | tela | Antes de ações sensíveis | ⚙ → Segurança e aparelhos — MUDA pela decisão P-3 do dono (um jeito só de entrar, com passkey): o PIN por aparelho sai | `nuvem.js:2854-2880` |
| G-ENT-15 | Telas de passagem do PIN antigo para o PIN único: "Agora o PIN é um só para a conta", "Falta só um passo", "Use o mesmo PIN aqui", "Sua conta já tem PIN" (com "Bloquear agora e usar o PIN da conta" / "Depois") | tela | Aparecem sozinhas para quem tinha PIN antigo | ⚙ → Segurança e aparelhos — MUDA pela decisão P-3 do dono (um jeito só de entrar, com passkey): o PIN por aparelho sai | `nuvem.js:2914-2924`; 2976-2996; 2998-3022; 3024-3044 |
| G-ENT-16 | "Usar a digital neste aparelho" ("Usar a digital" / "Agora não") | tela | Oferecida depois de criar o PIN | ⚙ → Segurança e aparelhos — MUDA pela decisão P-3 do dono (um jeito só de entrar, com passkey): o PIN por aparelho sai | `nuvem.js:3046-3057` |
| G-ENT-17 | Tela "MoneyTRIO bloqueado": motivo, "Você continua conectado como …", campo PIN, "Abrir", "Desbloquear com a digital", "Esqueci o PIN", "Entrar com outra conta" (10 erros bloqueiam) | tela | Depois do bloqueio (automático ou "Bloquear agora") | ⚙ → Segurança e aparelhos → Bloqueio (a tela de bloqueio continua; desbloqueia pelo jeito único de entrar) | `nuvem.js:3059-3100` |
| G-ENT-18 | Bloqueio automático (15 min parado ou 10 min fora) com aviso "Por segurança, o MoneyTRIO vai bloquear em N" + "Continuar usando" | aviso | Aparece sozinho | ⚙ → Segurança e aparelhos → Bloqueio (a tela de bloqueio continua; desbloqueia pelo jeito único de entrar) | `nuvem.js:3137-3206` |
| G-ENT-19 | "Levar para a nuvem?" ("Baixar a cópia de segurança", "Levar para a nuvem", "Agora não (começar vazio)") | tela | Primeira entrada com dados locais | fica só como passo único de mudança, para quem ainda tem dados guardados só no aparelho; depois some (o dono decidiu em 10/Dez/2026: nada mora só no aparelho) | `nuvem.js:3105-3130` |
| G-ENT-20 | Aviso "Este aparelho foi tirado da sua conta em outro aparelho. Para usar aqui de novo, entre e peça a aprovação." | aviso | Aparece sozinho | Entrar (antes dos apps) (aviso) | `nuvem.js:1043` |

### Família, convites, visão "Só a casa", papéis

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| G-ENT-21 | Papéis da família na nuvem: chefe e responsável (aparecem em "Qual família?" e em "Ver detalhes") | texto | Tela de entrada; Segurança e aparelhos → Seus dados | ⚙ → Eu e a família → Família | `nuvem.js:2697`; 2338-2348 |
| G-ENT-22 | Cartão "👪 Família no MoneyTRIO" (quem é da casa, preparar a visão, liberar "Só a casa" ou "Tudo" por pessoa) | cartão | Config (ver C-TOD-22) | ⚙ → Eu e a família → Família | `modulos/visao-casa.js:202-273` |
| G-ENT-23 | Visão "Só a casa": quem recebe só vê o BudgetONE da casa; cartão "Gastos da família" no Painel | regra | Automático para o membro liberado | ⚙ → Eu e a família → Família | `modulos/visao-casa.js:161`; 9912 |
| G-ENT-24 | Convidar pessoa: "✉️ Convidar para o MoneyTRIO" + "E-mail de quem vai entrar" | botão | Config → Pessoas da família → editar pessoa | ⚙ → Eu e a família → Família | `modulos/pessoas.js:530-559` |
| G-ENT-25 | Texto "Convide pelo OmniLifeONE" (quando ainda não há membros) | texto | Config → Família no MoneyTRIO | ⚙ → Eu e a família → Família | `modulos/visao-casa.js:202-273` |
| G-ENT-26 | Itens no 📥 sobre família: "Visão da família", "Crie o PIN da sua conta", "Prepare a parte da casa" | item de menu | Topo → 📥 | junta com P-GRP-12 → ⚙ → Eu e a família → Família e ⚙ → Segurança e aparelhos | `modulos/visao-casa.js:288-300` |

### Conta local do aparelho (anterior à nuvem; continua no código)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| G-ENT-30 | Tela de bloqueio da carteira cifrada: campo senha + 👁, "Manter aberta neste aparelho", "Abrir carteira", "Entrar sem abrir a carteira" | tela | Só quando o arquivo foi gerado com senha (ver C-TOD-13) | SAI (decisão do dono em 10/Dez/2026) — conta local de antes da nuvem (visitante, membro, premium, anunciante, tela de bloqueio da carteira no arquivo); o dono quer um jeito só de entrar, seguro, com mais de uma confirmação (MFA) | `#lockScreen` 176-194; 30795-30830 |
| G-ENT-31 | Portas na tela de bloqueio: "👋 Visitante" e "🔑 Entrar / Criar conta" | botão | Tela de bloqueio | SAI (decisão do dono em 10/Dez/2026) — conta local de antes da nuvem (visitante, membro, premium, anunciante, tela de bloqueio da carteira no arquivo); o dono quer um jeito só de entrar, seguro, com mais de uma confirmação (MFA) | `htmlPortas` 16804-16824; 30832-30845 |
| G-ENT-32 | Janela "Conta" com abas Entrar · Criar conta · Esqueci | janela | Avatar → Entrar; Config → Conta → Entrar | SAI (decisão do dono em 10/Dez/2026) — conta local de antes da nuvem (visitante, membro, premium, anunciante, tela de bloqueio da carteira no arquivo); o dono quer um jeito só de entrar, seguro, com mais de uma confirmação (MFA) | `#contaModal` 246-254; `abrirConta`/`renderConta` 16833-16930 |
| G-ENT-32a | Entrar: apelido ou e-mail, senha + 👁, "Entrar", "☝ biometria" | campo | Janela Conta | SAI (decisão do dono em 10/Dez/2026) — conta local de antes da nuvem (visitante, membro, premium, anunciante, tela de bloqueio da carteira no arquivo); o dono quer um jeito só de entrar, seguro, com mais de uma confirmação (MFA) | 16833-16930 |
| G-ENT-32b | Criar conta: apelido, e-mail, senha com barra de força, caixa "Esta conta é de anunciante", "Criar" | campo | Janela Conta | SAI (decisão do dono em 10/Dez/2026) — conta local de antes da nuvem (visitante, membro, premium, anunciante, tela de bloqueio da carteira no arquivo); o dono quer um jeito só de entrar, seguro, com mais de uma confirmação (MFA) | 16833-16930 |
| G-ENT-32c | Esqueci: identidade, código de recuperação, senha nova, "Redefinir a senha" | campo | Janela Conta | SAI (decisão do dono em 10/Dez/2026) — conta local de antes da nuvem (visitante, membro, premium, anunciante, tela de bloqueio da carteira no arquivo); o dono quer um jeito só de entrar, seguro, com mais de uma confirmação (MFA) | 16833-16930 |
| G-ENT-32d | Tela do código de recuperação 🔐: "📋 copiar", "⬇ baixar", "pronto" | janela | Depois de criar a conta ou pedir "Novo código" | SAI (decisão do dono em 10/Dez/2026) — conta local de antes da nuvem (visitante, membro, premium, anunciante, tela de bloqueio da carteira no arquivo); o dono quer um jeito só de entrar, seguro, com mais de uma confirmação (MFA) | 16833-16930; `baixarCodigo` 16983 |
| G-ENT-33 | Níveis de acesso locais: visitante, membro, premium, anunciante, administrador (o que cada um pode usar) | regra | Automático | SAI (decisão do dono em 10/Dez/2026) — conta local de antes da nuvem (visitante, membro, premium, anunciante, tela de bloqueio da carteira no arquivo); o dono quer um jeito só de entrar, seguro, com mais de uma confirmação (MFA) | `ACESSOS` 16131-16145; `SERVICOS_PADRAO` 16149-16160 |
| G-ENT-34 | Painel do administrador: "Ver o app como" (eu mesmo, visitante, membro, premium), "Contas neste aparelho" (tornar Premium/Membro), "Serviços" (nível por serviço) | cartão | Config → Conta (só administrador) | SAI (decisão do dono em 10/Dez/2026) — painel do administrador da conta local antiga; os interruptores já ficam no RootifyONE | `painelAdmin` 17197-17240 |
| G-ENT-35 | Painel do anunciante (exibições, cliques, taxa de clique, últimos 30 dias) | janela | Config → Conta → "📊 Painel" (só anunciante) | SAI (decisão do dono em 10/Dez/2026) — painel do anunciante da conta local antiga; se um dia voltar, o lugar é o RootifyONE | `abrirPainelAnunciante` 17125 |
| G-ENT-36 | Cartões "Conta" e "Entrar e compartilhar" | cartão | Config (ver C-TOD-18 e C-TOD-21) | SAI (decisão do dono em 10/Dez/2026) — conta local de antes da nuvem (visitante, membro, premium, anunciante, tela de bloqueio da carteira no arquivo); o dono quer um jeito só de entrar, seguro, com mais de uma confirmação (MFA) | 16996-17034; 27602-27636 |

### 1.8 Janela "Segurança e aparelhos" (G-SEG)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| G-SEG-00 | Janela "Segurança e aparelhos" + botão "Fechar" | janela | Ver acima | ⚙ → Segurança e aparelhos (uma tela só) | `nuvem.js:2248-2569`; título e fechar 2387-2388 |
| G-SEG-01 | Bloco 1 "Seus dados" | bloco | Janela | ⚙ → Segurança e aparelhos (uma tela só) | `nuvem.js:2338-2348`; título 2390 |
| G-SEG-01a | Frase de estado ("Tudo salvo na nuvem, protegido pelo seu PIN · última vez …" e variações) | texto | Bloco 1 | ⚙ → Segurança e aparelhos (uma tela só) | `nuvem.js:2281-2287` |
| G-SEG-01b | "Tentar de novo os não aceitos" | botão | Bloco 1 (só quando há recusados) | ⚙ → Segurança e aparelhos (uma tela só) | `nuvem.js:2338-2348` (`nvDeNovo`) |
| G-SEG-01c | "Ver detalhes" (nº de registros, conta, família, papel) | botão | Bloco 1 | ⚙ → Segurança e aparelhos (uma tela só) | `nuvem.js:2338-2348` (`nvDadosDet`) |
| G-SEG-01d | "Levar para a nuvem os dados guardados só neste aparelho" | botão | Bloco 1 | fica só como passo único de mudança, para quem ainda tem dados guardados só no aparelho; depois some (o dono decidiu em 10/Dez/2026: nada mora só no aparelho) | `nuvem.js:2338-2348` (`nvLevar`) |
| G-SEG-02 | Bloco 2 "PIN e digital" | bloco | Janela | ⚙ → Segurança e aparelhos → Entrar e bloquear — MUDA pela decisão P-3 do dono (um jeito só de entrar, com passkey) | `nuvem.js:2350-2359`; título 2391 |
| G-SEG-02a | "Criar o PIN da conta" (opcional) ou "Trocar o PIN" | botão | Bloco 2 | ⚙ → Segurança e aparelhos → Entrar e bloquear — MUDA pela decisão P-3 do dono (um jeito só de entrar, com passkey) | `nuvem.js:2350-2359` |
| G-SEG-02b | "O que é isso?" | botão | Bloco 2 | ⚙ → Segurança e aparelhos → Entrar e bloquear — MUDA pela decisão P-3 do dono (um jeito só de entrar, com passkey) | `nuvem.js:2350-2359` (`nvPinQue`) |
| G-SEG-02c | "Bloquear agora" | botão | Bloco 2 | ⚙ → Segurança e aparelhos → Entrar e bloquear — MUDA pela decisão P-3 do dono (um jeito só de entrar, com passkey) | `nuvem.js:2350-2359` (`nvTrancar`) |
| G-SEG-02d | "Desbloquear com a digital neste aparelho" (ligar/desligar) | botão | Bloco 2 | ⚙ → Segurança e aparelhos → Entrar e bloquear — MUDA pela decisão P-3 do dono (um jeito só de entrar, com passkey) | `nuvem.js:2350-2359` (`nvDigOn`/`nvDigOff`) |
| G-SEG-03 | Bloco 3 "Seus aparelhos" | bloco | Janela | ⚙ → Segurança e aparelhos (uma tela só) | `nuvem.js:2361-2367`; 2450-2493; título 2392 |
| G-SEG-03a | Aviso "N aparelho pedindo para entrar · Ver e aprovar" | botão | Bloco 3 | ⚙ → Segurança e aparelhos (uma tela só) | `nuvem.js:2446` |
| G-SEG-03b | Lista "No MoneyTRIO" (este aparelho, em uso agora, visto por último, não aparece desde) | lista | Bloco 3 | ⚙ → Segurança e aparelhos (uma tela só) | `nuvem.js:2481` |
| G-SEG-03c | Lista "Em outros apps SolverONE" | lista | Bloco 3 | ⚙ → Segurança e aparelhos (uma tela só) | `nuvem.js:2482` |
| G-SEG-03d | "Tirar da lista" e "remover…" (com confirmação) em cada aparelho | botão | Bloco 3 | ⚙ → Segurança e aparelhos (uma tela só) | `nuvem.js:2475-2477` |
| G-SEG-03e | "Ver pedidos de acesso" | botão | Bloco 3 | ⚙ → Segurança e aparelhos (uma tela só) | `nuvem.js:2365` |
| G-SEG-03f | "Entrar com a digital num aparelho novo, sem precisar de outro aparelho" (passkey) | botão | Bloco 3 | ⚙ → Segurança e aparelhos (uma tela só) | `nuvem.js:2367` |
| G-SEG-04 | Bloco 4 "Robô do banco" (só para quem vê tudo) | bloco | Janela | junta com C-BUD-02 → ⚙ → Bancos e contas → Bancos conectados (Open Finance) — primeiro item do grupo; hoje se chama "Dados do banco" e "robô" | `nuvem.js:2369-2378`; 2495-2568; título 2393 |
| G-SEG-04a | Estado "Recebendo do robô" / "Nenhum robô autorizado ainda" + última entrega | texto | Bloco 4 | junta com C-BUD-02 → ⚙ → Bancos e contas → Bancos conectados (Open Finance) — primeiro item do grupo; hoje se chama "Dados do banco" e "robô" | `nuvem.js:2369-2378` |
| G-SEG-04b | "Buscar agora" | botão | Bloco 4 | junta com C-BUD-02 → ⚙ → Bancos e contas → Bancos conectados (Open Finance) — primeiro item do grupo; hoje se chama "Dados do banco" e "robô" | `nuvem.js:2378` |
| G-SEG-04c | Lista "Robô da família — autorizado em …" + "Remover acesso" (confirma "Sim, remover" / "Cancelar") | botão | Bloco 4 | junta com C-BUD-02 → ⚙ → Bancos e contas → Bancos conectados (Open Finance) — primeiro item do grupo; hoje se chama "Dados do banco" e "robô" | `nuvem.js:2495-2568` |
| G-SEG-04d | "Avançado": campo "E-mail da conta do robô (para autorizar)" + "Autorizar o robô nesta família" (confirma "Sim, autorizar") | campo | Bloco 4 → Avançado | junta com C-BUD-02 → ⚙ → Bancos e contas → Bancos conectados (Open Finance) — primeiro item do grupo; hoje se chama "Dados do banco" e "robô" | `nuvem.js:2506`; 2495-2568 |
| G-SEG-05 | Bloco 5 "Sair" | bloco | Janela | ⚙ → Segurança e aparelhos (uma tela só) | `nuvem.js:2380-2385`; título 2394 |
| G-SEG-05a | "Sair da conta" | botão | Bloco 5 | ⚙ → Segurança e aparelhos (uma tela só) | `nuvem.js:2380-2385` (`nvSair`) |
| G-SEG-05b | "Avançado": "Sair e apagar a cópia deste aparelho" | botão | Bloco 5 → Avançado | ⚙ → Segurança e aparelhos → Sair → Avançado | `nuvem.js:2336`; 2380-2385 |
| G-SEG-05c | "Avançado": "Usar só neste aparelho (sem nuvem)" | botão | Bloco 5 → Avançado | SAI (decisão do dono em 10/Dez/2026) — o modo "só neste aparelho, sem nuvem" sai: nada mora só no aparelho | `nuvem.js:2336`; 2380-2385 |

### 1.9 Ajuda, voz, anúncios, novidades, termos, instalar, sem internet, segundo plano, avisos (G-AJU)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| G-AJU-01 | ⓘ ao lado de um termo — abre a explicação no nível escolhido | botão | Em várias telas, ao lado do termo | fica igual em toda tela: ⓘ em todo termo técnico (o "ler mais" vazio sai) | `info()` 25227; `abrirInfo` 28032-28041 |
| G-AJU-01a | Janela do ⓘ com "Ver no glossário" e "Entendi 👍" | janela | Toque no ⓘ | fica igual em toda tela: ⓘ em todo termo técnico (o "ler mais" vazio sai) | `#infoModal` 197-209; 29417-29427 |
| G-AJU-02 | "ler mais" / "ler menos" nos parágrafos longos de explicação | botão | Em qualquer tela com texto longo | fica igual em toda tela: ⓘ em todo termo técnico (o "ler mais" vazio sai) | `UX.dobrarExplicacoes` 18584-18604 |
| G-AJU-03 | Glossário em janela: é a janela do ⓘ (G-AJU-01a); o glossário completo é uma TELA do InvestifyONE | janela | ⓘ → "Ver no glossário" leva à tela Glossário com o termo buscado | Ajuda e mais → Aprender → Glossário | 29422-29427; `viewGlossario` 27175 |
| G-AJU-04 | Central "Assist ONE" com abas 💡 Esta tela · 🧭 Tutorial · ✨ Começar · 🔎 Buscar | janela | 🔍 do topo; avatar → "Ajuda e tutorial" | central antiga "Assist ONE" de 4 abas → AssistONE (só o lugar; quem decide é a conversa ASSISTONE); a busca fica na 🔍 do topo | `#assistModal` 234-243; `Assist` 19084-19132; textos por tela `AJUDA_TELAS` 19131+ |
| G-AJU-05 | Personagem do AssistONE (só o lugar): canto de todas as telas, inclusive a inicial | botão | Canto da tela (interruptor `assistone`) | AssistONE (só o lugar; quem decide é a conversa ASSISTONE): canto de toda tela; o roteiro do passeio é da conversa ASSISTONE | `#assistOne` 258; montado por `assistone/assistone-visual.js` (30917) |
| G-AJU-05a | AssistONE nas Configurações: liga/desliga + "Abrir o AssistONE" + "Recomeçar o passo a passo e as dicas" | campo | Config → Preferências (ver C-TOD-01g) | ⚙ → Aparência e idioma → Ajuda na tela (ligar, abrir, recomeçar o passo a passo) | 27242-27261; ações 30087-30096 |
| G-AJU-05b | "💬 Perguntar ao assistente" (só o lugar: dentro do balão do AssistONE) | botão | Dentro do AssistONE | AssistONE (só o lugar; quem decide é a conversa ASSISTONE): canto de toda tela; o roteiro do passeio é da conversa ASSISTONE | `modulos/assist-hermes.js` |
| G-AJU-06 | Passeio (tour) com foco no elemento: balão com "Pular", "Anterior", "Próximo" / "Começar a usar" | janela | Central Assist → 🧭 Tutorial; primeira vez no app; AssistONE | AssistONE (só o lugar; quem decide é a conversa ASSISTONE): canto de toda tela; o roteiro do passeio é da conversa ASSISTONE | `modulos/tour.js:1-20, 135-140`; `Assist.abrir('tutorial')` 19084-19132 |
| G-AJU-06a | Passeio "Início" (6 paradas: BudgetONE, InvestifyONE, FiscalONE, ir e voltar, conta, AssistONE) | passeio | Na tela inicial | AssistONE (só o lugar; quem decide é a conversa ASSISTONE): canto de toda tela; o roteiro do passeio é da conversa ASSISTONE | `modulos/tour.js:40-58` |
| G-AJU-06b | Passeio "Módulo" (menu, trocar de app, conta, AssistONE; no BudgetONE também Painel, Lançamentos e Custos) | passeio | Dentro de um app | AssistONE (só o lugar; quem decide é a conversa ASSISTONE): canto de toda tela; o roteiro do passeio é da conversa ASSISTONE | `modulos/tour.js:60-82` |
| G-AJU-07 | 🔊 ouvir o texto de um cartão (ler em voz alta; toque de novo para parar) | botão | Cartões marcados para leitura (ex.: resultado da calculadora de salário) | fica igual em toda tela (ouvir o texto e falar o valor) | `Voz` 4853-5176; `UX.botoesDeVoz` 18822-18838 |
| G-AJU-08 | 🎤 "falar o valor" ao lado dos campos de valor | botão | Campos de valor em todo o app (interruptor `voz`) | fica igual em toda tela (ouvir o texto e falar o valor) | `UX.reguasDeValor` 18740-18749 |
| G-AJU-08a | 🎤 falar a pergunta na janela da IA | botão | Janela IA (ver G-TOP-04i) | fica igual em toda tela (ouvir o texto e falar o valor) | 25109 |
| G-AJU-09 | Faixa de anúncio com selo "ANÚNCIO", troca sozinha a cada 12 s, × fecha até sair | faixa | Embaixo do topo (só visitante e membro; interruptor `anuncios`) | regra da plataforma, fica igual (liga e desliga no RootifyONE) | `#anuncioCaixa` 65; `Anuncio` 16286-16413 |
| G-AJU-09a | Anúncio em janela com contagem 3-2-1 | janela | Aparece em momentos definidos | regra da plataforma, fica igual (liga e desliga no RootifyONE) | `Anuncio.popup` 16372-16412 |
| G-AJU-09b | Tarja "modo de teste: vendo como …" com × | aviso | Topo (administrador usando "Ver o app como") | SAI (decisão do dono em 10/Dez/2026) — tarja do "ver o app como", que é da conta local antiga | 16286-16413 (`ver-como-sair`) |
| G-AJU-10 | Feedback 💬 em toda tela e "pergunta do dia": NÃO encontrados no código | (não existe) | — | NÃO EXISTE HOJE → a diretriz pede 💬 em toda tela e pergunta do dia; o lugar é ☰ → Ajuda e mais → Dar opinião (precisa da regra zero) | busca em `index.html` e `modulos/` sem resultado |
| G-AJU-11 | Janela "O que mudou" (versão atual + todas as versões) | janela | Tela inicial → botão da versão; rodapé → "o que mudou"; Config → "Versão e o que mudou" | junta com C-TOD-15 → ⚙ → rodapé "Sobre o app" → Versão e novidades | `verMudancas` 28162-28168; `htmlMudancas` 28150-28160; `textos/mudancas.js` |
| G-AJU-12 | Rodapé "MoneyTRIO · versão · data · o que mudou" | texto | Rodapé de todas as telas do app | junta com C-TOD-15 → ⚙ → rodapé "Sobre o app" → Versão e novidades | 128-135; `renderVersao` 28142-28147 |
| G-AJU-13 | "Avisos legais e privacidade" (abre e mostra: uso pessoal, confidencialidade, não é recomendação, risco, onde ficam os dados, contas de outras pessoas, fotos lidas, dados para abrir PDFs, Tabela FIPE) | texto | Rodapé de todas as telas | junta com C-TOD-16 → ⚙ → rodapé "Sobre o app" → Termos e privacidade (um texto só) | 137-164 |
| G-AJU-14 | Cartão "Uso, sigilo e responsabilidade" | cartão | Config (ver C-TOD-16) | junta com C-TOD-16 → ⚙ → rodapé "Sobre o app" → Termos e privacidade (um texto só) | 27459-27515 |
| G-AJU-15 | Instalar o app: botão no menu ☰, cartão na Config, janela com passo a passo, convite automático 1 vez (Android, 8 s depois de entrar), aviso "Abrir no Chrome" na entrada | janela | ☰ → "📲 Instalar o app"; Config → Instalar o app | junta com C-TOD-08 → ⚙ → Instalar o app | `modulos/abrir-no-chrome.js:77-87, 113-160`; `PWA` 16738-16793 |
| G-AJU-16 | Uso sem internet: o app abre pelo que ficou guardado; ☁ mostra "📴 sem internet · N esperando" e guarda sozinho quando a rede volta | regra | Automático | regra do app, fica igual | `sw.js:1-25`; `nuvem.js:2269-2287`; texto 538 |
| G-AJU-17 | Partilha do Android: o MoneyTRIO aparece no "Compartilhar" para imagem, PDF, CSV, texto, XML e OFX | regra | Fora do app (menu Compartilhar do Android, com o app instalado) | junta com E-CAR-07 → "+ Novo" → Foto, print ou arquivo (o Compartilhar do Android cai no mesmo funil) | `manifest.json:12-16`; `modulos/partilha.js:1-22`; `modulos/print-colar.js:1-22` |
| G-AJU-17a | Janela "O que é isto?" com palpite "Parece: …" e as opções (Posições de investimento; Nota, recibo ou conta; Extrato do banco; Extrato do FGTS; Informe de rendimentos; Declaração do IR; Contrato ou escritura de imóvel; Print do app do banco; Apólice de seguro; Outro documento) | janela | Depois de compartilhar um arquivo com o app | junta com E-CAR-07 → "+ Novo" → Foto, print ou arquivo (o Compartilhar do Android cai no mesmo funil) | `modulos/partilha.js:32-43, 93-97` |
| G-AJU-17b | Janela "Ainda não sei ler isto" ("Voltar e escolher o tipo" / "Entendi") | janela | Quando não há leitor para o arquivo | junta com E-CAR-07 → "+ Novo" → Foto, print ou arquivo (o Compartilhar do Android cai no mesmo funil) | `modulos/partilha.js:47-51` |
| G-AJU-18 | Pílula de trabalho em segundo plano (andamento; toque abre o resultado onde a pessoa estiver) | botão | Canto da tela, durante leitura, importação etc. | regra do app, fica igual | `#fundoPill` 262; `Fundo` 13376-13470 |
| G-AJU-18a | Tela não apaga durante o trabalho (Wake Lock) | regra | Automático | regra do app, fica igual | `Fundo.segurar` 13435-13440 |
| G-AJU-18b | Aviso do navegador antes de fechar ou recarregar com trabalho em andamento | aviso | Automático | regra do app, fica igual | 13459 |
| G-AJU-19 | Avisos rápidos (toasts): até 3 de cada vez, com ação "Desfazer", fecham por toque, arrasto ou ✕; no celular ficam no topo | aviso | Qualquer tela | regra do app, fica igual | `toast` 28254-28288; `modulos/toast-fechavel.js:1-14`; `#toasts` 260 |
| G-AJU-20 | Aviso que se repete sai no máximo 1 vez por dia e vira item no 📥 | regra | Automático | regra do app, fica igual | `modulos/toast-fechavel.js:8-10` |
| G-AJU-21 | Folha de edição (todo "editar" abre por cima, com "Cancelar" e "Salvar" fixos e pergunta "Sair sem salvar?") | janela | Hoje só em Pessoas | vira o padrão de todo "editar": gaveta de lado, com Cancelar e Salvar fixos | `modulos/folha-editar.js:1-16` |
| G-AJU-22 | Fechar janelas: botão, toque fora, Esc; Enter aciona o botão principal | regra | Qualquer janela | regra do app, fica igual | 29390-29414 |
| G-AJU-23 | Fundo animado atrás do app e das telas de entrar e de PIN (para com "Reduzir animações") | visual | Todas as telas | fica igual (o dono decidiu em 10/Dez/2026: o fundo animado fica) | `modulos/fundo-animado.js:1-22` |
| G-AJU-24 | 👁 mostrar/esconder o que foi digitado (só em campos de senha e de chave; não há "olho" geral de privacidade) | botão | Campos de senha e chave | regra do app, fica igual | `campoSenha` 27654; `campoChave` 27663 |

### 2.1 Aba Compartilhadas (C-TOD)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| C-TOD-01 | **Preferências** | cartão | Config → Compartilhadas | ⚙ → Aparência e idioma | 27242-27261 |
| C-TOD-01a | Moeda base (BRL, USD, EUR) com ⓘ | campo | Preferências | ⚙ → Aparência e idioma → Moeda e formatos | 27242-27261 (`cMoeda`) |
| C-TOD-01b | Nível das explicações (Iniciante, Médio, Expert) com ⓘ | campo | Preferências | ⚙ → Aparência e idioma → Nível das explicações | 27242-27261 (`cNivel`) |
| C-TOD-01c | Tema (Escuro, Pérola, Claro) | campo | Preferências | ⚙ → Aparência e idioma → Tema, letra e animações | 27242-27261 (`cTema`) |
| C-TOD-01d | Tema animado (Ligado, Desligado) | campo | Preferências | ⚙ → Aparência e idioma → Tema, letra e animações (o dono decidiu em 10/Dez/2026: o tema animado fica) | 27242-27261 (`cFundo`) |
| C-TOD-01e | Tamanho da letra (Normal, Grande, Maior) | campo | Preferências | ⚙ → Aparência e idioma → Tema, letra e animações | 27242-27261 (`cLetra`) |
| C-TOD-01f | Reduzir animações (Não, Sim) | campo | Preferências | ⚙ → Aparência e idioma → Tema, letra e animações | 27242-27261 (`cAnim`) |
| C-TOD-01g | AssistONE (Ligado, Desligado; ou "Desligado pela administração da SolverONE") | campo | Preferências | ⚙ → Aparência e idioma → Ajuda na tela (AssistONE) | 27242-27261 (`cAssist`) |
| C-TOD-01h | Botão "Abrir o AssistONE" | botão | Preferências | ⚙ → Aparência e idioma → Ajuda na tela (AssistONE) | ação `aone-abrir` 30087-30096 |
| C-TOD-01i | Botão "Recomeçar o passo a passo e as dicas" | botão | Preferências | ⚙ → Aparência e idioma → Ajuda na tela (AssistONE) | ação `aone-recomecar` 30087-30096 |
| C-TOD-01j | "Atualizar cotações a cada" (5, 10, 30 min; só quando eu clicar) | campo | Preferências | ⚙ → Bancos e contas → Cotações | 27242-27261 (`cAuto`) |
| C-TOD-02 | **🔐 Segurança e aparelhos** (só com nuvem) | cartão | Config → Compartilhadas | ⚙ → Segurança e aparelhos (uma tela só) | 27262-27265 |
| C-TOD-02a | Botão "Abrir" (abre a janela G-SEG) | botão | Segurança e aparelhos | ⚙ → Segurança e aparelhos (uma tela só) | ação `nuvem-painel` 27263-27264 |
| C-TOD-03 | **👥 Pessoas da família** | cartão | Config → Compartilhadas | ⚙ → Eu e a família → Pessoas | `modulos/pessoas.js:756-762` |
| C-TOD-03a | Resumo "N cadastrada(s) · N nome(s) para conferir" + botão "Abrir ›" | botão | Pessoas da família | ⚙ → Eu e a família → Pessoas | `modulos/pessoas.js:756-762` |
| C-TOD-03b | Tela "👥 Pessoas": botão "Trazer da família" | tela | Pessoas da família → Abrir | ⚙ → Eu e a família → Pessoas | `modulos/pessoas.js:651-705` |
| C-TOD-03c | Três grupos — Família · Pessoas próximas · Empresas —, cada um com "+ Adicionar" e tabela (nome, usos; editar, arquivar, voltar, apagar) | lista | Tela Pessoas | ⚙ → Eu e a família → Pessoas | `modulos/pessoas.js:651-705` |
| C-TOD-03d | Avisos de conferência: "… são a mesma pessoa?" (Juntar / Não são); "É a mesma pessoa?" (Sim / Não); "Parece alguém que não mora com você" (Mora comigo / Mover para Pessoas próximas) | aviso | Tela Pessoas | ⚙ → Eu e a família → Pessoas | `modulos/pessoas.js:651-705` |
| C-TOD-03e | "N nomes soltos nos lançamentos" (abre e mostra; "+ cadastrar") | lista | Tela Pessoas | ⚙ → Eu e a família → Pessoas | `modulos/pessoas.js:651-705` |
| C-TOD-03f | Ficha da pessoa: Tipo | campo | Tela Pessoas → editar ou adicionar | ⚙ → Eu e a família → Pessoas | `modulos/pessoas.js:530-559` |
| C-TOD-03g | Ficha: Papel na casa (responsável, dependente; o chefe fica travado) | campo | Ficha da pessoa | ⚙ → Eu e a família → Pessoas | `modulos/pessoas.js:530-559` |
| C-TOD-03h | Ficha: "Quem é para você" | campo | Ficha da pessoa | ⚙ → Eu e a família → Pessoas | `modulos/pessoas.js:530-559` |
| C-TOD-03i | Ficha: caixa da regra do Pix (a frase muda conforme "Quem é para você") | campo | Ficha da pessoa | ⚙ → Eu e a família → Pessoas | `modulos/pessoas.js:530-559` |
| C-TOD-03j | Ficha: Nome; "Como aparece no extrato/Pix" (apelidos em etiquetas) | campo | Ficha da pessoa | ⚙ → Eu e a família → Pessoas | `modulos/pessoas.js:530-559` |
| C-TOD-03k | Ficha: "✉️ Convidar para o MoneyTRIO" + "E-mail de quem vai entrar" | botão | Ficha da pessoa | ⚙ → Eu e a família → Pessoas | `modulos/pessoas.js:530-559` |
| C-TOD-03l | Ficha: "Mais detalhes" — Nome completo; CNPJ | campo | Ficha da pessoa | ⚙ → Eu e a família → Pessoas | `modulos/pessoas.js:530-559` |
| C-TOD-04 | **📄 Planilha espelho** (não aparece na visão "Só a casa") | cartão | Config → Compartilhadas | ⚙ → Dados e backup → Planilha espelho | `modulos/espelho.js:90-98` |
| C-TOD-04a | Campo do link da planilha + botão "Salvar" | campo | Planilha espelho | ⚙ → Dados e backup → Planilha espelho | `modulos/espelho.js:90-98, 108-113` |
| C-TOD-05 | **📈 Alerta de salto de preço** | cartão | Config → Compartilhadas | ⚙ → Avisos → Salto de preço | `modulos/salto-preco.js:97-101` |
| C-TOD-05a | "Avisar acima de (%)" | campo | Alerta de salto de preço | ⚙ → Avisos → Salto de preço | `modulos/salto-preco.js:97-101, 130-134` |
| C-TOD-06 | **📋 Contas de outras pessoas que chegam no meu e-mail** (interruptor `terceiros`; não aparece na visão "Só a casa") | cartão | Config → Compartilhadas | ⚙ → Bancos e contas → De onde os dados chegam → Contas de outras pessoas | `modulos/terceiros.js:130-139` |
| C-TOD-06a | Lista (nome · ignorar ou processar para · marcadores) com "Editar", "Processar"/"Ignorar", "Apagar" | lista | Contas de outras pessoas | ⚙ → Bancos e contas → De onde os dados chegam → Contas de outras pessoas | `modulos/terceiros.js:130-139` |
| C-TOD-06b | Janela "📋 Conta de outra pessoa": "De quem é", marcadores, "Outro (opcional)", escolha "❌ Ignorar" ou "👤 Processar para a pessoa", "Para quem (se processar)", "Apagar" / "Salvar" | janela | Contas de outras pessoas → Editar | ⚙ → Bancos e contas → De onde os dados chegam → Contas de outras pessoas | `modulos/terceiros.js:108-129` |
| C-TOD-07 | **🔑 Dados para abrir arquivos com senha** (interruptor `senhas-arquivos`) | cartão | Config → Compartilhadas | ⚙ → Bancos e contas → De onde os dados chegam → Dados para abrir arquivos com senha | `modulos/pistas-pdf.js:99-125` |
| C-TOD-07a | Botão "Abrir"; lista "Cadastrados (N)" com os números escondidos; bloco "Mudou de lugar:" (itens antigos) | botão | Dados para abrir arquivos | ⚙ → Bancos e contas → De onde os dados chegam → Dados para abrir arquivos com senha | `modulos/pistas-pdf.js:99-125` |
| C-TOD-07b | Na visão "Só a casa": só a contagem "N cadastrados pelo responsável" | texto | Dados para abrir arquivos | ⚙ → Bancos e contas → De onde os dados chegam → Dados para abrir arquivos com senha | `modulos/pistas-pdf.js:106-111` |
| C-TOD-07c | Janela de cadastro: lista com "Apagar" (e "Desfazer"), "+ Adicionar" | janela | Dados para abrir arquivos → Abrir | ⚙ → Bancos e contas → De onde os dados chegam → Dados para abrir arquivos com senha | `senhas-arquivos.js:124-148, 187` |
| C-TOD-07d | Ficha: "Nome para você reconhecer (opcional)", "Tipo" (CPF, CNPJ, CEP, data de nascimento), "Número", "Cancelar" / "Salvar"; aviso "Só o responsável da família cadastra." | campo | Janela de cadastro → Adicionar | ⚙ → Bancos e contas → De onde os dados chegam → Dados para abrir arquivos com senha | `senhas-arquivos.js:137, 155-162` |
| C-TOD-08 | **📲 Instalar o app** (cartão do módulo; some depois de instalado) | cartão | Config → Compartilhadas | ⚙ → Instalar o app (um lugar só) | `modulos/abrir-no-chrome.js:154-160` |
| C-TOD-08a | Botão "📲 Instalar o app" → janela "Instalar o MoneyTRIO no celular/computador" (botão "Instalar" ou passos numerados, figura do menu do Chrome, nota do Compartilhar do Android, "Agora não" / "Fechar") | botão | Instalar o app | ⚙ → Instalar o app (um lugar só) | `modulos/abrir-no-chrome.js:113-146` |
| C-TOD-09 | **📁 Google Drive · plataforma** (só aparece para o dono, com um endereço especial) | cartão | Config → Compartilhadas | SAI (decisão do dono em 10/Dez/2026) — sai do MoneyTRIO; é ajuste da plataforma e, se outro app ainda usar o Google Drive, o lugar é o RootifyONE | `modulos/carro-drive.js:127` |
| C-TOD-09a | Texto + 4 passos; campos "ID do cliente OAuth", "Chave do seletor (API)", "Número do projeto"; estado "Em uso: …"; botão "Salvar" | campo | Google Drive · plataforma | SAI (decisão do dono em 10/Dez/2026) — sai do MoneyTRIO; é ajuste da plataforma e, se outro app ainda usar o Google Drive, o lugar é o RootifyONE | `modulos/google-drive.js:126-137`; `modulos/carro-drive.js:135` |
| C-TOD-10 | **📧 Mandar e-mails para o MoneyTRIO** (só com nuvem e quando o servidor permite) | cartão | Config → Compartilhadas | ⚙ → Bancos e contas → De onde os dados chegam → E-mails | `modulos/email-entrada.js:135-159` |
| C-TOD-10a | Lista "E-mails que podem mandar para o MoneyTRIO" + "↻ Atualizar"; estado de cada um (✅ confirmado, cancelado, ⌛ código vencido, ⏳ esperando o código) | lista | Mandar e-mails | ⚙ → Bancos e contas → De onde os dados chegam → E-mails | `modulos/email-entrada.js:135-159` |
| C-TOD-10b | Por e-mail: bloco do código + "✉️ Abrir e-mail pronto", "Novo código", "Cancelar" | botão | Mandar e-mails | ⚙ → Bancos e contas → De onde os dados chegam → E-mails | `modulos/email-entrada.js:135-159` |
| C-TOD-10c | Campos "E-mail" e "De quem é" + botão "+ Adicionar e-mail" | campo | Mandar e-mails | ⚙ → Bancos e contas → De onde os dados chegam → E-mails | `modulos/email-entrada.js:135-159` |
| C-TOD-10d | "Encaminhar automaticamente": guias Gmail, Outlook/Hotmail, iCloud, Yahoo | texto | Mandar e-mails | ⚙ → Bancos e contas → De onde os dados chegam → E-mails | `modulos/email-entrada.js:108-128` |
| C-TOD-10e | "Filtros do Gmail: o que encaminhar" — 6 caixas (Contas e cobranças; Notas fiscais e recibos; Compras confirmadas; Imposto de renda e extratos; Lojas e apps de compra; Luz, gás, água e telefone) | campo | Mandar e-mails | ⚙ → Bancos e contas → De onde os dados chegam → E-mails | `modulos/email-entrada.js:33-39` |
| C-TOD-10f | Botão "⬇️ Baixar filtros do Gmail (.xml)" | botão | Mandar e-mails | ⚙ → Bancos e contas → De onde os dados chegam → E-mails | `modulos/email-entrada.js:135-159` |
| C-TOD-11 | **Chaves gratuitas (opcional)** | cartão | Config → Compartilhadas | ⚙ → Bancos e contas → Cotações → Chaves (em linguagem de leigo) | 27294-27338 |
| C-TOD-11a | Passo a passo da brapi + "Token da brapi" (com 👁) | campo | Chaves gratuitas | ⚙ → Bancos e contas → Cotações → Chaves (em linguagem de leigo) | 27294-27338 (`kBrapi`) |
| C-TOD-11b | Passo a passo da Twelve Data + "Chave da Twelve Data" (com 👁) | campo | Chaves gratuitas | ⚙ → Bancos e contas → Cotações → Chaves (em linguagem de leigo) | 27294-27338 (`kTwelve`) |
| C-TOD-11c | "Outras opções para os EUA": "Chave da Finnhub" e "Chave da Alpha Vantage" | campo | Chaves gratuitas → abrir | ⚙ → Bancos e contas → Cotações → Chaves (em linguagem de leigo) | 27294-27338 (`kFinnhub`, `kAlpha`) |
| C-TOD-11d | "Rebuscar preços dos EUA a cada" (30 min, 1 h, 2 h, 4 h) + texto da cota | campo | Chaves gratuitas | ⚙ → Bancos e contas → Cotações → Chaves (em linguagem de leigo) | 27294-27338 (`cTtlUs`) |
| C-TOD-11e | Botão "Salvar chaves" (salva também a chave do rss2json, C-INV-01g) | botão | Chaves gratuitas | ⚙ → Bancos e contas → Cotações → Chaves (em linguagem de leigo) | ação `salvar-chaves` 27294-27338 |
| C-TOD-11f | "Onde as chaves ficam" + caixa "Guardar as chaves embaralhadas, protegidas pela senha do site" (só com carteira cifrada) | campo | Chaves gratuitas | ⚙ → Bancos e contas → Cotações → Chaves (em linguagem de leigo) | 27294-27338 (`cCofre`) |
| C-TOD-12 | **Onde seus dados ficam salvos** | cartão | Config → Compartilhadas | ⚙ → Dados e backup | 27359-27391 |
| C-TOD-12a | Tabela de estado: No navegador (principal); Cookie (espelho de segurança); Arquivo de backup; Google Drive (nuvem) | texto | Onde seus dados ficam salvos | ⚙ → Dados e backup | 27359-27391; `linhaStatus` 27647 |
| C-TOD-12b | Caixa "Manter espelho em cookie" | campo | Onde seus dados ficam salvos | SAI (decisão do dono em 10/Dez/2026) — "espelho em cookie" é de antes da nuvem; com os dados no banco (decisão P-3) perde o sentido | 27359-27391 (`cCookie`) |
| C-TOD-12c | Botão "⬇ Baixar backup" | botão | Onde seus dados ficam salvos | ⚙ → Dados e backup | ação `exportar` |
| C-TOD-12d | Botão "⬆ Restaurar de arquivo" | botão | Onde seus dados ficam salvos | ⚙ → Dados e backup | ação `importar` (`arqImport`) |
| C-TOD-12e | Botão "⬆ Importar compromissos" | botão | Onde seus dados ficam salvos | junta com B-CUS-05 → Botão único "+ Novo" → Importar contas de uma planilha | ação `rec-importar` |
| C-TOD-12f | Botão "Apagar tudo" | botão | Onde seus dados ficam salvos | ⚙ → Dados e backup → Avançado → Apagar tudo | ação `limpar` |
| C-TOD-12g | "Carteira que veio dentro deste arquivo" + botão "Carregar a carteira do arquivo" (só quando o arquivo traz uma) | botão | Onde seus dados ficam salvos | SAI (decisão do dono em 10/Dez/2026) — "levar a carteira para dentro do site" sai; a nuvem já leva os dados para os outros aparelhos | ação `carregar-publicada` 27359-27391 |
| C-TOD-13 | **Levar a carteira para dentro do site (com senha)** | cartão | Config → Compartilhadas | SAI (decisão do dono em 10/Dez/2026) — "levar a carteira para dentro do site" sai; a nuvem já leva os dados para os outros aparelhos | 27394-27414 |
| C-TOD-13a | "Senha" e "Repita a senha" (com 👁) | campo | Levar a carteira | SAI (decisão do dono em 10/Dez/2026) — "levar a carteira para dentro do site" sai; a nuvem já leva os dados para os outros aparelhos | 27394-27414 (`pSenha1`, `pSenha2`) |
| C-TOD-13b | Botão "🔒 Gerar index.html com a minha senha" | botão | Levar a carteira | SAI (decisão do dono em 10/Dez/2026) — "levar a carteira para dentro do site" sai; a nuvem já leva os dados para os outros aparelhos | ação `gerar-site` |
| C-TOD-13c | Botão "Bloquear agora neste aparelho" (só com carteira cifrada) | botão | Levar a carteira | SAI (decisão do dono em 10/Dez/2026) — "levar a carteira para dentro do site" sai; a nuvem já leva os dados para os outros aparelhos | ação `bloquear` |
| C-TOD-13d | "O que fazer com o arquivo gerado" (abre e mostra o passo a passo de publicar no repositório do app) | texto | Levar a carteira | SAI (decisão do dono em 10/Dez/2026) — "levar a carteira para dentro do site" sai; a nuvem já leva os dados para os outros aparelhos | 27394-27414 |
| C-TOD-14 | **Sincronizar com o Google Drive** (interruptor `google-drive`) | cartão | Config → Compartilhadas | SAI (decisão do dono em 10/Dez/2026) — o MoneyTRIO deixa de mexer no Google Drive da pessoa; os arquivos enviados ficam guardados no próprio app | 27417-27436 |
| C-TOD-14a | "Passo a passo para ligar (uma vez só)" | texto | Sincronizar com o Google Drive | SAI (decisão do dono em 10/Dez/2026) — o MoneyTRIO deixa de mexer no Google Drive da pessoa; os arquivos enviados ficam guardados no próprio app | 27417-27436 |
| C-TOD-14b | Campo "ID do cliente OAuth" | campo | Sincronizar com o Google Drive | SAI (decisão do dono em 10/Dez/2026) — o MoneyTRIO deixa de mexer no Google Drive da pessoa; os arquivos enviados ficam guardados no próprio app | 27417-27436 (`cDriveId`) |
| C-TOD-14c | Botão "Conectar Google Drive" / "Reconectar" | botão | Sincronizar com o Google Drive | SAI (decisão do dono em 10/Dez/2026) — o MoneyTRIO deixa de mexer no Google Drive da pessoa; os arquivos enviados ficam guardados no próprio app | ação `drive-conectar` |
| C-TOD-14d | Botão "Enviar agora" | botão | Sincronizar com o Google Drive | SAI (decisão do dono em 10/Dez/2026) — o MoneyTRIO deixa de mexer no Google Drive da pessoa; os arquivos enviados ficam guardados no próprio app | ação `drive-salvar` |
| C-TOD-14e | Botão "Restaurar da nuvem" | botão | Sincronizar com o Google Drive | SAI (decisão do dono em 10/Dez/2026) — o MoneyTRIO deixa de mexer no Google Drive da pessoa; os arquivos enviados ficam guardados no próprio app | ação `drive-restaurar` |
| C-TOD-14f | Botão "Desconectar" | botão | Sincronizar com o Google Drive | SAI (decisão do dono em 10/Dez/2026) — o MoneyTRIO deixa de mexer no Google Drive da pessoa; os arquivos enviados ficam guardados no próprio app | ação `drive-sair` |
| C-TOD-15 | **Versão e o que mudou** | cartão | Config → Compartilhadas | ⚙ → rodapé "Sobre o app" → Versão e novidades | 27450-27454 |
| C-TOD-15a | Versão · data; as 3 últimas versões; link "ver todas as N versões" | botão | Versão e o que mudou | ⚙ → rodapé "Sobre o app" → Versão e novidades | 27450-27454; `htmlMudancas(3)` 28150-28160 |
| C-TOD-16 | **Uso, sigilo e responsabilidade** (texto: Para que serve; Não é recomendação; Confidencialidade; Onde ficam os dados; Marcas de terceiros; risco) | cartão | Config → Compartilhadas | ⚙ → rodapé "Sobre o app" → Termos e privacidade (um texto só) | 27459-27515 |
| C-TOD-17 | **Idioma e formatos** | cartão | Config → Compartilhadas | ⚙ → Aparência e idioma → Idioma (o mesmo seletor do topo: 🇧🇷 PT · 🇺🇸 EN · 🇪🇸 ES) | 27561-27595 |
| C-TOD-17a | Botões de idioma (bandeira + nome; hoje Português e English; Español escondido até ficar 100 %) | campo | Idioma e formatos | ⚙ → Aparência e idioma → Idioma (o mesmo seletor do topo: 🇧🇷 PT · 🇺🇸 EN · 🇪🇸 ES) | 27561-27595; `IDIOMAS` 278-284 |
| C-TOD-17b | Texto sobre o formato das datas | texto | Idioma e formatos | ⚙ → Aparência e idioma → Idioma (o mesmo seletor do topo: 🇧🇷 PT · 🇺🇸 EN · 🇪🇸 ES) | 27561-27595 |
| C-TOD-17c | Caixa "Varredura da tradução" (nº de textos, pendências, lista; andamento do espanhol só em teste) | texto | Idioma e formatos | SAI (decisão do dono em 10/Dez/2026) — "Varredura da tradução" sai do app; se a conferência da tradução ainda for útil, o lugar é o RootifyONE | 27561-27595 |
| C-TOD-18 | **Conta** (`cartaoConta()`; conta local do aparelho) | cartão | Config → Compartilhadas | SAI (decisão do dono em 10/Dez/2026) — cartão da conta local antiga; a conta que vale é a SolverONE, em ⚙ → Eu e a família → Minha conta | 16996-17034; chamada 27598 |
| C-TOD-18a | Com conta: avatar, apelido, e-mail, tipo | texto | Conta | SAI (decisão do dono em 10/Dez/2026) — cartão da conta local antiga; a conta que vale é a SolverONE, em ⚙ → Eu e a família → Minha conta | 16996-17034 |
| C-TOD-18b | Botão "Trocar senha" | botão | Conta | SAI (decisão do dono em 10/Dez/2026) — cartão da conta local antiga; a conta que vale é a SolverONE, em ⚙ → Eu e a família → Minha conta | ação `conta-trocar-senha` |
| C-TOD-18c | Botão "Novo código" (de recuperação) | botão | Conta | SAI (decisão do dono em 10/Dez/2026) — cartão da conta local antiga; a conta que vale é a SolverONE, em ⚙ → Eu e a família → Minha conta | ação `conta-novo-codigo` |
| C-TOD-18d | Botão "📊 Painel" (só anunciante) | botão | Conta | SAI (decisão do dono em 10/Dez/2026) — cartão da conta local antiga; a conta que vale é a SolverONE, em ⚙ → Eu e a família → Minha conta | ação `painel-anunciante`; 17125 |
| C-TOD-18e | Botão "Sair" | botão | Conta | SAI (decisão do dono em 10/Dez/2026) — cartão da conta local antiga; a conta que vale é a SolverONE, em ⚙ → Eu e a família → Minha conta | ação `conta-sair` |
| C-TOD-18f | Sem conta: texto + botão "Entrar" (abre a janela Conta) | botão | Conta | SAI (decisão do dono em 10/Dez/2026) — cartão da conta local antiga; a conta que vale é a SolverONE, em ⚙ → Eu e a família → Minha conta | ação `abrir-conta` |
| C-TOD-18g | Caixa "Desbloquear com a digital deste aparelho" | campo | Conta | SAI (decisão do dono em 10/Dez/2026) — cartão da conta local antiga; a conta que vale é a SolverONE, em ⚙ → Eu e a família → Minha conta | 16996-17034 (`cfgBio`) |
| C-TOD-18h | Administrador: painel "Ver o app como", "Contas neste aparelho", "Serviços" (ver G-ENT-34) | bloco | Conta | SAI (decisão do dono em 10/Dez/2026) — painel do administrador da conta local antiga; os interruptores já ficam no RootifyONE | `painelAdmin` 17197-17240 |
| C-TOD-19 | **🔔 Avisos** (`cartaoAvisos()`; notificações do aparelho) | cartão | Config → Compartilhadas | ⚙ → Avisos | 17039-17094; chamada 27599 |
| C-TOD-19a | Estado da permissão (permitido; bloqueado pelo navegador; ainda não pedi) + botão "Permitir avisos neste navegador" | botão | Avisos | ⚙ → Avisos | 17039-17094 (`av-permitir`) |
| C-TOD-19b | Caixa "Ativar avisos" | campo | Avisos | ⚙ → Avisos | 17039-17094 (`avAtivo`) |
| C-TOD-19c | Tipo: 📅 Conta a vencer | campo | Avisos | ⚙ → Avisos | `TIPOS_AVISO` 16432-16448 |
| C-TOD-19d | Tipo: 💰 Entrada de dinheiro | campo | Avisos | ⚙ → Avisos | 16432-16448 |
| C-TOD-19e | Tipo: 📈 Categoria acima do normal | campo | Avisos | ⚙ → Avisos | 16432-16448 |
| C-TOD-19f | Tipo: 📊 Variação da carteira | campo | Avisos | ⚙ → Avisos | 16432-16448 |
| C-TOD-19g | Tipo: 🧾 Prazos do imposto de renda | campo | Avisos | ⚙ → Avisos | 16432-16448 |
| C-TOD-19h | "Horário silencioso" (caixa + "das" … "às" …) | campo | Avisos | ⚙ → Avisos | 17039-17094 (`avSilencio`, `avIni`, `avFim`) |
| C-TOD-19i | "Avisar da conta com quantos dias de antecedência" (0 a 30) | campo | Avisos | ⚙ → Avisos | 17039-17094 (`avDias`) |
| C-TOD-19j | "Avisar quando a categoria passar da média em" (%; 5 a 500) | campo | Avisos | ⚙ → Avisos | 17039-17094 (`avLim`) |
| C-TOD-19k | Botão "Enviar um aviso de teste" + "N agendados" + nota de que o aviso sai com o app aberto | botão | Avisos | ⚙ → Avisos | 17039-17094 (`av-testar`) |
| C-TOD-20 | **📲 Instalar** (`cartaoInstalar()`; segundo cartão de instalar) | cartão | Config → Compartilhadas | junta com C-TOD-08 → ⚙ → Instalar o app | 17099-17120; chamada 27600 |
| C-TOD-20a | Estado ("Já está instalado"; instrução para iPhone; "ainda não"; "precisa https"; "abre sem internet") + botão de instalar | botão | Instalar | junta com C-TOD-08 → ⚙ → Instalar o app | 17099-17120 (`pwa-instalar`) |
| C-TOD-21 | **Entrar e compartilhar** | cartão | Config → Compartilhadas | SAI (decisão do dono em 10/Dez/2026) — cartão da conta local antiga, com texto sobre "servidor" | 27602-27636 |
| C-TOD-21a | Linha "Como você entrou" (com 📢 ou "sem anúncio") | texto | Entrar e compartilhar | SAI (decisão do dono em 10/Dez/2026) — cartão da conta local antiga, com texto sobre "servidor" | 27602-27636 |
| C-TOD-21b | "Biometria neste aparelho" + botão "cadastrar" | botão | Entrar e compartilhar | junta com G-SEG-02d → ⚙ → Segurança e aparelhos | ação `bio-cadastrar` |
| C-TOD-21c | "Compartilhar" + botão "testar" | botão | Entrar e compartilhar | SAI (decisão do dono em 10/Dez/2026) — cartão da conta local antiga, com texto sobre "servidor" | ação `compartilhar` |
| C-TOD-21d | Nota sobre o que precisa de servidor | texto | Entrar e compartilhar | SAI (decisão do dono em 10/Dez/2026) — cartão da conta local antiga, com texto sobre "servidor" | 27602-27636 |
| C-TOD-22 | **👪 Família no MoneyTRIO** (sem aba: aparece nas 4 abas; não vira sanfona; só no aparelho do chefe, com nuvem) | cartão | Config → qualquer aba | ⚙ → Eu e a família → Família (quem vê o quê) | `modulos/visao-casa.js:202-273`; ponto 301 |
| C-TOD-22a | "Quem é da casa": lista de pessoas (chefe travado; "editar") | lista | Família no MoneyTRIO | ⚙ → Eu e a família → Família (quem vê o quê) | `modulos/visao-casa.js:202-273` |
| C-TOD-22b | Aviso "Esta pessoa é da família?" ("Sim, mora comigo" / "Não, é de fora") | aviso | Família no MoneyTRIO | ⚙ → Eu e a família → Família (quem vê o quê) | `modulos/visao-casa.js:202-273` |
| C-TOD-22c | Aviso de juntar fichas iguais (Juntar / Não) | aviso | Família no MoneyTRIO | ⚙ → Eu e a família → Família (quem vê o quê) | `modulos/visao-casa.js:202-273` |
| C-TOD-22d | Botão "👥 Pessoas da família (renomear, e-mail, incluir alguém)" | botão | Família no MoneyTRIO | ⚙ → Eu e a família → Família (quem vê o quê) | `modulos/visao-casa.js:202-273` (`ps-lista`) |
| C-TOD-22e | Botão "Preparar a visão da família" (roda em segundo plano) | botão | Família no MoneyTRIO | ⚙ → Eu e a família → Família (quem vê o quê) | `modulos/visao-casa.js:202-273, 337-345` |
| C-TOD-22f | "🔢 Crie o PIN da conta primeiro" + botão "Criar o PIN da conta" | botão | Família no MoneyTRIO | junta com G-SEG-02a → ⚙ → Segurança e aparelhos | `modulos/visao-casa.js:202-273` (`vc-criar-pin`) |
| C-TOD-22g | Por membro: escolha "Só a casa" ou "Tudo" + botão "Liberar" / "Liberar de novo" | campo | Família no MoneyTRIO (depois de preparar) | ⚙ → Eu e a família → Família (quem vê o quê) | `modulos/visao-casa.js:202-273` (`vc-visao`, `vc-liberar`) |
| C-TOD-22h | Notas: pessoas próximas ficam de fora; o que é de empresa (PJ) continua só seu; "Convide pelo OmniLifeONE" | texto | Família no MoneyTRIO | ⚙ → Eu e a família → Família (quem vê o quê) | `modulos/visao-casa.js:202-273` |

### 2.2 Aba InvestifyONE (C-INV)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| C-INV-01 | **Fita de cotações e notícias (topo)** | cartão | Config → InvestifyONE | ⚙ → Aparência e idioma → Fita do topo (um cartão só, com os 3 apps dentro) | 27269-27291 |
| C-INV-01a | Mostrar a fita | campo | Fita de cotações e notícias | ⚙ → Aparência e idioma → Fita do topo (um cartão só, com os 3 apps dentro) | 27269-27291 (`cFitaLigada`) |
| C-INV-01b | O que passa nela (Cotações + manchetes; Só cotações; Só manchetes) | campo | Fita de cotações e notícias | ⚙ → Aparência e idioma → Fita do topo (um cartão só, com os 3 apps dentro) | 27269-27291 (`cFitaModo`) |
| C-INV-01c | Sentido | campo | Fita de cotações e notícias | ⚙ → Aparência e idioma → Fita do topo (um cartão só, com os 3 apps dentro) | 27269-27291 (`cFitaDir`) |
| C-INV-01d | Velocidade (Devagar, Média, Rápida) | campo | Fita de cotações e notícias | ⚙ → Aparência e idioma → Fita do topo (um cartão só, com os 3 apps dentro) | 27269-27291 (`cFitaVel`) |
| C-INV-01e | Buscar notícias sozinho (5, 10, 15, 30 min; Só quando eu clicar) | campo | Fita de cotações e notícias | ⚙ → Aparência e idioma → Fita do topo (um cartão só, com os 3 apps dentro) (a chave técnica vai para "Avançado") | 27269-27291 (`cNotAuto`) |
| C-INV-01f | "De onde vêm as manchetes" (uma etiqueta por fonte, liga/desliga; 🇧🇷 ou 🇺🇸) | campo | Fita de cotações e notícias | ⚙ → Aparência e idioma → Fita do topo (um cartão só, com os 3 apps dentro) (a chave técnica vai para "Avançado") | 27269-27291 (`data-fonte-toggle`) |
| C-INV-01g | "Chave do rss2json (opcional)" (com 👁) | campo | Fita de cotações e notícias | ⚙ → Aparência e idioma → Fita do topo (um cartão só, com os 3 apps dentro) (a chave técnica vai para "Avançado") | 27269-27291 (`kRss`) |
| C-INV-02 | **Cota das fontes gratuitas hoje** | cartão | Config → InvestifyONE | ⚙ → Bancos e contas → Cotações → Avançado (sai da frente; "cota" é jargão) | 27341-27356 |
| C-INV-02a | Tabela por fonte: usadas hoje, por dia, por minuto, barra | texto | Cota das fontes | ⚙ → Bancos e contas → Cotações → Avançado (sai da frente; "cota" é jargão) | 27341-27356 |
| C-INV-02b | Caixa "Não reler o mesmo feed de notícias antes de 1 hora" | campo | Cota das fontes | ⚙ → Bancos e contas → Cotações → Avançado (sai da frente; "cota" é jargão) | 27341-27356 (`cPlanoRss`) |
| C-INV-03 | **De onde vêm os dados** (lista: câmbio; cripto; ações, FIIs e ETFs do Brasil; EUA; Selic, CDI, IPCA e poupança) | cartão | Config → InvestifyONE | ⚙ → Bancos e contas → Cotações → De onde vêm os dados | 27439-27447 |
| C-INV-04 | **A barra de baixo no celular — InvestifyONE** | cartão | Config → InvestifyONE | ⚙ → Aparência e idioma → Barra de atalhos (um cartão só, com os 3 apps dentro) | `Barra.html` 13084-13135; chamada 27638-27640 |
| C-INV-04a | Prévia "Vai ficar assim:" | texto | A barra de baixo | ⚙ → Aparência e idioma → Barra de atalhos (um cartão só, com os 3 apps dentro) | 13116-13120 |
| C-INV-04b | Coluna "Na barra de baixo (N de 5)": arrastar ⠿, ↑ ↓, × tirar | campo | A barra de baixo | ⚙ → Aparência e idioma → Barra de atalhos (um cartão só, com os 3 apps dentro) | 13089-13107; 13122-13125 |
| C-INV-04c | Coluna "Só no menu ☰": + pôr na barra | campo | A barra de baixo | ⚙ → Aparência e idioma → Barra de atalhos (um cartão só, com os 3 apps dentro) | 13104-13107; 13126-13130 |
| C-INV-04d | Link "voltar ao padrão" | botão | A barra de baixo | ⚙ → Aparência e idioma → Barra de atalhos (um cartão só, com os 3 apps dentro) | ação `ba-restaurar` 13132 |
| C-INV-05 | **Salários** (o mesmo cartão das outras abas) | cartão | Config → InvestifyONE | junta com B-REN-23 → BudgetONE → Renda → Trabalho → cadastro de salário (o único do app) | `blocoSalarios` 20476-20512; chamada 27642-27643 |
| C-INV-05a | Botão "+ Cadastrar"; números (Cai na conta por mês, Bruto por mês, IR na fonte por mês); linhas clicáveis para editar | botão | Salários | junta com B-REN-23 → BudgetONE → Renda → Trabalho → cadastro de salário (o único do app) | 20476-20512 |

### 2.3 Aba BudgetONE (C-BUD)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| C-BUD-01 | **🏷️ Renomear categoria** | cartão | Config → BudgetONE | junta com B-CUS-69 → BudgetONE → Custos → Orçamento → Acompanhar um custo → ajustes da categoria (renomear) | `modulos/categorias.js:89-103` |
| C-BUD-01a | Grupo; Categoria; campo "nome novo"; botão "Renomear"; linha "Nomes antigos que viram o novo" | campo | Renomear categoria | junta com B-CUS-69 → BudgetONE → Custos → Orçamento → Acompanhar um custo → ajustes da categoria (renomear) | `modulos/categorias.js:89-103` |
| C-BUD-02 | **🔄 Dados do banco** (interruptor `sincronizar-banco`; só para quem pode) | cartão | Config → BudgetONE | ⚙ → Bancos e contas → Bancos conectados (Open Finance) — primeiro item do grupo; hoje se chama "Dados do banco" e "robô" (um botão só "Buscar agora") | `modulos/sincronizar.js:67-75` |
| C-BUD-02a | Botão "🔄 Sincronizar com o banco agora"; "Sem internet…"; "Última entrega do banco: …" | botão | Dados do banco | ⚙ → Bancos e contas → Bancos conectados (Open Finance) — primeiro item do grupo; hoje se chama "Dados do banco" e "robô" (um botão só "Buscar agora") | `modulos/sincronizar.js:52, 67-75` |
| C-BUD-03 | **🧹 Limpar e recarregar os dados financeiros** (interruptor `limpar-recarregar`; só para quem pode) | cartão | Config → BudgetONE | ⚙ → Dados e backup → Avançado → Limpar e recarregar | `modulos/limpar-recarregar.js:190-197` |
| C-BUD-03a | Botão "Abrir" | botão | Limpar e recarregar | ⚙ → Dados e backup → Avançado → Limpar e recarregar | `modulos/limpar-recarregar.js:190-197` |
| C-BUD-03b | Janela: colunas "✅ O que FICA" e "🧹 O que SAI (volta pelo robô)" | janela | Limpar e recarregar → Abrir | ⚙ → Dados e backup → Avançado → Limpar e recarregar | `modulos/limpar-recarregar.js:118-142` |
| C-BUD-03c | "❔ N lançamentos sem origem conhecida" + caixa "Apagar também estes N lançamentos" | campo | Janela | ⚙ → Dados e backup → Avançado → Limpar e recarregar | `modulos/limpar-recarregar.js:152-160` (caixa 159) |
| C-BUD-03d | "1. Baixe o backup": botão "⬇ Baixar o backup" + caixa "Baixei o backup e sei onde ele está" | botão | Janela | ⚙ → Dados e backup → Avançado → Limpar e recarregar | `modulos/limpar-recarregar.js:118-142` |
| C-BUD-03e | "2. Confirme": campo "Digite LIMPAR" + botão "🧹 Limpar e recarregar" (roda em segundo plano) | botão | Janela | ⚙ → Dados e backup → Avançado → Limpar e recarregar | `modulos/limpar-recarregar.js:118-142, 212-222` |
| C-BUD-03f | Tela final: "Sincronizar com o banco agora" e "Fechar" | botão | Janela | ⚙ → Dados e backup → Avançado → Limpar e recarregar | `modulos/limpar-recarregar.js:161-174` |
| C-BUD-04 | **Bancos e cartões** | cartão | Config → BudgetONE | ⚙ → Bancos e contas → Bancos e cartões | `blocoBancosCartoes` 19383-19449; chamada 27519 |
| C-BUD-04a | "Seus bancos": tabela (selo, apelido/nome, contas, código/CNPJ, "remover") | lista | Bancos e cartões | ⚙ → Bancos e contas → Bancos e cartões | 19383-19449 |
| C-BUD-04b | Botão "+ Cadastrar banco" | botão | Bancos e cartões | ⚙ → Bancos e contas → Bancos e cartões | ação `banco-novo` |
| C-BUD-04c | "Seus cartões": tabela (selo, rótulo, crédito/débito · banco, fecha dia/vence dia, próxima fatura, "editar") | lista | Bancos e cartões | ⚙ → Bancos e contas → Bancos e cartões | 19383-19449 |
| C-BUD-04d | Botão "+ Cadastrar cartão" | botão | Bancos e cartões | ⚙ → Bancos e contas → Bancos e cartões | ação `cartao-novo` |
| C-BUD-04e | "💳 Encontrei N cartões nas suas compras": nome sugerido, quem usa, botão "Cadastrar este cartão" | campo | Bancos e cartões | ⚙ → Bancos e contas → Bancos e cartões | `modulos/cartoes.js:273-315`; ponto 19442 |
| C-BUD-04f | "N sem uso (nenhuma compra há 90 dias)" (abre e mostra) | lista | Bancos e cartões | ⚙ → Bancos e contas → Bancos e cartões | `modulos/cartoes.js:273-315` |
| C-BUD-04g | Pergunta "Este final X é de qual cartão?" (lista + "OK" + "Não sei") | campo | Bancos e cartões | ⚙ → Bancos e contas → Bancos e cartões | `modulos/cartoes.js:273-315` |
| C-BUD-04h | Aviso "Final X entrou no cartão Y como virtual (novo)" ("Está certo" / "Mudar o tipo") | aviso | Bancos e cartões | ⚙ → Bancos e contas → Bancos e cartões | `modulos/cartoes.js:273-315` |
| C-BUD-05 | **Feriados** | cartão | Config → BudgetONE | ⚙ → Bancos e contas → Feriados | `blocoFeriadosCfg` 11050-11073; chamada 27521 |
| C-BUD-05a | Estado | campo | Feriados | ⚙ → Bancos e contas → Feriados | 11050-11073 (`cFerUF`) |
| C-BUD-05b | Cidade (+ texto "Entram também: …") | campo | Feriados | ⚙ → Bancos e contas → Feriados | 11050-11073 (`cFerCidade`) |
| C-BUD-05c | "Feriados que você acrescentou" (lista com "tirar") | lista | Feriados | ⚙ → Bancos e contas → Feriados | 11050-11073 (`fer-tirar`) |
| C-BUD-05d | Dia + Nome + botão "+ Acrescentar feriado" | campo | Feriados | ⚙ → Bancos e contas → Feriados | 11050-11073 (`cFerData`, `cFerNome`, `fer-add`) |
| C-BUD-06 | **Salário** | cartão | Config → BudgetONE | junta com B-REN-23 → BudgetONE → Renda → Trabalho | 27522-27536 |
| C-BUD-06a | Texto "Guardado: R$ … de salário líquido" | texto | Salário | junta com B-REN-23 → BudgetONE → Renda → Trabalho | 27522-27536 |
| C-BUD-06b | Botão "Bruto → líquido" (calculadora) | botão | Salário | FiscalONE → Simulações → Bruto → líquido | ação `salario` |
| C-BUD-06c | Botão "Comparar PJ × CLT" | botão | Salário | junta com F-PJC-01 → FiscalONE → Simulações → PJ × CLT | ação `pj-clt` |
| C-BUD-07 | **A fita do BudgetONE** | cartão | Config → BudgetONE | ⚙ → Aparência e idioma → Fita do topo (um cartão só, com os 3 apps dentro) — o dono decidiu em 10/Dez/2026: a fita do BudgetONE fica | 27538-27548 |
| C-BUD-07a | Mostrar a fita | campo | A fita do BudgetONE | ⚙ → Aparência e idioma → Fita do topo (um cartão só, com os 3 apps dentro) — o dono decidiu em 10/Dez/2026: a fita do BudgetONE fica | 27538-27548 (`cFitaB`); 28951-28954 |
| C-BUD-07b | Caixa: Contas a vencer | campo | A fita do BudgetONE | ⚙ → Aparência e idioma → Fita do topo (um cartão só, com os 3 apps dentro) — o dono decidiu em 10/Dez/2026: a fita do BudgetONE fica | `AVISOS_FITA` 9343-9352 |
| C-BUD-07c | Caixa: Dinheiro a entrar | campo | A fita do BudgetONE | ⚙ → Aparência e idioma → Fita do topo (um cartão só, com os 3 apps dentro) — o dono decidiu em 10/Dez/2026: a fita do BudgetONE fica | 9343-9352 |
| C-BUD-07d | Caixa: Categoria que mudou | campo | A fita do BudgetONE | ⚙ → Aparência e idioma → Fita do topo (um cartão só, com os 3 apps dentro) — o dono decidiu em 10/Dez/2026: a fita do BudgetONE fica | 9343-9352 |
| C-BUD-07e | Caixa: Como vai o mês | campo | A fita do BudgetONE | ⚙ → Aparência e idioma → Fita do topo (um cartão só, com os 3 apps dentro) — o dono decidiu em 10/Dez/2026: a fita do BudgetONE fica | 9343-9352 |
| C-BUD-07f | Caixa: Custo de viver | campo | A fita do BudgetONE | ⚙ → Aparência e idioma → Fita do topo (um cartão só, com os 3 apps dentro) — o dono decidiu em 10/Dez/2026: a fita do BudgetONE fica | 9343-9352 |
| C-BUD-07g | Caixa: Maior gasto do mês | campo | A fita do BudgetONE | ⚙ → Aparência e idioma → Fita do topo (um cartão só, com os 3 apps dentro) — o dono decidiu em 10/Dez/2026: a fita do BudgetONE fica | 9343-9352 |
| C-BUD-07h | Caixa: O que vem por aí | campo | A fita do BudgetONE | ⚙ → Aparência e idioma → Fita do topo (um cartão só, com os 3 apps dentro) — o dono decidiu em 10/Dez/2026: a fita do BudgetONE fica | 9343-9352 |
| C-BUD-07i | Caixa: Patrimônio | campo | A fita do BudgetONE | ⚙ → Aparência e idioma → Fita do topo (um cartão só, com os 3 apps dentro) — o dono decidiu em 10/Dez/2026: a fita do BudgetONE fica | 9343-9352 |
| C-BUD-08 | **Como o BudgetONE conta** | cartão | Config → BudgetONE | ⚙ → Bancos e contas → Como o app conta (período de referência); o mesmo texto aparece no "como calculei" dos números | 27550-27558 |
| C-BUD-08a | Período de referência (últimos 12 meses; últimos 24 meses; ano corrente) | campo | Como o BudgetONE conta | ⚙ → Bancos e contas → Como o app conta (período de referência); o mesmo texto aparece no "como calculei" dos números | 27550-27558 (`cBRef`) |
| C-BUD-09 | **A barra de baixo no celular — BudgetONE** (mesmos itens de C-INV-04a a 04d) | cartão | Config → BudgetONE | junta com C-INV-04 → ⚙ → Aparência e idioma → Barra de atalhos (um cartão só, com os 3 apps dentro) | 13084-13135; chamada 27638-27640 |
| C-BUD-10 | **Salários** (mesmo cartão de C-INV-05) | cartão | Config → BudgetONE | junta com B-REN-23 → BudgetONE → Renda → Trabalho | 20476-20512; chamada 27642-27643 |

### 2.4 Aba FiscalONE (C-FIS)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| C-FIS-01 | **A barra de baixo no celular — FiscalONE** (mesmos itens de C-INV-04a a 04d) | cartão | Config → FiscalONE | junta com C-INV-04 → ⚙ → Aparência e idioma → Barra de atalhos (um cartão só, com os 3 apps dentro) | 13084-13135; chamada 27638-27640 |
| C-FIS-02 | **Salários** (mesmo cartão de C-INV-05) | cartão | Config → FiscalONE | junta com B-REN-23 → BudgetONE → Renda → Trabalho | 20476-20512; chamada 27642-27643 |

### 2.5 Contagem dos cartões

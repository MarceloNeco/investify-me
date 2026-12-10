# Inventário linha a linha — Parte C — 📥 Pendências e entradas de dados (valem nos 3 apps)

Anexo de [arquitetura-nova.md](arquitetura-nova.md) (Fase 1). MoneyTRIO 3.155, lido do código da `main` em 10/Dez/2026.
Versão 5 (10/Dez/2026): os 3 apps continuam e as decisões do dono do mesmo dia já estão aplicadas.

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

**Total desta parte: 357 funções.**


### PARTE 1 — Janela 📥 Pendências


### 1.1 Topo, rodapé e contador

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| P-TOP-01 | Botão 📥 (dica "Mensagens e avisos") | botão | barra do topo, em qualquer tela | Topo (igual em toda tela): 📥 (o selo passa a contar só o Urgente) | index.html:50-52; clique em index.html:28935-28936 |
| P-TOP-02 | Contador do 📥 (número; "99+" acima de 99; some quando é 0; leitor de tela: "Pendências — N pendente(s)") | selo | em cima do botão 📥 | Topo (igual em toda tela): 📥 (o selo passa a contar só o Urgente) | index.html:28780 (soma), 28784-28791 (cache), 28793-28804 (desenho) |
| P-TOP-03 | Janela "Pendências" | janela | 📥 | 📥 (janela com 5 grupos) | index.html:28848-28892 (título em 28887) |
| P-TOP-04 | "📋 Colar print" (só aparece na visão da casa) | botão | 📥 › topo | junta com B-LAN-07 → "+ Novo" → Foto, print ou arquivo | modulos/print-colar.js:385-388, 413; ponto `inbox.topo` em index.html:28862 |
| P-TOP-05 | "🖼️ Escolher arquivo" (só na visão da casa) | botão | 📥 › topo | junta com B-LAN-07 → "+ Novo" → Foto, print ou arquivo | modulos/print-colar.js:385-388, 413 |
| P-TOP-06 | Campo "Buscar no 📥 (texto ou valor)" | filtro | 📥 › linha de ferramentas | 📥 (ferramentas da lista: busca, ordem, mostrar mais, fechar) | index.html:28863 |
| P-TOP-07 | Ordem "Mais novos" / "Mais antigos" (lembra a escolha no aparelho) | filtro | 📥 › linha de ferramentas | 📥 (ferramentas da lista: busca, ordem, mostrar mais, fechar) | index.html:28864-28867, 28811, 28899-28903 |
| P-TOP-08 | Contagem "X de Y" durante a busca e aviso "Nada no 📥 com …" | texto | 📥 › linha de ferramentas | 📥 (ferramentas da lista: busca, ordem, mostrar mais, fechar) | index.html:28868-28869 |
| P-TOP-09 | Texto de lista vazia ("Nada pendente…") | texto | 📥, quando não há item | 📥 (ferramentas da lista: busca, ordem, mostrar mais, fechar) | index.html:28870-28872 |
| P-TOP-10 | Índice dos grupos (botõezinhos com ícone, título e quantidade; o toque rola até o grupo e abre) | botão | 📥 › abaixo das ferramentas | 📥 (ferramentas da lista: busca, ordem, mostrar mais, fechar) | index.html:28877-28878; clique em 28814-28819 |
| P-TOP-11 | Grupos que abrem e fecham (abertos quando há até 10 itens no total, na busca, ou se a pessoa abriu) | lista | 📥 › corpo | 📥 (ferramentas da lista: busca, ordem, mostrar mais, fechar) | index.html:28876-28882 |
| P-TOP-12 | "Mostrar mais N (faltam M)" (cada grupo mostra 50 por vez) | botão | 📥 › fim de cada grupo | 📥 (ferramentas da lista: busca, ordem, mostrar mais, fechar) | index.html:28808, 28828-28846 |
| P-TOP-13 | "🔔 Avisos" (leva a Configurações) | botão | 📥 › rodapé | 📥 → rodapé → ⚙ → Avisos | index.html:28884-28886 |
| P-TOP-14 | "Fechar" | botão | 📥 › rodapé | 📥 (ferramentas da lista: busca, ordem, mostrar mais, fechar) | index.html:28884-28886 |
| P-TOP-15 | Redesenho automático da lista e do contador depois de qualquer ação dentro do 📥 | comportamento | 📥 | 📥 (ferramentas da lista: busca, ordem, mostrar mais, fechar) | index.html:28905-28918 |
| P-TOP-16 | "👪 Visão da família" (registrado no ponto `inbox.rodape`, mas a janela não desenha esse ponto) | botão (não aparece) | não achei onde aparece | junta com C-TOD-22 → ⚙ → Eu e a família → Família (hoje este botão não aparece em lugar nenhum) | modulos/visao-casa.js:300 |
| P-TOP-17 | Lista simples de avisos (`inboxItens()` + ponto `inbox.itens` dos módulos) | lista interna | não confirmei em que tela é desenhada | junta com P-GRP-15 → 📥 → Avisos (não achei onde esta lista é desenhada hoje) | index.html:28697-28720 |
| P-TOP-18 | "Marcar tudo" / "limpar tudo" do 📥 | — | NÃO EXISTE: só há ações item a item | NÃO EXISTE HOJE → novo "confirmar vários" em 📥 → Conferir lançamentos e em BudgetONE → Lançamentos → A conferir | index.html:28848-28892 |

### 1.2 Grupos (15, na ordem fixa de INBOX_GRUPOS, index.html:28725-28741)


### P-GRP-01 — 📄 "Declaração do IR"

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| P-GRP-01 | 📄 "Declaração do IR" (cartão próprio, sempre aberto) | grupo do 📥 | 📥 | 📥 → Falta documento (o item abre FiscalONE → Documentos e deduções → Declarações) | index.html:28726, 28880 |
| P-GRP-01.1 | "Chegou a sua declaração do IR <exercício>: N bens, R$ …" | item | 📥 › Declaração do IR | 📥 → Falta documento (o item abre FiscalONE → Documentos e deduções → Declarações) | modulos/irpf-dec.js:259-271 |
| P-GRP-01.1a | "Ver e confirmar" (abre a conferência da declaração) | ação de item | idem | 📥 → Falta documento (o item abre FiscalONE → Documentos e deduções → Declarações) | modulos/irpf-dec.js:259-271 |

### P-GRP-02 — 📉 "Conta vai ficar negativa"

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| P-GRP-02 | 📉 "Conta vai ficar negativa" | grupo do 📥 | 📥 | 📥 → Urgente (só as de verdade; o detalhe fica em BudgetONE → Custos → A pagar e a receber → Saldo previsto) | index.html:28727 |
| P-GRP-02.1 | Aviso de saldo previsto negativo (frase com conta, dia e valor) | item | 📥 › Conta vai ficar negativa | 📥 → Urgente (só as de verdade; o detalhe fica em BudgetONE → Custos → A pagar e a receber → Saldo previsto) | modulos/saldo-previsto.js:440-447 |
| P-GRP-02.1a | "Já agendei" (fecha e vai ao Painel) | ação de item | idem | 📥 → Urgente (só as de verdade; o detalhe fica em BudgetONE → Custos → A pagar e a receber → Saldo previsto) | modulos/saldo-previsto.js:440-447 |

### P-GRP-03 — ✅ "Confirmar classificação"

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| P-GRP-03 | ✅ "Confirmar classificação" | grupo do 📥 | 📥 | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | index.html:28728 |
| P-GRP-03.1 | Lançamentos "A confirmar" / "A identificar", agrupados por origem (com "Sugestão: …", "ver os lançamentos", "✈️ Parece da viagem X · conferir na viagem", "Compra em <cidade>: foi viagem? Criar a viagem") | item | 📥 › Confirmar classificação | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | index.html:28756-28759; modulos/origem.js:167-189 |
| P-GRP-03.1a | "✓ Confirmar" (só no estado "A confirmar") | ação de item | idem | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | index.html:28756-28759 |
| P-GRP-03.1b | "Corrigir" (abre o lançamento) | ação de item | idem | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | index.html:28756-28759 |
| P-GRP-03.2 | 🚩 Lançamento marcado para conferir depois (até 40) | item | 📥 › Confirmar classificação | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | index.html:28761-28763 |
| P-GRP-03.2a | "✓ Conferido" | ação de item | idem | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | index.html:28763 |
| P-GRP-03.2b | "Corrigir" | ação de item | idem | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | index.html:28763 |
| P-GRP-03.3 | "Final ••NNNN novo no <cartão>" | item | 📥 › Confirmar classificação | 📥 → Conferir lançamentos (a resposta fica guardada em ⚙ → Bancos e contas → Bancos e cartões) | modulos/cartoes.js:351-365 |
| P-GRP-03.3a | Escolha do tipo (único / permanente / adicional / físico) + campo "quem usa" + "OK" | ação de item | idem | 📥 → Conferir lançamentos (a resposta fica guardada em ⚙ → Bancos e contas → Bancos e cartões) | modulos/cartoes.js:351-365 |
| P-GRP-03.4 | "De qual imóvel é este IPTU?" | item | 📥 › Confirmar classificação | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/custos.js:434-441 |
| P-GRP-03.4a | Lista de imóveis para escolher | ação de item | idem | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/custos.js:434-441 |
| P-GRP-03.5 | "✂️ … dividir como da última vez?" | item | 📥 › Confirmar classificação | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/dividir.js:162-171 |
| P-GRP-03.5a | "Dividir assim" | ação de item | idem | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/dividir.js:162-171 |
| P-GRP-03.5b | "Mudar" | ação de item | idem | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/dividir.js:162-171 |
| P-GRP-03.5c | "Não dividir" | ação de item | idem | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/dividir.js:162-171 |
| P-GRP-03.6 | "🏪 Loja nova: <Loja 1>. O que é?" | item | 📥 › Confirmar classificação | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/loja-nova.js:62-69 |
| P-GRP-03.6a | "Responder" (abre a janela "Loja nova", ver V-07) | ação de item | idem | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/loja-nova.js:62-69 |
| P-GRP-03.7 | "📚 <campanha>: N compras para confirmar" (material escolar) | item | 📥 › Confirmar classificação | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/material-escolar.js:259-271 |
| P-GRP-03.7a | "Confirmar" | ação de item | idem | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/material-escolar.js:259-271 |
| P-GRP-03.8 | "★ Entrou R$ … É renda extraordinária?" | item | 📥 › Confirmar classificação | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/mes-a-mes.js:139-146, 161 |
| P-GRP-03.8a | "★ Sim, é extraordinária" | ação de item | idem | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/mes-a-mes.js:139-146 |
| P-GRP-03.8b | "Não, é renda normal" | ação de item | idem | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/mes-a-mes.js:139-146 |
| P-GRP-03.9 | "📋 <descrição · valor> … No banco veio como: …" (print colado × lançamento do banco) | item | 📥 › Confirmar classificação | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/print-colar.js:414-429 |
| P-GRP-03.9a | "É o mesmo" | ação de item | idem | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/print-colar.js:414-429 |
| P-GRP-03.9b | "Não é" | ação de item | idem | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/print-colar.js:414-429 |
| P-GRP-03.10 | "⏳ … o banco ainda não mandou" (print com mais de 5 dias sem par) | item | 📥 › Confirmar classificação | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/print-colar.js:414-429 |
| P-GRP-03.10a | "Lançar à mão" | ação de item | idem | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/print-colar.js:414-429 |
| P-GRP-03.10b | "Tirar" | ação de item | idem | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/print-colar.js:414-429 |
| P-GRP-03.11 | Cartão "🩺 Profissionais para confirmar" (até 12; campos É, Nome, Categoria, Para quem é, "Entra no imposto de renda") | item | 📥 › Confirmar classificação | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/profissionais.js:151-182, 217 |
| P-GRP-03.11a | "Confirmar" | ação de item | idem | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/profissionais.js:151-182 |
| P-GRP-03.11b | "Não é profissional" | ação de item | idem | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/profissionais.js:151-182 |
| P-GRP-03.11c | "conhecidos (N) ›" (vai à tela de profissionais) | ação de item | idem | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/profissionais.js:151-182 |
| P-GRP-03.12 | "🔁 Juntei 2 lançamentos iguais" | item | 📥 › Confirmar classificação | sai do 📥 (proposta do dono na anamnese) → BudgetONE → Lançamentos → A conferir → Possíveis repetidos, linha "juntados sozinhos", com Desfazer | modulos/repetidos.js:177-196 |
| P-GRP-03.12a | "Desfazer" | ação de item | idem | sai do 📥 (proposta do dono na anamnese) → BudgetONE → Lançamentos → A conferir → Possíveis repetidos, linha "juntados sozinhos", com Desfazer | modulos/repetidos.js:177-196 |
| P-GRP-03.12b | "ok, entendi" | ação de item | idem | sai do 📥 (proposta do dono na anamnese) → BudgetONE → Lançamentos → A conferir → Possíveis repetidos, linha "juntados sozinhos", com Desfazer | modulos/repetidos.js:177-196 |
| P-GRP-03.13 | "🗑️ O banco apagou este lançamento. Tirar?" | item | 📥 › Confirmar classificação | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/repetidos.js:177-196 |
| P-GRP-03.13a | "Tirar" | ação de item | idem | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/repetidos.js:177-196 |
| P-GRP-03.13b | "Manter" | ação de item | idem | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/repetidos.js:177-196 |
| P-GRP-03.14 | "🚗 Qual carro? …" (até 8) | item | 📥 › Confirmar classificação | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/veiculos.js:217-231 |
| P-GRP-03.14a | Um botão por carro cadastrado | ação de item | idem | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/veiculos.js:217-231 |
| P-GRP-03.15 | "🔧 Reclassificar? …" (manutenção do carro; até 8) | item | 📥 › Confirmar classificação | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/veiculos.js:217-231 |
| P-GRP-03.15a | Um botão por categoria nova de manutenção | ação de item | idem | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/veiculos.js:217-231 |
| P-GRP-03.15b | "Manter" | ação de item | idem | 📥 → Conferir lançamentos (a mesma lista de BudgetONE → Lançamentos → A conferir, com filtro, busca e "confirmar vários") | modulos/veiculos.js:217-231 |

### P-GRP-04 — ⚠️ "Contas atrasadas"

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| P-GRP-04 | ⚠️ "Contas atrasadas" | grupo do 📥 | 📥 | 📥 → Urgente | index.html:28729 |
| P-GRP-04.1 | Conta fixa com vencimento passado sem marcação | item | 📥 › Contas atrasadas | 📥 → Urgente | index.html:28765-28768 |
| P-GRP-04.1a | "✓ Já paguei" | ação de item | idem | 📥 → Urgente | index.html:28765-28768; ação em 29967 |
| P-GRP-04.1b | "Não vou pagar" | ação de item | idem | 📥 → Urgente | index.html:28765-28768; ação em 29968 |
| P-GRP-04.2 | Débito automático que não caiu | item | 📥 › Contas atrasadas | 📥 → Urgente | modulos/debito-nao-caiu.js:176-212 |
| P-GRP-04.2a | "Já paguei" | ação de item | idem | 📥 → Urgente | modulos/debito-nao-caiu.js:176-212 |
| P-GRP-04.2b | "Foi debitado" | ação de item | idem | 📥 → Urgente | modulos/debito-nao-caiu.js:176-212 |
| P-GRP-04.3 | Aviso de atraso que chegou por e-mail ("Você encaminhou o aviso de atraso") | item | 📥 › Contas atrasadas | 📥 → Urgente | modulos/debito-nao-caiu.js:176-212 |
| P-GRP-04.3a | "Entendi" | ação de item | idem | 📥 → Urgente | modulos/debito-nao-caiu.js:176-212 |
| P-GRP-04.4 | "Ver com o banco por que o débito automático de … não caiu" | item | 📥 › Contas atrasadas | 📥 → Urgente | modulos/debito-nao-caiu.js:176-212 |
| P-GRP-04.4a | Campo de anotação + "Guardar" | ação de item | idem | 📥 → Urgente | modulos/debito-nao-caiu.js:176-212 |
| P-GRP-04.4b | "Resolvido" | ação de item | idem | 📥 → Urgente | modulos/debito-nao-caiu.js:176-212 |
| P-GRP-04.5 | "… vence dd/mm no débito automático: confira o saldo ou o limite" (sem botão) | item | 📥 › Contas atrasadas | 📥 → Urgente | modulos/debito-nao-caiu.js:176-212 |

### P-GRP-05 — 🏢 "Empresa (PJ)"

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| P-GRP-05 | 🏢 "Empresa (PJ)" | grupo do 📥 | 📥 | 📥 → Avisos (avisos da empresa); também em FiscalONE → Minha empresa (PJ) | index.html:28730 |
| P-GRP-05.1 | "Cadastrar esta empresa?" | item | 📥 › Empresa (PJ) | 📥 → A receber e acompanhar (sugestões da empresa); também em FiscalONE → Minha empresa (PJ) | modulos/pj.js:267-288 |
| P-GRP-05.1a | "✓ Cadastrar" | ação de item | idem | 📥 → A receber e acompanhar (sugestões da empresa); também em FiscalONE → Minha empresa (PJ) | modulos/pj.js:267-288 |
| P-GRP-05.1b | "Não" | ação de item | idem | 📥 → A receber e acompanhar (sugestões da empresa); também em FiscalONE → Minha empresa (PJ) | modulos/pj.js:267-288 |
| P-GRP-05.2 | "De qual empresa é a conta …?" | item | 📥 › Empresa (PJ) | 📥 → A receber e acompanhar (sugestões da empresa); também em FiscalONE → Minha empresa (PJ) | modulos/pj.js:267-288 |
| P-GRP-05.2a | Um botão por empresa cadastrada | ação de item | idem | 📥 → A receber e acompanhar (sugestões da empresa); também em FiscalONE → Minha empresa (PJ) | modulos/pj.js:267-288 |
| P-GRP-05.3 | "Transfira R$ … para a PJ até …" | item | 📥 › Empresa (PJ) | 📥 → Urgente (tem data); também em FiscalONE → Minha empresa (PJ) | modulos/pj.js:267-288 |
| P-GRP-05.3a | "ok, entendi" | ação de item | idem | 📥 → Urgente (tem data); também em FiscalONE → Minha empresa (PJ) | modulos/pj.js:267-288 |
| P-GRP-05.4 | "O contador mudou: último X (previsto Y)" | item | 📥 › Empresa (PJ) | 📥 → A receber e acompanhar (sugestões da empresa); também em FiscalONE → Minha empresa (PJ) | modulos/pj.js:267-288 |
| P-GRP-05.4a | "Usar o último valor" | ação de item | idem | 📥 → A receber e acompanhar (sugestões da empresa); também em FiscalONE → Minha empresa (PJ) | modulos/pj.js:267-288 |
| P-GRP-05.4b | "Manter" | ação de item | idem | 📥 → A receber e acompanhar (sugestões da empresa); também em FiscalONE → Minha empresa (PJ) | modulos/pj.js:267-288 |
| P-GRP-05.5 | Avisos anuais da PJ | item | 📥 › Empresa (PJ) | 📥 → Avisos (avisos da empresa); também em FiscalONE → Minha empresa (PJ) | modulos/pj.js:267-288 |
| P-GRP-05.5a | "ok, entendi" | ação de item | idem | 📥 → Avisos (avisos da empresa); também em FiscalONE → Minha empresa (PJ) | modulos/pj.js:267-288 |
| P-GRP-05.6 | "📅 2027 na PJ <empresa>" (só de 01/12/2026 a 31/12/2027) | item | 📥 › Empresa (PJ) | 📥 → Avisos (avisos da empresa); também em FiscalONE → Minha empresa (PJ) | modulos/pj-notas.js:117-129, 137 |
| P-GRP-05.6a | "Anotei" | ação de item | idem | 📥 → Avisos (avisos da empresa); também em FiscalONE → Minha empresa (PJ) | modulos/pj-notas.js:117-129 |
| P-GRP-05.7 | "Revisar a reforma tributária com o contador (<empresa>)" | item | 📥 › Empresa (PJ) | 📥 → Avisos (avisos da empresa); também em FiscalONE → Minha empresa (PJ) | modulos/pj-oportunidades.js:207-211 |
| P-GRP-05.7a | "Revisei" | ação de item | idem | 📥 → Avisos (avisos da empresa); também em FiscalONE → Minha empresa (PJ) | modulos/pj-oportunidades.js:207-211 |

### P-GRP-06 — 💸 "Valores a receber"

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| P-GRP-06 | 💸 "Valores a receber" (título vira "Valores a receber · R$ X em N pedido(s) · N para conferir"; subtítulos "Pedidos em aberto" e "Parece estorno?") | grupo do 📥 | 📥 | 📥 → A receber e acompanhar (a lista completa fica em BudgetONE → Custos → A pagar e a receber → A receber) | index.html:28731; modulos/a-receber.js:268-290 |
| P-GRP-06.1 | Pedido em aberto (estorno, reembolso, contestação) | item | 📥 › Valores a receber › Pedidos em aberto | 📥 → A receber e acompanhar (a lista completa fica em BudgetONE → Custos → A pagar e a receber → A receber) | modulos/a-receber.js:268-290 |
| P-GRP-06.1a | Nome do pedido (abre a tela "A receber") | ação de item | idem | 📥 → A receber e acompanhar (a lista completa fica em BudgetONE → Custos → A pagar e a receber → A receber) | modulos/a-receber.js:268-290 |
| P-GRP-06.1b | "✓ Já recebi" | ação de item | idem | 📥 → A receber e acompanhar (a lista completa fica em BudgetONE → Custos → A pagar e a receber → A receber) | modulos/a-receber.js:147-151 |
| P-GRP-06.1c | "Adiar 15 dias" | ação de item | idem | 📥 → A receber e acompanhar (a lista completa fica em BudgetONE → Custos → A pagar e a receber → A receber) | modulos/a-receber.js:147-151 |
| P-GRP-06.1d | "Desistir" | ação de item | idem | 📥 → A receber e acompanhar (a lista completa fica em BudgetONE → Custos → A pagar e a receber → A receber) | modulos/a-receber.js:147-151 |
| P-GRP-06.1e | "Ciente" (só quando ainda está no prazo) | ação de item | idem | 📥 → A receber e acompanhar (a lista completa fica em BudgetONE → Custos → A pagar e a receber → A receber) | modulos/a-receber.js:280 |
| P-GRP-06.2 | "Caiu o estorno…" (aviso de que o valor entrou) | item | 📥 › Valores a receber | sai do 📥 (proposta do dono na anamnese) → BudgetONE → Custos → A pagar e a receber → A receber, marcado como recebido | modulos/a-receber.js:283 |
| P-GRP-06.2a | "ok, entendi" | ação de item | idem | sai do 📥 (proposta do dono na anamnese) → BudgetONE → Custos → A pagar e a receber → A receber, marcado como recebido | modulos/a-receber.js:283 |
| P-GRP-06.3 | "Parece um estorno de … Marcar?" | item | 📥 › Valores a receber › Parece estorno? | 📥 → A receber e acompanhar (a lista completa fica em BudgetONE → Custos → A pagar e a receber → A receber) | modulos/a-receber.js:197-202 |
| P-GRP-06.3a | "✓ Marcar" | ação de item | idem | 📥 → A receber e acompanhar (a lista completa fica em BudgetONE → Custos → A pagar e a receber → A receber) | modulos/a-receber.js:197-202 |
| P-GRP-06.3b | "Não é" | ação de item | idem | 📥 → A receber e acompanhar (a lista completa fica em BudgetONE → Custos → A pagar e a receber → A receber) | modulos/a-receber.js:197-202 |

### P-GRP-07 — 📌 "Parece conta fixa: cadastrar?"

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| P-GRP-07 | 📌 "Parece conta fixa: cadastrar?" | grupo do 📥 | 📥 | 📥 → A receber e acompanhar (a lista completa fica em BudgetONE → Custos → Compromissos) | index.html:28732 |
| P-GRP-07.1 | "Parece conta fixa: …" / "imposto ou custo da empresa: …" | item | 📥 › Parece conta fixa | 📥 → A receber e acompanhar (a lista completa fica em BudgetONE → Custos → Compromissos) | modulos/contas-mes.js:337-346, 450 |
| P-GRP-07.1a | "Revisar" | ação de item | idem | 📥 → A receber e acompanhar (a lista completa fica em BudgetONE → Custos → Compromissos) | modulos/contas-mes.js:337-346 |
| P-GRP-07.1b | "Não acompanhar" | ação de item | idem | 📥 → A receber e acompanhar (a lista completa fica em BudgetONE → Custos → Compromissos) | modulos/contas-mes.js:337-346 |

### P-GRP-08 — 🧾 "Comprovantes a conferir"

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| P-GRP-08 | 🧾 "Comprovantes a conferir" | grupo do 📥 | 📥 | 📥 → Conferir lançamentos → Comprovantes | index.html:28733 |
| P-GRP-08.1 | Comprovante que o robô leu no e-mail (compra, reembolso, estorno, nota fiscal, boleto, fatura, extrato de investimentos, outro) | item | 📥 › Comprovantes a conferir | 📥 → Conferir lançamentos → Comprovantes | modulos/comprovantes.js:543-547 (linha em 490-499, botões em 460-489) |
| P-GRP-08.1a | "📷 Foto a ler: abrir a leitura da foto" | ação de item | idem | 📥 → Conferir lançamentos → Comprovantes | modulos/comprovantes.js:460-489 |
| P-GRP-08.1b | "Já li a foto" | ação de item | idem | 📥 → Conferir lançamentos → Comprovantes | modulos/comprovantes.js:460-489 |
| P-GRP-08.1c | "✂️ Dividir" (compra com itens) | ação de item | idem | 📥 → Conferir lançamentos → Comprovantes | modulos/compra-itens.js:93-94 |
| P-GRP-08.1d | "Tudo numa categoria" | ação de item | idem | 📥 → Conferir lançamentos → Comprovantes | modulos/compra-itens.js:93-94 |
| P-GRP-08.1e | "Ajustar" | ação de item | idem | 📥 → Conferir lançamentos → Comprovantes | modulos/compra-itens.js:93-94 |
| P-GRP-08.1f | "✓ É isso" / "Usar <categoria>" | ação de item | idem | 📥 → Conferir lançamentos → Comprovantes | modulos/comprovantes.js:460-489 |
| P-GRP-08.1g | "Está certo" | ação de item | idem | 📥 → Conferir lançamentos → Comprovantes | modulos/comprovantes.js:460-489 |
| P-GRP-08.1h | "Não é este lançamento" | ação de item | idem | 📥 → Conferir lançamentos → Comprovantes | modulos/comprovantes.js:460-489 |
| P-GRP-08.1i | "É este" (escolher o lançamento certo) | ação de item | idem | 📥 → Conferir lançamentos → Comprovantes | modulos/comprovantes.js:460-489 |
| P-GRP-08.1j | "Já paguei" (boleto ou fatura) | ação de item | idem | 📥 → Conferir lançamentos → Comprovantes | modulos/comprovantes.js:460-489 |
| P-GRP-08.1k | "Guardar" (nota fiscal) | ação de item | idem | 📥 → Conferir lançamentos → Comprovantes | modulos/comprovantes.js:460-489 |
| P-GRP-08.1l | "É renda (aluguel, reembolso que entra)" | ação de item | idem | 📥 → Conferir lançamentos → Comprovantes | modulos/comprovantes.js:460-489 |
| P-GRP-08.1m | "É conta a pagar" | ação de item | idem | 📥 → Conferir lançamentos → Comprovantes | modulos/comprovantes.js:460-489 |
| P-GRP-08.1n | "É compra" | ação de item | idem | 📥 → Conferir lançamentos → Comprovantes | modulos/comprovantes.js:460-489 |
| P-GRP-08.1o | "Só informação (guardar)" | ação de item | idem | 📥 → Conferir lançamentos → Comprovantes | modulos/comprovantes.js:460-489 |
| P-GRP-08.1p | "Ver em Todos os consórcios" | ação de item | idem | 📥 → Conferir lançamentos → Comprovantes | modulos/comprovantes.js:460-489 |
| P-GRP-08.1q | "Ver em Renda" | ação de item | idem | 📥 → Conferir lançamentos → Comprovantes | modulos/comprovantes.js:460-489 |
| P-GRP-08.1r | "Não é meu (conta de outra pessoa)" | ação de item | idem | 📥 → Conferir lançamentos → Comprovantes | modulos/terceiros.js:104-106 |
| P-GRP-08.1s | "Dispensar" | ação de item | idem | 📥 → Conferir lançamentos → Comprovantes | modulos/comprovantes.js:460-489 |
| P-GRP-08.1t | Link "📎 arquivo ↗" (abre o arquivo guardado) | ação de item | idem | 📥 → Conferir lançamentos → Comprovantes | modulos/comprovantes.js:490-499 |
| P-GRP-08.1u | Bloco "💳 Conferência: X de Y casados · N só na fatura · N só no banco · ⚠️ encargos" (só leitura, dentro da linha da fatura) | informação | idem | 📥 → Conferir lançamentos → Comprovantes | modulos/fatura-conferencia.js:53-65 |
| P-GRP-08.2 | "serviço novo na fatura … Você contratou?" | item | 📥 › Comprovantes a conferir | 📥 → Conferir lançamentos → Comprovantes | modulos/conta-servicos.js:124-150 |
| P-GRP-08.2a | "Sim, contratei" | ação de item | idem | 📥 → Conferir lançamentos → Comprovantes | modulos/conta-servicos.js:124-150 |
| P-GRP-08.2b | "Não pedi" | ação de item | idem | 📥 → Conferir lançamentos → Comprovantes | modulos/conta-servicos.js:124-150 |

### P-GRP-09 — 🧾 "Recibos esperando o cartão"

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| P-GRP-09 | 🧾 "Recibos esperando o cartão" | grupo do 📥 | 📥 | 📥 → Conferir lançamentos → Recibos esperando o cartão | index.html:28734 |
| P-GRP-09.1 | "🧾 <serviço> · data" (recibo do exterior que ainda não achou a cobrança no cartão) | item | 📥 › Recibos esperando o cartão | 📥 → Conferir lançamentos → Recibos esperando o cartão | modulos/recibo-exterior.js:154-172 |
| P-GRP-09.1a | "Escolher o lançamento" (depois de 45 dias; abre "Qual lançamento é este recibo?" com "É este") | ação de item | idem | 📥 → Conferir lançamentos → Recibos esperando o cartão | modulos/recibo-exterior.js:154-172, 188-194 |
| P-GRP-09.1b | "Procurar no cartão de novo" | ação de item | idem | 📥 → Conferir lançamentos → Recibos esperando o cartão | modulos/recibo-exterior.js:154-172 |
| P-GRP-09.1c | "💼 Negócio" | ação de item | idem | 📥 → Conferir lançamentos → Recibos esperando o cartão | modulos/recibo-exterior.js:154-172 |
| P-GRP-09.1d | "🏠 Casa" | ação de item | idem | 📥 → Conferir lançamentos → Recibos esperando o cartão | modulos/recibo-exterior.js:154-172 |
| P-GRP-09.1e | "Não esperar mais" | ação de item | idem | 📥 → Conferir lançamentos → Recibos esperando o cartão | modulos/recibo-exterior.js:139-140 |

### P-GRP-10 — 📄 "Documentos que o app pede"

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| P-GRP-10 | 📄 "Documentos que o app pede" | grupo do 📥 | 📥 | 📥 → Falta documento | index.html:28735 |
| P-GRP-10.1 | "Suba o arquivo: <documento> (mês)", com o passo a passo (fatura do cartão em planilha, saldo das cotas do consórcio, informe de IR, extrato do banco da PJ) | item | 📥 › Documentos que o app pede | 📥 → Falta documento | modulos/documentos.js:99-108, 122-125 (pedidos em 39-70) |
| P-GRP-10.1a | "⬆️ Subir o arquivo" ou "✓ Já guardei" | ação de item | idem | 📥 → Falta documento | modulos/documentos.js:99-108 |
| P-GRP-10.1b | "📋 Copiar o pedido para o Claude in Chrome" | ação de item | idem | 📥 → Falta documento | modulos/documentos.js:99-108 |
| P-GRP-10.1c | "Lembrar em 7 dias" | ação de item | idem | 📥 → Falta documento | modulos/documentos.js:99-108 |
| P-GRP-10.2 | "N envio(s) ao Drive esperando a internet" | item | 📥 › Documentos que o app pede | SAI (decisão do dono em 10/Dez/2026) — o MoneyTRIO deixa de mexer no Google Drive da pessoa; os arquivos enviados ficam guardados no próprio app (a fila de envio ao Drive deixa de existir) | modulos/carro-drive.js:128-132 |
| P-GRP-10.2a | "Enviar agora" | ação de item | idem | SAI (decisão do dono em 10/Dez/2026) — o MoneyTRIO deixa de mexer no Google Drive da pessoa; os arquivos enviados ficam guardados no próprio app (a fila de envio ao Drive deixa de existir) | modulos/carro-drive.js:128-132 |
| P-GRP-10.3 | "🩺 … : falta a nota fiscal" (despesa médica sem NF) | item | 📥 › Documentos que o app pede | 📥 → Falta documento | modulos/nf-ir.js:353-364 |
| P-GRP-10.3a | "📎 Anexar" | ação de item | idem | 📥 → Falta documento | modulos/nf-ir.js:353-364 |
| P-GRP-10.3b | "Pedi a nota" / "Pedi de novo" | ação de item | idem | 📥 → Falta documento | modulos/nf-ir.js:353-364 |
| P-GRP-10.3c | "Foi para outra pessoa" | ação de item | idem | 📥 → Falta documento | modulos/nf-ir.js:353-364 |
| P-GRP-10.3d | "Só recibo" | ação de item | idem | 📥 → Falta documento | modulos/nf-ir.js:353-364 |
| P-GRP-10.4 | Linha "As despesas médicas do ano, por pessoa:" | item | 📥 › Documentos que o app pede | 📥 → Falta documento | modulos/nf-ir.js:353-364 |
| P-GRP-10.4a | "📊 Relatório do IR" | ação de item | idem | 📥 → Falta documento | modulos/nf-ir.js:353-364 |

### P-GRP-11 — 🧳 "Foi viagem?"

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| P-GRP-11 | 🧳 "Foi viagem?" | grupo do 📥 | 📥 | 📥 → Avisos ("Foi viagem?") | index.html:28736 |
| P-GRP-11.1 | "🧳 Parece que teve viagem entre … Foi viagem?" (campo "Destino (opcional)") | item | 📥 › Foi viagem? | 📥 → Avisos ("Foi viagem?") | modulos/previsao.js:276-284, 294 |
| P-GRP-11.1a | "Sim, foi viagem" | ação de item | idem | 📥 → Avisos ("Foi viagem?") | modulos/previsao.js:276-284 |
| P-GRP-11.1b | "Não" | ação de item | idem | 📥 → Avisos ("Foi viagem?") | modulos/previsao.js:276-284 |
| P-GRP-11.2 | "✈️ Parece que você está viajando … Criar a viagem?" / "Combustível fora do normal … Foi viagem?" | item | 📥 › Foi viagem? | 📥 → Avisos ("Foi viagem?") | modulos/viagem.js:506-538 |
| P-GRP-11.2a | "Criar a viagem" | ação de item | idem | 📥 → Avisos ("Foi viagem?") | modulos/viagem.js:506-538 |
| P-GRP-11.2b | "Não foi viagem" | ação de item | idem | 📥 → Avisos ("Foi viagem?") | modulos/viagem.js:506-538 |
| P-GRP-11.3 | "<viagem> · ida/volta: Qual foi o PRIMEIRO / ÚLTIMO gasto da viagem?" | item | 📥 › Foi viagem? | 📥 → Avisos ("Foi viagem?") | modulos/viagem.js:506-538 |
| P-GRP-11.3a | "É o primeiro" / "É o último" | ação de item | idem | 📥 → Avisos ("Foi viagem?") | modulos/viagem.js:506-538 |
| P-GRP-11.4 | "<viagem>: N gastos para confirmar" | item | 📥 › Foi viagem? | 📥 → Avisos ("Foi viagem?") | modulos/viagem.js:506-538 |
| P-GRP-11.4a | "Confirmar" (abre a viagem) | ação de item | idem | 📥 → Avisos ("Foi viagem?") | modulos/viagem.js:506-538 |

### P-GRP-12 — 👪 "Família e segurança"

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| P-GRP-12 | 👪 "Família e segurança" | grupo do 📥 | 📥 | sai do 📥 (proposta do dono na anamnese) → ⚙ → Eu e a família → Família | index.html:28737 |
| P-GRP-12.1 | "1 · Crie o PIN da sua conta" | item | 📥 › Família e segurança | sai do 📥 (proposta do dono na anamnese) → ⚙ → Segurança e aparelhos | modulos/visao-casa.js:290-299 |
| P-GRP-12.1a | "Criar o PIN" | ação de item | idem | sai do 📥 (proposta do dono na anamnese) → ⚙ → Segurança e aparelhos | modulos/visao-casa.js:290-299 |
| P-GRP-12.2 | "Prepare a parte da casa" | item | 📥 › Família e segurança | sai do 📥 (proposta do dono na anamnese) → ⚙ → Eu e a família → Família | modulos/visao-casa.js:290-299 |
| P-GRP-12.2a | "Abrir" (vai a Configurações, bloco da família) | ação de item | idem | sai do 📥 (proposta do dono na anamnese) → ⚙ → Eu e a família → Família | modulos/visao-casa.js:290-299 |

### P-GRP-13 — 💼 "Trabalho e renda"

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| P-GRP-13 | 💼 "Trabalho e renda" | grupo do 📥 | 📥 | 📥 → Conferir lançamentos (perguntas sobre entradas de dinheiro) | index.html:28738 |
| P-GRP-13.1 | "o salário que caiu mudou nos últimos 2 meses" | item | 📥 › Trabalho e renda | 📥 → Conferir lançamentos (perguntas sobre entradas de dinheiro) | modulos/vinculos.js:681-699, 713 |
| P-GRP-13.1a | "Sim, informar o valor novo e a data" | ação de item | idem | 📥 → Conferir lançamentos (perguntas sobre entradas de dinheiro) | modulos/vinculos.js:681-699 |
| P-GRP-13.1b | "Não, foi extra" | ação de item | idem | 📥 → Conferir lançamentos (perguntas sobre entradas de dinheiro) | modulos/vinculos.js:681-699 |
| P-GRP-13.2 | "Transferência da <empresa>" | item | 📥 › Trabalho e renda | 📥 → Conferir lançamentos (perguntas sobre entradas de dinheiro) | modulos/vinculos.js:681-699 |
| P-GRP-13.2a | "Distribuição de lucros" | ação de item | idem | 📥 → Conferir lançamentos (perguntas sobre entradas de dinheiro) | modulos/vinculos.js:681-699 |
| P-GRP-13.2b | "Pró-labore" | ação de item | idem | 📥 → Conferir lançamentos (perguntas sobre entradas de dinheiro) | modulos/vinculos.js:681-699 |
| P-GRP-13.3 | "entrada fora do normal" | item | 📥 › Trabalho e renda | 📥 → Conferir lançamentos (perguntas sobre entradas de dinheiro) | modulos/vinculos.js:681-699 |
| P-GRP-13.3a | "Bônus / PLR" | ação de item | idem | 📥 → Conferir lançamentos (perguntas sobre entradas de dinheiro) | modulos/vinculos.js:681-699 |
| P-GRP-13.3b | "Férias" | ação de item | idem | 📥 → Conferir lançamentos (perguntas sobre entradas de dinheiro) | modulos/vinculos.js:681-699 |
| P-GRP-13.3c | "Outro" | ação de item | idem | 📥 → Conferir lançamentos (perguntas sobre entradas de dinheiro) | modulos/vinculos.js:681-699 |

### P-GRP-14 — 💳 "Dívidas e parcelas"

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| P-GRP-14 | 💳 "Dívidas e parcelas" | grupo do 📥 | 📥 | 📥 → A receber e acompanhar (dívidas e parcelas) | index.html:28739 |
| P-GRP-14.1 | "A parcela do consórcio … mudou de X para Y. Usar o valor novo na previsão?" | item | 📥 › Dívidas e parcelas | 📥 → A receber e acompanhar (dívidas e parcelas) | modulos/dividas.js:554-570, 585 |
| P-GRP-14.1a | "Usar" | ação de item | idem | 📥 → A receber e acompanhar (dívidas e parcelas) | modulos/dividas.js:554-570 |
| P-GRP-14.1b | "Manter o anterior" | ação de item | idem | 📥 → A receber e acompanhar (dívidas e parcelas) | modulos/dividas.js:554-570 |
| P-GRP-14.2 | "A parcela de … continua X?" | item | 📥 › Dívidas e parcelas | 📥 → A receber e acompanhar (dívidas e parcelas) | modulos/dividas.js:554-570 |
| P-GRP-14.2a | "Sim, continua" | ação de item | idem | 📥 → A receber e acompanhar (dívidas e parcelas) | modulos/dividas.js:554-570 |
| P-GRP-14.2b | "Mudou" | ação de item | idem | 📥 → A receber e acompanhar (dívidas e parcelas) | modulos/dividas.js:554-570 |

### P-GRP-15 — 🔔 "Avisos do app"

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| P-GRP-15 | 🔔 "Avisos do app" | grupo do 📥 | 📥 | 📥 → Avisos | index.html:28740 |
| P-GRP-15.1 | Conta que vence em breve / renda que cai hoje | item | 📥 › Avisos do app | sai do 📥 (proposta do dono na anamnese) → BudgetONE → Painel → Este mês → "O que vem por aí" (aviso de vencimento num lugar só) + notificação do aparelho | index.html:28771-28775 |
| P-GRP-15.1a | "ok, entendi" | ação de item | idem | sai do 📥 (proposta do dono na anamnese) → BudgetONE → Painel → Este mês → "O que vem por aí" (aviso de vencimento num lugar só) + notificação do aparelho | index.html:28771-28775; ação em 29966 |
| P-GRP-15.2 | Documento da empresa vencendo | item | 📥 › Avisos do app | 📥 → Falta documento | modulos/cofre-empresa.js:210-219 |
| P-GRP-15.2a | "Abrir" (vai à tela da empresa no FiscalONE) | ação de item | idem | 📥 → Falta documento | modulos/cofre-empresa.js:210-219 |
| P-GRP-15.2b | "ok, entendi" | ação de item | idem | 📥 → Falta documento | modulos/cofre-empresa.js:210-219 |
| P-GRP-15.3 | "Contestando: …" (serviço não pedido na fatura) | item | 📥 › Avisos do app | 📥 → A receber e acompanhar | modulos/conta-servicos.js:124-150 |
| P-GRP-15.3a | "Já resolvi" | ação de item | idem | 📥 → A receber e acompanhar | modulos/conta-servicos.js:124-150 |
| P-GRP-15.4 | "… subiu de X para Y" (serviço da fatura que aumentou) | item | 📥 › Avisos do app | 📥 → Avisos | modulos/conta-servicos.js:124-150 |
| P-GRP-15.4a | "Entendi" | ação de item | idem | 📥 → Avisos | modulos/conta-servicos.js:124-150 |
| P-GRP-15.5 | "<ativo>: não está no extrato de dd/mm: vendeu?" | item | 📥 › Avisos do app | 📥 → Conferir lançamentos (pergunta da carteira) | modulos/invest-banco.js:230-239 |
| P-GRP-15.5a | "Sim, tirar" | ação de item | idem | 📥 → Conferir lançamentos (pergunta da carteira) | modulos/invest-banco.js:230-239 |
| P-GRP-15.5b | "Manter" | ação de item | idem | 📥 → Conferir lançamentos (pergunta da carteira) | modulos/invest-banco.js:230-239 |
| P-GRP-15.6 | "🔓 A caução de <quem> foi liberada" | item | 📥 › Avisos do app | sai do 📥 (proposta do dono na anamnese) → BudgetONE → Lançamentos → A conferir → No cartão, ainda não cobrado | modulos/pre-autorizacao.js:140-147 |
| P-GRP-15.6a | "ok, entendi" | ação de item | idem | sai do 📥 (proposta do dono na anamnese) → BudgetONE → Lançamentos → A conferir → No cartão, ainda não cobrado | modulos/pre-autorizacao.js:140-147 |
| P-GRP-15.7 | "📈 <conta>: R$ …, N% acima da média" | item | 📥 › Avisos do app | 📥 → Avisos | modulos/salto-preco.js:80-90 |
| P-GRP-15.7a | "Esperado (novo valor)" | ação de item | idem | 📥 → Avisos | modulos/salto-preco.js:80-90 |
| P-GRP-15.7b | "Contestar/ver" | ação de item | idem | 📥 → Avisos | modulos/salto-preco.js:80-90 |
| P-GRP-15.7c | "É o reajuste anual" | ação de item | idem | 📥 → Avisos | modulos/salto-preco.js:80-90 |
| P-GRP-15.7d | "Ignorar desta vez" | ação de item | idem | 📥 → Avisos | modulos/salto-preco.js:80-90 |
| P-GRP-15.8 | "🛡️ Renovar o seguro: …" | item | 📥 › Avisos do app | 📥 → Avisos | modulos/seguros.js:155-159 |
| P-GRP-15.8a | "ok, entendi" | ação de item | idem | 📥 → Avisos | modulos/seguros.js:155-159 |
| P-GRP-15.9 | "🔑 N ativos da B3 precisam do token gratuito" | item | 📥 › Avisos do app | 📥 → Avisos (resolve em ⚙ → Bancos e contas → Cotações) | modulos/toast-fechavel.js:77-82 |
| P-GRP-15.9a | "Resolver" | ação de item | idem | 📥 → Avisos (resolve em ⚙ → Bancos e contas → Cotações) | modulos/toast-fechavel.js:77-82 |
| P-GRP-15.10 | "O agendamento de R$ … para a conta … acaba / acabou em …" | item | 📥 › Avisos do app | 📥 → Avisos | modulos/transf-agendada.js:160-177 |
| P-GRP-15.10a | "Renovei" (o item continua na lista) | ação de item | idem | 📥 → Avisos | modulos/transf-agendada.js:160-177 |
| P-GRP-15.10b | "ok, entendi" | ação de item | idem | 📥 → Avisos | modulos/transf-agendada.js:160-177 |
| P-GRP-15.11 | "Parece um agendamento: … Cadastrar o prazo?" | item | 📥 › Avisos do app | junta com P-GRP-07 → 📥 → A receber e acompanhar | modulos/transf-agendada.js:160-177 |
| P-GRP-15.11a | "Cadastrar" | ação de item | idem | junta com P-GRP-07 → 📥 → A receber e acompanhar | modulos/transf-agendada.js:160-177 |
| P-GRP-15.11b | "Não é" | ação de item | idem | junta com P-GRP-07 → 📥 → A receber e acompanhar | modulos/transf-agendada.js:160-177 |

### PARTE 2 — Entradas de dados e telas de conferência


### 2.1 Porta única "Carregar arquivos e fotos" (desde a 3.151)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| E-CAR-01 | "📎 Carregar arquivos e fotos" (+ "?" de ajuda) | botão | Lançamentos › cabeçalho; telas vazias do BudgetONE; InvestifyONE › Carteira (topo) e Movimentações; FiscalONE › Painel, Declarações e Documentos do IR | "+ Novo" → Foto, print ou arquivo (porta única; mantém o "O que é isto?") | modulos/carregar-doc.js:40-44, 104; index.html:10362, 10299, 10312, 10321, 22624, 22817, 24420, 26848 |
| E-CAR-02 | "🏠 Imóveis, carro e outros bens" (ao lado do botão, na Carteira) | botão | InvestifyONE › Carteira › topo | BudgetONE → Patrimônio → Bens → "+ Item" | modulos/carregar-doc.js:45-48 |
| E-CAR-03 | Janela de carregar: área para soltar ou colar; "📁 Escolher arquivos", "📷 Tirar foto", "📋 Colar" | janela | 📎 Carregar arquivos e fotos | "+ Novo" → Foto, print ou arquivo (porta única; mantém o "O que é isto?") | modulos/carregar-doc.js:49-60 |
| E-CAR-04 | Janela "O que é isto?" (mostra "Parece: …" e pede o tipo do que foi carregado) | janela | 📎 Carregar › depois de escolher o arquivo | "+ Novo" → Foto, print ou arquivo (porta única; mantém o "O que é isto?") | modulos/partilha.js:81-100 (tipos em 31-44) |
| E-CAR-04a | "📈 Posições de investimento" → prévia de posições | botão | O que é isto? | "+ Novo" → Foto, print ou arquivo (porta única; mantém o "O que é isto?") | modulos/partilha.js:31-44, 101-142 |
| E-CAR-04b | "📱 Print do app do banco" (só imagem) → "Conferir o print" | botão | O que é isto? | "+ Novo" → Foto, print ou arquivo (porta única; mantém o "O que é isto?") | modulos/partilha.js:31-44, 101-142 |
| E-CAR-04c | "🧾 Nota, recibo ou conta" → "Foto de nota ou recibo" | botão | O que é isto? | "+ Novo" → Foto, print ou arquivo (porta única; mantém o "O que é isto?") | modulos/partilha.js:31-44, 101-142 |
| E-CAR-04d | "🏦 Extrato do banco" → "Importar arquivo" | botão | O que é isto? | "+ Novo" → Foto, print ou arquivo (porta única; mantém o "O que é isto?") | modulos/partilha.js:31-44, 101-142 |
| E-CAR-04e | "💼 Extrato do FGTS" → "Conferir o extrato do FGTS" | botão | O que é isto? | "+ Novo" → Foto, print ou arquivo (porta única; mantém o "O que é isto?") | modulos/partilha.js:31-44, 101-142 |
| E-CAR-04f | "📑 Informe de rendimentos" → leitura em Documentos do IR | botão | O que é isto? | "+ Novo" → Foto, print ou arquivo (porta única; mantém o "O que é isto?") | modulos/partilha.js:31-44, 101-142 |
| E-CAR-04g | "🦁 Declaração do IR" → leitura da declaração (arquivo .DEC vai direto, sem perguntar) | botão | O que é isto? | "+ Novo" → Foto, print ou arquivo (porta única; mantém o "O que é isto?") | modulos/partilha.js:31-44, 86, 101-142 |
| E-CAR-04h | "🏠 Contrato ou escritura de imóvel" → cadastro do bem | botão | O que é isto? | "+ Novo" → Foto, print ou arquivo (porta única; mantém o "O que é isto?") | modulos/partilha.js:31-44, 101-142 |
| E-CAR-04i | "🛡️ Apólice de seguro" → leitura da apólice em Contas fixas | botão | O que é isto? | "+ Novo" → Foto, print ou arquivo (porta única; mantém o "O que é isto?") | modulos/partilha.js:31-44, 101-142 |
| E-CAR-04j | "📄 Outro documento" | botão | O que é isto? | "+ Novo" → Foto, print ou arquivo (porta única; mantém o "O que é isto?") | modulos/partilha.js:31-44 |
| E-CAR-05 | Janela "Ainda não sei ler isto" ("Voltar e escolher o tipo", "Entendi") | janela | O que é isto? › tipo sem leitor | "+ Novo" → Foto, print ou arquivo (porta única; mantém o "O que é isto?") | modulos/partilha.js:46-53 |
| E-CAR-06 | Arquivo .json de posições: vai direto para "Importar posições" | comportamento | 📎 Carregar | "+ Novo" → Foto, print ou arquivo (porta única; mantém o "O que é isto?") | modulos/carregar-doc.js:80-86 |
| E-CAR-07 | Compartilhar do Android (menu Compartilhar do celular → MoneyTRIO): imagem, PDF, CSV, TXT, XML; cai no mesmo "O que é isto?" | entrada | fora do app: Compartilhar › MoneyTRIO | "+ Novo" → Foto, print ou arquivo (porta única; mantém o "O que é isto?") | manifest.json:12-17; sw.js:75-84; modulos/partilha.js:4-7 |

### 2.2 Digitar à mão

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| E-MAN-01 | "+ Novo" → janela "Novo lançamento" / "Editar lançamento" | botão + janela | Lançamentos › cabeçalho; telas vazias; atalho do assistente | Botão único "+ Novo" → Gasto ou entrada à mão (BudgetONE → Lançamentos → Todos → gaveta do lançamento) | index.html:10363, 11370-11504 (título 11379); ação em 29812 |
| E-MAN-01a | Campos: Valor, Data, Grupo, Categoria, Descrição, Apelido (só ao editar), Com que frequência, Como pagou, Em qual cartão + Cobrado na fatura de / Por qual banco, Quem pagou ou recebeu, Para quem é, Observação da conta; salário bruto e líquido quando é Renda › Salário | campos | Novo lançamento | Botão único "+ Novo" → Gasto ou entrada à mão (BudgetONE → Lançamentos → Todos → gaveta do lançamento) | index.html:11370-11504, 11508-11542 |
| E-MAN-01b | Caixas: "Entra no imposto de renda", "★ Renda extraordinária", "★ Favorito", "🚩 Marcar para conferir depois" | campos | Novo lançamento | Botão único "+ Novo" → Gasto ou entrada à mão (BudgetONE → Lançamentos → Todos → gaveta do lançamento) | index.html:11370-11504 |
| E-MAN-01c | "+ Cadastrar cartão" (dentro do campo do cartão) | botão | Novo lançamento | ⚙ → Bancos e contas → Bancos e cartões (atalho dentro do campo continua) | index.html:11508-11542 |
| E-MAN-01d | "Excluir", "Cancelar", "Salvar" | botão | Novo lançamento | Botão único "+ Novo" → Gasto ou entrada à mão (BudgetONE → Lançamentos → Todos → gaveta do lançamento) | index.html:11370-11504 |
| E-MAN-01e | Selo "A confirmar" + "✓ Confirmar como está" / selo "A identificar" / "Falta: …" no topo do lançamento | botão | Novo/Editar lançamento › topo | Botão único "+ Novo" → Gasto ou entrada à mão (BudgetONE → Lançamentos → Todos → gaveta do lançamento) | modulos/lancamento-form.js:64-81, 91, 120-129 |
| E-MAN-01f | "📌 Virar compromisso" | botão | Editar lançamento | Botão único "+ Novo" → Gasto ou entrada à mão (BudgetONE → Lançamentos → Todos → gaveta do lançamento) | modulos/compromisso-de.js:617-620 |
| E-MAN-01g | "🏦 Conta: …" (de qual conta do banco veio; só leitura) | informação | Editar lançamento | Botão único "+ Novo" → Gasto ou entrada à mão (BudgetONE → Lançamentos → Todos → gaveta do lançamento) | modulos/saldo-banco.js:259-262 |
| E-MAN-02 | "💵 Recebi em dinheiro" → janela com Valor (R$), Data, De onde veio, No imposto de renda (Isento / Tributável / Não entra); "Cancelar", "Salvar" | botão + janela | Lançamentos › topo | junta com B-LAN-08 → Botão único "+ Novo" → Recebi em dinheiro | modulos/recebi-dinheiro.js:37, 41-48 |
| E-MAN-03 | "+ Adicionar" → janela "Adicionar" (menu com todos os jeitos de cadastrar conta fixa) | botão + janela | BudgetONE › Contas fixas › cabeçalho | junta com B-CUS-02 a B-CUS-11 → Botão único "+ Novo" → opções de conta | index.html:17839, 17890-17905 |
| E-MAN-03a | "📌 Nova conta fixa" | botão | Contas fixas › + Adicionar | junta com B-CUS-02 a B-CUS-11 → Botão único "+ Novo" → opções de conta | index.html:17893 |
| E-MAN-03b | "✨ Passo a passo" → janela "Começar pelo básico" | botão | Contas fixas › + Adicionar | junta com B-CUS-02 a B-CUS-11 → Botão único "+ Novo" → opções de conta | index.html:17894, 12823-12832 |
| E-MAN-03c | "⬆ Importar de uma planilha" (ver E-ARQ-06) | botão | Contas fixas › + Adicionar | junta com B-CUS-02 a B-CUS-11 → Botão único "+ Novo" → opções de conta | index.html:17895 |
| E-MAN-03d | "💸 Valor a receber (estorno, reembolso)" | botão | Contas fixas › + Adicionar | junta com B-CUS-02 a B-CUS-11 → Botão único "+ Novo" → opções de conta | modulos/a-receber.js:258-260 |
| E-MAN-03e | "📺 Assinatura já paga" | botão | Contas fixas › + Adicionar | junta com B-CUS-02 a B-CUS-11 → Botão único "+ Novo" → opções de conta | modulos/assinaturas.js:148-149 |
| E-MAN-03f | "📄 De um contrato (PDF)" (ver E-ARQ-07) | botão | Contas fixas › + Adicionar | junta com B-CUS-02 a B-CUS-11 → Botão único "+ Novo" → opções de conta | modulos/compromisso-de.js:622-624 |
| E-MAN-03g | "🧾 Chegou um boleto (PDF)" (ver E-ARQ-05) | botão | Contas fixas › + Adicionar | junta com B-CUS-02 a B-CUS-11 → Botão único "+ Novo" → opções de conta | modulos/previsto.js:130-133 |
| E-MAN-03h | "🛡️ Seguro (apólice)" (lê PDF ou foto) | botão | Contas fixas › + Adicionar | junta com B-CUS-02 a B-CUS-11 → Botão único "+ Novo" → opções de conta | modulos/seguros.js:150-153 |
| E-MAN-03i | "🛡️ Seguro, preencher à mão" (Seguradora, Nº da apólice, Nome, Início e Fim da vigência, Prêmio total, Em quantas parcelas; "Excluir", "Cancelar", "Salvar") | botão + janela | Contas fixas › + Adicionar | junta com B-CUS-02 a B-CUS-11 → Botão único "+ Novo" → opções de conta | modulos/seguros.js:96-102, 150-153 |
| E-MAN-03j | "🔁 Transferência agendada no banco" | botão | Contas fixas › + Adicionar | junta com B-CUS-02 a B-CUS-11 → Botão único "+ Novo" → opções de conta | modulos/transf-agendada.js:155-157 |
| E-MAN-04 | "Cadastrar cartão" / "Editar cartão" | janela | campo do cartão no lançamento; Conferência com o banco › "cadastre o dia no cartão" | ⚙ → Bancos e contas → Bancos e cartões | index.html:19550-19559; modulos/saldo-banco.js:228, 269-275 |
| E-MAN-05 | "Cadastrar salário" / "Editar salário" / "Nova renda" ("Excluir", "Cancelar", "Salvar") | janela | BudgetONE › Renda; FiscalONE › Painel (atalho "Cadastrar salário") | junta com B-REN-23 e B-REN-11 → BudgetONE → Renda → Trabalho | index.html:20226, 20297-20299; atalhos em 19227 |
| E-MAN-06 | "Novo benefício" / "Editar benefício" ("+ Benefício" dentro do salário) | janela | Renda › salário › Benefícios desta empresa | BudgetONE → Renda → Benefícios e outras rendas | index.html:20755, 20896-20906 |
| E-MAN-07 | "Novo valor a partir de…" (mudança de salário de um vínculo; "Salvar") | janela | Renda › cartão "Trabalho" › vínculo | junta com B-REN-23 e B-REN-11 → BudgetONE → Renda → Trabalho | modulos/vinculos.js:513-534, 566, 575 |
| E-MAN-08 | "+ Novo lançamento" (InvestifyONE) → janela "Novo lançamento" / "Editar lançamento" | botão + janela | InvestifyONE › Movimentações | junta com I-MOV-11 → InvestifyONE → Carteira → Histórico | index.html:26849, 26857, 26957-26961 |
| E-MAN-09 | "Novo investimento" / "Editar investimento" | janela | InvestifyONE › Carteira | junta com I-CAR-15 → InvestifyONE → Carteira → Posições | index.html:27689-27692 |
| E-MAN-10 | Janela "🏠 Imóveis, carro e outros bens" (escolhe o tipo; depois "Excluir", "Voltar", "Guardar") | janela | Carteira › topo; "O que é isto?" › Contrato ou escritura | junta com I-BEN-04 → BudgetONE → Patrimônio → Bens | modulos/bens.js:57-59, 100-102 |
| E-MAN-11 | "Digitar" (declaração do IR à mão) | botão | FiscalONE › Declarações › cabeçalho | junta com F-DEC-02 → FiscalONE → Documentos e deduções → Declarações | index.html:22816; ação em 30239 |
| E-MAN-12 | "Lançar à mão" (a partir de um print ou de uma foto sem par no banco) | botão | 📥 › Confirmar classificação; janela "Foto de nota ou recibo" | BudgetONE → Lançamentos → A conferir ("Lançar à mão") | modulos/print-colar.js:414-429; modulos/canhotos.js:370-580 |

### 2.3 Foto, print e leitura de papel

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| E-FOT-01 | Janela "Ler nota, cupom ou comprovante" (o antigo "Ler comprovante" / "Escanear") | janela | hoje só por atalho do assistente ("Ler comprovante", "Escanear", "📷 Fotografar um cupom"); não há mais botão no cabeçalho de Lançamentos | junta com E-CAR-03 → "+ Novo" → Foto, print ou arquivo (a janela antiga "Ler nota" deixa de ter porta própria) | index.html:13491-13561 (título 13496); atalhos em 19185, 19215-19232; ações em 29813, 30081-30084 |
| E-FOT-01a | "📷 Tirar foto", "🖼️ Fotos ou PDF" | botão | Ler nota, cupom ou comprovante | junta com E-CAR-03 → "+ Novo" → Foto, print ou arquivo (a janela antiga "Ler nota" deixa de ter porta própria) | index.html:13491-13561 |
| E-FOT-01b | Lista "O que é o papel", caixa "Buscar o nome da loja pelo CNPJ na internet", caixa "🤖 Ler com a IA" | campos | idem | junta com E-CAR-03 → "+ Novo" → Foto, print ou arquivo (a janela antiga "Ler nota" deixa de ter porta própria) | index.html:13491-13561; tipos em 838 |
| E-FOT-01c | "Colar um código ou texto" + "Ler" | botão | idem | junta com E-CAR-03 → "+ Novo" → Foto, print ou arquivo (a janela antiga "Ler nota" deixa de ter porta própria) | index.html:13530 |
| E-FOT-01d | Resultado: "Lançar", "Agendar", ler com a IA, escolher o valor, limpar | botão | idem › resultado | junta com E-CAR-03 → "+ Novo" → Foto, print ou arquivo (a janela antiga "Ler nota" deixa de ter porta própria) | index.html:13624, 13815, 13868-13871, 13925-13928 |
| E-FOT-02 | Janela "Foto de nota ou recibo" (canhotos): 4 blocos — ✅ já está no banco / 🟡 parecido, confirme / ➕ não veio do banco / ❓ Valor em dúvida | janela | Carregar › "Nota, recibo ou conta"; 📥 › Comprovantes › "📷 Foto a ler" | "+ Novo" → Foto, print ou arquivo → resultado da leitura | modulos/canhotos.js:386, 370-580 |
| E-FOT-02a | "Classificar", "✂️ Dividir", "É este", "Lançar à mão", "Esperar o banco", "Usar" (valor), "🔗 Juntar os marcados (é a mesma compra)", "Cadastrar este carro", "Descartar", "Salvar", "Pronto" | botão | Foto de nota ou recibo | "+ Novo" → Foto, print ou arquivo → resultado da leitura | modulos/canhotos.js:370-580 |
| E-FOT-03 | "📋 Colar print" e "🖼️ Escolher arquivo" (botões próprios só na visão da casa; colar com Ctrl+V funciona sempre) | botão | Lançamentos › topo e 📥 › topo (visão da casa) | "+ Novo" → Foto, print ou arquivo ("Colar print" passa a valer para todos) | modulos/print-colar.js:385-388, 405-413 |
| E-FOT-03a | Janela "O que é esta imagem?" (Print do app do banco / Nota, canhoto ou orçamento / Posições de investimento) | janela | depois de colar uma imagem | "+ Novo" → Foto, print ou arquivo ("Colar print" passa a valer para todos) | modulos/print-colar.js:235 |
| E-FOT-03b | Janela "Conferir o print": por item valor, loja, data e hora, banco ou cartão, quem pagou, categoria; "Tirar este item", "Dividir", "Item à mão", caixa de guardar como comprovante, "Cancelar", "Lançar" | janela | depois de ler o print | "+ Novo" → Foto, print ou arquivo ("Colar print" passa a valer para todos) | modulos/print-colar.js:263, 300-384 |
| E-FOT-03c | Bancos que o leitor de print reconhece pelo texto (lista de 14 nomes) | informação | — | "+ Novo" → Foto, print ou arquivo ("Colar print" passa a valer para todos) | modulos/print-colar.js:58-60 |
| E-FOT-04 | "📷 Fotografar cartão" e "🖼️ Imagem ou print do cartão" (lê bandeira, final, validade e emissor; a foto não é guardada) | botão | Cadastrar cartão › topo | ⚙ → Bancos e contas → Bancos e cartões → cadastrar cartão | modulos/cartao-foto.js:139-148 |
| E-FOT-04a | "Abrir esse cartão" (o final já existe) | botão | Cadastrar cartão › aviso da leitura | ⚙ → Bancos e contas → Bancos e cartões → cadastrar cartão | modulos/cartao-foto.js:91-94, 151 |
| E-FOT-04b | Botões "Juntar a: <cartão>" (cartão virtual na mesma fatura) | botão | Cadastrar cartão › aviso da leitura | ⚙ → Bancos e contas → Bancos e cartões → cadastrar cartão | modulos/cartao-foto.js:100-104, 152-160 |
| E-FOT-05 | "📄 Ler holerite (PDF ou foto)" | botão | Renda › Cadastrar salário | BudgetONE → Renda → Trabalho → cadastro de salário | index.html:20244; leitura em 20373 |
| E-FOT-06 | Holerite no passo a passo ("usar este valor") | botão | Começar pelo básico › passo da renda | BudgetONE → Renda → Trabalho → cadastro de salário | index.html:12957-12972 |
| E-FOT-07 | "📷 Ler extrato do vale (foto ou PDF)" | botão | Renda › salário › Novo benefício | BudgetONE → Renda → Benefícios e outras rendas | index.html:20771; leitura em 20818 |
| E-FOT-08 | Recibo do exterior (print ou e-mail) → janela "Recibo × cartão": "Do negócio" / "Da casa", "Não é este lançamento", "Procurar de novo", "Não esperar mais", "Pronto" | janela | Carregar ou print; e-mail lido pelo robô; 📥 › Recibos esperando o cartão | BudgetONE → Lançamentos → A conferir → Recibos esperando o cartão | modulos/recibo-exterior.js:134-142 |

### 2.4 Arquivos e extratos

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| E-ARQ-01 | Janela "Importar arquivo" (BudgetONE): solta ou escolhe CSV · TXT · XML · OFX · XLSX · DOCX · PDF (não lê .xls e .doc antigos) | janela | Carregar › "🏦 Extrato do banco"; atalho do assistente "Importar" | "+ Novo" → Foto, print ou arquivo → Extrato do banco (o que entrou aparece em BudgetONE → Lançamentos → Importações) | index.html:11704-11743 (título 11707), 11745-11789; ação em 29811; atalho em 19217 |
| E-ARQ-01a | Prévia do extrato OFX: novos, repetidos, parecidos, créditos de cartão, pagamento de fatura; "Cadastrar cartão e recalcular"; botão de aplicar | janela | Importar arquivo › prévia | "+ Novo" → Foto, print ou arquivo → Extrato do banco (o que entrou aparece em BudgetONE → Lançamentos → Importações) | index.html:11791-11975 (botões em 11860, 11972); ações em 30195-30196 |
| E-ARQ-01b | Planilha de gastos com cabeçalho Valor · Tipo · Subtipo · Despesa · Periodicidade · Data | formato | Importar arquivo | "+ Novo" → Foto, print ou arquivo → Extrato do banco (o que entrou aparece em BudgetONE → Lançamentos → Importações) | index.html:11745-11789 |
| E-ARQ-02 | Janela "Importar extratos" (InvestifyONE): PDF ou CSV, vários de uma vez | janela | InvestifyONE › lista de documentos pendentes › "Importar"; "Importar mais" / "Importar outro"; atalho do assistente | "+ Novo" → Foto, print ou arquivo → Extrato de investimento (o histórico fica em InvestifyONE → Carteira → Histórico) | index.html:26523-26564 (título 26525); botões em 26726, 26818, 30327; ações em 29809, 30077-30080 |
| E-ARQ-02a | "Cole o texto do extrato aqui" + "Ler o texto colado" | botão | Importar extratos | "+ Novo" → Foto, print ou arquivo → Extrato de investimento (o histórico fica em InvestifyONE → Carteira → Histórico) | index.html:26534-26539 |
| E-ARQ-02b | "O que já sei ler" (lista de corretoras e bancos)  | informação | Importar extratos | "+ Novo" → Foto, print ou arquivo → Extrato de investimento (o histórico fica em InvestifyONE → Carteira → Histórico) | index.html:26542-26552 |
| E-ARQ-02c | "Aplicar ao meu investimento" / "Aplicar os N extratos"; "Cancelar" | botão | Importar extratos › prévia | "+ Novo" → Foto, print ou arquivo → Extrato de investimento (o histórico fica em InvestifyONE → Carteira → Histórico) | index.html:26657-26659 |
| E-ARQ-02d | Janela "Extrato importado" / "N extratos importados" ("Importar mais", "Pronto") | janela | depois de aplicar | "+ Novo" → Foto, print ou arquivo → Extrato de investimento (o histórico fica em InvestifyONE → Carteira → Histórico) | index.html:26718-26727 |
| E-ARQ-02e | Janela "Extratos já importados" ("Importar outro", "Fechar") | janela | ação `ver-extratos` (não confirmei o botão que abre) | "+ Novo" → Foto, print ou arquivo → Extrato de investimento (o histórico fica em InvestifyONE → Carteira → Histórico) | index.html:30311-30330 |
| E-ARQ-02f | "Não tenho" (marca que o investimento não tem extrato) | botão | InvestifyONE › documentos pendentes | "+ Novo" → Foto, print ou arquivo → Extrato de investimento (o histórico fica em InvestifyONE → Carteira → Histórico) | index.html:26819 |
| E-ARQ-03 | Janela "Importar posições" (arquivo .json; "Colar texto", "Ver a prévia"; janela "Colar posições" com "Ler") | janela | Carregar › "📈 Posições de investimento" ou arquivo .json | "+ Novo" → Foto, print ou arquivo → Posições (caem em InvestifyONE → Carteira → Posições) | modulos/importar-posicoes.js:86, 96, 120; modulos/posicoes-texto.js:127-138, 161-164 |
| E-ARQ-04 | "⬆️ Importar extrato do banco da PJ (CSV ou OFX)" → janela "Extrato do banco da PJ: prévia" ("Cancelar", "Importar N") | botão + janela | FiscalONE › PJ › empresa (fim da tela); 📥 › Documentos › "Subir o arquivo" | junta com F-PJ-20 → FiscalONE → Minha empresa (PJ) (pela porta única "+ Novo" → Foto, print ou arquivo) | modulos/pj.js:258; modulos/bs2-extrato.js:182-190, 196-210; modulos/documentos.js:137 |
| E-ARQ-05 | "🧾 Chegou um boleto (PDF)" → janela "Boleto que chegou": Valor (R$), "É de qual vencimento"; "Cancelar", "Salvar"; aviso vermelho se a conta já está em débito automático | botão + janela | Contas fixas › + Adicionar | junta com B-CUS-05 a B-CUS-09 → Botão único "+ Novo" → opções de conta | modulos/previsto.js:93-106, 130-133; modulos/debito-auto.js:1-20, 76-79 |
| E-ARQ-06 | "⬆ Importar compromissos" (planilha Excel ou CSV; lista com caixas e botão de importar) | botão + janela | Contas fixas › + Adicionar › "Importar de uma planilha"; tela vazia do BudgetONE | junta com B-CUS-05 a B-CUS-09 → Botão único "+ Novo" → opções de conta | index.html:10495-10533, 27377; ação em 29969 |
| E-ARQ-07 | "📄 De um contrato (PDF)" → janela "Conferir o que foi lido" ("Criar") | botão + janela | Contas fixas › + Adicionar; tela vazia do BudgetONE | junta com B-CUS-05 a B-CUS-09 → Botão único "+ Novo" → opções de conta | modulos/compromisso-de.js:463-464, 622-637; index.html:10292-10312 |
| E-ARQ-08 | Apólice de seguro (PDF ou foto) | leitura | Contas fixas › + Adicionar › "Seguro (apólice)"; Carregar › "🛡️ Apólice de seguro" | junta com B-CUS-05 a B-CUS-09 → Botão único "+ Novo" → opções de conta | modulos/seguros.js:142, 150-153 |
| E-ARQ-09 | "Importar histórico" → janela "Importar histórico de salários": 1. Carteira de Trabalho (PDF/TXT), 2. Extratos do FGTS (opcional), 3. Holerites (PDF/TXT/foto), 4. Banco e declaração (só conferir); tabela para corrigir; "De quem é este histórico"; "Cancelar", "Gravar N período(s)" | botão + janela | Renda › cartão "Trabalho"; link "Importar e preencher tudo, com o histórico de salários ›" em Cadastrar salário | junta com B-REN-09 → BudgetONE → Renda → Trabalho → Importar histórico | modulos/vinculos.js:524, 578-650 (janela 644, gravar 635); index.html:20294 |
| E-ARQ-10 | Janela "Conferir o extrato do FGTS" (caixa por arquivo; "Cancelar", "Gravar") | janela | Carregar › "💼 Extrato do FGTS" | junta com I-BEN-11 → BudgetONE → Patrimônio → Bens | modulos/fgts.js:126, 100-181 |
| E-ARQ-11 | "📎 Subir NFs (PDF)" → janela "Conferir as notas fiscais" (escolha por arquivo; "Cancelar", "Guardar") | botão + janela | tela "NFs que faltam"; "Pasta do IR" | junta com F-PIR → FiscalONE → Documentos e deduções → Pasta do IR | modulos/nf-ir.js:184-195, 216-236 |
| E-ARQ-12 | Tela "📁 Pasta do IR <ano>": "📎 Subir NFs", "+ Informe de rendimentos", "+ Outro papel"; cada arquivo guardado pode ser baixado | tela | FiscalONE › Deduções › cartão da Pasta do IR | junta com F-PIR → FiscalONE → Documentos e deduções → Pasta do IR | modulos/nf-ir.js:237-261, 365-367 |
| E-ARQ-13 | No lançamento: bloco "🧾 Nota fiscal: aguardando / recebida" ("Recebi a NF", "📎 Anexar PDF", "📄 Ver o PDF", "Não precisa", "Voltar para aguardando") | bloco | Editar lançamento | junta com B-LAN-27 → BudgetONE → Lançamentos → Todos → gaveta do lançamento | modulos/nf-ir.js:336-347 |
| E-ARQ-14 | No lançamento: bloco "🩺 Despesa médica" (Quem foi atendido, Tipo, Profissional, CPF ou CNPJ; "copiar", "📎 Anexar", "Pedi a nota", "Recebi a nota", "A nota foi para outra pessoa", "Não vai ter nota (só recibo)", "Ver", "Voltar para o começo") | bloco | Editar lançamento | junta com B-LAN-27 → BudgetONE → Lançamentos → Todos → gaveta do lançamento | modulos/nf-ir.js:265-287 |
| E-ARQ-15 | Cofre de arquivos da família (onde ficam os PDFs e fotos guardados; sem tela própria) | serviço interno | aparece na Pasta do IR e nos links "📎 arquivo ↗" | BudgetONE → Lançamentos → Importações → Arquivos guardados (os do IR também em FiscalONE → Documentos e deduções → Pasta do IR) | modulos/arquivos.js (cabeçalho) |
| E-ARQ-16 | Fila "envio(s) ao Drive esperando a internet" | serviço | 📥 › Documentos que o app pede | SAI (decisão do dono em 10/Dez/2026) — o MoneyTRIO deixa de mexer no Google Drive da pessoa; os arquivos enviados ficam guardados no próprio app (a fila de envio ao Drive deixa de existir) | modulos/carro-drive.js:128-132 |

### 2.5 Imposto de renda

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| E-IR-01 | Importar a declaração do IR (PDF da declaração e do recibo, arquivo .DEC ou foto) | leitura | FiscalONE › Declarações › 📎 Carregar; atalho do assistente "Importar declaração"; Carregar › "🦁 Declaração do IR" | junta com F-DEC e F-DOC → FiscalONE → Documentos e deduções | index.html:22812-22818, 23043-23050; ação em 30238; atalhos em 19227, 19230; modulos/irpf-dec.js (cabeçalho) |
| E-IR-02 | Janela "Conferir a declaração lida" / "Declaração <ano>" (campos do resumo; "Excluir", "Cancelar", "Salvar") | janela | depois da leitura; ou toque numa declaração da lista | junta com F-DEC e F-DOC → FiscalONE → Documentos e deduções | index.html:22896-22998 (campos em 22846-22862) |
| E-IR-03 | Lista de escolhas ao importar a declaração (bens sem liquidez, restituição, imposto a pagar, carteira, dependentes → Pessoas, fontes pagadoras → Rendas, pagamentos → compromissos), com "Marcar tudo" / "Desmarcar tudo" geral e por seção | bloco | dentro de "Conferir a declaração lida" | junta com F-DEC e F-DOC → FiscalONE → Documentos e deduções | modulos/declaracao-escolhas.js:271-290, 395, 615-616 |
| E-IR-04 | Janela "Deduções: declaração × app" | janela | conferência da declaração | junta com F-DEC e F-DOC → FiscalONE → Documentos e deduções | modulos/declaracao-escolhas.js:570, 585 |
| E-IR-05 | Declaração que chegou pelo robô (📥 › "Ver e confirmar") | entrada | 📥 › Declaração do IR; "Comprovantes a conferir" › bloco Declaração do IR | junta com F-DEC e F-DOC → FiscalONE → Documentos e deduções | modulos/irpf-dec.js:259-271; modulos/comprovantes.js:502-526 |
| E-IR-06 | Tela "Documentos do IR" (chips por ano; lê informes, extrato do plano de saúde, notas e recibos médicos, holerites, financiamento, consórcio, contas no exterior; PDF ou foto) | tela | FiscalONE › Documentos do IR › 📎 Carregar; atalho "Ler documentos" | junta com F-DEC e F-DOC → FiscalONE → Documentos e deduções | index.html:24415-24433; leitura em 24540-24592; ação em 30242 |
| E-IR-06a | "Abrir com a senha" (PDF protegido) | botão | Documentos do IR › janela "Lendo documentos" | junta com F-DEC e F-DOC → FiscalONE → Documentos e deduções | index.html:24588-24591 |
| E-IR-06b | "✍️ Confira N recibo(s)" (toque abre para completar valor ou data) | bloco | Documentos do IR | junta com F-DEC e F-DOC → FiscalONE → Documentos e deduções | index.html:24446-24452 |
| E-IR-06c | "Conferência com a declaração <ano>" (✅ bate · ⚠️ diferente · ➕ fora da declaração · 📭 sem documento · 👤 de outra pessoa) | bloco | Documentos do IR | junta com F-DEC e F-DOC → FiscalONE → Documentos e deduções | index.html:24454-24461 |
| E-IR-06d | "Levar ao BudgetONE" → janela com caixas e "Lançar" | botão + janela | Documentos do IR › Saúde, por pessoa | junta com F-DEC e F-DOC → FiscalONE → Documentos e deduções | index.html:24481, 24677-24688 |
| E-IR-07 | Janela "Colar do e-Processo" | janela | FiscalONE (não confirmei o botão que abre) | junta com F-PRC-09 → FiscalONE → Imposto do ano → Restituição e processos | index.html:23164-23167 |
| E-IR-08 | "Desfazer importação" (cartão "↩️ Importações": por 7 dias, só o que a importação criou ou mudou volta atrás) | botão | InvestifyONE › Carteira › topo | junta com I-CAR-07 → BudgetONE → Lançamentos → Importações | modulos/importacoes.js:87-100, 104, 106-116 |
| E-IR-09 | Janela "Despesas médicas de <ano> (para o IR)" ("📊 Relatório do IR") | janela | tela "NFs que faltam"; 📥 › Documentos | junta com B-NFS-02 → FiscalONE → Documentos e deduções → Notas que faltam | modulos/nf-ir.js:299-313 |

### 2.6 Robô do banco, Open Finance e e-mail

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| E-ROB-01 | Caixa do robô (`money_entrada`): o app abre os pacotes; despesa e receita viram lançamento com origem "robô"; saldo vai para a conferência; transferência, fatura e investimento não viram gasto | entrada automática | sem botão: acontece ao sincronizar | BudgetONE → Lançamentos → Importações (mostra o que o robô trouxe; a regra continua igual) | nuvem.js:1702-1741, 1988-2062 |
| E-ROB-02 | "🔄 Sincronizar com o banco agora" (cartão "🔄 Dados do banco", com "Última entrega do banco: dd/Mmm hh:mm") | botão | Configurações › BudgetONE; também no fim de "Limpar e recarregar" | junta com C-BUD-02 e G-SEG-04b → ⚙ → Bancos e contas → Bancos conectados (Open Finance) — primeiro item do grupo; hoje se chama "Dados do banco" e "robô" (um botão só "Buscar agora") | modulos/sincronizar.js:52, 67-75, 85; nuvem.js:3362-3363 |
| E-ROB-03 | Cartão "🏦 Conferência com o banco" (Conta corrente e poupança / Cartões de crédito / Investimentos) | bloco | BudgetONE › Painel | junta com B-PAI-16 → BudgetONE → Patrimônio → Contas e saldos | modulos/saldo-banco.js:235-251, 257 |
| E-ROB-03a | "ver os lançamentos" (quando há diferença entre banco e app) | botão | Conferência com o banco | junta com B-PAI-16 → BudgetONE → Patrimônio → Contas e saldos | modulos/saldo-banco.js:206-207, 264-268 |
| E-ROB-03b | "cadastre o dia no cartão" | botão | Conferência com o banco | junta com B-PAI-16 → BudgetONE → Patrimônio → Contas e saldos | modulos/saldo-banco.js:228, 269-275 |
| E-ROB-03c | "Ver no InvestifyONE ›" | botão | Conferência com o banco | junta com B-PAI-16 → BudgetONE → Patrimônio → Contas e saldos | modulos/saldo-banco.js:248, 276 |
| E-ROB-03d | "mostrar contas zeradas (N)" | botão | Conferência com o banco | junta com B-PAI-16 → BudgetONE → Patrimônio → Contas e saldos | modulos/saldo-banco.js:240 |
| E-ROB-04 | Cartão "📧 Mandar e-mails para o MoneyTRIO": "+ Adicionar e-mail" (E-mail, De quem é), "Novo código", "Cancelar", "↻ Atualizar", "Tentar de novo", guias por provedor, "⬇️ Baixar filtros do Gmail (.xml)" | bloco | Configurações › parte compartilhada | junta com C-TOD-10 → ⚙ → Bancos e contas → De onde os dados chegam → E-mails | modulos/email-entrada.js:129-159, 174-193 |
| E-ROB-05 | Comprovantes lidos do e-mail pelo robô (ver V-03) | entrada automática | 📥 e Lançamentos › topo | junta com P-GRP-08 → BudgetONE → Lançamentos → A conferir → Comprovantes | modulos/comprovantes.js:1-63 |
| E-ROB-06 | Cartão "🔑 Dados para abrir arquivos com senha" ("Abrir") → tela de senhas de arquivos ("+ Adicionar", tipos, "Cancelar", "Salvar", "Apagar", "Desfazer") | bloco + tela | Configurações | junta com C-TOD-07 → ⚙ → Bancos e contas → De onde os dados chegam → Dados para abrir arquivos com senha | modulos/pistas-pdf.js:98-131; senhas-arquivos.js:120-187 |
| E-ROB-07 | "Documentos que o app pede" (pedidos mensais de arquivo; ver P-GRP-10.1) e cartão "Precisa da sua atenção" | bloco | 📥; BudgetONE › Painel | junta com P-GRP-10.1 → 📥 → Falta documento | modulos/documentos.js:39-70, 99-126 |
| E-ROB-08 | Cartão "🌎 Eventos no exterior (do e-mail)" (só leitura) | bloco | InvestifyONE › Carteira › topo | junta com I-CAR-08 → InvestifyONE → Carteira → Histórico | modulos/invest-exterior.js:28-30 |
| E-ROB-09 | Cartão de "Limpar e recarregar" ("Abrir"; "Baixar o backup"; "Limpar e recarregar") | bloco | Configurações | junta com C-BUD-03 → ⚙ → Dados e backup → Avançado | modulos/limpar-recarregar.js:136, 142, 193, 203 |

### 2.7 Telas e janelas de conferência

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| V-01 | Tela "A confirmar, por origem": "✓ Confirmar todos", "Mudar" | tela | Lançamentos › topo › "revisar por origem ›" | junta com B-CNF → BudgetONE → Lançamentos → A conferir | modulos/origem.js:214-228 |
| V-01a | Chips "A confirmar N" / "A identificar N" (filtram a lista) | filtro | Lançamentos › topo | junta com B-CNF → BudgetONE → Lançamentos → A conferir | modulos/origem.js:235-242 |
| V-01b | Selo "A confirmar" (+ ✓) / "A identificar" na coluna Categoria | botão | Lançamentos › cada linha | junta com B-CNF → BudgetONE → Lançamentos → A conferir | modulos/origem.js:208-213 |
| V-01c | Aviso "Aplicado também a N lançamento(s) da mesma origem · Desfazer" | botão | depois de confirmar ou corrigir | junta com B-CNF → BudgetONE → Lançamentos → A conferir | modulos/origem.js:200-207 |
| V-02 | "🔁 Possíveis repetidos (N)" → janela "Possíveis repetidos": "Juntar", "Não são iguais" (mesmo valor, mesmo sentido, datas até 3 dias) | botão + janela | Lançamentos › topo | junta com B-LAN-10 → BudgetONE → Lançamentos → A conferir → Possíveis repetidos | modulos/repetidos.js:155-168, 197-200 |
| V-03 | "🧾 Comprovantes a conferir (N)" → janela "Comprovantes a conferir": blocos Declaração do IR, "Precisa de você", "Não consegui ler", "Só informação", "N e-mails sem informação (ver)" | botão + janela | Lançamentos › topo | junta com B-LAN-09 → BudgetONE → Lançamentos → A conferir → Comprovantes | modulos/comprovantes.js:502-526, 533-537 |
| V-04 | "Recibos esperando o cartão" e janela "Recibo × cartão" | grupo + janela | 📥 (P-GRP-09) | junta com P-GRP-09 → BudgetONE → Lançamentos → A conferir → Recibos esperando o cartão | modulos/recibo-exterior.js:139-197 |
| V-05 | Cartão "⏳ No cartão, ainda não cobrado" (selos "⏳ Pendente no cartão", "🔒 Caução (valor bloqueado no limite)", "⏳ aguardando o banco (print)"; sem botões) | bloco | Lançamentos › topo | junta com B-LAN-06 → BudgetONE → Lançamentos → A conferir → No cartão, ainda não cobrado | modulos/pre-autorizacao.js:125-134, 139 |
| V-06 | Aviso "🔓 A caução de … foi liberada" | item | 📥 (P-GRP-15.6) | junta com P-GRP-15.6 → BudgetONE → Lançamentos → A conferir → No cartão, ainda não cobrado | modulos/pre-autorizacao.js:140-147 |
| V-07 | Janela "Loja nova: <Loja 1>": Grupo, Categoria, Para quem é; "✂️ Dividir o último", "Não perguntar", "Salvar" | janela | 📥 › Confirmar classificação › "Responder" | BudgetONE → Lançamentos → A conferir → gaveta "Loja nova" | modulos/loja-nova.js:42-56 |
| V-08 | Conferência da fatura: "💳 Conferência: X de Y casados · N só na fatura · N só no banco · ⚠️ encargos · ⚠️ leitura incompleta" (só leitura) | bloco | linha do comprovante (📥 e "Comprovantes a conferir"); detalhe do lançamento do pagamento da fatura | BudgetONE → Lançamentos → A conferir → Faturas do cartão | modulos/fatura-conferencia.js:53-65, 71-75 |
| V-09 | Tela "🧾 NFs que faltam": "📊 Relatório do IR", "📎 Subir NFs (PDF)"; por linha "Recebi", 📎, ✕; etiqueta "🧾 NF aguardando" / "NF ✓" na lista de lançamentos | tela | Lançamentos › topo › cartão "N nota(s) fiscal(is) faltando · ver a lista ›"; Pasta do IR | junta com B-NFS → FiscalONE → Documentos e deduções → Notas que faltam | modulos/nf-ir.js:216-236, 323-328, 349-352 |
| V-10 | "Desfazer importação" (ver E-IR-08) | botão | Carteira › topo › Importações | junta com I-CAR-07 → BudgetONE → Lançamentos → Importações | modulos/importacoes.js:87-116 |
| V-11 | Conferência com o banco (ver E-ROB-03) | bloco | BudgetONE › Painel | junta com B-PAI-16 → BudgetONE → Patrimônio → Contas e saldos | modulos/saldo-banco.js:235-251 |
| V-12 | "Conferência com o banco" dentro do histórico de salários (holerite × banco) | bloco | Renda › Importar histórico de salários | BudgetONE → Renda → Trabalho → Importar histórico | modulos/vinculos.js:628 |
| V-13 | Janela "📋 Conta de outra pessoa" ("Salvar", "Apagar"; lista com "Editar", "Processar") | janela | comprovante › "Não é meu (conta de outra pessoa)"; Configurações | junta com C-TOD-06 → ⚙ → Bancos e contas → De onde os dados chegam → Contas de outras pessoas | modulos/terceiros.js:104-111, 127, 137, 145 |
| V-14 | Janela "Parece repetido" / "Assinatura duplicada?" (ao salvar um lançamento) | janela | ao salvar em Novo lançamento | BudgetONE → Lançamentos → Todos → gaveta do lançamento (aviso ao salvar) | index.html:11006 |
| V-15 | Janela "Isto parece conta fixa" | janela | ao lançar algo que se repete (não confirmei o caminho exato) | junta com B-LAN-25 → BudgetONE → Lançamentos → Todos → gaveta do lançamento → "Virar compromisso" | index.html:28176 |
| V-16 | Prévias antes de gravar: OFX (E-ARQ-01a), print (E-FOT-03b), foto (E-FOT-02), banco da PJ (E-ARQ-04), FGTS (E-ARQ-10), histórico de salários (E-ARQ-09), contrato (E-ARQ-07), boleto (E-ARQ-05), notas fiscais (E-ARQ-11), declaração (E-IR-02) | janelas | ver cada linha | "+ Novo" → Foto, print ou arquivo → prévia antes de gravar | ver cada linha |

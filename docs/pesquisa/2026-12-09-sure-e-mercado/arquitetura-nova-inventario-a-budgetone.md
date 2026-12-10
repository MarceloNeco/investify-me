# Inventário linha a linha — Parte A — BudgetONE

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

**Total desta parte: 300 funções.**


### 0. Peças comuns a várias telas (B-FIL, B-ARQ)


### 0.1 Barra de filtros (Painel, Lançamentos, Renda, Fluxo, Custos → Pontuais)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| B-FIL-01 | Chips de período: mês atual, mês passado, ano atual, últimos 12, últimos 24, tudo + seletor "Ano…" (no celular vira um seletor "Período") | filtro | topo das telas Painel, Lançamentos, Renda, Fluxo e Custos → Gestão → Vencimentos → Pontuais | Seletor de período, um só, no topo da tela | index:12273–12298, 12506–12528 |
| B-FIL-02 | Botão "▾ mais filtros / ▴ menos filtros" | botão | barra de filtros (celular e telas estreitas) | BudgetONE → Lançamentos → Todos (filtros e busca da lista; o mesmo padrão nas outras listas) | index:12529 |
| B-FIL-03 | Busca por texto | filtro | barra de filtros → mais filtros (não aparece no Painel) | BudgetONE → Lançamentos → Todos (filtros e busca da lista; o mesmo padrão nas outras listas) | index:12537–12575 |
| B-FIL-04 | Grupo (chips) e Categoria (chips, só depois de escolher grupo) | filtro | barra de filtros → mais filtros | BudgetONE → Lançamentos → Todos (filtros e busca da lista; o mesmo padrão nas outras listas) | index:12537–12575 |
| B-FIL-05 | "Quem pagou/recebeu" | filtro | barra de filtros → mais filtros | BudgetONE → Lançamentos → Todos (filtros e busca da lista; o mesmo padrão nas outras listas) | index:12537–12575 |
| B-FIL-06 | "Como pagou" | filtro | barra de filtros → mais filtros | BudgetONE → Lançamentos → Todos (filtros e busca da lista; o mesmo padrão nas outras listas) | index:12537–12575 |
| B-FIL-07 | Marcados: ★ Favoritos, 🚩 Para revisar, 🧾 IRPF, A confirmar (N), A identificar (N) | filtro | barra de filtros → mais filtros | BudgetONE → Lançamentos → Todos (filtros e busca da lista; o mesmo padrão nas outras listas) | index:12537–12575 |
| B-FIL-08 | Datas "De / Até" | filtro | barra de filtros → mais filtros | BudgetONE → Lançamentos → Todos (filtros e busca da lista; o mesmo padrão nas outras listas) | index:12537–12575 |
| B-FIL-09 | "limpar tudo" (volta aos últimos 12 meses, sem filtro) | botão | barra de filtros, quando há filtro ligado | BudgetONE → Lançamentos → Todos (filtros e busca da lista; o mesmo padrão nas outras listas) | index:12413, 12583, 30158 |
| B-FIL-10 | Resumo "N de M lançamentos" | lista | rodapé da barra de filtros | BudgetONE → Lançamentos → Todos (filtros e busca da lista; o mesmo padrão nas outras listas) | index:12579 |
| B-FIL-11 | Linha compacta (computador, ≥1024px): busca geral + menus "Quem pagou", "Como pagou", "Marcados" (com "Marcar todos", "Limpar" e busca quando há mais de 8 itens) | filtro | Lançamentos, no computador | BudgetONE → Lançamentos → Todos (filtros e busca da lista; o mesmo padrão nas outras listas) | index:12404–12416 |
| B-FIL-12 | Cabeçalho das colunas (computador): ordenar por Data (↓↑), menu "De / Até", menu "Categoria" em árvore (grupo › categoria), ordenar por Valor | filtro | Lançamentos, no computador, acima da tabela | BudgetONE → Lançamentos → Todos (filtros e busca da lista; o mesmo padrão nas outras listas) | index:12392–12402 |

### 0.2 Carregar arquivos e fotos (entrada única de documentos)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| B-ARQ-01 | Botão "📎 Carregar arquivos e fotos" + "?" (ajuda) | botão | Lançamentos → topo; telas vazias do Painel, Lançamentos e Custos | "+ Novo" → Foto, print ou arquivo (porta única; mantém o "O que é isto?") | carregar-doc.js:41–57; index:10362 |
| B-ARQ-02 | Janela "📎 Carregar arquivos e fotos": área de arrastar/soltar/colar, "📁 Escolher arquivos", "📷 Tirar foto", "📋 Colar" | janela | B-ARQ-01 → janela | "+ Novo" → Foto, print ou arquivo (porta única; mantém o "O que é isto?") | carregar-doc.js:140–150 |
| B-ARQ-03 | Funil "O que é isto?" (o app diz o que o arquivo parece ser e leva ao lugar certo) | janela | B-ARQ-02 → depois de escolher o arquivo | "+ Novo" → Foto, print ou arquivo (porta única; mantém o "O que é isto?") | partilha.js (ponto de entrada em carregar-doc.js:152) |
| B-ARQ-04 | Janela "Foto de nota ou recibo" (4 grupos de resultado; Dividir, Classificar, "É este", "Lançar à mão", "Juntar os marcados", Pronto/Descartar/Salvar) | janela | B-ARQ-02 → foto de nota/recibo | "+ Novo" → Foto, print ou arquivo → resultado da leitura | canhotos.js:386 |

### 1. Painel (B-PAI)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| B-PAI-01 | Tela "Painel" (título + etiqueta do período) | tela | BudgetONE → Painel | BudgetONE → Painel → Este mês | index:10156–10262 |
| B-PAI-02 | Barra de filtros de período (sem busca) — ver B-FIL | filtro | Painel → topo | junta com B-FIL-01 → Seletor de período, um só, no topo da tela | index:10173 |
| B-PAI-03 | Aviso "Os números recentes contam outra história" | cartão | Painel → abaixo dos filtros (só quando os meses recentes destoam) | BudgetONE → Painel → Este mês (aviso ao lado do número principal) | index:10266 |
| B-PAI-04 | Indicador "Entrou por mês" (toque leva à Renda) | botão | Painel → fileira de indicadores | BudgetONE → Painel → Este mês → resumo "Entrou" (toque abre Renda) | index:10177–10186 |
| B-PAI-05 | Indicador "Saiu por mês" (toque leva a Lançamentos) | botão | Painel → fileira de indicadores | BudgetONE → Painel → Este mês → resumo "Saiu" (toque abre Lançamentos) | index:10177–10186 |
| B-PAI-06 | Indicador "Sobrou por mês" (toque leva ao Fluxo; some na visão da casa) | botão | Painel → fileira de indicadores | BudgetONE → Painel → Este mês → resumo "Sobrou" (toque abre Painel → Fluxo) | index:10177–10186 |
| B-PAI-07 | Indicador "Custo de viver" (toque leva a Custos) | botão | Painel → fileira de indicadores | BudgetONE → Painel → Este mês → resumo "Custo de viver" (toque abre Custos) | index:10177–10186 |
| B-PAI-08 | "Precisa da sua atenção": "Parece que teve viagem…" com [Sim, foi viagem] [Não] | cartão | Painel → bloco de atenção (módulo previsao) | junta com P-GRP-11 → 📥 → Avisos; no Painel fica só o atalho "Precisa de você" | previsao.js:281–287, 293 |
| B-PAI-09 | "Precisa da sua atenção": "É renda extraordinária?" com [★ Sim] [Não] | cartão | Painel → bloco de atenção (módulo mes-a-mes) | junta com P-GRP-03.8 → 📥 → Conferir lançamentos; no Painel fica só o atalho "Precisa de você" | mes-a-mes.js:143–149, 160 |
| B-PAI-10 | "Documentos que o app pede": "⬆️ Subir o arquivo", "✓ Já guardei", "📋 Copiar o pedido para o Claude in Chrome", "Lembrar em 7 dias" | cartão | Painel → bloco de atenção (módulo documentos) | junta com P-GRP-10.1 → 📥 → Falta documento; no Painel fica só o atalho "Precisa de você" | documentos.js:103–111, 121 |
| B-PAI-11 | "Precisa da sua atenção": "Parece conta fixa: …" com [Revisar] [Não acompanhar] e "Desfazer" | cartão | Painel → bloco de atenção (módulo contas-mes) | junta com P-GRP-07 → 📥 → A receber e acompanhar; a lista completa fica em BudgetONE → Custos → Compromissos | contas-mes.js:343–344, 436, 440–443, 449 |
| B-PAI-12 | Janela "Revisar: <nome>" (o que é, nome, grupo, categoria, quem paga, dia, janela de dias, valor estimado pela média ou pelo último, empresa/condição, até quando, prévia; Salvar) | janela | B-PAI-11 → "Revisar" | BudgetONE → Custos → Compromissos → gaveta do compromisso ("Revisar conta sugerida") | contas-mes.js:385–413 |
| B-PAI-13 | "Precisa da sua atenção": aviso de conta que vai ficar negativa, com "Já agendei" | cartão | Painel → bloco de atenção (módulo saldo-previsto) | junta com P-GRP-02 → 📥 → Urgente; no Painel fica só o atalho "Precisa de você" | saldo-previsto.js:433–439 |
| B-PAI-14 | "Precisa da sua atenção": valores a receber atrasados, com "✓ Já recebi", "Adiar 15 dias", "Desistir" | cartão | Painel → bloco de atenção (módulo a-receber) | junta com P-GRP-06 → 📥 → A receber e acompanhar; a lista fica em BudgetONE → Custos → A pagar e a receber | a-receber.js:148–150, 261–263 |
| B-PAI-15 | Cartão "📐 Indicadores do mês" (Taxa de poupança, Dívidas e parcelas na renda, Meses de reserva; mês × mês anterior) | cartão | Painel (módulo indicadores) | BudgetONE → Painel → Fluxo → Indicadores do mês | indicadores.js:104, 118 |
| B-PAI-16 | Cartão "🏦 Conferência com o banco" (seções Conta corrente e poupança, Cartões de crédito, Investimentos; "mostrar contas zeradas") | cartão | Painel (módulo saldo-banco) | BudgetONE → Patrimônio → Contas e saldos (é a "Conferência com o banco") | saldo-banco.js:237–250, 257 |
| B-PAI-17 | Link "ver os lançamentos" de uma conta, na Conferência com o banco | botão | B-PAI-16 → linha da conta | BudgetONE → Patrimônio → Contas e saldos (é a "Conferência com o banco") | saldo-banco.js:207 |
| B-PAI-18 | Link "cadastre o dia no cartão", na Conferência com o banco | botão | B-PAI-16 → linha do cartão | BudgetONE → Patrimônio → Contas e saldos (é a "Conferência com o banco") | saldo-banco.js:228 |
| B-PAI-19 | Link "Ver no InvestifyONE ›" | botão | B-PAI-16 → seção Investimentos | BudgetONE → Patrimônio → Contas e saldos (é a "Conferência com o banco") | saldo-banco.js:248 |
| B-PAI-20 | Aviso "💳 Achamos N cartões nas suas faturas: cadastrar" (botão de cadastrar cada cartão achado) | cartão | Painel (módulo cartoes) | junta com C-BUD-04e → ⚙ → Bancos e contas → Bancos e cartões; a pergunta aparece em 📥 → Conferir lançamentos | cartoes.js:367–375 |
| B-PAI-21 | Cartão "Gastos da família" (só na visão da casa) | cartão | Painel, na visão da casa (módulo visao-casa) | BudgetONE → Painel → Este mês (na visão "Só a casa") | visao-casa.js:161, 286 |
| B-PAI-22 | Cartão "Orçamento do mês" (alerta das categorias perto ou acima do limite; barras previsto × gasto por categoria; ✕ tira o limite) | cartão | Painel (módulo orcamento) | BudgetONE → Custos → Orçamento (limites); no Painel fica um resumo que leva para cá | orcamento.js:94, 101, 134 |
| B-PAI-23 | Formulário "Definir limite" (Categoria + Limite por mês) | botão | B-PAI-22 → fim do cartão | BudgetONE → Custos → Orçamento → "Definir limite" | orcamento.js:109–112 |
| B-PAI-24 | Cartão "Projeção do mês" (previsto × realizado, sobra/falta prevista, próximos meses) + botão "📌 Contas fixas" (leva a Custos) | cartão | Painel (módulo orcamento) | BudgetONE → Painel → Este mês (vira o número "ainda dá para gastar"); o detalhe previsto × realizado fica em BudgetONE → Custos → Orçamento | orcamento.js:123–125 |
| B-PAI-25 | Cartão "💳 Dívidas" (ou "💳 Dívidas e consórcios" quando vazio): dívidas agrupadas por bem, barra pago × falta, ⓘ; some na visão da casa | cartão | Painel (módulo dividas; o mesmo cartão aparece no InvestifyONE) | junta com I-DIV → BudgetONE → Patrimônio → Dívidas (um lugar só para dívidas; "+ Dívida" no topo) | dividas.js:493–512, 578 |
| B-PAI-26 | Linha de dívida clicável → formulário "Editar dívida"; botão "+ Dívida" → "Nova dívida" | janela | B-PAI-25 → linha / "+ Dívida" | junta com I-DIV → BudgetONE → Patrimônio → Dívidas (um lugar só para dívidas; "+ Dívida" no topo) | dividas.js:412–431, 436, 486 |
| B-PAI-27 | Botão "📄 Posições do consórcio (CSV)" → prévia "Conferir as cotas" | botão | B-PAI-25 → botões do cartão | junta com I-DIV → BudgetONE → Patrimônio → Dívidas (um lugar só para dívidas; "+ Dívida" no topo) | dividas.js:449–455, 487 |
| B-PAI-28 | Botão "🧾 Fatura do cartão do consórcio" (arquivo) → prévia da fatura; botão "🧾 Fatura <data> · valor · N linhas" abre as linhas | botão | B-PAI-25 → botões do cartão | junta com I-DIV → BudgetONE → Patrimônio → Dívidas (um lugar só para dívidas; "+ Dívida" no topo) | dividas.js:462–476, 480, 488 |
| B-PAI-29 | Cartão "💳 Parcelados no cartão" | cartão | Painel (módulo parcelados) | junta com B-CUS-62 → BudgetONE → Custos → Compromissos → Parcelados no cartão | parcelados.js:93–99, 105 |
| B-PAI-30 | Cartão "📌 Contas fixas do mês" + "Ver todas" (leva a Custos) | cartão | Painel (módulo contas-fixas) | BudgetONE → Custos → A pagar e a receber; no Painel fica o resumo "O que vem por aí" | contas-fixas.js:44–47 |
| B-PAI-31 | Cartão "📉 Saldo previsto da conta" (gráfico por conta) | cartão | Painel (módulo saldo-previsto) | junta com B-CUS-27 → BudgetONE → Custos → A pagar e a receber → Saldo previsto | saldo-previsto.js:385–397, 421 |
| B-PAI-32 | Cartão-atalho "💸 Estornos e reembolsos a receber" (leva à tela A receber) | botão | Painel (módulo a-receber) | junta com B-REC-01 → BudgetONE → Custos → A pagar e a receber → A receber (o cartão-atalho deixa de existir) | a-receber.js:247–249 |
| B-PAI-33 | Cartão-atalho "🍽️ RachAI · rachar a conta…" (leva ao RachAI) | botão | Painel (módulo rachai) | junta com B-RAC-01 → BudgetONE → RachAí (o dono decidiu em 10/Dez/2026: função à parte; no celular, ícone próprio na tela inicial, ao lado dos 3 apps; o lugar dentro do BudgetONE sai do protótipo, com duas versões) | rachai.js:370–371 |
| B-PAI-34 | Cartão "Para onde foi" (rosca + barras por grupo; toque abre grupo → categorias → lançamentos; "Peso na renda"; ⓘ) | gráfico | Painel | BudgetONE → Painel → Este mês → Para onde foi | index:10197–10208 |
| B-PAI-35 | Cartão "Mês a mês" (barras por mês; ⓘ) com seletor "Sobrou na conta / Dia a dia" | gráfico | Painel | BudgetONE → Painel → Fluxo → Mês a mês | index:10211–10230; mes-a-mes.js:104–107 |
| B-PAI-36 | Cartão "Os meses caros do seu ano" (colunas por mês do ano) | gráfico | Painel | BudgetONE → Painel → Futuro → Meses caros do ano | index:10237–10243 |
| B-PAI-37 | Tabela "As dez maiores contas" | lista | Painel → fim da tela | BudgetONE → Painel → Fluxo → As dez maiores contas | index:10248–10260 |
| B-PAI-38 | Tela vazia do Painel: "📎 Carregar arquivos e fotos", "✨ Começar pelo básico" (passo a passo), "+ Novo lançamento" | botão | Painel, sem nenhum lançamento | BudgetONE → Painel → Este mês (tela vazia com 3 caminhos) | index:10291–10327 |

### 2. Lançamentos (B-LAN)


### 2.1 A tela

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| B-LAN-01 | Tela "Lançamentos" | tela | BudgetONE → Lançamentos | BudgetONE → Lançamentos → Todos | index:10347–10426 |
| B-LAN-02 | Botão "📎 Carregar arquivos e fotos" + "?" — ver B-ARQ | botão | Lançamentos → topo | junta com B-ARQ-01 → "+ Novo" → Foto, print ou arquivo | index:10362 |
| B-LAN-03 | Botão "+ Novo" (abre "Novo lançamento") | botão | Lançamentos → topo | Botão único "+ Novo" → Gasto ou entrada à mão | index:10363 |
| B-LAN-04 | Cartão-atalho "🧾 N notas fiscais faltando · ver a lista ›" (leva a NFs que faltam) | botão | Lançamentos → faixa do topo (módulo nf-ir) | junta com B-NFS-01 → FiscalONE → Documentos e deduções → Notas que faltam; o aviso fica em 📥 → Falta documento | nf-ir.js:349–351 |
| B-LAN-05 | Chips "A confirmar N" e "A identificar N" + link "revisar por origem ›" (leva a A confirmar, por origem) | filtro | Lançamentos → faixa do topo (módulo origem) | BudgetONE → Lançamentos → A conferir (por origem, com "confirmar vários") | origem.js:235–241 |
| B-LAN-06 | Cartão "⏳ No cartão, ainda não cobrado" (pré-autorizações) | cartão | Lançamentos → faixa do topo (módulo pre-autorizacao) | BudgetONE → Lançamentos → A conferir → No cartão, ainda não cobrado | pre-autorizacao.js:128, 139 |
| B-LAN-07 | Botões "📋 Colar print" e "🖼️ Escolher arquivo" (só na visão da casa) → janelas "O que é esta imagem?" e "Conferir o print" | botão | Lançamentos → faixa do topo, na visão da casa (módulo print-colar) | junta com B-ARQ-01 → "+ Novo" → Foto, print ou arquivo ("Colar print" passa a valer para todos) | print-colar.js:235–239, 263–269, 386–387, 405 |
| B-LAN-08 | Botão "💵 Recebi em dinheiro" → janela (Valor, Data, De onde veio, No imposto de renda) | botão | Lançamentos → faixa do topo (módulo recebi-dinheiro) | Botão único "+ Novo" → Recebi em dinheiro | recebi-dinheiro.js:23–29, 37 |
| B-LAN-09 | Botão "🧾 Comprovantes a conferir (N)" → janela com grupos, "Ver e confirmar" e "N e-mails sem informação" | botão | Lançamentos → faixa do topo (módulo comprovantes) | BudgetONE → Lançamentos → A conferir → Comprovantes | comprovantes.js:516, 533–536 |
| B-LAN-10 | Botão "🔁 Possíveis repetidos (N)" → janela com [Juntar] [Não são iguais] [Desfazer] [Tirar] [Manter] | botão | Lançamentos → faixa do topo (módulo repetidos) | BudgetONE → Lançamentos → A conferir → Possíveis repetidos | repetidos.js:157, 197–199 |
| B-LAN-11 | Barra de filtros completa (com colunas no computador) — ver B-FIL | filtro | Lançamentos → abaixo da faixa do topo | junta com B-FIL → BudgetONE → Lançamentos → Todos (filtros) | index:10367 |
| B-LAN-12 | Indicadores "Lançamentos", "Entrou", "Saiu", "Foi investir" | cartão | Lançamentos → fileira de indicadores | BudgetONE → Lançamentos → Todos | index:10370–10376 |
| B-LAN-13 | Tabela de lançamentos (Data · Categoria · Descrição · Conta · Valor), 60 por página; toque na linha abre "Editar lançamento" | lista | Lançamentos → tabela | BudgetONE → Lançamentos → Todos | index:10386–10414, 29479 |
| B-LAN-14 | Marcas na linha: 💳 vencimento da fatura, "↪ passou para outra conta", selo IRPF | lista | Lançamentos → linha da tabela | BudgetONE → Lançamentos → Todos | index:10386–10414 |
| B-LAN-15 | Marcas na linha vindas de módulos: "NF aguardando" / "NF ✓"; selo do plano de saúde; ✓ confirmar conta fixa (apelido); "🧾 fatura detalhada"; selo de valor a receber | lista | Lançamentos → linha da tabela (módulos nf-ir, saude, apelido, dividas, a-receber) | BudgetONE → Lançamentos → Todos | nf-ir.js:325–326, 335; saude.js:181; apelido.js:91–93; dividas.js:586; a-receber.js:241 |
| B-LAN-16 | ✓ na categoria: confirmar a categoria sugerida direto na linha | botão | Lançamentos → linha → coluna Categoria (módulo origem) | BudgetONE → Lançamentos → Todos (✓ na linha) e BudgetONE → Lançamentos → A conferir | origem.js:211, 234 |
| B-LAN-17 | Paginador "‹ anterior / próxima ›" | botão | Lançamentos → fim da tabela | BudgetONE → Lançamentos → Todos | index:10416–10422 |
| B-LAN-18 | Cartão "↔ Transferências entre contas" | lista | Lançamentos → fim da tela | BudgetONE → Lançamentos → Todos → filtro "Transferências entre contas" | index:10428–10441 |
| B-LAN-19 | Tela vazia: "📎 Carregar arquivos e fotos", "✨ Começar pelo básico", "+ Novo lançamento" | botão | Lançamentos, sem nenhum lançamento | BudgetONE → Lançamentos → Todos (tela vazia com 3 caminhos) | index:10291–10327 |

### 2.2 Janela "Novo lançamento / Editar lançamento"

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| B-LAN-20 | Janela "Novo lançamento" / "Editar lançamento" (Valor, Data, Grupo, Categoria ou nova, Descrição, Apelido, Com que frequência, Como pagou, Quem pagou/recebeu, Para quem é, Observação da conta) | janela | Lançamentos → "+ Novo" ou toque na linha | BudgetONE → Lançamentos → Todos → gaveta do lançamento (abre de lado; no celular, tela cheia) | index:11370–11500 |
| B-LAN-21 | Bloco "🤖 O robô sugeriu outra coisa" / "é transferência/fatura" com [Usar o do robô] [Manter o meu] | botão | janela do lançamento → topo | BudgetONE → Lançamentos → Todos → gaveta do lançamento | index:11548–11570 |
| B-LAN-22 | "✓ Confirmar como está" + aviso "Falta: …" | botão | janela do lançamento → topo (módulo lancamento-form) | BudgetONE → Lançamentos → Todos → gaveta do lançamento | lancamento-form.js:91, 118 |
| B-LAN-23 | Bloco de salário bruto/líquido (quando é Renda › Salário) | cartão | janela do lançamento → depois da Categoria | BudgetONE → Lançamentos → Todos → gaveta do lançamento | index:20517 |
| B-LAN-24 | Onde pagou: cartão + "Cobrado na fatura de", ou banco; botão "+ Cadastrar cartão" | botão | janela do lançamento → "Como pagou" | BudgetONE → Lançamentos → Todos → gaveta do lançamento | index:11504–11541 |
| B-LAN-25 | Aviso "Isso se repete" com "📌 Cadastrar como compromisso" / "💰 Cadastrar como renda fixa" | botão | janela do lançamento | junta com B-LAN-28 → BudgetONE → Lançamentos → Todos → gaveta do lançamento → "Virar compromisso" | index:21552–21563 |
| B-LAN-26 | Bloco de abatimento (pontos / cashback) | cartão | janela do lançamento | BudgetONE → Lançamentos → Todos → gaveta do lançamento | index:17651 |
| B-LAN-27 | Nota fiscal do lançamento: "Recebi a NF", "📎 Anexar PDF", "📄 Ver o PDF", "Não precisa", "Voltar para aguardando" | botão | janela do lançamento (módulo nf-ir) | BudgetONE → Lançamentos → Todos → gaveta do lançamento → Nota fiscal (a lista das que faltam fica em FiscalONE → Documentos e deduções) | nf-ir.js:336–346 |
| B-LAN-28 | "📌 Virar compromisso" | botão | janela do lançamento (módulo compromisso-de) | BudgetONE → Lançamentos → Todos → gaveta do lançamento | compromisso-de.js:617–619 |
| B-LAN-29 | Linha "🏦 Conta: …" (de que conta do banco veio) | cartão | janela do lançamento (módulo saldo-banco) | BudgetONE → Lançamentos → Todos → gaveta do lançamento | saldo-banco.js:259–261 |
| B-LAN-30 | "É entre contas da família" / "Não é entre contas" | botão | janela do lançamento (módulo valor-exibido) | BudgetONE → Lançamentos → Todos → gaveta do lançamento | valor-exibido.js:102–106 |
| B-LAN-31 | "↩ Pedi estorno disto" (cria um valor a receber) | botão | janela do lançamento (módulo a-receber) | BudgetONE → Lançamentos → Todos → gaveta do lançamento → "Pedi estorno" (cria item em BudgetONE → Custos → A pagar e a receber) | a-receber.js:234–237 |
| B-LAN-32 | "✂️ Dividir" → janela "Dividir: …" (partes, "+ Parte", "↺ Usar a última divisão desta loja", "Desfazer a divisão") | janela | janela do lançamento (módulo dividir) | BudgetONE → Lançamentos → Todos → gaveta do lançamento | dividir.js:134–138, 155–158 |
| B-LAN-33 | Comprovante ligado ao lançamento | cartão | janela do lançamento (módulo comprovantes) | BudgetONE → Lançamentos → Todos → gaveta do lançamento | comprovantes.js:538 |
| B-LAN-34 | "🧾 ver itens (N)" (itens da compra) | botão | janela do lançamento (módulo compra-itens) | BudgetONE → Lançamentos → Todos → gaveta do lançamento | compra-itens.js:114–116 |
| B-LAN-35 | "🧾 serviços desta fatura (N)" | botão | janela do lançamento (módulo conta-servicos) | BudgetONE → Lançamentos → Todos → gaveta do lançamento | conta-servicos.js:114, 151 |
| B-LAN-36 | Consumo da conta (kWh / gás) | cartão | janela do lançamento (módulo consumo) | BudgetONE → Lançamentos → Todos → gaveta do lançamento | consumo.js:93 |
| B-LAN-37 | Consórcio: "Ver as parcelas" / "Ver todos os consórcios" → janelas "Seus consórcios" (filtro Auto / Imóvel / Ambos) e parcelas | janela | janela do lançamento (módulo consorcio) | BudgetONE → Lançamentos → Todos → gaveta do lançamento → Consórcio (a lista de consórcios fica em BudgetONE → Patrimônio → Dívidas) | consorcio.js:76–77, 83, 93, 111 |
| B-LAN-38 | Conferência da fatura do cartão | cartão | janela do lançamento (módulo fatura-conferencia) | BudgetONE → Lançamentos → Todos → gaveta do lançamento → Conferência da fatura (a lista de faturas fica em BudgetONE → Lançamentos → A conferir → Faturas do cartão) | fatura-conferencia.js:64, 71 |
| B-LAN-39 | Detalhe do aluguel recebido | cartão | janela do lançamento (módulo aluguel) | BudgetONE → Lançamentos → Todos → gaveta do lançamento | aluguel.js:70 |
| B-LAN-40 | "✈️ Da viagem: X" + "Tirar da viagem" | botão | janela do lançamento (módulo viagem) | BudgetONE → Lançamentos → Todos → gaveta do lançamento | viagem.js:539–543 |
| B-LAN-41 | Seletor "de qual carro é" | filtro | janela do lançamento (módulo veiculos) | BudgetONE → Lançamentos → Todos → gaveta do lançamento | veiculos.js:232 |
| B-LAN-42 | "Não é material escolar" | botão | janela do lançamento (módulo material-escolar) | BudgetONE → Lançamentos → Todos → gaveta do lançamento | material-escolar.js:272–275 |
| B-LAN-43 | Caixinhas "Entra no imposto de renda", "★ Renda extraordinária", "★ Favorito", "🚩 Marcar para conferir depois" | filtro | janela do lançamento → fim | BudgetONE → Lançamentos → Todos → gaveta do lançamento | index:11370–11500 |
| B-LAN-44 | Botões Excluir / Cancelar / Salvar | botão | janela do lançamento → rodapé | BudgetONE → Lançamentos → Todos → gaveta do lançamento | index:11469–11473 |

### 3. Custos (B-CUS)


### 3.1 Topo e "Adicionar"

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| B-CUS-01 | Tela "Custos" | tela | BudgetONE → Custos | BudgetONE → Custos | index:17828–17882 |
| B-CUS-02 | Botão "+ Adicionar" → janela "Adicionar" | botão | Custos → topo | Botão único "+ Novo" (dentro de Custos já abre nas opções de conta) | index:17840, 17886–17902 |
| B-CUS-03 | "📌 Nova conta fixa" (abre "Novo compromisso") | botão | Custos → "+ Adicionar" | Botão único "+ Novo" → Conta fixa | index:17886–17902 |
| B-CUS-04 | "✨ Passo a passo" (assistente de cadastro inicial) | botão | Custos → "+ Adicionar" | Botão único "+ Novo" → Passo a passo (e na tela vazia) | index:17886–17902, 12735 |
| B-CUS-05 | "⬆ Importar de uma planilha" → janela "⬆ Importar compromissos" (arquivo, prévia com marcação, importar os marcados) | janela | Custos → "+ Adicionar" | Botão único "+ Novo" → Importar contas de uma planilha | index:10461–10566 |
| B-CUS-06 | "📺 Assinatura já paga" → janela "Assinatura já paga" | janela | Custos → "+ Adicionar" (módulo assinaturas) | Botão único "+ Novo" → Assinatura | assinaturas.js:148–149, 183–187 |
| B-CUS-07 | "De um contrato (PDF)" → janela "Conferir o que foi lido" (botão "Criar") | janela | Custos → "+ Adicionar" (módulo compromisso-de) | "+ Novo" → Foto, print ou arquivo (contrato e boleto são tipos de arquivo; caem em BudgetONE → Custos → Compromissos) | compromisso-de.js:463–464, 622–623 |
| B-CUS-08 | "Chegou um boleto (PDF)" → janela "Boleto que chegou" | janela | Custos → "+ Adicionar" (módulo previsto) | "+ Novo" → Foto, print ou arquivo (contrato e boleto são tipos de arquivo; caem em BudgetONE → Custos → Compromissos) | previsto.js:96–104, 130–132 |
| B-CUS-09 | "Seguro (apólice)" e "Seguro, preencher à mão" → formulário "Novo seguro" | janela | Custos → "+ Adicionar" (módulo seguros) | Botão único "+ Novo" → Seguro (à mão) ou "+ Novo" → Foto, print ou arquivo (apólice) | seguros.js:92–102, 108, 150–153 |
| B-CUS-10 | "Valor a receber (estorno, reembolso)" → janela "Valor a receber" | janela | Custos → "+ Adicionar" (módulo a-receber) | Botão único "+ Novo" → Valor a receber | a-receber.js:210–223, 258–259 |
| B-CUS-11 | "Transferência agendada no banco" → janela "Nova transferência agendada no banco" (valor, dia, de/para conta, início, prazo, para que é) | janela | Custos → "+ Adicionar" (módulo transf-agendada) | Botão único "+ Novo" → Transferência agendada | transf-agendada.js:123–135, 155–156 |
| B-CUS-12 | Abas "Gestão de gastos", "Gastos planejados", "Detalhamento" | aba | Custos → abaixo do título | vira as 4 abas de BudgetONE → Custos: A pagar e a receber · Compromissos · Orçamento · Planejados | custos.js:389–393 |
| B-CUS-13 | Tela vazia: "📌 Novo compromisso", "⬆ Importar compromissos", "📄 Compromisso de um contrato (PDF)", "📎 Carregar arquivos e fotos", "+ Novo lançamento" | botão | Custos, sem nenhum compromisso | BudgetONE → Custos (tela vazia com 3 caminhos) | index:10291–10327 |

### 3.2 Aba "Gestão de gastos"

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| B-CUS-14 | Indicadores "Entra todo mês", "Sai todo mês", "Sobrou" (ou convite "Cadastrar renda", que leva à Renda) | cartão | Custos → Gestão → topo | BudgetONE → Custos → Compromissos (resumo do topo; os mesmos números do Painel) | index:17850–17866 |
| B-CUS-15 | Cartão "🗂 Por categoria" com seletor "Este mês / Mês passado / Últimos 12 meses"; linha de grupo clicável abre o Acompanhamento | cartão | Custos → Gestão | BudgetONE → Custos → Orçamento → Por categoria | custos.js:108–127 |
| B-CUS-16 | Cartão "📅 Vencimentos" | cartão | Custos → Gestão (módulo contas-mes) | BudgetONE → Custos → A pagar e a receber → Vencimentos | contas-mes.js:267–330, 448 |
| B-CUS-17 | Link "conferir com os lançamentos" (conciliação) | botão | Vencimentos → cabeçalho | BudgetONE → Custos → A pagar e a receber → Vencimentos | contas-mes.js:286 |
| B-CUS-18 | Seletor "Este mês / Próximos 45 dias" e caixinha "Só pendentes" | filtro | Vencimentos | BudgetONE → Custos → A pagar e a receber → Vencimentos | contas-mes.js:285–330 |
| B-CUS-19 | Menus de filtro "Categoria" (em árvore) e "Conta" | filtro | Vencimentos | BudgetONE → Custos → A pagar e a receber → Vencimentos | contas-mes.js:285–330 |
| B-CUS-20 | Seletor "Contas fixas / Pontuais / Agenda" | aba | Vencimentos | BudgetONE → Custos → A pagar e a receber → Vencimentos | contas-mes.js:285–330 |
| B-CUS-21 | Resumo "Este mês: total · pagas · faltam · atrasadas" + barra; aviso de contas atrasadas | cartão | Vencimentos → Contas fixas | BudgetONE → Custos → A pagar e a receber → Vencimentos | contas-mes.js:285–330 |
| B-CUS-22 | Lista de contas por semana/mês (grupos que abrem e fecham); situação: Paga, Paga com atraso, Atrasada, Vence hoje, A vencer, Débito automático | lista | Vencimentos → Contas fixas | BudgetONE → Custos → A pagar e a receber → Vencimentos | contas-mes.js:68–73, 285–330 |
| B-CUS-23 | Toque na conta → "Editar compromisso"; em conta achada sozinha → janela "✨ <nome>" com [Não é conta fixa] [Editar] | janela | Vencimentos → linha da conta | BudgetONE → Custos → A pagar e a receber → Vencimentos | contas-mes.js:285–330; contas-auto.js:71–75 |
| B-CUS-24 | Janela do vencimento (situação do pagamento, "Valor de verdade, se foi diferente", "Virar lançamento", "Pronto") | janela | Vencimentos / Agenda → um vencimento | BudgetONE → Custos → A pagar e a receber → Vencimentos | index:18066–18095 |
| B-CUS-25 | "Pontuais": filtros com busca, indicadores "Gastos pontuais / Maior deles / Média", tabela com ★ e 🚩 (linha abre o lançamento) | lista | Vencimentos → Pontuais | BudgetONE → Custos → Orçamento → Gastos pontuais | index:18018–18063 |
| B-CUS-26 | "Agenda": calendário do mês; toque no dia abre a janela do dia | gráfico | Vencimentos → Agenda | BudgetONE → Custos → A pagar e a receber → Agenda (calendário com legenda) | index:17907–17925, 28191 |
| B-CUS-27 | Cartão "📉 Saldo previsto das contas" (uma linha por conta, abre o gráfico; aviso "fica negativa"; "ver por quê") | cartão | Custos → Gestão (módulo saldo-previsto) | BudgetONE → Custos → A pagar e a receber → Saldo previsto | saldo-previsto.js:399–412, 421 |
| B-CUS-28 | Link "Já resgatei / já agendei" → formulário valor + data, "Guardar" | botão | Saldo previsto das contas → linha da conta | BudgetONE → Custos → A pagar e a receber → Saldo previsto | saldo-previsto.js:328, 409 |
| B-CUS-29 | Aviso de agendamento a renovar, com botão "Renovei" | cartão | Custos → Gestão → avisos (módulo agendamentos) | BudgetONE → Custos → Compromissos (na linha do compromisso); o aviso fica em 📥 → Avisos | agendamentos.js:81–86 |
| B-CUS-30 | Cartão-atalho "🩺 Cadastre o plano de saúde…" (leva a Plano de saúde) | botão | Custos → Gestão → avisos (módulo saude) | BudgetONE → Custos → Compromissos → Plano de saúde | saude.js:192–194 |
| B-CUS-31 | Avisos de assinatura: "cobrou de novo" com "ok, vi"; renovações; chips "paga até" com ✕ | cartão | Custos → Gestão → avisos (módulo assinaturas) | BudgetONE → Custos → Compromissos → Assinaturas (aviso na linha) | assinaturas.js:135–144 |
| B-CUS-32 | Aviso "Renovar o seguro" + cartão "🛡️ Seguros" (linha abre "Editar seguro") | cartão | Custos → Gestão (módulo seguros) | BudgetONE → Custos → Compromissos → Seguros | seguros.js:92–116, 149 |
| B-CUS-33 | Cartão-atalho "💸 A receber: R$ · N pedidos" (leva a A receber) | botão | Custos → Gestão (módulo a-receber) | junta com B-REC-01 → BudgetONE → Custos → A pagar e a receber → A receber | a-receber.js:253–256 |
| B-CUS-34 | Cartão "🔁 Transferências agendadas no banco" com "Editar" | cartão | Custos → Gestão (módulo transf-agendada) | BudgetONE → Custos → Compromissos → Transferências agendadas | transf-agendada.js:143–148, 159 |
| B-CUS-35 | Frase "🎁 Em <ano> você economizou…" | cartão | Custos → Gestão | BudgetONE → Custos → Compromissos (frase do topo) | index:17872 |
| B-CUS-36 | Aviso "N vencimentos passaram sem você marcar nada" | cartão | Custos → Gestão | BudgetONE → Custos → A pagar e a receber (vira um link; o aviso fica em 📥 → Urgente) | index:17877 |
| B-CUS-37 | Tabela de compromissos (Compromisso · Quando cai · Valor) com ★ favorito e etiqueta "⚠ a confirmar" | lista | Custos → Gestão → lista de compromissos | BudgetONE → Custos → Compromissos | index:17928–17991 |
| B-CUS-38 | Botão "⏭ Rolar para o próximo ano (N)" → janela "Rolar para o próximo ano" | janela | lista de compromissos → cabeçalho | BudgetONE → Custos → Compromissos | index:17974, 11026–11045 |
| B-CUS-39 | Etiquetas na linha: agendamento, assinatura, atalho do consórcio | lista | lista de compromissos → linha (módulos agendamentos, assinaturas, consorcio) | BudgetONE → Custos → Compromissos | agendamentos.js:92; assinaturas.js:155; consorcio.js:106–109 |
| B-CUS-40 | "Parece repetida: juntar?" com [Juntar] [Não é a mesma] | botão | lista de compromissos → linha (módulo juntar-fixas) | BudgetONE → Custos → Compromissos | juntar-fixas.js:44–49 |
| B-CUS-41 | 📋 Dias trabalhados (janela de visitas/dias do mês) | janela | lista de compromissos → linha → 📋 | BudgetONE → Custos → Compromissos | index:18178 |
| B-CUS-42 | ↗ Reajustar o valor (janela de reajuste) | janela | lista de compromissos → linha → ↗ | BudgetONE → Custos → Compromissos | index:18340 |
| B-CUS-43 | ⧉ Clonar, ⏭ Rolar, "editar", "desligar / reativar" | botão | lista de compromissos → linha | BudgetONE → Custos → Compromissos | index:17928–17991 |
| B-CUS-44 | Seção "Desligados" | lista | lista de compromissos → fim | BudgetONE → Custos → Compromissos | index:17928–17991 |
| B-CUS-45 | Cartão "Encontrei N que se repetem" (caixinhas + "Cadastrar os marcados (N)") | cartão | Custos → Gestão → fim | junta com P-GRP-07 → BudgetONE → Custos → Compromissos → "Encontrei N que se repetem" | index:17995–18030 |

### 3.3 Janela "Novo compromisso / Editar compromisso"

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| B-CUS-46 | Janela "Novo compromisso" / "Editar compromisso" (O quê, Valor ou "Valor de um dia", "o valor varia"; em "Mais opções": Grupo, Categoria, frequência, meses, Vale desde/até, Para quem é, Quem paga, Conta de acesso, Cartão ou forma de pagamento, Observação, IR, Avisar) | janela | Custos → "+ Adicionar" → Nova conta fixa; ou "editar" numa linha | BudgetONE → Custos → Compromissos → gaveta do compromisso | index:10673–10800 |
| B-CUS-47 | Rascunho: "Continuar de onde parou" / "Começar do zero" | botão | janela do compromisso → topo | BudgetONE → Custos → Compromissos → gaveta do compromisso | index:10697 |
| B-CUS-48 | "o valor varia": "Usar a média"; opção "usar a época do ano" | botão | janela do compromisso | BudgetONE → Custos → Compromissos → gaveta do compromisso | index:10716, 10822; previsto.js:113 |
| B-CUS-49 | Sugestão automática de categoria/valor com "Usar" | botão | janela do compromisso | BudgetONE → Custos → Compromissos → gaveta do compromisso | index:10840 |
| B-CUS-50 | "+ nova" categoria → janela "Nova categoria" | janela | janela do compromisso → Categoria | BudgetONE → Custos → Compromissos → gaveta do compromisso | index:10730, 11076 |
| B-CUS-51 | "Como paga" + "o agendamento vale até" (ciclo de agendamento no banco) | filtro | janela do compromisso (módulo agendamentos) | BudgetONE → Custos → Compromissos → gaveta do compromisso | agendamentos.js:72, 99 |
| B-CUS-52 | Assinatura: plano mensal/anual, renovação, "não renovar" | filtro | janela do compromisso (módulo assinaturas) | BudgetONE → Custos → Compromissos → gaveta do compromisso | assinaturas.js:122, 162 |
| B-CUS-53 | Limite de alerta de salto de preço da conta | filtro | janela do compromisso (módulo salto-preco) | BudgetONE → Custos → Compromissos → gaveta do compromisso | salto-preco.js:92 |
| B-CUS-54 | "Sai da conta" (de qual conta o dinheiro sai) | filtro | janela do compromisso → detalhes (módulo saldo-previsto) | BudgetONE → Custos → Compromissos → gaveta do compromisso | saldo-previsto.js:423–428 |
| B-CUS-55 | "⧉ Clonar" e "⏭ Rolar para o próximo ano" | botão | janela do compromisso | BudgetONE → Custos → Compromissos → gaveta do compromisso | index:10776–10777 |
| B-CUS-56 | Excluir / Cancelar / "Salvar e copiar" / Salvar | botão | janela do compromisso → rodapé | BudgetONE → Custos → Compromissos → gaveta do compromisso | index:10781–10784 |
| B-CUS-57 | Janela "Parece repetido" / "Assinatura duplicada?" com [Criar mesmo assim] [Atualizar o existente] | janela | ao salvar um compromisso parecido com outro | BudgetONE → Custos → Compromissos → gaveta do compromisso | index:11001–11012 |
| B-CUS-58 | Janela "Já está em débito automático" com "Salvar mesmo assim" | janela | ao salvar um compromisso que já está em débito automático (módulo debito-auto) | BudgetONE → Custos → Compromissos → gaveta do compromisso | debito-auto.js:76–79 |

### 3.4 Aba "Gastos planejados"

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| B-CUS-59 | Cartão "🧾 Impostos do ano" (IPTU por imóvel, IPVA por veículo, total do ano) | cartão | Custos → Gastos planejados | BudgetONE → Custos → Planejados → Impostos do ano (IPTU, IPVA) | custos.js:234–252 |
| B-CUS-60 | Cartão "🧳 Viagens e eventos" (lista de viagens; toque abre o acompanhamento da viagem; "Viagens passadas (N)" recolhido) | cartão | Custos → Gastos planejados | BudgetONE → Custos → Planejados → Viagens e eventos | custos.js:254–279 |
| B-CUS-61 | Botão "+ Nova viagem" → janela "Nova viagem ou evento" (nome, orçamento, sai em/às, volta em/às) | janela | Custos → Gastos planejados → Viagens e eventos | BudgetONE → Custos → Planejados → Viagens e eventos | custos.js:271, 400–417 |
| B-CUS-62 | Cartão "💳 Parcelados no cartão" ("Quanto cai em cada mês") | cartão | Custos → Gastos planejados (módulo parcelados) | BudgetONE → Custos → Compromissos → Parcelados no cartão | custos.js:295; parcelados.js:93–99 |
| B-CUS-63 | Cartão "📚 Material escolar" com "Acompanhar ›" / "Abrir" | cartão | Custos → Gastos planejados | BudgetONE → Custos → Planejados → Material escolar | custos.js:281–294 |

### 3.5 Aba "Detalhamento" e Acompanhamento de um custo

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| B-CUS-64 | Cartão "Veículo" (por tipo de gasto) com "Acompanhar ›" | cartão | Custos → Detalhamento | BudgetONE → Custos → Orçamento → Por assunto (Veículo, Habitação, Dependentes) | custos.js:158–190 |
| B-CUS-65 | Cartão "Habitação" com "Acompanhar ›" | cartão | Custos → Detalhamento | BudgetONE → Custos → Orçamento → Por assunto (Veículo, Habitação, Dependentes) | custos.js:158–190 |
| B-CUS-66 | Cartão "Dependentes" (por pessoa) com "Acompanhar ›" | cartão | Custos → Detalhamento | BudgetONE → Custos → Orçamento → Por assunto (Veículo, Habitação, Dependentes) | custos.js:158–190 |
| B-CUS-67 | Acompanhamento de um custo: "‹ Voltar", "12 meses: total · média", seletor "Últimos 12 meses / Ano atual / Tudo" | tela | Custos → Gestão → Por categoria → um grupo; ou Detalhamento → "Acompanhar ›" | BudgetONE → Custos → Orçamento → Acompanhar um custo | custos.js:309, 331–358 |
| B-CUS-68 | Barras por mês (toque escolhe o mês) + nota do mês acima da média | gráfico | Acompanhamento de um custo | BudgetONE → Custos → Orçamento → Acompanhar um custo | custos.js:331–358 |
| B-CUS-69 | Cartão "⚙ Configurações deste custo" (por categoria: "Todo mês", "Varia um pouco", "Avisar acima de") | cartão | Acompanhamento de um custo | BudgetONE → Custos → Orçamento → Acompanhar um custo | custos.js:310–329 |
| B-CUS-70 | Cartão "Lançamentos de <mês>" | lista | Acompanhamento de um custo | BudgetONE → Custos → Orçamento → Acompanhar um custo | custos.js:331–358 |
| B-CUS-71 | Acompanhamento de viagem: barras por dia, total × orçamento + detalhe da viagem (ver B-VIA) | tela | Custos → Gastos planejados → Viagens e eventos → uma viagem | BudgetONE → Custos → Planejados → Viagens e eventos → uma viagem | custos.js:359–369 |
| B-CUS-72 | Acompanhamento de material escolar: barras por filho + tela do material (ver B-MAT) | tela | Custos → Gastos planejados → Material escolar → "Acompanhar ›" | BudgetONE → Custos → Planejados → Material escolar | custos.js:370–376 |
| B-CUS-73 | Acompanhamento de Veículo: além do padrão, "Meus veículos" e serviços do carro (ver B-CAR) | tela | Custos → Detalhamento → Veículo → "Acompanhar ›" | BudgetONE → Custos → Orçamento → Por assunto → Veículo | custos.js:331–358; veiculos.js:170–176 |

### 4. Renda (B-REN)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| B-REN-01 | Tela "Renda" (+ "N lançamentos desde…") | tela | BudgetONE → Renda | BudgetONE → Renda | index:11119–11201 |
| B-REN-02 | Botão "+ Nova renda" → janela "Nova renda" com chips "Que renda é" | botão | Renda → topo | Botão único "+ Novo" → Renda (e o botão dentro de Renda) | index:11150, 21510–21522 |
| B-REN-03 | Barra de filtros — ver B-FIL | filtro | Renda → topo | junta com B-FIL-01 → Seletor de período, um só, no topo da tela | index:11119–11201 |
| B-REN-04 | Índice de atalhos (rola a tela): 📊 Visão geral, 💼 Trabalho (N), 🏢 Faturamento Empresas (N), 🎫 Benefícios, 🏘️ Outras rendas | aba | Renda → abaixo dos filtros | vira as 3 abas de BudgetONE → Renda: Visão geral · Trabalho · Benefícios e outras rendas | index:11152–11156 |
| B-REN-05 | Indicadores "Entrou por mês", "Saiu por mês", "Sobra" | cartão | Renda → Visão geral | BudgetONE → Renda → Visão geral | index:11163–11169 |
| B-REN-06 | Cartão "De onde vem" (barras por fonte) | gráfico | Renda → Visão geral | BudgetONE → Renda → Visão geral | index:11176 |
| B-REN-07 | Cartão "A renda ao longo do tempo" (linha) | gráfico | Renda → Visão geral | BudgetONE → Renda → Visão geral | index:11184 |
| B-REN-08 | Bloco "Trabalho": indicadores "Cai na conta por mês", "Bruto por mês", "IR na fonte" | cartão | Renda → Trabalho (módulo vinculos) | BudgetONE → Renda → Trabalho | vinculos.js:517–534 |
| B-REN-09 | Botão "Importar histórico" → janela "Importar histórico de salários" (escolher arquivos de carteira de trabalho, FGTS e holerites; "De quem é este histórico"; prévia; "Gravar") | janela | Renda → Trabalho → cabeçalho | BudgetONE → Renda → Trabalho | vinculos.js:524, 604–644 |
| B-REN-10 | Lista de vínculos (abre e fecha) com linha do tempo dos valores | lista | Renda → Trabalho | BudgetONE → Renda → Trabalho | vinculos.js:493 |
| B-REN-11 | "Novo valor a partir de…" → janela de novo valor | janela | Renda → Trabalho → um vínculo aberto | BudgetONE → Renda → Trabalho | vinculos.js:505, 566–575 |
| B-REN-12 | "Editar" (abre o cadastro de salário), "Ver no FiscalONE → PJ", "Encerrar vínculo" | botão | Renda → Trabalho → um vínculo aberto | BudgetONE → Renda → Trabalho | vinculos.js:506–508 |
| B-REN-13 | "Encerrados (N)" | lista | Renda → Trabalho → fim | BudgetONE → Renda → Trabalho | vinculos.js:532 |
| B-REN-14 | Bloco "Faturamento Empresas" (indicadores por empresa) + link "Detalhe no FiscalONE → PJ" | cartão | Renda → Faturamento Empresas (módulo vinculos) | BudgetONE → Renda → Trabalho → Faturamento das empresas (resumo; o detalhe fica em FiscalONE → Minha empresa (PJ)) | vinculos.js:541–558 |
| B-REN-15 | Bloco "Benefícios": indicadores "Em dinheiro por mês", "Economia estimada", "Descontado na folha"; itens clicáveis (editar) | cartão | Renda → Benefícios | BudgetONE → Renda → Benefícios e outras rendas | index:20913–20950 |
| B-REN-16 | Botão "+ Adicionar" (benefício) → janela "Novo benefício" / "Editar benefício" (qual benefício, nome, pendurado no salário de, valor, operadora/plano, cai quando, quem recebe, vale a partir de/até, observação) | janela | Renda → Benefícios | BudgetONE → Renda → Benefícios e outras rendas | index:20741–20800, 20918 |
| B-REN-17 | "📷 Ler extrato do vale (foto ou PDF)" | botão | janela do benefício | BudgetONE → Renda → Benefícios e outras rendas | index:20771 |
| B-REN-18 | Bloco "Outras rendas": indicador "Por mês, hoje" + tabela (linha abre "Editar renda") | lista | Renda → Outras rendas | BudgetONE → Renda → Benefícios e outras rendas | index:21525–21549 |
| B-REN-19 | Botão "+ Nova renda" (do bloco) | botão | Renda → Outras rendas | BudgetONE → Renda → Benefícios e outras rendas | index:21531 |
| B-REN-20 | Links "ver nos lançamentos" e "lançar uma entrada avulsa" | botão | Renda → Outras rendas → rodapé | BudgetONE → Renda → Benefícios e outras rendas | index:21546–21547 |
| B-REN-21 | Janela "Nova renda" (escolha do tipo): salário CLT / pró-labore / PJ abrem o cadastro de salário; "lucros" mostra texto + "Abrir o Cofre da empresa" | janela | Renda → "+ Nova renda" | BudgetONE → Renda → janela "Nova renda" | index:21510–21522 |
| B-REN-22 | Janela "Nova renda" / "Editar renda" (que renda é, nome, de quem/de onde, quem recebe, valor, cai em qual banco, recebe quando, desde/até, IR, observação; Excluir/Cancelar/Salvar) | janela | Renda → "+ Nova renda" → tipo; ou linha em Outras rendas | BudgetONE → Renda → janela "Nova renda" | index:21369–21432 |
| B-REN-23 | Janela "Cadastrar salário" / "Editar salário" (quem recebe, quem paga, tipo, valor bruto/líquido, calcular descontos, dependentes, outros descontos, vale a partir de/até/sem fim, cai na conta; Excluir/Cancelar/Salvar) | janela | Renda → "+ Nova renda" → salário; ou Trabalho → "Editar"; ou tela vazia → "💰 Cadastrar salário" | BudgetONE → Renda → Trabalho → cadastro de salário (o único do app) | index:20220–20300 |
| B-REN-24 | "📄 Ler holerite (PDF ou foto)" | botão | janela do salário | BudgetONE → Renda → Trabalho → cadastro de salário (o único do app) | index:20244 |
| B-REN-25 | Link "Importar e preencher tudo, com o histórico de salários ›" | botão | janela do salário | BudgetONE → Renda → Trabalho → cadastro de salário (o único do app) | index:20294 |
| B-REN-26 | Conflito ao salvar salário: "Substituir" / "Complementar" | janela | janela do salário → Salvar, quando já existe salário no período | BudgetONE → Renda → Trabalho → cadastro de salário (o único do app) | index:20452–20455 |
| B-REN-27 | Tela vazia: "💰 Cadastrar salário", "➕ Nova renda", "🛒 Benefício" | botão | Renda, sem nenhuma renda | BudgetONE → Renda (tela vazia com 3 caminhos) | index:10291–10327 |

### 5. Fluxo (B-FLU)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| B-FLU-01 | Tela "Fluxo" | tela | BudgetONE → Fluxo | BudgetONE → Painel → Fluxo | index:12621–12713 |
| B-FLU-02 | Barra de filtros — ver B-FIL | filtro | Fluxo → topo | junta com B-FIL-01 → Seletor de período, um só, no topo da tela | index:12621–12713 |
| B-FLU-03 | Aviso "A renda começa depois das despesas" | cartão | Fluxo → abaixo dos filtros (só quando acontece) | BudgetONE → Painel → Fluxo | index:12637 |
| B-FLU-04 | Indicadores "Patrimônio de hoje", "Variação do patrimônio no período", "Sobrou no período", "Foi para investimento" (na visão da casa: "Entrou" / "Gastou no período") | cartão | Fluxo → fileira de indicadores | BudgetONE → Patrimônio → Resumo (o patrimônio sai do Fluxo; "Sobrou no período" continua em BudgetONE → Painel → Fluxo) | index:12661–12676 |
| B-FLU-05 | Aviso "Falta a carteira ou os saldos" | cartão | Fluxo (só quando falta dado) | BudgetONE → Patrimônio → Resumo (o patrimônio sai do Fluxo; "Sobrou no período" continua em BudgetONE → Painel → Fluxo) | index:12678 |
| B-FLU-06 | Cartão "O que você tem, e o que entra e sai" (gráfico de patrimônio com entradas e saídas; ⓘ) | gráfico | Fluxo | BudgetONE → Patrimônio → Resumo → Evolução | index:12683–12693 |
| B-FLU-07 | Seletor "Bruto · Líquido" do patrimônio (só quando há dívida cadastrada) | filtro | Fluxo → cartão do gráfico (módulo patrimonio-mes) | BudgetONE → Patrimônio → Resumo → Evolução | patrimonio-mes.js:104–110 |
| B-FLU-08 | Tabela por ano: Entrou · Saiu · Investiu · Sobrou | lista | Fluxo | BudgetONE → Painel → Fluxo → Por ano | index:12703–12714 |
| B-FLU-09 | Cartão "Por categoria" (previsto × realizado) | cartão | Fluxo → fim da tela (módulo fluxo-categorias) | junta com B-CUS-15 → BudgetONE → Custos → Orçamento → Por categoria (previsto × realizado) | fluxo-categorias.js:145–160, 163 |
| B-FLU-10 | Chips "Este mês / Últimos 6 meses" | filtro | Fluxo → Por categoria | junta com B-CUS-15 → BudgetONE → Custos → Orçamento → Por categoria (previsto × realizado) | fluxo-categorias.js:97 |
| B-FLU-11 | Chips "Mostrar: todas · só as que passaram · escolher categorias…" + lista "Categorias que aparecem" (caixinhas) | filtro | Fluxo → Por categoria | junta com B-CUS-15 → BudgetONE → Custos → Orçamento → Por categoria (previsto × realizado) | fluxo-categorias.js:98–104 |
| B-FLU-12 | Grupos que abrem e fecham; célula clicável abre os lançamentos da categoria no mês | lista | Fluxo → Por categoria | junta com B-CUS-15 → BudgetONE → Custos → Orçamento → Por categoria (previsto × realizado) | fluxo-categorias.js:109, 126 |
| B-FLU-13 | ⓘ "De onde vem o previsto", com "Virou conta fixa? Cadastrar" e "Definir limite" | botão | Fluxo → Por categoria → ⓘ de uma categoria | junta com B-CUS-15 → BudgetONE → Custos → Orçamento → Por categoria (previsto × realizado) | fluxo-categorias.js:60–62 |

### 6. Projeção (B-PRO)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| B-PRO-01 | Tela "Projeção" | tela | BudgetONE → Projeção | BudgetONE → Painel → Futuro → Projeção | index:11208–11323 |
| B-PRO-02 | Seletor de horizonte: 3 / 5 / 10 / 20 anos | filtro | Projeção → topo | BudgetONE → Painel → Futuro → Projeção | index:11223 |
| B-PRO-03 | Seletor "por mês / por ano" | filtro | Projeção → topo | BudgetONE → Painel → Futuro → Projeção | index:11224 |
| B-PRO-04 | Indicadores "Custa hoje", "Em 12 meses", "Em N anos" | cartão | Projeção | BudgetONE → Painel → Futuro → Projeção | index:11237–11240 |
| B-PRO-05 | Tabela por grupo (IPCA 12m · Hoje · ano parcial · anos); grupo abre as categorias | lista | Projeção | BudgetONE → Painel → Futuro → Projeção | index:11208–11323 |
| B-PRO-06 | Linha "💳 Parcelas de dívidas" com ⓘ e link "Mudar a correção em Carteira → Dívidas" | botão | Projeção → tabela | BudgetONE → Painel → Futuro → Projeção (o link passa a apontar para BudgetONE → Patrimônio → Dívidas) | index:11297 |
| B-PRO-07 | Botões "ver todos os anos / menos anos" e, no celular, "mais colunas / menos colunas" | botão | Projeção → abaixo da tabela | BudgetONE → Painel → Futuro → Projeção | index:11301–11302 |
| B-PRO-08 | Caixa "A sua cesta corre acima/abaixo do IPCA cheio" | cartão | Projeção | BudgetONE → Painel → Futuro → Projeção | index:11306 |
| B-PRO-09 | Cartão "Quanto tempo a carteira aguenta" ("Patrimônio de hoje", "No padrão de vida atual", "Só com o essencial"; ⓘ) | cartão | Projeção | BudgetONE → Patrimônio → Resumo → "Quanto tempo dura" (uma resposta só) | index:11312–11327 |
| B-PRO-10 | Nota das séries de inflação usadas | cartão | Projeção → fim | BudgetONE → Painel → Futuro → Projeção | index:11312–11327 |
| B-PRO-11 | Tela vazia "Quanto a mesma vida vai custar" | tela | Projeção, sem dados | BudgetONE → Painel → Futuro → Projeção | index:11228 |

### 7. Preços (B-PRE)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| B-PRE-01 | Tela "Preços" | tela | BudgetONE → Preços | BudgetONE → Painel → Futuro → Preços | index:11329–11364 |
| B-PRE-02 | Botão "+ Anotar preço" → janela "Anotar preço" (o que é, preço, unidade, quando, onde) | janela | Preços → topo | BudgetONE → Painel → Futuro → Preços; também em Botão único "+ Novo" → Anotar preço | index:11333, 11646–11662 |
| B-PRE-03 | Caixa "Para que serve" | cartão | Preços | BudgetONE → Painel → Futuro → Preços | index:11329–11364 |
| B-PRE-04 | Tabela Item · último preço · variação · ao ano · registros | lista | Preços | BudgetONE → Painel → Futuro → Preços | index:11329–11364 |
| B-PRE-05 | Toque no item → janela com a história do preço ("Primeiro registro", "Último", "Subiu"; botão de anotar novo; Fechar) | janela | Preços → linha da tabela | BudgetONE → Painel → Futuro → Preços | index:11676 |

### 8. RachAI (B-RAC)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| B-RAC-01 | Tela "RachAI" com abas "🍽️ Mesas" e "🧳 Viagens" | aba | BudgetONE → RachAI (ou Painel → cartão "RachAI") | BudgetONE → RachAí (o dono decidiu em 10/Dez/2026: função à parte; no celular, ícone próprio na tela inicial, ao lado dos 3 apps; o lugar dentro do BudgetONE sai do protótipo, com duas versões) | rachai.js:160–310, 270–271 |
| B-RAC-02 | "➕ Nova mesa" + lista de mesas (toque abre) | lista | RachAI → Mesas | BudgetONE → RachAí (o dono decidiu em 10/Dez/2026: função à parte; no celular, ícone próprio na tela inicial, ao lado dos 3 apps; o lugar dentro do BudgetONE sai do protótipo, com duas versões) | rachai.js:167–168 |
| B-RAC-03 | Mesa: "← Mesas"; campos Nome, Local, Data, Link do cardápio, "Da casa" | tela | RachAI → Mesas → uma mesa | BudgetONE → RachAí (o dono decidiu em 10/Dez/2026: função à parte; no celular, ícone próprio na tela inicial, ao lado dos 3 apps; o lugar dentro do BudgetONE sai do protótipo, com duas versões) | rachai.js:174–180 |
| B-RAC-04 | Cartão "👥 Pessoas" ("+ Pessoa", 🏠 pessoa da casa, 🍺 não bebe, ✕ tirar) | cartão | RachAI → uma mesa | BudgetONE → RachAí (o dono decidiu em 10/Dez/2026: função à parte; no celular, ícone próprio na tela inicial, ao lado dos 3 apps; o lugar dentro do BudgetONE sai do protótipo, com duas versões) | rachai.js:182–188 |
| B-RAC-05 | Cartão "🧾 O que foi pedido": "📷 Cardápio por foto", itens (🍺 bebida alcoólica, ✕, −/+ por pessoa, "÷ dividir entre…", "Todos"), "+ Item" | cartão | RachAI → uma mesa | BudgetONE → RachAí (o dono decidiu em 10/Dez/2026: função à parte; no celular, ícone próprio na tela inicial, ao lado dos 3 apps; o lugar dentro do BudgetONE sai do protótipo, com duas versões) | rachai.js:191–206 |
| B-RAC-06 | Taxas: Serviço %, Couvert, Gorjeta | filtro | RachAI → uma mesa | BudgetONE → RachAí (o dono decidiu em 10/Dez/2026: função à parte; no celular, ícone próprio na tela inicial, ao lado dos 3 apps; o lugar dentro do BudgetONE sai do protótipo, com duas versões) | rachai.js:208–210 |
| B-RAC-07 | "💳 Quem pagou" + "Um pagou tudo…" | cartão | RachAI → uma mesa | BudgetONE → RachAí (o dono decidiu em 10/Dez/2026: função à parte; no celular, ícone próprio na tela inicial, ao lado dos 3 apps; o lugar dentro do BudgetONE sai do protótipo, com duas versões) | rachai.js:211–213 |
| B-RAC-08 | Cartão "✅ Fechamento" + "💸 Quem paga para quem (N Pix)" | cartão | RachAI → uma mesa | BudgetONE → RachAí (o dono decidiu em 10/Dez/2026: função à parte; no celular, ícone próprio na tela inicial, ao lado dos 3 apps; o lugar dentro do BudgetONE sai do protótipo, com duas versões) | rachai.js:215–219 |
| B-RAC-09 | Botões "📷 Conferir a conta do bar", "📤 Compartilhar", "🏠 Lançar a parte da família" | botão | RachAI → uma mesa → fim | BudgetONE → RachAí (o dono decidiu em 10/Dez/2026: função à parte; no celular, ícone próprio na tela inicial, ao lado dos 3 apps; o lugar dentro do BudgetONE sai do protótipo, com duas versões) | rachai.js:220–221 |
| B-RAC-10 | "➕ Nova viagem" + lista de viagens (toque abre) | lista | RachAI → Viagens | BudgetONE → RachAí (o dono decidiu em 10/Dez/2026: função à parte; no celular, ícone próprio na tela inicial, ao lado dos 3 apps; o lugar dentro do BudgetONE sai do protótipo, com duas versões) | rachai.js:275–276 |
| B-RAC-11 | Viagem: "← Viagens"; campos Nome, Ida, Volta, Peso da criança, Roteiro, "Da casa" | tela | RachAI → Viagens → uma viagem | BudgetONE → RachAí (o dono decidiu em 10/Dez/2026: função à parte; no celular, ícone próprio na tela inicial, ao lado dos 3 apps; o lugar dentro do BudgetONE sai do protótipo, com duas versões) | rachai.js:282–288 |
| B-RAC-12 | Cartão "👨‍👩‍👧 Quem vai" ("+ Participante", ✕) | cartão | RachAI → uma viagem | BudgetONE → RachAí (o dono decidiu em 10/Dez/2026: função à parte; no celular, ícone próprio na tela inicial, ao lado dos 3 apps; o lugar dentro do BudgetONE sai do protótipo, com duas versões) | rachai.js:289–295 |
| B-RAC-13 | Cartão "💰 Custos" ("+ Custo", regra de divisão, "só alguns", ✕) | cartão | RachAI → uma viagem | BudgetONE → RachAí (o dono decidiu em 10/Dez/2026: função à parte; no celular, ícone próprio na tela inicial, ao lado dos 3 apps; o lugar dentro do BudgetONE sai do protótipo, com duas versões) | rachai.js:296–303 |
| B-RAC-14 | Cartão "✅ Rateio" + "Quem paga para quem" | cartão | RachAI → uma viagem | BudgetONE → RachAí (o dono decidiu em 10/Dez/2026: função à parte; no celular, ícone próprio na tela inicial, ao lado dos 3 apps; o lugar dentro do BudgetONE sai do protótipo, com duas versões) | rachai.js:304–307 |
| B-RAC-15 | Botão "🧳 Pôr a parte da família nos Gastos planejados" / "Atualizar" | botão | RachAI → uma viagem → fim | BudgetONE → RachAí (o dono decidiu em 10/Dez/2026: função à parte; no celular, ícone próprio na tela inicial, ao lado dos 3 apps; o lugar dentro do BudgetONE sai do protótipo, com duas versões) | rachai.js:308 |
| B-RAC-16 | Cartão "🧳 Viagens do RachAI" para os Gastos planejados (registrado, mas a aba não chama esse ponto — ver Dúvidas) | cartão | previsto para Custos → Gastos planejados | junta com B-CUS-60 → BudgetONE → Custos → Planejados → Viagens e eventos (hoje este cartão não aparece em lugar nenhum) | rachai.js:363–367 |

### 9. Viagens (B-VIA) (fora do menu)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| B-VIA-01 | Tela "✈️ Viagens" (lista) com "+ Nova viagem" e cartões de viagem | tela | tela própria fora do menu (acesso direto incerto — ver Dúvidas) | junta com B-CUS-60 → BudgetONE → Custos → Planejados → Viagens e eventos (uma lista só de viagens) | viagem.js:458–468 |
| B-VIA-02 | Detalhe da viagem: "✏️ Editar" e "🧳 Rateio no RachAI" | botão | Custos → Gastos planejados → Viagens e eventos → uma viagem | BudgetONE → Custos → Planejados → Viagens e eventos → uma viagem | viagem.js:421–429 |
| B-VIA-03 | Cartão "Gastos da viagem (N)" com "Tirar da viagem" | lista | detalhe da viagem | BudgetONE → Custos → Planejados → Viagens e eventos → uma viagem | viagem.js:439 |
| B-VIA-04 | Cartão "Parece desta viagem: pôr? (N)" com ✅ É da viagem / ❌ Não é / ✂️ Parte (+ Dividir) e "✅ Confirmar todos os sugeridos" | cartão | detalhe da viagem | BudgetONE → Custos → Planejados → Viagens e eventos → uma viagem | viagem.js:409–411, 443 |
| B-VIA-05 | Cartão "Resumo da viagem" (total, por dia, por pessoa, previsto × realizado, antes/durante/depois, combustível estimado, pendente, a receber, RachAI; blocos Por categoria / Por dia / Por pessoa / Por cartão) | cartão | detalhe da viagem | BudgetONE → Custos → Planejados → Viagens e eventos → uma viagem | viagem.js:445–455 |
| B-VIA-06 | Janela "Nova viagem" / "Editar viagem" (nome, destinos, início/fim, como foi, hora de saída/volta, orçamento, hotel, link do roteiro, viagem no RachAI, quem foi, cartões e contas, "Viagem da casa"; Apagar/Salvar) | janela | detalhe da viagem → "✏️ Editar"; lista → "+ Nova viagem" | BudgetONE → Custos → Planejados → Viagens e eventos → uma viagem | viagem.js:472–496 |
| B-VIA-07 | Marca "✈️ Da viagem: X" + "Tirar da viagem" no lançamento (mesma função de B-LAN-40) | botão | janela do lançamento | junta com B-LAN-40 → BudgetONE → Lançamentos → Todos → gaveta do lançamento | viagem.js:539–543 |
| B-VIA-08 | ✈️ no mês com viagem, no gráfico "Mês a mês" do Painel | gráfico | Painel → Mês a mês | BudgetONE → Painel → Fluxo → Mês a mês (marca de viagem) | mes-a-mes.js:100–112 |

### 10. Carro (B-CAR) (fora do menu)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| B-CAR-01 | Tela "🚗 Quanto o carro custa" | tela | tela própria fora do menu (acesso direto incerto — ver Dúvidas) | junta com B-CUS-73 → BudgetONE → Custos → Orçamento → Por assunto → Veículo | veiculos.js:178–230 |
| B-CAR-02 | Cartão "Meus veículos" (apelido, "Não tenho mais", pasta do carro no Drive, campo de apelido + "+ Adicionar") | cartão | Custos → Detalhamento → Veículo → "Acompanhar ›" | junta com I-BEN-06 → BudgetONE → Patrimônio → Bens (cadastro do veículo, um só; a "pasta do carro no Drive" sai, por decisão do dono em 10/Dez/2026); o custo fica em BudgetONE → Custos → Orçamento → Por assunto → Veículo | veiculos.js:170–176 |
| B-CAR-03 | Seletor de carro e de mês (‹ ›) | filtro | tela do carro | BudgetONE → Custos → Orçamento → Por assunto → Veículo | veiculos.js:188 |
| B-CAR-04 | Relatório do mês em blocos "Ter", "Usar", "Manutenção", "Outros" | cartão | tela do carro | BudgetONE → Custos → Orçamento → Por assunto → Veículo | veiculos.js:178–230 |
| B-CAR-05 | "Serviços parcelados" (com 📄 documento do serviço) | lista | tela do carro; e Acompanhamento de Veículo | BudgetONE → Custos → Orçamento → Por assunto → Veículo | veiculos.js:178–230 |
| B-CAR-06 | "O que foi pago no mês" e "Últimos 12 meses … média" | lista | tela do carro | BudgetONE → Custos → Orçamento → Por assunto → Veículo | veiculos.js:178–230 |
| B-CAR-07 | Seletor "de qual carro é" no lançamento (mesma função de B-LAN-41) | filtro | janela do lançamento | junta com B-LAN-41 → BudgetONE → Lançamentos → Todos → gaveta do lançamento | veiculos.js:232 |

### 11. Material escolar (B-MAT) (fora do menu)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| B-MAT-01 | Tela "📚 Material escolar" (lista) com "+ Material escolar <ano>" e cartões por ano | tela | Custos → Gastos planejados → Material escolar → "Acompanhar ›" / "Abrir" | BudgetONE → Custos → Planejados → Material escolar | material-escolar.js:205–232 |
| B-MAT-02 | Detalhe: "← Material escolar" e "✏️ Editar" | botão | Material escolar → um ano | BudgetONE → Custos → Planejados → Material escolar | material-escolar.js:205–209 |
| B-MAT-03 | Cartão "Compras do material: confirme (N)" com ✅ É material / ❌ Não é / ✂️ Parte | cartão | Material escolar → um ano | BudgetONE → Custos → Planejados → Material escolar | material-escolar.js:196–198 |
| B-MAT-04 | Cartão "Resumo" + "As compras" (com "tirar") | lista | Material escolar → um ano | BudgetONE → Custos → Planejados → Material escolar | material-escolar.js:220 |
| B-MAT-05 | Janela do material (ano letivo, nome, de, até, filhos; Salvar) | janela | Material escolar → "+ Material escolar <ano>" ou "✏️ Editar" | BudgetONE → Custos → Planejados → Material escolar | material-escolar.js:239–247 |
| B-MAT-06 | "Não é material escolar" no lançamento (mesma função de B-LAN-42) | botão | janela do lançamento | junta com B-LAN-42 → BudgetONE → Lançamentos → Todos → gaveta do lançamento | material-escolar.js:272–275 |

### 12. Deslocamentos (B-DES) (fora do menu, tela antiga)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| B-DES-01 | Tela "Deslocamentos" | tela | tela própria fora do menu (acesso incerto — ver Dúvidas) | SAI (decisão do dono em 10/Dez/2026) — a tela Deslocamentos sai; o custo do carro continua em BudgetONE → Custos → Orçamento → Por assunto → Veículo | index:21099–21165 |
| B-DES-02 | Botões "+ Lugar" e "+ Trajeto" | botão | Deslocamentos → topo | SAI (decisão do dono em 10/Dez/2026) — a tela Deslocamentos sai; o custo do carro continua em BudgetONE → Custos → Orçamento → Por assunto → Veículo | index:21099–21165 |
| B-DES-03 | Indicadores "Combustível por mês", "Pedágios", "App/táxi", "Ônibus e metrô" | cartão | Deslocamentos | SAI (decisão do dono em 10/Dez/2026) — a tela Deslocamentos sai; o custo do carro continua em BudgetONE → Custos → Orçamento → Por assunto → Veículo | index:21099–21165 |
| B-DES-04 | Cartão "🚗 O carro e os preços" | cartão | Deslocamentos | SAI (decisão do dono em 10/Dez/2026) — a tela Deslocamentos sai; o custo do carro continua em BudgetONE → Custos → Orçamento → Por assunto → Veículo | index:21099–21165 |
| B-DES-05 | Cartão "📍 Lugares" | lista | Deslocamentos | SAI (decisão do dono em 10/Dez/2026) — a tela Deslocamentos sai; o custo do carro continua em BudgetONE → Custos → Orçamento → Por assunto → Veículo | index:21099–21165 |
| B-DES-06 | Cartão "🧭 Trajetos" com "Lançar como custo fixo" | lista | Deslocamentos | SAI (decisão do dono em 10/Dez/2026) — a tela Deslocamentos sai; o custo do carro continua em BudgetONE → Custos → Orçamento → Por assunto → Veículo | index:21141 |
| B-DES-07 | Janela "Novo lugar" (com "🗺️ Achar no mapa") | janela | Deslocamentos → "+ Lugar" | SAI (decisão do dono em 10/Dez/2026) — a tela Deslocamentos sai; o custo do carro continua em BudgetONE → Custos → Orçamento → Por assunto → Veículo | index:21167–21193 |
| B-DES-08 | Janela "Novo trajeto" | janela | Deslocamentos → "+ Trajeto" | SAI (decisão do dono em 10/Dez/2026) — a tela Deslocamentos sai; o custo do carro continua em BudgetONE → Custos → Orçamento → Por assunto → Veículo | index:21217–21262 |

### 13. Plano de saúde (B-SAU) (fora do menu)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| B-SAU-01 | Tela "🩺 Plano de saúde" | tela | Custos → Gestão → cartão "Cadastre o plano de saúde…"; também pela tela A receber e pelo FiscalONE (deduções) | BudgetONE → Custos → Compromissos → Plano de saúde (o reembolso aparece em FiscalONE → Documentos e deduções) | saude.js:143–165, 188, 194 |
| B-SAU-02 | Botão "+ Plano" → formulário "Novo plano" | botão | Plano de saúde → topo | BudgetONE → Custos → Compromissos → Plano de saúde (o reembolso aparece em FiscalONE → Documentos e deduções) | saude.js:147 |
| B-SAU-03 | Cartão por plano com "editar" e "📄 apólice" | cartão | Plano de saúde | BudgetONE → Custos → Compromissos → Plano de saúde (o reembolso aparece em FiscalONE → Documentos e deduções) | saude.js:156, 162 |
| B-SAU-04 | Formulário "Novo plano" / "Editar plano" ("📄 Ler a apólice (PDF)", operadora, titular PF/PJ, quem cobre, tabela de reembolso, por especialidade; Desligar/Salvar) | janela | Plano de saúde → "+ Plano" ou "editar" | BudgetONE → Custos → Compromissos → Plano de saúde (o reembolso aparece em FiscalONE → Documentos e deduções) | saude.js:128–141 |
| B-SAU-05 | Selo do plano de saúde na linha do lançamento (mesma função listada em B-LAN-15) | lista | Lançamentos → linha | junta com B-LAN-15 → BudgetONE → Lançamentos → Todos | saude.js:181 |

### 14. A receber (B-REC) (fora do menu)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| B-REC-01 | Tela "💸 A receber" | tela | Painel → cartão "Estornos e reembolsos a receber"; Custos → Gestão → cartão "A receber" | BudgetONE → Custos → A pagar e a receber → A receber | a-receber.js:178–205 |
| B-REC-02 | Botão "+ Novo" → janela "Valor a receber" | botão | A receber → topo | BudgetONE → Custos → A pagar e a receber → A receber | a-receber.js:181 |
| B-REC-03 | Cartão "Parece estorno" com [Marcar] [Não é] | cartão | A receber | BudgetONE → Custos → A pagar e a receber → A receber | a-receber.js:200–201 |
| B-REC-04 | Grupos por pessoa/empresa com total e "Editar" | lista | A receber | BudgetONE → Custos → A pagar e a receber → A receber | a-receber.js:167 |
| B-REC-05 | Em cada item: "✓ Já recebi", "Adiar 15 dias", "Desistir" | botão | A receber → item (e Painel → bloco de atenção) | BudgetONE → Custos → A pagar e a receber → A receber | a-receber.js:148–150 |
| B-REC-06 | "Resolvidos (N)" | lista | A receber → fim | BudgetONE → Custos → A pagar e a receber → A receber | a-receber.js:194 |
| B-REC-07 | "Também a receber": restituição do IR e reembolso do plano de saúde (leva a Plano de saúde) | lista | A receber | BudgetONE → Custos → A pagar e a receber → A receber | a-receber.js:175–176 |
| B-REC-08 | Janela "Valor a receber" / "Editar o que tenho a receber" (de quem, CNPJ, o quê, valor total, em quantas vezes, onde deve cair, pedi em, prometeram para, protocolo; Apagar/Cancelar/Salvar) | janela | A receber → "+ Novo" ou "Editar"; Custos → "+ Adicionar" → Valor a receber | BudgetONE → Custos → A pagar e a receber → A receber | a-receber.js:210–223 |
| B-REC-09 | "↩ Pedi estorno disto" no lançamento (mesma função de B-LAN-31) | botão | janela do lançamento | junta com B-LAN-31 → BudgetONE → Lançamentos → Todos → gaveta do lançamento | a-receber.js:234–237 |

### 15. Profissionais (B-PRF) (fora do menu)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| B-PRF-01 | Tela "🩺 Profissionais conhecidos" (tabela com "esquecer") | tela | só pelo link "conhecidos (N) ›" do cartão B-PRF-02 (ver Dúvidas) | FiscalONE → Documentos e deduções → Saúde → Profissionais conhecidos | profissionais.js:183–195 |
| B-PRF-02 | Cartão "🩺 Profissionais para confirmar" com [Confirmar] [Não é profissional] e link "conhecidos (N) ›" | cartão | registrado para Custos (ponto "revisar"), mas nenhuma tela chama esse ponto — ver Dúvidas | junta com P-GRP-03.11 → 📥 → Conferir lançamentos (hoje o cartão em Custos não aparece) | profissionais.js:158–181, 216 |

### 16. NFs que faltam (B-NFS) (fora do menu)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| B-NFS-01 | Tela "🧾 NFs que faltam" | tela | Lançamentos → cartão "N notas fiscais faltando · ver a lista ›" | FiscalONE → Documentos e deduções → Notas que faltam | nf-ir.js:217–236 |
| B-NFS-02 | Botão "📊 Relatório do IR" → janela "Despesas médicas de <ano> (para o IR)" | janela | NFs que faltam → topo | FiscalONE → Documentos e deduções → Notas que faltam | nf-ir.js:220, 302 |
| B-NFS-03 | Botão "📎 Subir NFs" → janela "Conferir as notas fiscais" | janela | NFs que faltam → topo | FiscalONE → Documentos e deduções → Notas que faltam | nf-ir.js:184–194 |
| B-NFS-04 | Grupos por profissional; em cada lançamento: "Recebi", 📎 anexar, ✕ não precisa | lista | NFs que faltam | FiscalONE → Documentos e deduções → Notas que faltam | nf-ir.js:230–232 |
| B-NFS-05 | Tela vazia "Nenhuma NF faltando" | tela | NFs que faltam, sem pendência | FiscalONE → Documentos e deduções → Notas que faltam | nf-ir.js:217–236 |
| B-NFS-06 | Marcas "NF aguardando" / "NF ✓" na linha e botões de NF no lançamento (mesmas funções de B-LAN-15 e B-LAN-27) | botão | Lançamentos → linha / janela do lançamento | junta com B-LAN-15 e B-LAN-27 → BudgetONE → Lançamentos → Todos | nf-ir.js:325–326, 336–346 |

### 17. A confirmar, por origem (B-CNF) (fora do menu)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| B-CNF-01 | Tela "A confirmar, por origem" | tela | Lançamentos → link "revisar por origem ›" | BudgetONE → Lançamentos → A conferir (por origem, com "confirmar vários") | origem.js:213–230 |
| B-CNF-02 | Tabela por origem com "✓ Confirmar todos" e "Mudar" (trocar a categoria de todos) | lista | A confirmar, por origem | BudgetONE → Lançamentos → A conferir (por origem, com "confirmar vários") | origem.js:225–226 |
| B-CNF-03 | Link "ver os lançamentos" (de uma origem) | botão | A confirmar, por origem → linha | BudgetONE → Lançamentos → A conferir (por origem, com "confirmar vários") | origem.js:184 |
| B-CNF-04 | Atalhos de viagem na origem (ligar os lançamentos a uma viagem) | botão | A confirmar, por origem → linha | BudgetONE → Lançamentos → A conferir (por origem, com "confirmar vários") | origem.js:177–179 |
| B-CNF-05 | "Desfazer" (depois de confirmar/mudar em lote) | botão | A confirmar, por origem | BudgetONE → Lançamentos → A conferir (por origem, com "confirmar vários") | origem.js:204 |
| B-CNF-06 | Chips "A confirmar N" / "A identificar N" e ✓ na categoria da linha (mesmas funções de B-LAN-05 e B-LAN-16) | filtro | Lançamentos | junta com B-LAN-05 e B-LAN-16 → BudgetONE → Lançamentos → A conferir | origem.js:211, 235–241 |

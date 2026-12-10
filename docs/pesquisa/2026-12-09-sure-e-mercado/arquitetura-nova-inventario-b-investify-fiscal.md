# Inventário linha a linha — Parte B — InvestifyONE e FiscalONE

Anexo de [arquitetura-nova.md](arquitetura-nova.md) (Fase 1). MoneyTRIO 3.155, lido do código da `main` em 10/Dez/2026.
Versão 3 (10/Dez/2026): os 3 apps continuam e as decisões do dono do mesmo dia já estão aplicadas.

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

**Total desta parte: 258 funções.**


### 1.1 Painel (view painel)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| I-PAI-01 | Painel | tela | InvestifyONE → Painel | InvestifyONE → Carteira → Desempenho (o InvestifyONE passa a abrir na Carteira; o patrimônio total vai para BudgetONE → Patrimônio) | index.html:25341 |
| I-PAI-02 | + Novo investimento (abre a janela "Novo investimento", ver I-CAR-15) | botão | Painel → topo | Botão único "+ Novo" → Investimento | index.html:25346 |
| I-PAI-03 | Estado vazio "Sua carteira está vazia": "+ Cadastrar meu primeiro investimento" e "Não sei por onde começar" (leva ao Invest Coach) | botão | Painel sem nenhuma posição | InvestifyONE → Carteira → Posições (tela vazia com 3 caminhos) | index.html:25349-25354 |
| I-PAI-04 | Indicadores do topo: Patrimônio total (líquido · 🔒 sem liquidez · linha "💳 Dívidas, não descontadas"), Lucro / prejuízo, Hoje, Ativos | cartão | Painel → topo | BudgetONE → Patrimônio → Resumo (patrimônio, uma fonte só); "Lucro", "Hoje" e "Ativos" ficam em InvestifyONE → Carteira → Desempenho | index.html:25363-25372 |
| I-PAI-05 | 🏠 Imóveis, carro e outros bens (resumo; só aparece se houver item; "+ Item", lista clicável para editar) — injetado | cartão | Painel → abaixo dos indicadores | junta com I-BEN-03 → BudgetONE → Patrimônio → Bens | patrimonio-iliquido.js:62-81, 88-90; index.html:25373 |
| I-PAI-06 | 💳 Dívidas / Dívidas e consórcios (total, lista com barra de % pago; mesmos botões da parte Dívidas, ver I-DIV) — injetado | cartão | Painel → abaixo dos indicadores | junta com I-DIV-02 → BudgetONE → Patrimônio → Dívidas | dividas.js:491-511, 577 |
| I-PAI-07 | Evolução do patrimônio | gráfico | Painel | junta com B-FLU-06 → BudgetONE → Patrimônio → Resumo → Evolução (bruto · líquido) | index.html:25376-25392 |
| I-PAI-08 | Bruto · Líquido (troca o modo do gráfico de evolução) | botão | Painel → Evolução do patrimônio | junta com B-FLU-06 → BudgetONE → Patrimônio → Resumo → Evolução (bruto · líquido) | patrimonio-mes.js:106, 116 |
| I-PAI-09 | Rentabilidade de verdade: Retorno do seu bolso (XIRR), Retorno da estratégia (TWR), Lucro financeiro, Capital aportado; barras "você contra o CDI"; avisos "Ainda falta uma informação", "Conferindo os dados", "Este número ainda não é confiável"; "Como esses números são calculados" (recolhido) | cartão | Painel | InvestifyONE → Carteira → Desempenho → Rentabilidade | index.html:26119-26223 |
| I-PAI-10 | Gerar saldos iniciais (cria as movimentações de partida a partir da carteira) | botão | Painel → Rentabilidade de verdade | InvestifyONE → Carteira → Histórico → Datas e saldos de partida | index.html:26126; 29803 |
| I-PAI-11 | Informar desde quando tenho cada posição / Informar as datas | botão | Painel → Rentabilidade de verdade (avisos) | InvestifyONE → Carteira → Histórico → Datas e saldos de partida | index.html:26163, 26203-26208; 29790 |
| I-PAI-12 | Janela "Desde quando você tem cada posição": uma data para todas + "Aplicar"; tabela ativo / valor inicial / data; "Salvar as datas" | janela | Painel → Rentabilidade → Informar as datas (também em Movimentações) | InvestifyONE → Carteira → Histórico → Datas e saldos de partida | index.html:26467-26496 |
| I-PAI-13 | Sua carteira contra os índices: linhas da carteira, CDI, Ibovespa, S&P 500 e dólar; "Tentar buscar de novo" | gráfico | Painel | InvestifyONE → Carteira → Desempenho | index.html:26237-26260; 29802 |
| I-PAI-14 | Período da comparação: 3 meses · 6 meses · 1 ano | filtro | Painel → Sua carteira contra os índices | InvestifyONE → Carteira → Desempenho | index.html:26237-26260 |
| I-PAI-15 | Como seu dinheiro está dividido (barra empilhada por classe) | gráfico | Painel | InvestifyONE → Carteira → Desempenho | index.html:25399 |
| I-PAI-16 | Perfil de risco da carteira (rosca por faixa de risco, comparação com o perfil) + "Descobrir meu perfil" | cartão | Painel | junta com I-PRG-08 → InvestifyONE → Prognóstico → Perfil de risco e alocação | index.html:26322-26346 |
| I-PAI-17 | Meu perfil declarado (chips de perfil), "O que significa", "Ver meu resultado" / "Fazer o teste", "Voltar ao resultado do questionário" | filtro | Painel → Perfil de risco da carteira | junta com I-PRG-08 → InvestifyONE → Prognóstico → Perfil de risco e alocação | index.html:26349-26366; 30358-30371 |
| I-PAI-18 | Janela "Descobrir meu perfil de investidor": perguntas em 2 grupos (capacidade e tolerância), barra de progresso, "Ver meu perfil" | janela | Painel → Perfil de risco → Descobrir meu perfil / Fazer o teste (também no Prognóstico) | junta com I-PRG-08 → InvestifyONE → Prognóstico → Perfil de risco e alocação | index.html:26385-26422; 5465; 30344 |
| I-PAI-19 | Janela "Seu perfil: X": escalas de capacidade e tolerância, texto do perfil, carteira hoje; "Refazer o teste", "Ver a carteira-alvo" (vai ao Prognóstico), "Entendi" | janela | fim do questionário ou "Ver meu resultado" | junta com I-PRG-08 → InvestifyONE → Prognóstico → Perfil de risco e alocação | index.html:26424-26464; 30366 |
| I-PAI-20 | Efeito do câmbio: cotação usada, "⟳ Atualizar", Exposto a moeda estrangeira, Se a moeda subir 10% / cair 10%, tabela por moeda | cartão | Painel | InvestifyONE → Carteira → Desempenho | index.html:26262-26302; 29798 |
| I-PAI-21 | Por tipo de investimento | gráfico | Painel | InvestifyONE → Carteira → Desempenho | index.html:25406 |
| I-PAI-22 | Por país e por moeda | gráfico | Painel | InvestifyONE → Carteira → Desempenho | index.html:25410 |
| I-PAI-23 | Onde você está ganhando / Onde está perdendo | lista | Painel | InvestifyONE → Carteira → Desempenho | index.html:25423-25425 |
| I-PAI-24 | Maiores posições (tabela no computador, lista no celular) + "Ver carteira completa →" | lista | Painel | junta com I-CAR-11 → InvestifyONE → Carteira → Posições | index.html:25429-25455; 30436 |
| I-PAI-25 | Seu salário e o que sobra para investir: "+ Salário", Salário líquido, Custo de vida, Sobra por mês, "Usar R$ X" (leva o valor para o aporte mensal do Prognóstico) | cartão | Painel (repetido no Prognóstico) | junta com I-PRG-02 → InvestifyONE → Prognóstico → "Quanto sobra para investir" (lê o salário de BudgetONE → Renda; não cadastra de novo) | index.html:23369-23393; 25458; 30262 |
| I-PAI-26 | Patrimônio declarado no IR (por grupo de bens, últimos 4 anos) | cartão | Painel (repetido em FiscalONE → Declarações) | junta com F-DEC-14 → BudgetONE → Patrimônio → Resumo → Patrimônio declarado no IR | index.html:23342-23367; 25460 |
| I-PAI-27 | Mercado agora (resumo de moedas e indicadores) | cartão | Painel → fim | junta com I-MER → InvestifyONE → Mercado | index.html:25482-25500 |
| I-PAI-28 | Atalhos do AssistONE nesta tela: Ler comprovante, Novo investimento, Importar extrato (o balão é da conversa ASSISTONE) | botão | balão do AssistONE, com o Painel aberto | AssistONE (só o lugar; quem decide é a conversa ASSISTONE) | index.html:19214-19232 |

### 1.2 Carteira — parte Investimentos (view carteira)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| I-CAR-01 | Carteira | tela | InvestifyONE → Carteira | InvestifyONE → Carteira | index.html:25506 |
| I-CAR-02 | Partes da carteira: 💼 Investimentos · 🏠 Bens · 💳 Dívidas, cada uma com o total; a última escolhida fica guardada no aparelho | aba | Carteira → topo | as partes Bens e Dívidas saem da Carteira → BudgetONE → Patrimônio → Bens e BudgetONE → Patrimônio → Dívidas; a Carteira fica com Posições · Desempenho · Histórico | carteira-partes.js:27-41, 46; index.html:25510-25515 |
| I-CAR-03 | Linha "Patrimônio bruto R$ X (investimentos + bens) · 💳 Dívidas R$ Z (à parte, não descontadas)" | cartão | Carteira → abaixo das partes (igual nas três) | as partes Bens e Dívidas saem da Carteira → BudgetONE → Patrimônio → Bens e BudgetONE → Patrimônio → Dívidas; a Carteira fica com Posições · Desempenho · Histórico | carteira-partes.js:38-40 |
| I-CAR-04 | ⬇ CSV (exporta a carteira) | botão | Carteira → Investimentos → topo | InvestifyONE → Carteira → Posições (exportar) | index.html:25517; 29308 |
| I-CAR-05 | + Novo investimento | botão | Carteira → Investimentos → topo | Botão único "+ Novo" → Investimento | index.html:25518 |
| I-CAR-06 | 📎 Carregar arquivos e fotos · "?" (ajuda) · 🏠 Imóveis, carro e outros bens — injetado (ver 1.5 Entradas de dados) | botão | Carteira → Investimentos → abaixo das partes | junta com E-CAR-01 → "+ Novo" → Foto, print ou arquivo | carregar-doc.js:45-48; index.html:25520 |
| I-CAR-07 | ↩️ Importações: lotes dos últimos 7 dias com "Desfazer importação" (inclui importação de declaração do IR) — injetado | cartão | Carteira → Investimentos → topo | BudgetONE → Lançamentos → Importações (um lugar só para desfazer importação) | importacoes.js:87-100 |
| I-CAR-08 | 🌎 Eventos no exterior (do e-mail): os 10 mais novos, só leitura — injetado | cartão | Carteira → Investimentos → topo | InvestifyONE → Carteira → Histórico → Eventos no exterior | invest-exterior.js:28-33 |
| I-CAR-09 | Estado vazio "Nada cadastrado ainda" + "+ Cadastrar agora" | botão | Carteira sem nenhuma posição | InvestifyONE → Carteira → Posições | index.html:25523 |
| I-CAR-10 | Filtros por tipo de investimento e por instituição + "limpar filtros" | filtro | Carteira → Investimentos | InvestifyONE → Carteira → Posições | index.html:25530-25548 |
| I-CAR-11 | Tabela da carteira agrupada por tipo: Ativo, 30 dias (mini-gráfico), Qtd., Preço médio, Preço atual, Valor hoje, Lucro/prejuízo; subtotal por tipo e Total; "a informar" quando falta preço médio | lista | Carteira → Investimentos | InvestifyONE → Carteira → Posições | index.html:25564-25599, 25613 |
| I-CAR-12 | Selos da origem do preço (auto, estimado, manual, banco, extrato, sem preço) + legenda | lista | Carteira → Investimentos → tabela | InvestifyONE → Carteira → Posições | index.html:25578-25583, 25601 |
| I-CAR-13 | Cartões da carteira no celular (mesmos dados da tabela) | lista | Carteira → Investimentos (tela estreita) | InvestifyONE → Carteira → Posições | index.html:25623-25656 |
| I-CAR-14 | Menu do ativo: 📈 Ver gráfico · ✏️ Editar · ➕ Novo aporte · 💰 Atualizar valor / Preço manual · 🗑️ Excluir | janela | Carteira → toque na linha do ativo | InvestifyONE → Carteira → Posições → gaveta do ativo | index.html:27908-27921 |
| I-CAR-15 | Janela "Novo investimento" / "Editar investimento": Qual investimento? (busca no catálogo), Tipo, Nome, campos por tipo (renda fixa: valor aplicado, indexador, taxa; manual: valor aplicado, valor atual, moeda; moeda: quanto tem, custo médio; demais: quantidade, preço médio, moeda), Onde está, Data da compra, Observações; Excluir / Cancelar / Salvar | janela | "+ Novo investimento" (Painel ou Carteira) ou menu do ativo → Editar | InvestifyONE → Carteira → Posições → gaveta do ativo | index.html:27689-27768; 838 |
| I-CAR-16 | Janela "Novo aporte em X" | janela | Carteira → ativo → ➕ Novo aporte | InvestifyONE → Carteira → Posições → gaveta do ativo | index.html:27923-27937 |
| I-CAR-17 | Janela "Atualizar valor" / "Preço manual" | janela | Carteira → ativo → 💰 | InvestifyONE → Carteira → Posições → gaveta do ativo | index.html:27956-27971 |
| I-CAR-18 | Janela do gráfico do ativo (chips de período, linha do preço médio); gráfico avulso de qualquer papel | gráfico | Carteira → clique no código do ativo ou menu → 📈 | InvestifyONE → Carteira → Posições → gaveta do ativo | index.html:27849-27906; 27830 |
| I-CAR-19 | 🇺🇸 Cotações dos EUA: por papel, preço, fonte e data; "Trocar" / "Manter" a fonte; "↻ Atualizar agora" (com "restam N hoje") — injetado | cartão | Carteira → Investimentos → fim | InvestifyONE → Carteira → Posições → "De onde vem cada número" (preços e origem, juntos) | cotacoes-eua.js:55-75; index.html:25562, 25606 |
| I-CAR-20 | 🧭 De onde veio cada número (quadro recolhido: posições vindas do banco, do extrato da corretora ou digitadas) — injetado | cartão | Carteira → Investimentos → fim | InvestifyONE → Carteira → Posições → "De onde vem cada número" (preços e origem, juntos) | invest-banco.js:197-221 |
| I-CAR-21 | Atalhos do AssistONE nesta tela: Ler comprovante, Novo investimento, Importar extrato | botão | balão do AssistONE, com a Carteira aberta | AssistONE (só o lugar; quem decide é a conversa ASSISTONE) | index.html:19214-19232 |

### 1.3 Carteira — parte Bens

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| I-BEN-01 | Parte 🏠 Bens | aba | Carteira → Bens | BudgetONE → Patrimônio → Bens | index.html:25512-25514 |
| I-BEN-02 | Estado vazio "Nenhum bem cadastrado ainda." + "+ Item" | botão | Carteira → Bens sem item | BudgetONE → Patrimônio → Bens | index.html:25513-25514 |
| I-BEN-03 | 🏠 Imóveis, carro e outros bens: "+ Item", etiqueta "🔒 sem liquidez", lista clicável (abre para editar), "contas zeradas guardadas — mostrar" | cartão | Carteira → Bens (resumo também no Painel) | BudgetONE → Patrimônio → Bens | patrimonio-iliquido.js:62-81 |
| I-BEN-04 | Janela "🏠 Imóveis, carro e outros bens — O que é?": FGTS, Previdência bloqueada, Imóvel, Carro ou moto, Participação em empresa, Outro | janela | "+ Item" ou botão 🏠 no topo da parte Investimentos | BudgetONE → Patrimônio → Bens | bens.js:55-62; patrimonio-iliquido.js:31-32 |
| I-BEN-05 | Formulário de imóvel: apelido, uso (moro / alugado / na planta / veraneio), valor de compra, valor estimado hoje e de quando; bloco "Na planta" (contrato, pago, chaves, a pagar); bloco "Aluguel recebido" (valor e dia; vira Renda); "Tem financiamento" (banco, saldo devedor, parcela, dia; vira dívida + compromisso); De quem é; Observação | janela | Bens → + Item → Imóvel | BudgetONE → Patrimônio → Bens | bens.js:64-106 |
| I-BEN-06 | Formulário de carro ou moto: bloco FIPE (tipo, marca, modelo, ano em cascata; "Valor FIPE de…"), caixa "Usar o valor que eu acho (não atualiza sozinho)", apelido e demais campos | janela | Bens → + Item → Carro ou moto | BudgetONE → Patrimônio → Bens | bens.js:64-106; fipe.js:60-70 |
| I-BEN-07 | Formulário dos outros tipos (FGTS, previdência bloqueada, participação em empresa, outro): nome, onde está, valor, data, observação | janela | Bens → + Item → tipo | BudgetONE → Patrimônio → Bens | bens.js:64-106 |
| I-BEN-08 | Botões do formulário: Voltar, Salvar, Excluir | botão | janela de bem | BudgetONE → Patrimônio → Bens | bens.js:177-198 |
| I-BEN-09 | Nota "Tabela FIPE de …" no item e atualização mensal automática do valor do veículo | cartão | Carteira → Bens → item de veículo | BudgetONE → Patrimônio → Bens | fipe.js:151-157 |
| I-BEN-10 | FGTS: saldo estimado com juros (nota no item) e aviso de agosto "atualize o FGTS" | cartão | Carteira → Bens → item FGTS e topo do cartão | BudgetONE → Patrimônio → Bens | fgts.js:162-169 |
| I-BEN-11 | Janela "Conferir o extrato do FGTS": uma caixa por PDF lido, "Gravar" | janela | Carregar arquivos e fotos → "Extrato do FGTS" (não há botão próprio visível) | "+ Novo" → Foto, print ou arquivo → Extrato do FGTS (cai em BudgetONE → Patrimônio → Bens) | fgts.js:110-129, 172 |
| I-BEN-12 | Nota de dívida ligada ao bem ("valor − dívida = parte sua") | cartão | Carteira → Bens → item com financiamento | BudgetONE → Patrimônio → Bens | dividas.js:491-511 (ponto `iliquido.valor`) |

### 1.4 Carteira — parte Dívidas

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| I-DIV-01 | Parte 💳 Dívidas | aba | Carteira → Dívidas | BudgetONE → Patrimônio → Dívidas | index.html:25515 |
| I-DIV-02 | 💳 Dívidas / Dívidas e consórcios: total, ⓘ explicação, agrupado por bem ("valor − dívida = parte sua"), linha por dívida com barra de % pago, parcela e "quita em ~" (clicável para editar) | cartão | Carteira → Dívidas (resumo também no Painel) | BudgetONE → Patrimônio → Dívidas | dividas.js:491-511, 436 |
| I-DIV-03 | + Dívida | botão | Carteira → Dívidas → topo do cartão | BudgetONE → Patrimônio → Dívidas | dividas.js:485-490 |
| I-DIV-04 | Janela "Nova dívida" / "Editar dívida": Nome, Tipo (consórcio / financiamento / outro), Instituição, Contrato, Grupo, Cota, Saldo devedor, % já pago, Parcela, Dia do vencimento, Correção anual da parcela, Como paga, De qual bem, Saldo em, Contemplada; Excluir / Cancelar / Salvar | janela | "+ Dívida" ou toque numa dívida | BudgetONE → Patrimônio → Dívidas | dividas.js:408-432 |
| I-DIV-05 | 📄 Posições do consórcio (CSV) → janela "Conferir as cotas" → "Importar as marcadas" | botão | Carteira → Dívidas → topo do cartão | BudgetONE → Patrimônio → Dívidas | dividas.js:485-490, 445-456 |
| I-DIV-06 | 🧾 Fatura do cartão do consórcio → janela de prévia (vencimento, parcelas de consórcio e a qual cota pertencem) → "Guardar o detalhe" | botão | Carteira → Dívidas → topo do cartão | BudgetONE → Patrimônio → Dívidas | dividas.js:485-490, 457-477 |
| I-DIV-07 | "Fatura dd/mm…" guardada: ver os itens | lista | Carteira → Dívidas → cartão | BudgetONE → Patrimônio → Dívidas | dividas.js:480 |
| I-DIV-08 | Perguntas sobre parcela ("mudou?", etc.) — aparecem no 📥, com atalho de volta para Carteira → Dívidas | janela | 📥 Pendências (fora do escopo; só referência) | junta com P-GRP-14 → 📥 → A receber e acompanhar | dividas.js:562-568, 602 |

### 1.5 Carteira — entradas de dados (arquivos, fotos, extratos, posições)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| I-ENT-01 | Janela "Carregar arquivos e fotos": área de soltar ou colar, "📁 Escolher arquivos", "📷 Tirar foto", "📋 Colar"; aceita vários arquivos | janela | Carteira → 📎 Carregar arquivos e fotos (mesmo botão em Movimentações e em telas do FiscalONE) | junta com E-CAR-01 a E-CAR-05 → "+ Novo" → Foto, print ou arquivo | carregar-doc.js:49-60 |
| I-ENT-02 | "?" ajuda do carregamento | botão | ao lado do 📎 | junta com E-CAR-01 a E-CAR-05 → "+ Novo" → Foto, print ou arquivo | carregar-doc.js:45-48 |
| I-ENT-03 | Janela "O que é isto?": Posições de investimento, Nota/recibo/conta, Extrato do banco, Extrato do FGTS, Informe de rendimentos, Declaração do IR, Contrato ou escritura de imóvel, Print do app do banco, Apólice de seguro, Outro documento | janela | depois de escolher o arquivo no Carregar | junta com E-CAR-01 a E-CAR-05 → "+ Novo" → Foto, print ou arquivo | partilha.js:32-44, 93-96; carregar-doc.js:80-86 |
| I-ENT-04 | Janela "Ainda não sei ler isto" | janela | "O que é isto?" → tipo sem leitor | junta com E-CAR-01 a E-CAR-05 → "+ Novo" → Foto, print ou arquivo | partilha.js:46-53 |
| I-ENT-05 | Janela "Importar posições" (arquivo .json): tabela com caixa, Nome, Tipo, Onde, Valor; "Importar N marcadas" | janela | Carregar → arquivo .json (não há botão próprio) | "+ Novo" → Foto, print ou arquivo → Posições (caem em InvestifyONE → Carteira → Posições) | importar-posicoes.js:107-125, 130-132 |
| I-ENT-06 | "Colar posições" (texto ou print lido no aparelho): colar, "Ler", pergunta da instituição, "Ver a prévia"; aviso "não reconheci este formato" | janela | Carregar → "Posições de investimento" / "Print do app do banco" | "+ Novo" → Foto, print ou arquivo → Posições (caem em InvestifyONE → Carteira → Posições) | posicoes-texto.js:127-131, 138, 160-165 |
| I-ENT-07 | Janela "Importar extratos": arrastar vários PDF/CSV; "Cole o texto do extrato aqui" + "Ler o texto colado"; lista "O que já sei ler" (CSV de corretora no exterior, PDF de previdência, PDF/texto de banco) | janela | Movimentações → Documentação da carteira → "Importar" (por ativo); atalho "Importar extrato" do AssistONE | "+ Novo" → Foto, print ou arquivo → Extrato de investimento (o histórico fica em InvestifyONE → Carteira → Histórico) | index.html:26523-26564 |
| I-ENT-08 | Prévia do extrato lido: fatos encontrados, "Este extrato é de qual investimento?", caixas das propostas, "Aplicar" | janela | Importar extratos → depois de ler | "+ Novo" → Foto, print ou arquivo → Extrato de investimento (o histórico fica em InvestifyONE → Carteira → Histórico) | index.html:26591-26677 |
| I-ENT-09 | Janela "Extrato importado" (resultado): "Importar mais" / "Pronto" | janela | Importar extratos → Aplicar | "+ Novo" → Foto, print ou arquivo → Extrato de investimento (o histórico fica em InvestifyONE → Carteira → Histórico) | index.html:26679-26730 |
| I-ENT-10 | Janela "Extratos já importados" | janela | Movimentações → Documentação da carteira → "Ver a lista" | "+ Novo" → Foto, print ou arquivo → Extrato de investimento (o histórico fica em InvestifyONE → Carteira → Histórico) | index.html:30311-30330 |
| I-ENT-11 | Investimentos vindos do banco / Open Finance / extrato da corretora entram sozinhos na Carteira (selo "banco" / "extrato"); pergunta "vendeu?" vai para o 📥 | lista | Carteira → Investimentos (automático); 📥 fora do escopo | InvestifyONE → Carteira → Posições | invest-banco.js:197-243; index.html:25507 |
| I-ENT-12 | Declaração do IR carregada pelo InvestifyONE abre a conferência ali mesmo (ver F-DEC-06) | janela | Carregar → "Declaração do IR" | junta com F-DEC-06 → FiscalONE → Documentos e deduções → Declarações | partilha.js:107 |

### 1.6 Movimentações (view movimentos)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| I-MOV-01 | Movimentações | tela | InvestifyONE → Movimentações | InvestifyONE → Carteira → Histórico (Movimentações vira aba da Carteira) | index.html:26845 |
| I-MOV-02 | 📎 Carregar arquivos e fotos | botão | Movimentações → topo | junta com E-CAR-01 → "+ Novo" → Foto, print ou arquivo | index.html:26848 |
| I-MOV-03 | + Novo lançamento | botão | Movimentações → topo | Botão único "+ Novo" → Movimentação | index.html:26848; 29781 |
| I-MOV-04 | Estado vazio: "Lançar o primeiro" e "Criar a partir da carteira" (gera saldos iniciais) | botão | Movimentações sem lançamento | InvestifyONE → Carteira → Histórico | index.html:26857-26858 |
| I-MOV-05 | Programado no banco: indicadores, lista do que está agendado, "Aconteceram: lançar" e "Foram cancelados: descartar" | cartão | Movimentações | InvestifyONE → Carteira → Histórico | index.html:26735-26771; 30288 |
| I-MOV-06 | Documentação da carteira: barra de % documentado, "Ver a lista", por ativo "Importar" (extrato) / "Não tenho" / voltar atrás | cartão | Movimentações | InvestifyONE → Carteira → Histórico | index.html:26785-26833; 30332 |
| I-MOV-07 | Aviso de datas iniciais + "Informar as datas" (abre I-PAI-12) | botão | Movimentações | InvestifyONE → Carteira → Histórico | index.html:26866 |
| I-MOV-08 | Indicadores dos últimos 12 meses: Aportes, Resgates, Proventos e juros, Taxas e impostos | cartão | Movimentações | InvestifyONE → Carteira → Histórico | index.html:26875 |
| I-MOV-09 | Filtro por tipo de movimentação (chips) + busca | filtro | Movimentações | InvestifyONE → Carteira → Histórico | index.html:26885-26894; 5623 |
| I-MOV-10 | Histórico (tabela no computador, cartões no celular; toque abre para editar) + "Mostrar mais" | lista | Movimentações | InvestifyONE → Carteira → Histórico | index.html:26909-26934; 29789 |
| I-MOV-11 | Janela "Novo lançamento" / "Editar lançamento": Tipo, Data, Moeda, Ativo relacionado, Quantidade, Preço unitário, Valor total, Instituição, Observação; Excluir / Salvar | janela | "+ Novo lançamento" ou toque no histórico | InvestifyONE → Carteira → Histórico | index.html:26957-27010 |
| I-MOV-12 | Atalhos do AssistONE nesta tela: Ler comprovante, Nova movimentação, Importar extrato | botão | balão do AssistONE, com Movimentações aberta | AssistONE (só o lugar; quem decide é a conversa ASSISTONE) | index.html:19214-19232 |

### 1.7 Mercado (view mercado)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| I-MER-01 | Mercado | tela | InvestifyONE → Mercado | InvestifyONE → Mercado | index.html:25716 |
| I-MER-02 | Gráficos do mercado | gráfico | Mercado → topo | InvestifyONE → Mercado | index.html:25681-25714 |
| I-MER-03 | Série do gráfico: Dólar, Euro, Ibovespa, IFIX, Bitcoin, Ethereum, Selic, CDI, IPCA 12m; e período | filtro | Mercado → Gráficos do mercado | InvestifyONE → Mercado | index.html:25681-25714; 5187 |
| I-MER-04 | Moedas (cartões clicáveis; abrem o gráfico) | cartão | Mercado | InvestifyONE → Mercado | index.html:25722 |
| I-MER-05 | Indicadores do Brasil: Selic meta, CDI, IPCA 12m, Poupança | cartão | Mercado | InvestifyONE → Mercado | index.html:25732 |
| I-MER-06 | Cripto | cartão | Mercado | InvestifyONE → Mercado | index.html:25748 |
| I-MER-07 | Consultar uma cotação: busca com sugestões + chips de papéis de exemplo | filtro | Mercado | InvestifyONE → Mercado | index.html:25761 |
| I-MER-08 | Preços já buscados nesta sessão | lista | Mercado → fim | InvestifyONE → Mercado | index.html:25772 |
| I-MER-09 | Atalho do AssistONE nesta tela: Chaves gratuitas | botão | balão do AssistONE, com Mercado aberto | AssistONE (só o lugar; quem decide é a conversa ASSISTONE) | index.html:19214-19232 |

### 1.8 Notícias (view noticias)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| I-NOT-01 | Notícias | tela | InvestifyONE → Notícias | InvestifyONE → Mercado → Notícias (o dono decidiu em 10/Dez/2026: fica) | index.html:25791 |
| I-NOT-02 | ⟳ Buscar notícias; estado vazio "Nenhuma notícia carregada" + "Buscar agora" | botão | Notícias → topo | InvestifyONE → Mercado → Notícias (o dono decidiu em 10/Dez/2026: fica) | index.html:25796, 25804 |
| I-NOT-03 | Busca nas manchetes | filtro | Notícias | InvestifyONE → Mercado → Notícias (o dono decidiu em 10/Dez/2026: fica) | index.html:25818 |
| I-NOT-04 | Filtros por Assunto e por Fonte (chips) + "limpar filtros" | filtro | Notícias | InvestifyONE → Mercado → Notícias (o dono decidiu em 10/Dez/2026: fica) | index.html:25821-25835; 2532 |
| I-NOT-05 | Lista de manchetes (abre a notícia no site de origem) | lista | Notícias | InvestifyONE → Mercado → Notícias (o dono decidiu em 10/Dez/2026: fica) | index.html:25846 |

### 1.9 Prognóstico (view prognostico)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| I-PRG-01 | Prognóstico | tela | InvestifyONE → Prognóstico | InvestifyONE → Prognóstico | index.html:25894 |
| I-PRG-02 | Seu salário e o que sobra para investir (mesmo cartão de I-PAI-25, com "Usar R$ X") | cartão | Prognóstico → topo | InvestifyONE → Prognóstico → "Quanto sobra para investir" (lê o salário de BudgetONE → Renda; não cadastra de novo) | index.html:25916; 23369-23393 |
| I-PRG-03 | Seus números de partida: Aporte mensal, Retorno esperado, Inflação esperada, caixa "valores de hoje" | filtro | Prognóstico | InvestifyONE → Prognóstico | index.html:25917 |
| I-PRG-04 | Se você mantiver esse ritmo (3 cenários) + "ver como tabela" | gráfico | Prognóstico | InvestifyONE → Prognóstico | index.html:25931; 30439 |
| I-PRG-05 | Em 5 anos / Em 10 anos / Em 20 anos | cartão | Prognóstico | InvestifyONE → Prognóstico | index.html:25939 |
| I-PRG-06 | Metas: lista com barra de progresso, excluir meta, "+ Nova meta" | lista | Prognóstico | InvestifyONE → Prognóstico | index.html:25946-25962 |
| I-PRG-07 | Janela "Nova meta": Nome, Valor alvo, Em quantos anos; "Criar meta" | janela | Prognóstico → Metas → + Nova meta | InvestifyONE → Prognóstico | index.html:27973-27982; 30427 |
| I-PRG-08 | Alocação: onde você está x onde quer estar (rebalanceamento): Seu perfil, "O que isso significa", "Fazer / Refazer o teste", chips de perfil, tabela Classe / Hoje / Alvo / Diferença / O que fazer | cartão | Prognóstico | InvestifyONE → Prognóstico → Perfil de risco e alocação | index.html:25998-26045 |
| I-PRG-09 | Renda passiva estimada hoje | cartão | Prognóstico → fim | InvestifyONE → Prognóstico | index.html:25977 |

### 1.10 Invest Coach (view coach)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| I-COA-01 | Invest Coach | tela | InvestifyONE → Invest Coach | Ajuda e mais → Aprender → Aulas | index.html:27085 |
| I-COA-02 | Progresso das aulas | cartão | Invest Coach → topo | Ajuda e mais → Aprender → Aulas | index.html:27085-27129 |
| I-COA-03 | Busca nas aulas e no glossário + "limpar"; resultados "Nas aulas do Coach" e "No glossário" | filtro | Invest Coach | Ajuda e mais → Aprender → Aulas | index.html:27130-27164; 29767 |
| I-COA-04 | Lista de módulos | lista | Invest Coach | Ajuda e mais → Aprender → Aulas | index.html:27085-27129 |
| I-COA-05 | Aula: selos Módulo N e Nível, texto, "Marcar como lido", anterior / próximo | cartão | Invest Coach → módulo | Ajuda e mais → Aprender → Aulas | index.html:27085-27129 |

### 1.11 Glossário (view glossario)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| I-GLO-01 | Glossário | tela | InvestifyONE → Glossário | Ajuda e mais → Aprender → Glossário | index.html:27175 |
| I-GLO-02 | Busca de termo | filtro | Glossário | Ajuda e mais → Aprender → Glossário | index.html:27175-27216 |
| I-GLO-03 | Índice A–Z | filtro | Glossário | Ajuda e mais → Aprender → Glossário | index.html:27175-27216 |
| I-GLO-04 | Lista de termos por letra, com categoria e texto conforme o nível (Iniciante / Médio / Expert) | lista | Glossário | Ajuda e mais → Aprender → Glossário | index.html:27175-27216 |

### 2.1 Itens que se repetem em várias telas do FiscalONE

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| F-GER-01 | Seletor de ano (chips com 3 anos) | filtro | Imposto do ano, Deduções, Pasta do IR | FiscalONE (ano e pessoa escolhidos uma vez, no topo do app) | index.html:22566-22592; 30236 |
| F-GER-02 | "Declaração de:" (chips por pessoa) | filtro | Painel, Imposto do ano, Deduções | FiscalONE (ano e pessoa escolhidos uma vez, no topo do app) | index.html:22566-22592; 30237 |
| F-GER-03 | Aviso de estimativa / tabelas do ano | cartão | Imposto do ano e telas de cálculo | FiscalONE → Imposto do ano | index.html:22566-22592 |
| F-GER-04 | Fita de avisos do FiscalONE (avisos do imposto + "NFs faltando") | cartão | topo das telas do FiscalONE | FiscalONE: topo (o dono decidiu em 10/Dez/2026: a fita fica; liga e desliga em ⚙ → Aparência e idioma → Fita do topo (um cartão só, com os 3 apps dentro)) | index.html:22535; nf-ir.js:370-373 |
| F-GER-05 | 📎 Carregar arquivos e fotos → "O que é isto?" (mesmo funil de I-ENT-01 a I-ENT-04) | botão | Painel (sem declaração), Declarações, Documentos do IR | junta com E-CAR-01 → "+ Novo" → Foto, print ou arquivo | carregar-doc.js:45-60; partilha.js:93-96 |

### 2.2 Salários (cadastro de salário, onde aparece no FiscalONE)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| F-SAL-01 | Salários (os mesmos do BudgetONE) / Salários que entram na conta: Cai na conta por mês, Bruto por mês, IR na fonte por mês; tabela de salários com selo em vigor / começa / encerrado (toque abre para editar) | cartão | FiscalONE → Painel; FiscalONE → Imposto do ano (fim) | junta com B-REN-23 → BudgetONE → Renda → Trabalho → cadastro de salário (o único; o FiscalONE só lê) | index.html:20476-20511 |
| F-SAL-02 | + Cadastrar (salário) | botão | cartão Salários; aviso "sem salário" do Imposto do ano; "+ Salário" no InvestifyONE (I-PAI-25) | junta com B-REN-23 → BudgetONE → Renda → Trabalho → cadastro de salário (o único; o FiscalONE só lê) | index.html:20476-20511; 22661; 30198 |
| F-SAL-03 | Janela "Cadastrar salário" / "Editar salário": Quem recebe, Quem paga, Tipo, Valor por mês (bruto ou líquido), Dependentes no IR, Outros descontos na folha, Vale a partir de / Até, Cai na conta (dia); Excluir / Salvar | janela | cartão Salários → + Cadastrar ou toque na linha | junta com B-REN-23 → BudgetONE → Renda → Trabalho → cadastro de salário (o único; o FiscalONE só lê) | index.html:20218-20305; 19928 |
| F-SAL-04 | 📄 Ler holerite (PDF ou foto) (preenche o formulário) | botão | janela Cadastrar salário | junta com B-REN-23 → BudgetONE → Renda → Trabalho → cadastro de salário (o único; o FiscalONE só lê) | index.html:20244 |
| F-SAL-05 | Pergunta "Substituir" ou "Complementar" o salário que já existe | janela | janela Cadastrar salário → Salvar com salário já em vigor | junta com B-REN-23 → BudgetONE → Renda → Trabalho → cadastro de salário (o único; o FiscalONE só lê) | index.html:20445-20455 |
| F-SAL-06 | "Importar e preencher tudo, com o histórico de salários ›" → janela "Importar histórico de salários" (Carteira de Trabalho em PDF, FGTS, holerites; "Gravar") | janela | janela Cadastrar salário → link no fim | junta com B-REN-23 → BudgetONE → Renda → Trabalho → cadastro de salário (o único; o FiscalONE só lê) | index.html:20294; vinculos.js:635-644 |
| F-SAL-07 | Atalho do AssistONE: Cadastrar salário | botão | balão do AssistONE, no Painel e no Imposto do ano | AssistONE (só o lugar; quem decide é a conversa ASSISTONE) | index.html:19214-19232 |

### 2.3 Painel (view t-painel)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| F-PAI-01 | FiscalONE (painel) | tela | FiscalONE → Painel | junta com F-IMP-01 → FiscalONE → Imposto do ano (o Painel do FiscalONE junta com Imposto do ano) | index.html:22595 |
| F-PAI-02 | Declaração de: (pessoa) | filtro | Painel → topo | junta com F-GER-02 → FiscalONE (pessoa no topo do app) | index.html:22595-22627 |
| F-PAI-03 | Ajuste AAAA (previsão) → vai para Imposto do ano | cartão | Painel → indicadores | junta com F-IMP-04 → FiscalONE → Imposto do ano | index.html:22605-22614 |
| F-PAI-04 | IR retido no ano → vai para Imposto do ano | cartão | Painel → indicadores | junta com F-IMP-04 → FiscalONE → Imposto do ano | index.html:22605-22614 |
| F-PAI-05 | Deduções marcadas → vai para Deduções | cartão | Painel → indicadores | FiscalONE → Documentos e deduções (resumo das deduções) | index.html:22605-22614 |
| F-PAI-06 | Processos abertos → vai para Restituição e processos | cartão | Painel → indicadores | FiscalONE → Imposto do ano → Restituição e processos | index.html:22605-22614 |
| F-PAI-07 | Salários (os mesmos do BudgetONE) (ver F-SAL-01) | cartão | Painel | junta com B-REN-23 → BudgetONE → Renda → Trabalho | index.html:22616 |
| F-PAI-08 | Última declaração: resumo clicável (abre a declaração) + "Declarações ›"; sem declaração, mostra 📎 Carregar arquivos e fotos | cartão | Painel → fim | FiscalONE → Documentos e deduções → Declarações | index.html:22618-22625 |
| F-PAI-09 | Atalhos do AssistONE nesta tela: Cadastrar salário, Ler documentos, Importar declaração | botão | balão do AssistONE, com o Painel aberto | AssistONE (só o lugar; quem decide é a conversa ASSISTONE) | index.html:19214-19232; 30238, 30242 |

### 2.4 Imposto do ano (view t-imposto)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| F-IMP-01 | Imposto do ano | tela | FiscalONE → Imposto do ano | FiscalONE → Imposto do ano | index.html:22639 |
| F-IMP-02 | Seletor de ano e "Declaração de:" | filtro | Imposto do ano → topo | FiscalONE → Imposto do ano | index.html:22639-22650 |
| F-IMP-03 | Aviso das tabelas usadas (estimativa) | cartão | Imposto do ano → topo | FiscalONE → Imposto do ano | index.html:22639-22650 |
| F-IMP-04 | Indicadores: Rendimento tributável, Retido na fonte, Imposto devido, Resultado | cartão | Imposto do ano | FiscalONE → Imposto do ano | index.html:22650 |
| F-IMP-05 | Aviso "sem salário" + "+ Cadastrar salário" | botão | Imposto do ano sem salário cadastrado | FiscalONE → Imposto do ano (o botão leva para BudgetONE → Renda → Trabalho) | index.html:22661 |
| F-IMP-06 | Completa ou simplificada (comparação dos dois modelos, com ⓘ) | cartão | Imposto do ano | FiscalONE → Imposto do ano | index.html:22670 |
| F-IMP-07 | Mês a mês | lista | Imposto do ano | FiscalONE → Imposto do ano | index.html:22687 |
| F-IMP-08 | 13º salário | cartão | Imposto do ano | FiscalONE → Imposto do ano | index.html:22702 |
| F-IMP-09 | Outras entradas do ano no BudgetONE | lista | Imposto do ano | FiscalONE → Imposto do ano | index.html:22710 |
| F-IMP-10 | Salários que entram na conta (ver F-SAL-01) | cartão | Imposto do ano → fim | junta com B-REN-23 → BudgetONE → Renda → Trabalho | index.html:22715 |

### 2.5 PJ × CLT (view t-pjclt)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| F-PJC-01 | PJ × CLT | tela | FiscalONE → PJ × CLT | FiscalONE → Simulações → PJ × CLT | index.html:22720 |
| F-PJC-02 | Campos da simulação: Salário CLT, Proposta PJ, Pró-labore/mês, Contador/mês, Plano de saúde (ficam guardados) | filtro | PJ × CLT → topo | FiscalONE → Simulações → PJ × CLT | index.html:22736-22743; 22785 |
| F-PJC-03 | Quadro CLT: líquido por mês, por ano, FGTS, equivalente; "Para empatar…" | cartão | PJ × CLT | FiscalONE → Simulações → PJ × CLT | index.html:22751 |
| F-PJC-04 | Quadro "PJ · Simples, Anexo X": DAS, INSS, IR do pró-labore, contador, saúde, provisão, no bolso; diferença; aviso do Anexo V | cartão | PJ × CLT | FiscalONE → Simulações → PJ × CLT | index.html:22761-22776 |

### 2.6 Declarações (view t-declaracoes)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| F-DEC-01 | Declarações | tela | FiscalONE → Declarações | FiscalONE → Documentos e deduções → Declarações | index.html:22812 |
| F-DEC-02 | Digitar (abre a declaração em branco para preencher à mão) | botão | Declarações → topo | FiscalONE → Documentos e deduções → Declarações | index.html:22816; 30239 |
| F-DEC-03 | 📎 Carregar arquivos e fotos (lê PDF, arquivo .DEC ou foto da declaração; vários de uma vez; anos antigos entram só como histórico; roda em segundo plano) | botão | Declarações → topo | FiscalONE → Documentos e deduções → Declarações | index.html:22817; 23043-23083 |
| F-DEC-04 | Estado vazio com instruções | cartão | Declarações sem nenhuma declaração | FiscalONE → Documentos e deduções → Declarações | index.html:22820 |
| F-DEC-05 | Lista de declarações (resumo por ano; toque abre) | lista | Declarações | FiscalONE → Documentos e deduções → Declarações | index.html:22797-22810, 22812-22843 |
| F-DEC-06 | Janela "Conferir a declaração lida" / "Declaração AAAA": avisos de origem; "Resumo do imposto (opcional)" com os campos do imposto + Número do recibo, Modelo, Entregue em; Fontes pagadoras; Pagamentos efetuados; Bens e direitos (N itens) + "Ver item a item"; Dívidas e ônus; rendimentos isentos e exclusivos | janela | Declarações → toque na declaração, "Digitar" ou depois de carregar o arquivo | FiscalONE → Documentos e deduções → Declarações | index.html:22896-23003; 22846-22862 |
| F-DEC-07 | "Levar para o BudgetONE de AAAA" (caixas do que lançar) | cartão | janela da declaração (recolhido) | FiscalONE → Documentos e deduções → Declarações | index.html:22982-22990 |
| F-DEC-08 | Excluir / Cancelar / Salvar da declaração; "← Voltar ao 📥" quando veio de lá | botão | janela da declaração → rodapé | FiscalONE → Documentos e deduções → Declarações | index.html:22995-22997; 22868-22890; 30250 |
| F-DEC-09 | "O que fazer com esta declaração" (só em declaração nova) — injetado: Dólar de 31/12 (PTAX); "Desmarcar tudo" / "Marcar tudo"; índice de seções; seções por código de bem com selo novo / atualiza / pula, editar nome e tipo, marcar por seção | cartão | janela da declaração → topo | FiscalONE → Documentos e deduções → Declarações | declaracao-escolhas.js:376-433, 253-300; index.html:22914 |
| F-DEC-10 | Escolhas da declaração: 💳 Dívidas (saldo e "Seguro que quita no falecimento"); Dependentes → Pessoas; Fontes pagadoras → Rendas; Contas fixas → Custos (sugestão) | lista | janela da declaração → "O que fazer com esta declaração" | FiscalONE → Documentos e deduções → Declarações | declaracao-escolhas.js:402-419 |
| F-DEC-11 | Escolhas da declaração: "Lançar a restituição como renda prevista" (com data do lote); "Imposto a pagar / quotas → compromissos" (cota única até 8 quotas); "Conferir as deduções com o app" | filtro | janela da declaração → "O que fazer com esta declaração" | FiscalONE → Documentos e deduções → Declarações | declaracao-escolhas.js:426-432 |
| F-DEC-12 | Janela "Deduções: declaração × app" (conferência depois de salvar) | janela | janela da declaração → Salvar (com a caixa de conferir marcada) | FiscalONE → Documentos e deduções → Declarações | declaracao-escolhas.js:567-585; index.html:23005-23041 |
| F-DEC-13 | Ao salvar: cria sozinho o acompanhamento de restituição ou de imposto a pagar em "Restituição e processos"; a importação pode ser desfeita em 7 dias (Carteira → Importações) | lista | automático ao salvar a declaração | FiscalONE → Documentos e deduções → Declarações | index.html:22157-22180, 23005-23041; importacoes.js:87-100 |
| F-DEC-14 | Patrimônio declarado no IR (por grupo de bens, últimos 4 anos) | cartão | Declarações | BudgetONE → Patrimônio → Resumo → Patrimônio declarado no IR | index.html:22829; 23342-23367 |
| F-DEC-15 | Ano a ano | lista | Declarações → fim | FiscalONE → Documentos e deduções → Declarações | index.html:22833 |
| F-DEC-16 | Declaração trazida pelo robô ("Chegou a sua declaração do IR") abre a mesma conferência | janela | 📥 Pendências (fora do escopo; só referência) | FiscalONE → Documentos e deduções → Declarações | irpf-dec.js:268-273 |
| F-DEC-17 | Atalho do AssistONE: Importar declaração | botão | balão do AssistONE, no Painel e em Declarações | AssistONE (só o lugar; quem decide é a conversa ASSISTONE) | index.html:19214-19232; 30238 |

### 2.7 Restituição e processos (view t-processos)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| F-PRC-01 | Restituição e processos | tela | FiscalONE → Restituição e processos | FiscalONE → Imposto do ano → Restituição e processos | index.html:23120 |
| F-PRC-02 | + Novo | botão | Restituição e processos → topo | FiscalONE → Imposto do ano → Restituição e processos | index.html:23132-23134 |
| F-PRC-03 | 📋 Colar do e-Processo | botão | Restituição e processos → topo | FiscalONE → Imposto do ano → Restituição e processos | index.html:23132-23134 |
| F-PRC-04 | Indicadores: Restituição retida em malha, Com Selic até hoje, Passaram de 360 dias | cartão | Restituição e processos | FiscalONE → Imposto do ano → Restituição e processos | index.html:23137-23142 |
| F-PRC-05 | Cartão explicativo + links para a Receita: 💰 Consultar restituição, 📁 e-CAC / e-Processo, 🧾 Meu Imposto de Renda | cartão | Restituição e processos | FiscalONE → Imposto do ano → Restituição e processos | index.html:23148-23150; 21618 |
| F-PRC-06 | Lista de acompanhamentos abertos: selo do estado, valor, ≈ com Selic, barra dos 360 dias (com ⓘ), "Parado em…", último documento, vínculo com a malha, próxima data (toque abre) | lista | Restituição e processos | FiscalONE → Imposto do ano → Restituição e processos | index.html:23085-23118 |
| F-PRC-07 | Encerrados (N) (recolhido) | lista | Restituição e processos → fim | FiscalONE → Imposto do ano → Restituição e processos | index.html:23157 |
| F-PRC-08 | Janela "Novo acompanhamento" / "Acompanhamento": Tipo (restituição, malha fina, retificação, imposto a pagar/DARF, parcelamento, processo no e-CAC, outro), Estado, Título, Número do processo, Exercício, Protocolo/recibo, Valor, Aberto em, Prazo/próxima data, Anotações; caixa "Quando marcar Recebido, lançar como renda no BudgetONE"; listas Movimentações no e-Processo, Documentos e Histórico; Excluir / Salvar | janela | "+ Novo" ou toque no acompanhamento | FiscalONE → Imposto do ano → Restituição e processos | index.html:23244-23283; 21600, 21609 |
| F-PRC-09 | Janela "Colar do e-Processo": passos, caixa de texto, "📄 PDFs ou CSV do processo", "Ler", prévia com a declaração de cada processo, "Guardar" | janela | Restituição e processos → 📋 Colar do e-Processo | FiscalONE → Imposto do ano → Restituição e processos | index.html:23164-23228 |
| F-PRC-10 | Atalho do AssistONE: Novo processo | botão | balão do AssistONE, com a tela aberta | AssistONE (só o lugar; quem decide é a conversa ASSISTONE) | index.html:19214-19232 |

### 2.8 Documentos do IR (view t-docs)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| F-DOC-01 | Documentos do IR | tela | FiscalONE → Documentos do IR | FiscalONE → Documentos e deduções → Documentos | index.html:24415 |
| F-DOC-02 | 📎 Carregar arquivos e fotos | botão | Documentos do IR → topo | FiscalONE → Documentos e deduções → Documentos | index.html:24420 |
| F-DOC-03 | Ano AAAA (chips) | filtro | Documentos do IR → topo | FiscalONE → Documentos e deduções → Documentos | index.html:24422; 30243 |
| F-DOC-04 | Estado vazio | cartão | Documentos do IR sem documento | FiscalONE → Documentos e deduções → Documentos | index.html:24427 |
| F-DOC-05 | Indicadores: Rendimentos tributáveis, IR retido, Saúde dedutível, Saldos em 31/12 | cartão | Documentos do IR | FiscalONE → Documentos e deduções → Documentos | index.html:24436 |
| F-DOC-06 | ✍️ Confira N recibos (toque abre o documento para corrigir) | lista | Documentos do IR | FiscalONE → Documentos e deduções → Documentos | index.html:24448 |
| F-DOC-07 | Conferência com a declaração AAAA (com ⓘ; tabelas Rendimentos, Isentos, Saúde e Bens) | cartão | Documentos do IR | FiscalONE → Documentos e deduções → Documentos | index.html:24459 |
| F-DOC-08 | 🩺 Saúde, por pessoa (detalhe recolhido por pessoa) + "Levar ao BudgetONE" | cartão | Documentos do IR | FiscalONE → Documentos e deduções → Documentos | index.html:24481 |
| F-DOC-09 | Janela "Levar ao BudgetONE": escolher o que lançar, "Lançar" | janela | Documentos do IR → Saúde, por pessoa → Levar ao BudgetONE | FiscalONE → Documentos e deduções → Documentos | index.html:24677-24687 |
| F-DOC-10 | 💼 Rendimentos | lista | Documentos do IR | FiscalONE → Documentos e deduções → Documentos | index.html:24495 |
| F-DOC-11 | 🏦 Bens, contas e dívidas em 31/Dez | lista | Documentos do IR | FiscalONE → Documentos e deduções → Documentos | index.html:24508 |
| F-DOC-12 | 👪 Quem é quem (apelido para cada pessoa encontrada nos documentos) | lista | Documentos do IR | FiscalONE → Documentos e deduções → Documentos | index.html:24522 |
| F-DOC-13 | 📂 N documentos lidos (toque abre para editar) | lista | Documentos do IR → fim | FiscalONE → Documentos e deduções → Documentos | index.html:24529 |
| F-DOC-14 | Janela "Lendo documentos" e janela "Pronto": "🔒 Pedem senha" + "Abrir com a senha", "Não consegui ler", "Ver o resultado" | janela | depois de carregar documentos | FiscalONE → Documentos e deduções → Documentos | index.html:24540, 24578-24596; 30247 |
| F-DOC-15 | Janela do documento lido: Ano-calendário, De quem, itens com campos e "ignorar"; "Excluir documento" / "Salvar" | janela | Documentos do IR → toque num recibo ou documento | FiscalONE → Documentos e deduções → Documentos | index.html:24620-24653 |
| F-DOC-16 | Atalhos do AssistONE nesta tela: Ler documentos, Ler comprovante | botão | balão do AssistONE, com a tela aberta | AssistONE (só o lugar; quem decide é a conversa ASSISTONE) | index.html:19214-19232; 30242 |

### 2.9 Deduções (view t-deducoes)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| F-DED-01 | Deduções | tela | FiscalONE → Deduções | FiscalONE → Documentos e deduções → Deduções | index.html:23305 |
| F-DED-02 | Seletor de ano e "Declaração de:" | filtro | Deduções → topo | FiscalONE → Documentos e deduções → Deduções | index.html:23305-23312 |
| F-DED-03 | "📁 Pasta do IR AAAA: N arquivo(s) · N NF(s) faltando" (leva à Pasta do IR) — injetado | cartão | Deduções → topo | FiscalONE → Documentos e deduções → Deduções | nf-ir.js:365-368; index.html:23312 |
| F-DED-04 | "🩺 Saúde AAAA: gasto · volta ~ · fica para o IR ~" (leva à tela Plano de saúde) — injetado | cartão | Deduções → topo | FiscalONE → Documentos e deduções → Deduções | saude.js:185-190 |
| F-DED-05 | Indicadores: Saúde, Educação, Previdência (PGBL), Pensão alimentícia | cartão | Deduções | FiscalONE → Documentos e deduções → Deduções | index.html:23313 |
| F-DED-06 | Cartão explicativo e aviso "Conta a data do PAGAMENTO" | cartão | Deduções | FiscalONE → Documentos e deduções → Deduções | index.html:23314-23319 |
| F-DED-07 | Possíveis esquecidas + "Marcar" (marca o gasto como dedutível) | lista | Deduções | FiscalONE → Documentos e deduções → Deduções | index.html:23328; 30261 |
| F-DED-08 | Listas por tipo de dedução (toque abre o lançamento do BudgetONE) | lista | Deduções | FiscalONE → Documentos e deduções → Deduções | index.html:23330-23336 |

### 2.10 Pasta do IR (tela fora do menu, t-pasta-ir)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| F-PIR-01 | 📁 Pasta do IR AAAA | tela | FiscalONE → Deduções → cartão "Pasta do IR" | FiscalONE → Documentos e deduções → Pasta do IR | nf-ir.js:238-261, 375-380 |
| F-PIR-02 | Seletor de ano | filtro | Pasta do IR → topo | FiscalONE → Documentos e deduções → Pasta do IR | nf-ir.js:238-261 |
| F-PIR-03 | 📎 Subir NFs (PDF) → janela "Conferir as notas fiscais" → guardar | botão | Pasta do IR → topo | FiscalONE → Documentos e deduções → Pasta do IR | nf-ir.js:238-247, 184-194 |
| F-PIR-04 | + Informe de rendimentos | botão | Pasta do IR → topo | FiscalONE → Documentos e deduções → Pasta do IR | nf-ir.js:246 |
| F-PIR-05 | + Outro papel | botão | Pasta do IR → topo | FiscalONE → Documentos e deduções → Pasta do IR | nf-ir.js:247 |
| F-PIR-06 | "N NF(s) ainda faltando" (leva à tela NFs que faltam) | cartão | Pasta do IR | FiscalONE → Documentos e deduções → Pasta do IR | nf-ir.js:249 |
| F-PIR-07 | Listas: Notas fiscais, Informes de rendimentos, Outros papéis (baixar o arquivo) | lista | Pasta do IR | FiscalONE → Documentos e deduções → Pasta do IR | nf-ir.js:250-261 |

### 2.11 NFs que faltam (tela fora do menu, b-nfs, registrada no app BudgetONE)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| F-NFS-01 | 🧾 NFs que faltam | tela | Pasta do IR → "N NF(s) ainda faltando"; fita do FiscalONE | junta com B-NFS → FiscalONE → Documentos e deduções → Notas que faltam | nf-ir.js:215-236, 375-380 |
| F-NFS-02 | 📊 Relatório do IR → janela "Despesas médicas de AAAA (para o IR)" | botão | NFs que faltam → topo | junta com B-NFS → FiscalONE → Documentos e deduções → Notas que faltam | nf-ir.js:220, 302-304 |
| F-NFS-03 | 📎 Subir NFs (PDF) | botão | NFs que faltam → topo | junta com B-NFS → FiscalONE → Documentos e deduções → Notas que faltam | nf-ir.js:220 |
| F-NFS-04 | Listas por grupo, com "Recebi", 📎 anexar e ✕ não precisa em cada nota | lista | NFs que faltam | junta com B-NFS → FiscalONE → Documentos e deduções → Notas que faltam | nf-ir.js:226-232 |
| F-NFS-05 | Estado vazio "Nenhuma NF faltando" | cartão | NFs que faltam | junta com B-NFS → FiscalONE → Documentos e deduções → Notas que faltam | nf-ir.js:224 |

### 2.12 Plano de saúde (tela fora do menu, b-saude, registrada no app BudgetONE)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| F-SAU-01 | 🩺 Plano de saúde (tela do BudgetONE aberta a partir do FiscalONE) | tela | FiscalONE → Deduções → cartão "Saúde AAAA" | junta com B-SAU → BudgetONE → Custos → Compromissos → Plano de saúde | saude.js:144-176, 185-190 |
| F-SAU-02 | + Plano; cartão por plano com "Editar" e link da apólice | cartão | Plano de saúde | junta com B-SAU → BudgetONE → Custos → Compromissos → Plano de saúde | saude.js:147-162 |
| F-SAU-03 | Janela "Novo plano" / "Editar plano": dados do plano, "📄 Ler a apólice (PDF)", "Desligar", Salvar | janela | Plano de saúde → + Plano ou Editar | junta com B-SAU → BudgetONE → Custos → Compromissos → Plano de saúde | saude.js:128-141 |

### 2.13 Cofre da empresa (view t-empresa)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| F-EMP-01 | 🏢 Cofre da empresa | tela | FiscalONE → Cofre da empresa (também pela tela PJ sem empresa e pela Renda do BudgetONE) | FiscalONE → Minha empresa (PJ) → Cadastro e documentos | cofre-empresa.js:88-96, 222; pj.js:227; index.html:30207 |
| F-EMP-02 | + Cadastrar empresa | botão | Cofre da empresa | FiscalONE → Minha empresa (PJ) → Cadastro e documentos | cofre-empresa.js:94 |
| F-EMP-03 | Cartão da empresa: CNPJ, Nome fantasia, Situação, Regime/Anexo, CNAE, Aberta em, Inscrição municipal, Endereço fiscal, Sócios, Contador + "Editar" | cartão | Cofre da empresa | FiscalONE → Minha empresa (PJ) → Cadastro e documentos | cofre-empresa.js:64-87 |
| F-EMP-04 | Janela "Cadastrar empresa" / "Editar empresa": CNPJ, Razão social, Regime, Nome fantasia, Anexo do Simples, Base do DAS (competência ou caixa), Situação, Desde, Data de abertura, Inscrição municipal, CNAEs, Endereço fiscal, Sócios, Contador (honorário, nome, contato, CNPJ), Seu nome no extrato da PJ, Pró-labore (bruto, IRRF, líquido), Contas bancárias + "+ outra conta", Chaves Pix; Apagar / Salvar | janela | "+ Cadastrar empresa" ou "Editar" | FiscalONE → Minha empresa (PJ) → Cadastro e documentos | cofre-empresa.js:105-137 |
| F-EMP-05 | Contas da PJ: "dados completos" de cada conta; "+ conta internacional (para receber do exterior)"; chaves Pix | lista | Cofre da empresa → cartão da empresa | FiscalONE → Minha empresa (PJ) → Cadastro e documentos | cofre-empresa.js:76-77 |
| F-EMP-06 | Janela "Dados completos da conta" (inclui como o robô chama a conta e chaves Pix) | janela | cartão da empresa → Contas da PJ → dados completos | FiscalONE → Minha empresa (PJ) → Cadastro e documentos | cofre-empresa.js:177-183 |
| F-EMP-07 | 📋 Dados para receber → janela "Dados para receber": copiar campo a campo, "Copiar tudo (PT)" / "(EN)", "E-mail (PT)" / "(EN)", "Compartilhar" | janela | cartão da empresa → Contas da PJ → 📋 Dados para receber | FiscalONE → Minha empresa (PJ) → Cadastro e documentos | cofre-empresa.js:76, 188-196 |
| F-EMP-08 | Documentos da empresa: baixar, tirar (✕), validade | lista | Cofre da empresa → cartão da empresa | FiscalONE → Minha empresa (PJ) → Cadastro e documentos | cofre-empresa.js:83-84 |
| F-EMP-09 | 📎 Anexar documento → janela "Anexar documento": Qual documento, Nome, Validade, Arquivo | janela | cartão da empresa → Documentos | FiscalONE → Minha empresa (PJ) → Cadastro e documentos | cofre-empresa.js:86, 138-147 |
| F-EMP-10 | Aviso de documento vencendo | lista | 📥 Pendências (fora do escopo; só referência) | junta com P-GRP-15.2 → 📥 → Falta documento | cofre-empresa.js:209-217 |

### 2.14 PJ (view t-pj)

| id | função | tipo | onde está hoje | lugar novo | fonte no código |
|---|---|---|---|---|---|
| F-PJ-01 | 🏢 PJ | tela | FiscalONE → PJ (também por "Ver no FiscalONE → PJ" na Renda do BudgetONE e pela tela de documentos) | FiscalONE → Minha empresa (PJ) | pj.js:223-260, 291; vinculos.js:507, 724; documentos.js:137 |
| F-PJ-02 | Sem empresa: "Abrir o Cofre da empresa" | botão | PJ sem empresa cadastrada | FiscalONE → Minha empresa (PJ) | pj.js:227 |
| F-PJ-03 | Abas por empresa | aba | PJ → topo | FiscalONE → Minha empresa (PJ) | pj.js:230 |
| F-PJ-04 | Contas desta empresa: "É desta empresa" (marcar conta) e ✕ (tirar conta) | lista | PJ | FiscalONE → Minha empresa (PJ) | pj.js:233-235 |
| F-PJ-05 | O mês: seletor de mês; tabela Faturamento, Conversão US$→R$, DAS, DARF, Contador, TFE, Tarifas, Pró-labore líquido → PF, Distribuição de lucros → PF | lista | PJ | FiscalONE → Minha empresa (PJ) | pj.js:237-245 |
| F-PJ-06 | Saldo das contas da PJ | cartão | PJ | FiscalONE → Minha empresa (PJ) | pj.js:246 |
| F-PJ-07 | Fator R (12 meses) | cartão | PJ | FiscalONE → Minha empresa (PJ) | pj.js:248-253 |
| F-PJ-08 | Calendário fiscal + "Criar como contas fixas da PJ" / "Completar" | cartão | PJ | FiscalONE → Minha empresa (PJ) | pj.js:255 |
| F-PJ-09 | Receita, custos e margem (12 meses): gráfico + tabela — injetado | gráfico | PJ | FiscalONE → Minha empresa (PJ) | pj-gestao.js:228-234 |
| F-PJ-10 | Contas a receber e a pagar: "+ A receber (nota emitida)", "+ A pagar", listas A receber / A pagar (90 dias), "recebi" / "paguei" — injetado | lista | PJ | FiscalONE → Minha empresa (PJ) | pj-gestao.js:193-201 |
| F-PJ-11 | Janela de nova conta a receber / a pagar: Cliente ou Fornecedor, Descrição, Número da nota, Valor, Moeda, Recebimento previsto / Vencimento | janela | PJ → Contas a receber e a pagar → + A receber / + A pagar | FiscalONE → Minha empresa (PJ) | pj-gestao.js:236-246 |
| F-PJ-12 | Fluxo de caixa da PJ — injetado | cartão | PJ | FiscalONE → Minha empresa (PJ) | pj-gestao.js:205 |
| F-PJ-13 | Custos do negócio pagos no CPF: por lançamento, "Do negócio" / "Da casa" / "Dividido %" — injetado | lista | PJ | FiscalONE → Minha empresa (PJ) | pj-gestao.js:215-222 |
| F-PJ-14 | 🔁 Troca de empresas (lista de passos para marcar) — injetado | lista | PJ | FiscalONE → Minha empresa (PJ) | pj-oportunidades.js:189-191, 201 |
| F-PJ-15 | 💡 Oportunidades: cartões de regras (Fator R, exportação, despesas de casa, mistura de contas, reforma tributária), "Revisei: lembrar daqui a 6 meses", "✨ Pergunte à IA" — injetado | cartão | PJ | FiscalONE → Minha empresa (PJ) | pj-oportunidades.js:168-172 |
| F-PJ-16 | DRE simples + "📦 Pacote do contador" — injetado | cartão | PJ | FiscalONE → Minha empresa (PJ) | pj-oportunidades.js:179 |
| F-PJ-17 | Janela "Pacote do contador": "⬇️ Baixar o resumo e os lançamentos (CSV)" e "✉ E-mail para o contador" | janela | PJ → DRE simples → 📦 Pacote do contador | FiscalONE → Minha empresa (PJ) | pj-oportunidades.js:224-232 |
| F-PJ-18 | 📖 Glossário fiscal (termos que abrem explicação) — injetado | lista | PJ | junta com I-GLO → Ajuda e mais → Aprender → Glossário (os termos fiscais entram no glossário único, com ⓘ na tela) | pj-oportunidades.js:195 |
| F-PJ-19 | 🧾 Notas e DAS do mês: notas por competência, exportação, IBS/CBS, "DAS da competência…" (estimativa, vencimento, pago), base competência ou caixa — injetado | cartão | PJ | FiscalONE → Minha empresa (PJ) | pj-notas.js:86-118 |
| F-PJ-20 | ⬆️ Importar extrato do banco da PJ (CSV ou OFX) → janela "Extrato do banco da PJ: prévia" → "Importar N" | botão | PJ → fim | FiscalONE → Minha empresa (PJ) | pj.js:258; bs2-extrato.js:184-196 |
| F-PJ-21 | Recibo do exterior × cartão: janela "Recibo × cartão" ("💼 Do negócio" / "🏠 Da casa", "Não é este lançamento", "Procurar de novo", "Não esperar mais") e "Qual lançamento é este recibo?"; alimenta "Custos do negócio pagos no CPF" | janela | 📥 Pendências e "Colar print" do BudgetONE (fora do escopo; só referência) | junta com P-GRP-09 → BudgetONE → Lançamentos → A conferir → Recibos esperando o cartão | recibo-exterior.js:134-142, 188-191 |
| F-PJ-22 | Sugestões e lembretes da PJ (cadastrar empresa, transferir para a PJ, lembrete de 2027 das notas) | lista | 📥 Pendências (fora do escopo; só referência) | junta com P-GRP-05 → 📥 → A receber e acompanhar e 📥 → Avisos | pj.js:264-288; pj-notas.js (pjn-anotei) |

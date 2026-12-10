# Prompt para o Claude no Chrome: mapear a navegação do BudgetONE

09/Dez/2026 · versão 2. Para o dono usar no Claude no Chrome, com o MoneyTRIO aberto e já logado.

Versão 2: o BLOCO BASE e as rodadas 2 a 6 foram corrigidos com o inventário do código (3.155): nomes exatos na tela,
o que grava sem botão Salvar, os botões perigosos de cada tela e o bloqueio automático. A rodada 1 ficou como na versão 1
(já rodada).

**Como usar:**

1. Abra https://moneytrio.solverone.com.br no Chrome. Se aparecer "MoneyTRIO bloqueado", entre você mesmo com o PIN ou a
   digital. Você está logado quando vê a tela com os 3 cartões (BudgetONE, InvestifyONE, FiscalONE), o ☁ no canto e a
   contagem de lançamentos embaixo do BudgetONE.
2. Abra o Claude no Chrome e comece **uma conversa nova para cada rodada**. Em cada uma, cole o **BLOCO BASE** e, logo
   depois, o bloco da rodada.
3. Ao fim de cada rodada, copie o relatório que ele devolver e cole na conversa do MoneyTRIO no Claude Code. Os valores e
   os nomes já vêm mascarados.
4. As imagens (prints) que ele tirar ficam no seu computador e na conversa do Chrome. **Não vão para o GitHub**: o
   repositório é público e as telas mostram dados reais.

---

## BLOCO BASE (cole sempre primeiro)

```
Você vai mapear a navegação de um aplicativo web de finanças da família, o MoneyTRIO
(https://moneytrio.solverone.com.br), já aberto e logado nesta aba. O objetivo é documentar, como um USUÁRIO veria, onde
fica cada função, quantos cliques leva, o que está repetido, confuso ou fora de lugar. O app vai ser redesenhado do zero
e este mapa é a base. Responda em português do Brasil.

ESTA É A CONTA REAL DA FAMÍLIA. VOCÊ SÓ OLHA. REGRAS QUE NÃO PODEM SER QUEBRADAS:

1. Somente leitura. Pode: clicar em menus, abas, cartões, "Avançado", setas de abrir/fechar e botões que só ABREM uma
   janela; rolar; passar o mouse; tirar print. Ao abrir uma janela ou formulário, tire o print e feche com "Cancelar",
   "Fechar", "✕" ou a tecla Esc. Clique só no que está visível na tela, mirando nele; nunca clique por script.
2. Nunca clique em Salvar, Confirmar, Aplicar, Enviar, Excluir, Apagar, Remover, Juntar, Pagar, Marcar como pago, Importar,
   Desfazer, nem em nada que grave. Nunca digite em campo nenhum, a não ser na caixa de busca para ver as sugestões (e
   apague depois). Nunca marque nem desmarque caixas ou chaves (interruptores).
   ATENÇÃO: em Configurações, listas de escolha, caixinhas e chips GRAVAM NA HORA, sem botão Salvar. Só olhe. Chips de
   período e abas são seguros (pode trocar e voltar ao que estava), MENOS os chips de idioma (PT/EN) e as opções de Tema:
   nunca toque neles.
   ATENÇÃO: no 📥 e nas listas, botões como "✓ Confirmar", "Corrigir", "✓ Conferido", "✓ Já paguei", "Não vou pagar",
   "ok, entendi", "Anotei" gravam com um toque, sem perguntar. Não toque.
   ATENÇÃO: "Cancelar" nem sempre fecha. Em "Mandar e-mails para o MoneyTRIO" ele cancela o e-mail autorizado. Se
   aparecer uma janela cinza do próprio navegador com "OK" e "Cancelar", não responda: pare e me avise.
   "Agora não (começar vazio)" também NÃO é um fechar seguro.
3. Botões PROIBIDOS (nem passe perto; só anote que existem e onde):
   - "Limpar e recarregar" · "Sair" / "Sair da conta" · "remover" (aparelho) · "Remover acesso" (robô) · "Tirar da lista"
   - "Trocar o PIN" · "Criar o PIN da conta" · "Bloquear agora" · a chave "Desbloquear com a digital neste aparelho" ·
     qualquer coisa de passkey, digital ou biometria ("cadastrar")
   - "Renomear" e "Nova categoria" (renomear junta categorias sem avisar) · "Desfazer importação" · "Carregar documento",
     enviar arquivo, colar print
   - "Sincronizar com o banco agora" (limite de 10 por dia) · "Buscar agora" · "Atualizar cotações" · "Perguntar à IA" ·
     qualquer botão de Google Drive, Planilha espelho, WhatsApp, Compartilhar, e-mail ou "Ver pedidos de acesso"
   - "Apagar tudo" · "Restaurar de arquivo" · "Restaurar da nuvem" · "Desconectar" · "Baixar backup" · "Gerar index.html
     com a minha senha" · "Importar compromissos" · "Importar de uma planilha" · "Importar histórico"
   - "Liberar" · "Preparar a visão da família" · "Qual destas fichas é você?" · "Não são" · "Autorizar o robô nesta
     família" · "Os números são iguais: aprovar" · "Não fui eu: recusar" · "Tentar de novo os não aceitos" · "Levar para
     a nuvem" · "Usar só neste aparelho" · "Sair e apagar a cópia deste aparelho" · "Entrar com a digital num aparelho novo"
   - "Encerrar vínculo" · "Novo valor a partir de…" · "Pró-labore" / "Distribuição de lucros" · "Lançar a parte da
     família" · "Cardápio por foto" · "Conferir a conta do bar" · "Instalar o app" · "Enviar um aviso de teste" ·
     "Permitir avisos neste navegador"
   - Na janela ✨ IA e no AssistONE: pode abrir, tirar print e fechar; nada lá dentro (nem "Perguntar ao assistente",
     "Desligar o AssistONE" ou "Recomeçar o passo a passo e as dicas").
4. Se aparecer a tela "MoneyTRIO bloqueado", pedido de PIN, de digital ou qualquer janela do Windows ou do Chrome pedindo
   senha: PARE e me avise. Nunca digite PIN nem senha.
   O app bloqueia sozinho após 15 min sem uso ou 10 min com a aba em segundo plano: não deixe a aba parada nem troque de
   aba por muito tempo. Se aparecer "Por segurança, o MoneyTRIO vai bloquear em N s", clique em "Continuar usando" (este
   é seguro e deve ser clicado).
5. Se algo mudar sem você querer (um aviso de "salvo", um valor diferente), pare e me conte exatamente o que clicou.

PRIVACIDADE DO RELATÓRIO (ele vai ser colado em outro lugar):
- Troque todo valor em dinheiro por "R$ ●●●" (pode dizer "valor de 4 dígitos", mas nunca o número).
- Troque nomes de pessoas por "Pessoa A", "Pessoa B"…; de empresas e lojas por "Empresa 1", "Loja 1"…
- Nunca escreva final de cartão, conta, CPF, CNPJ, e-mail, endereço ou telefone.
- Nomes de bancos e de categorias podem ficar.

COMO MAPEAR CADA TELA (para cada item do checklist da rodada):
- Caminho: os cliques a partir da tela inicial (ex.: "Hub → BudgetONE → ☰ → Custos → aba Vencimentos") e quantos são.
- Print: tire um print e dê um código (T-01, T-02…). Se não conseguir tirar, diga.
- O que aparece: título, abas, filtros, botões, cartões, gráficos, textos de ajuda (com os nomes exatos que estão na tela).
- Janelas que abrem a partir dela (abrir e cancelar) e o que tem dentro.
- Estado vazio: se aparece "nada aqui" e se ele diz o que fazer.
- Problemas: termo difícil para leigo, texto em inglês na tela em português, coisa repetida em outro lugar ("duplicado
  de: …"), botão que não faz nada, lentidão (mais de 3 s), erro, sobreposição, coisa cortada.
- Achou algo que NÃO está no checklist? Anote como "inesperado".
- Não achou um item do checklist? Anote como "não encontrado" e onde procurou.

AVALIE CADA TELA DE 0 A 2 NESTES 10 CRITÉRIOS (boas práticas de apps de finanças):
 C1 Um botão só para lançar algo novo, sempre no mesmo lugar
 C2 Um número claro no topo que responde a pergunta da tela
 C3 Cor só no dado (verde entrada, vermelho saída), o resto neutro
 C4 Mostra quando os dados foram atualizados ("atualizado há X")
 C5 Estado vazio que diz o que fazer
 C6 Ajustes desta função num lugar só (não espalhados em Configurações)
 C7 Linguagem de leigo, sem jargão
 C8 Até 3 cliques a partir da tela inicial
 C9 Nada repetido em outra tela
 C10 Cabe na tela sem confusão (pouca coisa ao mesmo tempo)
E dê um veredito: MANTER, JUNTAR com (qual), MUDAR DE LUGAR para (onde) ou TIRAR.

LIMITE: você está vendo pelo login do chefe da família. O que outros papéis (responsável, dependente) veem não dá para
conferir daqui: marque "não verificável deste login".

FORMATO DO RELATÓRIO (no fim da rodada, um bloco só em Markdown):
## Rodada N: <nome>
### Tabela do checklist
| Item | Situação (encontrado / não encontrado / inesperado) | Caminho e nº de cliques | Prints | Duplicado de | Nota C1..C10 (soma) | Veredito |
### Detalhe por tela
(o que aparece, janelas, problemas, com os códigos dos prints)
### Os 5 piores problemas desta rodada
### O que não consegui verificar e por quê

Quando eu colar o bloco da rodada, comece. Não pergunte se pode começar.
```

---

## RODADA 1: Tela inicial e cabeçalho

```
RODADA 1: Tela inicial (hub) e cabeçalho. Checklist:
1. Hub com os 3 cartões: BudgetONE, InvestifyONE, FiscalONE (o que cada cartão diz, o rodapé de cada um, o texto do
   rodapé da página sobre "dados criptografados", a versão).
2. Ícone ☁ no canto superior direito do hub: o que mostra ao passar o mouse e ao clicar (só abrir e fechar).
3. Botão redondo de ajuda no canto inferior direito (AssistONE): abrir, ver o menu, fechar. Não faça perguntas.
4. Avisos que aparecem sozinhos no canto (ex.: "1 vencimento passado bateu com lançamentos"): o que dizem, se somem.
5. Entrar no BudgetONE pelo cartão.
6. Cabeçalho do BudgetONE, da esquerda para a direita: ☰, nome do app, a fita de avisos que corre (vencimentos), ✨,
   🔍 busca, 📥 caixa de entrada (com contador), ☁, avatar com as iniciais. Para cada um: o que é, o que abre.
7. Busca 🔍: digite "mercado" só para ver as sugestões, tire print, apague.
8. Menu do avatar (perfil): liste todos os itens em ordem (esperado: Configurações, Dados salvos / Segurança e aparelhos,
   Tema Escuro / Pérola / Claro, Atualizar cotações, Planilha espelho, Ajuda e tutorial, Perguntar à IA, Todos os apps
   (portal), Sair). NÃO clique em Atualizar cotações, Planilha espelho, Perguntar à IA nem Sair.
9. Rodapé do menu lateral: seletor de mês ("Dezembro de 2026") e "Nível das explicações" (Iniciante, Médio, Expert): o
   que cada um muda (pode trocar o nível e voltar ao que estava).
10. Existe em algum lugar uma tela para "conectar ao Supabase", digitar endereço ou chave de banco de dados, ou escolher
    "onde ficam os dados"? Procure no hub, no menu do perfil e no ☁. Diga o que achou ou que não existe.
```

## RODADA 2: Painel e Lançamentos

```
RODADA 2: BudgetONE → Painel e Lançamentos. Para entrar: no hub, cartão BudgetONE (abre no Painel). Para voltar ao hub:
clique no nome "BudgetONE ▾" no topo → "⌂ Início". Checklist:
1. Painel, filtros de período: chips "Mês atual", "Mês passado", "Ano atual", "Últimos 12 meses", "Últimos 24 meses",
   "Tudo", a lista "Ano…" e "▾ Mais filtros" (Grupo, Categoria, Quem pagou/recebeu, Como pagou, Marcados, De/Até).
   Anote qual período estava escolhido, teste dois e VOLTE ao original.
2. Painel, os 4 números do topo ("Entrou por mês", "Saiu por mês", "Sobrou por mês", "Custo de viver"): clique em cada
   um, anote aonde leva, volte pelo ☰ → Painel.
3. Painel, blocos de baixo, na ordem em que aparecem. Esperados (só aparecem se houver dado): "Precisa da sua atenção",
   "📐 Indicadores do mês", "🏦 Conferência com o banco", "Orçamento do mês" ou "Projeção do mês", "Contas fixas do mês"
   (+ "Ver todas"), "Estornos e reembolsos a receber", cartões de crédito, dívidas, parcelados, saldo previsto, convite
   do RachAI, "Para onde foi" (rosca + barras + "Peso na renda"), "Mês a mês", "Os meses caros do seu ano", "As dez
   maiores contas". Diga quais apareceram, quais não, e em que ordem.
4. "Para onde foi": toque num grupo (abre categorias e lançamentos), print, volte. "Mês a mês": toque num mês, print.
5. Qual é o número principal do Painel? Ele responde "quanto ainda dá para gastar este mês" ou outra pergunta? Quanto
   precisa rolar para ver tudo?
6. Lançamentos, cabeçalho: "📎 Carregar arquivos e fotos" (abra a janela, print, feche SEM tocar em "Escolher arquivos",
   "Tirar foto" ou "Colar"), o "?" ao lado (abra e feche) e "+ Novo" (abra o formulário "Novo lançamento", print, liste
   os campos, feche com "Cancelar").
7. Lançamentos, cartões do topo (se houver): "Comprovantes a conferir", "💵 Recebi em dinheiro", "Possíveis repetidos",
   avisos de origem / nota fiscal / pré-autorização. Só ler.
8. Lançamentos, números ("Lançamentos", "Entrou", "Saiu", "Foi investir"), filtros (período; no título das colunas: Data,
   Categoria, Valor; menus "Quem pagou", "Como pagou", "Marcados"), a busca (digite "mercado", print, apague), a
   paginação ("‹ anterior" · "página X de Y" · "próxima ›"). Existe seleção de vários lançamentos ou ação em lote?
9. Toque em uma linha: abre "Editar lançamento". Print, liste os campos e botões (Valor, Data, Grupo, Categoria,
   Descrição, Com que frequência, Como pagou, Quem pagou/recebeu, Observação, pontos/cashback, IRPF, favorito, revisar;
   "Salvar", "Excluir"). Mostra de onde veio o lançamento (robô, arquivo, à mão)? Feche com "Cancelar". NUNCA "Salvar"
   nem "Excluir".
10. Como aparecem na lista: transferência entre contas (bloco "↔ Transferências entre contas"), pagamento de fatura,
    estorno, compra parcelada. E o tempo para abrir cada tela (mais de 3 s?).
```

## RODADA 3: Custos e Renda

```
RODADA 3: BudgetONE → Custos e Renda (☰ → 📌 Custos; ☰ → 💰 Renda). Checklist:
1. Custos, botão "+ Adicionar": abra, print, liste as opções (esperadas: "📌 Nova conta fixa", "✨ Passo a passo",
   "⬆ Importar de uma planilha", "Valor a receber", "Assinatura já paga", "De um contrato (PDF)", "Chegou um boleto
   (PDF)", "Seguro (apólice)", "Seguro, preencher à mão", "Transferência agendada no banco"). Feche sem escolher nada.
2. Custos tem 3 abas: "Gestão de gastos", "Gastos planejados", "Detalhamento" (no celular: Gestão, Planejados,
   Detalhamento). Viagens, Carro e Material escolar saíram do ☰ e moram aqui dentro: confirme onde.
3. Aba "Gestão de gastos": números do topo; "🗂 Por categoria" (período "Este mês · Mês passado · Últimos 12 meses";
   toque num grupo abre o acompanhamento, volte com "‹ Voltar"); "📅 Vencimentos" ("Este mês" | "Próximos 45 dias", "Só
   pendentes", menus Categoria e Conta). NÃO toque no botão colorido de estado de cada vencimento (ele marca como pago).
4. Ainda em Gestão: "📉 Saldo previsto das contas" (tocar numa conta abre o gráfico; não use "ajustar"); cartões "A
   receber", transferências agendadas, assinaturas, seguros, saúde; aviso "N vencimentos passaram sem você marcar nada".
5. Ainda em Gestão, a tabela de compromissos: liste os ícones de cada linha (☆, 📋, ↗, ⧉, ⏭, "Editar",
   "desligar"/"reativar") e diga se um leigo entende cada um. Só "Editar" pode ser aberto (print, "Cancelar"). Os outros
   gravam sem perguntar. Também "⏭ Rolar para o próximo ano" e "Encontrei N que se repetem": só anotar.
6. Aba "Gastos planejados": "🧾 Impostos do ano", "🧳 Viagens e eventos" ("+ Nova viagem": abrir, print, "Cancelar"),
   "💳 Parcelados no cartão", "📚 Material escolar".
7. Aba "Detalhamento": Veículo, Habitação, Dependentes. Toque num grupo: barras por mês e "⚙ Configurações deste custo"
   (só olhar: as caixinhas gravam na hora).
8. Onde mora cada conceito (anote TODOS os lugares): cartões e faturas, débito automático, "débito não caiu",
   boletos, assinaturas, seguros, veículos, saúde, consórcio, dívidas, parcelados. Pode estar em Custos, no Painel, em
   Configurações → "Bancos e cartões" ou no 📥.
9. Renda: "+ Nova renda" (abrir, ver os tipos, "Cancelar"); chips "📊 Visão geral", "💼 Trabalho", "🏢 Faturamento
   Empresas", "🎫 Benefícios", "🏘️ Outras rendas". Em Trabalho: abra um emprego com ▸ e só LISTE os botões ("Importar
   histórico", "Novo valor a partir de…", "Encerrar vínculo", perguntas "Sim, informar o valor novo…" / "Não, foi
   extra", "Pró-labore" / "Distribuição de lucros", "Ver no FiscalONE → PJ"). Não clique em nenhum. Onde se carrega
   holerite, Carteira de Trabalho e FGTS?
10. Categorias e meios de pagamento: em que telas se vê a lista de categorias e grupos; dá para criar, renomear, juntar
    ou apagar, e onde (NÃO altere). A lista do "Como pagou" é a mesma em todo lugar? E conceitos repetidos entre Custos,
    Renda e Configurações (ex.: Salário em Renda × "Salário" × "Salários" em Configurações).
```

## RODADA 4: Fluxo, Projeção, Preços e RachAI

```
RODADA 4: BudgetONE → Fluxo, Projeção, Preços e RachAI (☰ → 📈 Fluxo, 🔮 Projeção, 🏷️ Preços, 🍽️ RachAI). Checklist:
1. Fluxo: período; números ("Entrou no período", "Gastou no período", "Sobrou no período", "Foi para investimento",
   "Patrimônio de hoje", "Variação do patrimônio no período"); cartão "O que você tem, e o que entra e sai" com o gráfico
   ("Bruto · Líquido" se houver dívida); bloco "Por categoria" (tocar num grupo e "ver" é ok; NÃO marcar como fixa nem
   definir limite).
2. Existe uma visão "de onde vem, para onde vai" o dinheiro (entradas por origem → gastos por grupo → sobra)? Como o
   Fluxo mostra isso hoje?
3. Projeção: números ("Custa hoje", "Em 12 meses", "No padrão de vida atual", "Só com o essencial", "Patrimônio de
   hoje"); "Quanto a mesma vida vai custar" ("por mês" | "por ano", grupos que abrem com ▸, linha "💳 Parcelas de
   dívidas" com o "i", "mais colunas", "todos os anos"); "Quanto tempo a carteira aguenta". O link "Mudar a correção em
   Carteira → Dívidas" leva para outro app: anote aonde e volte.
4. Quantos "previstos" diferentes existem e onde: Painel ("Orçamento do mês" / "Projeção do mês", saldo previsto), Custos
   ("📉 Saldo previsto das contas", Vencimentos), Projeção, "Mês a mês". Usam os mesmos números?
5. Preços: "+ Anotar preço" (abrir, print, "Cancelar"), a caixa "Para que serve", a tabela (Item · último preço ·
   variação · ao ano · registros), o histórico de um item (tocar na linha). Relação com "📈 Alerta de salto de preço"
   em Configurações.
6. Orçamento ou limite por categoria: onde se define (Fluxo "Por categoria", Custos "Avisar se passar de", Painel
   "Orçamento do mês"?). Só olhar.
7. RachAI: abas "🍽️ Mesas" e "🧳 Viagens". Se houver mesa ou viagem, abra uma e só olhe. NÃO crie mesa ou viagem, NÃO
   use "📷", "📤 Compartilhar", "🏠 Lançar a parte da família" nem "… nos Gastos planejados". Viagens do RachAI × Viagens
   em Custos → Gastos planejados: são a mesma coisa?
8. Gráficos de todas estas telas: tem legenda? As cores fazem sentido (verde entra, vermelho sai)? Dá para entender sem
   explicação?
9. Comparação com o mês anterior: onde aparece no app?
10. Conceitos repetidos entre Fluxo, Projeção, Painel e Custos.
```

## RODADA 5: Configurações

```
RODADA 5: Configurações. Entre pelo ☰ → ⚙️ Configurações e também pelo avatar (👤) → ⚙️ Configurações: é a mesma tela?
Em qual aba abre cada vez? Todo cartão vem FECHADO: clique no título para abrir (seguro). Dentro dos cartões NÃO mexa em
nada: listas, caixinhas e chips gravam na hora. Proibido nesta rodada: o "Abrir" de "Limpar e recarregar", o "Abrir" de
"Dados para abrir arquivos com senha" (mostra documentos da família), "Apagar tudo", "Restaurar…", "Baixar backup",
"Desconectar", "Conectar Google Drive", "Gerar index.html…", "Salvar chaves", o 👁 dos campos de chave, os chips de idioma,
o Tema, a barra de baixo (↑ ↓ × + e arrastar), "Liberar", "Preparar a visão da família", "Qual destas fichas é você?",
"Juntar", "Sincronizar com o banco agora", "cadastrar" (biometria), "Sair", "Enviar um aviso de teste". Checklist:
1. As 4 abas do topo: "Compartilhadas", "InvestifyONE", "BudgetONE", "FiscalONE", com o subtítulo de cada uma. O texto
   "valem nos dois apps" ainda aparece (são três apps)?
2. Aba BudgetONE, cartões esperados nesta ordem: Renomear categoria · Família no MoneyTRIO · Dados do banco · Limpar e
   recarregar os dados financeiros · Bancos e cartões · Feriados · Salário · A fita do BudgetONE · Como o BudgetONE conta
   · A barra de baixo no celular — BudgetONE · Salários. Para cada: título exato, a linha de resumo com ele fechado, o
   que tem dentro aberto.
3. Aba Compartilhadas, esperados: Preferências · 🔐 Segurança e aparelhos · 👥 Pessoas da família · 📄 Planilha espelho ·
   👪 Família no MoneyTRIO · 📈 Alerta de salto de preço · 📋 Contas de outras pessoas que chegam no meu e-mail · 🔑 Dados
   para abrir arquivos com senha · 📲 Instalar o app · 📧 Mandar e-mails para o MoneyTRIO · Chaves gratuitas · Onde seus
   dados ficam salvos · Levar a carteira para dentro do site (com senha) · Sincronizar com o Google Drive · Versão e o
   que mudou · Uso, sigilo e responsabilidade · Idioma e formatos · Conta · 🔔 Avisos · 📲 Instalar na tela de início ·
   Entrar e compartilhar. Mesmo formato do item 2. Nomes de pessoas e e-mails: mascarar.
4. Abas InvestifyONE e FiscalONE: só a lista de títulos (esperados: Fita de cotações e notícias, Cota das fontes gratuitas
   hoje, De onde vêm os dados, barra de baixo, Salários). "Família no MoneyTRIO" e "Salários" aparecem em várias abas?
5. Duplicados: confirme cada um e onde: Instalar o app (2 cartões + item do ☰) · Google Drive (2 ou 3 lugares) · Salário ×
   Salários (repetido nas abas) × Renda → Trabalho · digital/biometria (cartão Conta, Entrar e compartilhar, Segurança e
   aparelhos) · PIN/bloquear (Segurança, Levar a carteira…, Conta "Trocar a senha") · Sair (avatar, Segurança, Conta) ·
   backup e "onde ficam os dados" · Tema (Preferências × avatar) · Nível das explicações (Preferências × ☰) · AssistONE
   (Preferências × avatar × balão) · Família (Pessoas da família × Família no MoneyTRIO × 📥) · Avisos (🔔 Avisos × fita ×
   salto de preço × 📥) · Planilha espelho (avatar × cartão).
6. Textos que podem estar desatualizados: copie a frase exata e diga se contradiz o rodapé do hub ("Dados criptografados
   no seu aparelho antes de ir para a nuvem…"): "Onde seus dados ficam salvos" (fala de nuvem SolverONE?), "Uso, sigilo e
   responsabilidade" ("Nada é enviado a servidor…"?), "Conta" ("sem servidor"?), "Entrar e compartilhar" ("O que ainda
   precisa de servidor"?), o rodapé "Avisos legais e privacidade" de qualquer tela, e o passo a passo do Google Drive
   (endereço antigo?).
7. Idioma: em "Idioma e formatos", quais chips aparecem (PT, EN, ES?). NÃO clique neles.
8. Supabase / banco de dados / endereço ou chave do servidor: confirme que não existe tela para isso. Chaves que existem:
   "Chaves gratuitas" (cotações), "ID do cliente OAuth" (Google Drive) e a chave da janela ✨ IA. Não abra o conteúdo.
9. Contagem: quantos cartões por aba e no total; quanto precisa rolar em cada aba.
10. Proposta: reorganize tudo em 5 a 8 grupos (ex.: Conta e segurança, Família, Bancos e robô, Categorias e regras,
    Aparência e idioma, Dados e backup, Sobre), diga o que TIRAR (legado de antes da nuvem) e liste os 10 ajustes mais
    difíceis de achar.
```

## RODADA 6: Segurança e aparelhos, e a caixa 📥

```
RODADA 6: Segurança e aparelhos, e a caixa 📥 ("Pendências"). Checklist:
1. Abra "🔐 Segurança e aparelhos" pelos 3 caminhos: o ☁ da barra do topo; avatar (👤) → "☁️ Dados salvos · hh:mm";
   Configurações → Segurança e aparelhos → "Abrir". É a mesma tela? Feche sempre pelo "✕".
2. Os 5 blocos, na ordem: ☁️ Seus dados (frase de estado, "Ver detalhes" pode abrir: mascarar o e-mail) · 🔢 PIN e
   digital ("O que é isso?" pode abrir) · 📱 Seus aparelhos (lista "No MoneyTRIO" / "Em outros apps SolverONE") · 🤖 Robô
   do banco · ⏏ Sair. Abra só "Avançado", "Ver detalhes" e "O que é isso?". NADA mais: "Trocar o PIN", "Bloquear agora",
   a chave da digital, "remover…", "Tirar da lista", "Ver pedidos de acesso", "Entrar com a digital num aparelho novo…",
   "Buscar agora", "Remover acesso", "Autorizar o robô…", "Sair da conta", "Sair e apagar a cópia…", "Usar só neste
   aparelho", "Tentar de novo os não aceitos", "Levar para a nuvem…" são proibidos.
3. Um leigo entenderia cada bloco? (PIN da conta, digital neste aparelho, aprovação de aparelho novo, "Primeira vez",
   robô autorizado, o que é "não aceitos").
4. Quantos lugares do app falam de PIN, digital, biometria, aparelho, bloquear ou sair? Confirme: Segurança e aparelhos;
   Configurações → "Conta" (caixinha "Desbloquear com a digital deste aparelho", "Trocar a senha", "Sair"); "Entrar e
   compartilhar" ("Biometria neste aparelho → cadastrar"); "Levar a carteira para dentro do site" ("Bloquear agora neste
   aparelho"); "Família no MoneyTRIO" ("Criar o PIN"); avatar ("⏏ Sair"). Algum outro?
5. 📥: abra. A janela se chama "Pendências"? Liste a busca "Buscar no 📥 (texto ou valor)", a ordem "↓ Mais novos" /
   "↑ Mais antigos", os chips-índice e, na ordem, TODOS os grupos com o número de cada. Grupos possíveis (só aparecem
   com item): Declaração do IR · Conta vai ficar negativa · Confirmar classificação · Contas atrasadas · Empresa (PJ) ·
   Valores a receber · Parece conta fixa: cadastrar? · Comprovantes a conferir · Recibos esperando o cartão · Documentos
   que o app pede · Foi viagem? · Família e segurança · Trabalho e renda · Dívidas e parcelas · Avisos do app.
6. Para cada grupo: o que pede para a pessoa fazer, se dá para entender, os botões que tem (só listar: "✓ Confirmar",
   "Corrigir", "✓ Conferido", "✓ Já paguei", "Não vou pagar", "ok, entendi", "Anotei" gravam com um toque) e se o mesmo
   assunto aparece em outra tela (duplicado de: Painel "Precisa da sua atenção", Custos → Vencimentos, Lançamentos →
   "Comprovantes a conferir", Renda…). Grupos com mais de 10 itens vêm fechados: abra e use "Mostrar mais" se precisar.
7. O contador vermelho do 📥: bate com a soma dos grupos? Diz o que é urgente?
8. Rodapé do 📥: "🔔 Avisos" (leva a Configurações → 🔔 Avisos: pode clicar e voltar) e "Fechar".
9. Avisos fora do 📥: a fita que corre no topo, os avisos que surgem no canto, o Painel "Precisa da sua atenção", o aviso
   "N vencimentos passaram sem você marcar nada" em Custos. Repetem o 📥?
10. Proposta: como agruparia o 📥 em no máximo 5 grupos, e o que deveria sair dele (vira notificação, vira tela, some).
```

## RODADA 7: InvestifyONE

```
RODADA 7: InvestifyONE. Para entrar: no hub, cartão InvestifyONE; ou, de dentro do BudgetONE, nome do app no topo
("BudgetONE ▾") → "📈 InvestifyONE". Menu ☰ esperado: Painel · Carteira · Movimentações · Mercado · Notícias · Prognóstico ·
Coach · Glossário · Configurações (· Instalar o app, proibido). Nesta rodada também é PROIBIDO: "Novo investimento",
"Nova movimentação", "Importar extrato", "Ler comprovante", "Posições do consórcio (CSV)", "Fatura do cartão…", digitar
um código de ativo no Mercado (gasta cota das fontes de cotação), "Buscar notícias"/atualizar notícias, mexer em
qualquer campo, barra deslizante ou chip do Prognóstico que não seja só de visualização (se não tiver certeza, não toque).
Na barra de baixo do celular e no rodapé do ☰: só olhar. Checklist:
1. Cabeçalho do InvestifyONE: a fita do topo (cotações? notícias?), os mesmos ícones do BudgetONE (✨, 🔍, 📥, ☁, avatar)?
   O que muda em relação ao BudgetONE? O "Nível das explicações" aparece no pé do ☰?
2. Painel: todos os blocos de cima para baixo (quanto está investido, quanto rendeu, como está dividido, Brasil × exterior,
   gráficos), o número principal, se mostra quando as cotações foram atualizadas, os atalhos do topo. Diga o que se
   clica e aonde leva.
3. Carteira: abas (ex.: Investimentos, Dívidas, outras), colunas, filtros, ordenação, totais. Toque numa linha: o que
   abre (print, feche com "Cancelar"/"✕"). Na aba Dívidas, "+ Dívida" (abrir, print, "Cancelar"). Moeda: como mostra
   ativos em dólar.
4. Movimentações: lista, colunas, filtros, tipos (aporte, compra, venda, resgate, provento). Toque numa linha: abrir e
   cancelar. Como um aporte aqui aparece (ou não) no BudgetONE ("Foi investir")?
5. Mercado: o que mostra sem digitar nada (índices, moedas, lista?). Não pesquise ativo. Anote de onde vêm as cotações
   e se diz a hora.
6. Notícias: assuntos, fontes, filtros, como é cada manchete (abre fora do app?). Não peça para buscar de novo.
7. Prognóstico: o que projeta, até quando, que suposições usa (taxa, aporte, inflação), o que dá para mudar (só
   descrever, não mexer). Compare com BudgetONE → Projeção "Quanto tempo a carteira aguenta": usam o mesmo patrimônio?
8. Coach: lista das aulas; abra UMA aula, print, volte. Glossário: busca (digite "CDI", print, apague), quantos termos,
   como o nível muda o texto.
9. Repetições entre apps: patrimônio (InvestifyONE × BudgetONE Fluxo × Projeção), dívidas (Carteira × BudgetONE Painel ×
   Projeção), salário, chaves de cotação (Mercado × Configurações "Chaves gratuitas"), fita do topo.
10. Os 5 piores problemas e a sua proposta: o InvestifyONE deveria ser um app separado, uma aba do BudgetONE ou uma tela
    "Patrimônio" dentro do mesmo app? Por quê?
```

## RODADA 8: FiscalONE

```
RODADA 8: FiscalONE. Para entrar: no hub, cartão FiscalONE; ou nome do app no topo → "🧾 FiscalONE". Menu ☰ esperado:
Painel · Imposto do ano · PJ × CLT · Declarações · Restituição e processos · Documentos do IR · Deduções · Cofre da empresa
· PJ · Configurações. ATENÇÃO EXTRA DE PRIVACIDADE: estas telas têm CPF, CNPJ, número de recibo, número de processo,
nomes de dependentes e de empresas. Nada disso entra no relatório (use "Pessoa A", "Empresa 1", "processo nº ●●●").
Nesta rodada também é PROIBIDO: "Cadastrar salário", "Ler documentos", "Ler comprovante", "Importar declaração", "Novo
processo", colar a lista do e-Processo, qualquer envio ou leitura de arquivo, digitar bruto/líquido, alíquota ou
qualquer valor nas calculadoras, abrir documento guardado no "Cofre da empresa" (só ver a lista de títulos), "Emitir",
"Gerar DAS" ou parecido. Checklist:
1. Cabeçalho do FiscalONE: o que muda em relação ao BudgetONE (fita, ícones, atalhos)? A barra de baixo no celular.
2. Painel: blocos de cima para baixo (previsão do ajuste: pagar ou restituir, imposto retido, deduções, processos), o
   número principal, os atalhos ("Cadastrar salário", "Ler documentos", "Importar declaração": só anotar), o que
   acontece sem salário cadastrado.
3. Imposto do ano: tabelas de INSS e IRRF (dizem a data em que valem?), cálculo mês a mês, de onde vem o salário. Só olhar.
4. PJ × CLT: o que compara, que suposições usa (Simples, Fator R, pró-labore), o aviso "não é aconselhamento". Só olhar.
5. Declarações: lista das declarações importadas, o que mostra de cada uma (abrir uma, print mascarado, fechar), a
   conferência "número a número". Restituição e processos: cartões, prazos, cores (vermelho = prazo vencido).
6. Documentos do IR e Deduções: o que lista, o que diz que falta, como chegam os lançamentos do BudgetONE (saúde,
   educação, dependentes). Compare com BudgetONE → caixinha "IRPF" do lançamento e com o 📥 "Declaração do IR".
7. Cofre da empresa e PJ: só os títulos e o que cada tela mostra (notas, DAS, pró-labore, distribuição de lucros,
   oportunidades). Compare com BudgetONE → Renda → "Faturamento Empresas" e com o 📥 "Empresa (PJ)".
8. Salário em quantos lugares do app inteiro (FiscalONE Painel/Imposto do ano, BudgetONE Renda, Configurações "Salário" e
   "Salários")? Os números batem?
9. Linguagem: termos que um leigo não entende (Fator R, carnê-leão, ajuste anual, malha fina, DARF, DAS…): há "ⓘ"
   explicando? O nível das explicações muda o texto?
10. Os 5 piores problemas e a sua proposta: o FiscalONE deveria ser um app separado ou uma área "Imposto" dentro do app
    da família? O que é para todo mundo (IR da pessoa física) e o que é só para quem tem empresa?
```

---

## Depois das 8 rodadas

Cole os 8 relatórios na conversa do MoneyTRIO no Claude Code. Ela junta tudo num mapa só da navegação de hoje, com a
lista de duplicidades e uma proposta de navegação nova, usando o que a pesquisa do Sure e do mercado mostrou.

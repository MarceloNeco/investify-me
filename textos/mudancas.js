/* =====================================================================
   textos/mudancas.js — a versão do app e o histórico de mudanças ("O que há de novo")   3.156 · 11/Dez/2026
   ---------------------------------------------------------------------
   A versão é escrita à mão a cada entrega, no topo da lista (VERSAO = MUDANCAS[0].v no index.html).
   Saiu do index.html na 3.48 (arrumação interna). Textos em PT; o inglês vai em textos/frases-en.js.
   Carregado ANTES do código do app (é uma const global). Troque o ?v= no index.html e no sw.js a cada versão.
   ===================================================================== */
const MUDANCAS = [
  {v:'3.156', d:'2026-12-11', t:'AssistONE: aviso quando a resposta demora', itens:[
    '💬 O assistente avisa quando a resposta está demorando e não deixa você esperando mais de 30 segundos.'
  ]},
  {v:'3.155', d:'2026-11-30', t:'Custos em 3 abas e "Sincronizar com o banco agora"', itens:[
    '📌 "Contas fixas" voltou a se chamar Custos e ganhou 3 abas: Gestão de gastos, Gastos planejados e Detalhamento. Viagens, Carro e Material escolar saíram do menu e moram dentro de Custos (um link ou atalho antigo leva ao lugar novo).',
    '🗂 Gestão de gastos: os dois cartões do topo continuam; Por categoria mostra cada grupo com o que tem dentro, a média de 12 meses e o que está "a confirmar" (nunca some); Vencimentos junta "Este mês" e "Próximos 45 dias", por semana, com os filtros Só pendentes, Categoria e Conta; o saldo previsto ficou uma linha por conta, e o gráfico abre ao tocar.',
    '🧭 Gastos planejados: Impostos do ano (o IPTU de cada imóvel, com o repasse da inquilina, e o IPVA), Viagens e eventos, Parcelados no cartão e Material escolar. Na Nova viagem, você diz o nome, quando sai e quando volta (dia e hora) e o orçamento: tudo o que for gasto nesse período conta para a viagem, menos contas fixas, transferências, investimentos e a fatura do cartão. Dá para tirar um lançamento da viagem depois.',
    '🔍 Detalhamento: Veículo por tipo (o combustível das viagens fica com a viagem), Habitação (o consórcio do imóvel, com o saldo em Dívidas) e Dependentes por pessoa. Tocar num grupo abre o acompanhamento: o gráfico por mês, o mês fora da média, as configurações de cada categoria ("Acontece todo mês", "Varia um pouco", "Avisar se passar de") e os lançamentos.',
    '🔄 Novo botão "Sincronizar com o banco agora" (em Configurações → BudgetONE e no fim do "Limpar e recarregar"), para quem vê tudo da família: pede ao robô os dados novos do banco sem esperar a próxima rodada (até 10 vezes por dia).',
    '🚗 A calculadora de quilometragem ("Carro e deslocamentos") saiu: o combustível previsto passa a ser a média do que você já gastou. O que estava cadastrado nela continua guardado.'
  ]},
  {v:'3.154', d:'2026-11-30', t:'Configurações: "Limpar e recarregar os dados financeiros"', itens:[
    '🧹 Em Configurações → BudgetONE, "Limpar e recarregar os dados financeiros" (só para quem vê tudo): limpa o que veio dos bancos, do robô e das confirmações (lançamentos, transferências, contas fixas que o app detectou ou criou pela declaração, pagamentos marcados, extratos, saldos, faturas, os investimentos que vieram do banco, comprovantes e a declaração importada) e o robô traz de novo os últimos ~12 meses, limpos, normalmente em minutos.',
    '✅ O que você fez à mão continua: lançamentos e investimentos digitados, pessoas, bancos e cartões, salário e vínculos, benefícios, outras rendas e contas fixas que você criou, consórcios, viagens, orçamentos, empresas, veículos, seguros, regras de categoria, arquivos e configurações.',
    '🔒 Antes de apagar, o app pede o backup (sem ele nada é apagado) e a palavra LIMPAR. Depois, a tela mostra quando o robô entregou os dados de novo. Para desfazer: Configurações → Restaurar de arquivo. Um celular que estava sem internet com mudanças antigas não traz a sujeira de volta: ele baixa tudo de novo da nuvem.',
    '❔ Lançamentos sem origem conhecida (podem ter sido digitados por você ou importados antes de o app marcar a origem) aparecem num grupo próprio, com exemplos, e só saem se você marcar "Apagar também".'
  ]},
  {v:'3.153', d:'2026-11-30', t:'Renda: o histórico do trabalho, "novo valor a partir de…" e a importação', itens:[
    '💼 A Renda começa pela Visão geral e tem um índice no topo para pular para cada parte (a página continua uma só). "Salários" virou "Trabalho": CLT, pró-labore e PJ juntos; cada emprego começa fechado e abre com ▸ a linha do tempo do salário, com a origem de cada valor e o que caiu no banco no mês ("caiu R$ X ✓" ou "esperado R$ Y").',
    '📈 "Novo valor a partir de…": o aumento, o dissídio ou a promoção entram com a data. O salário continua um só; cada mês usa o valor da época na renda prevista, na Projeção e no IR do FiscalONE.',
    '📎 "Importar histórico": o PDF da Carteira de Trabalho (todos os empregos e reajustes), os extratos do FGTS (conferem; sem a Carteira, estimam o bruto) e os holerites em PDF, TXT ou foto (benefícios para confirmar, descontos e o adiantamento quinzenal). Tudo aparece numa prévia que dá para corrigir antes de gravar, e dá para desfazer por 7 dias. Lido no aparelho, sem IA; nenhum CPF é guardado.',
    '🏢 "Faturamento Empresas": para quem tem empresa, os lucros que chegaram para você, o faturamento da empresa e o que ficou nela ou em dólar. Na renda, entram só o pró-labore (o salário da PJ) e os lucros; o faturamento é da empresa.',
    '➕ Um botão só, "+ Nova renda", com os tipos em grupos (Trabalho, Empresa sua, Patrimônio · Governo · Pontuais). No 📥, "Trabalho e renda": o salário que caiu mudou, a transferência da empresa é pró-labore ou lucros, e a entrada bem acima do salário (bônus, férias).'
  ]},
  {v:'3.152.1', d:'2026-11-30', t:'Fluxo: as parcelas de dívidas no grupo certo', itens:[
    '🏷️ No Fluxo → "Por categoria", as parcelas de consórcio e financiamento não aparecem mais em "❔ Sem grupo": a de imóvel vai para Habitação, a de carro para Veículo, e outra dívida fica no grupo dos pagamentos dela (sem nenhum, em Bancários).'
  ]},
  {v:'3.152', d:'2026-11-29', t:'Carteira em três partes, bruto × líquido e as parcelas das dívidas na projeção', itens:[
    '💼🏠💳 A Carteira agora tem três partes no topo: Investimentos, Bens e Dívidas, cada uma com o total. Ela abre em Investimentos e lembra a última que você escolheu. Logo abaixo, a linha "Patrimônio bruto (investimentos + bens)" e as dívidas à parte, sem descontar nada sozinho.',
    '📈 No gráfico do patrimônio (no Fluxo e na "Evolução do patrimônio" do InvestifyONE), o botão "Bruto · Líquido": o bruto é o que você tem; o líquido tira a dívida de cada mês. Só aparece quando há dívida cadastrada. A linha mês a mês agora é a mesma do "Patrimônio de hoje".',
    '🔮 Na Projeção, a linha "💳 Parcelas de dívidas": cada parcela entra até o mês em que a dívida acaba, e sai da média do grupo dela para não contar duas vezes. A parcela do consórcio é corrigida uma vez por ano pelo reajuste visto na própria cota (ou pelo IPCA, até ter histórico); o financiamento fica fixo. Você pode mudar a correção na dívida.',
    '📌 No Painel do BudgetONE (Projeção do mês e Próximos meses), a parcela de cada dívida entra como conta certa até acabar; se já existe conta fixa para ela, conta uma vez só.',
    '📥 A parcela do consórcio é "quase fixa": até 3% de diferença o app usa a mais recente sozinho; mais que isso, o 📥 pergunta se usa o valor novo; sem dado novo há mais de 6 meses, pergunta se a parcela continua a mesma.'
  ]},
  {v:'3.151.2', d:'2026-11-29', t:'Saldo previsto: a fatura do cartão pela mesma conexão do banco', itens:[
    '💳 A fatura do cartão sai da conta certa também quando o cartão não diz de quem é e ainda não há pagamento de fatura no histórico: o app usa a mesma conexão do banco (a do cartão e a da conta) para saber de qual conta ela sai, sem perguntar.'
  ]},
  {v:'3.151.1', d:'2026-11-29', t:'Três temas, abrir os dados com a porcentagem e a versão no centro', itens:[
    '🎨 Três temas: Escuro, Pérola e Claro. O Pérola é o novo claro em camadas (creme, champanhe e detalhes dourados); o Claro é o de antes, com cartões brancos. Escolha no 👤 ou em Configurações. Quem já usava o claro continua nele.',
    '⏳ Ao abrir os seus dados, uma barra com a porcentagem ("Abrindo os seus dados… 91%") no lugar dos números soltos. O mesmo ao preparar a visão da família.',
    '🏷️ Na tela inicial, a versão do app fica no centro, logo abaixo da frase sobre os dados.',
    '📥 O 📥 ficou mais limpo: sem o botão de carregar, a busca e a ordem na mesma linha (↓ Mais novos / ↑ Mais antigos) e "Valores a receber" num grupo só: os pedidos em aberto (com Já recebi, Adiar 15 dias e Desistir) e os créditos que parecem estorno.',
    '🧾 "Recibos esperando o cartão": todo recibo tem nome e diz de onde veio, com o arquivo; o pago por Pix ou débito também é achado; "Não esperar mais" explica que nada muda; depois de 45 dias, "Escolher o lançamento".',
    '📉 Saldo previsto com os números certos: a mesma conta fixa (do robô e da declaração) conta uma vez só; cada conta fixa sai da conta de onde ela costuma sair; e, sem essa certeza, o aviso pede para conferir em vez de sugerir resgate. O aviso ficou em linhas: a conta, o dia em que fica negativa, o pior dia e quanto resgatar, de onde.',
    '🏠 Consórcio vem do extrato: cada cota que o robô lê no extrato da Porto vira (ou atualiza) uma dívida, pelo grupo e pela cota; o extrato mais novo manda, e a declaração só confere, sem repetir. Contemplada ou não, é dívida; a etiqueta "contemplada"/"não contemplada" é só para informar.',
    '🔎 Filtros de Lançamentos no computador: Grupo e Categoria viraram um filtro só, em árvore; Quem pagou, Como pagou e Marcados são listas com caixinhas, com "Marcar todos" e "Limpar"; o calendário abre inteiro, por cima, no tema; só um filtro aberto por vez (Esc ou um clique fora fecha); e a ordem é um botão só por coluna: toque em "Data ↓" para inverter.',
    '📅 Datas sempre com o mês em letras, em todo o app e também nos campos: "01/Nov/2026" (em inglês, "Nov 01, 2026"). Dá para digitar 01/11/2026, 1/11 ou 01112026: ao sair do campo, vira "01/Nov/2026".',
    '➕➖ O valor de cada lançamento com o sinal e a cor pelo sentido do dinheiro: gasto −R$ em vermelho, receita +R$ em verde, aplicação e resgate em cor neutra (−R$ ao aplicar, +R$ ao resgatar), estorno +R$ em verde com "estorno". Pix e TED entre as contas da família e o pagamento da fatura viram "entre contas": cor neutra, fora do que entrou e saiu, do custo de viver e do orçamento. Se não for, toque no lançamento e escolha "Não é entre contas".',
    '✅ Na declaração: "Desmarcar tudo"/"Marcar tudo", uma caixinha por seção e "Vai entrar: N itens · R$ X" ao vivo; "De quem é" já vem com o nome certo (sem "titular"); "Levar para o BudgetONE" e "Deduções" explicam quando o app ainda não tem os lançamentos daquele ano.',
    '📄 Conferir a declaração: seções fechadas com um índice no topo; investimentos desmarcados (a declaração traz o custo, o valor de hoje vem dos extratos); o resumo do imposto num bloco opcional; nada cortado (toque na linha para ver tudo); e "← Voltar ao 📥" quando ela veio do 📥.'
  ]},
  {v:'3.151', d:'2026-11-29', t:'Um botão só para carregar, Como pagou novo e filtros no computador', itens:[
    '📎 Um botão só, "Carregar arquivos e fotos", igual no BudgetONE, no InvestifyONE e no FiscalONE. Escolha arquivos, tire uma foto, cole (Ctrl+V no computador) ou arraste: o app diz o que parece ser (nota, boleto, extrato, declaração, apólice…) e leva ao lugar certo. O "?" ao lado explica em uma frase.',
    '🙋 Se ainda não houver leitor para um tipo de documento, o app diz isso com clareza, mostra o arquivo e não grava nem apaga nada.',
    '💳 "Como pagou" com a lista nova: Cartão de crédito, Cartão de débito (na maquininha), Pix, Transferência, Boleto, Boleto agendado, Débito automático, Tarifa do banco, Resgate/aplicação, Dinheiro, Vale e Outro. O banco aparece à parte, na Conta. Os lançamentos antigos já foram arrumados.',
    '🔎 Lançamentos no computador: os filtros ficam no título das colunas (Data de/até e ↑↓, Categoria, Valor ↑↓), com a coluna Conta, e uma busca que acha tudo, até o valor ("150" acha R$ 150,00). Quem pagou, Como pagou e Marcados ficam em menus compactos. No celular, tudo como antes.',
    '📥 O 📥 ganhou busca (texto ou valor), a ordem "mais novos" ou "mais antigos" primeiro e, no computador, uma janela larga. O mesmo documento que chega duas vezes vira um item só ("chegou 2 vezes").',
    '🙂 No tema claro, o AssistONE continua com a bolinha escura, e o rosto fica bem visível.',
    '👉 O "Me mostra" do AssistONE leva ao botão certo da tela em que você está.'
  ]},
  {v:'3.150.2', d:'2026-11-29', t:'Declarações antigas só no histórico, e o PDF igual ao arquivo', itens:[
    '📄 Carregar uma declaração mais antiga que a última já salva (ex.: as de 2024 e 2025 depois da de 2026) não muda mais nada: ela entra só no histórico, com o aviso na tela. E a mesma declaração não fica repetida em Declarações.',
    '🧾 O PDF da declaração agora traz o mesmo que o arquivo do programa da Receita: o saldo devedor e o grupo e a cota do consórcio (que viram dívida para conferir), a matrícula, o IPTU e o RENAVAM (que evitam bem repetido).'
  ]},
  {v:'3.150.1', d:'2026-11-29', t:'Patrimônio sem descontar a dívida', itens:[
    '💳 O patrimônio total (Painel do InvestifyONE e Fluxo) agora mostra o que você tem acumulado, e a dívida aparece numa linha logo abaixo, sem ser descontada sozinha.'
  ]},
  {v:'3.150', d:'2026-11-29', t:'A declaração do IR, conferida item a item', itens:[
    '📄 A conferência da declaração do IR foi refeita: os bens vêm em seções pelo código da Receita (01 Imóveis, 02 Veículos, Consórcios, depois os outros), cada uma com a quantidade, o total "em 31/12/AAAA" e "marcar tudo / desmarcar tudo". No computador, cada item fica numa linha, em colunas.',
    '🏷️ Cada item diz o que vai acontecer: "novo" entra, "atualiza" troca o valor de 31/12 e "pula" fica como está (você não quis antes, ou o app já tem um valor mais novo, como o carro pela FIPE de hoje). Dá para editar o nome e o tipo de cada bem, e o app lembra no ano seguinte.',
    '🚗 O veículo da declaração vira "Carro ou moto" e liga ao carro que já está no app, sem criar outro. Imóvel, carro e conta são reconhecidos pela matrícula, pelo RENAVAM e pela conta, para nunca duplicar.',
    '💳 Financiamento e consórcio com saldo devedor (da ficha de Dívidas e Ônus ou escrito no bem) viram uma dívida em Dívidas, com o saldo de 31/12 que você confirma e "seguro que quita no falecimento" (sim ou não).',
    '📚 Várias declarações de uma vez: a mais recente vale para bens, carteira, rendas e contas fixas; as mais antigas entram só no histórico. E o mesmo importar agora está também no InvestifyONE → Carteira → "Importar declaração do IR".',
    '🔢 Os valores em R$ da tela aparecem com ponto de milhar (1.234,56), também quando você digita. As fontes pagadoras vêm desmarcadas (o salário que cai no banco já cria a renda), e os bens da declaração entram reservados, como a carteira.'
  ]},
  {v:'3.149', d:'2026-11-29', t:'Um 📥 mais fácil de percorrer e o mesmo pagamento uma vez só', itens:[
    '📥 No topo do 📥, um índice com cada grupo e quantos itens tem: um toque leva ao grupo. Os grupos vêm fechados quando há muitos itens, e dentro de cada um o mais novo vem primeiro. As datas ficam como "28/Nov 08:40".',
    '📄 A declaração do IR que chega pelo robô fica num cartão próprio, no topo do 📥, e só quem vê tudo na família a vê.',
    '📧 E-mail que não traz nenhuma informação útil não entra mais no 📥 nem na lista de comprovantes: fica só a contagem discreta "N e-mails sem informação (ver)".',
    '🧾 A lista de comprovantes em grupos (Precisa de você, Não consegui ler, Só informação). O aluguel mostra o valor certo, o consórcio vira só informação (com "Ver em Todos os consórcios") e "Dispensar" não apaga mais a cota. Comprovante sem tipo ganha os botões "É renda", "É conta a pagar", "É compra" e "Só informação".',
    '🔁 Quando o banco manda o mesmo pagamento duas vezes (uma com o texto genérico do boleto, outra com o nome de quem recebeu), ou quando uma conta que o app criou chega também pelo robô, fica um lançamento só.',
    '🏷️ O apelido interno do robô nunca aparece na tela: contas fixas, contas do banco e descrições mostram o nome do cadastro da pessoa. Trocar o nome de um imóvel, de uma pessoa ou do carro não pede mais para confirmar o débito automático de novo.',
    '⚙️ Configurações: no computador, as abas cabem numa linha só; o resumo de cada cartão diz o que tem dentro. Configurações também em espanhol, e as datas em espanhol ficam dia/mês/ano.'
  ]},
  {v:'3.148', d:'2026-11-28', t:'Fundo animado e o tema claro Pérola', itens:[
    '✨ Um fundo animado atrás de todo o app, no escuro e no claro, também nas telas de entrar, digital e PIN: a espiral dourada, setas subindo, a linha do gráfico, a moeda R$, as barras e a engrenagem. O movimento é discreto, e no celular a versão é mais leve.',
    '🤍 O tema claro agora é o Pérola: creme e champanhe, com detalhes dourados (👤 → "Tema claro"). As cores do BudgetONE, do InvestifyONE e do FiscalONE ficaram mais escuras no claro, para ler melhor.',
    '🔆 Mais fácil de ler nos dois temas: os textos mais claros ficaram mais fortes, o texto sobre os botões verdes e azuis do claro ficou branco, e o que ficava solto sobre o fundo agora fica numa placa.',
    '🧘 O fundo fica parado quando o aparelho pede menos movimento ou com 👤 → Configurações → "Reduzir animações", pausa com o app em segundo plano, e Configurações → Tema → "Tema animado: Desligado" tira o fundo.',
    '🌗 Quem nunca escolheu o tema começa pelo do aparelho: aparelho claro → Pérola, escuro → escuro. A sua escolha (👤 → "Tema claro" ou Configurações → Tema) continua valendo acima disso.',
    '📄 A declaração do IR que o robô mandou e que ficou escondida (quem mexeu nela numa versão antiga do app) volta ao 📥 como "Chegou a sua declaração do IR", até ser salva.'
  ]},
  {v:'3.147', d:'2026-11-28', t:'Desfazer uma importação por 7 dias', itens:[
    '↩️ Carteira → Importações: o que entrou de uma vez (a declaração do IR, à mão ou pelo robô) pode ser desfeito por 7 dias. Só o que a importação criou sai, e o que ela mudou volta como era (o valor, o custo e a quantidade de antes). O resto do app fica como está.',
    '🇪🇸 A conferência da declaração do IR agora também em espanhol.',
    '🔑 Configurações → "Dados para abrir arquivos com senha": o cartão aberto mostra a lista nova, mascarada (ex.: "Empresa Exemplo · CNPJ ···00"), com [Abrir] para adicionar ou apagar. Sem nada: "Nada cadastrado ainda".',
    '🧹 Quando a lista nova já tem itens, o bloco "Mudou de lugar" some: a lista antiga é apagada do app e do robô (o robô já usa a nova).',
    '👪 Quem vê "Só a casa" vê só a quantidade ("7 cadastrados pelo responsável"), sem a lista.'
  ]},
  {v:'3.146', d:'2026-11-28', t:'A declaração do IR pelo arquivo da Receita, e o app lembra o que você escolheu', itens:[
    '📄 FiscalONE → Importar declaração agora aceita o arquivo .DEC do programa da Receita (o mesmo que o robô lê quando você manda a declaração por e-mail). Os bens, os pagamentos, os rendimentos e os dependentes vêm certinhos, sem nenhum CPF.',
    '📥 Quando o robô recebe a sua declaração, o 📥 mostra "Chegou a sua declaração do IR": [Ver e confirmar] abre a mesma conferência. Nada entra sozinho.',
    '☑️ Na conferência, o que é novo já vem marcado; a conta encerrada e a conta pequena que o banco já traz vêm desmarcadas. O que você desmarcar o app lembra no ano que vem, em "Você não quis no patrimônio" (dá para mudar).'
  ]},
  {v:'3.145', d:'2026-11-28', t:'Dados para abrir arquivos com senha numa tela só', itens:[
    '🔑 Configurações → "Dados para abrir arquivos com senha": [Abrir] leva à tela nova, a mesma em todos os apps da SolverONE. Cadastre CPF, CNPJ, CEP ou data de nascimento uma vez e o robô da família abre sozinho os PDF, Excel e ZIP com senha. Só o responsável da família cadastra; o número inteiro nunca volta para a tela.',
    '📋 O que você cadastrou antes continua valendo para o robô e aparece embaixo, só para ler, com "Mudou de lugar".'
  ]},
  {v:'3.144', d:'2026-11-28', t:'Contas fixas sozinhas, Pessoas em três partes e estornos no lugar certo', itens:[
    '🔁 Conta que se repete entra sozinha em Contas fixas, sem pedir confirmação: assinaturas (streaming, tecnologia) e a escola em 2 meses seguidos, já com os meses pagos ligados; um reajuste atualiza o valor da mesma conta. Condomínio e luz, que mudam todo mês, viram uma conta "≈ R$ X (varia)". Parcelas, seguro anual, pagamento único e conta de outra pessoa não entram. Tocando, dá para dizer "Não é conta fixa" ou editar.',
    '↩️ Estorno pedido: o aviso de estorno que chega por e-mail liga à compra certa (mesmo com duas compras iguais) e a compra mostra "⏳ estorno a receber R$ X". Quando o crédito cai, mesmo um pouco menor por câmbio ou IOF, vira "✓ estorno recebido" e a compra e o crédito se anulam.',
    '💸 O total a receber de estornos e reembolsos aparece no Painel e no 📥. Sem data prometida, o app espera 45 dias (cerca de 2 faturas); se atrasar, pergunta com [Já recebi] [Adiar 15 dias] [Desistir].',
    '📊 A faixa do topo não mostra mais porcentagens absurdas quando o mês passado foi quase zero: diz "bem acima do mês passado (R$ X)".',
    '💳 "PAGAMENTO DEBITO AUTOMATICO" (a fatura do cartão paga no débito) é transferência: não aparece mais como custo que se repete nem no "A confirmar".',
    '👥 Pessoas em três partes: Família (mora com você — toda ela entra na parte da casa), Pessoas próximas (pais, sogros, diarista, inquilino: não entram nos gastos da casa) e Empresas. A relação em um toque, e o Pix sem categoria para a diarista já vira Habitação › Diarista.',
    '✏️ Editar uma pessoa abre numa tela própria, com [Cancelar] e [Salvar] fixos embaixo; o Voltar do celular cancela e a lista volta ao mesmo ponto. Os nomes ficaram simples: Nome e "Como aparece no extrato/Pix".',
    '🏦 As contas do banco mostram o nome atual da pessoa (não mais o apelido antigo que vem do robô); se o nome não for conhecido, o app pergunta "É Fulana?".',
    '⚡ O 📥 cheio abre bem mais rápido: cada grupo mostra os 50 primeiros e "Mostrar mais".'
  ]},
  {v:'3.143', d:'2026-11-28', t:'Mais rápido com muitos lançamentos', itens:[
    '⚡ Trocar de tela, abrir o menu e trocar de aba ficou muito mais rápido quando há muitos lançamentos: o número do 📥 no topo só é recontado quando algo muda, e não a cada toque. Abrir o 📥 continua mostrando tudo na hora.',
    '🤖 Quando o robô traz muitos lançamentos de uma vez, o app confere os comprovantes, notas e recibos uma vez só, no fim, em vez de a cada lançamento.'
  ]},
  {v:'3.142', d:'2026-11-28', t:'Família arrumada: você no topo, o inquilino fora e a ficha mais clara', itens:[
    '👪 Configurações → Família no MoneyTRIO → "Quem é da casa": você aparece sempre no topo, como "(você · chefe)", com a caixa marcada e o "editar" para trocar o seu nome. Cada pessoa fica numa linha, e o aviso "Esta pessoa é da família?" vem embaixo do nome, sem quebrar no celular.',
    '🏠 Quem parece ser de fora (inquilino, prestador…) não vem mais marcado e não entra na parte da casa até você marcar. "Não, é de fora" leva a pessoa para Outras pessoas, com "Desfazer". Em Pessoas da família, você também aparece primeiro.',
    '👥 Pessoas da família: o papel de cada um tem 3 opções — Responsável, Dependente e "Não é da família (de fora)" (vai na hora para Outras pessoas, com Desfazer). Quem parece de fora já vem com essa opção e "é isso?". Você aparece primeiro, como responsável. Quem tinha virado "da casa" sem ser (ex.: um inquilino) passou para Outras pessoas, com um aviso e Desfazer.',
    '✏️ Editar uma pessoa abre a ficha no topo, com o Tipo em destaque: "Da casa (família)", "Outras pessoas (não é da família)" ou "Empresas e instituições". Se a pessoa parece de fora, a ficha avisa "Parece alguém de fora da família. É isso?".'
  ]},
  {v:'3.141', d:'2026-11-27', t:'PDFs com senha abertos pelo robô e o carro pela Tabela FIPE', itens:[
    '🔑 Configurações → "Dados para abrir PDFs com senha": muitas contas chegam em PDF com senha feita de pedaços do CPF, CNPJ, CEP ou nascimento. Quem vê tudo na família cadastra uma vez e vale para a família inteira, em qualquer aparelho; o robô usa para abrir. O número vai cifrado só para o robô; o app mostra apenas os 2 últimos dígitos.',
    '🚗 Carro ou moto pela Tabela FIPE: no cadastro, escolha a marca, o modelo e o ano e o app mostra "Valor FIPE de <mês>: R$ X". O valor do bem passa a ser o da FIPE e se atualiza sozinho uma vez por mês; se a FIPE não responder, fica o último valor, com a data. Prefere o seu valor? Marque "Usar o valor que eu acho". Só a marca, o modelo e o ano vão à FIPE.',
    '🚗 A categoria do Veículo "Sem Parar / Pedagio" agora se chama "Tag e pedágio". O que você já tinha (lançamentos, compromissos, limite do orçamento e o que o app aprendeu) mudou junto, sem perder o histórico; o que chegar com o nome antigo entra no novo.'
  ]},
  {v:'3.140', d:'2026-11-27', t:'Carregar documento, imóveis e bens guiados, e cotações dos EUA', itens:[
    '📎 O topo da Carteira ficou com dois botões. "Carregar documento" recebe numa janela só um arquivo (PDF, planilha, OFX, CSV, XML, ZIP), uma foto ou um texto colado; o ⓘ diz o que o app entende (extrato da corretora, informe de rendimentos, declaração do IR, extrato do FGTS, extrato bancário, contrato de imóvel), e o app já sugere o que é.',
    '🏠 "Imóveis, carro e outros bens": um cadastro guiado, passo a passo. Escolha o tipo (imóvel pronto, na planta, carro, terreno, empresa, outro), diga quanto vale e de quem é; se é financiado, a dívida e a parcela entram sozinhas; se é alugado, o aluguel vira renda. O que veio da declaração do IR aparece marcado.',
    '🇺🇸 Ações e ETFs dos EUA com cotação pelo servidor da SolverONE (com a sua conta): preço, fonte, data e hora, e se é fechamento. Sem cotação, o app não inventa valor; mudança grande pergunta antes de trocar. "Atualizar agora" busca na hora (3 por dia). Só o código do papel sai do app; os bonds continuam com o valor que você informou.'
  ]},
  {v:'3.139', d:'2026-11-27', t:'Rentabilidade sem número absurdo e de onde veio cada valor', itens:[
    '📊 "Rentabilidade de verdade" corrigida: o que entrou na Carteira sem uma compra registrada (do banco, do extrato, de um arquivo) conta como dinheiro que entrou naquele dia, não como lucro. Com menos de 1 ano, o retorno aparece "em N dias", sem anualizar; e um número fora do normal em poucos dias vira "conferindo os dados", com o porquê.',
    '🧭 Cada valor diz de onde veio: 🏦 Open Finance (o banco manda todo dia), 📄 extrato por e-mail, 📎 arquivo ou foto, ✍️ digitado. O quadro "De onde veio cada número" fica no fim da Carteira, recolhido, e o que é em dólar aparece em US$.',
    '✏️ Papel que veio do extrato fica com o "preço médio a informar" (o extrato não traz), sem lucro inventado; importar um arquivo com o preço médio preenche. O título (bond) aparece pelo nome, com o código pequeno embaixo. E tocar num filtro não pula mais a tela para o topo.'
  ]},
  {v:'3.138', d:'2026-11-27', t:'O assistente mostra onde fica', itens:[
    '📍 Pergunte ao assistente onde fica alguma coisa (ex.: "como eu lanço um gasto?") e toque em "Me mostra onde fica": o app vai até a tela e acende o botão, sem clicar por você. Tocando fora, você volta para a conversa.'
  ]},
  {v:'3.137', d:'2026-11-27', t:'Compartilhar PDF, extrato ou nota com o app', itens:[
    '📤 No celular, o MoneyTRIO agora aparece no "Compartilhar" também para PDF, CSV, XML de nota fiscal e extrato OFX, e não só para foto. O app pergunta "O que é isto?" e já sugere a resposta pelo nome e pelo texto do arquivo.',
    '📈 Posições de investimento vão para a mesma conferência da Carteira; 🧾 nota, recibo ou conta vai para o "Foto de nota ou recibo"; 🏦 extrato do banco vai para o "Importar arquivo". Tudo é lido no próprio aparelho, sem IA.',
    '📲 Para aparecer no "Compartilhar", o app precisa estar instalado pelo Chrome. Se ele já estava instalado e não aparece para PDF, desinstale e instale de novo.',
    '🗂️ O extrato mensal da corretora (Avenue) que chega por e-mail atualiza a Carteira: a quantidade de cada papel muda, o seu preço médio nunca; papel novo entra com o selo "📄 veio do extrato"; o dinheiro parado vira "Dinheiro em USD". Extrato mais velho que a sua última importação não mexe em nada, e papel que sumiu do extrato pergunta "vendeu?" antes de sair.'
  ]},
  {v:'3.136', d:'2026-11-27', t:'Serviço novo ou aumento na conta de telefone e internet', itens:[
    '⚠️ Quando a conta de telefone, internet ou TV traz um serviço que não estava na fatura anterior, o 📥 pergunta: "serviço novo na fatura — Você contratou?". "Sim, contratei" não pergunta mais por ele; "Não pedi" mostra como contestar (app da operadora, central ou ANATEL 1331) e o aviso fica até o valor sair da fatura.',
    '📈 Se a conta subiu, um aviso mostra de quanto para quanto (e a porcentagem), com "ver o que mudou": o que entrou, o que subiu e o que saiu. Na ficha do lançamento que pagou a conta, "🧾 serviços desta fatura".',
    '💳 A conta paga no cartão de crédito não pede mais "pague": o app liga a conta à cobrança no cartão. E os detalhes que vêm do e-mail (loja, itens, consumo, consórcio, fatura) agora chegam inteiros.'
  ]},
  {v:'3.135', d:'2026-11-27', t:'Compra com itens de categorias diferentes vira lançamento dividido', itens:[
    '🧾 Quando o e-mail de uma compra traz itens de categorias diferentes (um livro e papel higiênico, por exemplo), o 📥 pergunta "dividir assim?", com o valor de cada categoria e os itens. O frete ou desconto é rateado na proporção e aparece separado.',
    '✂️ "Dividir" usa a mesma divisão de sempre; "Tudo numa categoria" deixa inteiro; "Ajustar" abre o lançamento. Item sem palpite pergunta a categoria na própria linha, e a resposta fica guardada por item (nunca pela loja). Na ficha do lançamento, "ver itens".',
    '📦 O e-mail de "pedido enviado" ou "entregue" não vira outra compra nem pede nada.'
  ]},
  {v:'3.134', d:'2026-11-26', t:'Importar posições colando ou por foto', itens:[
    '📋 No topo da Carteira, "Colar texto": cole a tabela que você copiou da corretora (ou que outro assistente gerou) ou a tela da previdência, e o app monta as posições. Funciona com números 1.234,56 e 1234.56, em reais ou dólares.',
    '📷 "Foto ou print": o app lê a tela no próprio aparelho, sem mandar para lugar nenhum. A imagem compartilhada com o app também pode ir para "Posições de investimento". Tudo cai na mesma conferência de antes: o que já existe vem desmarcado e nada é duplicado.'
  ]},
  {v:'3.133', d:'2026-11-26', t:'Mande e-mails para o MoneyTRIO', itens:[
    '📧 Em Configurações › Compartilhadas, "Mandar e-mails para o MoneyTRIO": cadastre os e-mails da família que podem mandar contas, notas e compras para moneytrio@solverone.com.br. Cada endereço se confirma com um código de 6 dígitos, e o botão "Abrir e-mail pronto" já preenche tudo.',
    '↪️ O passo a passo para encaminhar sozinho no Gmail (com os filtros prontos para baixar e importar), no Outlook/Hotmail e no iCloud, e o caminho do Yahoo, que só encaminha à mão.'
  ]},
  {v:'3.132', d:'2026-11-26', t:'Pessoas da família mais simples e os cartões agrupados sozinhos', itens:[
    '👥 A tela não pula mais para o topo: depois de salvar, cancelar, apagar ou arquivar, você continua onde estava. O "editar" abre logo abaixo do nome, e apagar ou arquivar mostra "Desfazer" por alguns segundos.',
    '👪 Em Pessoas da família, a sua família vem primeiro, depois as outras pessoas. Empresas e bancos não aparecem mais como "a identificar", e os nomes soltos ficam numa linha só, no fim. Quando a mesma pessoa está em duas fichas, o app pergunta e junta. Os papéis (responsável ou dependente) se confirmam num lugar só.',
    '✏️ Em Família no MoneyTRIO, cada nome tem "editar" e há um botão para Pessoas da família (renomear, e-mail, incluir alguém). A busca 🔍 também acha "renomear pessoa".',
    '💳 Os cartões das suas compras se agrupam sozinhos por fatura: o físico e os virtuais juntos, cada final marcado. "Cadastrar este cartão" já sugere o nome e quem usa. Cartão sem compra há 90 dias fica recolhido.',
    '🔒 Um número com cara de CPF grudado num nome aparece só com o final e não fica guardado na ficha.'
  ]},
  {v:'3.131', d:'2026-11-26', t:'Bancos e cartões mais claros, e a fatura certa', itens:[
    '🏦 Em Configurações › Bancos e cartões, cada banco mostra a agência e a conta numa linha só delas ("Ag. 0001 · Conta 00012-3") e o código e o CNPJ embaixo, sem cortar no celular.',
    '💳 Os cartões encontrados nas suas compras agora vêm por fatura: os virtuais e os adicionais ficam dentro do cartão deles, e "Cadastrar" já traz todos os finais.',
    '🧾 Na conferência com o banco, o cartão mostra a "Fatura a pagar" com o vencimento e, à parte, o "Limite usado" (que inclui as parcelas futuras). O saldo previsto da conta tira só a fatura a pagar.',
    '👪 Quem vem da lista de contas de outras pessoas (ex.: um inquilino) entra como "Outras pessoas", não como da casa. Em "Quem é da casa", um nome que parece de fora pergunta "Esta pessoa é da família?" com o botão "Não, é de fora".'
  ]},
  {v:'3.130', d:'2026-11-26', t:'As notas da PJ e o DAS do mês', itens:[
    '🧾 No FiscalONE › PJ, o novo "Notas e DAS do mês": as notas que a empresa emitiu, ligadas ao crédito que caiu na conta (a receita em reais pelo câmbio do dia), com a marca de exportação (sem PIS/COFINS; ISS: confirme com o contador) e o que vale do IBS/CBS.',
    '📅 O DAS do mês é estimado pela competência (as notas do mês) ou pelo caixa (o que entrou): você escolhe em Configurações da PJ, no Cofre da empresa. Vence no dia 20 do mês seguinte e aparece "pago" quando chega do banco. Tudo é informativo: confirme com o contador.',
    '🗓️ A partir de dezembro, o 📥 lembra o que decidir com o contador para 2027 na PJ, com a pergunta aberta sobre o novo período de cálculo do DAS.'
  ]},
  {v:'3.129', d:'2026-11-26', t:'Aviso de atraso mais certeiro', itens:[
    '📧 O aviso de atraso que o robô identifica vira alerta urgente ligado à conta fixa do fornecedor. Se foi você mesmo quem encaminhou o e-mail, o app só lembra, sem alarme.'
  ]},
  {v:'3.128', d:'2026-11-26', t:'Categoria pelo item da compra', itens:[
    '🏷️ Quando o robô reconhece o item da compra, o 📥 pergunta "É isso?" com a categoria e o item. A resposta classifica o lançamento e vira regra.'
  ]},
  {v:'3.127', d:'2026-11-26', t:'Aluguel recebido', itens:[
    '🏠 O demonstrativo do aluguel que a imobiliária manda mostra a conta no crédito (aluguel, IPTU, taxa de administração e o líquido) e vira renda prevista no dia 12, até o fim do contrato.'
  ]},
  {v:'3.126', d:'2026-11-26', t:'Investimento no exterior e contas de terceiros', itens:[
    '🌎 Os avisos da corretora no exterior que chegam no e-mail aparecem na Carteira como eventos (data, ativo, CUSIP, conta), sem valor: a posição continua vindo do extrato.',
    '📋 Na lista de contas de outras pessoas, dá para juntar duas palavras com "+" (ex.: "FORNECEDOR + ENDEREÇO"), e a tela explica como.'
  ]},
  {v:'3.125', d:'2026-11-26', t:'Pessoas da família sem pergunta repetida', itens:[
    '👪 O app liga sozinho a sua ficha à sua conta (pelo e-mail, pelo nome ou pela conta) e não pergunta mais "Qual destas fichas é você?", nem cria uma ficha repetida. Quando há duas fichas que parecem ser você, ele oferece "Juntar".',
    '✉️ Na ficha de quem entra no app, um e-mail opcional, que liga a ficha ao convite da família. Os atalhos da família abrem direto Pessoas da família.'
  ]},
  {v:'3.124', d:'2026-11-26', t:'Conta fixa que faltava', itens:[
    '📌 Um pagamento que se repete todo mês e não tem conta fixa valendo para aquele período agora é sugerido mesmo quando existe uma parecida de outro ano (ex.: a escola de 2027 cadastrada, a de 2026 não).'
  ]},
  {v:'3.123', d:'2026-11-26', t:'Notas de serviço de saúde e educação', itens:[
    '🧾 A nota fiscal de serviço que o robô traz agora vale também para educação: liga à mensalidade e marca o IR. O aluno ou paciente vira o "para quem", com o serviço e a categoria sugerida. A despesa escolar extra (período ampliado, alimentação) liga, mas não entra na dedução.'
  ]},
  {v:'3.122', d:'2026-11-26', t:'Conferência da fatura do cartão', itens:[
    '💳 A fatura do cartão que o robô lê mostra a conferência: quantos lançamentos casaram com o banco, o que está só na fatura e só no banco, os encargos (juros, multa, IOF), o limite usado, as próximas faturas e os avisos do robô.'
  ]},
  {v:'3.121', d:'2026-11-26', t:'Seus consórcios', itens:[
    '🏠 Tocando na parcela do consórcio (ou na conta fixa dele), você vê a cota: grupo, cota, quantas parcelas pagas, quanto falta, o crédito e a barra do quanto já foi pago. "Ver todos os consórcios" junta todos, com o filtro Auto, Imóvel ou Ambos, e cada cota abre as parcelas.'
  ]},
  {v:'3.120', d:'2026-11-26', t:'Consumo de luz e gás', itens:[
    '⚡ A conta de luz que o robô lê mostra o consumo no lançamento que a pagou: kWh, dias, kWh por dia, comparação com a média, bandeira, tarifa, multa, juros e COSIP, com as barrinhas dos meses. No gás: m³, kg e o período. Em Fluxo › Por categoria, a linha da categoria mostra o consumo do mês.',
    '⛔ Uma conta que o robô diz que não está no débito automático nunca mais aparece com "não pague".'
  ]},
  {v:'3.119', d:'2026-11-26', t:'Seus investimentos do banco na Carteira', itens:[
    '🏦 Os investimentos que o banco manda pelo Open Finance agora entram na Carteira do InvestifyONE: uma linha por aplicação, com o saldo atualizado todo dia e o selo "veio do banco". Se você já tinha cadastrado o mesmo papel à mão, o app junta os dois em vez de criar outro.',
    '📋 No topo da Carteira, o quadro "Veio do banco" mostra tudo por banco e por produto, com a liquidez e o vencimento de cada aplicação.'
  ]},
  {v:'3.118', d:'2026-11-26', t:'Fluxo por categoria e de onde vem o previsto', itens:[
    '📊 Em Fluxo, o novo "Por categoria": cada grupo em destaque, com as categorias em ordem alfabética. "Este mês" mostra a barra de todas as categorias; "Últimos 6 meses" mostra uma grade colorida (verde abaixo de 80% do previsto, âmbar de 80 a 100%, vermelho acima). Tocar num valor abre os lançamentos daquele mês.',
    'ⓘ Toque no ⓘ (no Fluxo e no Orçamento do Painel) para ver de onde vem o previsto: contas certas, a média dos 6 meses e a meta que você definiu. Quando um gasto salta muito acima do histórico, o app oferece cadastrar como conta fixa ou definir um limite.',
    '📈 Na Projeção, o grupo aparece em destaque e as categorias em ordem alfabética.'
  ]},
  {v:'3.117', d:'2026-11-26', t:'Foto de nota ou recibo mais simples', itens:[
    '📷 Na "Foto de nota ou recibo", cada item aparece em linhas fáceis de ler: a loja e o valor (com as parcelas), a data e a hora, a categoria com o apelido do carro e o que está no banco ("parcela 1 de 5"). Se o carro da nota não está cadastrado, "Cadastrar este carro" resolve com um toque.',
    '✅ "Pronto" resolve o caso comum sozinho: o que já está no banco fica completado e o que ainda não veio fica ⏳ aguardando o banco e se junta sozinho quando ele mandar. "Lançar à mão" ficou só para pagamento em dinheiro ou fora do banco.',
    '🏷️ Em "Classificar", a categoria é escolhida na lista do grupo, com "+ Nova categoria…" (pede confirmação). Sem mudança o botão é "Fechar"; com mudança, "Salvar", e o "Pronto" pergunta se quer salvar.'
  ]},
  {v:'3.116', d:'2026-11-26', t:'Aviso de saldo mais claro e o 📥 com valor e data em tudo', itens:[
    '📉 O aviso de conta negativa diz o primeiro dia negativo e o pior dia, quanto resgatar (cobre o pior dia + 5% de folga) e, em "ver por quê", as maiores saídas até lá. A conta aparece com agência e número inteiros para quem é dono dela; na visão da casa, só o final. Tocar no nome da pessoa abre Configurações › Pessoas.',
    '✅ "Confirmar classificação" mostra, em cada grupo, o total, quantos lançamentos, de quando a quando e o último valor, com a lista (data, valor, conta ou cartão e a descrição do banco). A sugestão aparece legível ("Bancários > Tarifa de cartão") com o motivo: o tipo de loja, a categoria do banco, um parecido que você já confirmou ou a descrição.',
    '✈️ Compra nas datas e na cidade de uma viagem cadastrada: "Parece da viagem X". Sem viagem, a cidade no texto do cartão pergunta "foi viagem?" e cria a viagem com um toque.',
    '💳 O débito da fatura do cartão que o robô identifica vira "Pagamento de fatura" e não pede mais confirmação; as partes que ele separa da fatura (consórcio, anuidade, seguro) ficam como vieram.',
    '📥 Todo item do 📥 que fala de dinheiro mostra o valor e a data (ou o total e o período).'
  ]},
  {v:'3.115', d:'2026-11-26', t:'A versão na tela inicial e a lista de aparelhos mais clara', itens:[
    'Na tela inicial, embaixo dos três apps, a versão do MoneyTRIO e a data, discretas à direita. Um toque abre as Novidades.',
    '"Seus aparelhos" mais clara: separada em "No MoneyTRIO" e "Em outros apps SolverONE"; o aparelho aprovado que nunca terminou de entrar sai com "Tirar da lista"; e, ao entrar num celular de novo, o registro antigo dele (nunca usado ou sumido há mais de 7 dias) é substituído sozinho.',
    '🔢 PIN da conta sem confusão: quando o PIN da conta é criado em outro aparelho, este pede uma vez "Digite-o aqui" (com o app aberto) e passa a usar o mesmo. Na tela "Falta só um passo", a digital vem primeiro ("Confirmar com a digital, uma vez só").',
    '📲 Botão fixo "Instalar o app" no menu ☰ e em Configurações (some depois de instalado). A janela de instalar ficou sólida e mostra os passos com o nome exato do menu do seu navegador; dentro de outro app (WhatsApp, Gmail), o primeiro passo é "Abrir no Chrome".'
  ]},
  {v:'3.114', d:'2026-11-26', t:'O AssistONE não some mais ao abrir', itens:[
    '✨ Ao tocar no AssistONE, o personagem não some mais em celulares de tela mais baixa: ele fica um pouco menor para caber em cima do menu.'
  ]},
  {v:'3.113', d:'2026-11-26', t:'Perguntar ao assistente de volta no menu', itens:[
    '💬 "Perguntar ao assistente" voltou a aparecer no menu do AssistONE quando você abre tocando no personagem. Desde a 3.110 ele só aparecia se o AssistONE fosse aberto pelo menu da conta.'
  ]},
  {v:'3.112', d:'2026-11-26', t:'AssistONE pequeno no canto', itens:[
    '🔎 Parado, o AssistONE voltou a ficar pequeno, no canto da tela, sem tampar o que está atrás. Ao tocar nele, ele cresce e vira de frente.'
  ]},
  {v:'3.111', d:'2026-11-26', t:'Conversa nova com o AssistONE', itens:[
    '💬 "Perguntar ao assistente" ganhou a conversa do visual novo: sua pergunta e a resposta aparecem como numa conversa, com as perguntas dos últimos 7 dias. Enquanto ele responde, aparecem três pontinhos.',
    '👍 Depois de cada resposta, "Isso responde?" com Sim e Não. A sua escolha ajuda a melhorar as respostas.'
  ]},
  {v:'3.110', d:'2026-11-26', t:'O AssistONE de visual novo', itens:[
    '✨ O AssistONE ganhou visual novo: tocando nele, o personagem vira de frente e abre um menu mais limpo, que diz em que tela você está. No celular o menu sobe de baixo; no computador, abre ao lado. Ele segue o tema claro ou escuro do app e fica parado quando o aparelho pede menos movimento.',
    '💡 "Ajuda desta tela" agora abre dentro do próprio AssistONE, com a explicação da tela e os atalhos dela.'
  ]},
  {v:'3.109', d:'2026-11-26', t:'Perguntar ao assistente desde a primeira abertura', itens:[
    '💬 "Perguntar ao assistente" aparece já na primeira vez que você abre o AssistONE. Antes, logo depois de entrar no app, o item às vezes só aparecia na segunda abertura.'
  ]},
  {v:'3.108', d:'2026-11-26', t:'Tour rápido de acordo com a tela', itens:[
    '🧭 O "Tour rápido" agora mostra só o que está na tela em que você está. No Início: o BudgetONE, o InvestifyONE e o FiscalONE, como ir e voltar entre eles, a sua conta e o AssistONE. Dentro de cada um: o menu, a troca de módulo pelo nome no topo e as telas daquele módulo. Todo passo escurece o fundo e destaca a peça de que está falando.'
  ]},
  {v:'3.107', d:'2026-11-26', t:'Pergunte ao AssistONE (piloto)', itens:[
    '💬 Novo no AssistONE: "Perguntar ao assistente". Escreva a dúvida e o assistente da SolverONE responde em poucos segundos, pelas dicas e manuais do app; quando ainda não sabe, ele diz e sugere abrir um chamado. Aparece só com a conta logada. Não escreva valores, contas, senhas nem dados pessoais.'
  ]},
  {v:'3.106', d:'2026-11-24', t:'Busca que acha o app, PIN sem beco sem saída e fotos no aparelho', itens:[
    '🔎 A busca do AssistONE agora acha o próprio app: telas, menu, Configurações, Tutorial, Novidades e a conta e os aparelhos (PIN, aparelho novo, digital, código de recuperação, tirar aparelho). "No app" vem primeiro, e cada resultado leva direto à tela ou à ação.',
    '🔢 PIN da conta: com o app reaberto sozinho, "Criar o PIN", "Trocar o PIN" e "Ligar a digital" pedem ali mesmo o PIN deste aparelho (ou a digital) e seguem, sem mandar bloquear e desbloquear. O aviso do PIN diz que ele é opcional, tem "O que é isso?" (o passo a passo do aparelho novo) e "Depois" esconde por 7 dias.',
    '🔐 Segurança e aparelhos mais clara: cada cartão cresce sem empurrar os outros; cada botão diz para que serve; "Ver pedidos de acesso" responde no próprio cartão e o pedido novo aparece sozinho; os aparelhos aparecem como "Seu celular (Chrome)", o "remover…" ficou discreto, e quem não aparece há mais de 7 dias diz desde quando. Um aparelho da lista que pede "Primeira vez" de novo explica que o navegador apagou a chave.',
    '💳 "+ Novo cartão" mostra no topo os cartões detectados nas suas compras ("Mastercard (Itaú) · finais ••1111, ••2222 e mais 11 virtuais · última compra 23/Nov"); um toque preenche o cadastro. No Painel: "Achamos 3 cartões nas suas faturas: cadastrar".',
    '📷 As fotos lidas (canhoto, print, OS da oficina) ficam só no aparelho em que foram lidas, por 90 dias; com o Google Drive conectado, o original vai também para a pasta MoneyTRIO/Fotos lidas e o 📎 abre lá.',
    '📲 No Android: se o app abrir dentro de outro app (WhatsApp, Gmail) ou fora do Chrome, a tela de entrada mostra "Abrir no Chrome"; depois de entrar, "Instalar na tela inicial" num toque.',
    '📱 Aparelho novo: os dois aparelhos mostram que estão conectando (girando, com o tempo passando) e o que fazer; cada erro diz o próximo passo; a primeira vez já avisa que, depois da aprovação, vem o PIN da conta. Depois de entrar, o registro antigo do mesmo celular sai num toque.',
    '🔢 O aviso "Crie o PIN" some sozinho quando o PIN da conta já foi criado em outro aparelho, e os textos do PIN citam só os apps que você usa.',
    '👆 Os avisos rápidos saem da frente: toque, arraste para o lado ou toque no ✕. No celular eles ficam no topo, sem tampar os botões. O aviso do token da B3 aparece no máximo 1 vez por dia e fica no 📥 com "Resolver".'
  ]},
  {v:'3.105', d:'2026-11-24', t:'Contas de outras pessoas e telas que não se perdem', itens:[
    '📋 Contas de outras pessoas que chegam no seu e-mail (ex.: uma assinatura que você fez para um parente): no comprovante, toque em "Não é meu". O app pega o titular e o código do cliente do próprio e-mail, você diz de quem é e escolhe: ignorar (não entra nas suas finanças) ou processar para a pessoa (entra com "para quem"). As próximas contas dela são reconhecidas sozinhas. A lista fica em Configurações e os nomes ficam só no seu aparelho.',
    'Viagens: a caixa "✂️ Parte" não fecha mais quando a tela se atualiza sozinha no meio da digitação.',
    'O botão "🧾 Conferir canhotos" agora se chama "📷 Foto de nota ou recibo": ele lê qualquer foto de gasto (a OS da oficina, a nota, o recibo, o orçamento, o canhoto) e liga ao banco.',
    'Google Drive: ao lado de "Enviar ao Drive", "ou escolher a pasta deste serviço", para quem já tem uma pasta por serviço: os arquivos vão direto para ela, sem criar outra.',
    'Foto da oficina: a OS e o canhoto da mesma compra viram um item só mesmo em fotos separadas (com a data, a hora e o cartão do canhoto, e o nº e o carro da OS); o cartão vem escolhido pelo final lido; a linha já mostra "Veículo › Funilaria e pintura" e o carro pelo apelido. Com 2 ou mais itens, "🔗 Juntar os marcados (é a mesma compra)" junta à mão o que o app não percebeu. "Esperar o banco" não cria gasto: a compra vem pela fatura e a foto completa a descrição. Sem cartão cadastrado, o seletor mostra os cartões que o robô já trouxe (com o do final do canhoto já escolhido) e cadastra com 1 toque.'
  ]},
  {v:'3.104', d:'2026-11-24', t:'Recibo em reais, faturas e o arquivo no Drive', itens:[
    'O recibo de serviço do exterior cobrado em reais (como o da Anthropic, desde outubro) agora liga direto ao lançamento do cartão pelo valor em reais, sem câmbio nem IOF.',
    'Faturas e contas que chegam por e-mail (telefone, cartão, condomínio, consórcio) viram conta a pagar: aparecem no 📥 perto do vencimento, com "Já paguei", e saem sozinhas quando o pagamento aparece. Se a conta está no débito automático e ainda não venceu, o app diz "não pague"; se o débito não caiu, diz "pague". O 📎 abre o arquivo da conta no Drive.',
    'Material escolar: a caixa "✂️ Parte" e o filho escolhido não se perdem mais quando a tela se atualiza sozinha no meio da digitação.'
  ]},
  {v:'3.103', d:'2026-11-24', t:'Foto do serviço do carro no Google Drive', itens:[
    '📁 Conectar meu Google Drive: em 🚗 Carro, um toque abre a tela do próprio Google e você toca em "Permitir". O app só vê as pastas e os arquivos que ele mesmo criar ou que você escolher. Nada para configurar.',
    '"📁 Enviar ao Drive" no serviço do carro com foto ou documento (a OS, o canhoto): o app cria a pasta "MoneyTRIO / Carro / <apelido> / AAAA-MM-DD OFICINA" e guarda lá. Quem já tem as próprias pastas toca em "usar uma pasta que já tenho no Drive". O envio é sempre num toque, a cópia no app continua e, sem internet, fica na fila do 📥.'
  ]},
  {v:'3.102', d:'2026-11-24', t:'Material escolar, cartões virtuais e conta paga com atraso', itens:[
    '📚 Material escolar: crie o ano letivo (de novembro a fevereiro) e o app sugere as compras de papelaria, livraria e lojas on-line (Amazon, Mercado Livre, Shopee…) e os pedidos com caderno, lápis, mochila… Você confirma de qual filho é (ou só uma parte) e tudo cai numa linha só, em Dependentes › Material escolar. O resumo mostra o total, por filho, por loja e o ano anterior, e um compromisso anual lembra no ano que vem.',
    'Cartões virtuais sem bagunça: na lista aparece um cartão por fatura; os finais ficam dentro do cartão. Um final novo entra sozinho com uma pergunta no 📥 (virtual de uso único, virtual permanente ou adicional? quem usa?), e o "Quem pagou" segue quem usa aquele final. Finais virtuais sem compra há mais de 6 meses vão para "antigos" (nunca são apagados).',
    'Conta paga com atraso: a conta do débito automático que não caiu e foi paga depois aparece como "paga com atraso (Pix em 23/11)". Na conta seguinte, o app avisa que pode vir multa e juros e mostra a multa quando ela vem destacada no e-mail da conta. O 📥 lembra de ver com o banco por que o débito não caiu (com anotação e "Resolvido") e, 3 dias antes do próximo vencimento, de confirmar que o débito automático está ativo.'
  ]},
  {v:'3.101', d:'2026-11-23', t:'Ordem de serviço da oficina', itens:[
    'Em "🧾 Conferir canhotos", a foto da ordem de serviço (OS) da oficina agora é lida no aparelho, sem IA: vale o "valor fechado" do rodapé ou o comprovante do cartão, com as parcelas. A OS e o canhoto do cartão são a mesma compra e contam uma vez só. A compra já vem no grupo Veículo, com a categoria da OS (por exemplo, Funilaria e pintura) e o carro, e liga às parcelas do banco pelo valor, pelas parcelas e pela loja ou CNPJ.',
    'A OS fotografada sem o comprovante espera a parcela do banco até 30 dias depois da data da OS, e só liga sozinha quando a loja ou o CNPJ batem. A OS que ainda é orçamento aparece como "orçamento (ainda não pago)". Os dados do cliente, a placa e o cartão da OS nunca viram campo.'
  ]},
  {v:'3.100', d:'2026-11-23', t:'Débito automático que não caiu', itens:[
    'Conta no débito automático (na conta ou no cartão) agora só aparece como paga quando o débito aparece no banco. Se passar do vencimento sem o débito, o 📥 avisa em vermelho no primeiro dia útil: "O débito automático de … não apareceu no banco. Pague hoje para evitar multa e corte." O Pix ou boleto pago depois fecha a conta sozinho (ou toque em "Já paguei"). Três dias antes do vencimento, o app lembra de conferir o saldo ou o limite.',
    'O aviso "não pague: está no débito automático" só vale até o vencimento; se o débito não caiu, o boleto passa a dizer "pague". E-mail de aviso de atraso que o robô lê vira alerta urgente no 📥.'
  ]},
  {v:'3.99', d:'2026-11-23', t:'Quanto o carro custa', itens:[
    'Canhoto de compra parcelada ("5X DE R$ 1.300,00"): o app liga à parcela 01/05 do banco pela data do pagamento e enriquece a compra inteira — as parcelas que já vieram e as que ainda vão vir — com a categoria, o carro, a descrição e a foto (guardada no cofre de arquivos). A foto nunca cria gasto. Se ela chegar antes da fatura, fica "⏳ aguardando o banco" e liga sozinha depois.',
    '"🚗 Carro": cadastre cada carro com um apelido (nunca a placa) e veja quanto ele custa no mês e no ano, em três blocos — ter o carro (prestação, seguro, IPVA), usar (combustível, estacionamento, pedágio, lavagem, multas) e manutenção (mecânica, funilaria, pneus). O serviço parcelado aparece pelo valor contratado e pelo que caiu no mês, com o documento; e o total dos últimos 12 meses com a média por mês. Categorias novas do Veículo (Mecânica e revisão, Funilaria e pintura, Pneus, Multas, Lavagem…); a antiga continua valendo e o 📥 oferece reclassificar item a item. Com dois carros, o 📥 pergunta "Qual carro?" e aprende pela loja.',
    'Ao compartilhar uma foto do celular com o app, ele pergunta se é print do app do banco ou nota/canhoto/orçamento e leva para o lugar certo.'
  ]},
  {v:'3.98', d:'2026-11-22', t:'Viagem por janela de tempo', itens:[
    '"✈️ Viagens" no BudgetONE: diga o nome, o destino e as datas (com 1 dia de margem antes e depois, que dá para mudar), quem foi, os cartões que contam e o orçamento. O app sugere os gastos daquele período que parecem da viagem — restaurante, transporte, combustível, pedágio, hotel, passeios, compras na cidade do destino — e também a passagem e a reserva compradas antes e o estorno do hotel. Deixa de fora contas fixas, assinaturas, parcelas antigas, transferências, faturas e o que é da empresa.',
    'Você confirma cada um (✅ é da viagem, ❌ não é, ✂️ só uma parte) ou todos de uma vez; a resposta vale para a mesma loja da próxima vez. A categoria de cada gasto não muda: a viagem é uma etiqueta. O resumo mostra o total, por categoria, dia, pessoa e cartão, antes/durante/depois, previsto × realizado e o custo por dia e por pessoa; o Mês a mês ganha ✈️ e o 📥 avisa "Parece que você está viajando… Criar a viagem?".',
    'Nos dias de ida e de volta, o 📥 pergunta "Qual foi o PRIMEIRO gasto da viagem?" e "Qual foi o ÚLTIMO?", com os gastos do dia em ordem de hora (a hora vem do banco, do print e do canhoto): o que veio antes de sair e depois de chegar fica fora. Correção: com muitos lançamentos guardados só neste aparelho, alguns detalhes (texto do banco, divisão, para quem, a etiqueta da viagem) se perdiam ao recarregar; agora ficam.',
    '"Como foi": ✈️ avião, 🚗 carro próprio, 🚌 ônibus, 🚆 outro ou misto. De carro, entram o combustível (também o de antes de sair no dia da ida), o pedágio e as paradas de estrada, e os km rodados estimam o combustível; de ônibus, a passagem comprada antes e a rodoviária; de avião, o aeroporto. O pico de combustível ("Foi viagem?") já sugere a viagem de carro.'
  ]},
  {v:'3.97', d:'2026-11-22', t:'Foco do teclado no calendário', itens:[
    'Correção: no computador de tela muito larga, ao recolher ou abrir o calendário do menu pelo teclado, o foco às vezes se perdia (quem usa teclado ficava sem saber onde estava). Agora ele fica no botão do calendário.'
  ]},
  {v:'3.96', d:'2026-11-22', t:'Valor incerto não casa sozinho', itens:[
    'Conferir canhotos e comprovantes do e-mail: quando o valor foi lido com pouca certeza (papel amassado, por exemplo), o app não liga sozinho a nenhum lançamento nem escolhe uma opção por você. Mostra o que leu como sugestão, pede para conferir olhando o papel e deixa digitar. E ajuda: se o banco tem, no mesmo cartão e na mesma data (±1 dia), um valor bem perto, pergunta "No banco tem R$ X nesse dia: é este?" — com "É este", vale o valor do banco.'
  ]},
  {v:'3.95', d:'2026-11-20', t:'Comprovantes do e-mail', itens:[
    '"🧾 Comprovantes a conferir" em Lançamentos e no 📥: o robô passa a mandar o que lê nos e-mails (sem IA) — compras, reembolsos, notas fiscais, recibos do exterior e boletos. Nenhum vira lançamento sozinho: a compra liga ao lançamento do cartão (com o produto e o pedido, e uma sugestão de categoria), o reembolso entra em Valores a receber, a nota fiscal liga à compra e à despesa médica (para o IR), o recibo do exterior vai para o Recibo × cartão e o boleto avisa 2 dias antes (e diz "não pague" se a conta está no débito automático).'
  ]},
  {v:'3.94', d:'2026-11-20', t:'RachAI: planejar viagem', itens:[
    'RachAI ganhou "Viagens": os custos (pousada, carro, combustível, mercado, passeios) com quem pagou, as famílias com dias, adultos e crianças (a criança vale meio, ajustável) e a regra de cada custo (por pessoa-dia, por família, por pessoa ou só alguns). O app faz o rateio, diz quem faz Pix para quem com o menor número de Pix e põe a parte da sua família nos Gastos planejados → Viagens. Dá para guardar o link do roteiro.'
  ]},
  {v:'3.93', d:'2026-11-20', t:'RachAI: rachar a conta da mesa', itens:[
    'Novo no BudgetONE, o RachAI (nome provisório), sem internet: crie a mesa e as pessoas, monte o cardápio por foto ou à mão, marque o consumo com toques (+ e −, ou "dividir entre…"), e quem não bebe fica fora das bebidas. Serviço proporcional ao consumo, couvert por pessoa e gorjeta opcional. No fechamento: quanto cada um paga, quem faz Pix para quem com o menor número de Pix, a mensagem pronta para compartilhar e a parte da família lançada no BudgetONE. Também confere a foto da conta do bar com o que foi marcado.'
  ]},
  {v:'3.92', d:'2026-11-20', t:'Conferir canhotos', itens:[
    '"🧾 Conferir canhotos" em Lançamentos: tire uma foto (ou várias) dos canhotos da maquininha, cupons e recibos. O app lê no aparelho, sem internet e sem IA, e separa em: ✅ já está no banco, 🟡 parecido (confirme), ➕ não veio do banco (lançar à mão ou esperar o banco) e ❓ valor em dúvida (escolha ou digite). No que casou, você classifica ali mesmo (quem, categoria, ✂️ dividir) e a classificação vai para o lançamento do banco. Nada é lançado duas vezes.',
    'Correção: em Pendências (📥), o botão "Renovei" da transferência agendada abria o campo da nova data e ele sumia logo em seguida. Agora o campo fica.'
  ]},
  {v:'3.91', d:'2026-11-20', t:'Agendamentos, salto de preço, despesas médicas e recibos', itens:[
    'Transferência agendada no banco (em Contas fixas → + Adicionar): valor, de qual conta para qual, dia e o prazo do banco (12 meses). O 📥 avisa 30 e 7 dias antes de acabar ("Renove no app do banco"), o saldo previsto conta cada transferência no prazo e, se acabar sem você renovar, o aviso de saldo diz a causa provável. O app também sugere cadastrar quando vê a mesma transferência 3 meses seguidos.',
    'Alerta de salto de preço: conta fixa ou gasto que se repete todo mês, acima da média dos 3 anteriores (15% por padrão; geral em Configurações e um por conta), vira aviso no 📥 com "Esperado (novo valor)", "Contestar/ver" e "Ignorar desta vez". Reajuste anual marcado não assusta.',
    'Despesas médicas: cada gasto de Saúde tem o andamento da nota (comprovante → nota pedida → recebida → guardada no IR), quem foi atendido, o profissional e o tipo. O 📥 lembra o que falta, com Anexar, "Pedi a nota" (lembra de novo em 7 dias), "Foi para outra pessoa" e "Só recibo"; o nome do arquivo sai no padrão "AAAA-MM-DD Pessoa - tipo - sessão.pdf", e o Relatório do IR mostra o ano por pessoa.',
    'Recibo de serviço do exterior (print ou PDF): o app casa com o lançamento do cartão e mostra o câmbio e o IOF ("Recibo US$ 700,00 (≈ R$ 3.850,00) × cartão R$ 4.066,01 + IOF R$ 142,31"); marque se é do negócio ou da casa. E "💵 Recebi em dinheiro" em Lançamentos, com o rótulo do IR (ex.: saque do FGTS, isento).'
  ]},
  {v:'3.90', d:'2026-11-17', t:'Print e banco: conciliação mais certa', itens:[
    '"📋 Colar print": o app reconhece a loja mesmo quando o banco cola a cidade no nome (ex.: "LOJAGUARUJABR"), aceita o cartão do mesmo banco quando a notificação não diz o final e casa o print também com a compra ainda pendente no banco. Assim a mesma compra nunca aparece duas vezes na fatura nem no previsto, e a sua categoria e a divisão vão junto até o lançamento definitivo. Se houver dúvida entre duas compras, o 📥 pergunta.'
  ]},
  {v:'3.89', d:'2026-11-14', t:'Preparação para o espanhol', itens:[
    'Por dentro: o app ficou pronto para um terceiro idioma, o espanhol (da Espanha). Ele ainda não aparece na escolha de idioma: só entra quando o app inteiro estiver traduzido e revisado. Nada muda para quem usa português ou inglês.'
  ]},
  {v:'3.88', d:'2026-11-14', t:'Leitura de fotos sem internet', itens:[
    'A leitura de fotos (cupom, apólice, documento do banco) usa o leitor de texto que já vem no app, em português, e funciona sem internet; antes ele buscava uma parte na internet.'
  ]},
  {v:'3.87', d:'2026-11-14', t:'Colar print, Dividir e Loja nova', itens:[
    '"📋 Colar print" em Lançamentos e no 📥: cole o print da notificação do banco (Ctrl+V no computador, o botão "Colar" no celular, escolher a imagem ou o "Compartilhar" do Android com o app instalado). O texto é lido no próprio aparelho, sem IA e sem internet: compra aprovada, Pix enviado ou recebido e comprovante; um print com várias notificações vira vários itens.',
    'Na prévia, cada item tem valor, loja, data e hora, cartão ou conta, quem pagou, categoria e "Dividir". Num cartão ou conta que o robô traz, o item fica "⏳ aguardando o banco" (entra no saldo previsto e na fatura) e, quando o lançamento do banco chega, os dois viram um só, com a sua classificação e a nota "conferido com o print". Se a loja vier com outro nome, o 📥 pergunta. Numa conta à mão, já vira lançamento. A imagem só é guardada se você marcar "guardar como comprovante" (no cofre, criptografado).',
    '"✂️ Dividir" um lançamento em partes, cada uma com a pessoa, a categoria e o valor (a soma tem de fechar): na edição do lançamento, na prévia do print e no 📥. Quando a mesma loja aparece de novo, o app sugere a última divisão, sem aplicar sozinho.',
    'Loja nova vinda do banco: o 📥 pergunta "Loja nova: X. O que é?", com a categoria, para quem e o Dividir; a resposta vira regra para as próximas.'
  ]},
  {v:'3.86', d:'2026-11-14', t:'"Parece conta fixa" mais seguro', itens:[
    '"Parece conta fixa" não sugere mais gasto frequente (mercado, padaria, restaurante, farmácia, combustível, transporte, compras): ele continua no previsto da categoria.',
    'Em vez de "Sim, cadastrar / Não é", agora há "Revisar" e "Não acompanhar". "Revisar" abre uma janela curta: o tipo (conta fixa, valor variável, imposto ou custo da empresa, gasto frequente, foi só uma vez), nome, categoria, quem paga, o dia com a janela, o valor (média ou o último), até quando e a prévia do que vai mudar. Depois de salvar, dá para desfazer por 10 segundos, e tudo continua editável em Contas fixas.',
    'Impostos da PJ (DAS, DARF): a previsão do DAS só entra no mês seguinte a um mês com receita e o valor vem da receita (a alíquota efetiva dos últimos meses). Os dois vencem no dia 20; em fim de semana ou feriado, o DAS passa para o próximo dia útil e o DARF do pró-labore antecipa para o dia útil anterior. Quando o contador muda de valor, o 📥 oferece "usar o último valor". Empresa "a encerrar" com data para de prever depois dela, sem apagar o histórico.',
    'Avisos de saldo dizem de quem é a conta e de quando são os dados: "Itaú do Fulano ···1234" e, à direita, "dados de 13/11 14:44" (passou de 24 horas: "pode estar desatualizado", em amarelo). O botão "Já agendei" registra o resgate ou a transferência: o saldo previsto conta como entrada planejada, o aviso some, e quando o lançamento real chega ele substitui o planejado sem contar duas vezes. As contas atrasadas do 📥 também dizem a conta e a data dos dados.'
  ]},
  {v:'3.85', d:'2026-11-13', t:'Reforma tributária: a data de revisar', itens:[
    'FiscalONE, cartão da reforma: a escolha do regime do IBS/CBS no Simples é feita por semestre no Portal do Simples Nacional (setembro para o 1º semestre, março para o 2º); quem não escolhe paga IBS/CBS dentro do DAS. O "Revisar com o contador" passa a ser 15/02/2027, antes da janela de março, com o link do aviso oficial.'
  ]},
  {v:'3.84', d:'2026-11-13', t:'Ordem das listas e cabeçalhos fixos', itens:[
    'Depois de abrir os dados da nuvem, cartões, metas, bancos e empresas aparecem sempre na mesma ordem (alfabética), em qualquer aparelho.',
    'No computador, a tabela "Próximos 90 dias" da PJ mantém o cabeçalho à vista ao rolar, e a prévia do extrato do BS2 rola dentro da janela com o cabeçalho preso.'
  ]},
  {v:'3.83', d:'2026-11-13', t:'FiscalONE: Oportunidades, DRE e pacote do contador', itens:[
    '"Oportunidades" na tela PJ, por regras e sem IA, cada uma com a conta, o porquê e a fonte oficial: Fator R (quanto de pró-labore a mais leva a 28% e quanto o DAS cai, já descontando INSS e IR), exportação de serviço (o DAS parece não ter separado?), despesas de casa (no Simples não reduzem o DAS), mistura entre PF e PJ e a reforma tributária, com a data de revisar no 📥.',
    'DRE simples do mês e do ano pelo plano de contas (impostos, contador e taxas, software e IA, internet e telefone, equipamentos, bancos e câmbio), com o que foi para você e o que ficou na PJ; e o "Pacote do contador": o resumo e os lançamentos para baixar ou mandar por e-mail.',
    'Troca de empresas: quando uma está "a encerrar" ou "a reativar", a lista de passos (clientes e contratos, dados de recebimento, assinaturas, encerrar com o contador). Glossário fiscal (Simples, anexos, Fator R, DAS, DARF, pró-labore, lucros, exportação, IBS/CBS, regime híbrido, TFE) e o ✨ com o contexto da empresa, sem CPF, CNPJ nem dados bancários.'
  ]},
  {v:'3.82', d:'2026-11-13', t:'FiscalONE: gestão da PJ', itens:[
    'Na tela PJ, por empresa: gráfico de 12 meses com a receita (e a moeda de origem), os custos da PJ (impostos, contador, taxas, tarifas, câmbio) e a margem, mais a tabela do mês a mês, dos 12 meses e do ano, com o que foi para você.',
    'Contas a receber (a nota emitida, com cliente, moeda e data) e a pagar (o calendário fiscal e as que você cadastra), com pago, atrasado e a vencer; o recebimento em dólar se confirma sozinho quando cai na conta. E o fluxo de caixa da PJ: o realizado e os próximos 90 dias, separado da casa.',
    'Ficha completa da empresa no Cofre: nome fantasia, CNAEs, anexo, abertura, inscrição municipal, endereço, sócios e %, honorário do contador e a situação (ativa, a reativar, a encerrar); certificado digital e CND com lembrete no 📥. A empresa ativa aparece primeiro.',
    '"Custos do negócio pagos no CPF": o app aponta assinaturas e contas com cara de negócio (IA, GitHub, nuvem, domínio, internet); você marca do negócio, da casa ou dividido, e vê quanto do negócio está saindo do CPF por mês, com o aviso honesto sobre pagar serviços do exterior pela PJ.'
  ]},
  {v:'3.81', d:'2026-11-13', t:'PJ no FiscalONE e importador do extrato BS2', itens:[
    'Nova tela "PJ" no FiscalONE, uma aba por empresa: faturamento do mês (a conta em US$ convertida) e a conversão que chegou na PJ, DAS, DARF, contador, TFE, tarifas, o que foi para você (pró-labore e lucros), o saldo de cada conta da PJ e o Fator R dos 12 meses, com o alerta de Anexo V (abaixo de 28%) ou III.',
    'A empresa da sua declaração aparece no 📥 como "Cadastrar esta empresa?", e o app pergunta de qual empresa é cada conta do robô. O calendário fiscal (DAS e DARF dia 20, contador dia 10, TFE em julho; DEFIS em março) vira contas fixas da PJ, e o saldo previsto e o 📥 avisam "Transfira R$ X para a PJ até o dia anterior".',
    'Importar o extrato do BS2 no app (CSV da conta em reais e OFX da conta internacional, convertida pela PTAX do dia), com as mesmas regras do robô e sem duplicar o que ele já trouxe; o app pede o extrato todo mês em "Documentos que o app pede".',
    'Cofre da empresa: os dados completos de cada conta para receber pagamentos (Pix, agência e conta; e, para o exterior, beneficiário, SWIFT/BIC, banco intermediário…), com 📋 em cada campo, "Copiar tudo" em português ou inglês, e-mail pronto e Compartilhar. Tudo fica no cofre reservado.'
  ]},
  {v:'3.80', d:'2026-11-13', t:'Pré-autorizações do cartão: pendentes e cauções', itens:[
    'O que o cartão ainda não cobrou de verdade (pendente no banco) aparece em Lançamentos com o selo "⏳ Pendente no cartão". Ele entra no saldo previsto, na fatura aberta e no previsto da categoria, mas não no "gastou" do mês até virar definitivo.',
    'Caução de locadora, hotel ou pousada aparece com "🔒 Caução (valor bloqueado no limite)": entra só no limite usado e no saldo previsto da fatura, com a nota "costuma ser liberado; o valor final vem depois".',
    'Quando o banco cobra de verdade, o lançamento definitivo toma o lugar do pendente, sem contar duas vezes. O que sumiu do banco e não foi cobrado em 7 dias sai com a nota "liberado (não foi cobrado)"; na caução, o 📥 avisa que ela foi liberada.'
  ]},
  {v:'3.79', d:'2026-11-13', t:'Valores a receber: estornos, reembolsos e contestações', itens:[
    'Nova tela "A receber" (Contas fixas → "+ Adicionar", e o cartão no topo de Contas fixas): de quem, o quê (estorno, reembolso do plano, contestação, restituição, devolução), o valor à vista ou em parcelas, onde deve cair, a data prometida e o protocolo. No lançamento, "↩ Pedi estorno disto" já preenche tudo, até o parcelado.',
    'O app vigia o cartão e a conta: quando cai o crédito de quem você pediu, marca "recebido" (ou "recebido em parte: X de Y") e avisa "Caiu o estorno". Se passar da data prometida (ou 30 dias), avisa em "Precisa da sua atenção" e no 📥, todo mês, com "Já recebi", "Cobrei de novo" e "Desisti".',
    'Crédito que chegou sem cadastro, de quem antes cobrou uma compra, vira a pergunta "Parece um estorno de …. Marcar?". A tela mostra também a restituição do IR prevista e o reembolso de saúde estimado.'
  ]},
  {v:'3.78', d:'2026-11-13', t:'TaxONE agora se chama FiscalONE', itens:[
    'O app de imposto de renda e da empresa (PJ) agora se chama FiscalONE, em todo lugar: tela inicial, menu, títulos, passeio, glossário e ajuda. A cor, o ícone e os seus dados continuam iguais; a busca acha pelos dois nomes.'
  ]},
  {v:'3.77', d:'2026-11-13', t:'Saldo previsto da conta, aviso de débito automático e Cofre da empresa', itens:[
    'Saldo previsto da conta: no Painel e em Contas fixas, a linha do saldo de cada conta corrente nos próximos 45 dias, dia a dia (o saldo de hoje que o banco mandou, menos as contas fixas, boletos e faturas do cartão que essa conta paga, mais as rendas). O zero fica sempre à vista e a parte abaixo dele em vermelho.',
    'Se a conta vai ficar negativa, o app avisa em "Precisa da sua atenção" e no 📥: "Sua conta fica negativa em DD/MM (−R$ X). Resgate R$ Y até DD/MM", com o valor arredondado (o buraco + 5% de folga) e de onde tirar: o investimento mais líquido (cai no mesmo dia, ou no dia seguinte: peça um dia antes). "Já resgatei / já agendei" refaz a linha.',
    '"NÃO PAGUE: ESTÁ EM DÉBITO AUTOMÁTICO": quando chega um boleto (PDF, contrato ou uma conta fixa nova) de quem já tem uma conta fixa em débito automático, o app mostra um aviso vermelho com o banco e o dia, para você não pagar em dobro.',
    'TaxONE: novo "Cofre da empresa", com o cartão CNPJ, a razão social, o regime (Simples, Fator R…), o contador, as contas bancárias e as chaves Pix da empresa e os documentos (contrato social, alvará) com validade e lembrete no 📥. Tudo fechado no cofre reservado; sem senhas.'
  ]},
  {v:'3.76', d:'2026-11-13', t:'Pendências no 📥, Contas fixas e Gastos planejados, Projeção', itens:[
    '📥 Pendências: o sino agora é a lista do que precisa de você, em grupos (Confirmar classificação, Contas atrasadas, Parece conta fixa, Documentos para subir, Foi viagem?, Família e segurança, Avisos do app), cada item com uma frase e o botão para resolver ali mesmo. O número do sino é a soma da lista.',
    'Contas fixas: um botão só, "+ Adicionar", com cada jeito de cadastrar explicado numa linha. Sem renda cadastrada, a tela não mostra mais "Sobrou" negativo: convida a cadastrar a renda. "Todos" e "Revisar" saíram; o que era para revisar está no 📥.',
    'Gastos planejados, dentro de Contas fixas: Carro e deslocamentos (passo a passo: a rotina de todo dia, o fim de semana e as viagens longas do ano, que viram uma reserva mensal no previsto do combustível), Viagens e eventos, Parcelados no cartão e o lugar da Manutenção do carro. "Deslocamentos" saiu do menu; os links antigos levam para cá.',
    '"Futuro" agora se chama "Projeção". O IPCA de cada grupo é buscado sozinho (uma vez por semana, com internet), sem botão; sem internet, a tela usa o último e diz de quando é. Uma tabela só: cada grupo abre as categorias, com uma coluna por ano (o ano de hoje parcial), "por mês" ou "por ano", e a linha de total. No celular, a primeira coluna fica fixa.',
    'Menu do BudgetONE na ordem: Painel, Lançamentos, Contas fixas, Renda, Fluxo, Projeção, Preços, Configurações.'
  ]},
  {v:'3.75', d:'2026-11-13', t:'Contas fixas com o status de cada conta, e a família arrumada', itens:[
    'Contas fixas: no topo da tela, "Este mês" ou "Próximos 45 dias", "Por dia" ou "Por grupo" (a escolha fica guardada), e cada conta com o status: ✓ Paga (com a data e o valor pago), ⚠ Atrasada, ⏰ Vence hoje, ○ A vencer e 🔄 Débito automático. O resumo diz quanto é, quanto já foi pago, quanto falta e quanto está atrasado, com uma barra.',
    'Nos próximos 45 dias, as contas atrasadas que ficaram para trás aparecem no topo, com o total. Por grupo, cada grupo mostra o total e quantas já foram pagas.',
    '"Parece conta fixa": quando o mesmo recebedor aparece 3 meses seguidos com valor e dia parecidos, o app pergunta se quer cadastrar (dois boletos diferentes do mesmo lugar viram duas contas). O mesmo mês em anos seguidos vira conta anual (IPTU, matrícula). Respondeu "não", não pergunta de novo.',
    'Família: o aviso do 📥 diz o que falta e por quê e abre as Configurações sem trocar de app. Em "Quem é da casa", o app pergunta uma vez qual ficha é você; você (o chefe) não aparece mais, e a ficha que veio da conta pode ser juntada à sua sem perder lançamentos, o nome aparece com o apelido entre parênteses e quem não é da família fica separado. Sem o PIN da conta, "Preparar" fica travado, com o botão para criar o PIN.'
  ]},
  {v:'3.74', d:'2026-11-13', t:'Parcelados do cartão, Contas fixas e Documentos que o app pede', itens:[
    'Compras parceladas no cartão: o app lê a parcela no fim da descrição ("LOJA 03/10") e mostra em "Parcelados no cartão" (Painel e Futuro) o que ainda vem — quanto falta, em quantos meses e quanto cai em cada mês. O previsto do mês já conta cada parcela a vir como conta certa.',
    'A tela "Custos" passou a se chamar "Contas fixas" (e gastos recorrentes), que é como você procura. No Painel, um cartão "Contas fixas do mês": quantas são, o total por mês e as próximas a vencer.',
    '"Documentos que o app pede": quando chega a hora de subir um documento que se repete (a fatura do cartão Porto, o saldo das cotas do consórcio, a apólice), o app lembra em "Precisa da sua atenção" e no 📥, com o passo a passo e o botão de subir, que já abre o leitor certo. Dá para adiar 7 dias e copiar um pedido pronto para o Claude in Chrome baixar o documento.'
  ]},
  {v:'3.73', d:'2026-11-13', t:'Dívidas, fatura do cartão Porto, seguro e Mês a mês', itens:[
    'Novo cartão "Dívidas" no Painel do InvestifyONE e no do BudgetONE: consórcio, financiamento ou outra dívida, cada uma com uma barra (cheia = o que já foi pago, tracejada = o que falta), o saldo, a parcela e "quita em ~mm/aaaa (estimativa)", agrupadas pelo bem a que pertencem. O bem mostra "valor − dívida = parte sua".',
    'O patrimônio total (no Painel do InvestifyONE e no Fluxo) agora desconta as dívidas, com a linha "dívidas: −R$ X" à vista. Cada parcela paga que o app reconhece baixa o saldo (estimativa) até a próxima atualização; a parcela continua como gasto fixo no orçamento.',
    'Posições do consórcio por arquivo CSV (grupo e cota, % pago, saldo, parcela): uma prévia antes de importar; a cota que já existe é atualizada e o saldo antigo fica no histórico.',
    'Fatura do cartão Porto (planilha .xlsx ou PDF): o app lê as compras e as guarda como detalhe do pagamento "PORTOSEG" que veio do banco, sem gasto em dobro, e mostra a diferença se houver. As parcelas "PORTO SEGURO CONSORCIO" vão para a cota certa pela parcela; se houver dúvida, fica "A confirmar" para você escolher.',
    'Em Custos, "🛡️ Seguro (apólice)": leia a apólice (PDF ou foto) ou preencha à mão; o seguro vira um compromisso com as parcelas do prêmio, e 30 dias antes do fim da vigência o app lembra de renovar.',
    '"Mês a mês" refeito: a barra de cada mês é o que sobrou na conta, tudo o que entrou menos o que foi gasto e o que foi para investimento (aportes menos resgates), numa cor só.',
    'Marcas no mês: ★ renda extraordinária, 📈 investiu mais que a renda média do mês e 🔗 quando as duas estão ligadas (por exemplo, "rescisão investida no mês seguinte"). Toque no mês para ver os números numa linha.',
    'Duas vistas, com a escolha guardada: "Sobrou na conta" e "Dia a dia" (a renda que se repete menos o que foi gasto). A escala ignora o mês fora da curva, que aparece cortado (⫽) com o valor inteiro.',
    'Quando entra um valor maior que o dobro da sua renda de sempre, o app pergunta em "Precisa da sua atenção" (e no 📥) se é renda extraordinária.',
    'As mensagens de segurança falam em desbloquear também nos botões e avisos que faltavam ("Desbloquear com a digital", "Desbloquear com o código de recuperação"), e "destrava" virou "libera" nas dicas.'
  ]},
  {v:'3.72', d:'2026-11-13', t:'Mensagens da nuvem mais claras', itens:[
    'As mensagens de entrar e de segurança falam em desbloquear, chave e acesso, em vez de "cadeado" (por exemplo: "Desbloqueie com o PIN ou a digital", "O acesso desta família ainda não foi liberado para você", "Você bloqueou o app").',
    'As telas de entrar, de PIN e de "MoneyTRIO bloqueado" mostram a mesma imagem de fundo do app, nos dois temas.'
  ]},
  {v:'3.71', d:'2026-11-13', t:'Textos da tela inicial mais diretos', itens:[
    'Os três cartões da tela inicial dizem o que cada app faz, sem frase de efeito, e o rodapé diz como os dados são guardados: criptografados no aparelho antes de ir para a nuvem, ou só neste aparelho, sem conta.',
    'As telas da nuvem e a dica "Onde ficam os seus dados" dizem o mesmo, sem a expressão "cadeado da família".'
  ]},
  {v:'3.70', d:'2026-11-13', t:'A declaração do IR preenche os três apps', itens:[
    'Ao importar a declaração no TaxONE, a tela mostra o que fazer com ela, sempre como escolha: montar ou atualizar a carteira do InvestifyONE com os investimentos de 31/12 (ações e ETFs no exterior com a quantidade, fundos, poupança, contas), cadastrar os dependentes em Pessoas, as fontes pagadoras em Rendas e, se quiser, a escola e o plano de saúde como contas fixas em Custos. O que já existe vem desmarcado; nada é gravado sem você confirmar.',
    '"De quem é": a conta ou o bem com "cônjuge" ou com o nome de alguém do cadastro já vem com essa pessoa escolhida.',
    'A descrição longa de cada bem (cotas de consórcio, saldo devedor por ano, valor do crédito) agora vem inteira.',
    'A leitura da declaração (até 25 páginas) continua mesmo se você sair da tela: a pílula mostra o andamento e leva de volta quando terminar.',
    'Tudo isso fica só com você: quem vê só a parte da casa não vê patrimônio, investimento nem imposto de renda.'
  ]},
  {v:'3.69', d:'2026-11-13', t:'Previsto × realizado por categoria', itens:[
    'O app prevê o gasto de cada categoria no mês: as contas certas de Custos pelo valor e pelo dia (antes de o banco mandar), a média dos últimos 6 meses com o peso da época do ano e a inflação do grupo, e as viagens registradas no Futuro. Quando a conta real chega, ela entra no lugar da prevista, sem contar duas vezes.',
    'No Painel, cada categoria mostra o que já foi, o que ainda falta do previsto, o ritmo de hoje e a meta (o limite que você digitou). A Projeção do mês diz: previsto, já foi, ainda vem (quanto em contas certas) e quanto deve sobrar, e os 3 meses seguintes.',
    'Futuro → "Viagens e eventos": registre uma viagem de carro e a gasolina extra entra no previsto.',
    'Boleto sem nome do banco ("INT PAG TIT"): quando o valor e a data batem com uma conta fixa de Custos (o valor pode variar, como o condomínio), a lista mostra o nome da conta com "A confirmar". Um toque confirma e liga o pagamento à conta; se duas contas batem, o app mostra as duas para você escolher.',
    'Viagem que passou: quando o combustível de poucos dias passa muito do normal, o app pergunta "Foi viagem?". Se foi, esses abastecimentos saem da média e o app aprende a distância do destino. Nunca marca sozinho.',
    'Fluxo: a linha de cima agora é o seu patrimônio de verdade no fim de cada mês (contas + carteira), terminando no de hoje. Onde não há o valor real, ela é estimada de trás para frente pelo que sobrou em cada mês (tracejada, sem rendimentos). Daqui em diante o app guarda uma foto do patrimônio por mês.',
    'Fluxo, embaixo: o que entrou (a renda extraordinária em amarelo com ★), o que foi gasto e o que foi para investimento, cada um na sua barra; a linha do saldo do mês é entrou menos gastou. Os quadrados do topo: patrimônio de hoje, variação do patrimônio, quanto sobrou e quanto foi para investimento.',
    'O ✨ da IA foi para a barra de cima, ao lado da lupa. A faixa de cima só aparece quando há anúncio: sem ela, a tela começa mais no alto. Em telas muito estreitas, o ✨ fica no menu 👤.',
    'Calendário do menu: a setinha agora aponta para onde ele vai. Aberto, a seta aponta para baixo (recolher); recolhido, para cima (abrir).',
  ]},
  {v:'3.68.1', d:'2026-11-13', t:'O Enter agora sempre salva o que você editou', itens:[
    'Numa janela de edição, o Enter aperta sempre o botão Salvar do rodapé. Antes, num lançamento "A confirmar", ele apertava o "✓ Confirmar como está" do alto e descartava o que você tinha mudado (apelido, categoria).'
  ]},
  {v:'3.68', d:'2026-11-13', t:'Mês a mês de verdade, apelidos e nomes', itens:[
    '"Mês a mês" mostra o resultado real de cada mês (tudo o que entrou menos o que saiu; o que foi para investimento fica de fora). A parte da renda extraordinária (rescisão, FGTS) aparece em amarelo com ★ e a régua não se deixa levar por ela; toque no mês para ver o que entrou, saiu e foi para investimento.',
    'Na edição de uma entrada: "★ Renda extraordinária (fica fora das médias)". Rescisão, FGTS e indenização já vêm marcadas; marque outra (um prêmio, a venda de algo) ou desmarque.',
    'Apelido: dê um nome fácil a uma loja ou pessoa ("PANIFICADORA …" → "Padaria do bairro"). Vale para todos os lançamentos dessa origem, antigos e novos; o nome do banco continua no detalhe e na busca.',
    '"Quem pagou/recebeu" aparece pelo nome do cadastro de Pessoas, em todas as telas. A busca aceita o nome e o apelido.'
  ]},
  {v:'3.67', d:'2026-11-13', t:'Painel mais claro: período, drill-down, orçamento e projeção', itens:[
    'Painel do BudgetONE: cada bloco diz o período que mostra, e todos usam o mesmo período do filtro. O "por mês" divide pelos meses do período, não mais por 12 fixos.',
    '"Para onde foi": toque no grupo para ver as categorias; toque na categoria para ver os lançamentos dela (ex.: Lazer → Restaurantes → os iFood).',
    'Renda extraordinária (rescisão, FGTS e afins) fica fora das médias e das barras do "Mês a mês"; aparece marcada com ★ e listada à parte.',
    'Orçamento do mês: um limite por categoria, com barra de progresso e aviso aos 80% e ao estourar, na hora em que o lançamento entra.',
    'Projeção do mês: no ritmo de sempre, quanto sobra ou falta até o fim do mês.'
  ]},
  {v:'3.66.1', d:'2026-11-13', t:'Nome e ícone novos', itens:[
    'A aba do navegador e o app instalado se chamam só "MoneyTRIO".',
    'Ícone novo: um cifrão dentro do gráfico de crescimento, que dá para ver na aba (16 px), no tema claro e no escuro, e na tela inicial do celular.'
  ]},
  {v:'3.66', d:'2026-11-12', t:'A família no MoneyTRIO: a parte da casa e a parte só sua', itens:[
    'A família no MoneyTRIO: o chefe pode deixar alguém da família ver só a parte da casa (compromissos, contas da casa, os lançamentos dessa pessoa e os totais da família). O resto fica com outra chave e nem chega ao aparelho dela.',
    'Em Configurações → "Família no MoneyTRIO": marcar quem é da casa, "Preparar a visão da família" (feito uma vez, em segundo plano) e "Liberar" cada pessoa com "Só a casa" ou "Tudo".',
    'Compromissos de PJ (contador, DAS, TFE e afins) ficam sempre só com o chefe, mesmo pagos por outra conta.',
    'Quem vê só a casa usa o BudgetONE, com "Gastos da família" no Painel (com a data da última atualização).'
  ]},
  {v:'3.65.2', d:'2026-11-11', t:'Gráficos que cabem na tela, investimentos e o lançamento mais claro', itens:[
    'Gráficos que cabem na tela: desenhados na largura da tela, com altura que acompanha a janela, números do eixo legíveis nos dois temas ("R$ 150 mil") e a linha do zero sempre à vista. No Fluxo, dois blocos com título próprio ("O que você tem" e "Entrou e saiu, mês a mês") e a linha roxa do saldo do mês. No Painel, "Para onde foi" e "Mês a mês" lado a lado no computador e os meses do ano em colunas.',
    'Aplicação e resgate que o robô manda ("APLICACAO …", "RESGATE …") agora contam como dinheiro que foi para o investimento e que voltou, nunca como renda ou gasto. "Foi para investimento" deixou de mostrar R$ 0,00.',
    '"Patrimônio de hoje" usa os saldos das contas e os investimentos que o robô manda (e a carteira do InvestifyONE, quando houver), sem contar duas vezes.',
    'No lançamento: a Categoria abre a lista inteira do grupo, com a atual marcada; "A confirmar" ganhou "✓ Confirmar como está" dentro da edição (salvar também confirma); o que o robô não soube aparece como "Falta: categoria, banco"; "Por qual banco" já vem com o banco do robô.'
  ]},
  {v:'3.65.1', d:'2026-11-11', t:'Confirmar um boleto vale só para ele', itens:[
    'Confirmar um boleto do Itaú (ou um Pix, TED, DOC ou "compra débito") com a descrição genérica do banco vale só para ele: não muda mais os outros boletos "A confirmar". O Itaú não manda quem recebeu o boleto.'
  ]},
  {v:'3.65', d:'2026-11-11', t:'Cartões, contatos, passeio e barra de andamento', itens:[
    'Cartões por conta: o cartão é a fatura, com vários finais (físico, virtual, adicional). O app encontra os cartões nas suas compras e pergunta uma vez o que não sabe. "Quem usa" define quem pagou.',
    'Contatos e profissionais reconhecidos pelo CNPJ ou pela identificação do banco, mesmo que o nome mude. O nome completo gera os nomes no banco. O código da loja (MCC) vira só um palpite de categoria.',
    'Importar a declaração do IR com escolhas: patrimônio com os bens, restituição prevista, imposto em compromissos e conferência das deduções com o app.',
    'Um passeio de verdade, que mostra cada parte da tela. Uma barra fina abaixo do cabeçalho mostra o andamento de tudo o que está processando. O calendário do menu abre e fecha com animação.',
    'Descrição longa nos lançamentos não passa mais por cima do valor. Parcela ("08/12") vira compromisso até a última. Categorias novas: IA e software, Seguro de vida, IOF / TED / DOC. Salvar cartão voltou a funcionar.',
    'O que o robô só supõe aparece com o selo amarelo "A confirmar" (um toque no ✓ confirma); o que ele não sabe, com o selo vermelho "A identificar". Confirmar ou corrigir um vale para todos da mesma origem, com Desfazer, e a tela "A confirmar" agrupa por origem.',
    'Conferência com o banco em três partes: contas e poupança, cartões (a fatura aberta, com vencimento e limite) e investimentos. Assinatura que você não vai renovar termina na data marcada, e o app avisa se cobrarem depois. "Locação de vídeo" e "CDs/DVDs" viraram "Streaming e mídias", e agora dá para renomear categorias.',
    '"Segurança e aparelhos": uma tela larga (2 a 3 colunas no computador, 1 no celular) com seus dados, PIN e digital, seus aparelhos (com os apps de cada um), o robô do banco e sair. Abre pelo menu do perfil ("☁️ Dados salvos · hh:mm") e por Configurações. O selo "Tudo guardado" virou um ícone discreto no topo.',
    'O PIN é da sua conta SolverONE e vale em todos os apps: quem já usa o OmniLifeONE aprova por um aparelho seu (pode ser o OmniLifeONE no mesmo celular) e usa o mesmo PIN. Pedidos de acesso dizem de qual app vêm.',
    'Cadastrar cartão por foto: em "Cadastrar cartão", "📷 Fotografar cartão" ou "🖼️ Imagem ou print do cartão" (o cartão virtual no app do banco). O app lê a frente neste aparelho, sem internet, preenche final, bandeira, validade e banco, e você confere antes de salvar. A foto não é guardada; só os 4 últimos dígitos ficam. Se o final já aparece nas compras do robô, o cartão fica ligado a elas.'
  ]},
  {v:'3.64.1', d:'2026-11-11', t:'Sair de verdade e criar o PIN da conta', itens:[
    '"Sair" no menu do perfil agora sai da conta de verdade: os dados somem da tela, e nem recarregar nem o "Voltar" do navegador mostram nada até você entrar de novo.',
    'Conta ainda sem PIN da conta: um aviso no topo, "Crie o PIN da sua conta SolverONE", leva a "Criar o PIN da conta" (PIN novo duas vezes, sem pedir o PIN antigo). Ele vale em todos os seus aparelhos e apps, e o PIN antigo deste aparelho deixa de abrir. Abrir com o PIN antigo não cria o PIN da conta sozinho. "Trocar o PIN" só aparece quando a conta já tem PIN.',
    '"🔒 Fechar agora" agora se chama "🔒 Bloquear agora": pede o PIN ou a digital para abrir de novo.'
  ]},
  {v:'3.64', d:'2026-11-11', t:'Pessoas da família, planilha espelho e conferência com o banco', itens:[
    'Pessoas da família (⚙ Configurações): da casa (responsáveis e dependentes), outras pessoas e empresas. Nome, sobrenome, apelido e como o nome aparece no extrato. Mudou o nome, muda em tudo na hora. CPF o app não pede.',
    'Nos lançamentos, "Quem pagou" e "Para quem é" (o beneficiário, que importa na saúde, na escola e no IR). O campo aceita texto livre; nome parecido, mas sem certeza, o app pergunta uma vez.',
    'O que o robô manda com "IRPF" agora chega marcado para o imposto de renda. Estorno vira valor negativo na categoria da compra (não é mais renda). Palpite do robô aparece para você confirmar com um toque.',
    'Planilha espelho: o que você muda aqui vai para o robô e para a planilha dele (fechado, só o robô abre). O link fica no menu do perfil.',
    'No Painel: taxa de poupança, peso de dívidas e parcelas na renda, meses de reserva, o peso de cada grupo na renda e a conferência com o saldo do banco.'
  ]},
  {v:'3.63', d:'2026-11-11', t:'Janela aberta: a tela de trás fica parada', itens:[
    'Com uma janela aberta (detalhe de um lançamento, novo compromisso, explicação ⓘ, "Conferir o que foi lido", as telas da nuvem e o menu ☰ no celular), a roda do mouse ou o dedo rolam só a janela; chegando ao fim, a página de trás não anda mais.',
    'Ao fechar a janela, a lista está exatamente onde você deixou, na mesma linha.'
  ]},
  {v:'3.62', d:'2026-11-11', t:'Um PIN só para a conta', itens:[
    'O PIN agora é da conta, igual em todos os seus aparelhos (como a senha do banco). Trocou num, vale em todos. Num aparelho novo, depois de aprovado pelo outro, é só digitar o PIN que você já tem.',
    'Quem tinha um PIN diferente em cada aparelho: o primeiro aparelho que você destravar define o PIN da conta; nos outros, o app pede uma vez o PIN da conta.',
    'PIN errado 10 vezes: espere 24 h ou aprove por outro aparelho seu ("Esqueci o PIN"). A digital continua valendo em cada aparelho.'
  ]},
  {v:'3.61', d:'2026-11-06', t:'Entrar num aparelho novo sem código de recuperação', itens:[
    'Primeira vez num celular ou computador: em vez do código de recuperação, aprove pelo outro aparelho onde você já entra (os dois mostram os mesmos 6 números; confira e digite o seu PIN) ou peça para alguém responsável da família aprovar.',
    'Nuvem → Aparelhos: a lista dos seus aparelhos, com quem aprovou cada um, e "Tirar" (o aparelho tirado perde o acesso na próxima vez que abrir). Se alguém da família aprovar um aparelho seu, os outros avisam.',
    'O PIN vale só no aparelho em que você criou; se quiser, use o mesmo nos outros. Quem ainda tem o código antigo pode usar pelo link "Tenho o código de recuperação antigo".'
  ]},
  {v:'3.60', d:'2026-11-06', t:'Conferir o que foi lido: direto ao ponto', itens:[
    'No topo, um resumo do que vai acontecer (ex.: "Mensalidades ✓ já cadastrado", "Matrícula ✓ já paga em 30/10"). Só vem aberto o que precisa da sua decisão; o resto fica em "ver detalhes".',
    'Cadastros repetidos aparecem numa faixa só, com o botão "Limpar". Quando já existe um cadastro, "Manter" já vem escolhido; para atualizar ou criar outro, toque em "mudar".'
  ]},
  {v:'3.59', d:'2026-11-06', t:'Boleto certo e a tela de conferir refeita', itens:[
    'Boleto da matrícula: o app lê o valor a pagar e o vencimento do PDF de verdade (antes, nesse PDF, caía no valor do contrato) e acha o pagamento que já está no livro.',
    '"Já existe": só compara o que é do mesmo tipo (mensalidade com mensalidade, período ampliado com período ampliado; lanche, cantina e uniforme nunca). Dois cadastros iguais aparecem juntos ("2 iguais"), com "Apagar o repetido".',
    'A tela "Conferir o que foi lido" ficou mais larga no computador, com as partes lado a lado, títulos claros e os botões Manter · Atualizar este · Criar novo.'
  ]},
  {v:'3.58', d:'2026-11-06', t:'Celular: o selo da nuvem não cobre o calendário', itens:[
    'No celular, com o menu ☰ aberto, o botão "Entrar na nuvem" fica ao lado do menu e não cobre mais o calendário.'
  ]},
  {v:'3.57', d:'2026-11-06', t:'Calendário do menu recolhe', itens:[
    'Calendário do menu (computador e celular): a setinha no cabeçalho recolhe o calendário numa etiqueta com o mês; tocar na etiqueta abre de novo. O app lembra a sua escolha neste aparelho.'
  ]},
  {v:'3.56', d:'2026-11-06', t:'Entrar e PIN sem trocar de campo', itens:[
    'Telas de entrar e do PIN da nuvem: o app não tira mais o cursor do campo em que você está (com o preenchimento automático de senha, o texto podia ir para o campo errado).'
  ]},
  {v:'3.55', d:'2026-11-06', t:'Boleto conferido com a amostra real', itens:[
    'Boleto da matrícula: se o app não conseguir ler o valor a pagar, ele faz a conta (valor do documento menos o desconto) ou avisa "confira o valor", e nunca usa o valor cheio calado.'
  ]},
  {v:'3.54', d:'2026-11-06', t:'Contrato com boleto, sem duplicar, Desfazer e o computador', itens:[
    'Contrato da escola: com o boleto no lote, a 1ª parcela entra com o valor a pagar e o vencimento do boleto, com o nome "Matrícula 2027 (1ª parcela da anuidade)" (dá para trocar). Se o pagamento já está no livro, ou se o compromisso já existe, vem desmarcado e o app mostra qual é; dá para atualizar o que existe ou criar mesmo assim. Depois de Criar, "↩ Desfazer" por 5 minutos.',
    'Vencimentos passados: o app confere sozinho com os lançamentos (mesmo valor ±10%, mesma categoria ou o nome, até 7 dias) e marca como pagos. O que venceu antes de você cadastrar o compromisso e não bateu fica "sem conferência", e não mais "atrasado".',
    'Compromisso repetido: o app pergunta na hora, antes de criar ("Parece que já existe…": Atualizar o existente, Criar mesmo assim ou Cancelar). Nomes com números diferentes (Seguro 1 × Seguro 2) ou valores e categorias diferentes não contam mais como repetidos. No computador, a coluna de ações das tabelas não fica mais cortada.',
    'No computador: o menu fica colado à esquerda, vai até o fim da tela e rola com a roda do mouse ou com dois dedos; o calendário aparece sempre inteiro; o conteúdo usa a largura toda e se ajusta ao trocar de tela ou de tamanho de janela.'
  ]},
  {v:'3.53', d:'2026-11-06', t:'Correção no contrato do período ampliado', itens:[
    'Contrato do período ampliado: o nome da 1ª opção não leva mais o fim do cabeçalho da tabela ("Anuidade Parcelas Parcela").'
  ]},
  {v:'3.52', d:'2026-11-06', t:'Tabela do contrato lida certo', itens:[
    'Contrato da escola: a tabela de preços agora é lida no formato exato do PDF real. Cada opção sai com o nome certo (ex.: "Ens. Fundamental (1º ao 5º ano)", "Período Ampliado (3x na semana)", "Horário Estendido (5x na semana)"), com o horário à parte. Os exemplos das telas usam nomes genéricos.'
  ]},
  {v:'3.51', d:'2026-11-06', t:'Arrumação interna', itens:[
    'Arrumação interna, nada muda para você: o glossário e as aulas do Coach foram para arquivos próprios.'
  ]},
  {v:'3.50', d:'2026-11-06', t:'Ligação com o OmniLifeONE (saúde)', itens:[
    'Ligação com o OmniLifeONE: quando o OmniLifeONE mandar o resumo da saúde da família (fechado, só chefe e responsável abrem), o plano de saúde ganha a operadora e quem ele cobre, e o médico de referência vira profissional conhecido: o PIX para ele já entra como Saúde, da pessoa certa, com IR.'
  ]},
  {v:'3.49', d:'2026-11-06', t:'Contrato da escola lido certo', itens:[
    'Contrato da escola: o app agora lê certo o texto real do contrato. Cada opção fica com o nome dela (ex.: Fundamental 1º ao 5º × 6º ao 9º; período ampliado 5x × 3x), o aluno vem da parte do aluno (nunca do pai ou da mãe), o dia de vencimento é lido e só aparecem as linhas da etapa marcada, já com a série certa escolhida.'
  ]},
  {v:'3.48', d:'2026-11-06', t:'Arrumação interna', itens:[
    'Arrumação interna, nada muda para você: os textos do app (as novidades e o inglês) e o visual foram para arquivos próprios, para o app crescer sem bagunça.'
  ]},
  {v:'3.47', d:'2026-11-06', t:'Contrato da escola pelo modelo e extrato do FGTS', itens:[
    '"📄 Compromisso de um contrato (PDF)" agora reconhece o contrato escolar, o do período ampliado e o boleto da matrícula (pode escolher os três de uma vez): mostra uma prévia e cria os compromissos "a confirmar", com os meses certos (ex.: sem julho) e o IR, e lança a 1ª parcela como gasto pontual. Se o contrato não marcou a opção, o app pergunta.',
    'Sem liquidez → "📄 Ler extrato do FGTS (PDF)": lê o extrato de cada conta (empregador, admissão, afastamento, saldo e lançamentos) e atualiza a conta certa depois da sua confirmação. Entre um extrato e outro, o saldo é estimado pelo JAM ("estimado desde …"); em agosto o app lembra de atualizar; conta zerada fica guardada e escondida.'
  ]},
  {v:'3.46', d:'2026-11-06', t:'Assinaturas, compromisso de um contrato, época do ano e boleto', itens:[
    'Assinaturas: plano mensal ou anual, data de renovação, aviso antes de renovar (7 dias no mensal, 30 no anual) e a comparação "anual × mensal" quando há os dois preços.',
    '"📌 Virar compromisso" no lançamento e "📄 Compromisso de um contrato (PDF)" em Custos: o app lê o contrato da escola sem IA (escola, aluno, ano, parcelas, valor, vencimento) e abre o formulário preenchido para você conferir.',
    'Valor que varia: com 12 meses de histórico, "usar a época do ano" (ex.: luz mais cara em janeiro). "🧾 Chegou um boleto (PDF)": o app lê valor e vencimento (também pela linha digitável) e o boleto vira o previsto daquele mês; o pagamento de verdade ainda ganha.'
  ]},
  {v:'3.45', d:'2026-11-06', t:'Patrimônio sem liquidez e Importar posições', itens:[
    'InvestifyONE: patrimônio sem liquidez (FGTS, previdência bloqueada, imóvel…) com a etiqueta "🔒 sem liquidez — não dá para sacar". Entra no Patrimônio total do Painel, mostrado separado do líquido, e fica fora da alocação e da rentabilidade.',
    'Carteira → "Importar posições (JSON)": prévia em tabela; o que já existe e as linhas com problema vêm desmarcados; nada é trocado nem apagado.'
  ]},
  {v:'3.44', d:'2026-11-06', t:'Plano de saúde: reembolso estimado e o que fica para o IR', itens:[
    'Nova tela "Plano de saúde" (BudgetONE): operadora, PF ou PJ, quem o plano cobre, coparticipação, reembolso e a tabela de reembolso por tipo (consulta, exame, terapia, dentista) e por especialidade.',
    'Cada gasto de Saúde mostra "↩ volta ~R$ X · IR R$ Y (estimado)"; TaxONE → Deduções mostra o total do ano: gasto, quanto volta e quanto fica para o IR.',
    '"Ler a apólice (PDF)": o app acha a operadora, se há reembolso e coparticipação e os valores da tabela, sem IA; você confere e salva. A apólice fica guardada fechada.'
  ]},
  {v:'3.43', d:'2026-11-06', t:'Profissionais conhecidos', itens:[
    'Em Custos → Revisar, "Profissionais para confirmar": o app junta os lançamentos de cada médico, dentista ou escola pelo nome (mesmo com PIX, DRA., LTDA ou uma letra diferente) e pergunta uma vez só. Confirmado, todo lançamento com esse nome, antigo e novo, já entra com a categoria, a pessoa e o IR certos.',
    'Nome meio parecido com um conhecido aparece com a sugestão ("parece Dra. …"), e só é classificado depois de confirmar. "Não é profissional" para de perguntar. Lançamento que você editou à mão nunca é mexido.'
  ]},
  {v:'3.42', d:'2026-11-06', t:'Agendamentos que vencem, nota fiscal pendente e Pasta do IR', itens:[
    'Compromisso "Agendado no banco" ganha "o agendamento vale até". Um mês antes, Custos e a fita avisam "Renovar o agendamento"; o botão "Renovei" empurra a data 12 meses (ou o ciclo escolhido).',
    'Todo gasto que entra no imposto de renda nasce com "🧾 NF aguardando". Um toque em "Recebi" dá baixa; a tela "NFs que faltam" mostra o que cobrar de cada profissional.',
    'Subir NFs em PDF: o app lê o PDF (sem IA), liga cada nota ao gasto pelo valor, data e nome, e guarda na Pasta do IR do ano com o nome "AAAA-MM-DD Categoria Pessoa.pdf". Informes de rendimentos e outros papéis vão para a mesma pasta (TaxONE → Deduções → Pasta do IR).',
    'Os arquivos ficam guardados fechados: no aparelho e, depois da atualização do banco de dados, também na nuvem.'
  ]},
  {v:'3.41', d:'2026-11-06', t:'Base para as funções novas (módulos)', itens:[
    'Por dentro: as funções novas passam a vir em arquivos separados (módulos), cada uma com o próprio teste. O app fica mais fácil de manter e não muda nada na tela.'
  ]},
  {v:'3.40', d:'2026-11-03', t:'Caixa do robô com muitos itens de uma vez', itens:[
    'Quando o robô reenvia muitos lançamentos de uma vez (milhares), o app junta as transferências uma vez por lote, sem travar a tela.'
  ]},
  {v:'3.39', d:'2026-11-03', t:'Renda: conta de passagem, Rescisão e FGTS, e a correção do robô', itens:[
    'Transferências entre contas que chegam do robô não somem mais: ficam em cinza em Lançamentos e não contam como renda nem como gasto. Salário que cai numa conta e passa para outra (ex.: BTG → Itaú) mostra "passou para outra conta"; ida e volta (PJ ↔ PF) vira uma linha só.',
    'Renda ganhou as categorias Rescisão e FGTS (separado); o que vem do robô com "rescisão" ou "FGTS" já entra na categoria certa.',
    'Quando o robô corrige um lançamento que já chegou, o app atualiza. Se você já tinha editado esse lançamento, a sua versão fica e aparece "🤖 O robô sugeriu outra coisa", com [Usar o do robô] e [Manter o meu]. (Precisa da atualização do banco de dados, que o administrador aplica.)'
  ]},
  {v:'3.38', d:'2026-11-03', t:'Valor que varia, pontos e cashback, feriados de SP e o IR pela data do pagamento', itens:[
    'Compromisso com valor que varia (condomínio, luz): marque "O valor varia" e o app mostra a média dos últimos 6 meses e a faixa, para usar como previsto (com ou sem a inflação do grupo). Quando o pagamento de verdade chega, ele substitui o previsto daquele mês e a diferença aparece.',
    'Abatimento em lançamentos e compromissos: "+ Abatimento" para a parte paga com pontos, cashback, crédito ou desconto. O orçamento conta o que saiu de verdade; na lista o valor ganha um * que explica o preço cheio. Custos mostra quanto você economizou no ano.',
    'Feriados do estado e da cidade: em Configurações → BudgetONE → Feriados, escolha o estado e a cidade (já vem SP / São Paulo: 25/01 e 09/07) ou acrescente os seus. Eles mudam o dia de pagar e tiram o dia da diarista.',
    'Nos dias trabalhados do serviço por visita, "✕ não veio" com um toque.',
    'TaxONE, Deduções: aviso de que o imposto conta pela data do PAGAMENTO (a matrícula do ano que vem paga agora entra na declaração do ano que vem, ano-base deste ano).',
    'No computador, as telas de tabela (Carteira, Movimentações, Lançamentos, Custos e TaxONE) usam mais largura, e o cabeçalho das tabelas que cabem inteiras fica fixo ao rolar, também nas janelas.'
  ]},
  {v:'3.37', d:'2026-11-03', t:'"Novo compromisso" mais simples e campo de data que aceita digitar', itens:[
    'Novo compromisso: na frente só O quê, Valor e Dia; o resto fica em "Mais opções". Enquanto você digita o nome, o app sugere grupo, categoria, pessoa, IR, dia e valor pelo seu histórico (sem IA), e um toque aceita.',
    '"Para quem é" (com "Casa (família toda)") e "Quem paga" separados; "Como paga" com opções claras: Eu pago, Débito automático, Agendado no banco.',
    'Fileira de 12 meses para tirar os meses sem cobrança (ex.: julho), "Salvar e copiar", e o formulário não fecha mais ao tocar fora; se fechar sem salvar, ao abrir de novo aparece "Continuar de onde parou".',
    'Ao salvar, o app avisa quando parece repetido (mesmo nome ou categoria, mesma pessoa, período que se cruza), inclusive assinatura duplicada; a lista marca "⚠ repetido?".',
    'Clonar e "Rolar para o próximo ano": cria o do ano que vem com as datas 1 ano à frente e o valor provisório pela inflação do grupo, marcado "a confirmar".',
    'Campos "Conta de acesso", "Cartão ou forma de pagamento" e "Observação", com o aviso de não escrever senha.',
    'Campo de data em todo o app: dá para digitar 30/12/2027, 30/12/27, 3012 ou 30122027; no calendário, toque no mês para pular direto para outro mês e ano; atalhos Hoje, Fim do mês, Fim do ano e Ano que vem inteiro.'
  ]},
  {v:'3.36', d:'2026-11-03', t:'Custos: a aba "Todos", a lista do que se repete e a conta do mês certa', itens:[
    'Custos ganhou a aba "Todos" (o que se repete e o que foi pontual, juntos) e uma linha explicando o que é cada aba.',
    'No lugar dos botõezinhos "O histórico sugere", a lista "Encontrei N que se repetem", com caixinhas já marcadas e o botão "Cadastrar os marcados". Usa o histórico e a frequência que o robô dos bancos manda, separa renda de custo, não mostra o que parou há 2 meses ou mais e marca "já existe" o que já está em Recorrentes.',
    '"Sai todo mês" e "Entra todo mês" contam só os compromissos que valem neste mês: um que começa em 2027 não pesa em 2026.',
    'Em Recorrentes, "Quando cai" mostra o período inteiro na segunda linha: "01/Fev a 30/Jun/2027", "desde 01/Fev/2027" ou "até 31/Dez/2027".'
  ]},
  {v:'3.35', d:'2026-11-03', t:'Recarregar sem pedir o PIN e telas largas no computador', itens:[
    'Recarregar a página (ou abrir de novo) dentro de 15 minutos de uso não pede o PIN nem a digital de novo. Passou disso, ou se você fechar o cadeado, pede. A tela do cadeado avisa: "Você continua conectado… Só falta destravar."',
    'No computador, a prévia de "Importar compromissos" usa a largura da tela e mostra todas as colunas; o cabeçalho das tabelas (prévia, Lançamentos e Recorrentes) fica fixo ao rolar. No celular, tudo igual.'
  ]},
  {v:'3.34', d:'2026-11-03', t:'Seguro do carro numa categoria só', itens:[
    'Seguro do carro numa categoria só: Veículo · Seguro Auto.'
  ]},
  {v:'3.33', d:'2026-11-03', t:'Importar compromissos', itens:[
    'Importar compromissos de um arquivo: o app mostra a prévia, avisa o que já existe e importa só o que você marcar.'
  ]},
  {v:'3.32', d:'2026-11-03', t:'Seu nome no topo', itens:[
    'Seu nome aparece no topo no lugar de \'Dono da carteira\'.'
  ]},
  {v:'3.31', d:'2026-11-03', t:'Cadeado mais tranquilo', itens:[
    'Cadeado mais tranquilo: tranca depois de 15 minutos sem uso ou 10 minutos fora do app, avisa 1 minuto antes e, ao destravar, você volta para onde estava sem perder o que digitou.',
    'Nunca tranca no meio de um trabalho (importação, envio para a nuvem, lançamentos chegando do banco): espera terminar e conta o tempo de novo. A tela do cadeado diz por que trancou e a hora.'
  ]},
  {v:'3.30', d:'2026-11-03', t:'MoneyTRIO na nuvem', itens:[
    'MoneyTRIO na nuvem: entrar com a conta SolverONE (Google ou e-mail), cadeado da família (código de recuperação na primeira vez, depois PIN ou digital), dados guardados fechados na nuvem e lançamentos dos bancos chegando sozinhos.',
    'Quem não quer conta continua usando só neste aparelho: na tela de entrada, "Usar o MoneyTRIO só neste aparelho". Para passar para a nuvem depois, o botão ☁️ no canto da tela; o app oferece levar os dados deste aparelho (com cópia de segurança antes).',
    'Caixa do robô (botão ☁️): antes de autorizar, o app confirma que o robô só entrega lançamentos e não consegue ler nada do que está guardado; depois mostra uma mensagem fixa com a data e o próximo passo.',
    'Lista dos robôs autorizados, com a data e o botão "Remover acesso" (com confirmação). Se o e-mail já está autorizado, o app avisa e não muda nada; os erros ficam em vermelho no painel, sem apagar o que foi digitado.',
    'O PIN não é mais tratado como senha pelo navegador, e logo depois de criar o PIN o app oferece abrir com a digital.'
  ]},
  {v:'3.29', d:'2026-11-03', t:'Ajuda mais curta, sem obviedades', itens:[
    'Textos de ajuda mais curtos: a ajuda de cada tela e o balão do AssistONE deixaram de explicar o óbvio ("toque para entrar", "toque na linha para editar") e ficaram só com o que ajuda de verdade. O balão mostra "📍" e o nome da tela, sem o "Você está em".'
  ]},
  {v:'3.28', d:'2026-11-03', t:'Carteira tirada do site e tela de entrada que rola', itens:[
    'Tirada do site a carteira que vinha guardada dentro dele. A senha dela tinha ficado escrita num documento público do projeto, e quem a encontrasse conseguia abrir. Agora cada pessoa começa do zero no próprio aparelho; a seguir os dados vão para a nuvem, trancados com a conta SolverONE.',
    'A tela de entrada rola quando não cabe na tela (notebook com tela baixa): antes, a parte de baixo ficava escondida e não dava para chegar nela.'
  ]},
  {v:'3.27', d:'2026-10-10', t:'Obedece aos interruptores do RootifyONE', itens:[
    'O dono liga e desliga recursos de todos os apps no RootifyONE (Controle dos apps), e o MoneyTRIO agora obedece: o AssistONE (o personagem e o balão), as dicas de cada tela no balão, os anúncios (a faixa e o pop-up), a IA (o botão ✨ IA, a leitura de foto pela IA e a janela de perguntas) e a voz (ouvir e ditar). Desligado lá, some aqui; em ⚙ Configurações o AssistONE mostra "Desligado pela administração da SolverONE."',
    'A moeda base de quem começa do zero também vem de lá (BRL, USD ou EUR). Quem já escolheu a moeda ou já lançou alguma coisa continua com a sua.',
    'Sem internet, vale a última escolha recebida; sem nenhuma, tudo fica como sempre foi. Nenhum dado seu é enviado: o app só lê dois arquivos públicos.'
  ]},
  {v:'3.26', d:'2026-10-09', t:'Leitura de foto que não morre ao sair da tela', itens:[
    'Enquanto o app lê uma foto, a tela do celular não apaga (Wake Lock) e o navegador pergunta antes de fechar ou recarregar a página. A janela diz: pode ir para outra tela, a leitura continua.',
    'Uma pílula fixa no canto ("⏳ Lendo comprovante… 40%") acompanha você pelo app; quando termina, vira "✓ Comprovante lido — toque para ver" e traz de volta a tela com o resultado. Fechar a janela no meio não cancela nada.',
    'Isso é um módulo só (Fundo), pensado para virar diretriz de todos os apps e, no app nativo, o serviço que segura o processo.'
  ]},
  {v:'3.25', d:'2026-10-09', t:'Ler comprovante: mais rápido, foto torta e nome da loja pelo CNPJ (ou pela IA)', itens:[
    'Mais rápido: a foto de celular (12 MP) é recortada no papel e reduzida antes de ler; leitura que levava minutos no celular cai para segundos. Foto torta (até 45°) vai direto para o motor que endireita, sem gastar tempo lendo o quadro torto.',
    'Consertado: o endireitamento girava para o lado errado (um comprovante a 21° saía a 42°). Agora o comprovante inclinado da maquininha sai com valor confirmado, data, CNPJ e bandeira.',
    'Nome da loja pelo CNPJ: quando o CNPJ lido confere, o app busca o nome oficial na Receita Federal (BrasilAPI) e troca o nome mal lido pelo OCR. Só os 14 números saem do aparelho; dá para desligar na tela de escanear.',
    'Ler com a IA: quem tem chave de IA (Gemini, OpenAI ou Claude) pode ligar "🤖 Ler com a IA" na tela de escanear — a foto vai para a IA, que lê papel amassado e torto muito melhor; e em qualquer cartão lido no aparelho há o botão "Tentar com a IA". A foto só sai do aparelho com a chavinha ligada ou ao tocar nesse botão.'
  ]},
  {v:'3.24', d:'2026-10-09', t:'BudgetONE vazio: cada aba com o seu começo, e a foto como primeira entrada', itens:[
    'Consertado: sem nenhum gasto, as seis abas do BudgetONE (Painel, Lançamentos, Custos, Fluxo, Renda, Futuro) mostravam a mesma tela, e parecia que o app tinha travado ao tocar embaixo ou no ☰. Agora cada aba tem o seu título e o seu convite: Custos chama o primeiro compromisso, Renda chama o salário, e as outras chamam o primeiro lançamento.',
    'A foto do comprovante é a primeira forma de começar: 📷 Ler comprovante aparece em primeiro em todas as telas vazias, antes de "Começar pelo básico", "Importar arquivo" e "Novo lançamento".'
  ]},
  {v:'3.23', d:'2026-10-09', t:'Ler comprovante por foto, com o motor do Leitor OCR', itens:[
    'Tire uma foto (ou escolha fotos e PDF) de um comprovante de maquininha, cupom, nota fiscal, conta de restaurante ou boleto: o app endireita a foto, acha o papel, lê o texto várias vezes e só afirma o valor quando duas leituras concordam — senão mostra os valores possíveis para você tocar no certo. Lê também o QR da nota e o código de barras do boleto em qualquer celular, sem depender do leitor do navegador.',
    'É um motor só, o do app Leitor OCR, já testado com dezenas de comprovantes: o BudgetONE chama em Escanear, o InvestifyONE em "Ler comprovante" (Carteira e Movimentações), e o TaxONE usa o mesmo motor nos Documentos do IR. O AssistONE tem o atalho em cada tela.',
    'Vários papéis numa foto só (a nota e o comprovante do cartão lado a lado): o app pergunta se lê separado e avisa quando dois papéis são a mesma compra.',
    'O leitor de texto agora vem junto com o app (assets/ocr) e fica guardado no aparelho: depois da primeira leitura funciona sem internet.'
  ]},
  {v:'3.22', d:'2026-10-02', t:'AssistONE com o personagem e topo padronizado', itens:[
    'O AssistONE ganhou o personagem oficial (o mesmo de todos os apps): botão redondo no canto de baixo, fundo escuro também no tema claro, anel dourado e um balanço leve, que para quando o balão abre ou quando o aparelho pede menos movimento.',
    'Topo padronizado: ☰ na ponta esquerda (no computador recolhe e abre o menu da esquerda), o nome do app aberto com ▾ abre o seletor com Início (o MoneyTRIO com os três) e os outros apps; à direita, 🔍 busca, 📥 mensagens (contas a vencer, atrasadas e entradas do dia, com contador) e 👤 perfil.',
    'O 👤 mostra quem está conectado (nome, e-mail, papel, desde quando) e reúne Configurações, Tema, Atualizar cotações, Ajuda, IA e Sair. O 🏠, o 🌙 e o PT|EN saíram do topo: o idioma fica em Configurações → Idioma e formatos.',
    'Acessibilidade: tamanho da letra (normal, grande, maior) e "Reduzir animações" em Configurações → Preferências; o foco por teclado nunca fica escondido atrás do topo; o contador de mensagens é anunciado ao leitor de tela.',
    'Consertado: quem entrava sem a senha da carteira ("Entrar sem abrir a carteira") era tratado como dono; agora é visitante, como o botão diz.'
  ]},
  {v:'3.21', d:'2026-09-26', t:'Outras rendas, com dia e banco', itens:[
    'Renda ganhou "+ Nova renda": aluguel recebido, pró-labore, freelance/PJ, aposentadoria ou pensão do INSS, pensão alimentícia, dividendos, restituição do IR, bônus/13º, venda de um bem ou qualquer outra. Diz de quem vem, quem recebe, o valor, quando cai (dia fixo, dia útil, último dia, último dia útil, toda semana, uma vez por ano ou só uma vez) e em qual banco. Entra na agenda, no calendário e no caixa; a lista fica num cartão próprio, com edição e exclusão.',
    'Banco em qualquer lugar: o seletor mostra os seus bancos primeiro e, embaixo, a lista inteira — escolher um da lista já cadastra, sem ir às Configurações.',
    'No lançamento, ao marcar Mensal (ou semanal, trimestral, anual), aparece o atalho "Cadastrar como renda fixa" ou "Cadastrar como compromisso", já com o valor, o dia e a categoria preenchidos.',
    'Consertado: a pergunta "Isto parece conta fixa" ficava por cima do formulário e travava a tela; agora fecha ao clicar em Cadastrar, e não aparece por cima de outra janela. Quando a conta é de renda, abre o formulário de renda.'
  ]},
  {v:'3.20', d:'2026-09-26', t:'Correção: vários benefícios', itens:[
    'Consertado: só dava para cadastrar um benefício (o segundo substituía o primeiro) e não dava para editar nem excluir. O mesmo defeito valia para lugares e trajetos. Registros já salvos assim ganham identificação sozinhos ao abrir o app.'
  ]},
  {v:'3.19', d:'2026-09-26', t:'Benefícios, deslocamentos e filtros', itens:[
    'Benefícios pendurados no salário: vale-alimentação, vale-refeição, vale-transporte, plano de saúde, odontológico, creche, educação, home office, academia, seguro de vida, previdência, PLR e qualquer outro. Cada um é obrigatoriamente ligado a um salário: se o emprego acaba, o benefício acaba junto. Três modos: entra como dinheiro (cai no caixa como o salário, no último dia útil, no 5º dia útil, num dia fixo ou junto com o salário), só referência (economia estimada: VT, estacionamento, plano) ou desconta no salário (informativo). Aparecem dentro do cadastro do salário e num cartão próprio em Renda, com a foto do extrato do vale preenchendo operadora e valor.',
    'Deslocamentos (BudgetONE → Deslocamentos, atrás da flag "deslocamentos"): lugares com endereço e coordenadas pelo OpenStreetMap, trajetos com jeito de ir, quem vai e quantas vezes, distância de carro estimada (e editável), pedágio, abastecimentos por viagem longa, app/táxi e transporte público (coberto pelo vale-transporte quando há). Duas pessoas no mesmo carro contam uma vez ("vai junto com", inclusive a partir de uma data). A estimativa pode virar custo fixo.',
    'Os cartões do Painel do BudgetONE são clicáveis: Entrou leva a Renda, Saiu a Lançamentos, Sobrou a Fluxo e Custo de viver a Custos. Os cartões do salário levam a Renda.',
    'O filtro de período começa em "Últimos 12 meses" e o app lembra o que você deixou, neste aparelho. No celular, os períodos viraram um seletor só, ao lado de "mais filtros".',
    'O seletor de nível (Iniciante/Médio/Expert) só aparece onde muda alguma coisa: no BudgetONE as explicações têm um texto só, então ele some ali.',
    'Compromisso que cai no último dia útil do mês.'
  ]},
  {v:'3.18', d:'2026-09-26', t:'Tabelas que cabem no celular', itens:[
    'No celular, tabela que não cabe na tela vira uma lista de cartões, sem rolar para o lado e sem fonte menor: a primeira coluna à esquerda, o valor principal em destaque à direita e o resto em uma linha abaixo, cada um com o seu rótulo. Vale para "As dez maiores contas" no início do BudgetONE, para os Lançamentos, para o ano a ano do Fluxo e para qualquer tabela que estourar.',
    'Tocar na linha continua abrindo o lançamento. Ao girar o celular, a tela se refaz sozinha.'
  ]},
  {v:'3.17', d:'2026-09-26', t:'Leitura de comprovante de maquininha', itens:[
    'O leitor de cupom por foto passa a entender o comprovante da maquininha (Cielo, Rede/laranjinha, Getnet, Stone, iFood Pago, PagSeguro…): valor na linha do CRÉDITO/DÉBITO ou sozinho com R$, data (a que vem com a hora), loja (a linha com LTDA perto do CNPJ), CNPJ que confere pelo dígito (o AID não é confundido com CNPJ), crédito ou débito, bandeira e final do cartão.',
    'A bandeira certa é a que está colada no final do cartão ("MASTERCARD ****9458"); VISA e ELO impressos no fundo do papel não enganam mais. "Pix" e "à vista" impressos no papel também não viram forma de pagamento quando o comprovante é de cartão.',
    'O banco impresso na maquininha (laranjinha = Itaú da loja) não é mais tomado como banco de quem pagou.'
  ]},
  {v:'3.16', d:'2026-09-26', t:'Visual mais limpo e o AssistONE', itens:[
    'AssistONE: o personagem redondo no canto de baixo da tela, em todas as telas. Ao tocar, ele cresce e abre um balão que começa por "Você está em…", com uma frase da tela e atalhos que já executam a ação (novo lançamento, escanear, importar, novo investimento…), e depois oferece Começar, Tour rápido, Procurar algo e Ajuda desta tela. Na primeira visita ele se apresenta. Liga e desliga em ⚙ → Compartilhadas → Preferências.',
    'Visual mais suave: cantos mais arredondados, menos bordas e menos peso nos cartões, botões e janelas; tudo que abre, abre com um movimento curto.',
    'Celular: o topo ficou só com ícones (☰, nome do app, ⟳, 🔍, 🏠); o tema fica em Configurações e a ajuda é o AssistONE. As janelas sobem de baixo como uma folha; a barra de baixo ganhou um destaque suave na aba atual.',
    'Menos texto: os avisos legais do rodapé ficam recolhidos em "Avisos legais e privacidade"; no celular, as explicações longas dobram mais cedo e os cartões do início mostram só a frase principal.',
    'Botão 🏠 Início no topo, em todos os apps: volta para a tela de escolha do MoneyTRIO.',
    'Ajuda das telas do TaxONE (painel, imposto, PJ × CLT, declarações, processos, documentos, deduções).'
  ]},
  {v:'3.15', d:'2026-09-26', t:'IA: troca sozinha e teste da chave', itens:[
    'Se a IA escolhida falhar por falta de cota, de crédito ou chave recusada, o app espera uns 3 segundos e usa a próxima IA que tem chave salva, na ordem da lista, avisando na tela: "🔁 <IA> está sem cota agora — usando <outra>". A sua escolha continua salva.',
    'O cofre mostra no topo quais IAs já têm chave salva; na lista, elas vêm primeiro, com o selo "✓ chave salva" ou "sem chave".',
    'Ao colar a chave, o app testa no provedor antes de guardar. Chave recusada não é salva; "falta permissão" e "sem cota" contam como chave válida e são aceitas.'
  ]},
  {v:'3.14', d:'2026-09-25', t:'Documentos do IR: ler, juntar e conferir', itens:[
    'Nova tela TaxONE → Documentos do IR: escolha de uma vez todos os papéis do ano (PDF ou foto) e o app lê cada um: informe de rendimentos da empresa, do banco e da corretora, extrato de reembolso do plano de saúde, nota fiscal e recibo de médico e dentista, recibo do Receita Saúde, holerite e pró-labore, financiamento, consórcio, sociedade em conta de participação, conta e corretora no exterior (statement, 1042-S, relatório auxiliar).',
    'Junta os repetidos: a nota fiscal e o comprovante do Pix ou do cartão do mesmo pagamento viram uma despesa só; o extrato do plano completa com o reembolso, e o dedutível já sai líquido.',
    'Conferência com a declaração do ano: rendimentos por fonte, isentos, saúde por profissional e saldos dos bens — o que bate, o que está diferente, o que tem documento e não foi declarado, e o que foi declarado sem documento.',
    'Saúde por pessoa, com "quem é quem" (o nome de registro do documento ligado ao nome usado no app), e botão para levar consultas, exames e holerites ao BudgetONE sem duplicar.',
    'PDF escaneado ou que é só imagem: o app desenha a página e lê pelo OCR. Foto de recibo: clareia e aumenta antes de ler. Recibo escrito à mão: a parte impressa (profissional, registro) vem pronta e o valor e a data ficam marcados para você conferir.',
    'PDF com senha (bancos que usam os primeiros dígitos do CPF): o app pede a senha só para abrir, na hora, e não guarda. Agora abre também a criptografia AES-256.',
    'Leitor de PDF bem mais preciso: cada fonte com o seu mapa de letras (acabou a troca de letras entre fontes e os acentos sumindo no informe da Caixa e do Itaú), palavras partidas pelo kerning voltam a ser uma só ("1 1.968,84" virou 11.968,84), texto "espaçado" (S a l d o) volta a ser palavra, páginas viradas saem na ordem certa, e o texto marcado por cima do desenho (ActualText) passa a valer.',
    'Declaração: agora o app lê também os Bens e Direitos item a item (com os valores de 31/12 dos dois anos), as Dívidas e os rendimentos isentos e exclusivos por fonte. Conferido com as declarações de 2024, 2025 e 2026: a soma dos itens bate com o total ao centavo.',
    'Patrimônio declarado no IR: tabela ano a ano por grupo (imóveis, veículos, ações, aplicações, contas, fundos, outros), com a variação — no InvestifyONE e em Declarações. E os isentos e exclusivos da declaração (dividendos, 13º, aplicações) podem ir para o BudgetONE junto com o salário.',
    'Privacidade: nenhum CPF por extenso é guardado (nem o seu, nem o dos profissionais), conta e cartão só pelo final, e o texto dos documentos não fica no app — só os números que importam.'
  ]},
  {v:'3.13', d:'2026-09-25', t:'O TRIO em vinho', itens:[
    'O TRIO do nome MoneyTRIO agora é vinho em todo lugar onde o nome aparece: menu inicial, rodapé de dentro dos apps, menu de troca de app, tela de senha, boas-vindas do passeio, texto de instalar e, se algum anúncio citar o MoneyTRIO, no carrossel também.',
    'No tema claro é o tom exato; no escuro, o mesmo vinho um pouco mais aceso, porque o original quase some no fundo escuro.',
    'O ONE de cada app continua com a cor do app (azul, verde e laranja).'
  ]},
  {v:'3.12', d:'2026-09-25', t:'Malha fina e e-Processo', itens:[
    'Processos do e-Processo: abra a lista e o histórico no e-Processo, selecione tudo, copie e cole em TaxONE → Restituição e processos → "Colar do e-Processo". O app lê número, data do protocolo, tipo, subtipo, local e cada movimentação (atividade, equipe, data de entrada, dias parados e a média da Receita).',
    'Cada processo de malha fica ligado à declaração de que trata — o app sugere a mais recente entregue antes do protocolo, e você confere — e a restituição daquela declaração passa a aparecer como "retida na malha".',
    'Prazo legal: o cartão do processo conta os dias desde o protocolo contra os 360 dias do art. 24 da Lei 11.457/2007 e fica vermelho quando passa. O "i" explica o prazo, o que o STJ decidiu e os caminhos (com a ressalva de que não é aconselhamento jurídico).',
    'Restituição corrigida pela Selic: o app busca a Selic mensal no Banco Central e mostra quanto a restituição retida vale hoje (soma da Selic desde junho do ano da entrega, mais 1%).',
    'PDFs do processo (termos, despachos) entram no acompanhamento: o app lê o título, a data e o resultado — por exemplo "7 documentos enviados · 7 aceitos · nenhum rejeitado".',
    'O leitor de PDF passou a abrir PDFs criptografados sem senha (RC4 e AES-128), como os documentos do e-Processo.',
    'Declaração de 2024 (retificadora) testada: lida por inteiro, como as de 2025 e 2026.',
    'Privacidade: CPF escrito sem pontos no meio de uma descrição ("CPF:12345678901") também sai mascarado, e toda declaração e todo texto do e-Processo passam por essa limpeza antes de serem guardados.',
    'Consertado: salvar um acompanhamento sem mudar o estado apagava o histórico dele.'
  ]},
  {v:'3.11', d:'2026-09-25', t:'Declaração de verdade', itens:[
    'A leitura da declaração foi calibrada com declarações reais (2025 retificadora e 2026 original): todos os números do resumo batem, centavo por centavo, com o arquivo da Receita.',
    'O PDF da Receita escreve primeiro todos os rótulos de um bloco e depois todos os valores. O leitor agora monta as linhas pela posição na página — rótulo e valor juntos, como aparecem impressos.',
    'Importe a declaração e o recibo de entrega de uma vez (escolha os dois arquivos): da declaração vêm os números, do recibo vem o número do recibo desta declaração. O número que aparece dentro da declaração é o do ano anterior — e o app não confunde mais os dois.',
    'O app passa a ler também: rendimentos de pessoa jurídica e de pessoa física/exterior, carnê-leão, dedução de dependentes, alíquota efetiva, 13º, rendimentos isentos e de tributação exclusiva, bens e direitos no começo e no fim do ano, data de entrega, e se é retificadora.',
    'Fontes pagadoras com nome completo (mesmo quebrado em duas linhas) e CNPJ; pagamentos com a descrição que você escreveu e para quem foi (titular ou cada dependente). CPF de profissional, até dentro da descrição, fica mascarado.',
    'Levar para o BudgetONE: o mesmo beneficiário (o plano de saúde de cada pessoa da família) vira um lançamento só por ano, dizendo quantos pagamentos junta.',
    'O número do recibo é "de uso pessoal", diz a Receita: na lista aparece só o final; inteiro, só dentro da declaração.'
  ]},
  {v:'3.10', d:'2026-09-25', t:'TaxONE no ar, e o salário nos três apps', itens:[
    'TaxONE aberto: Painel, Imposto do ano, PJ × CLT, Declarações, Restituição e processos, e Deduções.',
    'Imposto do ano: a previsão do ajuste de 2027 — rendimento tributável, IR retido, completa × simplificada (o app escolhe a que dá menos imposto) e o resultado: a pagar ou a restituir. Já com a regra nova de 2026: até R$ 60 mil no ano o imposto zera, e até R$ 88,2 mil ele diminui.',
    'Imposto de renda é por pessoa: o TaxONE pergunta "Declaração de:" e faz a conta de cada um separado.',
    'Declarações: importe o PDF da declaração entregue. O app lê o resumo, as fontes pagadoras e os pagamentos dedutíveis, você confere, e ele guarda. O CPF não é guardado; o de terceiros fica mascarado. Dá para levar o salário e os pagamentos daquele ano para o BudgetONE — marcado só o que o BudgetONE ainda não tem.',
    'Restituição e processos: restituição, malha fina, retificação, imposto a pagar, parcelamento e protocolos do e-CAC, com estado, prazo, anotações e histórico. Declaração com restituição cria o acompanhamento sozinha; restituição marcada como recebida vira renda no BudgetONE. O que está aberto passa na fita do topo.',
    'PJ × CLT refeito: o PJ agora é calculado de verdade no Simples Nacional — Anexo III ou V pelo Fator R, DAS efetivo, INSS de 11% e IR do pró-labore. O app avisa quando subir o pró-labore para 28% da nota baixa o imposto.',
    'Deduções: saúde, educação, previdência e pensão marcadas no BudgetONE, por ano e por pessoa — e uma lista de possíveis esquecidas, para marcar com um toque.',
    'Salário cadastrado uma vez vale nos três apps: no BudgetONE (Renda), no InvestifyONE (Painel e Prognóstico: quanto sobra por mês para investir, com botão para usar como aporte) e no TaxONE.',
    'Cadastro de salário: quem recebe, quem paga, tipo (CLT, pró-labore, PJ, outro), bruto ou líquido — obrigatório escolher —, cálculo de INSS e IR ligado ou desligado, dependentes, outros descontos da folha, holerite (PDF ou foto) e vigência: vale de tal data até tal data, ou até cadastrar outro.',
    'Cadastrar outro salário da mesma pessoa no mesmo período faz o app perguntar: Substituir (aumento, troca de emprego — o anterior termina na véspera) ou Complementar (outra renda, os dois valem).',
    'Lançamento avulso de salário também pede bruto ou líquido e oferece calcular o imposto. No caixa entra o líquido; o bruto fica guardado para o TaxONE.',
    '"Salário Fulano (liquido)" deixou de existir como categoria. Todos os lançamentos, categorias e lançamentos fixos viraram "Salário", com o nome da pessoa em Quem recebeu e a marca "líquido". Reimportar a planilha antiga usa a mesma regra e não traz a categoria velha de volta.',
    'Microfone: enquanto ouve, um anel em volta do botão cresce com o volume da voz. Se travar, o app diz em qual etapa parou — sem som (microfone errado ou mudo), ou ouviu e o serviço do Google não respondeu — e o que fazer.',
    'Consertado: ler PDF no "Importar arquivo" nunca funcionou desde a 3.7 (o leitor recebia os bytes em vez do arquivo). E o leitor passou a entender PDFs com compressão ASCII85.',
    'Consertado: as janelas de lançamento e de salário acumulavam ouvintes de eventos a cada abertura.',
    'Consertado: na configuração da barra de baixo, os nomes das abas apareciam em branco.'
  ]},
  {v:'3.9', d:'2026-09-25', t:'Botões de valor, cartão e fatura, busca de banco', itens:[
    'Botões −/+ do valor voltaram a funcionar. O defeito: a cada toque a linha de botões era redesenhada entre o "apertar" e o "soltar" do dedo, então o botão tocado sumia antes do clique — só o 0 funcionava. Agora os botões são criados uma vez e só o número escrito neles muda, depois do toque.',
    'Os degraus continuam mudando com o tamanho do valor (vazio: 10, 50, 100, 500; perto de 55: 1, 5, 10, 50) e os centavos ficam nas setinhas do campo. Segurar um botão repete, mas só depois de meio segundo — antes, um toque mais demorado somava duas vezes.',
    'O 0 azul esvazia o campo: digitar depois dá "55", e não mais "055".',
    'Novo "i" ao lado do microfone explicando todos os jeitos de mudar o valor sem digitar.',
    'Microfone: agora diz exatamente o que houve — bloqueado no navegador (e como liberar), arquivo aberto do computador (onde o navegador não libera microfone), sem microfone no sistema, sem internet.',
    'Compra no cartão ganhou duas datas: a da compra e a do dia em que a fatura cobra. O app calcula pela data de fechamento e de vencimento do cartão, mostra as duas no lançamento, e você pode corrigir. Na lista, a data da cobrança aparece com 💳 embaixo da data da compra.',
    'Parcela de compra antiga ("PARC 03/10") vai para a fatura certa, e a parcela 4/10 não é mais confundida com a 3/10.',
    'Conta e cartão sem contar a fatura duas vezes: quando as compras de uma fatura estão no app, o "PAGTO FATURA" da conta corrente não entra como gasto. Se o pagamento entrou antes (você importou a conta primeiro), ao importar o cartão o app oferece tirá-lo — marcado quando veio de extrato, desmarcado quando foi lançado à mão.',
    'Extrato de cartão que não está cadastrado: a prévia pede o dia de fechamento e o de vencimento e cadastra o cartão ali mesmo.',
    'Cadastrar banco: a lista ganhou busca pelo nome ou pelo código, ordem alfabética, selo colorido e ★ favoritos no topo.',
    '"Quem pagou" virou "Quem pagou/recebeu" — vale para gasto e para renda.',
    'Cinco "i" do BudgetONE não abriam nada (para onde foi, mês a mês, meses caros, fôlego, patrimônio). Agora todos explicam a tela.',
    'A explicação do "i" aberta de dentro de outra janela ficava escondida atrás dela. Agora vem sempre na frente.'
  ]},
  {v:'3.8', d:'2026-09-25', t:'Extrato do banco entra nos lançamentos', itens:[
    'Extrato OFX agora entra de verdade nos seus lançamentos. Antes de importar, a prévia mostra quantos são novos, quantos já tinham vindo e quantos parecem repetidos — e o botão faz exatamente o que a prévia mostrou.',
    'Não duplica: cada lançamento do extrato tem um código do banco, e o app guarda esse código. Importar o mesmo extrato de novo, ou um extrato que cobre parte do mesmo período, só traz o que falta. Dois gastos iguais no mesmo dia (dois cafés de R$ 6) continuam sendo dois.',
    'Parecidos ficam de fora: se um lançamento do extrato bate data e valor com algo que você já lançou (por exemplo, pela planilha), ele não entra — a não ser que você marque a caixa. Dá para ver a lista antes.',
    'Extrato de cartão: o pagamento da fatura e os estornos não entram. Senão o pagamento da fatura viraria "renda" e o app diria que você ganha mais do que ganha.',
    'Tudo que vem do extrato chega marcado "revisar", saídas em "Sem grupo" e créditos em "Renda". O filtro Revisar em Lançamentos junta todos para você dar o grupo certo.',
    'Acentos: extrato de banco brasileiro costuma vir em outra codificação, e "CRÉDITO" aparecia como "CR�DITO". Agora o app lê a codificação que o arquivo declara.',
    'Segurança: em extrato de cartão o banco manda o número do cartão no campo da conta. O app agora guarda e mostra só o final de 4 dígitos.',
    'Modo sem internet: ao atualizar, o MoneyTRIO apagava a cópia offline dos seus outros apps (todos moram no mesmo endereço). Agora só apaga as versões antigas dele mesmo.'
  ]},
  {v:'3.7', d:'2026-09-25', t:'Importar arquivo, não só planilha', itens:[
    '"Importar planilha" virou "Importar arquivo" e passou a aceitar CSV, TXT, TSV, XML, OFX, XLSX, DOCX e PDF — reconhecendo o formato pelo conteúdo, não pela extensão, que mente.',
    'Extrato OFX do banco: o app lê a conta, o período, o saldo e todos os lançamentos, e mostra quanto entrou e quanto saiu. Identifica o banco pelo código e põe o selo dele. Trazer os lançamentos para dentro ainda não está ligado — quero fazer com a mesma conferência de duplicados que a planilha já tem, senão é fácil lançar o mesmo gasto duas vezes.',
    'XLSX de verdade: o app abre o ZIP da planilha e lê o dicionário de textos e a primeira aba, com acento e tudo. Se for a sua planilha de gastos, segue o caminho de sempre; se não for, mostra as primeiras linhas para você conferir.',
    'DOCX: lê os parágrafos e as tabelas do documento.',
    'XLS e DOC antigos (o formato binário dos anos 90) continuam de fora, e agora o app diz isso com todas as letras em vez de falhar calado: abra e salve como .xlsx, .docx ou .csv.',
    'Tudo isso sem biblioteca de fora: o leitor de ZIP e de planilha foi escrito aqui, usando só o que o navegador já tem.'
  ]},
  {v:'3.6', d:'2026-09-25', t:'O menu voltou a funcionar', itens:[
    'Menus parados: o ☰, a barra de baixo e o menu da lateral não levavam a lugar nenhum. A causa era minha, da 3.5: para pintar cada app de uma cor eu marquei a página com data-app — e o app já usava data-app nos cartões do hub para TROCAR de aplicativo. Como a busca do clique sobe até achar o ancestral mais próximo com esse atributo, qualquer toque na tela achava a própria página e disparava "abrir app", que voltava para a primeira aba e fechava a gaveta. A marca da cor passou a se chamar outra coisa, e ficou um comentário no código explicando, para ninguém repetir.',
    'Os resultados da lupa não levavam a lugar nenhum: o painel de ajuda continuava aberto por cima. Agora o resultado do glossário fecha a ajuda e abre a explicação, e o do Coach fecha a ajuda e vai para a aula.',
    'A cor de cada app agora vale no nome inteiro, em todo lugar: o ONE do BudgetONE é azul, o do InvestifyONE é verde e o do TaxONE é laranja — no menu inicial do MoneyTRIO, dentro do próprio app e no menu de troca.',
    'O arranque ganhou uma marca de vida (window.__eventosLigados). Se a navegação morrer de novo, dá para saber em um segundo se foi antes ou depois de ligar os eventos.'
  ]},
  {v:'3.5', d:'2026-09-24', t:'Correções do dia e a cor de cada app', itens:[
    'Botão saindo para fora do cartão nas Configurações: era tabela sem invólucro de rolagem. Achei 12 no código e passei a envolver todas de uma vez, então a de hoje e a que aparecer amanhã ficam certas.',
    'A régua de valores virou uma linha só: os negativos à esquerda, o 0 em azul no meio e os positivos à direita — na mesma ordem em que os números andam na reta. Cabe em tela de 320 px.',
    'O microfone que não fazia nada: quando o navegador recusava, o erro era engolido em silêncio. Agora ele diz o que houve — sem permissão, sem entender, ou navegador que tem o botão mas não tem o serviço. E some sozinho depois de 12 segundos sem resposta, em vez de ficar aceso para sempre.',
    'O campo pisca em azul quando o valor chega pela voz, e a régua reaprende a escala do número novo.',
    'Lista de instituições do InvestifyONE: ganhou selo colorido, ordem alfabética, busca, favoritas com ★ no topo e um botão para cadastrar uma que não está na lista. O selo sai da cor oficial quando a instituição também é um banco conhecido, e do próprio nome quando não é.',
    'O BudgetONE ficou azul, o InvestifyONE continua verde e o TaxONE fica âmbar. Muda só o destaque: o que é positivo continua verde e o negativo vermelho, senão a cor deixaria de querer dizer alguma coisa.',
    'O nome do app lá em cima virou menu de troca, que abre com movimento e mostra os dois apps prontos mais o MoneyTRIO inteiro.',
    'O ☰ saiu do rodapé: ele já existia no topo, e dois menus iguais em cantos opostos só confundem. Com isso cabe um favorito a mais embaixo (agora são cinco).',
    'A lupa 🔎 apareceu no topo. A busca já existia, mas ficava escondida atrás do ?.',
    'Microfone também na IA: dá para falar a pergunta. Ele escreve na caixa e espera você conferir — não manda sozinho.'
  ]},
  {v:'3.4', d:'2026-09-24', t:'Banco, cartão, valor no dedo e voz', itens:[
    'Cadastro de bancos: escolha de uma lista pronta com 27 instituições, cada uma já com nome, código do banco e CNPJ. O selo colorido é desenhado pelo próprio app, com a cor da instituição — não uso a marca de ninguém.',
    'Cadastro de cartões: apelido, bandeira, últimos 4 dígitos, banco, dia em que a fatura fecha e dia do pagamento. O app passa a somar sozinho quanto está aberto em cada fatura. O número inteiro do cartão não entra aqui e nunca deve ser digitado em app nenhum.',
    '"Como pagou" deixou de ser texto solto: virou uma lista com Pix, crédito, débito, boleto, transferência, débito automático, espécie e vale. Escolheu Pix ou boleto, ele pergunta o banco; escolheu cartão, pergunta qual. O que já estava escrito foi convertido sozinho, sem perder nada.',
    'A foto do cupom agora também lê como foi pago: reconhece a forma, o banco, a bandeira e o final do cartão, e já deixa tudo escolhido no formulário. Se o cartão está cadastrado, ele mesmo diz se é crédito ou débito.',
    'Digitar valor no celular: embaixo de cada campo de dinheiro aparecem botões de somar e subtrair, de um centavo a cinquenta mil, escolhidos pelo tamanho do número que já está lá. Segurar repete.',
    'Ditado por voz: onde tem valor, tem microfone. Falar "mil e duzentos", "R$ 1.234,56" ou "doze reais e cinquenta" escreve o número certo. Funciona no Chrome e no Edge; o Safari do iPhone não tem reconhecimento de voz, e lá o microfone nem aparece.',
    'Leitura em voz alta: os cartões de explicação ganharam um botão 🔊 que lê o texto no idioma escolhido. Funciona em todo aparelho atual, inclusive iPhone.',
    'Salário bruto → líquido, com as tabelas de 2026: INSS por faixa e imposto de renda com a regra nova, que zera o imposto até R$ 5.000 e vai soltando aos poucos até R$ 7.350. Dá para fazer o caminho inverso também: sei o líquido, quanto é o bruto.',
    'Comparação PJ × CLT: põe os dois na mesma régua, contando 13º, férias com um terço e FGTS de um lado, e imposto, contador e o que o PJ precisa guardar sozinho do outro. Diz quanto uma proposta PJ precisa ser para empatar.',
    'No computador, quando as opções do menu da esquerda não cabem na altura, a lista passa a rolar com a barra à mostra — e o calendário do BudgetONE continua aparecendo inteiro embaixo.',
    'A frequência de cada compromisso agora está escrita por extenso no calendário e no passo a passo: "toda segunda-feira", "todo dia 10", "anual em janeiro". Antes só aparecia o número do dia.',
    'Sair do passo a passo com valores preenchidos passou a perguntar se você quer salvar, em vez de jogar o trabalho fora em silêncio.',
    'A IA não vê mais os nomes que você escreveu nos lançamentos, a não ser que você ligue a chavinha. Desligada, ela recebe a categoria no lugar — "Escola" em vez de "Escola da Ana". E a tela mostra, aberta, exatamente o que sai daqui junto com a pergunta.'
  ]},
  {v:'3.3', d:'2026-09-19', t:'Mais fácil de usar, e mais seguro', itens:[
    'A tela ficou mais calma: menos coisa aparecendo ao mesmo tempo, texto comprido dobrado com um "ler mais", e cada bloco das Configurações fechado até você tocar nele.',
    'Central de ajuda num botão só, o ? do topo: a ajuda desta tela, o tutorial de cinco passos, os atalhos para começar e uma busca que procura no glossário e nas aulas.',
    'Na primeira vez o tutorial abre sozinho. Depois disso, só quando você pedir.',
    'Os filtros de período viraram seis botões e um seletor de ano, em vez de uma parede de botões.',
    'Os avisos que aparecem no canto ficaram curtos: cabem em duas linhas no celular, nos dois idiomas.',
    'O nível das explicações só aparece onde muda alguma coisa — no Coach, no Glossário e nas telas que têm ⓘ. Onde não muda nada, some.',
    'Cada explicação tem texto próprio em iniciante, médio e expert, nos dois idiomas: 137 verbetes do glossário e 18 aulas do Coach, escritos um a um.',
    'O espelho da carteira em cookie vem desligado a partir desta versão. Um cookie sobe junto com todo pedido feito ao site, então a sua lista de ativos passaria pelo servidor a cada visita. Quem já tinha ligado foi desligado uma vez, com aviso na tela; nada foi perdido, e dá para religar em Configurações.',
    'Link que vem de fora — de uma notícia, de um anúncio, de um QR code — agora só é aceito se começar com http ou https. Antes, um endereço maldoso podia rodar código dentro do app.',
    'Pacote com página de teste: abre num servidor local e confere sozinho se os cinco arquivos do GitHub estão inteiros e se a carteira saiu cifrada.',
    'Um documento novo, ARQUITETURA.md, explica o que cada arquivo faz e o que nunca mexer — para quando você pedir uma mudança a mim ou a outra IA.'
  ]},
  {v:'3.2', d:'2026-09-18', t:'Inglês de verdade, e a diarista', itens:[
    'O inglês passou a valer na tela inteira: título, indicador, cabeçalho de tabela, filtro, legenda de gráfico e botão. Eram 431 textos ainda em português; sobrou zero.',
    'A tradução acontece no instante em que a tela é desenhada, sem ficar vigiando a página — em português a passagem não faz nada, e no celular não mudou nada de velocidade.',
    'O que você escreveu nunca é traduzido: nome de categoria, de fundo, de pessoa e descrição de lançamento aparecem como você digitou, nos dois idiomas.',
    'Serviço por visita: a pessoa vem em dias certos e o pagamento junta os dias trabalhados, na última segunda do mês ou no dia que você escolher.',
    'Feriado nacional já vem calculado, inclusive Carnaval, Sexta-feira Santa e Corpus Christi, que mudam de data todo ano. Em feriado ela não vem, e o dia não entra no pagamento.',
    'Trocou a segunda pela terça: o dia conta igual. Veio num domingo extra: vale mais, com valor sugerido, e pode substituir o dia seguinte.',
    'Reajuste com data: de R$ 250 para R$ 276 a partir de novembro. O passado continua com o valor antigo nos gráficos; o futuro, nas provisões, já usa o novo.',
    'O calendário agora leva a algum lugar: tocar num vencimento abre a tela dele, com o estado do pagamento, o valor só daquele mês e de onde o valor saiu.',
    'Feriado pintado no calendário, e o dia avisa quando é.',
    'O nível das explicações voltou para o pé do menu no InvestifyONE, com as palavras de antes. No BudgetONE só fica o calendário, e o PT/EN mora no topo, uma vez só.',
    'A fita do topo, o rodapé e a cláusula de uso também falam inglês — inclusive as frases que misturam texto e número.',
    'As notas de versão continuam em português de propósito: são um registro histórico, e a tela avisa isso em inglês.'
  ]},
  {v:'3.1', d:'2026-09-18', t:'As diretrizes gerais, do jeito do MoneyTRIO', itens:[
    'Instalar na tela de início: o MoneyTRIO vira ícone no celular e no computador, abre em tela cheia e funciona sem internet — só cotação e notícia precisam de rede.',
    'Conta com apelido, e-mail e senha, e um código de recuperação que aparece uma vez. Usar o código queima o código: sai um novo e o antigo deixa de valer.',
    'Três tipos de acesso na entrada: visitante (nada é salvo, vê anúncio), assinante e anunciante (dados salvos, sem anúncio). A senha da carteira continua sendo outra coisa, e continua igual.',
    'Painel do anunciante: exibições, cliques e a proporção entre os dois, com campanhas que trocam o texto e o link do banner.',
    'Avisos separados por tipo — conta a vencer, entrada de dinheiro, categoria acima do normal, variação da carteira e prazos do IR — com chavinha em cada um.',
    'Horário silencioso das 22:00 às 07:00: o aviso não some, fica guardado e sai quando o silêncio acaba.',
    'Os avisos saem do que o app já sabe: os vencimentos dos compromissos, as entradas do dia e a categoria que passou da média dos últimos seis meses.',
    'Tabela larga passou a rolar dentro do cartão no celular, em vez de esticar a página inteira e deixar tudo torto.',
    'Senha de conta nunca fica em texto puro: PBKDF2 com 150 mil voltas, e o código de recuperação também guardado só como resumo.'
  ]},
  {v:'3.0', d:'2026-09-18', t:'MoneyTRIO: idioma, calendário e contas a pagar', itens:[
    'Português e inglês, com o botão de troca rápida sempre visível no topo e no pé do menu.',
    'Datas no formato da região: 18/Set/2026 em português, Sep/18/2026 em inglês, com o mês em três letras traduzido.',
    'Varredura da tradução nas Configurações, que lista o que ainda falta a cada versão.',
    'Calendário de verdade no lugar do seletor de nível: mês pintado com o que cai em cada dia, e o mesmo calendário nos campos de data.',
    '"Custos fixos" virou "Custos", com quatro abas: Recorrentes, Pontuais, Calendário e Revisar.',
    'Regras de repetição de verdade: todo dia X, no 5º dia útil, na última segunda-feira, toda terça, ou uma vez por ano — e de quantos em quantos meses.',
    'Estado de cada vencimento: pendente, agendado, débito automático, pago, pagamento confirmado, cancelado. O que venceu sem marcação vira atrasado sozinho.',
    'Conciliação automática: o app procura, entre os lançamentos importados, qual corresponde a cada vencimento em aberto.',
    'Favoritos e bandeira de revisão em lançamentos e compromissos, com filtro próprio.',
    'Filtros de período prontos: mês atual, mês passado, ano atual, últimos 12 e 24 meses, e cada ano.',
    'Categorias criadas na hora, dentro do grupo escolhido, sem sair do formulário.',
    'O app avisa quando um gasto novo parece ser conta fixa que ainda não está cadastrada.',
    'OCR de cupom fiscal: lê o total, a data, o CNPJ e os itens da foto, mostra o quanto confia na leitura e deixa tudo editável.',
    'Passo a passo com oito etapas: renda, moradia, outros imóveis, veículos, seguros, filhos e assinaturas.',
    'Modo visitante sem salvar nada, banner ANUNCIE AQUI dispensável, biometria pelo WebAuthn e compartilhamento nativo.',
    'Painel fixo na barra de baixo, e o nome do conjunto passou a ser MoneyTRIO.',
    'Números no formato do idioma: R$ 1.234,56 em português, R$ 1,234.56 em inglês.',
    'Sem internet, o app dá um aviso só, em português, dizendo de quando são os preços na tela — antes cada fonte devolvia o seu próprio erro técnico.',
    'Os indicadores do topo ficam lado a lado no celular, em vez de empilhados ocupando meia tela.'
  ]},
  {v:'2.1', d:'2026-09-17', t:'Celular, filtros e o que se repete', itens:[
    'O menu voltou a funcionar: os cliques passaram a ser capturados no documento, então as abas continuam vivas depois que a navegação é remontada.',
    'A barra de baixo no celular parou de ocupar a tela inteira, e agora dá para escolher e arrastar quais botões ficam nela, em cada app.',
    'Carteira quatro vezes menor no armazenamento: os gastos passaram a ser guardados em formato compacto. No celular, abrir caiu de alguns segundos para cerca de um segundo e meio.',
    'Barra de filtros igual em todas as telas do BudgetONE: período pronto (12 meses, 24 meses, cada ano), grupo, categoria, quem pagou e como pagou.',
    'Tela de Fluxo nova: dois painéis alinhados no tempo — o acumulado em cima, o que entra e sai de cada mês embaixo — com o valor real do InvestifyONE ao lado do valor pela planilha.',
    'Compromissos que se repetem, com o dia do mês em que caem, inclusive "5º dia útil". Quem troca de emprego desliga o antigo em vez de apagar, e o histórico fica.',
    'Agenda dos próximos 45 dias, e o app sugere compromissos a partir do que já se repetiu no histórico.',
    'A fita do topo no BudgetONE mostra conta a vencer, salário a entrar, categoria que subiu, como vai o mês e o que costuma encarecer — cada aviso pode ser desligado.',
    'Passo a passo para cadastrar renda e custos fixos, com leitura do líquido do holerite em PDF.',
    'Escanear QR de nota fiscal e código de boleto pela câmera, sem biblioteca externa nem enviar imagem para servidor.',
    'Configurações separadas em Compartilhadas, InvestifyONE e BudgetONE — as chaves de API continuam sendo as mesmas para os dois apps.'
  ]},
  {v:'2.0', d:'2026-09-15', t:'MoneyTrio: três apps no mesmo lugar', itens:[
    'Tela de escolha na entrada, com BudgetONE, InvestifyONE e TaxONE. Trocar de app é clicar no nome lá em cima.',
    'BudgetONE novo: custos e renda categorizados em grupo e subcategoria, com periodicidade, forma de pagamento e marca de IRPF.',
    'Importação da planilha de controle de gastos em CSV, com 11 grupos e 157 subcategorias reconhecidos sozinho.',
    'Custo fixo mensal separado do gasto avulso, e aviso quando o período recente foi anotado de forma diferente do antigo.',
    'Projeção de orçamento pelo IPCA de cada grupo (séries 1635 a 1643 do Banco Central), em vez do IPCA cheio para tudo.',
    'Preços de referência: anote quanto custava cada coisa e veja quanto subiu por ano.',
    'Ações e ETFs dos EUA passaram a aparecer separados no gráfico de divisão da carteira.',
    '"Caixa" virou "Dinheiro em conta", e o (i) do gráfico agora explica cada faixa.',
    'Rodapé com versão e data, e este histórico de mudanças.'
  ]},
  {v:'1.9', d:'2026-09-15', t:'Histórico completo da Avenue e do Itaú', itens:[
    'Leitor de CSV da Avenue: compras, vendas, dividendos, cupons, impostos, taxas e remessas.',
    'Juros acumulados na compra de título entram no custo do papel, e estorno abate em vez de somar.',
    'Aviso de provável desdobramento quando o preço de compra é múltiplo redondo do preço médio.',
    'Extrato de fundos do Itaú passou a lançar cada aplicação e resgate com a data real, em vez de um saldo único.',
    'Acerto de histórico: o saldo inicial estimado sai do livro quando o extrato explica a posição inteira.',
    'Reimportar o mesmo extrato não duplica nada.'
  ]},
  {v:'1.8', d:'2026-09-14', t:'Rentabilidade de verdade', itens:[
    'XIRR (retorno do bolso) e TWR (retorno da estratégia), com comparação contra CDI, Ibovespa, S&P 500 e dólar.',
    'Livro de movimentações: aportes, compras, vendas, proventos, juros, taxas e impostos.',
    'Importação de extratos em PDF sem biblioteca externa, lendo o texto dentro do próprio navegador.',
    'Perfil de investidor com questionário de suitability e comparação com o risco real da carteira.',
    'Documentação da carteira: quais ativos ainda não têm extrato.'
  ]},
  {v:'1.5', d:'2026-09-14', t:'Gráficos, notícias e Coach', itens:[
    'Gráficos nativos em SVG para cada ativo, patrimônio, mercado e câmbio.',
    'Aba de Notícias com feed público e fita de cotações no topo.',
    'Coach em três níveis e glossário com mais de 130 termos.',
    'Prognóstico: juros compostos, metas e simulador de alocação.'
  ]},
  {v:'1.0', d:'2026-09-13', t:'Primeira versão', itens:[
    'Carteira com Brasil e exterior, cotações de fontes públicas gratuitas.',
    'Dados guardados no navegador, com backup em arquivo e no Google Drive.',
    'Versão publicada com a carteira criptografada por senha, e versão local de arquivo único.'
  ]}
];

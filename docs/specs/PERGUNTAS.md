# Perguntas para o dono (lacunas 🔴 das fichas)

Respondida → sai daqui e a regra vira 🟢 (ou 🟡, se a resposta vier com dúvida).

Abertas: nenhuma (29/Nov/2026).

Respondidas (28/Nov/2026):
- #1 → `fundo-animado.md` RN-15: só cada pessoa desliga o fundo ("Tema animado"); não vira interruptor do RootifyONE.
- #2 → `fundo-animado.md` RN-14: animado também nas telas de entrar, digital e PIN ("tinha que ser animado sim … principalmente na versão de desktop").
- #3 → `tema.md` RN-1: quem nunca escolheu segue o tema do aparelho; se o aparelho não informa, escuro; a escolha da pessoa vale acima.

Respondidas (29/Nov/2026):
- #4 → SIM (dono, 29/Nov/2026, pelo chat principal): vários anos; a declaração mais recente vale, as antigas ficam no histórico. (pergunta: (`declaracao.md` RN-13) Várias declarações: a mais recente vale para bens, carteira, rendas e contas fixas, e as antigas só entram no histórico. É isso?)
- #11 → SIM (dono, 29/Nov/2026, pelo chat principal), "e o app é que tem de fazer isso sozinho". Caso real: a fatura do cartão em débito agendado e o resgate agendado do fundo de liquidez imediata no MESMO dia e MESMO valor, os dois nos futuros do banco, se anulam (a linha não fica negativa); e a fatura ou conta fixa já representada pelo agendamento do banco não entra de novo como estimada. (pergunta: (`saldo-previsto.md` RN-13) O mesmo pagamento: valor em ±1% e data em ±3 dias. Pode ser essa folga?)
- #17 → SIM ao comportamento (dono, 29/Nov/2026, pelo chat principal): sem regra de porcentagem na tela; o app reconhece sozinho ("foi a conta de luz, paguei poucos dias depois"), com os parâmetros internos −30%/+60% e −10 a +20 dias, qualquer meio, e aprende quando a pessoa liga uma vez. (pergunta: (`custos-e-categorias.md` RN-17) Conta fixa que varia: faixa de −30% a +60% da média e janela de −10 a +15 dias do vencimento, com qualquer meio. Está bom?)
- #18 → SIM, com ajustes (dono, 29/Nov/2026, pelo chat principal): Carteira com Investimentos · Bens · Dívidas; patrimônio bruto com a dívida numa linha abaixo, sem desconto automático, e botão no gráfico (bruto × líquido); campo "seguro que quita no falecimento" em cada dívida (só informação); as parcelas das dívidas nas projeções do BudgetONE até o fim do prazo. (pergunta: (`custos-e-categorias.md` RN-11) No InvestifyONE, o cartão "Dívidas e consórcios" abrindo a lista de Consórcios basta, ou quer também uma aba lá?)
- #16 → SIM (dono, 29/Nov/2026, pelo chat principal): "o nome é consórcio imobiliário, aí tem que trocar tudo, inclusive recorrente". O robô recebe o pacote "categorias" e classifica as cartas de imóvel como Consórcio imobiliário (ficha própria no `financas-robo`, com o chat principal). (pergunta: (`custos-e-categorias.md` RN-14, RN-15) O robô passa a receber o pacote "categorias" e a classificar as cartas de imóvel como Consórcio imobiliário: mudança no robô, com ficha própria no `financas-robo`. Pode?)
- #13 → SIM à lista nova (dono, 29/Nov/2026, pelo chat principal): Cartão de crédito · Cartão de débito · Pix · Transferência · Boleto · Boleto agendado · Débito automático · Tarifa do banco · Resgate/aplicação · Dinheiro · Vale · Outro; o banco fica na coluna "Conta", à parte; os antigos migram pelo código. Vai na 3.151. (pergunta: (`lancamentos.md` RN-13) a lista de "Como pagou".)
- #12 → SIM, aviso mais brando (dono, 29/Nov/2026, pelo chat principal): "vamos ver como funciona na prática". (pergunta: (`saldo-previsto.md` RN-14) Se só com o que é estimado a conta fica negativa: aviso mais brando ("pode ficar negativa …") ou nenhum aviso?)
- #5 → SIM (dono, 29/Nov/2026): o robô e o app leem Dívidas e Ônus e o código do bem, e "tudo o que é relevante para Custos e Dívidas, porque é real". Tudo o que vem da declaração diz "posição em 31/12/AAAA". (pergunta: (`declaracao.md` RN-18, RN-23) Consórcio e financiamento como dívida pedem que o leitor do .DEC leia Dívidas e Ônus e o código de cada bem. Isso muda também o robô (`irpf.py`), com ficha própria no `financas-robo`. Pode mexer no robô junto?)
- #6 → SIM (dono, 29/Nov/2026): o veículo da declaração liga ao carro de "Quanto o carro custa", sem criar outro (carro novo entra por compra ou à mão). No patrimônio, o carro vale HOJE (FIPE atual, ou FIPE menos a depreciação); o valor da declaração fica como histórico. (pergunta: (`declaracao.md` RN-20) O veículo da declaração passa a ser um tipo "veículo" de verdade. Ele também deve virar o carro de "Carro e deslocamentos" (com FIPE), ou fica só em "Imóveis, carro e outros bens"?)
- #7 → SIM (dono, 29/Nov/2026): o valor mais recente sempre vale; o da declaração já é antigo. (pergunta: (`declaracao.md` RN-17) "Valor mais novo" = um valor com data depois de 31/12/AAAA (saldo do banco, extrato, FIPE). O item então vem "pula", desmarcado, e a pessoa pode marcar se quiser. É isso?)
- #8 → SIM (dono, 29/Nov/2026): os bens da declaração entram reservados. (pergunta: (`declaracao.md`, achado) Os bens sem liquidez que vêm da declaração (imóvel, carro, consórcio, previdência) entram hoje sem reserva (a família da casa pode ver). Devem entrar reservados, como a carteira?)
- #9 → SIM (dono, 29/Nov/2026): mais novos primeiro, com busca, opção de inverter, filtros e colunas que usem bem o espaço. (pergunta: (`inbox.md` RN-9) A ordem padrão do 📥 é "Mais novos primeiro"?)
- #10 → SIM (dono, 29/Nov/2026): "tem que ter uma forma de identificar coisas duplicadas" — o robô manda a impressão digital (md5) do arquivo. (pergunta: (`inbox.md` RN-11, RN-13) Para achar o mesmo comprovante, o robô passa a mandar a impressão digital do arquivo (mudança pequena no robô, com ficha própria). Pode?)
- #14 → SIM (dono, 29/Nov/2026): os períodos prontos ficam numa linha em cima da tabela; o resto dos filtros vai para o cabeçalho das colunas.
- #15 → SIM (dono, 29/Nov/2026): "Gastos do dia a dia"; cada gasto continua no seu grupo; projeção pela média com sazonalidade (RN-10b).

## Declaração (versão consolidada, ficha declaracao.md)
- P-D1 (RN-35a): um bem "de dependente" quando há mais de um dependente e a descrição não diz o nome: qual vem escolhido? Proposta: nenhum pré-escolhido; o seletor pede "escolha" só nesse caso. — **🟢 respondida (dono, 29/Nov/2026: "ok todas"): vale a proposta.**
- P-D2 (RN-38): "o app tem só uma parte do ano" = menos de 10 dos 12 meses com algum lançamento. Serve? — **🟢 respondida (dono, 29/Nov/2026: "ok todas"): vale a proposta.**

## Saldo previsto e contas fixas (versão consolidada)
- P-S1 (RN-19): "a mesma conta fixa" = nome parecido (uma palavra forte em comum ou a mesma categoria), valor a ±5% e dia a ±3. Serve? Em Contas fixas, juntar as duas sozinho ou perguntar "parece repetida: juntar?" (proposta: perguntar; no saldo previsto já conta uma vez só). — **🟢 respondida (dono, 29/Nov/2026: "ok todas"): vale a proposta.**
- P-S3 (RN-19a, RN-20a, aberta): (a) duas contas fixas da MESMA origem (ex.: duas escolas da declaração) nunca se juntam; (b) conta corrente só uma, ou o banco escrito no cadastro que bate com uma conta só, conta como "conta certa". Serve?
- P-S2 (RN-22): a conta fixa "a confirmar" (sem histórico): onde a pessoa diz de que conta sai? Proposta: no próprio aviso do 📥, um seletor de conta em cada uma, e também no cadastro da conta fixa. — **🟢 respondida (dono, 29/Nov/2026: "ok todas"): vale a proposta.**

## 📥 (versão consolidada)
- P-I1 (RN-23): no "Escolher o lançamento" do recibo que não casou, a lista mostra as saídas de qualquer conta ou cartão com o mesmo valor (±1%) em ±15 dias. Serve? — **🟢 respondida (dono, 29/Nov/2026: "ok todas"): vale a proposta.**

## Carteira (3.152, ficha carteira.md)
- P-1: a parcela de cada dívida entra como conta certa no Painel do BudgetONE (Projeção do mês, Próximos meses) até acabar, a não ser que já exista conta fixa ligada? (proposta: sim) — **🟢 respondida (dono, 29/Nov/2026): sim, com a parcela "quase fixa" (RN-7c/7d).**
- P-2: o botão Bruto · Líquido também no gráfico "Evolução do patrimônio" do Painel do InvestifyONE? (proposta: sim) — **🟢 respondida (dono, 29/Nov/2026): sim.**
- P-3: na Projeção, a parcela sem IPCA, com o aviso "valor de hoje, sem a correção anual do consórcio"? (proposta: sim) — **🟢 respondida (dono, 29/Nov/2026): COM correção anual (RN-7e).**

## Salário com histórico (ficha salario.md, proposta)
- Regra da PJ 🟢 (dono, 30/Nov/2026; RN-11 a RN-16): no vínculo PJ, só o pró-labore é salário; o resto das transferências da PJ é distribuição de lucros (isenta); o faturamento em US$ é da PJ, e a renda da PF é só o que chega a ela.
- P-1 🟢 (dono, 30/Nov/2026: sim, só meses passados e só CLT; outra fonte do mês substitui) (RN-4): o bruto estimado pelo FGTS (depósito ÷ 8%) aparece na linha do tempo, marcado "estimado pelo FGTS", quando não há holerite nem banco daquele mês? Proposta: sim, só meses passados e só CLT.
- P-2 🟢 (dono, 30/Nov/2026: o 📥 pergunta; 13º/férias/PLR/adiantamento nunca mudam o salário) (RN-6): crédito no banco que muda 2 meses seguidos → o 📥 pergunta "novo valor a partir de…?" (proposta) ou muda sozinho? 13º, férias, PLR e adiantamento nunca mudam o salário (pela descrição e pelo mês)?
- P-3 🟢 (dono, 30/Nov/2026: todas as pessoas da casa) (RN-1): o histórico vale para todas as pessoas da casa (proposta: sim, cada uma no cofre reservado) ou só para os responsáveis?
- P-4 🟢 (dono, 30/Nov/2026: só confirma) (RN-7): a declaração só confirma vínculos (proposta) ou também cria o salário mensal quando não há nenhum?
- P-5 🟢 (dono, 30/Nov/2026: CLT e pró-labore agora; servidor depois) (RN-5): holerite de pró-labore e de servidor público já nesta versão? Proposta: CLT e pró-labore agora; servidor depois, com amostra.
- **salario P-S1 🟢** (chat principal, 30/Nov/2026): o leiaute do PDF da Carteira de Trabalho Digital, conferido no PDF real (exemplo inventado na ficha, histórico 3.153).
- **salario P-S2 🟢** (chat principal, 30/Nov/2026): RN-13 nesta versão só na tela Renda; Fluxo e Painel na próxima.
- **salario P-R1 a P-R4** (proposta 3.156, filtros da Renda): Benefícios como origem; Empresa = empresas do Cofre e empregadores; o 3º cartão com origem marcada ("Peso desta renda"); filtro da Renda separado de Lançamentos, período dividido. Detalhe em salario.md, seção 8.3.
- **limpar-e-recarregar P-R1 a P-R4** 🟢 (aplicação da R-1 do dono, 30/Nov/2026: o que veio do robô sai, o feito à mão fica; na dúvida, fica): backup com "Baixei"; `boletos` sai; investimentos e contas fixas saem pela origem (`doBanco`/`doExtrato`, `auto`, `dirpf`).
- **limpar-e-recarregar P-R5** 🟢 (dono, 30/Nov/2026): lançamentos sem marca de origem: o dono decide na hora (grupo próprio com 5+5 exemplos e a caixa "Apagar também" desmarcada).
- **custos P-C4 🟢** (dono, 30/Nov/2026: ok na proposta) (RN-41): na viagem, as contas fixas do período, as transferências entre contas, os aportes e o pagamento da fatura também entram? Proposta: não; entra o resto.
- **custos P-C5 🟢** (dono, 30/Nov/2026: ok na proposta) (RN-41): os sinais (cidade do destino) e a margem antes/depois saem do cálculo da viagem (o período com hora manda)? Proposta: saem; viram só dica.
- **custos P-C6 🟢** (dono, 30/Nov/2026: ok na proposta) (RN-36): IPTU por imóvel: pela categoria IPTU ligada ao bem (nome/endereço) ou pergunta no 📥 na primeira vez; repasse da inquilina pelo demonstrativo do aluguel.
- **custos P-C7 🟢** (dono, 30/Nov/2026: ok na proposta) (RN-38): condomínio aberto só quando o boleto lido traz os itens; senão, o total.
- **custos P-C8 🟢** (dono, 30/Nov/2026: ok na proposta) (RN-28): "Acontece todo mês" e "Varia um pouco" por categoria e, na conta fixa, no campo que já existe.
- **custos P-C9 🟢** (dono, 30/Nov/2026: ok na proposta) (RN-37): acompanhamento da viagem por dia e total × orçamento; do material, por filha.
- **custos P-C10 🟢** (dono, 30/Nov/2026: ok na proposta) (RN-29): atalho fixado de Viagens/Carro/Material passa a abrir Custos no lugar certo.


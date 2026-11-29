# Ficha: Saldo previsto da conta ("Conta vai ficar negativa")

App: MoneyTRIO · Unidade: `saldo-previsto` · Versão base da extração: 3.148 (29/Nov/2026) · Estado: **extraída** (as regras "proposta 3.149" esperam o "pode" do dono)
Arquivos: `modulos/saldo-previsto.js` (1.3.2: `contas()`, `contaPara()`, `eventos()`, `linha()`, `substituido()`, `resgate()`, `deOnde()`, `alerta()`, `porque()`, `frase()`, `dados()`), `modulos/saldo-banco.js` (`receber()`, `hist()`, `faturaAPagar()`), `index.html` (`Recorrente.ocorrencias`, `Recorrente.ocorrencia`, `ESTADOS_PG`, `INBOX_GRUPOS`), `modulos/previsto.js`, `modulos/transf-agendada.js`, `modulos/print-colar.js`, `modulos/parcelados.js`, `modulos/pre-autorizacao.js`, `modulos/nuvem.js` (entrega o item "saldo" do robô); no robô: `financas-robo/docs/specs/lancamentos-futuros.md` (aprovada pelo dono, 29/Nov/2026; a RN-8 dela aponta para esta ficha)
Testes: `teste/teste-personas.js` (Família Exemplo e Família Smith), `teste/teste-saldo-previsto.js`, `teste/teste-saldo-dono.js`, `teste/teste-3131.js`, `teste/teste-pre-autorizacao.js`, `teste/teste-pedidos-1811.js`, `teste/teste-pj.js`, `teste/teste-3144-pessoas.js`

## 1. Para que serve
Mostrar, conta por conta, como o saldo vai andar nos próximos dias com o que já se sabe que vai sair e entrar, e avisar antes de a conta ficar negativa, dizendo quanto resgatar, de onde e até quando.

## 2. Regras de negócio

### 2.1 Como é hoje (3.148)
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Uma linha por conta corrente com saldo vindo do robô (sem poupança, cartão nem conta PJ; nada na visão da casa). Não há total. | 🟢 | `contas()` |
| RN-2 | Parte do saldo mais recente do robô; o dia de hoje não muda; soma dia a dia de amanhã até hoje + 45 (46 pontos). | 🟢 | `linha()`, `DIAS = 45` |
| RN-3 | Entram: contas fixas e rendas ainda não pagas (pendente, agendado, automático), menos as pagas no cartão; a fatura a pagar de cada cartão, no vencimento; pré-autorizações, no vencimento da fatura em que caem; transferências agendadas; prints ainda não entregues pelo robô (amanhã); parcelas do cartão só depois de hoje + 31; os "já resgatei / já agendei" da pessoa até 2 dias depois da data, a não ser que uma entrada real parecida (±5%) já tenha caído. A receber, gastos planejados e lançamentos com data futura não entram. | 🟢 | `eventos()`, `substituido()`; `Recorrente.ocorrencias`, `ESTADOS_PG[..].conta` |
| RN-4 | O valor de cada conta fixa: o valor do mês; ou o boleto que chegou, ou a estimativa sazonal (`previsto.js`); o pagamento informado à mão vale acima de todos. | 🟢 | `Recorrente.ocorrencia()` |
| RN-5 | De que conta sai: com uma conta só, dela; com mais, da primeira cujo banco aparece no texto (conta, forma, quem paga, nome); **senão, da de maior saldo**. Só a transferência agendada e o print sabem a conta exata. | 🟢 | `contaPara()`; PENDENCIAS N65 |
| RN-6 | Primeiro dia com saldo abaixo de zero → aviso em "Precisa da sua atenção", no 📥 (grupo "Conta vai ficar negativa") e no card "📉 Saldo previsto da conta" do Painel e de Contas fixas, com o gráfico. | 🟢 | `alerta()`, `frase()`, pontos `budget.painel`, `custos.contas`, `budget.atencao`, `inbox.grupos` |
| RN-7 | O aviso diz: "Sua conta <banco de quem ···final> fica negativa em DD/MM (−R$ X) e chega a −R$ Y em DD/MM. Resgate R$ Z até DD/MM (cobre o pior dia + 5% de folga)". Z = pior dia + 5%, arredondado para cima em R$ 100. Diz também de onde tirar (o investimento mais líquido) e até quando pedir. | 🟢 | `resgate()`, `deOnde()`, `frase()` |
| RN-8 | "ver por quê" lista as 5 maiores saídas até o pior dia (nome · data · valor). Não mostra as entradas, nem o saldo de partida, nem de onde veio cada número. | 🟢 | `porque()` |
| RN-9 | Não separa o que é certo do que é estimado: um boleto que chegou e uma conta fixa sem conta conhecida pesam igual no primeiro dia negativo. | 🟢 | `eventos()` (o `estado` e o `previstoFonte` da ocorrência não são usados) |
| RN-10 | Dados com mais de 24 h → "pode estar desatualizado". | 🟢 | `dados()` |
| RN-11 | O robô ainda não manda os lançamentos futuros para o app: `SaldoBanco.receber` não guarda o campo `futuros`. | 🟢 | `saldo-banco.js` → `receber()` |

### 2.2 Proposta 3.149 (N137: pedido do dono, pelo chat principal, 28/Nov/2026; formato do robô aprovado em `lancamentos-futuros.md`)
| # | Regra proposta | Confiança | Muda o quê |
|---|---|---|---|
| RN-12 | **Lançamentos futuros do banco**: o app guarda os `futuros` que chegam no item "saldo" da conta (`[{data, valor (negativo = sai), descricao}]`; do dia seguinte até hoje + 90; até 200). Vale sempre a lista do saldo mais recente da conta, que substitui a anterior; sem o campo, nada muda (comportamento de hoje). Os futuros nunca viram lançamento. | 🟢 formato aprovado no robô | `saldo-banco.js` → `receber()`; `eventos()` |
| RN-13 | **Sem contar duas vezes**: um futuro do banco e uma conta fixa, fatura, transferência agendada ou "já agendei" da mesma conta são o mesmo pagamento quando o valor bate em ±1% e a data em ±3 dias. Fica o do banco (ele é a conta e a data certas), com o nome do app ("Escola · agendado no banco"). O app faz isso sozinho, sem perguntar. A fatura do cartão (ou a conta fixa) que já está no agendamento do banco não entra de novo como valor estimado. | 🟢 (dono, #11, 29/Nov/2026) | `eventos()` |
| RN-13a | **Saída e entrada agendadas que se anulam**: nos futuros do banco, uma saída (ex.: a fatura do cartão em débito agendado) e uma entrada (ex.: o resgate agendado do fundo de liquidez imediata) da mesma conta, no MESMO dia e com o MESMO valor, entram as duas e se anulam no dia: a linha não fica negativa por causa delas (nenhum evento de saída é contado antes da entrada do mesmo dia). | 🟢 (dono, #11, 29/Nov/2026) | `eventos()`, `linha()` |
| RN-14 | **Certo × estimado**: certo = futuro do banco, boleto que chegou, fatura que o robô mandou, transferência agendada, "já agendei", débito automático da conta; estimado = conta fixa sem boleto, estimativa sazonal, parcela futura, renda que ainda não caiu. O primeiro dia negativo do aviso usa só os certos. Se só com os estimados a conta fica negativa, o aviso é mais brando: "pode ficar negativa em DD/MM, se …". | 🟢 (dono, #12, 29/Nov/2026: "vamos ver como funciona na prática") | `eventos()` (cada evento leva `certo`), `alerta()`, `frase()` |
| RN-15 | **Conta fixa sem banco conhecido não entra**: em vez de cair na conta de maior saldo, fica de fora da linha, e o app pergunta uma vez, no 📥: "De que conta sai <conta fixa>?" com as contas da pessoa como botões. A resposta fica no cadastro da conta fixa (`r.conta`). Com uma conta só, continua sendo ela. | 🟢 pedido direto | `contaPara()` (sem o "maior saldo"), ponto `inbox.grupos` novo |
| RN-16 | **"Ver por quê" completo**: lista todos os eventos até o pior dia, entradas e saídas, em ordem de data, a partir do saldo de partida (com a data dele): data · nome · valor · de onde veio (banco agendado, boleto, fatura, conta fixa, renda, parcela, transferência, "você informou") · certo/estimado · saldo do dia. Cada linha tem a ação dela: [Abrir] a conta fixa ou o comprovante, [Já paguei], [Não sai desta conta], [Já agendei]. | 🟢 pedido direto | `porque()` |
| RN-17 | Os testes usam só valores e nomes inventados; o cabeçalho do módulo perde os números e o nome reais que estão no comentário de hoje. | 🟢 regra permanente | `saldo-previsto.js` (comentário do cabeçalho), testes |
| RN-18 | **O texto do aviso** (dono): título curto "Conta Itaú da Ana ···1111" (sem "Sua"); embaixo, uma linha cada: "Fica negativa em DD/Mmm: −R$ X", "Pior dia: DD/Mmm/AAAA: −R$ Y", "Resgatar R$ Z até DD/Mmm, da <investimento> (cai no dia seguinte: peça até DD/Mmm)". "ver por quê" continua abrindo e fechando. | 🟢 pedido direto | `saldo-previsto.js` (`frase`) |
| RN-19 | **A mesma conta fixa uma vez só** (causa achada): o robô cria a conta fixa pelos pagamentos (contas-auto, `auto`) e a declaração cria outra (escola, plano, `irpf`) começando em janeiro do ano seguinte; o "já tem parecida?" exige que a existente cubra o mês do último pagamento, e a da declaração não cobre; a declaração também não confere se já existe. Na linha do saldo, duas saídas com o mesmo nome (uma palavra forte em comum ou a mesma categoria), valor a ±5% e dia a ±3 viram uma só (vale a de quem tem histórico de pagamento; senão a cadastrada à mão; senão a mais antiga). A declaração passa a não criar conta fixa quando já existe uma parecida. | 🟢 (dono, 29/Nov/2026, P-S1) | `saldo-previsto.js` (`eventos`), `declaracao-escolhas.js` (`aplicar`) |
| RN-20 | **A conta de cada conta fixa vem do histórico** (causa achada: sem conta guardada, o app pegava a PRIMEIRA conta cujo banco aparecia no texto — com dois Itaú, sempre o mesmo): a conta de onde os últimos pagamentos dela saíram (a mais frequente entre os últimos 6). Sem histórico: "a confirmar" (não chuta). Uma migração, uma vez só, grava essa conta em cada conta fixa e guarda a anterior para desfazer. | 🟢 pedido direto | `saldo-previsto.js` (`contaDaFixa`, `migrarContas`, `desfazerMigracao`), `Recorrente` (`contaId`, `contaIdAntes31511`), `config.contaFixa31511` |
| RN-20a | **O que também conta como conta certa** (proposta, sem palpite): uma conta corrente só; ou o banco escrito pela pessoa no cadastro (forma de pagamento / conta) que bate com UMA conta só. Faturas, pré-autorizações e parcelados do cartão: certos quando há uma conta só daquele banco; com dois do mesmo banco, "a confirmar". | 🟢 (P-S1/P-S3 do dono, 29/Nov/2026; as faturas: RN-24) | `saldo-previsto.js` (`contaPorBanco`) |
| RN-24 | **A conta da fatura do cartão, deduzida sem perguntar** (dono, 29/Nov/2026): 0) a que a pessoa escolheu ("Sai de:"); a) a conta que pagou a fatura desse cartão nas últimas vezes — o débito "pagamento de fatura" dos últimos 6 meses, do mesmo banco, a até 5 dias do dia do vencimento; b) a conta corrente do mesmo titular naquele banco (a mesma conexão da Pluggy: `conexao_id` do robô — 12 caracteres do sha256 do item, sem expor o id, financas-robo #45 —, ou o `item_id` do robô antigo; senão o mesmo dono); c) só sem nada disso, "a confirmar" com o "Sai de:" no aviso. | 🟢 (dono, 29/Nov/2026) | `saldo-previsto.js` (`contaDaFatura`), `saldo-banco.js` (`itemId`) |
| RN-19c | **Revisão independente (29/Nov/2026)**: só a categoria em comum NÃO junta (sumia conta de verdade: "Colégio Beta" da Clara, feita à mão, quase o mesmo valor e um dia depois). Junta quando: origens diferentes, o mesmo grupo, uma palavra forte do nome em comum (escola, colégio, plano, saúde, condomínio… não contam), ±5%, ±3 dias, e não de pessoas diferentes (quem ou pagador). Um para um: cada saída junta com no máximo uma outra. Os casos só de categoria aparecem em Contas fixas como "Parece repetida: juntar?" (RN-19b). | 🟢 (P-S1 do dono, apertada pela revisão; a confirmar com o dono) | `saldo-previsto.js` (`mesmaFixa`, `semRepetidas`) |
| RN-20b | **A ordem da conta** (revisão): a conta escolhida pela PESSOA (seletor) manda; depois, o histórico vivo (os últimos 6 pagamentos); depois, a gravada pela migração (`contaIdFonte: 'historico'`), que não congela. Desfazer a migração volta a conta de antes e deixa a marca "desfeita" (não migra de novo sozinho). Renda sem conta certa não entra no palpite (poderia esconder o negativo). | 🟢 (RN-20) | `saldo-previsto.js` (`contaDaFixa`, `migrarContas`, `desfazerMigracao`, `eventos`) |
| RN-19a | **Quando NÃO junta** (para não sumir conta de verdade): as duas da mesma origem (duas do robô, duas da declaração ou duas feitas à mão) ou de pessoas diferentes ("para quem é") ficam separadas. | 🟡 proposta | `saldo-previsto.js` (`mesmaFixa`) |
| RN-21 | **Resgate só com base** (feito na 3.151.1; o nome de cada pagamento a conferir abre a conta fixa): só sugere resgate quando todas as saídas que levam a conta abaixo de zero têm a conta CONFIRMADA (pelo histórico ou pela pessoa). Se alguma está "a confirmar", o aviso diz "Pode ficar negativa se estes pagamentos saírem desta conta: confira" e não sugere valor. | 🟢 pedido direto | `saldo-previsto.js` (`alerta`, `frase`) |
| RN-22 | **Onde a pessoa diz a conta**: no próprio aviso do 📥 (e no Painel), um seletor "Sai de: …" em cada pagamento "a confirmar"; e no cadastro da conta fixa, o campo "Sai da conta". A escolha grava `contaId` (conta certa). | 🟢 (dono, 29/Nov/2026, P-S2) | `saldo-previsto.js` (`sp-conta`), `index.html` `abrirRecorrente()` (`rcContaId`) |
| RN-19b | **Em Contas fixas**, as duas que parecem a mesma (a regra da RN-19) não se juntam sozinhas: a lista pergunta "Parece repetida: juntar?" [Juntar] [Não é a mesma]. | 🟢 (dono, 29/Nov/2026, P-S1) | `index.html` (Contas fixas), `Recorrente.sobreposicoes` |

## 3. Critérios de aceite (proposta 3.149; teste a escrever, valores inventados)
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | Saldo R$ 1.000 com `futuros` [−R$ 300 em D+3, +R$ 50 em D+10] | o app recebe | a linha desce R$ 300 em D+3 e sobe R$ 50 em D+10; nenhum lançamento novo | `teste/teste-3149-saldo-previsto.js` (a escrever) |
| CA-2 | O saldo seguinte chega sem o −R$ 300 (o banco cancelou) | o app recebe | o −R$ 300 some da linha | idem |
| CA-3 | Conta fixa de R$ 200 dia D+5 na conta e futuro do banco −R$ 201 em D+6 | calculo | um evento só (o do banco, com o nome da conta fixa) | idem |
| CA-4 | Saldo R$ 100; boleto que chegou de R$ 150 em D+4; conta fixa estimada de R$ 80 em D+2 | abro o aviso | o primeiro dia negativo é D+4 (o certo), não D+2 | idem |
| CA-5 | Só os estimados levam a conta abaixo de zero | abro o aviso | "pode ficar negativa em …", mais brando | idem |
| CA-6 | Duas contas e uma conta fixa sem banco | calculo | ela fica fora das duas linhas e o 📥 pergunta "De que conta sai …?"; respondo; ela entra na conta escolhida | idem |
| CA-7 | Aviso de conta negativa | toco "ver por quê" | todos os eventos até o pior dia, com o saldo de partida, a origem, certo/estimado, o saldo do dia e a ação de cada um; PT/EN/ES | idem, com fotos 390/1366 |
| CA-9 | Saldo R$ 100; futuros do banco: fatura do cartão em débito agendado −R$ 2.345,67 em D+4 e resgate agendado do fundo +R$ 2.345,67 em D+4; a fatura desse cartão também existe como conta fixa estimada (R$ 2.300) com vencimento em D+4 | calculo e abro o 📥 | a linha não fica negativa, nenhum aviso; a fatura aparece uma vez só (a do banco), sem o valor estimado de R$ 2.300 | `teste-saldo-previsto.js` |
| CA-8 | Item "saldo" sem `futuros` | o app recebe | tudo como na 3.148 (os testes de hoje continuam passando) | `teste-saldo-previsto.js`, `teste-saldo-dono.js` |

| CA-12 | Escola 10/Jan vinda do robô (auto) e da declaração (irpf), mesmo valor | abro o saldo previsto | aparece uma vez | `teste/teste-personas.js` |
| CA-13 | Dois Itaú (Ana ···1111, Carlos ···2222); a escola sempre paga da ···2222 | migração e saldo | a escola sai da ···2222; a conta antiga fica guardada | `teste/teste-personas.js` |
| CA-14 | Conta fixa sem histórico que leva a conta a negativo | abro o 📥 | "Pode ficar negativa se estes pagamentos saírem desta conta: confira", sem valor de resgate | `teste/teste-personas.js` |
| CA-15 | Os dados das personas equivalentes ao caso do dono | abro o 📥 | a conta da esposa não fica negativa (o aviso some) | `teste/teste-personas.js` |

## 4. Telas e fluxo
Painel e Contas fixas → card "📉 Saldo previsto da conta" (gráfico) → "ver por quê". "Precisa da sua atenção" e 📥 → "Conta vai ficar negativa" (falta o título em ES no `INBOX_GRUPOS`: entra junto). EN/ES: os mesmos textos; ES é rascunho, revisar.

## 5. Dados
`ST.saldos_banco` (na proposta, `futuros` em cada conta: a última lista do robô), `ST.saldo_ajustes`, `ST.recorrentes` (`conta` preenchida pela pergunta da RN-15). Nenhuma tabela nova; o robô continua → Supabase → app.

## 6. Segurança e LGPD
Os futuros são dados do banco da pessoa, com a mesma guarda dos lançamentos (reservado, só o chefe vê; nada na visão da casa). Descrição cortada em 80 caracteres pelo robô.

## 7. Diretrizes da plataforma que valem aqui
(3) Novidades; (9) retrocompatibilidade: sem `futuros`, igual à 3.148; quem já tem conta fixa sem banco recebe a pergunta uma vez; (10) LGPD; (11) teste por critério; (12) registro; ArchONE: nenhum recurso novo (o campo novo viaja no item que já existe).

## 8. Lacunas e perguntas
Ver `PERGUNTAS.md` #11 e #12.

## 9. Histórico
| Data | Versão | O que mudou na regra | Quem pediu |
|---|---|---|---|
| 29/Nov/2026 | 3.151.2 | RN-24 (b): a mesma conexão vem do `conexao_id` do robô (financas-robo #45); `item_id` continua valendo. Caso na persona Família Smith (cartão Alfa sem titular e sem histórico; duas contas no Banco Alfa) — `teste/teste-personas.js` | chat principal (robô pronto) |
| 29/Nov/2026 | 3.151.1 (consolidada) | RN-24: a conta da fatura deduzida pelos pagamentos de fatura e pelo titular; caso na Família Exemplo (`teste/teste-personas.js`) | dono, pelo chat principal |
| 29/Nov/2026 | 3.151.1 (consolidada) | Código: RN-18 a RN-21 feitos; RN-19a e RN-20a (propostas, 🟡) escritas; a declaração não cria conta fixa parecida; CA-12 a CA-15 nas duas personas (`teste/teste-personas.js`), que falham na 3.151 e passam na 3.151.1 | dono, pelo chat principal |
| 29/Nov/2026 | 3.151.1 (consolidada) | RN-18 a RN-22 e CA-12 a CA-15 (texto do aviso; duplicados; conta pelo histórico com migração; resgate só com base); P-S1 e P-S2 abertas | dono, pelo chat principal |
| 29/Nov/2026 | 3.150 | Resposta do dono à #12: RN-14 vira 🟢 (aviso mais brando quando só os estimados deixam a conta negativa; a conferir no uso) | dono, pelo chat principal |
| 29/Nov/2026 | 3.150 | Resposta do dono à #11: RN-13 vira 🟢 (o app junta sozinho); RN-13a nova (saída e entrada agendadas do mesmo dia e valor se anulam) e CA-9 (caso real, com valores inventados) | dono, pelo chat principal |
| 29/Nov/2026 | 3.148 | Ficha nasce: extração das regras de hoje (RN-1 a RN-11) e proposta da 3.149 (RN-12 a RN-17) | dono, pelo chat principal (N137) |

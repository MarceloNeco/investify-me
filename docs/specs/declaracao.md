# Ficha: Conferir a declaração do IR lida

App: MoneyTRIO · Unidade: `declaracao` · Versão base da extração: 3.148 (29/Nov/2026) · Estado: **implementada na 3.150** (RN-13 a RN-26, com o "pode" do dono pelo chat principal, 29/Nov/2026)
Arquivos: `modulos/declaracao-escolhas.js` (1.2.x: o card "O que fazer com esta declaração" e o `aplicar`), `modulos/irpf-dec.js` (1.0.1: leitor do .DEC no aparelho e o item do 📥), `index.html` (`abrirDeclaracao()`, `salvarDeclaracaoTela()`, `importarDeclaracao()`, `Tax.lerDeclaracao`, `Tax.juntarDeclaracoes`, `Tax.salvarDeclaracao`, `Tax.patrimonio`), `estilo.css` (`.dec-bens`, `.dec-sub`); no robô: `financas-robo/leitores/irpf.py`, `evidencias.py` → `declaracao_ir()`
Testes: `teste/teste-3146-irpf.js`, `teste/teste-3148-irpf-antigo.js`, `teste/teste-declaracao-apps.js`, `teste/teste-3147-importacoes.js`, `teste/teste-bens-carregar.js`, `teste/teste-fiscalone.js`

## 1. Para que serve
A declaração do IR já entregue (o .DEC que chega pelo e-mail do robô, ou o .DEC/PDF que a pessoa escolhe no FiscalONE) vira o ponto de partida do app: bens, carteira, dependentes, rendas, contas fixas e a restituição ou o imposto a pagar. Antes de gravar, a pessoa confere numa tela só o que entra, o que atualiza e o que fica de fora.

## 2. Regras de negócio

### 2.1 Como é hoje (3.148)
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | O .DEC que chega no e-mail vira um comprovante com a ficha da declaração (`id evid-irpf-<exercício>`). Ele aparece no 📥, no grupo de comprovantes, com o texto "📄 Chegou a sua declaração do IR <exercício>: N bens, R$ total" e o botão [Ver e confirmar]. Fica lá, em qualquer estado, até uma declaração desse pacote (ou do mesmo exercício, lida do .DEC) ser salva. | 🟢 | `irpf-dec.js` → `doRobo()`, `jaGuardada()`, `abertosDoRobo()`, ponto `inbox.grupos`; `comprovantes.js` (tira a declaração da lista dele) |
| RN-2 | No FiscalONE, "Importar declaração" aceita .DEC (lido no aparelho), PDF ou foto (texto e OCR). Vários arquivos de uma vez viram uma declaração só. Tudo roda no `Fundo`. | 🟢 | `index.html` → `importarDeclaracao()`, `Tax.lerDeclaracao`, `Tax.juntarDeclaracoes` |
| RN-3 | A tela "Conferir a declaração lida" mostra, nesta ordem: o aviso do que foi lido; o card "O que fazer com esta declaração" (bens sem liquidez, carteira, "para conferir à mão", dependentes, fontes → Rendas, contas fixas → Custos, restituição/imposto, conferência); os números da declaração; as tabelas de leitura (fontes, pagamentos, bens por grupo com 31/12 do ano anterior × 31/12 do ano, dívidas, isentos); as propostas para o BudgetONE; e os botões [Cancelar] [Salvar]. | 🟢 | `index.html` → `abrirDeclaracao()`; `declaracao-escolhas.js` → `html()` |
| RN-4 | **O que vem marcado e por quê** (pergunta do dono): um item que já tem decisão guardada segue a decisão. Sem decisão, o item novo vem marcado, menos a conta pequena (grupo 06 com até R$ 1.000), que vem desmarcada. Na carteira, a posição que já existe vem desmarcada ("já existe: atualizar?" = não mexe), e a que tem problema (ex.: falta o dólar) vem travada. Fontes vêm marcadas, menos as que já existem. Contas fixas, restituição e imposto vêm desmarcados. A conferência vem marcada. | 🟢 | `declaracao-escolhas.js` → `marcaInicial()`, `pequena()`, `bens()`, bloco da carteira, `html()` |
| RN-5 | A decisão de cada bem fica guardada para os anos seguintes: marcado → "entra"; desmarcado quando vinha marcado, ou já tinha decisão → "não". Os recusados aparecem juntos e fechados em "Você não quis no patrimônio (N)". A chave é o ticker, ou o grupo + a descrição. | 🟢 | `declaracao-escolhas.js` → `chaveDec()`, `guardar()`, `separar()` |
| RN-6 | **O que o Salvar cria** (pergunta do dono): (a) a declaração inteira em FiscalONE → Declarações, com CPF mascarado, e o processo de restituição ou de imposto a pagar; (b) imóveis, veículos, consórcio, previdência e participação em "Imóveis, carro e outros bens", com valor e data de 31/12 (o que já existe tem o valor e a data trocados); (c) contas e aplicações na carteira (InvestifyONE), reservadas, com data de 31/12; (d) dependentes em Pessoas; (e) fontes pagadoras como rendas (valor do ano ÷ 12, dia 5); (f) escola e plano de saúde como contas fixas (ano ÷ 12, dia 10); (g) restituição e imposto (cotas a partir de maio) como compromissos; (h) as propostas marcadas como lançamentos do BudgetONE em 31/12. Tudo num lote que dá para desfazer em 7 dias. | 🟢 | `index.html` → `salvarDeclaracaoTela()`, `Tax.salvarDeclaracao`; `declaracao-escolhas.js` → `aplicar()`; `Importacoes.antes/depois` |
| RN-7 | Repetido: um bem já existe se tem o mesmo nome normalizado ou o mesmo `decRef` (grupo.código + descrição); uma posição, se tem o mesmo `decRef`, CNPJ, ticker + tipo, ou nome + instituição. O dependente é procurado pelo nome, pelo apelido ou pelo primeiro nome. A fonte ou a conta fixa, por 2 palavras em comum. Não se usa CPF, RENAVAM, matrícula, agência/conta nem grupo/cota. | 🟢 | `declaracao-escolhas.js` → `jaNaCarteira()`, `achaPessoa`; `ImportarPosicoes.preparar` |
| RN-8 | Vários anos: cada declaração é guardada à parte, e o histórico de patrimônio usa a mais nova de cada ano (a retificadora primeiro). Mas, nos bens e na carteira, vale a última salva, mesmo que seja de um ano mais velho. | 🟢 | `Tax.patrimonio()`; `aplicar()` (sobrescreve valor e data) |
| RN-9 | Tipos: 01 → imóvel; 02 → "outro" (não há tipo veículo); 03.99 → participação; 99 com VGBL/PGBL/PREVID → previdência; outro 99 → outro. Consórcio: só o 99.05. | 🟢 | `declaracao-escolhas.js` → `tipoIliq()` |
| RN-10 | Dívidas e ônus: o PDF lê (com código); o .DEC não lê (o `irpf.py` não tem esse registro, e o leitor do app devolve a lista vazia). A dívida não vira nada no app: só pode ser escolhida como "dívida" de um imóvel (texto no bem). `dividas.js` e `consorcio.js` não são chamados. | 🟢 | `irpf.py` (só `saldo_devedor_texto`); `irpf-dec.js` → `paraApp()` (`dividas: []`); `aplicar()` |
| RN-11 | Na prévia, a pessoa escolhe de quem é cada item, a dívida do imóvel (só no PDF), o dólar de 31/12 (PTAX), as caixas, as cotas e a data. Não dá para mudar o nome nem o tipo. | 🟢 | `declaracao-escolhas.js` → `html()` |
| RN-12 | Uma coluna só em qualquer largura; os números de cima são campos `type=number`, sem ponto de milhar. | 🟢 | `estilo.css` (`.dec-bens`, `.dec-sub`); `index.html` → `CAMPOS_DEC` |

### 2.2 Feito na 3.150 (pedidos do dono, pelo chat principal, 28 e 29/Nov/2026; proposta escrita na 3.149)
| # | Regra proposta | Confiança | Muda o quê |
|---|---|---|---|
| RN-13 | **Várias declarações de uma vez**: dá para escolher vários .DEC/PDF de anos diferentes. A tela agrupa por ano-calendário; a mais recente vale para bens, carteira, rendas e contas fixas; as mais antigas só entram no histórico (FiscalONE → Declarações e a evolução do patrimônio) e nunca sobrescrevem um valor. | 🟡 | `importarDeclaracao()` (hoje junta tudo numa só), `aplicar()` |
| RN-14 | **A data escrita em todo lugar**: cada seção e cada valor dizem "em 31/12/AAAA" (nunca só "31/12"). | 🟢 pedido direto | textos da tela |
| RN-15 | **Seções pelo código da Receita**, na ordem: 01 Imóveis, 02 Veículos (e outros bens móveis), Consórcios, depois os outros grupos pela ordem do código (03 Participações, 04 Aplicações, 06 Contas, 07 Fundos, 08 Criptoativos, 99 Outros). Cada seção mostra o código e o nome do grupo, a quantidade, o total em 31/12/AAAA e "marcar tudo / desmarcar tudo". | 🟡 (a lista de grupos segue a tabela da Receita que o leitor já usa) | `html()` (hoje a ordem é por destino: bens, carteira, conferir) |
| RN-16 | **Selo em cada item**: "novo" (vai ser criado), "atualiza" (já existe; troca o valor de 31/12/AAAA) ou "pula" (já existe com dado mais novo, ou a pessoa recusou antes). | 🟢 pedido direto | `html()` (hoje: "(novo)", "(já existe: atualizar)", sem "pula") |
| RN-17 | **O saldo de 31/12 não passa por cima do dado mais novo**: se o bem ou a posição tem valor com data depois de 31/12/AAAA (banco, robô, extrato, FIPE), o item vem "pula", desmarcado, com "o app tem um valor mais novo (DD/MM/AAAA)". | 🟢 pedido direto | `aplicar()` (hoje sobrescreve sempre) |
| RN-18 | **Consórcio e financiamento como dívida**: o que estiver em Dívidas e Ônus (financiamento de imóvel ou de veículo, empréstimo) entra em Dívidas (`dividas.js`) com o saldo devedor em 31/12/AAAA, ligado ao bem quando dá para saber. O consórcio entra em Consórcios (`consorcio.js`) como uma cota (grupo/cota), com o valor pago até 31/12/AAAA. Se a cota já existe (veio dos extratos do consórcio, `evid-consorcio-<grupo>-<cota>`), o item é "atualiza" ou "pula" pela RN-17, nunca uma cota a mais. | 🟡 depende da RN-23 | `aplicar()`, `dividas.js`, `consorcio.js`; `irpf.py` e `irpf-dec.js` (ler Dívidas e Ônus no .DEC) |
| RN-19 | **Nunca duplicar, por chaves fortes**: imóvel → matrícula, inscrição do IPTU ou endereço; veículo → RENAVAM ou placa; conta → banco + agência + conta; aplicação → CNPJ + ticker; consórcio → administradora + grupo + cota; fonte pagadora → CNPJ; dependente → data de nascimento + primeiro nome (o CPF nunca é guardado). A semelhança de nome só vale quando não há chave forte, e então o item vem com "parece já existir: é o mesmo?". | 🟡 depende do leitor ler esses campos (RN-23) | `jaNaCarteira()`, `bens()`, `achaPessoa` |
| RN-20 | **Editar nome e tipo na prévia**: cada item tem [editar] para trocar o nome curto e o tipo (imóvel, veículo, consórcio, previdência, participação, outro). A troca fica lembrada pela mesma chave da RN-5 e vale nos anos seguintes. Veículo passa a ser um tipo de verdade (hoje é "outro"). | 🟢 pedido direto | `html()`, `tipoIliq()`, `ST.tax.decisoesBens` (guardar também nome e tipo) |
| RN-21 | **Fontes pagadoras desmarcadas**: vêm desmarcadas, porque o salário que entra no banco já cria a renda sozinho. | 🟢 pedido direto | `html()` (hoje vêm marcadas) |
| RN-22 | **O mesmo importar pelo InvestifyONE**: na Carteira, "Importar declaração do IR" abre a mesma tela, com a mesma regra. | 🟢 pedido direto | botão novo no InvestifyONE, que chama `importarDeclaracao()` |
| RN-23 | **O leitor do .DEC lê mais**: o código do bem (não só o grupo), Dívidas e Ônus, e os campos das chaves fortes (RENAVAM, matrícula/IPTU, CNPJ, agência/conta, grupo/cota), no robô (`irpf.py`) e no app (`irpf-dec.js`), sempre sem CPF. | 🟡 a confirmar no layout da Receita com o .DEC fictício dos testes | `irpf.py` (ficha do robô à parte, no `financas-robo`), `irpf-dec.js` → `bem()`, `paraApp()` |
| RN-24 | **Computador**: a partir de 1024 px a tela usa a largura (janela larga) e cada seção vira tabela: ☐ · nome · tipo · de quem · valor em 31/12/AAAA (à direita) · selo · editar. No celular continua em lista. | 🟢 pedido direto | `abrirDeclaracao()` (janela `larga`), `estilo.css` |
| RN-25 | **Número em R$ com ponto de milhar** em todo campo de valor da tela (ex.: 12.345,67), também ao digitar. | 🟢 pedido direto | `CAMPOS_DEC` (hoje `type=number`), o campo do dólar |
| RN-26 | **A dívida da declaração** (registro 28 de Dívidas e Ônus, ou o "saldo devedor" escrito na discriminação do bem, que é o caso real: consórcio com grupo/cota no grupo 99 e imóvel financiado no grupo 01) vira uma proposta de dívida em Dívidas, com o valor em 31/12/AAAA que a pessoa confirma, e o campo "seguro que quita no falecimento" (sim/não). Ela aparece abaixo do patrimônio, sem ser descontada sozinha (custos-e-categorias RN-24 e RN-25), e a parcela entra nas projeções do BudgetONE (RN-26 de lá). | 🟢 (dono, #5 e #18, 29/Nov/2026) | `irpf-dec.js` (`saldo_devedor_texto` como no `irpf.py`), `aplicar()`, `dividas.js` |

## 3. Critérios de aceite (teste `teste/teste-3150-declaracao.js`, com .DEC fictício montado pelo leiaute oficial; nomes e valores inventados)
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | Dois .DEC fictícios (anos 1 e 2) | importo os dois juntos | os bens ficam com o valor do ano 2; o ano 1 só aparece em Declarações e no histórico | `teste/teste-3150-declaracao.js` |
| CA-2 | Um .DEC com imóvel, veículo, consórcio, conta e aplicação | abro a conferência | as seções vêm na ordem 01, 02, consórcio, …, cada uma com código, quantidade, total "em 31/12/AAAA" e marcar tudo | idem |
| CA-3 | O carro já cadastrado com a placa/RENAVAM do .DEC | importo | um item "atualiza", nenhum carro a mais | idem |
| CA-4 | A conta com saldo do banco de 15/01 do ano seguinte | importo | o item vem "pula", desmarcado, com "o app tem um valor mais novo (15/01/AAAA)" | idem |
| CA-5 | Financiamento de veículo em Dívidas e Ônus | salvo | uma dívida em Dívidas com o saldo de 31/12/AAAA, ligada ao veículo | idem |
| CA-6 | A cota de consórcio que já veio do extrato | importo | "atualiza" ou "pula", e continua uma cota só | idem |
| CA-7 | Troco o nome e o tipo de um bem e salvo | importo o ano seguinte | o bem vem com o nome e o tipo que escolhi | idem |
| CA-8 | Fontes pagadoras na declaração | abro | vêm desmarcadas | idem |
| CA-9 | InvestifyONE → Carteira | toco "Importar declaração do IR" | abre a mesma tela | idem |
| CA-10 | 1366 e 1920 px / 390 px | abro | tabela em colunas / lista; nada cortado; PT/EN/ES | idem, com fotos |
| CA-11 | Digito 12345,67 num campo de R$ | saio do campo | aparece 12.345,67 e o valor gravado é 12345.67 | idem |
| CA-12 | O mesmo .DEC duas vezes | salvo as duas | nada duplicado (bens, carteira, pessoas, rendas, dívidas, consórcio) | idem |

## 4. Telas e fluxo
📥 → "📄 Chegou a sua declaração do IR" → [Ver e confirmar] → "Conferir a declaração lida" → [Salvar]. Ou FiscalONE → "Importar declaração" (e, na proposta, InvestifyONE → Carteira → "Importar declaração do IR"). EN/ES: os mesmos textos; ES é rascunho, revisar.

## 5. Dados
`ST.tax.declaracoes`, `ST.tax.decisoesBens` (na proposta também nome e tipo escolhidos), `ST.patrimonio_iliquido`, `ST.posicoes`, Pessoas, `ST.recorrentes`, `ST.gastos`; na proposta também Dívidas (`dividas.js`) e Consórcios (`consorcio.js`). Nenhuma tabela nova no banco.

## 6. Segurança e LGPD
O .DEC real nunca vai para o repositório nem para os testes; nenhum CPF é guardado (o leitor troca por ***); tudo entra reservado (só o chefe vê). Nada novo sai do aparelho.

## 7. Diretrizes da plataforma que valem aqui
(1) manual; (3) Novidades; (9) retrocompatibilidade: as decisões já guardadas continuam valendo, e o tipo "outro" dos veículos já salvos vira veículo só quando a pessoa aceitar; (10) LGPD (sem CPF); (11) teste por critério; (12) registro. Trabalho demorado no `Fundo` (já é). Interruptor do RootifyONE: nenhum novo.

## 8. Lacunas e perguntas
Ver `PERGUNTAS.md` #4 a #8.

Achados no levantamento (bugs pequenos, entram junto se o dono der o "pode"):
- O botão do 📥 da declaração tenta fechar uma janela que não existe (`fechar('inboxModal')`; o 📥 é a `genModal`). → `irpf-dec.js` → `ver()`.
- O cabeçalho diz que os bens entram reservados, mas `aplicar()` não põe `escopo` nos bens sem liquidez. 🔴 ver PERGUNTAS #8.
- O mesmo bem lido do PDF e do .DEC pode ganhar `decRef` diferente (o .DEC deduz o código). A RN-19 resolve.

## 9. Histórico
| Data | Versão | O que mudou na regra | Quem pediu |
|---|---|---|---|
| 29/Nov/2026 | 3.150.2 | RN-13 reforçada: uma declaração de ano mais velho que a última salva entra só no histórico, também quando chega depois, em outra carga (caso do dono: 2026 primeiro, depois 2024 + 2025). O PDF passa a dar o mesmo que o .DEC: saldo devedor e grupo/cota pela discriminação; matrícula, IPTU, RENAVAM e agência/conta pelas linhas depois da localização. A mesma declaração não duplica sem número de recibo. | dono, pelo chat principal |
| 29/Nov/2026 | 3.150 | Implementada: RN-13 a RN-26. Leitor pelo leiaute oficial da Receita (Reg 27: CD_BEM em [13:15], matrícula, RENAVAM, IPTU, agência/conta, CNPJ só com DV válido; Reg 28 Dívidas e Ônus); o código deduzido continua sendo a chave dos bens já salvos e o da Receita vai em `codigoReceita`. Achados resolvidos: o botão do 📥 fechava a janela errada; os bens entram reservados. Limites: o [editar] nome e tipo vale para os bens sem liquidez (a carteira mantém o tipo do investimento); "pula" por valor mais novo não vira recusa. | dono, pelo chat principal |
| 29/Nov/2026 | 3.150 | RN-26: a dívida da declaração (registro 28 ou o saldo devedor escrito no bem) vira proposta em Dívidas, sem desconto automático, com o seguro sim/não (respostas #5 e #18; medição do .DEC real pelo chat principal: sem registro 28) | dono, pelo chat principal |
| 29/Nov/2026 | 3.149 | Respostas do dono (#5 a #8): ler Dívidas e Ônus e o código do bem, e tudo o que for relevante para Custos e Dívidas, sempre como "posição em 31/12/AAAA" (RN-14, RN-18, RN-23 viram 🟢); o veículo liga ao carro de "Quanto o carro custa", sem criar outro, e no patrimônio o carro vale hoje (FIPE), com a declaração como histórico (RN-20); o valor mais recente sempre vale (RN-17); os bens entram reservados (correção do achado) | dono, pelo chat principal |
| 29/Nov/2026 | 3.148 | Ficha nasce: extração das regras de hoje (RN-1 a RN-12) e proposta da 3.149 (RN-13 a RN-25) | dono, pelo chat principal |

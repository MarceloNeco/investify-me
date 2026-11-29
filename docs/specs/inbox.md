# Ficha: 📥 (pendências)

App: MoneyTRIO · Unidade: `inbox` · Versão base da extração: 3.148 (29/Nov/2026) · Estado: **extraída** (as regras "proposta 3.149" esperam o "pode" do dono)
Arquivos: `index.html` (`INBOX_GRUPOS`, `inboxItens()`, `inboxGrupos()`, `inboxContagem()`, `InboxN`, `renderInboxN()`, `abrirInbox()`, `inboxPartes()`, `inboxListaHtml()`, `ligarTopoPadrao()`), `modulos/comprovantes.js` (`receber()`, `pendencias()`, `linha()`, `botoes()`), `modulos/conta-servicos.js`, `modulos/debito-nao-caiu.js`, os 32 módulos que usam o ponto `inbox.grupos`, `estilo.css` (`.inb-*`, `#genModal`)
Testes: `teste/teste-inbox.js`, `teste/teste-3144-inbox.js`, `teste/teste-comprovantes.js`, `teste/teste-3143.js`, `teste/teste-debito-nao-caiu.js`, `teste/teste-conta-servicos.js`, `teste/teste-terceiros.js`, `teste/teste-3148-irpf-antigo.js`

## 1. Para que serve
Tudo o que precisa da pessoa, num lugar só: confirmar um lançamento, uma conta atrasada, um comprovante que chegou, a declaração do IR, a conta que vai ficar negativa, avisos. Cada item resolve ali mesmo, com o botão da ação.

## 2. Regras de negócio

### 2.1 Como é hoje (3.148)
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Os grupos aparecem sempre nesta ordem: saldo, confirmar, atrasadas, PJ, a receber, conta fixa, comprovantes, documentos, viagem, família, avisos. Cada grupo é uma seção aberta, com a contagem e uma frase que explica. | 🟢 | `index.html` → `INBOX_GRUPOS`, `abrirInbox()` |
| RN-2 | Dentro do grupo, a ordem é a de entrada: primeiro o que o próprio app monta, depois cada módulo na ordem em que foi registrado; os comprovantes, na ordem em que chegaram (do mais velho para o mais novo). Não há como ordenar nem buscar. | 🟢 | `inboxGrupos()`; `comprovantes.js` → `pendencias()` (ordem de `ST.comprovantes`) |
| RN-3 | Cada grupo mostra 50 itens e "Mostrar mais N (faltam M)"; ao abrir o 📥 de novo, volta a 50. | 🟢 | `INBOX_PASSO`, `inboxListaHtml()`, `ligarTopoPadrao()` |
| RN-4 | O número do sino é a soma dos grupos (acima de 99 mostra 99+); ele se refaz depois de cada ação, sem fechar o 📥. | 🟢 | `inboxContagem()`, `InboxN.contar()`, `renderInboxN()` |
| RN-5 | A janela tem no máximo 440 px de largura em qualquer tela (no computador fica uma coluna estreita no meio); no celular vira uma folha de baixo para cima com a largura toda. | 🟢 | `estilo.css` → `#genModal .modal{max-width:440px}`; `abrir()` tira a `larga` |
| RN-6 | Comprovante do robô: o mesmo `id` atualiza, nunca duplica, e a decisão da pessoa fica. Não há nenhuma conferência pelo arquivo: o mesmo PDF com dois `id` (dois e-mails, um reenvio, a caixa de entrada e o e-mail) vira dois itens. | 🟢 | `comprovantes.js` → `receber()` |
| RN-3a | **3.149 (bug)**: o item de um módulo pode pedir o topo do grupo (`primeiro`); a declaração do IR usa isso. Na 3.148, com mais de 50 comprovantes a conferir, ela era o último item do grupo e ficava escondida atrás do "Mostrar mais". | 🟢 | `inboxGrupos()` (`add(…, primeiro)`), `irpf-dec.js` | 
| RN-3b | **3.149 (bug): Lançamentos → "Comprovantes a conferir"** (a lista de todos os comprovantes, `abrirLista`) em grupos, dos que chegaram por último para os mais antigos: a declaração do IR em cima, com [Ver e confirmar]; **Precisa de você** (o mesmo que vai ao 📥); **Não consegui ler** (valor acima de R$ 1 milhão, ou sem loja e sem valor: sem "Já paguei", fora do 📥, com o arquivo e [Dispensar]); **Só informação** (fechado: extrato de cota de consórcio com [Ver em Todos os consórcios], demonstrativo do aluguel com "Aluguel de Mmm/AAAA: R$ X entra em DD/Mmm" e [Ver em Renda], o que já está resolvido). Antes listava tudo junto, com botões de ação até no que é informação. Para "outro", os botões são de entender: É renda · É conta a pagar · É compra · Só informação (guardar) · Não é meu. Cada item diz "chegou em DD/Mmm". E-mail de pessoa nunca é o nome da loja. "Dispensar" um extrato de consórcio não apaga a cota (só "Não é meu"). O aluguel que o robô manda com o líquido em "valor" (fora da ficha) passa a virar renda. | 🟢 | `modulos/comprovantes.js` 1.8.0 (`abrirLista`, `botoes`, `quem`, `ilegivel`, `fichaDe`, `processar`), `modulos/consorcio.js` 1.0.1 (`cotas`) |
| RN-7 | O mesmo documento pode aparecer em mais de uma linha: o boleto no grupo comprovantes, a mesma conta fixa em atrasadas, o "vence em N dias" em avisos; o "serviço novo na fatura" (`conta-servicos.js`) usa o mesmo comprovante e aparece como uma segunda linha no mesmo grupo; o aviso de atraso por e-mail aparece como comprovante e como "📧 Aviso de atraso". | 🟢 | `comprovantes.js`, `conta-servicos.js` (ponto `inbox.grupos`), `debito-nao-caiu.js` → `avisosEmail` |

### 2.2 Proposta 3.149 (pedidos do dono, pelo chat principal, 28/Nov/2026)
| # | Regra proposta | Confiança | Muda o quê |
|---|---|---|---|
| RN-8 | **Computador**: a partir de 1024 px o 📥 usa a janela larga (até 1100 px). Cada item vira uma linha em colunas: descrição (com a linha de baixo) · data · valor (à direita) · ações. No celular fica como está. | 🟢 pedido direto | `abrirInbox()` (janela `larga`), `estilo.css` (`.inb-item` em grade no computador) |
| RN-9 | **Ordenar por chegada**: no topo, "Mais novos primeiro" (o padrão) / "Mais antigos primeiro". Vale dentro de cada grupo; os grupos continuam na ordem da RN-1. A data de chegada é a data em que o item entrou no app (o comprovante já guarda `recebidoEm`); para itens sem essa data, a data do próprio item (vencimento, lançamento). A escolha fica guardada no aparelho. | 🟡 (o padrão "mais novos primeiro" é proposta) | `inboxGrupos()`/`inboxListaHtml()`; cada item passa a levar a data de chegada |
| RN-10 | **Busca**: um campo "Buscar no 📥" filtra todos os grupos pelo texto (loja, pessoa, descrição) e pelo valor ("150" acha R$ 150,00). Os grupos sem resultado somem; a contagem mostra "N de M". Limpar a busca volta tudo. A busca não muda o número do sino. | 🟢 pedido direto | `abrirInbox()` |
| RN-11 | **O mesmo comprovante uma vez só**: dois comprovantes do robô são o mesmo documento quando têm a mesma linha digitável (boleto), ou o mesmo número + CNPJ (nota), ou o mesmo arquivo (nome + valor + data). Ficam um item só, com "chegou 2 vezes"; a decisão vale para os dois. | 🟡 (as chaves dependem do que o robô manda; RN-13) | `comprovantes.js` → `receber()`/`pendencias()` |
| RN-12 | **Um documento, uma linha**: a pergunta "serviço novo na fatura" passa a ser um botão dentro da linha do comprovante, não uma segunda linha. O boleto que já está em atrasadas não se repete em comprovantes. | 🟡 (as outras repetições da RN-7 ficam como estão: são grupos diferentes, de propósito) | `conta-servicos.js`, `comprovantes.js` |
| RN-14 | **Data curta com o mês escrito** em todo o 📥: "28/Nov 08:40" (com hora), "28/Nov" (sem), e o ano quando não é o ano corrente ("desde 13/Fev/2026"); nunca "28/11". EN "Nov/28 08:40", ES "28/Nov 08:40" (o mês do idioma). Hoje aparece "28/11 08:40" em "dados de …" do aviso de conta negativa (`saldo-previsto.js` → `dados()`) e "DD/MM" em outros itens. | 🟢 pedido direto (dono, 29/Nov/2026) | `saldo-previsto.js` → `dados()`, `frase()`; os itens do 📥 que montam data à mão (a 3.149 confere todos) |
| RN-15 | **Sem carregar no 📥** (dono, 29/Nov/2026): o 📥 mostra o que chegou; o botão "📎 Carregar arquivos e fotos" sai do topo do 📥 (continua nas outras telas; na visão da casa o "Colar print" continua). | 🟢 pedido direto | `modulos/print-colar.js` 1.6.1 `inbox.topo` |
| RN-16 | **Busca e ordem na mesma linha**: a busca ocupa a maior parte, à esquerda; a ordem é um botão pequeno à direita que alterna "↓ Mais novos" / "↑ Mais antigos" (no celular estreito, só a seta, com o texto no title/aria-label). Substitui o seletor da RN-9 (a escolha continua guardada no aparelho). | 🟢 pedido direto | `abrirInbox()` (`#inbOrdem`) |
| RN-17 | ~~"A receber" como cartão próprio~~ — substituída pela RN-18 (decisão do dono depois de testar, 29/Nov/2026). | — | — |
| RN-18 | **"💸 Valores a receber" é um lugar só**: sem linha nem cartão no topo do 📥. O grupo mostra tudo o que é a receber, em duas partes: "Pedidos em aberto" (cada pedido com o valor, a data do pedido, o prazo e "no prazo" / "atrasado", e [Já recebi] [Adiar 15 dias] [Desistir]) e "Parece estorno?" (as sugestões com [Marcar] [Não é]). O título fecha a conta: "Valores a receber · R$ X em 1 pedido · 2 para conferir" ("1 pedido" / "2 pedidos", sem "(s)"); o número do chip do índice conta tudo (pedidos + sugestões). Tocar no nome de um pedido fecha o 📥 e abre a tela A receber nele. "Ciente" só no pedido no prazo: some até mudar (novo pedido, valor ou prazo vencido). | 🟢 pedido direto | `modulos/a-receber.js` (`inbox.grupos` 'receber', `inbox.topo` vazio) |
| RN-19 | **"🧾 Recibos esperando o cartão"** (era "📄 Documentos para subir", id 'docs' — o mesmo id servia a documentos pedidos pelo app: documentos.js, nf-ir.js, carro-drive.js; os recibos passam a ter grupo próprio 'recibos'). Frase: "Recibos que chegaram (e-mail ou print). O app espera o gasto aparecer no cartão para ligar os dois e mostrar o câmbio e o IOF." | 🟢 pedido direto | `modulos/recibo-exterior.js` |
| RN-20 | **Nunca sem nome**: sem o serviço, vale a loja ou o remetente do comprovante, ou o nome do arquivo. Causa achada: o recibo que vem do robô usa só `loja` / `descritor_fatura` / remetente que não seja e-mail livre; sem isso ficava ''. | 🟢 | `comprovantes.js` (`ligarRecibo`), `recibo-exterior.js` |
| RN-21 | **De onde veio**: "do e-mail", "de um print colado" ou "de um arquivo"; com o arquivo, um link "ver arquivo". (Os recibos antigos não guardavam a origem: aparecem sem ela.) | 🟢 pedido direto | idem (`origem`, `arquivo`, `links`) |
| RN-22 | **"Não esperar mais"** (era "Tirar"), com a explicação na linha: "o recibo sai desta lista; nenhum lançamento muda". E "Procurar no cartão de novo". | 🟢 pedido direto | `recibo-exterior.js` (`re-tirar`, `re-procurar`) |
| RN-23 | **O casamento**: em R$, além do cartão, vale qualquer saída de conta (Pix, boleto, débito) com o mesmo valor (±1 centavo) e ±5 dias; o nome desempata. Causa achada: só os gastos de CARTÃO eram considerados; o recibo em R$ pago por Pix ou boleto nunca casava. Depois de 45 dias sem casar, a linha pergunta "Não achei no cartão. Foi pago em outro cartão ou conta?" com [Escolher o lançamento] [Não esperar mais]. | 🟢 (a causa) / 🟡 (a lista do "Escolher": as saídas com o mesmo valor ±1% em ±15 dias, ver P-I1) | `recibo-exterior.js` (`casar`, `re-escolher`) |
| RN-13 | O robô passa a mandar a "impressão digital" do arquivo (o md5 que ele já tem do Drive) no comprovante, para a RN-11 valer também quando o texto lido muda. | 🟡 muda o robô: ficha à parte no `financas-robo` | `evidencias.py` (o md5 já existe na planilha de controle, mas não vai no item) |

## 3. Critérios de aceite

| CA-20 | Um pedido registrado + duas sugestões de estorno | abro o 📥 | um grupo só "Valores a receber · R$ X em 1 pedido · 2 para conferir", o chip conta 3, nada no topo | `teste/teste-3151-inbox.js` e personas |
| CA-21 | Recibo do robô sem loja, só com o nome do arquivo; recibo em R$ pago por Pix | abro o 📥 | o grupo "Recibos esperando o cartão"; a linha com o nome do arquivo e "do e-mail"; o do Pix casa sozinho | `teste/teste-31511-recibos.js` e personas |
| CA-22 | Recibo de 50 dias sem casar | abro o 📥 | "Não achei no cartão…" com [Escolher o lançamento] [Não esperar mais] | idem |
 (proposta 3.149; teste a escrever, nomes e valores inventados)
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | 📥 com itens em 4 grupos | abro a 1366 e a 1920 px | janela larga, itens em colunas (descrição · data · valor à direita · ações), nada cortado; PT/EN/ES | `teste/teste-3149-inbox.js` (a escrever), com fotos |
| CA-2 | O mesmo, a 360/390/768 px | abro | igual à 3.148 (lista) | idem |
| CA-3 | 3 comprovantes que chegaram em dias diferentes | abro / troco para "Mais antigos primeiro" / fecho e abro | o mais novo em cima / o mais velho em cima / a escolha continua | idem |
| CA-4 | 📥 com 130 itens | busco "Loja Ficticia" e depois "150" | só os itens dela, com "N de M" / só os de R$ 150,00; o sino não muda | idem |
| CA-5 | O mesmo boleto fictício chega em dois e-mails (dois `id`) | abro o 📥 | um item só, "chegou 2 vezes"; "Já paguei" fecha os dois | idem |
| CA-6 | Fatura com serviço novo | abro | uma linha só, com o botão "Você contratou?" | idem |
| CA-8 | Aviso de conta negativa com dados de 28/11 às 08:40, e um item de 13/02 do ano passado | abro o 📥 em PT / EN | "dados de 28/Nov 08:40" e "13/Fev/2025" / "data from Nov/28 08:40"; nenhum "DD/MM" só com números | idem |
| CA-7 | Os testes de hoje | rodo `teste-inbox.js` e `teste-3144-inbox.js` | continuam passando (a ordem nova só muda dentro do grupo) | os de hoje |

## 4. Telas e fluxo
Topo de toda tela → 📥 (com o número). No computador, janela larga; no celular, folha de baixo. EN "Pending", ES rascunho, revisar.

## 5. Dados
Nada novo no banco. No aparelho: a ordem escolhida (`ST.config.inboxOrdem`, proposta). No comprovante: `repetidos` (os `id` iguais a ele, proposta).

## 6. Segurança e LGPD
A busca roda só no aparelho, sobre o que já está nele; nada sai.

## 7. Diretrizes da plataforma que valem aqui
Padrão comum (📥 no topo), busca, tabelas no computador, PT/EN/ES, acessibilidade (o campo de busca com rótulo; a ordem por botão, não só por cor), (9) retrocompatibilidade (os itens já guardados continuam; o que já foi decidido não volta), (11) teste por critério.

## 8. Lacunas e perguntas
Ver `PERGUNTAS.md` #9 e #10.

## 9. Histórico
| Data | Versão | O que mudou na regra | Quem pediu |
|---|---|---|---|
| 29/Nov/2026 | 3.151.1 (consolidada) | RN-17 trocada pela RN-18 (Valores a receber num lugar só); RN-19 a RN-23 (Recibos esperando o cartão: nome, origem, "Não esperar mais", casamento em R$ fora do cartão, 45 dias) | dono, pelo chat principal |
| 29/Nov/2026 | 3.151.1 (consolidada) | RN-15 (sem carregar no 📥), RN-16 (busca e ordem na mesma linha, botão que alterna) e RN-17 ("A receber" como cartão, "Ciente", "1 pedido") | dono, pelo chat principal |
| 29/Nov/2026 | 3.149 | Respostas do dono: #9 (mais novos primeiro, com busca, inverter, filtros e colunas: RN-8 a RN-10 viram 🟢) e #10 (o robô manda a impressão digital do arquivo: RN-13 vira 🟢, ficha do robô à parte) | dono, pelo chat principal |
| 29/Nov/2026 | 3.149 | RN-3a (declaração no topo) e RN-3b (a lista de comprovantes em grupos, ilegível, aluguel, consórcio) — bugs do print do dono | dono, pelo chat principal |
| 29/Nov/2026 | 3.148 | RN-14 (data curta com o mês escrito) e CA-8; o dono reforçou a RN-9 (hoje a ordem sai embaralhada: julho, janeiro, novembro) | dono, pelo chat principal |
| 29/Nov/2026 | 3.148 | Ficha nasce: extração das regras de hoje (RN-1 a RN-7) e proposta da 3.149 (RN-8 a RN-14) | dono, pelo chat principal |

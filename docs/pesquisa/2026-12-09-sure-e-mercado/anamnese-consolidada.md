# Anamnese do MoneyTRIO 3.155: resultado das 8 rodadas (insumo do protótipo novo)

Data: 10/Dez/2026. Fonte: as 8 rodadas que o dono rodou no Chrome (09 e 10/Dez), com prints T-20 a T-96c guardados só
no Drive dele, e o índice "moneytrio-indice-v3". Rodadas 1 a 4 em detalhe em `anamnese-navegacao.md`; este arquivo traz
as rodadas 5 a 8 e as conclusões que valem para o app inteiro.

**Para que serve (dono, 10/Dez):** não é para corrigir o app atual (congelado). É a lista do que está errado e do layout
ruim, para desenhar **um protótipo novo melhor**. Leia junto com `README.md` (pesquisa Sure + mercado) e o anexo 4 (design).

**Dados mascarados:** valores viram "R$ ●●●", pessoas "Pessoa A/B", empresas "Empresa 1/2". Contagens de itens e
percentuais ficaram, porque mostram o tamanho do problema sem identificar ninguém. Os prints citados (T-xx) só existem no
Drive do dono.

Nota de cada tela: critérios C1 a C10, de 0 a 2 cada (máximo 20). Veredito: MANTER, JUNTAR, MUDAR DE LUGAR ou TIRAR.

---

## 1. As 8 rodadas num quadro

| Rodada | Escopo | Onde está o detalhe |
|---|---|---|
| 1 | Hub, topo, ☁, AssistONE, busca, 📥, avatar (varredura rápida) | `anamnese-navegacao.md` |
| 2 a 4 | BudgetONE: Painel, Lançamentos, Custos, Renda, Fluxo, Projeção, Preços, RachAI | `anamnese-navegacao.md` |
| 5 | Configurações (4 abas, 41 cartões) | seção 3 abaixo |
| 6 | Segurança e aparelhos + 📥 Pendências + telas de conferência + cabeçalho + calendário | seções 4 a 6 |
| 7 | InvestifyONE (10 telas) | seção 7 |
| 8 | FiscalONE (10 telas) | seção 8 |

---

## 2. O que se repete no app inteiro (conclusões do índice)

1. **O mesmo dado aparece com valores diferentes em telas diferentes.** Patrimônio tem 3 valores em 6 lugares. "Quanto
   rendeu" tem 4 valores. Os aportes de 12 meses dão um total na Carteira e outro, cerca de 12 vezes maior, no Fluxo do
   BudgetONE. "Custo de viver" no Painel não bate com "Sai todo mês" em Custos. As contagens de pendências também não batem
   entre telas: 237 × 318, 90 × 61 e 37 × 38.
2. **Números de destaque sem dizer de onde vêm.** "A restituir R$ ●●●" usa 6 meses de salário (bruto estimado a partir do
   líquido) e não conta o faturamento PJ, e a mesma tela diz "Nenhum salário cadastrado". O Prognóstico manda "aportar R$ ●●●"
   e "reduzir R$ ●●●" sem falar de imposto e sem "não é recomendação".
3. **Telas vazias que o app já poderia preencher.** Declarações (o 📥 avisa que uma declaração chegou), Restituição, Cofre
   da empresa e PJ (o faturamento PJ e o DAS estão no BudgetONE), Bens (imóvel e carro estão no BudgetONE).
4. **Salário digitado ou mostrado em 7 lugares ou mais** (Renda → Trabalho, Configurações → Salário, Salários,
   FiscalONE Painel, Imposto do ano, Configurações do FiscalONE, PJ × CLT), todos dizendo "nenhum salário", enquanto a
   conta usa salários vindos de outro lugar.
5. **Largura errada.** Quase toda janela tem 29 a 35% da tela no computador (feita para celular). Só Segurança é larga
   (96%), e o 📥 ocupa 73%. As telas cheias usam ~81% por causa do menu lateral fixo.
6. **Ajuda inconsistente.** O ⓘ aparece em poucos termos. "ler mais" não mostra nada. O "Nível das explicações" fica no
   rodapé do menu num app e só em Configurações no outro. A ajuda do PIN só fecha pelo botão "Entendi" (Esc e clique fora não
   fecham).
7. **Navegação que surpreende.** A faixa "Saúde 2026 ›" do FiscalONE leva para uma tela escondida do BudgetONE (Plano de
   saúde). O primeiro clique em Carteira abriu Movimentações. O ✕ de uma janela aberta de dentro do 📥 fecha as duas. Abrir
   Mercado já dispara busca de cotações.
8. **Organizado por app, não por assunto.** Configurações tem uma aba por app; segurança aparece em 6 lugares ou mais;
   Instalar aparece 3 vezes.
9. **Textos de antes da nuvem.** Ainda há 7 menções a "servidor" e a "sem servidor", que contradizem o rodapé do hub
   ("criptografados... antes de ir para a nuvem").
10. **Revisão manual demais e automação fraca.** O 📥 tem 511 itens. São 215 "possíveis repetidos", a maioria falsos
    positivos, 318 classificações a confirmar e centenas de contas futuras com "Sai de: — a confirmar —".

---

## 3. Rodada 5: Configurações

**Tamanho:** 41 cartões em 4 abas (BudgetONE 11, Compartilhadas 21, InvestifyONE 6, FiscalONE 3). O subtítulo diz "valem
nos dois apps", mas são três. Pelo ☰ ou pelo avatar abre a mesma tela (1 × 2 cliques).

| Item | Achado | Veredito |
|---|---|---|
| Organização | por app, não por assunto; ordem sem lógica nas Compartilhadas | MUDAR (por assunto) |
| Cartões | dizem "todo cartão vem FECHADO", mas vários vêm abertos; rolagem longa sem índice nem busca | MUDAR |
| Duplicados | Instalar o app ×3; Google Drive em 2–3 lugares; Salário × Salários × Renda → Trabalho; PIN/digital em 3–4 telas; Sair ×2 | JUNTAR |
| Textos velhos | 7 menções a "servidor"; guia do GitHub; exemplos com o endereço antigo do site | TIRAR |
| Jargão | PBKDF2, OAuth, rss2json, push, Twelve Data, "Cota" | MUDAR (linguagem de leigo) |
| Idioma | só PT/EN; texto circular "o idioma se troca aqui, em 👤 → Configurações" | MUDAR |
| Papéis antigos | visitante / membro / premium / anunciante; "Varredura da tradução" | TIRAR |
| Tela técnica de banco | não existe (bom) | MANTER assim |

**Proposta, 7 grupos por assunto:**
1. **Eu e a família:** pessoas, família, salários, conta.
2. **Segurança e aparelhos:** PIN, digital, aparelhos, sair. Uma tela só.
3. **Dados e backup:** onde ficam os dados, Drive, planilha espelho, exportar.
4. **Avisos:** quais avisos e em que horários.
5. **Aparência e idioma:** tema, idioma, nível das explicações, barra de baixo.
6. **Bancos e contas:** bancos e cartões, feriados, fita de cotações, chaves de cotação.
7. **Instalar o app:** um lugar só.

**As 10 configurações mais difíceis de achar hoje:**
1. Nível das explicações (fica no rodapé do menu)
2. PIN da conta
3. Aparelhos autorizados
4. Robô do banco
5. Chaves de cotação
6. Planilha espelho
7. Horário silencioso dos avisos
8. Barra de baixo do celular
9. Pessoas próximas
10. Idioma

---

## 4. Rodada 6: Segurança e aparelhos

- **Três caminhos, a mesma janela.** O ☁ do topo e Configurações → Segurança e aparelhos abrem a mesma janela (confirmado).
  É a única janela larga (96%, 2 colunas).
- **Os 5 blocos:**
  1. Seus dados: "tudo salvo na nuvem, protegido pelo seu PIN", com a data da última vez.
  2. PIN e digital.
  3. Seus aparelhos: no MoneyTRIO e em outros apps SolverONE.
  4. Robô do banco.
  5. Sair: tem "Sair e apagar a cópia deste aparelho" escondido em "Avançado".
- **Leigo não entende** "PIN da conta", "digital", "aprovação de aparelho novo", "robô autorizado". "Primeira vez" só é
  explicado dentro da ajuda do PIN.
- **PIN, digital, aparelho e bloquear aparecem em 6 lugares ou mais:**
  - Segurança
  - Configurações → Conta
  - "Entrar e compartilhar"
  - "Levar a carteira"
  - 📥 Família e segurança
  - ajuda do PIN
- **Avisos velhos:**
  - aparelho que "não aparece desde" uma data antiga;
  - aparelho de outro app "aprovado, mas nunca terminou de entrar".
- **Data do robô contradiz o 📥.** O robô diz "última entrega hoje", mas as linhas de Contas atrasadas no 📥 dizem "dados
  de 29/Nov · pode estar desatualizado".

**Para o desenho novo:**
- Uma tela "Segurança e aparelhos" só, em linguagem de leigo.
- Um único lugar para sair, para bloquear e para os aparelhos.
- Avisos de aparelho com data e uma ação clara ("tirar da lista"), que somem sozinhos.

---

## 5. Rodada 6: 📥 Pendências e telas de conferência

**Tamanho:**
- 13 grupos, 511 itens, selo "99+".
- Corpo de 8.292 px de altura numa janela de 686 px, ou seja, 12 telas de rolagem.
- 44 listas de escolha e 323 linhas com 6 grupos abertos.
- Nada separa urgente de rotina.
- Faltam os grupos Empresa (PJ) e Trabalho e renda.

| Grupo (contagem) | O que tem de errado |
|---|---|
| Declaração do IR (2) | ok; único em destaque |
| Conta vai ficar negativa (2) | o rótulo diz 2, mas abre uma lista de centenas de contas futuras, até o ano seguinte, cada uma com "Sai de: — a confirmar —" |
| Confirmar classificação (318) | mistura "reclassificar?" com 4 botões e "juntei 2 lançamentos iguais" (Desfazer / ok) |
| Contas atrasadas (38) | Custos diz 37; cada linha avisa que os dados estão parados há dias |
| Valores a receber (3) | valores no título do grupo; estorno × pedido misturados |
| Parece conta fixa (2) | repete o Painel ("Precisa da sua atenção") e o grupo de agendamentos dos Avisos |
| Comprovantes a conferir (57) | títulos "Outro · - ·" com campos vazios; 6 botões espremem o título em 4 linhas; janela com rolagem horizontal |
| Recibos esperando o cartão (14) | a mesma frase de ajuda repetida em cada linha |
| Documentos que o app pede (61) | Lançamentos diz "90 notas faltando"; há linhas duplicadas (mesmo profissional, mesma data) |
| Foi viagem? (1) | ok |
| Família e segurança (1) | duplica Configurações → Família ("Preparar a visão da família") |
| Dívidas e parcelas (2) | um item "visto" 4 anos atrás |
| Avisos do app (10) | 5 "parece um agendamento" repetem "Parece conta fixa"; dois pares são transferência entre contas próprias; 4 avisos de vencimento repetem a fita do topo e o Painel |

**Telas de conferência:**
- **Possíveis repetidos:** 215 pares, com lojas e datas sem relação entre si (falso positivo).
- **Comprovantes a conferir:** é o único número que bate com o 📥 (57 = 57).
- **Defeitos de layout:**
  - o formulário "Revisar" abre já rolado até o fim;
  - as opções de rádio aparecem como bolas enormes empilhadas acima do texto;
  - o ✕ fecha o "Revisar" e também o 📥.

**Proposta: 📥 com no máximo 5 grupos.**
1. **Urgente (vence ou é risco):** contas atrasadas; conta vai ficar negativa (só as de verdade).
2. **Conferir lançamentos:** classificação, repetidos, comprovantes, recibos. Com filtro e "confirmar vários".
3. **Falta documento:** notas que faltam, documentos que o app pede, relatório do IR.
4. **A receber e acompanhar:** valores a receber, dívidas e parcelas, contas fixas sugeridas.
5. **Avisos:** o que sobrar, viagem.

**O que sai do 📥:**
- "Prepare a parte da casa", que vai para Segurança.
- Avisos de vencimento que já estão na fita, no Painel ou em Custos (ficam num lugar só).
- Mensagens "ok, entendi" sobre coisas já feitas.
- "Precisa da sua atenção" do Painel, que vira atalho para o grupo Urgente.
- O aviso amarelo de Custos, que vira um link.

---

## 6. Rodada 6: cabeçalho, calendário e larguras

**Cabeçalho**
- **✨ IA:** janela de 434 px.
  - Pede para escolher o provedor e colar a chave, e mostra links dos provedores.
  - Mostra "o que sai daqui junto com a pergunta", um resumo com valores reais.
  - Tem uma caixa (desmarcada) para deixar a IA ver os nomes dos lançamentos.
  - No desenho novo, a IA passa pelo porteiro da plataforma, sem chave colada pela pessoa; aqui fica só o achado.
- **🔍 AssistONE:** 510 px, abas Esta tela | Tutorial | Começar | Buscar.
  - A altura muda a cada aba e desloca a fileira de abas.
  - O balão é da conversa ASSISTONE; aqui fica só o achado.
- **Seletor de apps:** 43%. Mostra Início, InvestifyONE e FiscalONE, cada um com uma frase.
- **☰:** só esconde e mostra o menu lateral.

**Calendário do rodapé**
- Ao clicar num dia abre a janela do dia (440 px) com:
  - contas pendentes;
  - o que foi lançado no dia;
  - aviso de feriado.
- O dia com lançamento tem um pontinho azul, mas:
  - não há legenda;
  - o pontinho não diferencia entrada, saída e pendente.
- "Dezembro 2026 ▾" não abre nada visível. Não há como escolher mês e ano direto.

**Larguras medidas (tela de 1476 px)**

| Janela | Largura | % |
|---|---|---|
| Ajuda do PIN, IA, Possíveis repetidos | ~430–434 | 29% |
| Calendário (dia), Revisar, Comprovantes | 440 | 30% |
| AssistONE | 510 | 35% |
| Seletor de apps | 629 | 43% |
| 📥 Pendências | 1078 | 73% |
| Telas cheias (Configurações, notas que faltam, Glossário) | ~1200 | 81% |
| Segurança e aparelhos | 1414 | 96% |

**Regra para o protótipo:**
- No celular, a janela é a tela inteira.
- No computador, cada tipo de janela tem uma largura própria:
  - formulário: ~560–720 px;
  - lista: larga, com filtro e busca;
  - confirmação: estreita.
- Nenhuma janela pode ter rolagem horizontal.

---

## 7. Rodada 7: InvestifyONE

| Tela | Achado principal | Nota | Veredito |
|---|---|---|---|
| Cabeçalho | ícones iguais aos do BudgetONE; a fita muda de conteúdo; o 📥 mostra o mesmo 99+ | – | MANTER, igual em todo lugar |
| Painel | 14 blocos, ~6 telas de altura, sem índice; patrimônio, dívidas, câmbio e "Mercado agora" repetem outras telas | 8 | MUDAR DE LUGAR / JUNTAR |
| Carteira, Investimentos | 46 ativos em 6 grupos; a tabela usa preços antigos do extrato (lucro ≈ 0), enquanto o bloco de cotações mostra outros; o caixa em dólar mostra "+467%" que é câmbio, não lucro; sem busca por texto | 7 | MUDAR |
| Carteira, Dívidas | "+ Dívida" só aparece depois de 5 telas de rolagem; formulário embutido com 15 campos | 6 | JUNTAR com Patrimônio |
| Carteira, Bens | vazio, mas imóvel e carro já existem no BudgetONE | 12 | JUNTAR com Patrimônio |
| Movimentações | só 56 linhas de "saldo inicial"; Documentação 0%; aportes de 12 meses muito menores que os do BudgetONE | 9 | JUNTAR com Carteira (aba "Histórico") |
| Mercado | 9 gráficos, moedas, indicadores, cripto, 38 preços; abrir já busca cotações | 12 | MANTER |
| Notícias | ~66 manchetes numa página, com lixo de RSS; a fita repete as manchetes | 10 | TIRAR (ou só o que é da carteira) |
| Prognóstico | 20 anos, 3 cenários; dá ordens em reais sem aviso de imposto nem "não é recomendação"; ignora dívidas; o aporte fica zerado por falta de salário | 12 | JUNTAR |
| Coach | 18 lições | 15 | JUNTAR com Glossário ("Aprender") |
| Glossário | 162 termos, com busca | 14 | JUNTAR com Coach |

**Dados repetidos entre apps:**
- patrimônio em 5–6 lugares, com 3 números diferentes;
- dívidas em 4 lugares;
- aportes com 3 números diferentes;
- salário em 4 lugares (só no InvestifyONE e no BudgetONE).

**O patrimônio mostrado é bruto:** não desconta as dívidas.

**Duas respostas para "quanto tempo a carteira dura":** a Projeção do BudgetONE e o Prognóstico.

**Proposta:**
- **Uma tela "Patrimônio" no app da família**, fonte única de:
  - patrimônio líquido (investimentos + bens − dívidas);
  - dívidas;
  - evolução;
  - "quanto tempo dura".
- **InvestifyONE vira área opcional** para quem investe:
  - Carteira, com o Histórico como aba;
  - Mercado;
  - Prognóstico.
- **"Aprender"** junta Coach e Glossário.
- **Notícias sai**, ou fica só com o que é da carteira.
- **Condição:** o BudgetONE e o InvestifyONE leem do mesmo lugar. Sem isso, os números continuam divergindo.

---

## 8. Rodada 8: FiscalONE

| Tela | Achado principal | Nota | Veredito |
|---|---|---|---|
| Painel | "A restituir R$ ●●●" sem base clara, ao lado de "Nenhum salário cadastrado" | 8 | JUNTAR (Imposto do ano) |
| Imposto do ano | os mesmos 4 números do Painel; tabelas de INSS e IRRF e data de vigência não aparecem (só o rodapé "tabelas de 2026"); diferenças de um mês para outro sem explicação | 8 | JUNTAR |
| PJ × CLT | usa o salário digitado, não o faturamento PJ nem o custo de contador que já estão no BudgetONE | 12 | MANTER como "Simulações" |
| Declarações | vazio, embora o 📥 diga que chegou uma declaração | 11 | JUNTAR (Documentos e deduções) |
| Restituição e processos | vazio | 13 | JUNTAR (Imposto do ano) |
| Documentos do IR | vazio; só chips de anos anteriores (as outras telas abrem no ano atual) | 10 | JUNTAR |
| Deduções | 6 telas de lista sem filtro nem busca; Saúde da faixa × Saúde do cartão e Educação do cartão × valor usado não batem; uma remessa em dólar marcada como dedutível; possíveis linhas duplicadas; não diz quais notas faltam; a faixa "Saúde ›" leva para tela escondida de outro app | 7 | JUNTAR e MUDAR |
| Cofre da empresa | vazio ("+ Cadastrar empresa"), embora o faturamento PJ e o DAS estejam no BudgetONE | 13 | JUNTAR |
| PJ | vazio; só manda abrir o Cofre | 11 | JUNTAR com Cofre |
| Salário | em 7 lugares ou mais, 3 deles no FiscalONE | 3/12 | um cadastro só |
| Jargão e ⓘ | ⓘ só em "Completa ou simplificada" e em PJ × CLT | 3/6 | MANTER o ⓘ e estender |
| Configurações | abas por app; "Compartilhadas: dois apps" (são três); o nível das explicações só aparece aqui; o rodapé de versão fica sobreposto ao título em Cofre e PJ | 9 | JUNTAR com as Configurações gerais |

**Proposta: área "Imposto" dentro do app da família (de 10 telas para 4).**
1. **Imposto do ano** (Painel + Imposto do ano + Restituição).
   - Um número no topo: a restituir ou a pagar, com a data da última atualização.
   - Avisa quando a conta é incompleta, por exemplo: "usa N meses de salário; não inclui o faturamento PJ".
   - Mostra completa × simplificada e o mês a mês.
   - "Restituição" só aparece quando há algo para acompanhar.
2. **Documentos e deduções** (Documentos do IR + Deduções + Declarações).
   - Um único lugar para enviar arquivos.
   - Lista por pessoa e por ano, com filtro, busca e "tem nota? sim/não".
   - A declaração importada aparece aqui, e o aviso do 📥 leva para cá.
3. **Minha empresa (PJ)** (Cofre + PJ).
   - Só aparece se houver faturamento PJ.
   - Já vem preenchida pelo que o app sabe, com DAS/DARF e contador.
4. **Simulações** (PJ × CLT): ferramenta avulsa.

**Regras que acompanham a proposta:**
- **Salário:** um cadastro só, na Renda do app da família; o imposto só lê.
- **Tabelas de INSS e IRRF:** aparecem com o ano de vigência.

---

## 9. A proposta do dono para o app novo (índice v3)

- **Um app da família** com a tela **Patrimônio** e a área **Imposto** (as 4 telas acima).
- **InvestifyONE** opcional, para quem investe: Carteira, Mercado e Prognóstico.
- **Aprender** = Coach + Glossário. **Notícias** só se forem filtradas pela carteira.
- **Salário num lugar só** (Renda).
- **Configurações** em 7 grupos por assunto; **📥** em 5 grupos com "Urgente" no topo.

---

## 10. Regras para o protótipo novo (somando as 8 rodadas e a pesquisa)

1. **Uma fonte por número.**
   - Patrimônio, custo do mês, aportes, salário e contagens de pendências são calculados num lugar e só lidos nos outros.
   - O mesmo número tem o mesmo valor em toda tela.
2. **Todo número de destaque diz de onde vem.** Toque no número → "como calculei", com período e o que ficou de fora.
3. **O tipo do lançamento decide se ele conta no orçamento** (lição do Sure). Lançamento sem grupo não distorce total
   nenhum.
4. **Patrimônio é líquido:** investimentos + bens − dívidas.
5. **Não pedir de novo o que o app já sabe.** Faturamento PJ, DAS, bens e declaração recebida preenchem as telas sozinhos.
   A pessoa só confirma.
6. **Organizar por assunto, não por app.** Uma tela de Segurança, um lugar para Instalar, um seletor de idioma.
7. **📥 curto:**
   - no máximo 5 grupos, com Urgente no topo;
   - o selo conta só o urgente;
   - listas grandes têm filtro, busca e "confirmar vários";
   - o que já está em outro lugar não entra.
8. **Automação antes de revisão manual.** Detectar repetido e conta fixa com critério melhor, para não gerar centenas de
   falsos positivos. Transferência entre contas próprias não vira pendência.
9. **Largura por tipo de janela** (seção 6). Celular em tela cheia; nenhuma rolagem horizontal; o ✕ fecha só a janela de
   cima.
10. **Ajuda igual em todo lugar:**
    - ⓘ em todo termo técnico;
    - nível das explicações num lugar só, visível;
    - Esc e clique fora fecham a ajuda;
    - nada de "ler mais" vazio.
11. **Linguagem de leigo:**
    - sem PBKDF2, OAuth, rss2json, push, "Cota";
    - sem textos de antes da nuvem;
    - sem papéis antigos.
12. **Painel curto, com índice.** Botões importantes (como "+ Dívida") no topo, não depois de 5 telas.
13. **Sugestão de dinheiro com aviso.** Prognóstico e simulações dizem "estimativa, não é recomendação" e falam de imposto.
14. **Navegação previsível.** Um link nunca leva para tela escondida de outra área. Abrir uma tela não dispara busca na
    internet sem a pessoa pedir.
15. **Calendário com legenda.** Mostra entrada, saída e pendente diferentes, e tem seletor de mês e ano.

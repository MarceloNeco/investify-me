# Prompt para o Claude no Chrome: mapear a navegação do BudgetONE

09/Dez/2026 · versão 1. Para o dono usar no Claude no Chrome, com o MoneyTRIO aberto e já logado.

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
   "Fechar", "✕" ou a tecla Esc.
2. Nunca clique em Salvar, Confirmar, Aplicar, Enviar, Excluir, Apagar, Remover, Juntar, Pagar, Marcar como pago, Importar,
   Desfazer, nem em nada que grave. Nunca digite em campo nenhum, a não ser na caixa de busca para ver as sugestões (e
   apague depois). Nunca marque nem desmarque caixas ou chaves (interruptores).
3. Botões PROIBIDOS (nem passe perto; só anote que existem e onde):
   - "Limpar e recarregar" · "Sair" / "Sair da conta" · "remover" (aparelho) · "Remover acesso" (robô) · "Tirar da lista"
   - "Trocar o PIN" · "Criar o PIN da conta" · "Bloquear agora" · a chave "Desbloquear com a digital neste aparelho" ·
     qualquer coisa de passkey, digital ou biometria ("cadastrar")
   - "Renomear" e "Nova categoria" (renomear junta categorias sem avisar) · "Desfazer importação" · "Carregar documento",
     enviar arquivo, colar print
   - "Sincronizar com o banco agora" (limite de 10 por dia) · "Buscar agora" · "Atualizar cotações" · "Perguntar à IA" ·
     qualquer botão de Google Drive, Planilha espelho, WhatsApp, Compartilhar, e-mail ou "Ver pedidos de acesso"
4. Se aparecer a tela "MoneyTRIO bloqueado", pedido de PIN, de digital ou qualquer janela do Windows ou do Chrome pedindo
   senha: PARE e me avise. Nunca digite PIN nem senha.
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
RODADA 2: BudgetONE → Painel e Lançamentos. Checklist:
1. Painel: todos os blocos de cima para baixo (números, gráficos, "Mês a mês", avisos), o que cada um mostra, se dá para
   clicar e aonde leva.
2. Painel: qual é o número principal da tela? Responde "quanto ainda dá para gastar" ou outra pergunta?
3. Lançamentos: a lista, as colunas, os filtros (todos), a busca, a ordenação, o resumo no topo, a paginação.
4. Lançamentos: abrir um lançamento (detalhe): o que mostra, os botões (só olhar), "Como pagou", origem (robô, arquivo,
   você), anexos, "dividir".
5. O botão de lançamento novo: onde fica, quantos existem no app (procure "+", "Novo", "Lançar"), o formulário (abrir e
   cancelar).
6. Seleção de vários lançamentos e ações em lote (só ver o menu, não aplicar).
7. "Carregar documento" / importar: onde fica e o que oferece (NÃO envie nada).
8. Desfazer importação / histórico de importações: onde fica (NÃO desfaça).
9. Como o app mostra transferência entre contas, pagamento de fatura e estorno na lista.
10. Tempo para abrir cada tela e se aparece "carregando" demorado.
```

## RODADA 3: Custos e Renda

```
RODADA 3: BudgetONE → Custos e Renda. Checklist:
1. Custos: todas as abas (ex.: Vencimentos, Gastos planejados, Acompanhamento, Assinaturas, Cartões/Faturas), o que cada
   uma mostra, filtros, botões.
2. Contas fixas / gastos planejados: como se cadastra uma conta fixa (abrir o formulário e cancelar), onde se vê o que
   está pago e o que falta.
3. Assinaturas: lista, avisos de "cobrou depois do fim".
4. Cartões e faturas: onde está a fatura do mês, a conferência da fatura com o PDF, as compras parceladas ("o que ainda
   vem").
5. Débito automático, "débito não caiu", agendamentos, boletos, seguros, veículos, saúde, consórcio, dívidas: onde fica
   cada um (pode estar em Custos, em Configurações ou no 📥). Anote todos os lugares em que cada conceito aparece.
6. Renda: abas e cartões (salários, vínculos, rendas, benefícios, "Nova renda", "+ Salário", "+ Vínculo"), o que cada
   botão abre (abrir e cancelar).
7. Holerite, Carteira de Trabalho, FGTS: onde se carrega cada um (NÃO carregue).
8. Categorias: em que telas dá para ver a lista de categorias e grupos? Dá para criar, renomear, juntar ou apagar? Onde?
   (NÃO altere).
9. Meios de pagamento: onde aparecem e se a lista é a mesma em todos os lugares.
10. Conceitos repetidos entre Custos, Renda e Configurações.
```

## RODADA 4: Fluxo, Projeção, Preços e RachAI

```
RODADA 4: BudgetONE → Fluxo, Projeção, Preços e RachAI. Checklist:
1. Fluxo: visões (por mês, por categoria, por grupo), gráficos, filtros, o que dá para clicar.
2. Fluxo: existe uma visão "de onde vem, para onde vai" o dinheiro (entradas por origem → gastos por grupo → sobra)?
   Como ela é hoje?
3. Projeção: o que projeta, até quando, de onde vêm os números ("previsto", saldo previsto, IPCA), filtros.
4. Quantos "previstos" ou "previsões" diferentes existem no app (Projeção, Painel, Custos, Saldo previsto)? Onde?
5. Preços: o que mostra (variação de preço, inflação da família, "salto de preço"), de onde vêm os dados.
6. Orçamento por categoria: onde fica, como se define o valor previsto (abrir e cancelar), alertas.
7. RachAI: o que é, telas, botões (abrir e cancelar). Viagens: onde aparecem.
8. Gráficos: legenda, cores, se dá para entender sem explicação.
9. "Mês a mês" e comparações com o mês anterior: onde aparecem.
10. Conceitos repetidos entre Fluxo, Projeção, Painel e Custos.
```

## RODADA 5: Configurações

```
RODADA 5: BudgetONE → Configurações (pelo ☰ e pelo menu do avatar: são a mesma tela?). Checklist:
1. As abas do topo (esperado: Compartilhadas, InvestifyONE, BudgetONE, FiscalONE): o que muda em cada uma.
2. Em CADA aba, liste TODOS os cartões de cima para baixo, com o título exato, o que tem dentro (abra os "Abrir" e as
   setas) e se está fechado ou aberto por padrão. Esperados, entre outros: Preferências, Segurança e aparelhos, Pessoas
   da família, Planilha espelho, Família no MoneyTRIO, Renomear categoria, Salário / Salários, Instalar o app (pode
   aparecer 2 vezes), Google Drive (pode aparecer 2 vezes), Entrar e compartilhar (biometria), Idioma, Conta, Avisos,
   chaves de API / cofre, versão, sigilo / termos, barra de baixo, fita, robô / Sincronizar com o banco.
3. Para cada cartão: duplicado de outro? Está na aba certa? Deveria estar perto da função que ele ajusta?
4. Os termos / "Onde ficam os dados": o que o texto diz e se bate com o rodapé do hub ("criptografados no seu aparelho
   antes de ir para a nuvem").
5. Idioma: onde se troca e quais aparecem (PT, EN, ES).
6. Qualquer coisa sobre Supabase, banco de dados, nuvem, endereço ou chave: anote o caminho exato.
7. Chaves de IA / cofre: onde ficam (NÃO abra o conteúdo, NÃO copie chave nenhuma).
8. Quantos cartões no total, por aba, e quanto precisa rolar.
9. Ordem lógica: proponha em 5 a 8 grupos como reorganizaria tudo (ex.: Conta e segurança, Família, Bancos e robô,
   Categorias e regras, Aparência e idioma, Dados e backup, Sobre).
10. Os 10 ajustes mais difíceis de achar.
```

## RODADA 6: Segurança e aparelhos, e a caixa 📥

```
RODADA 6: Segurança e aparelhos, e a caixa de entrada 📥. Checklist:
1. Segurança e aparelhos (pelo ☁ ou pelo avatar → "Dados salvos"): os cartões Seus dados, PIN e digital, Seus aparelhos,
   Robô do banco, Sair, e cada "Avançado" (abra só os "Avançado" e "Ver detalhes"). NÃO clique em nenhum botão de dentro.
2. Liste o que cada cartão explica e se um leigo entenderia (PIN da conta × PIN do aparelho, aprovação de aparelho novo,
   "Primeira vez", robô autorizado).
3. Quantos lugares diferentes do app falam de PIN, digital, biometria ou aparelho? Liste todos.
4. 📥 Caixa de entrada: abra, liste TODOS os grupos e o contador de cada um, na ordem.
5. Para cada grupo do 📥: o que pede para a pessoa fazer, se dá para entender, e se o mesmo assunto também aparece em outra
   tela (duplicado de).
6. O contador do 📥 (ex.: 99+): o que soma? Diz quanto é urgente?
7. Filtros e abas do 📥.
8. Abrir 3 itens de grupos diferentes (só ver, cancelar): o que cada um pede.
9. Avisos espalhados fora do 📥 (fita do topo, avisos no canto, Painel): repetem o 📥?
10. Proposta: como agruparia o 📥 em no máximo 5 grupos.
```

---

## Depois das 6 rodadas

Cole os 6 relatórios na conversa do MoneyTRIO no Claude Code. Ela junta tudo num mapa só da navegação de hoje, com a
lista de duplicidades e uma proposta de navegação nova, usando o que a pesquisa do Sure e do mercado mostrou.

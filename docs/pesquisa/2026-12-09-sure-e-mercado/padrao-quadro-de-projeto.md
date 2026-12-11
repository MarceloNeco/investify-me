# Padrão "Quadro de projeto" · versão 3 (rascunho para virar diretriz)

Origem: o quadro do MoneyTRIO novo (11/Dez/2026). O dono gostou da estrutura e decidiu que ela vira padrão.
Versão 2 (11/Dez/2026): junta a revisão do GuardiONE (Ponte, 11/Dez: 5 pontos e 2 ajustes) e vem com o pedido
para CRIAR o quadro, porque a versão 1, sozinha, só gerou pareceres.
Versão 3 (11/Dez/2026): junta os três acréscimos da conversa de Diretrizes (RootifyONE): a página 0 "Para que
serve", quando o quadro é obrigatório, e nenhum dado de hoje some sem destino.
Nada aqui muda a diretriz master: quem escreve a diretriz é a conversa de diretrizes.
A versão 1 e o pedido específico do LinkONE estão no histórico deste arquivo (commit 6ed2e2b); a versão 2, no commit 8029f66.

Um texto só, para colar na conversa de cada app:

```text
PEDIDO: CRIE O QUADRO DE PROJETO DESTE APP
(padrão SolverONE "Quadro de projeto", versão 3, 11/Dez/2026)

Isto é um pedido para FAZER, não para opinar. Quero o quadro de projeto do app desta conversa, criado agora,
seguindo o padrão que está logo abaixo. Se você tiver sugestão para o padrão, escreva na Ponte para a conversa
de Diretrizes e crie o quadro assim mesmo.

O QUE ENTREGAR
1. O quadro (no Claude: artefato do tipo Quadro/Whiteboard, com páginas), com:
   0 · Para que serve, 1 · Esquema de dados (índice + páginas com letra), 2 · Fluxo de dados,
   3 · Telas (protótipo).
2. A fonte do quadro na pasta docs/quadro-de-projeto/ do repositório do app (um arquivo por página, com os
   mesmos nomes), numa branch sua. É só documento.
3. No fim, uma resposta curta: o link do quadro, o que há em cada página, o que ficou faltando e as perguntas
   que dependem de mim.

COMO FAZER
- Leia primeiro o que existe: código, banco (só consulta de leitura), documentos e protótipos.
- Use os nomes reais do que existe. Não invente tabela, campo nem tela.
- Se o app já existe e não há mudança grande em estudo, o quadro retrata o app de hoje: a coluna "Situação"
  fica "fica como está", e o que você achar errado entra como proposta sua, marcada como proposta.
- App grande: entregue nesta ordem e diga no índice o que falta: página 0, índice, mapa das chaves, páginas das
  tabelas principais, fluxo, telas. A primeira entrega sai nesta conversa, não em promessa.
- Em Telas (protótipo), liste o protótipo principal e TODOS os pedaços de validação que já existem.
- Meu "pode" neste pedido vale para duas coisas: criar o quadro e gravar a pasta docs/quadro-de-projeto/ numa
  branch (sem juntar na main antes de falar comigo). Fora isso é só leitura: não mude código, banco nem nada
  que esteja no ar.
- Português simples, respostas curtas; eu não sou desenvolvedor. Nenhuma senha, chave ou token. Só dados
  fictícios nos exemplos.
- Quando terminar, escreva uma linha na Ponte dizendo que o quadro do app existe e onde está.

Exemplo pronto (se você conseguir abrir): o quadro do MoneyTRIO,
https://claude.ai/artifact/U3MJZpYxZ2jQkirE3Qecg2

======================================================================================================
PADRÃO "QUADRO DE PROJETO" DA SOLVERONE · versão 3 (11/Dez/2026)

PARA QUE SERVE
Um lugar só, que uma pessoa consegue navegar (o dono não é desenvolvedor), onde se decide um app novo ou uma
mudança grande ANTES de construir, e onde se enxerga um app que já existe. O dono revisa, comenta e aprova ali.

QUANDO O QUADRO É OBRIGATÓRIO
   - App novo.
   - Mudança que cria ou muda várias tabelas, ou um fluxo inteiro.
   - Quando o dono pede o quadro de um app que já existe.
   Mudança pequena não passa pelo quadro: vai direto para a ficha em docs/specs.

1. A ORDEM DO TRABALHO (sempre a mesma)
   0 · Para que serve  →  1 · Esquema de dados  →  2 · Fluxo de dados  →  3 · Telas (protótipo)  →  4 · Construir
   - Não se começa pelo fim: primeiro para que o app serve, depois o que ele guarda, depois o caminho do dado,
     depois as telas.
   - Só se constrói depois da revisão (item 9) e do "pode" do dono.
   - O menu de páginas e a numeração seguem essa ordem.
   - No alto do índice há uma faixa com os passos e a marca "estamos aqui" no passo atual.

2. AS PÁGINAS
   Páginas de topo (com número):
     0 · Para que serve (curta, antes do esquema): para que o app serve, para quem, o que ele precisa fazer
         e o que fica de fora
     1 · Esquema de dados: índice
     2 · Fluxo de dados (depois do esquema)
     3 · Telas (protótipo)
   Páginas filhas do esquema (com letra, nesta ordem):
     A · Mapa das chaves (só as chaves de cada tabela e as linhas entre elas)
     B, C, D… · Uma página por tabela principal, ou por grupo pequeno de tabelas que andam juntas
     … · Campos que toda tabela deveria ter
     … · Escondido no código (o que hoje é regra ou lista dentro do código e deveria ser dado)
     … · Ideias de fora (o que vale aproveitar de outros produtos; ideia, nunca cópia)
     … · Revisão (quem revisou, quando, o que achou e o que foi corrigido; item 9)
     últimas · Consulta: como o app é hoje (fatos, com a versão), para comparar com a proposta
   Página pequena: cabe numa tela larga. Material grande é dividido em páginas, nunca numa página gigante.

3. O ÍNDICE (página 1)
   - Faixa "A ordem do trabalho".
   - Título e um parágrafo: o que é o quadro e em que pé está (quantas tabelas, quantas perguntas em aberto,
     se já foi revisado, o que já tem o "pode" do dono).
   - Legenda das cores.
   - Um cartão por página, a começar pela página 0, com uma linha dizendo o que há nela.
   - Lista de todas as tabelas de A a Z, com a página onde cada uma está.
   - Toda página tem, no alto, o link de volta "← Índice".

4. PÁGINA DE TABELA
   - Título e uma frase dizendo o que a tabela é.
   - Duas linhas no alto, antes dos campos:
       Tamanho: quantas linhas hoje e quantas em 3 anos (número; se for estimativa, dizer que é).
       Acesso: quem pode ver e quem pode mudar.
   - Tabela de 5 colunas:
       Campo | O que guarda | Dado de pessoa? (sim/não) | Como é hoje (fato, com o nome no código) | Situação (proposta)
   - No máximo 4 cores, sempre com o texto escrito junto (nunca só a cor) e com legenda:
       fica como está · hoje em mais de um lugar: vira um só · falta hoje, ou está escondido no código · sai
   - Campo ou tabela marcado "sai" ou "vira um só" diz para onde vai o dado que as pessoas já têm ali.
   - No fim, "Perguntas em aberto": numeradas, cada uma com "como é hoje × o que proponho" e a recomendação.
     O dono decide; pergunta só o que for decisão dele.

5. MAPA DAS CHAVES
   - Um cartão por tabela, mostrando só as chaves.
   - O id leva o nome da tabela: "id da pessoa", "id do cartão", "id da conta" (nunca só "id").
   - O campo que aponta para outra tabela usa o mesmo nome, com seta: "id da conta →".
   - Quando há papel, vai entre parênteses: "id da pessoa (quem pagou) →".
   - Uma linha sai da chave e chega no id da tabela apontada. Uma nota "Como ler" explica isso em 3 linhas.
   - Os mesmos nomes valem nas páginas de tabela, no fluxo e nas telas.

6. FLUXO DE DADOS (página 2)
   - O caminho de um dado, da esquerda para a direita: por onde entra (cada porta de entrada), o que o app faz
     com ele, onde fica guardado (as tabelas do esquema, com os mesmos nomes) e onde aparece (as telas).
   - Para cada tela, uma linha: o que ela busca, com qual filtro e quantas linhas no máximo de cada vez.
     Nenhuma tela busca a tabela inteira.
   - Só é fechado depois do esquema.

7. TELAS (PROTÓTIPO) (página 3): É UMA GALERIA, NÃO UM LINK SÓ
   - "Protótipo principal": o cartão que abre o protótipo inteiro, em outra aba.
   - "Em validação": um cartão para cada pedaço que está sendo testado (ex.: "Adicionar uma categoria").
     Cada cartão diz: o que estamos validando (a pergunta), a data, a situação e abre o pedaço em outra aba.
   - Situações: em validação · aprovado · descartado.
       Aprovado: entra no protótipo principal e o cartão vai para "Já decidido", com a data.
       Descartado: vai para "Descartado", com o motivo em uma linha.
     Nada some do quadro: o histórico das validações fica visível.
   - Uma tabela curta "O que há no protótipo hoje" (grupos de telas e quantas são).

8. COMO ESCREVER
   - Português simples, frases inteiras, sem sigla nem "código cifrado". Explicar pelo que aparece na tela.
   - Separar FATO (como é hoje) de PROPOSTA. Tudo é proposta até o dono aprovar.
   - Nenhuma função atual pode sumir sem estar escrito para onde foi.
   - Nenhum dado de hoje some sem estar escrito para onde vai.
   - Só dados fictícios nos exemplos. Nenhuma senha, chave ou token, em lugar nenhum.
   - Nunca reconstruir o quadro do zero: mudar só o que mudou e dizer ao dono o que mudou e em qual página.
   - O dono comenta no próprio quadro; cada comentário é respondido ali.

9. REVISÃO E APROVAÇÃO
   - Antes do "pode" do dono, o quadro passa por uma revisão de quem NÃO o escreveu (outra conversa ou o
     GuardiONE). Ela confere o que o dono não tem como conferir: tamanho das tabelas, chaves, acesso, dado de
     pessoa e o que cada tela busca. O resultado fica escrito na página "Revisão" do próprio quadro.
   - Depois do "pode": a página aprovada fica congelada, com a data, e vira uma ficha em docs/specs do
     repositório, com critérios de aceite. Daí em diante vale a ficha; não existem duas fontes da verdade.

10. ONDE MORA
   - A fonte do quadro fica no repositório do app, em docs/quadro-de-projeto/ (um arquivo por página).
   - O quadro no Claude é a vitrine: é onde o dono lê e comenta. Se os dois diferirem, vale o repositório, e a
     vitrine é corrigida.

11. O QUE MUDA DE APP PARA APP
   Só o conteúdo e a quantidade de páginas com letra. A ordem, os números, a página 0, o índice, a legenda,
   o formato das páginas de tabela, a regra dos nomes dos ids e a galeria de telas são iguais. O que não se
   aplica ao app hoje aparece como "não aplicável hoje", com o motivo em uma linha.

12. ESTÁ PRONTO QUANDO
   [ ] o menu está na ordem 0, 1, 2, 3 e as filhas em ordem de letra
   [ ] a página 0 diz para que o app serve, para quem, o que precisa fazer e o que fica de fora
   [ ] o índice tem a faixa da ordem, a legenda, um cartão por página e a lista de A a Z
   [ ] toda página tem o link de volta e cabe numa tela
   [ ] nenhum campo chama só "id"
   [ ] toda tabela diz o tamanho (hoje e em 3 anos) e quem pode ver e mudar
   [ ] todo campo diz se é dado de pessoa
   [ ] toda tabela separa "como é hoje" de "proposta", e toda cor tem o texto junto
   [ ] nenhum dado de hoje some sem destino escrito
   [ ] toda pergunta em aberto tem recomendação
   [ ] o fluxo diz, para cada tela, o que busca, com qual filtro e o máximo de linhas
   [ ] a página 3 lista o protótipo principal e todos os pedaços em validação, com situação e data
   [ ] a fonte está em docs/quadro-de-projeto/ e bate com o quadro
   [ ] a página "Revisão" tem o resultado de quem não escreveu o quadro (antes do "pode")
```

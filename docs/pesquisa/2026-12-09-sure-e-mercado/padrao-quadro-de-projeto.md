# Padrão "Quadro de projeto" (rascunho para virar diretriz)

Origem: o quadro do MoneyTRIO novo (11/Dez/2026). O dono gostou da estrutura e quer que ela vire padrão nos outros apps.
Este arquivo tem dois textos para copiar: o padrão genérico e o pedido para a conversa do LinkONE.
Nada aqui muda a diretriz master: quem decide se vira diretriz é a conversa de diretrizes.

---

## Texto 1 · O padrão (genérico, serve para qualquer app)

```text
PADRÃO "QUADRO DE PROJETO" DA SOLVERONE (rascunho, 11/Dez/2026)

PARA QUE SERVE
Um lugar só, que uma pessoa consegue navegar (o dono não é desenvolvedor), onde se decide um app novo ou uma
mudança grande ANTES de construir. O dono revisa, comenta e aprova ali. É um quadro com páginas (no Claude:
artefato do tipo Quadro/Whiteboard; se a ferramenta não existir, um documento com índice e páginas, na mesma ordem).

1. A ORDEM DO TRABALHO (sempre a mesma)
   1 · Esquema de dados  →  2 · Fluxo de dados  →  3 · Telas (protótipo)  →  4 · Construir
   - Não se começa pelo fim: primeiro o que o app guarda, depois o caminho do dado, depois as telas.
   - Só se constrói depois do "pode" do dono.
   - O menu de páginas e a numeração seguem essa ordem.
   - No alto do índice há uma faixa com os quatro passos e a marca "estamos aqui" no passo atual.

2. AS PÁGINAS
   Páginas de topo (com número):
     1 · Esquema de dados: índice (comece por aqui)
     2 · Fluxo de dados (depois do esquema)
     3 · Telas (protótipo)
   Páginas filhas do esquema (com letra, nesta ordem):
     A · Mapa das chaves (só as chaves de cada tabela e as linhas entre elas)
     B, C, D… · Uma página por tabela principal, ou por grupo pequeno de tabelas que andam juntas
     … · Campos que toda tabela deveria ter
     … · Escondido no código (o que hoje é regra ou lista dentro do código e deveria ser dado)
     … · Ideias de fora (o que vale aproveitar de outros produtos; ideia, nunca cópia)
     últimas · Consulta: como o app é hoje (fatos, com a versão), para comparar com a proposta
   Página pequena: cabe numa tela larga. Material grande é dividido em páginas, nunca numa página gigante.

3. O ÍNDICE (página 1)
   - Faixa "A ordem do trabalho".
   - Título, um parágrafo dizendo o que é o quadro e em que pé está (quantas tabelas, quantas perguntas em aberto).
   - Legenda das cores.
   - Um cartão por página, com uma linha dizendo o que há nela.
   - Lista de todas as tabelas de A a Z, com a página onde cada uma está.
   - Toda página tem, no alto, o link de volta "← Índice".

4. PÁGINA DE TABELA
   - Título, uma frase dizendo o que a tabela é.
   - Tabela de 4 colunas: Campo | O que guarda | Como é hoje (fato, com o nome no código) | Situação (proposta).
   - No máximo 4 cores, sempre com legenda:
       fica como está · hoje em mais de um lugar: vira um só · falta hoje, ou está escondido no código · sai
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
   O caminho de um dado, da esquerda para a direita: por onde entra (cada porta de entrada), o que o app faz
   com ele, onde fica guardado (as tabelas do esquema, com os mesmos nomes) e onde aparece (as telas).
   Só é fechado depois do esquema.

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
   - Separar FATO (como é hoje) de PROPOSTA. Tudo é proposta até o dono aprovar; aprovado ganha a data.
   - Nenhuma função atual pode sumir sem estar escrito para onde foi.
   - Só dados fictícios nos exemplos. Nenhuma senha, chave ou token, em lugar nenhum.
   - Nunca reconstruir o quadro do zero: mudar só o que mudou e dizer ao dono o que mudou e em qual página.
   - O dono comenta no próprio quadro; cada comentário é respondido ali.

9. O QUE MUDA DE APP PARA APP
   Só o conteúdo e a quantidade de páginas com letra. A ordem, os números, o índice, a legenda, o formato das
   páginas de tabela, a regra dos nomes dos ids e a galeria de telas são iguais. O que não se aplica ao app
   hoje aparece como "não aplicável hoje", com o motivo em uma linha.

10. ESTÁ PRONTO QUANDO
   [ ] o menu está na ordem 1, 2, 3 e as filhas em ordem de letra
   [ ] o índice tem a faixa da ordem, a legenda, um cartão por página e a lista de A a Z
   [ ] toda página tem o link de volta e cabe numa tela
   [ ] nenhum campo chama só "id"
   [ ] toda tabela separa "como é hoje" de "proposta"
   [ ] toda pergunta em aberto tem recomendação
   [ ] a página 3 lista o protótipo principal e todos os pedaços em validação, com situação e data
```

---

## Texto 2 · Pedido para a conversa do LinkONE (colar junto com o Texto 1)

```text
Quero o "quadro de projeto" do LinkONE no mesmo padrão que aprovei no MoneyTRIO novo. O padrão está logo
abaixo deste pedido (PADRÃO "QUADRO DE PROJETO" DA SOLVERONE). Siga a estrutura inteira; só o conteúdo muda.

O QUE EU QUERO
1. Um quadro com: 1 · Esquema de dados (índice + páginas com letra), 2 · Fluxo de dados, 3 · Telas (protótipo).
2. No esquema: o que o LinkONE guarda hoje e a sua proposta, tabela por tabela, com o mapa das chaves.
   No LinkONE isso inclui o que é próprio de um hub de IA: provedores e modelos, quem pode usar o quê,
   pedidos e respostas, consumo de tokens e custo, limites, filas, registros de erro. Use os nomes reais
   do que existe; não invente tabela.
3. No fluxo: o caminho de um pedido de IA, do app que pede até a resposta e o registro do custo.
4. Em Telas (protótipo): a galeria. O LinkONE tem vários pedaços em validação: liste TODOS os protótipos e
   pedaços que já existem, cada um com o que valida, a data e a situação (em validação, aprovado, descartado).
   Daqui em diante, todo pedaço novo gerado para validar uma ideia entra nessa página.

COMO FAZER
- Antes de montar, leia o que já existe do LinkONE (código, banco, documentos, protótipos) e me responda em
  poucas linhas: o que entendeu, quais páginas pretende criar e o que não achou. Espere o meu "pode".
- Depois monte o quadro, me mande o link e diga, em uma lista curta, o que há em cada página.
- Marque o que é fato de hoje e o que é proposta sua. Nada está aprovado até eu dizer.
- Só leitura: não mude código, banco nem nada que esteja no ar por causa deste quadro.
- Português simples, respostas curtas; eu não sou desenvolvedor. Nenhum segredo e só dados fictícios.

Exemplo pronto (se você conseguir abrir): o quadro do MoneyTRIO,
https://claude.ai/artifact/U3MJZpYxZ2jQkirE3Qecg2
```

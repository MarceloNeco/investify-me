# MoneyTRIO — como o app é feito por dentro

Versão do documento: 3.6 · Outubro de 2026

Este arquivo é para quem for mexer no código depois — inclusive uma IA
a quem você peça "muda tal coisa no MoneyTRIO". Leia as três primeiras
seções antes de tocar em qualquer arquivo.

---

## 1. Em uma frase

O MoneyTRIO é um site estático: só HTML, CSS e JavaScript escritos à
mão. Não usa React, nem Vue, nem nenhuma biblioteca de tela. Não tem
servidor, não tem banco de dados, não tem build obrigatório para
funcionar — se você abrir `index.html` direto no navegador, ele roda.

Os dados ficam no navegador de quem usa. Nada é enviado para lugar
nenhum, exceto quando a própria pessoa liga uma função que precisa de
internet (cotação, notícia, IA, Google Drive).

---

## 2. O que NÃO mexer

| Nunca | Por quê |
|---|---|
| Não suba `MoneyTRIO-local.html` no GitHub | é a carteira aberta, sem senha |
| Não suba `NAO-SUBIR-NO-GITHUB-backup-carteira.json` | mesma coisa, em texto puro |
| Não escreva chave de API em nenhum arquivo do projeto | o repositório é público |
| Não escreva senha de e-mail nem chave secreta em arquivo nenhum | idem |
| Não traduza o que a pessoa digitou | nome de categoria, de fundo, de pessoa, descrição de lançamento — ver §6 |
| Não troque `esc()` por concatenação direta ao montar HTML | é o que segura XSS |
| Não use `<a href="' + link + '">` com link de fora | use `urlSegura(link)` — ver §8 |
| Não suba foto de comprovante, cupom ou documento (nem pasta de testes com fotos) | tem CNPJ, final de cartão, nome de loja, valor — dado pessoal; as fotos de teste ficam fora do repositório |
| Não mande a foto de um comprovante para fora do aparelho sem a pessoa ligar isso | a IA só recebe a foto com a chavinha "Ler com a IA" ligada ou pelo botão "Tentar com a IA"; a busca pelo CNPJ manda só os 14 números |

**Vão para o GitHub exatamente 7 arquivos e uma pasta:**
`index.html`, `manifest.json`, `sw.js`, `icone-192.png`, `icone-512.png`,
`recursos.js` e `recursos-do-app.json` (os interruptores do RootifyONE, §15)
a pasta `leitor/` (o motor do Leitor OCR, copiado sem alterar; `leitor/tesseract/` tem o Tesseract e o português, uns 9 MB,
usados pelo cartão por foto E pelo leitor de comprovantes, uma cópia só) e a pasta `assets/ocr/` (só ZXing e jsQR). Mais nada.

---

## 3. Os dois arquivos que a pessoa recebe

| Arquivo | O que tem dentro | Onde vive |
|---|---|---|
| `index.html` | app inteiro, **sem dado pessoal nenhum** (desde a 3.28, 03/Nov/2026, a carteira cifrada embutida saiu: a senha dela tinha vazado neste repositório em 18/Set/2026 e ainda abria a carteira). O código que lê uma carteira embutida continua, sem uso. Os dados reais vão para a nuvem trancada (`PLANO-SUPABASE-MoneyTRIO.md`) | vai para o GitHub, é o site |
| `MoneyTRIO-local.html` | app inteiro + carteira **aberta** (gzip em base64), abre sem senha | fica só no computador dele |

Os dois são gerados pelo mesmo script a partir da mesma pasta de código
(§4). O que muda é só o bloco da carteira no fim do arquivo e o fato de
que a versão local não liga o `manifest.json`.

---

## 4. Onde o código mora e como vira um arquivo só

```
investify-me/
  index.html              ← o esqueleto: <head>, topo, menus, modais, <script src=...>
  assets/css/style.css    ← todo o visual, um arquivo só
  assets/js/*.js          ← 40 arquivos, carregados na ordem que está no index.html
  pwa/                    ← manifest.json, sw.js, icone-192.png, icone-512.png
gerar/
  gerar-arquivo-unico.py  ← junta tudo num HTML só
entrega3/                 ← o resultado: index.html, MoneyTRIO-local.html e os 4 do PWA
```

Para gerar:

```
python3 gerar/gerar-arquivo-unico.py
```

O script lê `index.html`, troca cada `<script src=...>` e o `<link
rel=stylesheet>` pelo conteúdo do arquivo, gruda a carteira no fim e
escreve os dois HTML em `entrega3/`. Ele também copia os 4 arquivos do
PWA e confere que não sobrou nenhuma referência externa.

**A ordem dos `<script>` no `index.html` importa.** Vários arquivos
definem `const` no topo (por exemplo `esc` e `urlSegura` em
`graficos.js`), e `const` em JavaScript não pode ser usado antes da
linha que o define. Se você criar um arquivo novo, ponha a tag `<script>`
dele **depois** dos que ele usa e **antes** de `app.js`.

---

## 5. O que cada arquivo faz

### Base (carregados primeiro)

| Arquivo | Responsabilidade |
|---|---|
| `idioma.js` | dicionário de rótulos curtos `t('chave')`, `I18n.definir('pt'\|'en')`, formato de data e de dinheiro |
| `frases.js` | dicionário de frases inteiras PT→EN e o `Verter` (§6) |
| `catalogo.js` | lista de ativos conhecidos (nome, tipo, moeda) para completar o que a pessoa digita |
| `glossario.js` | 137 verbetes, cada um com texto próprio em iniciante / médio / expert, em PT e EN |
| `coach-conteudo.js` | 18 aulas do Coach, mesma estrutura de níveis e idiomas |
| `limites.js` | teto de consultas por minuto e por dia de cada provedor de cotação |
| `armazenamento.js` | `Store` (o estado inteiro), gravação no navegador, backup em arquivo, cookie, Google Drive, `Cripto` e `Cofre` (as chaves de API) |

### Dados que vêm de fora

| Arquivo | Responsabilidade |
|---|---|
| `mercado.js` | cotação: brapi (B3), Twelve Data / Finnhub / Alpha Vantage (EUA), CoinGecko (cripto), AwesomeAPI (câmbio) |
| `historico.js` | série histórica de preço, para os gráficos de evolução |
| `noticias.js` | manchetes por RSS, através do serviço rss2json |
| `ia.js` | o botão ✨ IA: cofre de chave compartilhado, adaptadores Gemini / OpenAI / Anthropic. Cada adaptador tem `perguntar` e `testar` (a chave é testada ao colar: recusada não salva; "falta permissão" e "sem cota" contam como válida). Se a IA escolhida falhar por cota, crédito ou chave recusada, `IA.perguntar` espera 3 s e tenta a próxima com chave, na ordem da lista, avisando na tela |

### Cálculo (não desenham nada)

| Arquivo | Responsabilidade |
|---|---|
| `gastos.js` | agregação dos lançamentos do BudgetONE: por mês, por categoria, custo real, custo fixo |
| `recorrentes.js` | compromissos que se repetem, feriados nacionais, serviço por visita (a diarista), reajuste com data |
| `orcamento.js` | limite por categoria e quanto já foi gasto |
| `rentabilidade.js` | XIRR (retorno do bolso) e TWR (retorno da estratégia) |
| `movimentos.js` | entradas e saídas da carteira |
| `perfil.js` | perguntas de perfil e o que elas mudam nas sugestões |
| `servicos.js` | catálogo de assinaturas e serviços recorrentes |
| `contas.js` | contas de acesso: apelido, senha (PBKDF2), código de recuperação |
| `acesso.js` | níveis de acesso, o portão `Acesso.pode()` e os anúncios |
| `notificacoes.js` | avisos, horário silencioso, registro do service worker |
| `bancos.js` | lista pronta de bancos e bandeiras, cadastro de banco e cartão, fatura do cartão, leitura da forma de pagamento num texto |
| `salario.js` | tabelas de INSS e IRRF (com a data de vigência), bruto↔líquido e comparação PJ × CLT |
| `beneficios.js` | `Beneficios`: vale-alimentação, VT, plano de saúde etc. pendurados num salário (`salarioId` obrigatório; acabou o salário, acabam juntos). Modo `renda` vira um `Recorrente` de entrada (`ben` = id); `referencia` e `desconto` são só registro. `lerExtrato` lê a foto do extrato do vale. `Desloc`: lugares (com coordenadas do Nominatim), trajetos e a estimativa mensal de combustível, pedágio, app e transporte público; `lancarComoFixo` grava `Recorrente`s com `desloc`. Atrás da flag `deslocamentos` (`Flags.ligada`) |
| `voz.js` | ler em voz alta e ditar; entende número falado por extenso |

### Entrada de dados

| Arquivo | Responsabilidade |
|---|---|
| `importar.js` | leitura de extrato e de planilha, reconhecimento de colunas |
| `planilha.js` | leitura de `.xlsx` e `.csv` |
| `pdf-texto.js` | texto de dentro de PDF |
| `ocr.js` | `Ocr`: carregar o Tesseract (de `leitor/tesseract/` desde a 3.65, do arquivo embutido ou da CDN, nesta ordem) e ler texto cru; `CupomTexto`: entender o texto de um cupom brasileiro (total, data, CNPJ, itens, forma de pagamento e cartão) |
| `leitor.js` | `Leitor`: **o motor de leitura de fotos**, portado do app Leitor OCR (`MarceloNeco/leitor-ocr`, v0.6.0) sem mexer na lógica dele. Endireita a foto (`estimateAngles`), acha o papel ou vários papéis (`findPapers`), lê até 4 vezes de jeitos diferentes e só afirma o **valor quando duas leituras concordam** (`agreedValue`); senão devolve candidatos. Lê QR code e código de barras (ZXing + jsQR). É UM motor para os três apps: BudgetONE (Escanear), InvestifyONE (Ler comprovante), TaxONE (Documentos do IR, via `DocIR.textoDe`). O que é nosso está marcado `(MoneyTRIO)`: `enquadrar` (foto de celular de 12 MP é recortada no bloco de texto e reduzida a 1600 px antes de tudo — é o que tira a leitura de minutos para segundos); o **sinal do ângulo invertido** (`base = -tilt[0]`: o motor original girava para o lado errado); a ordem pela inclinação (foto reta → duas leituras do quadro inteiro, cru e preparado como nos documentos do IR, que acertam o valor em negrito que o ajuste local do motor clareava; foto torta de 8° a 45° → direto para o motor, que endireita); `nomePeloCnpj` (nome oficial na BrasilAPI quando o CNPJ confere pelo dígito; só os 14 números saem); e `paraCupom`, que traduz o resultado para o formato que a tela já entendia. **Leitura pela IA** (`IA.lerFoto` + `perguntarFoto` em cada provedor + `cupomDaIA`): a foto só sai do aparelho com a chavinha "Ler com a IA" ligada (`ST.config.leitorIA`) ou pelo botão "Tentar com a IA" de um cartão; vai reduzida, a resposta é JSON e cada campo é conferido antes de entrar |
| `fundo.js` | `Fundo`: trabalho demorado que não morre ao sair da tela (§13). `comecar/passo/terminar/limpar`; segura a tela acesa (Wake Lock), arma o aviso de fechar/recarregar e mostra a pílula `#fundoPill` que leva de volta ao resultado |
| `camera.js`, `camera-ui.js` | a tela de escanear (`abrirEscanear`, `lerArquivosEscaneados`, cartões de resultado com os candidatos de valor) e `Camera`: entender QR da NFC-e, chave de 44 dígitos e código de boleto |

### Tela

| Arquivo | Responsabilidade |
|---|---|
| `app.js` | o coração: `render()`, todas as telas do InvestifyONE, Configurações, e o despachante de cliques |
| `budget-ui.js` | telas do BudgetONE e o hub dos três apps |
| `custos-ui.js` | tela de custos e compromissos |
| `acesso-ui.js` | porta de entrada, cartão da conta, painel do administrador |
| `servicos-ui.js` | tela de assinaturas |
| `bancos-ui.js` | bloco de bancos e cartões nas Configurações, e os dois formulários |
| `salario-ui.js` | as duas abas do salário: bruto→líquido e PJ × CLT |
| `graficos.js` | gráficos em SVG puro, e os utilitários `esc()` e `urlSegura()` |
| `calendario.js` | o calendário do BudgetONE |
| `fita-budget.js` | a fita que corre no topo |
| `barra-baixo.js` | escolha de quais botões ficam fixos no rodapé do celular |
| `wizard.js` | o passo a passo de primeiro uso |
| `assist.js` | a central de ajuda (`Assist`: ajuda desta tela, tutorial, "começar", busca) e o **AssistONE** (`AssistOne`): o personagem redondo no canto da tela, com o balão "Você está em…" + atalhos por tela (`ATALHOS_TELA`, só `data-acao` que já existem). Liga/desliga em `ST.config.assistOne` |
| `ux.js` | sanfona das Configurações, dobra de texto longo, régua de somar/subtrair nos campos de dinheiro e botão de ouvir — tudo aplicado depois de cada render |
| `versao.js` | número da versão e a lista de mudanças |
| `recursos.js` (na raiz, fora do arquivo único) | os interruptores do RootifyONE (§15). Cópia avulsa: o master fica no repositório `rootify-one`; **não edite aqui**, copie de lá quando mudar. Carregado no `<head>` do `index.html`, antes de todo o código do app |
| `senhas-arquivos.js` (na raiz, fora do arquivo único) | a tela comum "Dados para abrir arquivos com senha" (`SolverSenhasArquivos` 1.0.0) sobre o motor-intake. Cópia avulsa: o master fica no repositório `rootify-one`; **não edite aqui**, copie de lá quando mudar. Carregado antes de `modulos/pistas-pdf.js`, que a configura (grupo e cliente = `MoneyNuvem.intake`) |

---

## 6. Como o inglês funciona

Não existe arquivo de tradução por tela. Funciona assim:

1. `t('chave')` — rótulos curtos e fixos, em `idioma.js`.
2. `Verter.html(h)` — **a peça central.** Toda tela é montada como texto
   HTML em português e passa por essa função antes de entrar na página.
   Ela procura cada pedaço de texto entre `>` e `<`, mais os atributos
   `title` e `placeholder`, no dicionário `FRASES_EN` (desde a 3.48 em `textos/frases-en.js`).
   Em português a função devolve o mesmo texto e não custa nada.
3. `Verter.no(elemento)` — para pedaços que já vêm prontos no
   `index.html` e nunca passam por `render()` (a tela de senha, por
   exemplo).
4. `Verter.txt(texto)` — para avisos e títulos que não são HTML.

**Para traduzir uma frase nova:** escreva-a em português no código e
acrescente uma linha em `frases.js`:

```js
'A frase exata como está no código':'The exact English sentence',
```

O texto tem que bater **exatamente**, incluindo pontuação. Emoji no
começo, número no começo e frases compostas com ` · `, `: ` ou ` — ` são
tratados automaticamente — por isso `'3 dias registrados'` acha a chave
`'dias registrados'`.

**O que a pessoa escreveu nunca é traduzido.** Nome de categoria, de
instituição, de fundo, de pessoa e descrição de lançamento passam por
`esc()` e vão para a tela como ela digitou, nos dois idiomas. Se uma
tradução sua começar a mexer nesses campos, é bug.

As notas de versão continuam em português de propósito: são registro
histórico, e a tela avisa isso em inglês.

---

## 7. Níveis de explicação

Três níveis: `iniciante`, `medio`, `expert`. Cada um tem **texto
próprio**, não é um texto que cresce. Mudam de nível:

- os ⓘ das telas (vêm do glossário);
- os verbetes do Glossário;
- as aulas do Coach.

O seletor de nível fica no pé do menu e **só aparece onde muda alguma
coisa** — no Coach, no Glossário e em telas que tenham pelo menos um ⓘ.
A regra está em `renderCalendarioMenu()`, em `app.js`.

Acessos: `glosTexto(g, nivel)`, `glosTitulo(g)`, `coachTexto(m, nivel)`,
`coachTitulo(m)`. Cada um já escolhe o idioma sozinho.

---

## 8. Segurança — as regras que valem sempre

1. **Tudo que vira HTML passa por `esc()`.** Sem exceção para texto que
   veio de fora (notícia, anúncio, QR code) ou que a pessoa digitou.
2. **Endereço que veio de fora passa por `urlSegura()`**, não por
   `esc()`. Só `http://`, `https://` e caminho relativo passam; qualquer
   outra coisa vira `#`. Isso existe porque `javascript:` dentro de um
   `href` é código rodando dentro do app, com a carteira aberta ao lado.
3. **Chave de API nunca no código.** As chaves moram no navegador de
   quem usa, em `investifyme.chaves.v1` (`Cofre`), e o `Cofre` as tira do
   backup antes de exportar.
4. **A senha da carteira não é guardada.** Ela existe só na memória
   enquanto a aba está aberta (`Cofre.senhaSessao`).
5. **Senha de conta nunca em texto.** `contas.js` guarda só o resultado
   de PBKDF2 com 150.000 voltas, e compara em tempo constante. O mesmo
   vale para o código de recuperação.
6. **A IA não vê o que a pessoa escreveu**, a não ser que ela ligue
   a chavinha em ✨ IA. Desligada — que é como vem —, o nome do
   compromisso é trocado pela categoria antes de sair. A tela mostra,
   aberta, exatamente o texto que vai junto com a pergunta.
7. **Do cartão guardamos só os quatro últimos dígitos.** O número
   inteiro não tem campo em lugar nenhum do app e não deve ser
   digitado. Nenhum dado de cartão sai do aparelho.
8. **O espelho em cookie vem desligado** desde a 3.3. Um cookie sobe
   junto com todo pedido feito ao endereço do site, então ele levaria a
   lista de ativos para o servidor que hospeda a página a cada visita.
   Quem quiser liga em Configurações, avisado do que isso significa.

O que o app busca na internet, e só isso: cotação, série histórica,
manchete, os dois arquivos públicos de interruptores do RootifyONE (§15,
só leitura, nada da pessoa vai junto) e — se a pessoa configurar — a
pergunta da IA e o backup no Drive. Não existe nenhuma telemetria, nenhum analytics, nenhum pixel.

---

## 9. Onde os dados ficam guardados

Todos os apps do `marceloneco.github.io` dividem o mesmo armazenamento do
navegador. Por isso **toda chave começa com um prefixo** — sem isso, um
app apagaria os dados do outro.

| Chave | O que guarda |
|---|---|
| `investifyme.dados.v1` | a carteira inteira (o `Store`) |
| `investifyme.chaves.v1` | as chaves de API (`Cofre`) |
| `investifyme.cache.v1` | última cotação recebida |
| `investifyme.hist.v1` | série histórica de preço |
| `investifyme.cota.v1` | quantas consultas já foram feitas hoje |
| `investifyme.ipca.v1` | índices do Banco Central |
| `investifyme.noticias.v1` | manchetes já baixadas |
| `investifyme.idioma.v1` | português ou inglês |
| `investifyme.bio.v1` | cadastro de biometria deste aparelho |
| `moneytrio.contas.v1` | contas de acesso |
| `moneytrio.sessao.v1` | quem está logado agora |
| `moneytrio.avisos.v1` | preferências de notificação |
| `moneytrio.anuncios.v1` | contagem de exibição e clique |
| `moneytrio.tutorial.v1` | se o tutorial já foi visto |
| `moneytrio.cfg.abertos.v1` | quais blocos das Configurações ficam abertos |
| (dentro de `investifyme.dados.v1`) | `bancos`, `cartoes`, `beneficios`, `lugares`, `trajetos` e `config.veiculo` moram no mesmo lugar da carteira, então entram no backup e no Drive junto com o resto |
| `moneytrio.bfiltro.v1` | o período que a pessoa deixou no filtro do BudgetONE (padrão: últimos 12 meses) |
| `dgo:moneytrio:central:recursos/…` | a última cópia dos interruptores do RootifyONE (gravada pelo `recursos.js`, §15) |
| `dgo:global:ia` | **compartilhada de propósito** — a chave de IA vale para todos os apps da família |
| `ifm_bkp` (cookie) | espelho da carteira, **desligado de fábrica** |

Se você criar uma chave nova, comece com `moneytrio.` e termine com
`.v1`. Só use o prefixo `dgo:global:` para algo que realmente deva
valer em todos os apps.

---

## 10. Onde mudar o quê

| Quero mudar… | Vá em |
|---|---|
| uma cor, um espaçamento, um tamanho | `assets/css/style.css` — os tokens estão no topo, em `:root` |
| o texto de um verbete ou de um ⓘ | `glossario.js` |
| o texto de uma aula | `coach-conteudo.js` |
| uma tradução | `frases.js` (frase inteira) ou `idioma.js` (rótulo curto) |
| a ajuda de uma tela ou o tutorial | `assist.js` — `AJUDA_TELAS` e `TUTORIAL` |
| os atalhos do balão do AssistONE numa tela | `assist.js` — `ATALHOS_TELA` (use só `data-acao` que já existe) |
| um lugar do "Me mostra onde fica" do AssistONE (3.138) | `assistone-mapa.json` (id, módulo, tela, nome, dica, palavras) + `data-ajuda="<id>"` no elemento; o `AssistOne.irLugar` leva até a tela |
| a lista de benefícios oferecidos ou os modos | `beneficios.js` — `CATALOGO_BEN`, `MODOS_BEN`, `REGRAS_BEN` |
| o fator da distância de carro ou os padrões do carro | `beneficios.js` — `Desloc.kmEstimado` (× 1,3) e `Desloc.veiculo()` |
| cantos, sombras e o topo do celular | `assets/css/style.css` — bloco "CAMADA VISUAL — v3.16", no fim do arquivo |
| quem pode usar o quê | `acesso.js` — `SERVICOS_PADRAO` |
| os anúncios | `acesso.js` — `ANUNCIOS_PADRAO`, ou um `anuncios.json` ao lado do site |
| um cálculo do BudgetONE | `gastos.js`, `recorrentes.js` ou `orcamento.js` |
| um cálculo do InvestifyONE | `rentabilidade.js` ou `mercado.js` |
| o que aparece numa tela | a função `view...()` correspondente, em `app.js` ou `budget-ui.js` |
| a lista de mudanças e o número da versão | `versao.js` |
| o topo padrão (☰, nome do sub-app ▾, 🔍 📥 👤) | `index.html` (`<header class="topbar">`) e `app.js` — `menuDeApps` (Início + outros sub-apps), `identidade`/`htmlPerfilMenu`/`acaoPerfil` (menu do 👤), `inboxItens`/`abrirInbox` (📥), `ligarTopoPadrao` |
| o personagem do AssistONE (`ajuda-botao.png`, o mesmo em todos os apps) | `index.html` — `#assistFab` e o CSS `.assistone-bt` (fundo escuro sempre, anel dourado, balanço `aoneFlutua` 3,2 s); o arquivo entra no cache do `sw.js` |
| a versão do cache do PWA | `pwa/sw.js`, linha `var VERSAO` |
| o que o app obedece do RootifyONE (interruptores) | `data-recurso="id"` no elemento + `desligadoPelaAdm('id')` no código + o id em `recursos-do-app.json` (§15) |
| a lista de bancos ou de bandeiras | `bancos.js` — `BANCOS_BR` e `BANDEIRAS` (cor, sigla, código, CNPJ) |
| as formas de pagamento | `bancos.js` — `FORMAS_PGTO`; o campo `pede` diz se ela pergunta banco, cartão ou nada |
| as pistas que o OCR usa para achar banco e bandeira | `bancos.js` — `PISTAS_BANCO`, dentro de `lerDoTexto` |
| as tabelas de INSS e imposto de renda | `salario.js` — `TABELAS_SALARIO`. **Nenhuma conta tem número escrito no meio do código**: quando a lei mudar, troque só os números de lá e a data de `vigencia` |
| os passos dos botões de valor | `ux.js` — `PASSOS` e `passosPara()` |

---

## 11. Ao publicar uma versão nova

1. Acrescente a entrada nova no topo de `MUDANCAS`, em `versao.js`. O
   número da versão e a data saem dali sozinhos.
2. Troque `var VERSAO` em `pwa/sw.js` (`v2` → `v3`). É o que avisa os
   celulares de que existe conteúdo novo — sem isso o app instalado
   continua mostrando a versão velha. As pastas `leitor/tesseract/` e `assets/ocr/` têm cache
   próprio (`CACHE_OCR`, `moneytrio-ocr-2` desde a 3.65), que **não** muda com a versão:
   o motor baixa na primeira leitura e fica. Só troque esse número se
   trocar os arquivos do motor.
3. Rode `python3 gerar/gerar-arquivo-unico.py`.
4. Suba **só** os arquivos e a pasta da §2.

---

## 12. Diretriz geral da plataforma: restaurar uma cópia nunca duplica usuário

Regra que vale para todos os apps da SolverONE (registrada aqui até entrar na planilha de
diretrizes; já aplicada no OmniLifeONE 2.11.0). **Pendente neste app:** o MoneyTRIO restaura
backup só depois de entrar (`Store.importarTexto`) e as contas (`contas.js`) não passam pelo
mesmo reconhecimento de pessoa.

1. **Restaurar na primeira tela, antes de entrar, só se for seguro:** só a **cópia protegida**
   (conteúdo cifrado; abre com a senha da cópia ou com o código de recuperação do dono). Cópia
   aberta só entra depois de a pessoa entrar no próprio perfil, e só por um responsável.
2. **Reconhecer a mesma pessoa e juntar:** mesmo id interno na cópia, ou mesmo nome com a
   identidade confirmada pela senha/código. Se já existe usuário no aparelho, perguntar
   **Juntar** (padrão), **Substituir** ou **Manter separado**. Juntar troca o id da cópia pelo id
   local em todos os registros; o PIN/senha que vale é o do perfil local.
3. **Digital de outro endereço:** a digital (WebAuthn) é presa ao endereço. Avisar "ligue a
   digital de novo neste endereço" e deixar entrar pelo PIN/senha.
4. **Quem já ficou duplicado:** tela segura para unir dois usuários — mostra o que cada um
   tem, confirmação dupla (marcar + digitar o nome que some), baixa uma cópia antes.
5. **Riscos de fraude considerados:** cópia aberta restaurada por qualquer um na primeira tela
   (bloqueado); cópia protegida roubada (sem senha/código não abre; PBKDF2 310 mil voltas);
   juntar por nome sem prova (só com a cópia aberta pela senha/código; cópia aberta junta só
   por id); criança restaurando ou unindo (só responsável); Substituir apagando tudo (aviso
   vermelho e confirmação própria); perfil unido por engano (cópia baixada antes).

## 13. Diretriz geral da plataforma: trabalho demorado nunca morre ao sair da tela

Pedido do dono em 09/Out/2026, depois de uma leitura de foto que levou minutos no celular. Vale
para **todos os apps** (MoneyTRIO, OmniLifeONE, RiseONE, HyperNutry, Leitor OCR, Contador…) e
para tudo que demora segundos ou minutos: ler uma foto (OCR ou IA), importar extrato ou
planilha, gerar áudio, perguntar à IA, sincronizar. No MoneyTRIO está no módulo `Fundo`.

1. **O trabalho não depende da tela.** Ele é uma promessa que roda solta; fechar a janela,
   trocar de aba do app ou apertar Voltar **não cancela**. O resultado é entregue onde a
   pessoa estiver: na tela de origem, se ela está aberta; senão fica guardado (`escPendente`)
   e a tela o mostra assim que for aberta de novo.
2. **A tela não apaga sozinha** enquanto há trabalho: `navigator.wakeLock.request('screen')`,
   pedido de novo ao voltar para a aba (`visibilitychange`), solto quando o último trabalho
   termina. Onde não existe (Firefox), nada quebra.
3. **Fechar ou recarregar pergunta antes**: `beforeunload` armado só enquanto há trabalho
   ativo (o navegador mostra o "Sair da página?"). Nunca armado à toa.
4. **Uma pílula fixa** no canto de baixo à esquerda (o AssistONE fica à direita):
   "⏳ Lendo comprovante… 40%" com barra; some com o menu ☰ e as janelas abertas; no fim vira
   "✓ Comprovante lido · toque para ver", com um aviso curto. Tocar abre a tela de origem com
   o resultado e apaga a pílula. `role="status"`, `aria-live="polite"`.
5. **A tela de origem diz** "Pode ir para outra tela: a leitura continua e eu aviso quando
   terminar. Só não feche o app." Ao reabrir no meio, mostra o andamento atual.
6. **Um trabalho por vez do mesmo tipo**: começar outro enquanto o primeiro roda avisa
   "Ainda estou lendo a foto anterior".
7. **App nativo (futuro)**: o mesmo módulo vira o serviço em primeiro plano (Android
   Foreground Service / iOS background task) — adaptador, como manda a diretriz de nuvem e
   plataforma. O resto do app não muda.
8. **O que o PWA não garante**: com o app em segundo plano (outra app na frente) o Android
   pode congelar a aba; o Wake Lock evita a tela apagar, não o congelamento. Por isso a
   pílula e o aviso, e por isso a leitura é rápida (§5, `leitor.js`).

Texto para a planilha **DIRETRIZ GERAL** (categoria *Desempenho e rede*): "Trabalho demorado
(foto, OCR, IA, importação, áudio) nunca morre ao sair da tela: roda solto, segura a tela acesa
(Wake Lock), pergunta antes de fechar/recarregar, mostra pílula de andamento que leva de volta
ao resultado, entrega o resultado onde a pessoa estiver. Um módulo só por app (`Fundo`); no
nativo vira serviço em primeiro plano."

---

## 14. Testes

Os testes usam Playwright e um servidor local na porta 8099, apontado
para `entrega3/`.

| Arquivo | O que verifica |
|---|---|
| `tfinal2.mjs` | abre as 17 telas nos dois arquivos gerados, procura tela vazia, texto estourando e erro de JavaScript |
| `tmede.mjs` | passa tudo para inglês e conta quanto português sobrou |
| `tux.mjs` | tutorial, sanfona, fita do topo, anúncio, painel do administrador, IA |
| `tv33.mjs` | hub nos dois idiomas, telas vazias, tema claro, tamanho dos avisos |
| `tv34.mjs` | cadastro de banco e cartão, fatura, régua de valores, formulário de lançamento, salário, PJ × CLT, wizard e rolagem do menu |
| `tniv2.mjs` | os três níveis nos dois idiomas |
| `t_leitor.mjs` | o motor de leitura de fotos: `node t_leitor.mjs motor foto.jpg` lê a foto e mostra o que cada leitura achou; `node t_leitor.mjs tela` passa duas fotos pela tela de escanear e confere o botão Criar lançamento. As fotos ficam numa pasta **fora** do repositório (têm dado pessoal) |

Rode assim:

```
python3 gerar/gerar-arquivo-unico.py
node tfinal2.mjs
```

Um teste que termina com `"erros": []` passou.

---

## 15. Interruptores do RootifyONE (Controle dos apps)

Desde a 3.27 (10/Out/2026). No RootifyONE o dono liga e desliga recursos de cada app e publica
dois arquivos públicos: `solverone-dados/recursos/global.json` (vale para todos) e
`solverone-dados/recursos/moneytrio.json` (o app vence o global). O id de dados deste app é
**`moneytrio`** (não o nome do repositório).

- **Quem lê:** `recursos.js`, carregado no `<head>` com `data-app="moneytrio"`. Rede primeiro
  (4 s), senão a última cópia guardada, senão o padrão do código (tudo ligado). Relê ao voltar
  para o app, no máximo a cada 5 min. Nunca derruba o app. O `sw.js` guarda o `recursos.js` e
  **não** guarda os arquivos de `solverone-dados/` (eles vão sempre à rede; a reserva sem
  internet é a cópia do próprio `recursos.js`).
- **Como obedecer:** o elemento ganha `data-recurso="id"` (some sozinho pelo CSS) e o código
  pergunta `desligadoPelaAdm('id')` (função no primeiro `<script>` do app, em cima de
  `SolverRecursos.ligado`). Comportamentos com valor: `SolverRecursos.valor('id', padrão)`.
  Quando chega arquivo novo, o `SolverRecursos.aoMudar` registrado em `comecarApp()` redesenha.

| Id | Tipo | O que acontece no MoneyTRIO |
|---|---|---|
| `assistone` | recurso | o personagem e o balão somem e não abrem (`AssistOne.ligado()`); em ⚙ → Preferências o seletor vira "Desligado pela administração da SolverONE." / "Turned off by the SolverONE administration." |
| `assistone.dicas` | comportamento sim/não | `false` tira a dica da tela (o texto de `AJUDA_TELAS`) do balão; "Você está em…" e os atalhos ficam |
| `anuncios` | recurso | a faixa de anúncio do topo e o pop-up somem (`Anuncio.mostrar()` e `Anuncio.popup()`); a tabela de níveis do administrador não muda |
| `ia` | recurso | `Acesso.pode('ia')` responde não: some o ✨ IA, a chavinha "Ler com a IA" e o "Tentar com a IA"; a janela da IA, `IA.perguntar` e `IA.lerFoto` dizem "Desligado pela administração da SolverONE." |
| `voz` | recurso | `Voz.podeLer()` / `Voz.podeOuvir()` respondem não: somem o 🔊 e os 🎤 |
| `moeda.padrao` | comportamento `BRL`/`USD`/`EUR` | moeda base de quem começa do zero (`estadoPadrao()`); quem já escolheu a moeda em ⚙ (`config.moedaEscolhida`) ou já lançou algo fica com a sua |

**Ficaram de fora (de propósito):** `open-finance` (o app não tem Open Finance), `ocr` (a
leitura de foto tem entradas em muitas telas — BudgetONE, InvestifyONE, TaxONE — e precisa de um
portão único antes), `offline` (desligar o modo sem internet mexe no service worker, não é
simples nem seguro), `telemetria` (o app não tem telemetria nenhuma, §8).

**Ligar um id novo** = `data-recurso`/`desligadoPelaAdm` no código **e** o id em
`recursos-do-app.json` na mesma versão (o RootifyONE mostra "quem obedece" a partir dele).
Interruptor não é trava de segurança: quem mexe no navegador religa no aparelho dele.

**Pendências registradas aqui** (o app ainda não tem `PENDENCIAS.md`; a diretriz manda perguntar
ao dono antes de criar): portão único para o `ocr`; decidir se `offline` deve existir neste app;
`MoneyTRIO-local.html` (cópia local antiga) não recebeu o `recursos.js`.

## Nuvem (desde a 3.30, 03/Nov/2026 — etapa 2 do PLANO-SUPABASE-MoneyTRIO.md)

O `index.html` começa pelo portão da nuvem: `MoneyNuvem.portao(iniciar)` (no fim do arquivo, no lugar do `iniciar` direto) e
carrega `nuvem.js?v=1.2.0`. Sem o `nuvem.js` (ou se ele falhar ao carregar), o app abre como antes (`iniciar()`).
No `nuvem.js` (procure pelos nomes): `Conta` (conta SolverONE, copiada do OmniLifeONE), `Cadeado` (código de recuperação, PIN,
digital; chaves abertas só na memória), `Sinc` (cópia fechada no IndexedDB `moneytrio-nuvem`, fila, trava otimista, busca),
`mapear`/`reconstruir` (Store ↔ registros de `money_docs`), `Caixa` (caixa do robô), `Portao` (telas antes do app), `Painel`
(botão ☁️, inclusive robôs autorizados), `Trava` (fecha sozinho, 3.31: 15 min sem uso com aviso 1 min antes, 10 min fora do app,
espera trabalho "pesado" — Fundo, levar para a nuvem — e a sincronia; `Nuvem.trancar` cobre o app com a tela do PIN sem recarregar
e `Nuvem.destrancado` devolve a tela como estava), `Nuvem` (maestro).
- **Com a nuvem**: `Store.salvar` não grava finanças no `localStorage` (o `investifyme.dados.v1` só é lido, para "levar para
  a nuvem"); `Store.limparTudo` não apaga nada (aviso).
- **Só neste aparelho** (`moneytrio.soNesteAparelho` = 1, botão na tela de entrada ou no painel ☁️): o app de sempre, sem
  conta, com o Store original (localStorage); o botão "☁️ Entrar na nuvem" tira a marca e recarrega. Voltar do Google com a
  sessão no endereço também tira a marca.
- O rodapé da tela inicial (`viewHub`) diz onde os dados ficam conforme o modo.
- `teste-nuvem.html` é só um redirecionamento para `./` (mantém atalhos antigos).
- **Vale (3.35)**: recarregar dentro dos 15 min não pede PIN — a chave da família (CryptoKey não extraível) fica no IndexedDB `kv`, `vale|<conta>` = `{ cf, kv, fk, gid, ate }`; some ao trancar, sair ou trocar de conta.
- Teste: `node teste/teste-nuvem.js` (Chromium, Supabase de mentira, 91 verificações, inclusive o cadeado com relógio falso). Detalhes: PLANO-SUPABASE-MoneyTRIO.md;
  o que falta: PENDENCIAS.md.

### Custos (3.36)
- Abas: Todos · Recorrentes · Pontuais · Agenda · Revisar (`custosAba`), cada uma com uma linha explicando.
- `Recorrente.detectar()`: o que se repete no último ano (histórico + `per` que o robô traz: Mensal/Semanal/Trimestral/Anual);
  sem a dica do robô precisa de 4 meses com valor regular; parou (2 meses sem aparecer, 4 no trimestral, 13 no anual,
  contados a partir do último lançamento) fica de fora; renda e custo separados; "já existe" se já está em Recorrentes.
  `Recorrente.cadastrarDetectados()` cadastra os marcados com `desde` = hoje.
- `Recorrente.porMes(quando)` só soma o que vale naquele mês (vale desde/até). `Recorrente.periodoCurto(r)` = 2ª linha de "Quando cai".
- Teste: `node teste/teste-custos.js`.

### Novo compromisso e campo de data (3.37)
- `abrirRecorrente(id, semente, op)`: frente (O quê, Valor, Dia) + `<details id="rcMais">`; `lerFormRecorrente()` lê tudo;
  `Sugestor.para(nome)` sugere sem IA; `recRascunho` (memória) ao fechar sem salvar; `#assetModal[data-fixo]` não fecha ao tocar fora.
- Campos novos do compromisso: `pagador`, `conta` (conta de acesso, nunca senha), `cartao`, `fora` (meses sem cobrança, 1–12),
  `aConfirmar`, `rolouDe`. `Recorrente.datasNoMes` pula os meses de `fora`; `porMes` desconta.
- `Recorrente.sobreposicoes(r)` (repetido), `paraRolar()`, `rolar(id)`, `rolarDatas(r)`, `nomeDoAno()`, `taxaProvisoria(grupo)` (IPCA guardado).
- `DataEsperta`: todo `input[type=date]` vira texto + 📅 (MutationObserver); `Cal.campo(id, valor, {vazio, par, papel})`; `Cal.htmlCampo`, `Cal.atalho`.
- Testes: `teste/teste-compromisso.js`, `teste/teste-data.js`.

### Valor que varia, abatimento, feriados e tabelas (3.38)
- N28: `r.varia`; `Recorrente.historico(r)`; `ocorrencia()` devolve `previsto` e `realizado`.
- N31: `Abat` (arruma, bloco, ler, aplicar, texto, marca, doAno); `g.valor`/`r.valor` = o que saiu; `cheio` e `abat` ficam junto
  (no aparelho, `GastoCodec` colunas 23 e 24).
- N33: `FERIADOS_REGIONAIS`, `Feriados.regiao()/definirRegiao()` (`ST.config.regiao`, padrão SP/São Paulo), cache por ano+região;
  `blocoFeriadosCfg()`; `[data-servfalta]` nos dias trabalhados.
- N35: `UX.cabecalhoFixo(raiz, naJanela)` (também chamado por `abrir()`), classes `tbl-topo`/`tbl-topo-j`/`tbl-cabe`/`card-topo`.
- Teste: `node teste/teste-parte3.js`.

### Renda e correção do robô (3.39)
- `Transferencia` (index.html): `ST.transferencias` (coleção `transferencias` no money_docs, `nuvem.js` ITENS); `receber(l)`, `ligarTudo()`,
  `grupos(de, ate)`, `daRenda(gid)`. Nunca entra em total. `blocoTransferencias()` em Lançamentos.
- `nuvem.js` 1.5.0: `Caixa.converter` põe Rescisão/FGTS; `Caixa.corrigir(ja, g)` (campos `CAMPOS_ROBO`); `editadoPessoa` (marcado em
  `salvarLancamento` para lançamento do robô) e `roboSugeriu`.
- SQL v3 `supabase/2026-11-03c-moneytrio-robo-correcao.sql`: `money_entrada.impressao`/`versao`; `money_robo_depositar` reabre quando a impressão
  muda (linha antiga sem impressão só aprende; LGPD não volta). Teste local: `teste/sql/teste-moneytrio-correcao.sql`.
- Testes: `teste/teste-renda.js`, `teste/teste-nuvem.js` (parte 3, correção e transferência).

## Guia de módulos (3.41)

Desde a 3.41, **toda função nova é um módulo**: um arquivo em `modulos/`, com teste próprio, ligado ao app por
`modulos/base.js` (`window.MoneyModulos`). O `index.html` (mais de 2 MB) só ganha a ligação.

**Como criar**
1. Copie `modulos/_modelo.js` para `modulos/<nome>.js`. No cabeçalho: o que faz, a API pública e os dados
   (coleções), e a versão (`1.0.0`), que também vai no `registrar({versao})`.
2. Dados: uma ou mais **coleções** próprias (`colecoes: ['nome_da_lista']`, letras minúsculas e `_`). Elas moram em
   `Store.estado.<colecao>` (lista de objetos com `id`). Sem conta, ficam no aparelho; com a nuvem, cada item vira um
   registro fechado no `money_docs` (o `nuvem.js` soma as coleções dos módulos às dele). Nada de `localStorage` próprio
   para finanças.
3. Tela e botões, sem mexer no que já funciona:
   - `pontos: {'custos.topo': ctx => html}`: o `index.html` chama `MoneyModulos.html('custos.topo', ctx)` no lugar
     onde o pedaço aparece (uma linha por ponto novo; o ponto fica listado abaixo);
   - `acoes: {'meu-botao': (el, dados) => …}` para `data-acao="meu-botao"`, que cai no `default` do switch do app;
   - `telas: {'b-minha-tela': {app: 'budget', render: () => html}}`: `irPara('b-minha-tela')` abre a tela,
     e a seção é criada sozinha (o item no menu é uma linha no `index.html`);
   - `ouvir: {'gasto.salvo': fn}` para eventos que o app emite com `MoneyModulos.emitir(evento, dados)`.
4. Ligar: uma linha `<script src="modulos/<nome>.js?v=1.0.0">` no fim do `index.html`, **entre** `modulos/base.js` e
   `nuvem.js`, e a mesma URL no `ARQUIVOS` do `sw.js`.
5. Banco: se precisar de tabela ou Storage, o SQL vai em `supabase/AAAA-MM-DD…sql`: idempotente, com porteiro,
   conferência e GRANTs, passando no `teste/sql-grants.js`. Quem aplica é a sessão principal, depois de revisar.

**Antes de cada commit (regra permanente, 06/Nov/2026 — o repositório é público)**
- `node teste/teste-sem-dados-reais.js`: procura em `teste/`, `modulos/`, `textos/`, `supabase/`, `*.md` e `index.html` os nomes
  e valores reais da família (filhos, pais, escola, empregadores, saldos). A lista guarda só o hash de cada palavra; achou → troque
  por fictício (Ana, Bia, Alex, Paulo, Carla; "Escola Exemplo"; "Empresa A"; valores redondos). Endereço, CPF, CNPJ, telefone e
  linha digitável reais também não entram: em fixtures, use X ou zeros. Texto real de documento só entra como fixture com os dados
  trocados (o layout e os valores públicos, como a tabela de preços da escola, podem ficar).

**Amostra de PDF (regra permanente, 06/Nov/2026)**
- A amostra de um PDF no teste é SEMPRE o texto que o próprio app gera com `PdfTexto.extrair` (pdf.js: espaços colapsados,
  linhas quebradas de outro jeito), nunca o do `pdftotext -layout`. O leitor tem de passar com a amostra do PdfTexto; a do
  `-layout` pode ficar ao lado, como segunda prova. Ex.: `teste/amostras/boleto-matricula-pdfjs.txt` (o que o app lê) e
  `teste/amostras/boleto-matricula-layout.txt`, as duas em `teste/teste-parte14.js`. (A 3.55 errou o boleto real no app por
  testar só com o `-layout`.)

**Como testar**
- `teste/teste-<nome>.js` (Playwright, modo "só neste aparelho", telas de 390 e 1366 px, sem erro de página),
  no padrão dos outros testes.
- `node teste/teste-modulos.js` confere que o `index.html`, o `sw.js` e as versões dos arquivos combinam, e a base.
- Antes do PR, rodar os testes de `teste/` que tocam no que o módulo usa (no mínimo `teste-modulos` e `teste-nuvem`).

**Como versionar**
- Mudou o módulo: sobe a versão dele (cabeçalho, `registrar`, `?v=` no `index.html` e no `sw.js`; o teste confere).
- Toda entrega sobe a versão do app (`MUDANCAS` em PT/EN no `index.html`) e o `VERSAO` do `sw.js`.

**Regras**
- Um módulo nunca derruba o app: a base pega o erro e escreve um aviso no console.
- Pode chamar as funções globais do app (`ST`, `Store`, `render`, `toast`, `fmt`, `esc`, `I18n`, `$`), mas não as reescreve.
- Módulo que usa outro módulo: só pela API do cabeçalho (`window.<Nome>`).

**Pontos de encaixe e eventos que existem** (cresce a cada módulo; manter esta lista atualizada)
- html: `compromisso.form` {r} (dentro de "Como paga"), `recorrente.linha` {r}, `custos.topo`, `lancamentos.topo`,
  `lancamento.linha` {g}, `lancamento.form` {g}, `tax.deducoes.topo`
- itens (listas): `fita.budget`, `fita.tax` → `[{ico, texto, tom}]`
- eventos: `compromisso.form` {r} (formulário aberto), `compromisso.salvo` {id, estadoPadrao} (antes de fechar)
- eventos: `gasto.novo` (o lançamento, logo depois do `Gasto.add`; vale para manual, importação e robô) — 3.43
- html: `custos.revisar` (topo da aba Revisar) — 3.43
- html: `investify.painel` (depois dos números do Painel), `investify.carteira.topo` (topo da Carteira) — 3.45
- itens: `patrimonio.extra` → `[{valor, rotulo}]`: o Painel soma ao "Patrimônio total" e mostra separado do líquido — 3.45
- html: `compromisso.detalhes` {r} (fim de "Mais opções"), `compromisso.varia` {r} (embaixo de "O valor varia") — 3.46
- itens: `recorrente.previsto` {r, iso, valor} → `[{valor, fonte}]`: ajusta o previsto de uma ocorrência (o último vale; o valor marcado à mão ainda ganha) — 3.46
- pontos que um MÓDULO oferece a outro (3.47, `patrimonio-iliquido` 1.1.0): itens `iliquido.valor` {item} → `[{valor, nota}]` (valor de hoje de um
  item sem liquidez; o último vale) e html `iliquido.topo` (botões e avisos no cartão 🔒 Sem liquidez)
- telas aceitam `ajuda: {pt: {t, o, f}, en: {…}}` (título e ajuda do AssistONE); `appDaView` usa o `app` da tela
- nome global de módulo não pode repetir um `const`/`function` do index.html (o do app esconde o do módulo;
  `teste-modulos.js` confere). Ex.: o cofre de arquivos é `window.ArquivosFamilia` porque `Arquivos` já existia.

### Módulos (3.42)
- `modulos/arquivos.js` (`ArquivosFamilia`): cofre de arquivos. Descrição em `Store.estado.arquivos`; bytes no
  IndexedDB `moneytrio-arquivos` (fechados se a nuvem estiver aberta) e no Storage (`MoneyNuvem.arquivos`, `nuvem.js` 1.7.0:
  bucket privado `money-arquivos`, caminho `<grupo>/<id>`, formato `MTA1`+kv+iv+AES-GCM). Sem o SQL v4, fica no aparelho e
  sobe sozinho depois (`sincronizar()` a cada 2 min e ao voltar a internet).
- `modulos/agendamentos.js` (`Agendamentos`, N37): `Store.estado.agendamentos` = [{id do compromisso, ate, ciclo, renovadoEm}].
- `modulos/nf-ir.js` (`NfIr`, N40): `Store.estado.nf_status`; telas `b-nfs` e `t-pasta-ir`; leitura do PDF pelo `PdfTexto`
  do app (sem IA) e proposta por valor (5), data até 45 dias (2) e palavras em comum (até 3). Subir vários PDFs usa o `Fundo`.
- SQL v4 `supabase/2026-11-06-moneytrio-arquivos.sql` (bucket + regras em storage.objects: ler e subir só chefe/responsável;
  ninguém muda nem apaga). Teste local: `teste/sql/teste-moneytrio-arquivos.sql`.
- Testes: `teste/teste-parte6.js`, `teste/teste-nuvem.js` (arquivo fechado indo e voltando), `teste/teste-modulos.js`.

### Proposta: tirar partes antigas do index.html (aprovada em 06/Nov/2026 pela sessão principal, em partes)

| O quê | Ganho | Risco |
|---|---|---|
| Os textos didáticos (`GLOSSARIO` ~370 KB e `COACH` ~115 KB, em PT/EN) para `dados/glossario.js` e `dados/coach.js`, carregados só quando a pessoa abre uma explicação | o `index.html` (2,3 MB) perde cerca de 0,5 MB (~20%); abre mais rápido no celular | médio: o glossário passa a precisar de um arquivo a mais sem internet (vai no `sw.js`); as buscas que leem o glossário precisam esperar ele carregar |
| `FRASES_EN` (tradução, ~75 KB) e `MUDANCAS` (~50 KB) para `dados/` | arquivo menor; textos num lugar só | baixo: carrega antes do app; o `Verter` só lê |
| TaxONE (telas e cálculos) para `modulos/taxone.js` | o código do imposto fica isolado e testável | alto: muitas ligações com BudgetONE (deduções, salário); fazer só com os testes do TaxONE escritos antes |
| Leitores de extrato/planilha/OCR para `modulos/leitores.js` | isola o código mais frágil | médio: muitos formatos de banco; precisa de amostras para testar |
| O CSS (~150 KB) para `estilo.css` | o navegador guarda o estilo separado | baixo: mais um arquivo no `sw.js` |

Ordem aprovada: (1) Parte 11 — `FRASES_EN`/`MUDANCAS` e o CSS; (2) Parte 12 — glossário e coach, com teste de fumaça antes/depois;
(3) TaxONE e leitores só depois de terem testes próprios, numa parte aprovada de novo.

**Feito na 3.48 (Parte 11):** `estilo.css` (o `<style>` inteiro, ~2.300 linhas), `textos/frases-en.js` (`const FRASES_EN`) e
`textos/mudancas.js` (`const MUDANCAS`; `VERSAO = MUDANCAS[0].v` continua no `index.html`). São scripts comuns (não módulos):
carregam antes do bloco que usa cada um, e a `const` vale para todo o app. Os três vão no `sw.js` com `?v=` e o cabeçalho de cada
arquivo diz a versão (`teste-modulos.js` confere, agora também o `<link rel="stylesheet">`). O `index.html` caiu de 36 mil para 32,6 mil linhas.
**A cada versão nova:** a entrada nova vai em `textos/mudancas.js`, o inglês em `textos/frases-en.js` e o `?v=` dos dois (e do
`estilo.css`, se mudou) no `index.html` e no `sw.js`.
**Feito na 3.51 (Parte 12):** `textos/glossario.js` (`const GLOSSARIO`, 147 verbetes) e `textos/coach.js` (`const COACH`, 18 aulas), do mesmo
jeito (carregados antes de `GLOS_MAP`/`COACH_MAP`). Ficaram carregando junto com o app, e não "só quando abre uma explicação": com o
`sw.js` guardando tudo para uso sem internet, carregar depois ganharia pouco e obrigaria a busca e o AssistONE a esperar o arquivo.
O `index.html` caiu para cerca de 29,4 mil linhas. O que falta da proposta (TaxONE e leitores) depende de testes próprios e de nova aprovação.
Teste de fumaça para arrumação interna: `teste/teste-fumaca-telas.js <pasta de antes>` (10 telas × 390/1366 px × PT/EN: mesma foto,
mesmo HTML, sem erro de página; e o texto de cada verbete do glossário e de cada aula do Coach, 3 níveis × PT/EN; o número da versão e a lista "O que há de novo" ficam de fora da comparação).

### Parte 13 (3.54): contrato com boleto, sem duplicar, Desfazer, vencimentos passados e o computador
- `compromisso-de` 1.4.0: boleto de banco (rótulos em colunas: "Valor do documento", "(-) Desconto", "Valor cobrado/a pagar", vencimento até
  200 caracteres depois do rótulo); com boleto no lote, o gasto usa o valor a pagar e o vencimento dele e se chama "Matrícula AAAA (1ª parcela
  da anuidade)" (editável). `jaLancado(valor, data, nomes)`: mesmo valor e até 15 dias, ou nome da escola/beneficiário parecido e até 45 dias.
  `jaExistem(semente)`: mesmo grupo, período que se cruza, uma palavra do nome em comum e o mesmo aluno → a prévia vem desmarcada com
  "manter como está" / "atualizar <existente>" (valor, dia se o contrato diz, IR, a confirmar; as datas ficam) / "criar mesmo assim".
  "↩ Desfazer" por 5 min tira o que nasceu e devolve o que foi atualizado (o PDF guardado fica).
- `modulos/conciliacao.js` (`Conciliacao.rodar`): ao abrir e 2 s depois do último `gasto.novo`, chama
  `Pagamento.conciliarAutomatico({dias: 7, tol: 0.10, meses: 12, porNome: true})` (index.html; sem argumento continua como antes).
  `Recorrente.ocorrencia`: vencimento sem registro, de antes do `criadoEm` do compromisso, vira `semconf` ("sem conferência",
  `conta: false`), e não `atrasado`; não aparece como opção para marcar à mão.
- N35 no computador (≥ 761 px): `.shell` sem `max-width`, barra colada à esquerda; `ajustarLateral()` mede a altura da barra (da posição
  dela na tela até o fim), refeita ao rolar (rAF), no `resize`, no `matchMedia('(min-width:761px)')` e no `ResizeObserver` do topo e do
  anúncio; a barra e a lista rolam com `overscroll-behavior:contain`; as views sem `max-width`; texto corrido até 110ch; o selo "Entrar na
  nuvem" fica ao lado da barra. Teste: `teste/teste-desktop.js` (1280×720 a 2560×1440 e trocando a largura).
- 3.70 (`declaracao-escolhas` 1.1.0). **A declaração preenche os três apps**: o leitor (`Tax.lerDeclaracao`) junta a discriminação
  INTEIRA de cada bem até a linha da localização ("105 - Brasil", "249 - Estados Unidos da America") ou "Bem com usufruto" (antes: 4 linhas);
  endereço/IPTU/matrícula depois dela continuam fora. `importarDeclaracao` roda no `Fundo` (id 'declaracao': pílula, Wake Lock, aviso
  antes de fechar; a pílula reabre a declaração no TaxONE). `DeclEscolhas.posicoes(d)`: bens líquidos → itens do `ImportarPosicoes.preparar`
  (03.01 com ticker depois da corretora e QTDE, inclusive "QTD" cortado em duas linhas → ação; 07.99 "(ETF XXX)" → ETF; no exterior USD com
  o pm = R$ ÷ qtd ÷ dólar de hoje e o R$ na nota; 04.02 bond/renda fixa, conta de investimento → caixa; 07.01 fundo; 04.01 poupança (ix POUP);
  06.xx caixa em R$ ou US$); 31/12 = 0 fica fora; `decRef`/CNPJ/ticker/nome acham o que já existe (desmarcado; marcado = atualiza a posição).
  03.99 (SCP) passa a sem liquidez ('empresa'). "De quem é" (`donoDe`): nome de alguém da casa na descrição, ou "CONJUGE" = o outro
  responsável. `budget(d)`: dependentes → `Pessoas.salvar` (casa, dependente, `irDependente`); fontes → `Recorrente` RENDA (÷ 12); pagamentos
  01/02 (educação) e 26 (plano) → compromisso sugerido, desmarcado (÷ 12). `baseProxima(d)` = a linha "A declaração de <ano+1> já começa
  com…" (a declaração salva no TaxONE já guarda bens, dependentes e fontes). Tudo o que nasce aqui leva `escopo: 'reservado'`.
  Ajustes com a declaração real: campo "Dólar de 31/12/<ano> (PTAX)" (`#deDolar`, texto com vírgula; vem com o dólar de hoje; vazio =
  as posições em moeda estrangeira com problema e desmarcadas; mudar o campo refaz a lista `#dePosLista`); `tipoIliq` por grupo/código (01
  imóvel sempre; 02 e 99.05 outro; 99 com VGBL/PGBL/PREVID previdência; 03.99 empresa); `nomeCurto`; `achaPessoa` (nome, apelido ou primeiro
  nome) nos dependentes e no "de quem é".
  Teste: `teste/teste-declaracao-apps.js` (texto fictício no formato do PdfTexto).
- 3.69 (módulo novo `previsao` 1.0.0; `orcamento` 1.1.0). **Previsto × realizado** (`window.Previsao`; o nome `Previsto` já é o
  do módulo de sazonalidade/boletos): para cada grupo › categoria de saída, previsto do mês = contas certas (`Recorrente.ocorrencias` do
  mês; o real — pagamento conciliado/pago ou lançamento com `recorrenteId` no mês — substitui o valor previsto) + variáveis (média dos 6
  meses fechados antes, sem lançamentos de compromisso, sem os de evento e sem os meses com evento × peso do mês do ano anterior, só
  com ≥ 12 meses de histórico, entre 0,6 e 1,5 × IPCA do grupo do cache do `Orcamento`, sem buscar nada) + eventos (`ST.eventos`, viagens
  do Futuro: km × 2 ÷ consumo × preço, de `Desloc.veiculo()`, no combustível do mês da ida). Viagem descoberta: janelas de 4 dias de
  combustível > 2× a mediana semanal (18 semanas) ou ≥ 2 abastecimentos quando o normal é 1; pergunta em `budget.atencao` (Painel) e
  `inbox.itens` (📥); "sim" grava o evento (`detectado`), marca `g.evento` e aprende o km; "não" vai para `ST.config.viagensNao`.
  `totalMes` → previsto/gasto/aVir/aVirCertas/rendaPrevista/sobra (renda e sobra `null` na visão da casa); `proximos(3)`.
  `orcamento` 1.1.0: barra empilhada (`.pv-barra`: gasto, passou, falta tracejado, risquinho do ritmo, linha da meta) nas categorias com
  limite + as 6 maiores pelo previsto; a "Projeção do mês" usa `Previsao.totalMes()`. Pontos novos no index: `futuro.topo`,
  `budget.atencao`, itens `inbox.itens`. Teste: `teste/teste-previsao.js`.
  **Conta fixa para boleto genérico** (`apelido` 1.1.0): `Apelido.contasFixas(g)` — saída de origem `u:` sem apelido e sem
  `recorrenteId` × ocorrências de 10 dias antes a 5 dias depois (vencimento −5/+10), valor dentro de `Apelido.faixa(r)` (min/max dos 12
  últimos pagamentos ±15%; sem histórico, valor ±25%), pulando vencimento que já tem `gastoId` conciliado. Uma: a lista mostra o nome
  (ponto `lancamento.linha`, selo "A confirmar" + ✓); duas ou mais: botões para escolher. `ap-conta` → `ligarConta`: `recorrenteId`,
  `Pagamento.conciliar` e o apelido só daquele lançamento. Teste: `teste/teste-apelido.js` (6).
  **Fluxo com o patrimônio real** (`modulos/patrimonio-mes.js` 1.0.0, `window.PatrimonioMes`): `ST.patrimonio_mes = [{id:'AAAA-MM', mes,
  valor, caixa, invest, em}]` — `registrar()` grava o `patrimonioHoje()` do mês, no máximo 1×/dia (vale a última do mês; nunca na visão da
  casa; coleção reservada). `realDe(mes)`: a de hoje no mês atual; a foto do mês; senão remonta das fontes que o patrimônio de hoje usa (última
  `ST.fotos` do mês para a carteira; último `saldos_banco.hist` do mês de cada conta — o robô guarda só 90 dias), e só se TODAS têm valor.
  `serie(meses)`: sem real, de trás para frente P(m−1) = P(m) − (entrou(m) − gastou(m)), e para a frente depois do último real; sem nenhum
  real, do zero. `vizFluxoPatrimonioDesenho` refeito: `.pat-real` (cheia) × `.pat-est` (tracejada), `.pat-inv` (área investida, só com fotos
  da carteira), colunas `.col-e`/`.col-x` (padrão listrado + ★)/`.col-s`/`.col-a` (`--viz-aporte`); saldo do mês = entrou − gastou. KPIs do
  Fluxo: patrimônio de hoje, variação (real se o 1º e o último ponto são reais), sobrou, foi para investimento. Visão da casa: só o bloco de
  baixo, sem aporte; o balão sem patrimônio/investimento. Verbetes `fluxo-patrimonio`, `patrimonio-planilha`, `saldo-acumulado`. Teste:
  `teste/teste-fluxo.js`.
  **Dívidas e consórcios (3.73)** (`modulos/dividas.js` 1.0.0, `window.Dividas`): `ST.dividas = [{id, nome, tipo: consorcio|financiamento|outro,
  instituicao, grupo, cota, contrato, bemRef (id do patrimonio_iliquido), pctPago, saldo, parcela, diaVenc, formaPgto, contemplada, atualizadoEm,
  historico: [{data, saldo, pctPago, fonte: manual|csv}], pagas: [{mes, data, valor, fonte: 'fatura', fatura}]}]` e `ST.faturas_cartao = [{id:
  'porto-AAAA-MM-DD', venc, final, total, totalArquivo, itens, pagIds, pago, dif}]` (as duas no cofre reservado). `estado(d)`: o saldo da última
  atualização menos UMA parcela por mês pago depois dela (linha da fatura em `d.pagas`, `g.dividaId`, ou lançamento com "consorc"/"financ" a ±3%
  da parcela); % pago pelo total implícito (saldo/(1−pct)); `quitaEm` = hoje + ⌈saldo/parcela⌉ meses. `total()` (0 na visão da casa), `emMes(mes)`
  (a última atualização até o mês; antes da primeira, a primeira). O patrimônio desconta: `patrimonioHoje()` ganha `dividas` e "dívidas: −R$ X"
  no `sub` (Fluxo); o KPI "Patrimônio total" do Painel do InvestifyONE; `PatrimonioMes.realDe` (1.1.0) tira `emMes` no valor remontado. Pontos:
  `investify.painel` e `budget.painel` (cartão `.dv-card`: `.dv-barra` tracejada com `.dv-pago` cheio, agrupado por bem), `iliquido.valor` (a nota
  "valor − dívida = parte sua", sem mudar o valor), `lancamento.linha` (selo `.dv-tag` 🧾 no pagamento detalhado). CSV: `lerCsv(tabela)` acha as
  colunas por nome (grupo/cota juntos ou separados, % pago ou % a pagar, saldo/devedor, parcela/prestação, situação "contemplada"); `aplicarCsv`
  atualiza a mesma grupo+cota com histórico. Fatura Porto: `lerPortoTabela` (XLSX, 1ª aba "nacional": [DD/MM, desc, crédito, débito], TOTAL no fim,
  final na linha 2; ano pelo nome `Fatura_Porto_Seguro_AAAA-MM-DD`, mês maior que o do vencimento = ano anterior; data do Excel aceita) e
  `lerPortoTexto` (PDF); `consorcios(f)` (parcela ±3%, empate ou nenhuma = a confirmar); `pagamentoDe(f)` (lançamentos "PORTOSEG"/"PORTO SEG" sem
  "consorc" a ±10 dias do vencimento, somados); `aplicarFatura` guarda o detalhe, marca `g.faturaId` e lança `d.pagas` — nenhum gasto novo. A
  leitura roda no Fundo (`dividas-csv`, `dividas-fatura`). Verbete `dividas`. Teste: `teste/teste-dividas.js` (amostras de
  `teste/amostras/gerar-dividas.py`).
  **Seguro (3.73)** (`modulos/seguros.js` 1.0.0, `window.Seguros`): `ST.seguros = [{id, nome, tipo: auto|residencial|vida|outro, seguradora, apolice,
  inicio, fim, premio, parcelas, recId}]` (reservado). `lerApolice(texto)` por modelo, sem IA (seguradora, nº, vigência "de… a…", prêmio total,
  parcelas, tipo); PDF pelo PdfTexto, foto pelo Ocr, no Fundo (`seguro-ler`). `salvar` cria/atualiza o compromisso (prêmio/parcelas, grupo e
  categoria pelo tipo: VEICULO/Seguro Auto, HABITACAO, PESSOAL/Seguro de vida). `renovar()`: de 30 dias antes até o fim → aviso em Custos
  (`custos.topo`) e no 📥 (`inbox.itens`).
  **3.94 — RachAI: planejar viagem.** rachai 1.1.0 (coleção nova `rachai_viagens`, reservada; "da casa" pelo `escopo`): abas Mesas | Viagens na tela
  `b-rachai`; `calcViagem` (peso por regra: pessoa-dia = (adultos + crianças × `pesoCrianca`) × dias; família = 1; por pessoa = adultos + crianças;
  alguns = 1 nos escolhidos; `repartir` em centavos), `pix`, `planejarFamilia` (os participantes com `nossa` → um compromisso de uma vez, Lazer ›
  Viagens, `desde = ate = inicio`, `rachaiViagem`; refazer atualiza o mesmo) e o ponto `planejados.viagens` (Contas fixas → Gastos planejados →
  Viagens). O link do roteiro (`roteiro`) é o ponto de ligação com o guia express do dono. Teste: `teste/teste-rachai.js` (seção 5b).
  **3.95 — Comprovantes do e-mail.** A caixa do robô (`nuvem.js` 1.15.5, `Caixa.esvaziar`) aceita o tipo novo `comprovante` e entrega a
  `modulos/comprovantes.js` 1.0.0 (`window.Comprovantes`, coleção nova `comprovantes`, escopo = o da linha da caixa, reservado por padrão;
  visao-casa 1.1.5). Nunca cria lançamento. Por subtipo: `compra` → `Canhotos.classificar` (valor da 1ª parcela, data ±3, final/descritor
  desempatam; pendente do robô espera o definitivo) e `gasto.ficha = {cid, produto, pedido, loja, nf}` + sugestão de categoria (LojaNova ou a
  última da mesma loja); `reembolso` → `AReceber.salvar` (tipo estorno, cartão pelo final, protocolo = referência); `nota_fiscal` → a compra
  (mesmo produto ou loja, ±30 dias) e a despesa médica (`NfIr.marcar(…,'recebida')` + `guardarDados` prestador/CNPJ/nº); `recibo_exterior` →
  `ReciboExterior.receber`; `boleto` → 📥 a partir de 2 dias antes, `DebitoAuto.conflito` ("NÃO PAGUE"), pago = gasto do mesmo valor até 5
  dias depois do vencimento; `outro` → a pessoa escolhe; `fotos_a_ler` → botão do 🧾 Conferir canhotos. Grupo novo do 📥 `comprovantes`;
  `lancamentos.topo` ("🧾 Comprovantes a conferir") e `lancamento.form` (a ficha). Testes: `teste/teste-comprovantes.js` e `teste-nuvem` (seção 3).
  **3.96 — Valor incerto não casa sozinho** (caso real: papel amassado, lido 512,87 com confiança baixa, o certo era 512,78). canhotos 1.1.0:
  valor `baixa` (ou null com `opcoes`) vai sempre para ❓ (o lido vira sugestão, nada pré-escolhido, "confira olhando o papel", campo para
  digitar) e `Canhotos.perto(it)` procura no banco (postado ou pendente) o mesmo cartão/final, data ±1 e valor a até R$ 1,00 de uma opção (ou
  os mesmos reais) — ordenado por final, loja, hora, bandeira e tipo —, com "No banco tem R$ X nesse dia: é este?" [É este] (`cn-perto`; vale o
  valor do banco). comprovantes 1.1.0: os campos opcionais `confianca`/`opcoes` do robô seguem a mesma regra (`perto` + `cp-esse`).
  **3.97 — Foco do calendário do menu.** calendario-menu 1.2.1: um redesenho logo depois de recolher/abrir (o ajuste da barra lateral em telas
  muito largas) tirava o botão com o foco; `aplicar` devolve o foco ao botão novo se ele estava num botão do calendário há até 2 s (`focusin`).
  **3.98 — Viagem por janela de tempo.** `modulos/viagem.js` 1.0.0 (`window.Viagem`, coleção nova `viagens`; escopo: da casa quando quem foi
  é da casa, marcável — visao-casa 1.1.6). Tela `b-viagens` (menu ✈️ Viagens). Cadastro: nome, destinos, início/fim, margem antes/depois (1),
  pessoas, cartões/contas (padrão: os de quem foi — `usaId`/`titularId` do cartão, `quemId`, `Pessoas.donoDe`), orçamento (o compromisso único
  de Viagens perto das datas ou o do RachAI, `rachaiViagem`), hotel, link do roteiro (só o endereço; GuiaXpert como integração = regra zero),
  `rachaiId`. Ao salvar cria/atualiza o evento de `Previsao` (`eventoId`); o confirmado ganha `g.viagem` + `g.evento` (sai da média, como
  "Foi viagem?"). `sugestoes(v)`: janela ± margem (alimentação, transporte, hospedagem, passeios, compras; sinais fortes: cidade do destino
  no texto do banco — qualquer um dos destinos —, aeroporto/terminal/loja de aeroporto, MCC de turismo, moeda estrangeira; nos dias de ida e volta,
  compras pequenas até R$ 300 mesmo na cidade de casa, `config.viagemPequena`), antes até 180 dias (passagem, reserva, aluguel de carro, seguro viagem, hotel/
  destino), estornos da mesma loja; `fora()`: PJ, `recorrenteId`, assinaturas, transferências/faturas/boletos/investimento, parcela k>1,
  grande sem relação (`config.viagemLimite`, 1500), regra "não" da loja. Pendente confirmada: a etiqueta vai para o definitivo
  (`PreAut.substituir` → `gastoId`). `confirmar` grava `decisoes` e a regra por loja (`config.viagemRegras`, por `Origem`); `parte` usa
  `Divisao.aplicar`. `resumo(v)`: total, por categoria/dia/pessoa/cartão, fases, orçamento, por dia/pessoa, pendentes, a receber, RachAI.
  `detectar()`: sufixo comum da cidade colada pelo banco ("…GRAMADOBR") em ≥ 3 gastos em ≤ 5 dias, que não seja a cidade de casa
  (180 dias antes), e as suspeitas de combustível do `Previsao` → 📥 "viagem". mes-a-mes 1.0.2: ✈️ no mês com viagem (`Viagem.noMes`).
  Complementos do dono: vários destinos; aeroporto/terminal como sinal forte; nos dias de ida/volta, compras pequenas contam mesmo em casa;
  hora de saída/chegada (`horaInicio`/`horaFim`, a margem daquele lado deixa de valer) perguntada no 📥 ("Qual foi o PRIMEIRO / o ÚLTIMO gasto
  da viagem?", lista do dia por `g.hora`); o que vem antes/depois fica fora (`foraDaHora`). `g.hora`: nuvem 1.15.6 (campo "hora" do robô),
  print-colar e canhotos (canhotos 1.1.1 leva a hora do canhoto ao lançamento do banco sem hora). **GastoCodec** (index): coluna 25 com os campos
  fora das colunas fixas (JSON; `fluxo` só se diferente do grupo) — antes, com > 200 lançamentos no modo "só neste aparelho", descRobo, idRobo,
  contraparte, paraQuem, divisao, viagem, hora e ficha se perdiam ao recarregar; o pacote antigo abre igual. "Como foi" (`meio`: aviao/carro/
  onibus/outro/misto; vazio = misto) escolhe os sinais fortes (`RX_AERO`/`RX_CARRO`/rodoviária) e as palavras de antes (`ehAntes`: base +
  aérea se avião + ônibus se ônibus); `km` → `resumo().combEstimado` (Desloc.veiculo). Teste: `teste/teste-viagem.js`.
  **3.99 — Quanto o carro custa.** `modulos/compra-parcelada.js` 1.0.0 (`window.CompraParcelada`, coleção nova `compras_parceladas`; visão
  da casa: segue a 1ª parcela): a FICHA da compra parcelada {total, n, vp, data do pagamento, hora, loja, final, cartaoId, grupo, sub,
  paraQuem, veiculoId, docId, desc, estado, gastoIds}. `ligar`: a parcela "01/N" (valor ÷ N, ±R$ 0,05; data da ficha até +3 dias; final,
  cartão e loja desempatam; empate não liga) e as irmãs (mesma descrição sem k/N, mesmo N, valor e cartão, até (N+1)×31 dias) ganham
  `compraId`, categoria, pessoa, carro, docId e a descrição + k/N (`editadoPessoa`); nunca cria gasto. `gasto.novo` → `ligarTudo`.
  canhotos 1.2.0: `it.parcelas > 1` casa pela 01/N (candidatos e `perto`), `aplicar` cria/atualiza a ficha e guarda a foto no cofre
  (`ArquivosFamilia.guardar`, tipo 'comprovante', ligado à ficha); "Esperar o banco" parcelado = ficha aguardando; seletor de carro na
  classificação. print-colar 1.3.0: "em 5x de R$ X" (o valor da parcela não vira item) → no cartão do robô, a ficha; a imagem
  compartilhada pergunta "print do banco ou nota/canhoto/orçamento?" (`pc-dest` → `processar` ou `Canhotos.processar`).
  `modulos/veiculos.js` 1.0.0 (`window.Veiculos`, coleção nova `veiculos`, da casa por padrão; tela `b-carro`, menu 🚗 Carro): apelido (nunca
  a placa), `g.veiculoId` (um carro só → grava em todos do Veículo; dois → 📥 "Qual carro?" + `config.veicRegras` por Origem); categorias
  novas em `ST.categorias.VEICULO` (uma vez, `config.veic399`); a antiga "Mecânico / Eletrico / Funilaria" continua e o 📥 oferece
  reclassificar item a item (`config.veicReclassNao`). `relatorio(vid, mes)`: blocos ter/usar/manutenção por `bloco(sub)`, por categoria,
  contratado (fichas) × caiu no mês, itens com documento, 12 meses e média. `eventoServico(x)` monta o evento para o OmniLifeONE
  (servico_veiculo_feito) — NÃO envia (regra zero). Teste: `teste/teste-carro.js`.
  **3.147 — Desfazer uma importação por 7 dias (Carteira → Importações) e a conferência da declaração em espanhol (28/Nov/2026).** `modulos/importacoes.js` 1.0.0: `salvarDeclaracaoTela` (index.html) chama `Importacoes.antes(rótulo)` antes de aplicar e `Importacoes.depois(foto)` no fim; o lote (rótulo "declaracao:<ano>", mostrado no idioma de quem olha) guarda os ids CRIADOS (posicoes, patrimonio_iliquido, recorrentes, pessoas, gastos, tax.declaracoes) e a cópia de ANTES dos itens que mudaram (posicoes, patrimonio_iliquido, recorrentes, pessoas). `ST.importacoes` (coleção reservada). Cartão "Importações" no ponto `investify.carteira.topo` (aparece também com a carteira vazia) com [Desfazer importação] (confirm): apaga os criados que ainda existem e devolve os alterados como eram; o lote fica 7 dias (depois some, com a cópia). O aviso depois de salvar diz onde desfazer. ES: `abrirDeclaracao` com `T(pt, en, es)`, `CAMPOS_DEC_ES`, `Tax.GRUPOS_BENS[k].es`; `declaracao-escolhas.js` 1.2.1 com o ES de todos os textos (rascunho, revisar). Teste `teste-3147-importacoes.js` (16).
  **3.147 (junto) — O cartão 🔑 mostra a lista nova (28/Nov/2026, pedido do dono).** `modulos/pistas-pdf.js` 1.2.0: o cartão em Configurações lê `intake_file_password_list` (pelo `MoneyNuvem.intake`, só com a nuvem da família aberta) e mostra "Cadastrados (N)" com cada item mascarado como na tela comum (rótulo · tipo ···2 últimos), ou "Nada cadastrado ainda"; lê de novo ao fechar a tela comum (e no máximo a cada 30 s ao redesenhar), e só troca o pedaço `.pp-nova` (o cartão fica aberto). Com a lista nova cheia, a lista antiga (`pistas_pdf`) sai: vai ao robô, pelo espelho, o pacote `{acao:'pistas', adicionar:[], apagar:[ids antigos]}` e, só se entrou na fila, a coleção fica vazia (o bloco "Mudou de lugar" some). A quantidade vai em `ST.config.senhasArquivosN`, que `visao-casa.js` 1.6.1 trata como config da casa: quem vê "Só a casa" vê só "N cadastrados pelo responsável", sem lista e sem [Abrir]. Teste `teste-pistas-pdf.js` (32).
  **3.151.1 (consolidada, junto) — 📥 e a conferência da declaração (29/Nov/2026, feedback do dono pelo chat principal; fichas inbox RN-15 a RN-17 e declaracao RN-27 a RN-33).** 📥: `print-colar.js` 1.6.1 tira o botão de carregar do topo (fora da visão da casa); `#inbOrdem` vira um botão que alterna na linha da busca; `a-receber.js` 1.2.0: cartão próprio no `inbox.topo` com `ar-inbox-abrir` (fecha o 📥 e vai a A receber) e `ar-inbox-ciente` (`config.arCiente` = assinatura de pedidos, valores e atrasos). Declaração: `declaracao-escolhas.js` 1.4.0 — seções em `<details>` fechadas, `indice()` (chips com contagem e ✓), `INVEST` (03, 04, 07, 08 e exterior) desmarcados com a linha do custo, a discriminação inteira ao tocar no nome; `abrirDeclaracao()`: do .DEC, "Resumo do imposto (opcional)" fechado sem `tx-falta`, linhas `.dec-abre` (texto inteiro, abre/recolhe por toque e Enter/Espaço), `DecVolta` ("← Voltar ao 📥" e o Voltar do aparelho, com `history.pushState`; o X limpa); `irpf-dec.js` 1.2.0: retificadora pelo cabeçalho (posição 21, só quando 1), 📥 com a mais nova primeiro e "(entra só no histórico)"; `Tax.lerDeclaracaoSolta`: retificadora só pelo tipo escrito. Testes `teste-31511-declaracao.js` (19), `teste-3151-inbox.js` (18); ajustados `teste-3150-declaracao.js`, `teste-declaracao-apps.js`.
  **3.151.1 — O valor pelo sentido e o entre contas (29/Nov/2026, dono; ficha lancamentos RN-22 e RN-23).** `modulos/valor-exibido.js` 1.0.0: `ValorExibido.de(g)` → {texto, classe ('up'|'down'|'neutro'), selo, tipo} e `celula(g)` (Lançamentos, o dia do calendário, a lista da busca, o 📥 "confirmar"); `entreContas(g)` (manual > fatura > Pix/TED/DOC com nome da casa); `ajustar(r)` no fim do `Gasto.arruma` (os novos já nascem 'transferencia'); `migrar()` uma vez (`config.entreContas31511`, `fluxoAntes31511`, `desfazer()`); ponto `lancamento.form` com "Não é entre contas"/"É entre contas" (`entreContasManual`). `Gasto.caixa`/`porMes` têm a chave `transferencia` (fora de entrada/saida/aplicacao); `saldo-banco.js` 2.6.4 move o saldo pelo `lado`. CSS `.neutro` = `var(--txt)`.
  **3.156 — AssistONE visual 1.2.5 e espera de 30 s (11/Dez/2026; pedido da conversa ASSISTONE, trazido pelo dono).** `assistone/assistone-visual.js` e `assistone/assistone-visual.css` copiados sem editar da main do `assist-one` (`balao/visual/`, 1.2.5: aos 15 s a conversa avisa que está demorando; aos 30 s mostra o erro e devolve a caixa de escrever); `?v=1.2.5` no `index.html` e no `sw.js`. `modulos/assist-hermes.js` 1.1.2: a espera pela resposta caiu de 75 s para 30 s, igual ao prazo do visual. `sw.js` v156. Nenhuma tabela, função de banco ou integração nova.
  **3.155 — Custos em 3 abas e "Sincronizar com o banco agora" (30/Nov/2026; fichas `custos-e-categorias` seção 10, RN-28 a RN-42, e `sincronizar`, RN-1 a RN-6; protótipo aprovado pelo dono, P-C4 a P-C10 ok).** `modulos/custos.js` 1.0.0 (sem coleção; `config.custosCat` e `recorrente.imovelId`; a aba em `localStorage moneytrio.custos.aba`): `viewBCustos()` (index.html) desenha as abas `htmlAbas()` e, por aba, `htmlGestao()` (Por categoria `porCategoria()` + o ponto `custos.contas`), `htmlPlanejados()` (`impostos()` com o IPTU por imóvel — `imovelDoIptu()`, a pergunta no 📥 `inbox.grupos 'confirmar'` — e o repasse pelo `Aluguel.fichas()`; `htmlViagens()`; o ponto `planejados.parcelados`; `htmlMaterial()`), `htmlDetalhe()` (`detalhe()`: Veículo por tipo com o combustível fora das viagens e o das viagens em linha própria, Habitação, Dependentes por pessoa) e `htmlAcomp()` (grupo: barras por mês, a nota do mês acima da média, `configGrupo()` em tabela (Categoria · Todo mês · Varia um pouco · Avisar acima de, este gravando `OrcamentoMes.salvar`); `data-total`/`data-media` de 12 meses iguais aos do Detalhamento; viagem: barras por dia + `Viagem.html()`; material: por filho + a tela `b-material`; Veículo também `Veiculos.cadastro()` "Meus veículos", `veiculos.js` 1.0.5, sem o resumo antigo; o 📄, o "Enviar ao Drive" de cada serviço e os serviços parcelados ficam na lista de lançamentos do mês: `Veiculos.extras(g)`, `Veiculos.servicos(mes)`). Menu: `ABAS.budget` com `menu:false` em b-viagens/b-carro/b-material (fora do ☰ e do Barra.disponiveis; o atalho já fixado continua); `irPara()` leva os ids antigos (e b-desloc) para Custos. `contas-mes.js` 1.5.0: o cartão virou Vencimentos (semanas de segunda a domingo, a de hoje aberta; meses seguintes; filtros `filtrar({modo, pend, conta, cat, ver})`; Pontuais e Agenda como `ver`). `saldo-previsto.js` 1.6.0: `custos.contas` → `compacto()` (um `<details>` por conta). `viagem.js` 1.1.0: `noPeriodo()`, `entraSozinho()` (P-C4), `itens()` = marcados + período − tirados, `tirarDaViagem()`, `migrar()` (horas 00:00/23:59 e nome); sugestões só fora do período. `previsao.js` 1.4.0 (sem a provisão das viagens longas e sem o cartão de eventos; `eventoNoMes` = 0: viagem "de carro" não soma gasolina) e `planejados.js` 1.1.0 (sem tela; a coleção `viagens_longas` continua registrada). Sincronizar: `modulos/sincronizar.js` 1.0.0 (cartão `config.todos` com `data-recurso="sincronizar-banco"`, `Sincronizar.html()` também na tela final do Limpar e recarregar), `nuvem.js` 1.21.0 (`podeSincronizar()`, `sincronizar()` → RPC `money_sincronizar_agora`, aplicada em 30/Nov/2026). Revisão do PR #113: `valor-exibido.js` 1.1.0 (`moeda()` "−R$", `custo()` "+R$" verde), filtros de Vencimentos no componente `bf-menu` de Lançamentos, Nova viagem com data de hoje e hora 24 h em texto. Testes: `teste/teste-custos-3155.js` (100, com `revisao()`), `teste/teste-sincronizar.js` (23).
  **3.154 — Limpar e recarregar os dados financeiros (30/Nov/2026; ficha `limpar-e-recarregar`, RN-1 a RN-14; dono R-1 a R-3, nome trocado pelo dono: era "Recomeçar").** `modulos/limpar-recarregar.js` 1.0.0 (sem coleção): cartão em Configurações → BudgetONE (`config.todos`, `data-sec="budget"`, `data-recurso="limpar-recarregar"`; some para quem vê só a casa: `Escopo.soCasa()`); a tela explica o que FICA e o que SAI, pede o backup (`Store.exportar`; erro ao gerar = nada apagado; a pessoa marca "Baixei") e a palavra LIMPAR/CLEAR/LIMPIAR. `montar(estado)`: as listas `SAI` (pagamentos, transferências, extratos, preços, comprovantes, saldos, faturas, declaração `tax.*`…) ficam vazias; pela origem (R-1: o que veio do robô sai, o feito à mão fica, na dúvida fica): lançamentos `saiGasto` (idRobo, `rb_…`, origem robo/ofx/planilha/print/importado/extrato/recorrente; `manual`/`rachai` ficam; os sem marca num grupo na tela, com a caixa "Apagar também" desmarcada: `semMarca`, `montar(estado, {semMarca})`), posições `saiPosicao` (doBanco/doExtrato) e os movimentos delas + os `importado`, contas fixas `saiRecorrente` (`auto`, `dirpf`); `SAI_CFG` sai do config; o resto fica igual; grava `Store.estado.limparEm`; `ST = Store.estado` (o global `let`). Tela final "O que acontece depois" com a última entrega do robô (`MoneyNuvem.caixaUltima()`, atualiza a cada 15 s). `nuvem.js` 1.20.0: `MoneyNuvem.limparRecarregar()` sobe as exclusões com `Sinc.limpando` (a trava de 20 não pergunta, só aqui) e chama `money_entrada_limpar` (já existia; nada de SQL novo); `Sinc.limpezaAntes()` (antes de enviar, só com fila: GET de `config|limparEm`) e a busca: marca mais nova que algum item da fila → `limpezaVelha` apaga a cópia local e a fila e recarrega. `visao-casa.js` 1.6.3: `limparEm` em `CASA_CONFIG`. O espelho não manda exclusões. Teste: `teste/teste-limpar-recarregar.js` (50).
  **3.153 — O salário com histórico (30/Nov/2026; ficha `salario`, RN-1 a RN-22, "pode o salário" do dono).** `modulos/vinculos.js` 1.0.0 (coleção reservada `vinculos`): o vínculo (pessoa + empregador + admissão/saída + tipo) e o salário de cada época em `r.sal.valores` (+ `r.valores` do líquido); `Salarios.salEm(r, iso)` no `doMes` (FiscalONE, previsto); o mês com holerite usa `v.holerites[AAAA-MM]`. `migrar()` liga cada salário de hoje a um vínculo (e a PJ com pró-labore vira vínculo `pj` com `empresaId`), sem mudar nada no salário. Leitores no aparelho, sem IA: `lerCarteira` (PDF da Carteira de Trabalho Digital pelo leiaute conferido no PDF real: linha do período, rótulos, anotações com "com efeito a partir de", quebras de página e de linha), `lerHolerite` (2 leiautes; 2 cópias na página contam uma; o PDF com lixo antes do `%PDF` é cortado; benefícios, descontos, adiantamento), `daFgts` (bruto = depósito ÷ 8%, só meses passados). Prévia editável no `genModal` (`abrirImportarHistorico`), gravada como lote do `importacoes.js` 1.0.1 (agora com `vinculos` e `beneficios`). `daDeclaracao(d)` no `salvarDeclaracaoTela` (confirma/cria o vínculo do ano, nunca o salário). 📥 grupo `trabalho` (INBOX_GRUPOS): salário que caiu mudou 2 meses, transferência da PJ sem categoria (a resposta grava `t.sub`, lida por `PJ.categoria`), entrada fora do normal (`g.salTipo` + `g.extra`). Tela: `viewBRenda` (Visão geral primeiro, índice `.renda-indice`, `Vinculos.bloco()` e `blocoEmpresas()`; o que é da PJ fica fora e entram o pró-labore e os lucros de `PJ.resumo`), `abrirNovaRenda(tipo)` (grupos `GRUPOS_NOVA_RENDA`; o salário e a renda de hoje ganham o `prefixo` dos grupos), `abrirNovoValor`. Teste `teste-salario-vinculos.js` (54), personas `salarioExemplo`/`salarioSmith`.
  **3.152.1 — As parcelas de dívidas no grupo certo (30/Nov/2026; ficha carteira, histórico).** `dividas.js` 1.3.1: `grupoDaDivida(d, ult)` no `doMes` — imóvel → `HABITACAO`, veículo → `VEICULO` (bem ligado, `Consorcio.cotas()` tipo, ou o nome); "outra" no grupo do último pagamento reconhecido (de saída, nunca `OUTROS`), senão `BANCARIOS`; a sub do pagamento só quando o grupo é o mesmo. Persona Família Exemplo ganhou `dividasGrupo` (financiamento do carro e um empréstimo, cadastrados pelo teste).
  **3.152 — Carteira em três partes, bruto × líquido e as parcelas das dívidas (29/Nov/2026, dono #18; ficha `carteira`).** `modulos/carteira-partes.js` 1.0.0: abas "💼 Investimentos · 🏠 Bens · 💳 Dívidas" no topo da Carteira (`localStorage 'moneytrio.carteira.parte'`), a linha "Patrimônio bruto (investimentos + bens) · 💳 Dívidas (à parte)"; fora na visão da casa. `patrimonio-iliquido.js` 1.3.0 (`cartao` exposto; o cartão sai do topo de Investimentos), `dividas.js` 1.3.0 (`cartao`; `parcelasVistas` = fatura + extrato da cota + lançamentos; `reajuste` = pessoa > histórico da cota 12+ meses > IPCA, financiamento fixo; `projecao(anos, ipca)` por ano até o `quitaEm`; `doMes(mes)` como conta certa, uma vez só com conta fixa; `ehParcelaDeAlguma`; `parcelaQuaseFixa` (≤3% troca sozinho) e `perguntasParcela` no 📥 'avisos'; campo "Correção anual da parcela (%)"; cache `ativas()` de 1,5 s). `patrimonio-mes.js` 1.2.0: `realDe` bruto; `aplicarModo`/`botao` ("Bruto · Líquido", `localStorage 'moneytrio.patrimonio.modo'`) no Fluxo e na Evolução do patrimônio. `Orcamento.projetar`: as parcelas reconhecidas saem da média do grupo e entram em `p.dividas` (linha "💳 Parcelas de dívidas" no `viewBFuturo`, somada no total e nos KPIs). `previsao.js` 1.3.0: `Dividas.doMes` nas contas certas e fora da média dos variáveis. Teste `teste-3152-carteira.js` (56).
  **3.151.2 — A fatura pela mesma conexão do banco (29/Nov/2026; ficha saldo-previsto RN-24 b).** `saldo-banco.js` 2.6.5: `receber()` grava `r.itemId` do `conexao_id` do robô (financas-robo #45: 12 caracteres do sha256 do item da Pluggy) e, sem ele, do `item_id` antigo; `contaDaFatura` (saldo-previsto) compara `itemId` do cartão e da conta. Persona Família Smith ganhou `conexao` (duas contas no Banco Alfa e o cartão Alfa sem titular) e `abertura` na conta do John.
  **3.151.1 — Etiqueta do calendário do menu sem "…" (29/Nov/2026, achado pela trava de testes no CI; ficha lancamentos RN-21).** `calendario-menu.js` 1.2.2: recolhido, a etiqueta mostra "Novembro de 2026" quando cabe; se `scrollWidth > clientWidth` (fonte mais larga que a Inter, como a DejaVu do runner do GitHub, ou mês comprido), troca para `I18n.mesAno` ("Nov/2026"); o aria-label guarda o nome inteiro. `teste-desktop.js` aceita as duas formas e confere o aria-label.
  **3.151.1 — Datas com o mês em letras e os filtros de coluna (29/Nov/2026, dono; ficha lancamentos RN-20 e RN-21).** `I18n.data`: PT/ES "01/Nov/2026" (ES com a primeira maiúscula), EN "Nov 01, 2026" (semAno: "Nov 01"); `DataEsperta.mostrar` usa `I18n.data` e `ler` entende o mês escrito ("01/Nov/2026", "Nov 01, 2026") além de 01/11/2026, 1/11 e 01112026; `dataHoraCurta`, `tempoRelativo`, os eixos dos gráficos e os módulos (profissionais 1.2.3, saldo-banco 2.6.3, origem 1.1.2, viagem 1.0.4, pj-notas 1.0.1, invest-banco 1.3.1, declaracao-escolhas 1.5.2) passam por ela. Filtros: `bCabecalhoColunas` com `bOrdemBt` (um botão por coluna, aria-sort), `bCatArvore` (Categoria em árvore; grava `bFiltro.subs` com "GRUPO|*" e "GRUPO|categoria", que `Gasto.filtrar` entende), `bListaVertical`; um aberto por vez (toggle), fora/Esc fecham; `.card:has(details.bf-menu[open])` deixa o filtro sair do cartão; `Cal.posicionar` leva o calendário para o `<body>` (camada `.cdt-camada`, z-index 9999) e devolve ao fechar. Testes `teste-31511-filtros.js` (39) e `teste-31511-datas.js` (8).
  **3.151.1 — Consórcio pelo extrato (29/Nov/2026, dono: "por que não aparece a dívida do consórcio imobiliário?"; ficha custos-e-categorias RN-27, CA-11).** `dividas.js` 1.2.0: `doExtrato()` (no `iniciar` e antes dos cartões dos Painéis; salva só quando muda) cria ou atualiza uma dívida por cota de `Consorcio.cotas()`, chave `porCota(grupo, cota)` sem zeros à esquerda; saldo = `total_a_pagar`, % pago, parcela atual, data = o último pagamento do extrato; só atualiza quando é mais novo (o extrato manda sobre o 31/12); `fonteCota` = id do comprovante; `contempladaSabida` mostra "não contemplada". `aplicarCsv`/`lerCsv` e `DeclEscolhas.dividas()` usam `porCota`. Personas: Família Exemplo (contemplada 001234/056 + não contemplada 7788/9, a declaração com 1234/56 pula), Família Smith (não contemplada 5555/10).
  **3.151.1 — Saldo previsto com os números certos, recibos com nome e as personas (29/Nov/2026, defeitos do dono pelo chat principal; ficha `saldo-previsto` RN-18 a RN-21, `inbox` RN-19 a RN-23).** `saldo-previsto.js` 1.5.0: `eventos()` passa as saídas das contas fixas, de TODAS as contas, por `semRepetidas()` (`mesmaFixa`: origens diferentes — robô `auto`, declaração `origem:'dirpf'` ou obs "da declaração", à mão —, uma palavra forte em comum ou a mesma categoria, ±5%, ±3 dias, não de pessoas diferentes; fica a que tem pagamento no histórico, senão a feita à mão, senão a mais antiga) e só depois filtra pela conta; `contaDaFixa(r)` → `{c, ok}`: `contaId` guardado → a mais frequente entre os últimos 6 pagamentos (`g.recorrenteId`, conta pelo `g.contaRobo`; sem ele só se o banco tem uma conta só) → conta só uma → o banco escrito no cadastro que bate com uma conta só → senão o palpite antigo com `ok:false` ("a confirmar"); faturas, pré-autorizações e parcelados: `contaPorBanco`; `migrarContas()` uma vez (`config.contaFixa31511`) grava `contaId` e guarda `contaIdAntes31511` (`desfazerMigracao()`); `alerta()` devolve `confirmar` e `resgate:null` quando alguma saída até o pior dia está "a confirmar"; `frase()` em linhas (título "Conta Itaú da Ana ···1111", "Fica negativa em…", "Pior dia: DD/Mmm/AAAA…", "Resgatar … até …, da … (…)"; sem base, "Pode ficar negativa se estes pagamentos saírem desta conta: confira" com cada pagamento abrindo a conta fixa). `declaracao-escolhas.js` 1.5.1: `aplicar()` não cria a conta fixa quando já existe uma parecida (`jaTem`) e marca as novas com `origem:'dirpf'`. Recibos: `recibo-exterior.js` 1.1.0, `comprovantes.js` 1.11.0 (grupo `recibos` "🧾 Recibos esperando o cartão"; nunca sem nome; casa em R$ fora do cartão; 45 dias → "Escolher o lançamento"). **Personas** (`teste/personas/familias.js`, `teste/teste-personas.js`): Família Exemplo e Família Smith; **todo defeito novo que o dono achar vira um caso numa persona antes da correção**. Na 3.151 as personas dão 16 falhas; na 3.151.1, 29 ok.
  **3.151.1 — Três temas, abrir os dados com a porcentagem e a versão no centro (29/Nov/2026, pedidos do dono pelo chat principal; ficha `docs/specs/tema.md` RN-12 a RN-17).** Temas: `ST.tema` 'dark' | 'perola' | 'light'; `aplicarTema()` põe `data-theme="light"` nos dois claros e `data-tom="perola"` no Pérola (CSS `:root[data-theme="light"][data-tom="perola"]` no fim do `estilo.css`: camadas #F7F0E0/#EEE4CC/#DDD0B0, destaque branco com borda #8F6A1F, menus champanhe, item ativo dourado); `temaDoAparelho()` claro → 'perola'; menu 👤 com `tema-dark|tema-perola|tema-light`; `cTema` com as três. Teste `teste-31511-temas.js` (17); `teste-3148-fundo.js` mede os três temas (51). `nuvem.js` 1.19.2: `Portao.progresso(txt, frac)` — barra (`.nv-prog`, role=progressbar) e "Abrindo os seus dados… 91%" no `depoisDoCadeado`, no lugar de `andar(i + ' / ' + n)`; o `migrar` (preparar a visão da família) escreve a porcentagem e passa a fração para a pílula do Fundo (`visao-casa.js` 1.6.2). `.hub-versao` centralizada logo abaixo da frase dos dados. Teste `teste-31511-progresso.js` (6); `teste-versao-hub.js` ajustado.
  **3.151 — Um botão só para carregar, Como pagou novo, filtros de Lançamentos no computador e o 📥 com busca (29/Nov/2026, pedidos do dono pelo chat principal; ficha `docs/specs/carregar.md`).** `modulos/carregar-doc.js` 1.1.0: `CarregarDoc.botao(extra, ajudaChave)` = "📎 Carregar arquivos e fotos" + "?" com o texto do dono; a janela aceita arquivo, foto, colar (Ctrl+V e `navigator.clipboard`) e arrastar, e tudo vai para `Partilha.perguntar` ("O que é isto?"). `modulos/partilha.js` 1.2.0: destinos `apolice` (→ `Seguros.lerArquivo`) e `outro`; `semLeitor()` diz com clareza quando ainda não há leitor (nada gravado nem apagado); .DEC vai direto para a declaração. Os botões antigos de carregar saíram das telas (as ações continuam registradas para o AssistONE). "Como pagou": `FORMAS_PGTO` novo (crédito, débito na maquininha, Pix, transferência, boleto, boleto agendado, débito automático, tarifa, resgate/aplicação, dinheiro, vale, outro), `Banco.meioDe(g)` deduz pela descrição o "Debito" do robô, migração única `config.meios3151` (o texto antigo fica em `forma`). Lançamentos: busca por nome do meio, conta e valor; no computador (≥1024 px) filtros nos títulos das colunas (`bColunas`, `bCabecalhoColunas`, `bFiltro.ordem`) e a linha compacta (Quem pagou, Como pagou, Marcados). 📥: `InboxBusca`, `inboxOrdem()` (localStorage `moneytrio.inboxOrdem`), janela larga; `comprovantes.js` 1.10.0 `chaveDoc()` junta o mesmo documento ("chegou N vezes", `duplicadoDe`) com arrumação única `config.comprovantesDup3151`. Testes `teste-3151-carregar` (20), `-como-pagou` (9), `-lancamentos` (14), `-inbox` (11).
  **3.150.2 — Declarações antigas só no histórico, e o PDF igual ao .DEC (29/Nov/2026, perguntas do dono pelo chat principal).** `declaracao-escolhas.js` 1.3.1: `soHistorico(d)` — se já há declaração salva de ano mais novo, a conferência vira só um aviso (`.dec-esc[data-historico]`), `ler()` não devolve nada para aplicar e `aplicar()` não mexe em bens, carteira, dívidas, rendas nem contas fixas; as propostas "Levar para o BudgetONE" vêm desmarcadas (`abrirDeclaracao`). `completar(b)` tira o saldo devedor e o grupo/cota da discriminação também quando ela vem do PDF; as chaves fortes são comparadas sem pontos, traços nem zeros à esquerda. `Tax.lerDeclaracao` (PDF): as linhas depois da localização dão RENAVAM, matrícula, IPTU, agência/conta, fora da discriminação. `Tax.salvarDeclaracao`: sem recibo = recibo vazio (a mesma declaração não duplica quando chega por caminhos diferentes). Teste `teste-3150-declaracao.js` (39).
  **3.150.1 — Patrimônio sem descontar a dívida (29/Nov/2026, dono #18: "não tirar automático").** `patrimonioHoje()` e o KPI "Patrimônio total" do Painel do InvestifyONE passam a dar o BRUTO; a dívida (`Dividas.total()`) aparece à parte (no KPI, a linha "💳 Dívidas: R$ X (não descontadas do total)"; no `sub` do patrimonioHoje, "dívidas (à parte, não descontadas)"). De 3.73 a 3.150 ela era descontada. `modulos/dividas.js` 1.1.1 (só o cabeçalho). O histórico das declarações (`Tax.patrimonio`, bruto · dívidas · líquido) não muda. O botão bruto × líquido no gráfico e as parcelas nas projeções ficam na 3.152.
  **3.150 — A declaração do IR, conferida item a item (29/Nov/2026, ficha `docs/specs/declaracao.md`, "pode" do dono).** `modulos/irpf-dec.js` 1.1.0 lê pelo leiaute oficial da Receita (DIRPF, Reg 27 e 28; posições 1-based no PDF): o código do bem (CD_BEM, à parte em `codigoReceita`; o deduzido continua em `codigo` porque é a chave `decRef` dos bens já salvos), matrícula, RENAVAM, IPTU, banco/agência/conta, o grupo/cota e o saldo devedor escritos na descrição, e as Dívidas e Ônus (Reg 28: código, descrição, 31/12 dos dois anos, pago no ano); o CNPJ só sai com os dígitos verificadores certos (o campo pode ter CPF); NR_CPF e NR_CPF_BENEFIC nunca são lidos. `modulos/declaracao-escolhas.js` 1.3.0: a conferência em seções pelo código da Receita (`ORDEM` 01, 02, Consórcios, 03…99; `secoes()`), cada item com selo novo/atualiza/pula (`bens()`: recusado antes, ou o app tem valor mais novo — data depois de 31/12 ou carro pela FIPE), "marcar/desmarcar tudo" por seção, [editar] nome e tipo dos bens sem liquidez (`ST.tax.nomesBens`), veículo = tipo `carro` e liga ao carro que já existe (RENAVAM, ou um carro de cada lado), chaves fortes guardadas no bem, bens reservados; `dividas()`: Reg 28 e o saldo devedor escrito no bem viram proposta em Dívidas (saldo de 31/12 editável, seguro sim/não, ligada ao bem), aplicada com `Dividas.salvar(…, 'declaracao')`; fontes desmarcadas; R$ com milhar (`.rs-campo`, também nos campos do resumo em `abrirDeclaracao()`); janela `larga` e grade a partir de 1024 px. `index.html` → `importarDeclaracao(arquivos, op)`: vários anos de uma vez — o mais recente vai para a conferência, os antigos (`_antigas`) só são guardados em Declarações ao salvar; abre direto também do InvestifyONE (botão do ponto `investify.carteira.topo`, ação `de-importar`). `modulos/dividas.js` 1.1.0: campo `seguro` ('sim'/'nao'/''), mostrado na linha da dívida. Teste `teste-3150-declaracao.js` (32: CA-0 a CA-12); testes antigos da declaração ajustados aos selos novos.
  **3.149 — 📥 mais fácil de percorrer e o mesmo pagamento uma vez só (29/Nov/2026, pedidos do dono pelo chat principal; fichas em `docs/specs/`).** 📥 (`index.html`): `INBOX_GRUPOS` começa por `declaracao`; `abrirInbox()` monta no topo um índice (`nav.inb-indice`, um chip por grupo com a contagem; `[data-inbir]` abre o grupo e rola até ele), a declaração num cartão próprio (`.inb-dec`, de `modulos/irpf-dec.js` 1.0.3, grupo `declaracao`), e os outros grupos como `<details>` fechados quando há mais de 10 itens (até 10, abertos); o que a pessoa abriu fica em `InboxAbertos` e continua aberto depois de uma ação; o 📥 do topo zera. Dentro dos grupos, o mais novo primeiro. Datas do 📥 com o mês escrito (`modulos/saldo-previsto.js` 1.4.0, `dm()` usa `I18n.data(…, {semAno})`: "28/Nov 08:40", EN "Nov/28", o ano quando não é o corrente). `modulos/comprovantes.js` 1.9.0: comprovante novo sem informação útil (`semInfo`, lista `TRIVIAL`) vira dispensado com `semInfo: true` e só aparece na contagem "N e-mails sem informação (ver)" no fim da lista; lista em grupos (declaração / Precisa de você / Não consegui ler / Só informação), aluguel com `x.valor`, consórcio só informação, botões do "outro". `modulos/repetidos.js` 1.0.0: o mesmo pagamento uma vez só (regra A: robô × robô, texto genérico × com recebedor, mesma conta, valor exato, ±1 dia; regra B: criado pelo app × robô, mesma categoria, ±1 %, ±5 dias; `ST.config.repSaiu`, `repJuntados`, `repNao`); `nuvem.js` 1.19.1 aceita o tipo `removido` do robô. `Pessoas.semRotulo()` (pessoas 1.10.0) troca o apelido interno do robô pelo nome do cadastro (apelido 1.1.1, saldo-banco 2.6.2, contas-auto 1.1.1). debito-auto 1.0.2 ignora apelidos de imóvel/pessoa/carro e palavras entre parênteses. A declaração é sempre reservada (comprovantes 1.7.2, irpf-dec 1.0.2). Configurações: abas numa linha ≥ 1024 px, `UX.resumoDe` com a lista dos campos, textos em EN/ES; DataEsperta em ES dia/mês. Testes novos: `teste-3149-*.js` (configuracoes, irpf-escopo, data-es, debito-auto, irpf-topo, repetidos, repetidos-nuvem, comprovantes-lista, sem-rotulo); os testes antigos que clicam dentro do 📥 abrem os grupos antes.
  **3.148 — Fundo animado e o tema claro Pérola (28/Nov/2026, pedido do dono; pacote de design dele, implementação nossa).** `modulos/fundo-animado.js` 1.0.0 põe UMA cena só no `<body>` (`.mt-bg`, fixa, `z-index:-1`, `aria-hidden`, `pointer-events:none`): a do tema (`html[data-theme]` light = Pérola, senão Joia) e do tamanho (≤ 700 px = a leve do celular, 62 peças contra 82); troca sozinha com o tema e o tamanho (MutationObserver no `<html>` + resize), encaixa a cena cobrindo a tela (no computador presa à direita). Diferença do pacote, por desempenho: as barras e os traços saíram de dentro do SVG grande (lá, mexer neles redesenha o SVG inteiro) e viraram camadas próprias; a espiral acende e apaga (opacity) e a linha do gráfico aparece com duas camadas andando ao contrário (transform) no lugar do `stroke-dashoffset`; tudo mexe só com transform e opacity. Parada com `prefers-reduced-motion` e "Reduzir animações" (`html.sem-animacao`), pausada com a aba escondida (`.mt-pausa`), fora com "Tema animado: Desligado" (`html.sem-fundo`). A imagem de fundo antiga saiu do `estilo.css` (31 KB a menos). Nas telas de entrar, digital e PIN (`#nvPortao`, `#lockScreen`, por cima do app) a mesma cena muda para dentro delas, animada (pedido do dono na ficha), com as mesmas regras; as peças só entram depois que a primeira tela (ou a de entrar/PIN, ao abrir) já foi pintada (`PerformanceObserver 'paint'`, 2 quadros e `requestIdleCallback`); `teste-portao-fundo.js` refeito (41). Tela de entrar, CPU 4×, média de 6 aberturas: aparece em 810 → 773 ms (390 px) e 789 → 742 ms (1366 px); a cena entra uns 13 ms depois dela; o toque no campo até o foco, 114 → 132 ms. Pérola: as cores `--mt-*` do pacote viram as variáveis do app no `:root[data-theme="light"]` (fundo, cartão, linhas, textos, as 3 ferramentas e o TRIO mais escuros), e o texto sobre os preenchimentos verde/azul/laranja fica branco. Joia: só o azul do BudgetONE, o vinho do TRIO e o cinza terciário mais acesos. Texto que ficava solto sobre a cena (rodapé, a frase de baixo do Início, a explicação sob o título, a linha do "Colar print") ganha placa de cartão (a frase de cima do Início fica no lugar e, no Pérola, ganha a cor forte: a placa a deixava 12 px mais alta e o passeio do AssistONE, que recorta o topo, passou a falhar); o menu lateral do computador, fundo de cartão. Ícones e logotipo iguais. O AssistONE (da ASSISTONE) não foi tocado e continua legível no Pérola. Teste `teste-3148-fundo.js` (39): cena, só transform/opacity, parada/pausada, e o contraste AA medido nos pixels em Início, Lançamentos, Carteira, Configurações e 📥 × escuro/Pérola × 390/1366 (na 3.147, 20 das 20 combinações tinham texto abaixo de AA). Desempenho (estado fictício grande, CPU 4×, média de 2 rodadas): abrir o app 12,5 → 12,7 s (390) e 12,1 → 12,0 s (1366); trocar de tela igual dentro do ruído (Início 2,1/2,2 s, Lançamentos 1,5/1,5 s, Carteira 0,5/0,4 s, Configurações 1,5/1,4 s, 📥 2,4/2,4 s em 390); parado, o fundo custa uns 35 ms de linha principal a cada 5 s (CPU 4×), sem layout nem recálculo de estilo a mais. Respostas do dono na ficha: quem nunca escolheu o tema segue o aparelho (`temaDoAparelho()` + `aplicarTema()` em `index.html`: `prefers-color-scheme` claro → Pérola, escuro ou sem informação → Joia, e acompanha a troca com o app aberto; a escolha pelo menu 👤 ou por Configurações grava `ST.config.temaEscolhido = true` e vale acima; quem já estava no claro antes da 3.148 conta como escolha); o interruptor do fundo virou "Tema animado" (EN "Animated theme", ES "Tema animado"), logo depois de "Tema" em Configurações (`cFundo`), e a expressão antiga saiu do app; teste `teste-3148-tema.js` (19). Também na 3.148, correção: `modulos/irpf-dec.js` 1.0.1 mostra "Chegou a sua declaração do IR" enquanto a declaração do robô não foi salva, em qualquer estado (antes só no estado 'novo': o pacote que chegou numa versão até a 3.145, mostrado lá como comprovante "Outro · Receita Federal" e tocado em [Guardar só] / [Não é meu], sumia); teste `teste-3148-irpf-antigo.js` (8). Fichas (diretriz SDD do dono, 28/Nov/2026): `docs/specs/fundo-animado.md` e `docs/specs/tema.md`, com `docs/specs/README.md`, `PERGUNTAS.md` e `RASTREABILIDADE.md`.
  **3.146 — A declaração do IR pelo arquivo .DEC (à mão ou pelo robô), e a prévia que lembra (28/Nov/2026).** `modulos/irpf-dec.js` 1.0.0: porta para JS do `leitores/irpf.py` do robô (financas-robo #20), com as mesmas posições e a mesma saída `declaracao{exercicio, ano, total_bens, soma_confere, bens[], pagamentos[], rendimentos[], dependentes[]}` (sem CPF: o do texto vira `***`, o do profissional fica só com `cpf_final`); `paraApp` converte para o formato do leitor de PDF (`itensBens` com `ticker`/`qtd`, pagamentos, fontes, isentos, exclusivos, `dependentesNomes`; o código do bem no grupo é deduzido). FiscalONE → Importar declaração aceita `.dec` (`importarDeclaracao`, o mesmo caminho; aviso "Li o arquivo da declaração: N bens (a soma confere…)"). O comprovante do robô (`subtipo` declaracao_ir → 'outro', `ficha.declaracao`; `comprovantes.js` 1.7.1 o deixa fora das pendências dele) vira o item do 📥 (grupo Comprovantes) "Chegou a sua declaração do IR <ano>: N bens, R$ X" [Ver e confirmar] → a mesma prévia; sai do 📥 quando a declaração é salva (`d.robo` = o id do comprovante). `modulos/declaracao-escolhas.js` 1.2.0: o novo vem marcado; a conta pequena (grupo 06 até R$ 1.000) e o que a pessoa já recusou vêm desmarcados; o que já existe fica como era; a decisão de cada item (`ST.tax.decisoesBens`, chave ticker ou grupo + descrição normalizada: "entra"/"nao") manda no ano seguinte, e os recusados ficam em "Você não quis no patrimônio (N)". A declaração inteira continua guardada em `ST.tax.declaracoes` (FiscalONE → Declarações). Teste `teste-3146-irpf.js` (23; a saída do JS = a do `irpf.py` para o mesmo .DEC fictício).
  **3.145 — Dados para abrir arquivos com senha → tela comum (28/Nov/2026).** `senhas-arquivos.js` (cópia do master do `rootify-one`, `?v=1.0.0`, no `sw.js`). `modulos/pistas-pdf.js` 1.1.0: o cartão em Configurações (mesmo lugar) tem [Abrir] → `SolverSenhasArquivos.abrir()`; o cadastro antigo (3.141) fica só para ler, com "Mudou de lugar: … [Abrir]" (o que já foi ao robô pelo pacote `pistas` continua com ele; nada novo vai por esse caminho). `data-recurso="senhas-arquivos"`; o antigo "pistas-pdf" continua valendo (desligar qualquer um esconde). `nuvem.js` 1.19.0: `Nuvem.intake` = `{grupo() → Sinc.gid, rpc(nome, args)}` só para `intake_file_password_list/add/delete` (nunca `_values`); o erro do `Conta.rest` leva `e.hint`; `Leitor`: ao autorizar o robô (`money_robo_autorizar`) chama `intake_reader_add(p_group, p_app 'moneytrio', p_user, p_name)`; ao remover, `intake_reader_add` (devolve o id do leitor ativo) e `intake_reader_remove(p_id)`; robôs autorizados antes entram ao abrir a lista de robôs (uma vez por sessão). Falha no leitor não impede autorizar nem remover. Testes: `teste-pistas-pdf.js` refeito (21) e `teste-nuvem.js` (+4: leitor e porta).
  **3.144 — Estornos, defeitos, 📥 cheio e Pessoas (feedback do dono, 28/Nov/2026).** `modulos/a-receber.js` 1.1.0: prazo de 45 dias (≈ 2 faturas), "Adiar 15 dias" e "Desistir"; um crédito único de 95–102 % do que falta fecha o pedido; o crédito que fecha um pedido ligado à compra ganha `estornoDe` e, se veio sem categoria, a da compra (os dois se anulam); pontos `lancamento.linha` (⏳/✓ na compra), `budget.painel` e `inbox.topo` (total a receber). `modulos/comprovantes.js` 1.7.0: subtipo `estorno` como o reembolso, ligado à compra pelo `compra_id` (o comprovante da compra e o lançamento dele) ou, sem ele, pela única compra com a mesma loja/descritor, valor (±1 %) e final; usa o pedido que a pessoa já tinha feito. `index.html`: `FitaBudget` diz "bem acima do mês passado (R$ X)" acima de 300 %; `RX_PAGTO_DEB_AUTO` (o "PAGAMENTO DEBITO AUTOMATICO" sozinho) entra em `ehPagtoFatura`; `Recorrente.detectar` e `Origem.grupos` (origem.js 1.1.1) pulam o pagamento da fatura; `Pagamento.achar` com índice rid|data (refeito quando a lista muda); o 📥 mostra 50 itens por grupo e "Mostrar mais" (`inboxPartes` separa os `<li>` de fora). `modulos/folha-editar.js` 1.0.0 (novo, `window.Folha`): a folha de edição — tela inteira no celular, painel no computador, faixa "Editando", lista travada, [Cancelar] [Salvar] fixos, Voltar/Esc = Cancelar (pergunta se mudou), a rolagem volta ao ponto. `modulos/pessoas.js` 1.9.0: `titularVer` (o dono que o robô manda pelo nome atual; sem ficha, "É X?"), usado em saldo-banco 2.6.1, saldo-previsto 1.3.2 e cartoes 1.4.1; Nome + `completo` (nome completo, "Mais detalhes") + chips do extrato (`sugestoesBanco`) + "Convidar para o MoneyTRIO"; `migrar3144` (uma vez: da Família, o nome do cadastro vira Nome e o apelido, código do robô, vai para `aliases` e `codigo`; guarda `antes3144`); `codigoDe` (o que os registros gravam no "quem", 3.68; contraparte 1.0.1 também); o desenho: Família / Pessoas próximas / Empresas com "+ Adicionar" cada, `papelDe` (deduzido), `RELACOES`/`REGRAS_REL`, `regraDe`/`aplicarRegra` (no `gasto.novo`: o Pix sem categoria de/para quem é próximo vira a categoria da relação — só no app), `contasNoNome` (terceiros.js). `modulos/visao-casa.js` 1.6.0: toda a Família (tipo casa) entra na parte da casa, menos o chefe (`vcEu` ou `minhaFicha`; sem saber quem é o chefe, só a lista marcada de antes); "Sim, mora comigo" para quem parece de fora. Item 11, conta fixa automática (resposta do dono: assinaturas viram conta fixa): `modulos/contas-auto.js` 1.1.0 (novo) cria sozinho a conta fixa do que se repete em 2 meses seguidos, com os pagamentos ligados; `modulos/contas-mes.js` 1.4.0 agrupa primeiro pelo dia (±5) — uma conta por mês até ±40 % da mediana é a mesma conta (reajuste: vale o valor novo que se repete; variável: `varia`, `ultimoValor`, "≈ R$ X (varia)"); parcelas, anual e pagamento único não entram como mensais; conta de terceiro (ou `paraQuemId` de quem não é da Família) não entra; o mesmo recebedor e dia de uma conta detectada atualiza o valor (`autoOrigem`) em vez de criar outra. Testes `teste/teste-3144-estornos.js`, `teste-3144-bugs.js`, `teste-3144-inbox.js`, `teste-3144-pessoas.js`, `teste-3144-contas.js` e `teste-contas-auto.js` (fictícios).
  **3.143 — Desempenho com muitos lançamentos (pedido do dono: "lento no geral").** Medido com dados fictícios do tamanho dos reais (mais de 2.000 lançamentos) e perfil de CPU: 99 % do tempo de cada troca de tela ia para `renderTopo` → `renderInboxN`, que montava a lista inteira do 📥 (com o HTML e o cruzamento de comprovantes, canhotos, notas e recibos com todos os lançamentos) só para contar. Agora: `index.html` `InboxN.contar()` guarda o número e só reconta quando muda `Store.salvos` (novo: contador de cada `Store.salvar`, porque a hora sozinha pode repetir), o número de lançamentos, o dia, o idioma, o objeto `Store.estado`, ou depois de 1 minuto; `abrirInbox` continua montando a lista na hora; `Store.salvar(true)` (só qual app está aberto, chamado por `abrirApp`) não conta como mudança de dados, para entrar num app pelo 🏠 não recontar. `Recorrente.conciliarAutomatico`: cada texto vira palavras uma vez por conciliação (chegada de pacote do robô). `comprovantes.js` 1.6.1: `ligarTudo(forcar)` só cruza de novo quando muda a chave (lançamentos, `Store.salvos`, comprovantes, pagamentos, pendentes do cartão, pré-autorizações) ou a lista; os "já usados" (`nfGastoId`, `pagoId`) são montados uma vez por passada; o `gasto.novo` de um lote do robô cruza uma vez só, no fim do lote (microtarefa); `_dias` exposto para o teste. `canhotos.js` 1.4.1 e `recibo-exterior.js` 1.0.2: `dias()` com a data convertida uma vez (cache); o `inbox.grupos` do recibo só religa quando os dados mudam. Teste `teste/teste-3143.js` (fictício).
  **3.142 — "Quem é da casa" arrumado (pedido urgente do dono, com print do celular).** `modulos/visao-casa.js` 1.5.0: o chefe sempre no topo da lista ("Nome (você · chefe)", caixa marcada e `disabled`, "editar" → `ps-abrir` da ficha dele; vem de `chefeEJuntar().eu` ou `Pessoas.minhaFicha()`); cada pessoa numa `div.vc-pessoa` e o aviso "Esta pessoa é da família? [Não, é de fora]" numa `div.aviso-box.vc-de-fora` própria embaixo do nome (antes `span` ao lado do nome, que quebrava em duas caixas sobrepostas no celular; CSS em `estilo.css` 3.142); `suspeita(p)` = `Pessoas.pareceDeFora(p)` sem `p.familiaConfirmada`: a caixa nunca vem marcada, não conta em `Escopo.preparar` (nem libera o "Preparar") até a pessoa marcar (marcar grava `familiaConfirmada`); "Não, é de fora" com "Desfazer" (toast com ação, 8 s); frase curta "Marque quem mora com você…" fora do alcance do "ler mais"; o texto "Você (o chefe) vê tudo e não precisa estar na lista" saiu; ES completo no cartão (e `'editar':'editar'` em frases-es, que antes caía no inglês). `modulos/pessoas.js` 1.8.0: em Pessoas da família, o chefe (`minhaFicha`) primeiro, com "(você)". Nenhum outro aviso dentro de linha de nome no app (o `span.aviso-box` era o único). `modulos/pessoas.js` 1.8.0 (complemento): o seletor de papel do "Confirme" com 3 opções (Responsável · Dependente · "Não é da família (de fora)" → `paraFora`: tipo 'outra', sai de `visaoCasa`, toast com Desfazer); quem `pareceDeFora` já vem com a 3ª e "é isso? [Sim]" (`ps-fora`), nunca "escolha…"; o chefe (`minhaFicha`) no topo com "(você · chefe)", sem seletor ("Responsável 🔒") e, no formulário, Tipo e Papel travados; `papeisPorConfirmar` ignora o chefe; escolher um papel da casa para quem parece de fora grava `familiaConfirmada`. `foraParaOutras()` (uma vez, `cfg().pessoasFora3142`, no `iniciar`): ficha da casa que parece de fora, sem `uid`, sem `familiaConfirmada` e sem lançamento com `escopo: 'casa'` ligado a ela, vai para 'outra' com um aviso só (Desfazer). Formulário: abre no topo (`abrirForm`: `scrollIntoView` + foco no Tipo sem rolar; antes o foco ia ao Apelido), Tipo em destaque (`.ps-tipo-destaque`) com os rótulos "Da casa (família)" / "Outras pessoas (não é da família)" / "Empresas e instituições" (`TIPOS_FORM`, PT/EN/ES) e "Parece alguém de fora da família. É isso?"; a célula da linha do formulário quebra linha (rótulos e dicas eram cortados no tablet), dicas embaixo do campo no monitor grande, `scroll-margin-top` para o cabeçalho fixo da tabela não cobrir o título; ES completo na tela (47 textos). `modulos/veiculos.js` 1.0.4: as categorias do Veículo entram também no `iniciar` (antes só por um laço de 500 ms, que às vezes chegava depois do primeiro desenho: o seletor de categorias do Painel do Budget saía com ou sem elas). `ps-abrir` (tocar no nome no saldo do banco, "editar" do chefe) abre a ficha no topo com o foco no Apelido, sem rolar; `ps-editar` com o foco no Tipo. `teste-fumaca-telas.js`: a data da versão também em ES vira o texto fixo; a normalização roda de novo na hora da foto e da leitura do HTML (sob carga a tela se redesenhava sozinha e a versão voltava numa das cópias) e o `style` sai na forma canônica do navegador; espera `veic399` nas duas cópias; REGRA FIXA — 360, 390, 768, 1366, 1920 e 2560 px, em PT, EN e ES (as duas cópias ao mesmo tempo, telas de 3 em 3). Teste `teste-3142.js` (61; fotos de "Quem é da casa" e de Pessoas da família nas 6 larguras × 3 idiomas: chefe no topo e travado, inquilino desmarcado e fora da casa, Desfazer, marcar confirma, renomear o chefe muda em todo o app, aviso dentro do cartão e botão inteiro com foto nas 6 larguras × 3 idiomas).
  **3.141 — Dados para abrir PDFs com senha (cofre de pistas da família), o carro pela Tabela FIPE e "Tag e pedágio".** (1) `modulos/pistas-pdf.js` 1.0.0 (`config.todos`, logo depois de "Contas de outras pessoas"; `data-recurso`/`data-ajuda` "pistas-pdf"): lista com rótulo, tipo e o número mascarado (só `final2`); "+ Adicionar" (rótulo, tipo cpf|cnpj|cep|nasc, número com dígito verificador do CPF/CNPJ, CEP de 8 dígitos, nascimento DD/MM/AAAA existente e no passado) e "Apagar" com `confirm`. Cada mudança vai ao robô pelo mesmo canal de `terceiros.js` (`MoneyNuvem.espelho.enfileirar`, fila fechada com a CF → `money_espelho_saida` cifrado para a chave do robô): `{v:1, acao:'pistas', id:'pistas-<timestamp>', em, quem_editou:'app', versao_app, adicionar:[{id, rotulo, tipo, valor}], apagar:[id]}`; a lista do app (`ST.pistas_pdf` = `{id, rotulo, tipo, final2, criadoEm}`, escopo reservado) só muda depois que o pacote entrou na fila (sem nuvem aberta ou sem `vejoTudo`: não cadastra). Quem vê "Só a casa" não vê o cartão nem cadastra. Lugar "pistas-pdf" no `assistone-mapa.json`; recurso "pistas-pdf" em `recursos-do-app.json`; linha no rodapé de privacidade. (2) `modulos/fipe.js` 1.0.0: API FIPE da Parallelum v2 (`https://fipe.parallelum.com.br/api/v2`, gratuita, sem chave, CORS aberto, 500 consultas/dia por IP); no formulário do carro de `bens.js` 1.1.0, o bloco "Tabela FIPE" (carro/moto → marca → modelo → ano, listas em memória) preenche marca, modelo, ano e o valor e guarda `x.carro.fipe = {tipo, marca, modelo, ano, codigo, valor, ref, mes, em, falhou?}`; `iniciar` (3 s depois de abrir) consulta 1× por mês cada veículo pelo código (`/{tipo}/{codigo}/years/{ano}`), e enquanto a FIPE do mês não sai (começo do mês) tenta de novo a cada abertura; falha ou 429 → fica o último valor e a data (`falhou`), nunca zera; "Usar o valor que eu acho" (`x.valorManual`, marcado sozinho ao mexer no valor) não atualiza. Nota "Tabela FIPE de <mês>" na lista pelo ponto `iliquido.valor`. Só tipo/marca/modelo/ano saem do app. Palavras "tabela fipe" no lugar "bens" do mapa. (3) Veículo · "Sem Parar / Pedagio" → "Tag e pedágio" (EN "Toll tag and tolls", ES "Telepeaje y peajes"; pedido do dono): `modulos/categorias.js` 1.1.0 — migração uma vez (`ST.config.cat3141`) por `Categorias.renomear`, que agora também leva o limite do orçamento (id `GRUPO|sub`; se o novo já tem limite, fica o dele), as regras aprendidas em `ST.config` (`lojaRegras`, `itemRegras`…) e `resumo[].orc`; o nome antigo é apelido FIXO (`FIXOS`, vale sem o mapa); `nuvem.js` 1.18.1 chama `Categorias.alias` no `converter` do robô (antes de comparar com o que já existe); `Store.importarTexto` roda `Categorias.migrar()` (backup antigo); `veiculos.js` 1.0.3 e o modelo de compromisso com o nome novo. Testes `teste-pistas-pdf.js` (24), `teste-fipe.js` (25) e `teste-tag-pedagio.js` (15), fictícios (CPF/CNPJ de exemplo de documentação; FIPE simulada).
  **3.140 — Carregar documento, Imóveis/carro/bens guiado, cotações dos EUA pelo servidor.** (V) `modulos/carregar-doc.js` 1.0.0 (`investify.carteira.topo`): os 5 botões do topo da Carteira viraram 2 — "📎 Carregar documento" (arquivo, foto ou colar; ⓘ com o que o app entende; `.json` ainda vai para `ImportarPosicoes.deArquivo`, o resto para `Partilha.perguntar`) e "🏠 Imóveis, carro e outros bens"; `partilha.js` 1.1.0 ganhou fgts, declaração, informe, imóvel e print (palpite pelo nome e pelo texto; `ir` chama `Fgts.lerArquivos`, `importarDeclaracao`, `lerDocumentosIR`, `Bens.abrir('imovel')`, `PrintColar.processar`); `fgts.js` 1.1.0, `importar-posicoes.js` 1.4.0 e `posicoes-texto.js` 1.3.0 sem botão próprio. (AA) `modulos/bens.js` 1.0.0: cadastro guiado (tipo → formulário: nome, onde, uso, compra, valor, data; na planta: contrato, pago, chaves; aluguel → `Recorrente` de renda; financiado → `Dividas.salvar` + `Recorrente` da parcela, atualizados pelos ids guardados, sem duplicar; de quem é por `Pessoas.ativas()`; contrato/escritura guardado em `ArquivosFamilia`); `patrimonio-iliquido.js` 1.2.0: carro, "📄 veio da declaração de <ano>", o cartão vira "🏠 Imóveis, carro e outros bens" e o formulário embutido saiu (FIPE: não). (X) `nuvem.js` 1.18.0 `Conta.funcao(nome, corpo)` (POST `functions/v1/<nome>`, Bearer da sessão + apikey pública; o erro leva `status`/`codigo`) e `Nuvem.cotacoes.{logado,buscar,confirmar}`; `modulos/cotacoes-eua.js` 1.0.0: no `Mercado.atualizar`, os papéis `fonte: 'us'` vão primeiro ao servidor (só os tickers); `ok` grava `Mercado.precos['us:T']`; `pendente` fica com o preço de antes e pergunta (Trocar/Manter → `confirmar`); `sem-cotacao` fica sem valor; `falhou`/`aguardando` seguem pelas chaves gratuitas; 403 `sem-acesso` some (localStorage `moneytrio.cotEua.semAcesso`); 429 só avisa no "Atualizar agora" (forcar, restam N). Cartão no `investify.carteira.fim`. Bonds manuais; quantidade, preço médio e corretora nunca mudam. Testes `teste-bens-carregar.js`, `teste-cotacoes-eua.js` (fictícios, servidor simulado).
  **3.139 — Rentabilidade sem número absurdo, de onde veio cada número, preço médio a informar, rolagem.** (Z) `Mov.entradaDe`/`Mov.garantirSaldosIniciais` (chamado no `cardRentabilidade`): toda posição sem movimento ganha um saldo inicial (`origem: 'saldo-inicial'`, `semCompra`) — com data de compra e preço médio de verdade, o custo na data da compra (como o `semear`); senão, o valor do dia em que entrou (`valorEntrada`, o 1º ponto do `historicoManual`, ou o valor de hoje na data `atualizadoEm`/do extrato/do id), nunca lucro inventado (antes: retorno anual absurdo e o valor inteiro como lucro, com poucos dias). Menos de 1 ano não anualiza ("+x% em N dias", contra o CDI do período); retorno acima de +50% ou abaixo de −50% em menos de 60 dias vira "conferindo os dados" com o porquê, sem o número; o ⓘ do Lucro e do Capital aportado (`abrirInfo`) lista os saldos iniciais (`listaSaldosIniciais`). (T) `invest-banco.js` 1.3.0: `origemDe(p)` = Open Finance | extrato por e-mail | arquivo ou foto | digitado (`doBanco.fonte`, marcado pelo `saldo-banco.js` 2.6.0 `viaExtrato`: ticker, quantidade ou a origem dita pelo robô; em dólar, extrato; `veioDe: 'arquivo'` no `importar-posicoes`); `selo(p)` com o rótulo e a dica certos; o bloco "Veio do banco" saiu do topo e virou "De onde veio cada número" no fim da Carteira (ponto `investify.carteira.fim`), recolhido, por origem, cada valor na moeda dele (o total da Avenue saía "R$"). (U) Posição do extrato com `pmAInformar` (pm 0; bond com o valor): no `calc`, custo = valor (lucro zero) e, sem cotação, o valor do extrato; "a informar" no preço médio; `importar-posicoes` 1.3.0: arquivo/declaração com preço médio preenche o dessas (`preenchePm`); `posicoes-texto` 1.2.0 e `invest-banco` não usam mais o preço do dia como preço médio. (Y) `tituloAtivo`/`subAtivo`: bond pelo nome, código pequeno. (W) `render()`: redesenhando a mesma tela, ela não se esconde (a página não encolhe a zero; tocar num filtro pulava para o topo no celular). Testes `teste-rentabilidade-entrada.js`, `teste-origem-carteira.js`, `teste-rolagem-filtros.js` (fictícios).
  **3.138 — "Me mostra onde fica" do AssistONE.** O app diz QUAIS lugares existem e COMO chegar neles; o resto é do master do AssistONE (visual 1.2.1, cópia idêntica em `assistone/`, `?v=1.2.1`; "Me mostra onde fica" é um link DENTRO da conversa do "Perguntar", o menu continua com 5 itens; tocar fora, ✕ ou Esc tira o destaque e reabre a conversa). `assistone-mapa.json` na raiz (nome fixo; o Hermes lê o publicado; fixo e sem dado de pessoa; guardado pelo `sw.js`): `{app, versao, lugares: [{id, modulo, tela, secao?, alvo?, nome, dica, palavras}]}` — `id` em minúsculas e hífen = o `data-ajuda` do elemento; `modulo` budget|investify|tax|hub|null (null = o topo, no app em que a pessoa está); `tela` = a view do `irPara` (ou null); `secao` = a aba das Configurações (`cfgSecao`); nome e dica em pt/en/es; palavras sem acento, cada frase com 2+ palavras. 20 lugares, só elementos visíveis numa tela que o `irPara` abre: BudgetONE (novo lançamento, ler comprovante, importar arquivo/extrato, nova conta fixa, salário, nova renda, Fluxo, Projeção), Carteira (novo investimento), FiscalONE (importar declaração, documentos do IR), topo (busca, 📥, o que mudou) e Configurações (bancos e cartões, idioma, chaves gratuitas, Google Drive, backup, pessoas da família). `data-ajuda="<id>"` em cada um, nas telas vazias (`AJUDA_ACAO`/`AJUDA_TELA` no `bVazio`, só na tela do próprio lugar, porque as outras telas ficam na página escondidas) e nas telas com dados; não muda aparência nem comportamento. No objeto `AssistOne` (autorizado pela ASSISTONE): `ligar()` busca o mapa; o `AssistOneVisual.montar` recebe `mapa` e `ir`; `irLugar(g)` é async: com algo não salvo (`naoSalvo()`: uma janela aberta com um campo mudado) pergunta antes e, se a pessoa preferir ficar, devolve `false` e nada muda; senão fecha as janelas como o Esc (`sairDoWizard`, rascunho do compromisso), abre o app (`abrirApp`), a tela (`irPara`) e a aba das Configurações (`cfgSecao`) e devolve `true`; o AssistONE espera o elemento e destaca, nunca clica sozinho. Teste `teste/teste-assistone-mapa.js` (cada lugar visível depois do `irLugar`, vazio e com dados, 390 e 1366; ponta a ponta "como eu lanço um gasto?" → "Me mostra onde fica" → furo em volta do `lanc-novo`, nada clicado, Esc e toque no escuro reabrem a conversa; menu com 5 itens; algo não salvo → `false`).
  **3.137 — Compartilhar PDF, CSV, XML ou OFX com o app.** `manifest.json`: o `share_target` ganha o campo `arquivos` (application/pdf, text/csv, text/plain, application/xml, text/xml, application/x-ofx, .ofx/.qfx), além de `imagens`. `sw.js`: o POST do Compartilhar guarda os dois campos no cache de passagem `partilha-moneytrio`, com o nome do arquivo (cabeçalho `x-nome`). `print-colar.js` 1.5.0: lê o nome; só imagem → a pergunta de antes; com arquivo → novo `modulos/partilha.js` 1.0.0 (`Partilha`): "O que é isto?" com o palpite pelo nome e pelo texto (Stmt_/statement/Avenue/posições → posições; XML/NF-e/DANFE → nota; OFX/CSV/OFXHEADER → extrato), o palpite primeiro e em destaque. Posições: o texto (PDF por `PdfTexto.extrair` com linhas; CSV com ; ou , vira colunas) → `PosicoesTexto.daTexto` e a mesma prévia (no Fundo). Nota: `Canhotos.processar` (o XML entra como texto, sem as marcações). Extrato: `abrirImportarPlanilha` + `lerPlanilhas` (no Fundo). Tudo no aparelho, sem IA. `abrir-no-chrome.js` 1.2.0: na tela "Instalar o app" do celular, o aviso de que o Compartilhar só aparece com o app instalado pelo Chrome e de reinstalar se não aparecer para PDF; `assistone-indice.js` 1.2.0: a busca acha "Compartilhar PDF, extrato ou nota com o app". Teste `teste/teste-partilha.js` (fictício; o sw.js de verdade no navegador). **O extrato mensal da corretora (Avenue):** o robô manda o comprovante `extrato_investimentos` (comprovantes 1.6.0: só informação, "extrato de dd/mm/aaaa · total US$ X") e um item `investimento` por papel com ticker, quantidade, preço e valor (sem preço médio; o caixa com classe `caixa`). `saldo-banco.js` 2.5.0 guarda ticker/quantidade/preço em `inv`; `invest-banco.js` 1.1.0: casa pela instituição e pelo ticker (mesmo posição importada à mão) e atualiza a quantidade (bond: o valor atual; caixa: o saldo) só se o extrato for mais novo que a última atualização da posição (`atualizadoEm`, `doExtrato.data`; sem data própria, a da instituição), sem tocar no preço médio; papel novo só de extrato mais novo que a última importação/edição da instituição (`config.invUltima`, carimbada por `importar-posicoes` 1.2.0, `salvarAtivo` e excluir), com o selo "📄 veio do extrato" e o preço do dia como preço médio provisório (aviso na observação); o caixa vira "Dinheiro em USD" (tipo caixa); papel da Carteira fora do extrato mais novo → 📥 Avisos "Não está no extrato de dd/mm: vendeu?" [Sim, tirar] [Manter] (`config.invManter`), nunca apaga sozinho. Na primeira vez desta versão, a Carteira existente conta como atualizada no dia (o extrato velho não ressuscita papel vendido). Teste `teste/teste-extrato-corretora.js` (fictício). **O PDF do extrato da Avenue compartilhado com o app:** `posicoes-texto.js` 1.1.0 lê o texto pela ordem das colunas ([descrição] SYMBOL "C" QUANTIDADE PREÇO [$] VALOR; funciona com as colunas espaçadas e com os espaços juntados pelo leitor de PDF), a linha sem dígitos logo depois do papel continua o nome, o título do bond ("EXBZ 6.75 28/01/28") dá o nome e o vencimento, "Total Cash" vira "Dinheiro em USD", os totais são ignorados, a data é o fim do período; sem preço médio (fica o preço do extrato, com o aviso na observação); a prévia mostra "Extrato de dd/mm/aaaa: se você vendeu algum papel depois, desmarque." Teste `teste/teste-extrato-avenue-pdf.js` (modelo fictício).
  **3.136 — Serviço novo ou aumento na conta recorrente.** Novo `modulos/conta-servicos.js` 1.0.0 (`ContaServicos`): com `itens_conta`, `conta_chave` e `mudancas_conta` (servicos_novos, servicos_que_sairam, aumentos, total_anterior/atual, variacao_pct) que o robô manda nas contas de telefone/internet/TV, o 📥 pergunta (grupo Comprovantes, em destaque) "<operadora> (conta ···NNN): serviço novo na fatura de MM/AAAA — '<serviço> R$ X'. Você contratou?" [Sim, contratei] (regra por conta e serviço em `config.contaServicos.aceitos`) [Não pedi] (o passo a passo para contestar — app oficial, central, ANATEL 1331 — e o aviso "Contestando…" em Avisos até a fatura seguinte mais recente da mesma conta não cobrar mais o serviço, ou "Já resolvi"; a pergunta daquela fatura fica encerrada). Aumento (aumentos ou variação > 0): aviso "<operadora> subiu de R$ A para R$ B (+n%)" (a porcentagem pelos totais; sem totais, `variacao_pct`) com "ver o que mudou" (o que entrou, subiu e saiu), até "Entendi". Ficha do lançamento: "🧾 serviços desta fatura". `comprovantes.js` 1.5.0: a ficha INTEIRA (o que vem fora dos campos de lançamento, no topo do item ou em `ficha`), `fichaLimpa` com listas até 400 e 120 chaves, itens da compra até 100, `cartao_final` vale como final, `pago_no_cartao` liga à cobrança no cartão (mesmo valor e final, ±10 dias) e nunca pede "pague". Teste `teste/teste-conta-servicos.js` (fictício).
  **3.135 — Compra com itens de categorias diferentes vira lançamento dividido.** Novo `modulos/compra-itens.js` 1.0.0 (`CompraItens`): com os `itens` que o robô manda na compra (cada um com `categoria_sugerida`), `proposta(x, g)` soma os itens por categoria e rateia a diferença até o total (frete/desconto) na proporção, o arredondamento na maior parte; o 📥 mostra "Compra <loja> R$ X (pedido …) — dividir assim?" com Dividir (`Divisao.aplicar`, a divisão de sempre), Tudo numa categoria (a categoria da maior parte) e Ajustar (abre o lançamento). Item sem palpite ganha um seletor "Qual a categoria de: …?" e o Dividir só aparece depois; a escolha vira regra POR ITEM em `config.itemRegras` (chave = 3 primeiras palavras do produto, nunca a loja). Itens de uma categoria só: sem divisão, o "É isso?" de sempre (`catDoRobo` usa `grupoUnico` com motivo "pelos itens"). A ficha do lançamento ganha "🧾 ver itens (n)" (`g.ficha.itens`). `comprovantes.js` 1.4.0: guarda os itens, e o aviso de envio (subtipo outro, `aviso_envio`, valor nulo) fica resolvido sem conciliar nem perguntar. Teste `teste/teste-compra-itens.js` (fictício).
  **3.134 — Importar posições colando ou por foto.** Novo `modulos/posicoes-texto.js` 1.0.0 (`PosicoesTexto`): "📋 Colar texto" e "📷 Foto
  ou print" no topo da Carteira (ao lado do "Importar posições (JSON)", importar-posicoes 1.1.0 `mostrarPrevia`), que caem na MESMA prévia.
  Leitor sem IA (`ler`): a tabela com | ou tab e cabeçalho (Ticker/Ativo, Nome, Qtd, Preço médio, Preço atual, Valor atual, Valor
  aplicado) e os blocos de previdência "Plano NNNN / Saldo bruto / Saldo líquido estimado / Modalidade / Regime tributário"; `num` aceita
  1.234,56 e 1234.56; US$ pelo texto (US$, dólar, USD, Avenue); tipos acao-us, etf-us, bond-us (valor aplicado e atual), acao-br, fii,
  previdencia (pm = valorAtual = saldo bruto; o resto em notas), outro; a instituição perguntada uma vez com o palpite (`palpiteInst`).
  A foto: OCR no aparelho pelo `PrintColar.lerImagem` (print-colar 1.4.0), no Fundo; a imagem compartilhada ganha "📈 Posições de
  investimento". Nada reconhecido: o texto lido e "não reconheci este formato…". Teste: `teste-posicoes-texto.js` (novo).
  **3.133 — Mande e-mails para o MoneyTRIO.** Novo `modulos/email-entrada.js` 1.0.0 (`EmailEntrada`), no ponto `config.todos`, só para quem
  gerencia a família (`comm_inbox_can_manage`): a lista dos e-mails que podem mandar para moneytrio@solverone.com.br com o estado
  (confirmado, esperando o código, cancelado), "+ Adicionar e-mail" ligado a uma pessoa da casa, o código de 6 dígitos grande com o mailto
  "CONFIRMAR 123456", novo código e cancelar; o passo a passo do Gmail, Outlook/Hotmail, iCloud e Yahoo (grátis não encaminha: à mão); o XML
  de filtros do Gmail gerado no aparelho (`xmlFiltros`, um filtro por grupo marcado, forwardTo); o "Código do Google" (`codigoGoogle`, a
  mensagem de forwarding-noreply@google.com). nuvem 1.17.0: `Nuvem.emails` chama as funções do Comms Router (`comm_inbox_*`, solverone-app)
  com o token da pessoa e `Sinc.gid` (p_app moneytrio; status pending/confirmed/expired; o código só vem no add e no renew; lê só as
  mensagens não lidas e nunca marca como lida); o app não muda nada no servidor. Teste: `teste-email-entrada.js` (novo, servidor simulado).
  **3.132 — Pessoas da família mais simples e os cartões agrupados sozinhos.** (7) `render()`: redesenhar a MESMA tela mantém a rolagem
  (`render._ultima`; antes o "esconde tudo" encolhia a página e ela voltava ao topo) — vale para toda tela que faz render() numa ação;
  pessoas 1.7.0: o formulário de editar abre na própria ficha (`ps-form-linha`), salvar/cancelar voltam para ela (`irAte`), apagar e
  arquivar sem confirm(), com "Desfazer" por 8 s (`toast` aceita `tempo`). (6) a tela: "a mesma pessoa?" no topo (`mesmaPessoa`: a ficha
  da conta + a ficha cujo nome é o `dono` que o banco manda nos itens; "Juntar" = `Pessoas.juntar`, "Não são" em `psJuntarNao`), Sua
  família, Outras pessoas, Empresas, e os nomes soltos recolhidos no fim; `pareceEmpresa` tira empresa/banco/instituição/CNPJ de "A
  identificar"; um só "Confirme: quem é responsável e quem é dependente" com `.ps-papel-sel` por linha; `semDoc`/`docMascara`: sequência
  de 11 ou 14 dígitos não fica guardada e aparece como "···901". (5) visao-casa 1.4.0: "editar" (ps-abrir) ao lado de cada nome e o botão
  "👥 Pessoas da família (renomear, e-mail, incluir alguém)"; assistone-indice 1.1.0: a busca acha renomear/mudar nome/e-mail da pessoa.
  Cartões 1.4.0: sem a conta, o final vai para a ÚNICA conta em uso (compra nos últimos 90 dias) do mesmo banco e bandeira; um card por
  conta com os finais (físico = o de mais compras; virtual de uso único = até 2 compras e sumiu), "Cadastrar este cartão" com o nome
  (`nomeSugerido`) e o "quem usa" (`quemUsaSugerido`: o dono do cartão na Conferência com o banco) em um toque (`cadastrarEncontrado`);
  sem compra há 90 dias: recolhido e fora da contagem; a pergunta "Este final é de qual cartão?" lista também as contas encontradas e
  "outro". Teste: `teste-3132.js` (novo); `teste-3131`, `teste-cartoes-contraparte` seguem a regra nova (datas fixas com `Cartoes._hoje`).
  **3.131 — Bancos e cartões mais claros, e a fatura certa.** (1) `blocoBancosCartoes`: a célula do banco (`.bk-cel`) com
  `bancoContasHTML(b)` — "Ag. X · Conta Y" de cada conta/poupança do robô daquele banco (1ª palavra do nome; `SaldoBanco.numero`) — e
  "cód. · CNPJ" em linha própria, sem reticências (antes o código e o CNPJ grudavam: "cód. 34160.701.19…"). (2) cartoes 1.3.0:
  `encontrados()` agrupa pela conta do cartão (o final sem `contaCartao` herda a conta de outra compra dele; sem conta, banco + bandeira
  = um cartão provável); "Encontrei N cartões" com "Cadastrar" por conta; `perguntas()` um por final. (3) saldo-banco 2.4.0: o saldo do
  cartão na Pluggy é o limite usado; `cartao.fatura` só com `fatura_aberta` do robô novo e `fatura_fechada` ≠ false (`faturaAPagar`),
  `cartao.limiteUsado` (`limiteUsado`); a Conferência mostra "Fatura a pagar R$ X (vence dd/mm)" e "Limite usado R$ Y (inclui parcelas
  futuras)"; saldo-previsto 1.3.1 tira só a fatura a pagar, com o vencimento em data. (4) pessoas 1.6.0: a migração dos nomes soltos
  (`migrar`, roda uma vez por aparelho) criava toda ficha como "casa" — o "para quem" só da lista de terceiros/comprovantes (ou nome de
  fora, `pareceDeFora`) nasce "outra"; visao-casa 1.3.0: "Esta pessoa é da família?" + "Não, é de fora" (`vc-de-fora`). Teste:
  `teste-3131.js` (novo); `teste-origem` e `teste-pessoas-espelho` acompanham a fatura × limite usado.
  **3.130 — As notas da PJ e o DAS do mês (item M).** Novo `modulos/pj-notas.js` 1.0.0 (`PJNotas`), tudo informativo: a NFS-e do robô
  com o CNPJ de uma empresa cadastrada (`daEmpresa`; comprovantes 1.3.1 a marca 'ok', não é compra) liga ao crédito da conta da PJ pela
  moeda e `valorMoeda` (BS2) ou ao crédito mais perto (45 dias, ±5 %); receita em reais = o crédito; exportação (sem PIS/COFINS; ISS a
  confirmar) e a linha do IBS/CBS; cartão "Notas e DAS do mês" no ponto `pj.empresa`. pj 1.3.0 `baseDas(e, mes)`: competência (as notas;
  padrão) ou caixa (`e.baseDas`, "Base do DAS" no Cofre da empresa 1.3.0), usada na previsão do DAS e no "Transfira para a PJ".
  Lembrete de 2027 no 📥 (grupo 'pj', a partir de 01/12/2026; "Anotei" em `ST.config.pj2027`) com a pergunta aberta do período do DAS.
  Os campos novos da NFS-e (tomador_exterior, moeda, valor_moeda, competencia, codigo_servico, iss_retido) são opcionais. Teste:
  `teste-pj-notas.js` (novo).
  **3.129 — Aviso de atraso mais certeiro.** debito-nao-caiu 1.2.0: `avisosEmail` usa `ficha.aviso_atraso` e `fornecedor_aviso` (alerta
  urgente ligado à conta fixa do fornecedor) e `encaminhado_pela_pessoa` (só informa, estilo `dnc-info`). Testes: `teste-aviso-atraso.js`
  (novo), `teste-debito-nao-caiu`.
  **3.128 — Categoria pelo item da compra.** comprovantes: `catDoRobo` — a `ficha.categoria_sugerida` vira "É isso?" no 📥 com o item e o
  motivo; `cp-cat` grava `confirmadoEm`, chama `Espelho.registrar` e `Origem.depoisDe` (a resposta vira regra). Teste: `teste-categoria-
  sugerida.js` (novo).
  **3.127 — Aluguel recebido.** Novo `modulos/aluguel.js` 1.0.0: o demonstrativo da imobiliária (`ficha.aluguel`) no crédito (aluguel,
  IPTU, taxa, líquido) e a renda prevista `alug-<imovel>` no dia 12 até o fim do contrato (origem 'aluguel'; `ST.config.aluguelCriadas`
  não recria o que a pessoa apagou). Teste: `teste-aluguel.js` (novo).
  **3.126 — Investimento no exterior e contas de terceiros.** Novo `modulos/invest-exterior.js` 1.0.0: a `ficha.investimento_exterior`
  vira evento na Carteira (data, ativo, CUSIP, conta), sem valor (`investify.carteira.topo`). terceiros 1.1.0: marcador composto "A + B"
  (as duas palavras) com a dica `tc-composto`. Testes: `teste-invest-exterior.js` (novo), `teste-terceiros`.
  **3.125 — Pessoas da família sem pergunta repetida.** pessoas 1.5.0: e-mail opcional (`psEmail`, validado), `minhaFicha` por
  uid/e-mail/nome único, preenchimento pelo e-mail e pela conta, ação `ps-lista`. visao-casa 1.2.0: liga a ficha do chefe sozinha (sem
  "Qual destas fichas é você?", sem ficha repetida), "Juntar" mantém a ficha com e-mail, atalhos abrem Pessoas da família. Testes:
  `teste-pessoas-email.js` (novo), `teste-familia-casa`.
  **3.124 — Conta fixa que faltava.** contas-mes: "Parece conta fixa" também quando a conta fixa parecida não cobre o último mês (outro
  período, ex.: escola 2026 × 2027), com a explicação (`outro`). Teste: `teste-conta-fixa-sugestao.js` (novo).
  **3.123 — Notas de serviço de saúde e educação.** comprovantes: `notaDe`/`educacao`/`aplicarNota` — a NFS-e vale para educação além de
  saúde (`irpf_candidata`), beneficiário vira o "para quem", serviço, data do serviço, categoria sugerida e desconto já aplicado; despesa
  escolar extra liga sem dedução; `ligarNota` prefere o mesmo valor e depois a data mais perto. Teste: `teste-nfse.js` (novo).
  **3.122 — Conferência da fatura do cartão.** Novo `modulos/fatura-conferencia.js` 1.0.0 (`FaturaConf`: de/resumo/bloco): a `ficha` da
  fatura (lançamentos casados, só na fatura, só no banco, encargos, limite, próximas, avisos) na linha do 📥 dos comprovantes e no
  pagamento (`lancamento.form`). Teste: `teste-fatura-conferencia.js` (novo).
  **3.121 — Seus consórcios.** Novo `modulos/consorcio.js` 1.0.0: cotas pela `ficha.consorcio` (id `consorcio-<grupo>-<cota>`), a cota no
  detalhe da parcela (só com "cara de consórcio") e na conta fixa (`recorrente.linha`), "Ver todos os consórcios" com filtro
  Auto/Imóvel/Ambos (localStorage `moneytrio.consorcio.filtro`) e as parcelas. Teste: `teste-consorcio.js` (novo).
  **3.120 — Consumo de luz e gás.** Novo `modulos/consumo.js` 1.0.0 (`Consumo`: de/doGasto/daCategoria/linha/bloco): a `ficha` da conta
  de luz (kWh, dias, média, bandeira, tarifa, multa, juros, COSIP, histórico) e de gás (m³, kg, período) no detalhe do lançamento
  (`lancamento.form`) e na linha da categoria do "Por categoria". comprovantes 1.3.0: guarda `x.ficha` (`fichaLimpa`: 5 níveis, 60 itens,
  texto ≤ 200) e `x.semDebito` (debito_automatico=false nunca mostra "não pague"). Teste: `teste-consumo.js` (novo).
  **3.119 — Os investimentos do banco na Carteira.** Novo `modulos/invest-banco.js` 1.0.0 (`InvestBanco`): cada investimento que o robô
  manda (saldos_banco, tipo 'investimento') vira posição da Carteira com id fixo `bk_<conta_id>` (o mesmo em todo aparelho; nunca duplica),
  `doBanco` {chave, data, banco, classe, subtipo, vencimento, taxa, indexador, dono}, `valorManual` = o saldo do banco e o
  `historicoManual` por dia; um saldo mais velho não passa por cima; saldo zero não cria. O papel já cadastrado à mão (mesmo banco e
  mesmo nome, ou mesmo vencimento) é casado em vez de criar outro. `sincronizar()` roda ao abrir, quando o SaldoBanco emite
  `investimento.banco` (saldo-banco 2.3.1) e no começo da `viewCarteira`. `calc(p)`: com `doBanco`, o valor é o do banco (origem 'banco',
  selo "🏦 veio do banco"), também na renda fixa (sem a estimativa pela taxa). Quadro "Veio do banco" no ponto `investify.carteira.topo`:
  por banco e produto, com a liquidez (`SaldoPrevisto.liquidez` ou "no vencimento") e o vencimento. patrimonio-mes 1.1.1: com só papéis
  do banco, os meses passados usam o histórico do banco (a foto da carteira só vale quando há papel cadastrado à mão). Teste:
  `teste-invest-banco.js` (novo).
  **3.118 — Fluxo por categoria e de onde vem o previsto.** Novo `modulos/fluxo-categorias.js` 1.0.0 (`FluxoCat`), no ponto novo
  `fluxo.fim` (as duas saídas do `viewBFluxo`): "Este mês" (barra de cada categoria contra o previsto) e "Últimos 6 meses" (grade:
  verde < 80 %, âmbar 80–100 %, vermelho > 100 %); grupo em destaque e categorias em ordem alfabética; filtro por pessoa em
  `ST.config.fluxoCat[uid]`; tocar no valor abre Lançamentos do mês (`bFiltro`). `FluxoCat.info` = o ⓘ do previsto (contas certas,
  média de 6 meses, meta) — também no Orçamento do Painel (orcamento 1.2.0); salto acima de 3× a média e R$ 200 oferece conta fixa
  ou limite. Projeção: categorias em ordem alfabética e o grupo em destaque. Teste: `teste-fluxo-categorias.js` (novo).
  **3.100 — Débito automático que não caiu.** `modulos/debito-nao-caiu.js` 1.0.0 (`window.DebitoNaoCaiu`, sem coleção: usa `ST.pagamentos`).
  Ocorrências de compromissos em débito automático (`estadoPadrao 'automatico'`/`forma 'debaut'`) dos últimos 60 dias (desde o cadastro):
  `naoCaiu()` = passou o vencimento e o 1º dia útil seguinte, não está paga (Pagamento confirmado/pago ou lançamento com `recorrenteId`
  no mês) e o app consegue ver (`visto`: já caiu antes em até 4 meses, ou o robô traz o cartão/a conta dela). `fechar()` liga o
  pagamento tardio (mesma categoria ou nome, valor −15%/+30%, de −10 até +45 dias; não usa o que está perto do vencimento seguinte).
  `status(o, h)` para Contas do mês (contas-mes 1.1.1): paga / débito / atrasada (o que não dá para ver segue "paga" como antes).
  `antes()` = 3 dias antes. `avisosEmail()` = comprovantes com texto de atraso. 📥 grupo `atrasadas`. debito-auto 1.0.1: `conflito` ignora
  conta com débito que não caiu ("não pague" só até o vencimento); comprovantes 1.1.1: boleto diz "pague". Teste: `teste/teste-debito-nao-caiu.js`.
  **3.101 — Ordem de serviço da oficina.** O motor do leitor-ocr 0.9.7 (motor 1.13.0, contrato 1) copiado SEM alterar: `leitor/leitura.js`,
  `leitor/leitura/` (catalogo, foto, relacoes, texto, varios) e `leitor/leitores/` (cartao e o novo `os-oficina.js`, no sw.js). canhotos 1.3.0:
  a leitura (`lerComOS`) é o mesmo caminho do `Leitura.lerVarios` com `Leitura.lerVarios.item` (o que o motor oferece "para quem já tem os
  papéis lidos") e guarda o `result.financeiro` da OS (`daPapel`); `juntarOS`: a OS e o canhoto da mesma compra (`mesmaCompra`) viram um item
  (fica o canhoto: data e hora do PAGAMENTO, final), com o nº da OS, o veículo, a categoria, o CNPJ e as parcelas da OS; a OS sozinha sem o
  comprovante (`osLonge`, data da emissão) procura de 0 a 30 dias depois e só casa sozinha com a loja ou o CNPJ (o CNPJ do lançamento,
  `contraparte.cnpj`, desempata +2); `osPadrao`: grupo VEICULO, a sub da OS e o carro (`acharCarro`: palavra do apelido no nome do veículo;
  sem nome, o único ativo) no formulário, no "É este", no "Lançar à mão" e na ficha. compra-parcelada 1.1.0: `cnpj` (desempate) e `ate`
  (até 45 dias; acima de 3, só liga com loja, CNPJ, cartão ou final). `result.operacional` não é usado nem enviado (é do OmniLifeONE; envio
  seria integração nova). Teste: `teste/teste-os-oficina.js`.
  **3.102 — Material escolar, cartões virtuais e conta paga com atraso** (pedidos do dono de 24/Nov/2026, sem IA, sem integração).
  `modulos/material-escolar.js` 1.0.0 (`window.MaterialEscolar`, coleção `materiais`, da casa por padrão em visao-casa 1.1.8; tela `b-material` 📚 no
  menu), no modelo da Viagem: campanha por ano letivo (padrão 1º/nov–fim de fev; a partir de julho, o ano letivo seguinte) com os filhos
  (dependentes da casa). `sugestoes(c)`: na janela, lançamentos e pendentes de papelaria/livraria/Kalunga, de marketplace (Amazon, Mercado
  Livre, Shopee, Magalu…) ou com palavras de material no pedido (`g.ficha` e `ST.comprovantes` ligados); fora: entradas, contas fixas, PJ,
  faturas/boletos/transferências, outra campanha, "não é". `confirmar(c, id, sim, pid)` → `g.material` + DEPENDENTES › `sub()` (a que já existir,
  qualquer maiúscula, ou "Material escolar") + paraQuem do filho; `parte` (Divisao); a pendente confirmada vai para o definitivo. `resumo`: total,
  por filho, por loja, lista (📎 com comprovante), ano anterior (a campanha de antes ou os lançamentos da mesma janela um ano antes). Ao criar:
  compromisso anual "Material escolar" (novembro, dia 15), se não houver; o valor acompanha o total. 📥 em "Confirmar classificação".
  cartoes.js 1.1.0: `Banco.rotuloCartao` mostra "••final" só com um final (um cartão por fatura; viagem 1.0.1 usa o mesmo rótulo); tipos
  `unico` e `permanente`; `f.usa/usaId` por final; `quemPagou`: quem usa do final → titular do adicional → quem usa do cartão → titular;
  `novos()` → uma pergunta no 📥 por cartão ("Final •• novo no …: virtual de uso único, virtual permanente ou adicional? Quem usa?"),
  `responderFinal` muda o "Quem pagou" das compras não mexidas; `antigo(c, f)`: virtual sem compra há mais de 183 dias → "Antigos" recolhido no
  cadastro (nunca apagado; não perguntado). debito-nao-caiu 1.1.0: `atraso(o)` (pago depois do 1º dia útil seguinte, por Pix/boleto/"Já
  paguei"; o débito no próprio cartão ou com "DEB AUT/PCAUT" não conta); contas-mes 1.2.0: status `pagaatraso` ("Paga com atraso (Pix em
  23/Nov)", conta nas pagas); `avisoMulta(o)` na conta seguinte ("pode vir multa e juros da conta de Nov" ou a multa/juros destacados no
  comprovante/e-mail da conta, `RX_MULTA`); 📥 "Ver com o banco por que o débito automático não caiu" (anotação e Resolvido, `ST.config.dncBanco`)
  e, 3 dias antes, "confirme que o débito automático está ativo". Testes: `teste-material-escolar.js`, `teste-cartoes-virtuais.js`,
  `teste-conta-atraso.js`.
  **3.103 — Foto do serviço do carro no Google Drive** (integração nova aprovada pelo dono: o Google Drive da própria pessoa). Dois arquivos:
  `modulos/google-drive.js` 1.0.0 = o componente da PLATAFORMA `window.SolverGoogle`, com o contrato da conversa de diretrizes (24/Nov/2026;
  vira `google.js` do módulo comum quando o 2º app precisar, pendência #151 do RootifyONE), sem nada do app: `configurar` (o bloco `google`
  {clienteId, chavePicker, projeto} de `/solverone-dados/servicos/<app>.json`, o master do RootifyONE; sem ele, o que o dono colou na tela
  escondida, só no aparelho: localStorage `solver.google.<app>`), `estado`, `conectar` (Google Identity Services, token client, escopo
  drive.file, token SÓ na memória, ~1 h, sempre num toque; as bibliotecas carregam no 1º toque), `desconectar` (revoke), `escolherPasta`
  (Picker, só pastas), `garantirSubpasta`, `enviar` (multipart, fields=id,webViewLink), erros `{codigo}` e o evento `dgo:google`; o
  interruptor `google-drive` do RootifyONE (recursos-do-app.json) desliga tudo. `modulos/carro-drive.js` 1.0.0 = a parte do MoneyTRIO
  (`window.CarroDrive`): sem configuração da plataforma nada aparece; "📁 Conectar meu Google Drive" com a linha "o app só vê…"; "📁 Enviar ao
  Drive" na ficha parcelada ou no lançamento do Veículo com documento (cofre `ArquivosFamilia`), no Fundo, com aviso na 1ª vez de cada carro;
  pasta do app "MoneyTRIO / Carro / <apelido>" (ou "usar uma pasta que já tenho", Picker) + subpasta "AAAA-MM-DD OFICINA" reaproveitada;
  sem internet, `ST.config.driveFila` e o 📥 (Documentos); visão da casa não envia; tela do dono em Configurações → Compartilhadas com
  `#dono-google` no endereço, com o passo a passo de onde copiar cada valor. veiculos 1.0.1 chama `topo()/botaoPasta()/botao()`. O app não
  tem CSP hoje (nada a liberar). Teste: `teste/teste-google-drive.js` (o Google simulado).
  **3.104 — O que o robô passou a mandar.** comprovantes 1.2.0: subtipo `fatura` (conta ou fatura genérica, do e-mail ou do PDF) tratado como o
  `boleto` (📥 2 dias antes, "Já paguei", `ligarBoleto` pelo valor até 5 dias do vencimento, `DebitoAuto.conflito` → "⛔ não pague" antes do
  vencimento e `DebitoNaoCaiu.paraTexto` → "pague"); `links` (só `https://drive.google.com/` ou `docs.google.com/`, até 10) vira 📎 na linha; trava
  `ligando` no `ligarRecibo` (o `ReciboExterior.receber` redesenha o 📥, que religa tudo: em R$ não há a espera da PTAX e virava laço sem fim).
  recibo-exterior 1.0.1: `moeda 'BRL'` casa pelo valor em reais (±1 centavo, ±5 dias; o nome desempata; com mais de um e sem o nome, não casa),
  sem IOF e sem câmbio ("Recibo R$ X = cartão R$ X (em reais…)"); USD como antes. material-escolar 1.0.1: a caixa "✂️ Parte", o valor e o filho
  escolhido sobrevivem ao redesenho da tela (a causa do teste que quebrava 1 vez em 3). Teste: `teste/teste-robo-3104.js`.
  **3.105 — Contas de outras pessoas.** `modulos/terceiros.js` 1.0.0 (`window.Terceiros`, coleção `terceiros`, reservada; interruptor
  `terceiros` do RootifyONE): "Não é meu (conta de outra pessoa)" no comprovante (comprovantes 1.2.1 chama `Terceiros.botao` e, em
  `processar`, `Terceiros.aplicar`: o que bate com "ignorar" é dispensado; "processar" ganha `x.paraQuem` e o lançamento ligado, se a pessoa
  não mexeu); `marcadoresDe(x)` tira do texto do comprovante o titular ("Titular:", "Cliente:") e o código ("Código do cliente", "conta
  contrato", "instalação", "matrícula"); `casa(x)`: um marcador (sem acento, ≥ 4 letras) inteiro no texto. A cada mudança, a LISTA INTEIRA
  vai pelo espelho (`MoneyNuvem.espelho.enfileirar`, money_espelho_saida, cifrada para a chave do robô): `{v:1, acao:'terceiros',
  id:'terceiros', em, quem_editou, versao_app, lista:[{nome, marcadores, acao, para_quem}]}` (a fila guarda um por id: vale a última).
  Privacidade (diretrizes, 24/Nov/2026): nomes e marcadores só no aparelho e no pacote para o robô; a plataforma verá só contagens
  (`money_terceiros_resumo`, por `grupo_id`, aplicada em 24/Nov/2026; o robô grava pela `money_terceiros_resumo_gravar`; RootifyONE #152). Rodapé "Avisos legais e
  privacidade" com a linha. viagem 1.0.2: a caixa "✂️ Parte" sobrevive ao redesenho. teste-fumaca-telas: sem o `backdrop-filter` nas duas
  cópias (o desfoque não sai igual a cada foto: 8 fotos da mesma tela, 2 resultados com ele, 1 sem). Teste: `teste/teste-terceiros.js`.
  Também na 3.105 (pedidos do dono): canhotos 1.3.1, o botão e a janela "📷 Foto de nota ou recibo" (antes "🧾 Conferir canhotos"; o id
  `cn-abrir` e as ações iguais), com a linha "OS da oficina, nota, recibo ou canhoto: o app lê e liga ao banco"; carro-drive 1.0.1, "ou
  escolher a pasta deste serviço" (Picker) ao lado de "Enviar ao Drive": envia direto na pasta escolhida, sem criar subpasta
  (`obj.drivePasta`, que vale também na fila).
  canhotos 1.3.2 (o teste real do dono: OS e canhoto em 2 itens): 2º passo do `juntarOS` (o item com OS + outro do mesmo valor, das mesmas
  parcelas ou uma sem, e do mesmo CNPJ ou loja, sem precisar do `mesmaCompra`; fica o do pagamento: o final, senão a data mais nova); o
  seletor de cartão por `Cartoes.doFinal` (qualquer final); `osRot` na linha ("OS n · Veículo › sub · 🚗 apelido"); `acharCarro` também com a
  palavra do apelido dentro da palavra lida ("LRENEGADE").
  **3.117 — Foto de nota ou recibo mais simples.** canhotos 1.4.0 (pedidos do dono sobre a janela): sem a frase "Lido no aparelho…", uma
  frase por seção; o item em linhas (`linhas`: loja + valor e parcelas; data e hora · tipo; categoria · 🚗 apelido ou "Cadastrar este carro";
  "No banco: … · parcela k de n · data"); "Pronto" (`terminar`) aplica o que casou e deixa ⏳ aguardando o que não veio (`esperarUm`: a ficha
  do parcelado, ou a pendente do print pelo cartão escolhido, pelo do final ou só pelo final — print-colar 1.3.2 `mesmoLugar` casa pelo
  final); "Lançar à mão" só para dinheiro/fora do banco; no "Classificar", seletor de categoria do grupo (`opcoesSub`, Gasto.arvore) com
  "+ Nova categoria…" (prompt + confirm → ST.categorias), "Fechar"/"Salvar" e "Salvar as mudanças?" no Pronto. Testes: `teste-foto-pronto.js`
  (novo), `teste-canhotos`, `teste-os-oficina`.
  **3.116 — Aviso de saldo mais claro e o 📥 com valor e data.** (1) saldo-previsto 1.3.0: `alerta()` com `piorDia`; `frase()` em HTML
  ("fica negativa em DD/MM (−R$ a) e chega a −R$ p em DD/MM. Resgate R$ Y até DD/MM (cobre o pior dia + 5% de folga)") com o nome da pessoa
  num botão `ps-abrir` (pessoas 1.4.0: abre Configurações › Pessoas com o apelido em foco; dica do apelido); `porque()` = `<details>` com as
  5 maiores saídas até o pior dia. saldo-banco 2.3.0: `receber` guarda `numero_conta`/`agencia`; `SaldoBanco.numero(r, curto)` e
  `inteira(r)` — a conta inteira ("ag. 0001 · conta 00012-3", hífen do dígito no Itaú/BB/Caixa/Bradesco/Santander) só para o PRÓPRIO dono
  (`Pessoas.achar(r.dono).uid` = `MoneyNuvem.escopos.eu()`, ou sem como saber); visão da casa (`Escopo.soCasa`) e outro membro = "···final";
  `rotulo(r, {curto})` usa isso (Conferência com o banco, aviso do saldo); `contaDe(g)` + ponto `lancamento.form` ("🏦 Conta: …" no detalhe
  do lançamento); `numeroDoBanco(nome)` no seletor "Por qual banco" (`selectBancoHTML`, quando há uma conta só naquele banco). (2) origem 1.1.0: `resumo/sugestao/motivo/viagem/detalhe(x)` —
  cada grupo de "Confirmar classificação" (📥 e tela b-confirmar) mostra total, quantos, "de DD/MM a DD/MM", o último valor, a lista
  (`<details>`: data, valor, conta/cartão, descrição original), "Sugestão: Grupo > Categoria (motivo)" (motivo: `palpiteMcc` → tipo de loja;
  `catPluggy` → categoria do banco; um confirmado com a mesma 1ª palavra → parecido; senão o robô pela descrição), "Parece da viagem X"
  (`Viagem.sugestoes`) ou, sem viagem, "Compra em X: foi viagem?" + `vg-criar` (não repete a cidade que o 📥 de viagem já pergunta, nem a
  recusada, nem a de casa); loja-nova usa o mesmo detalhe. (3) nuvem.js 1.16.1: grupo CARTAO do robô (débito da fatura do cartão) =
  OUTROS › "Pagamento de fatura", sem palpite (as partes da fatura Porto chegam "confirmada" do robô e ficam). (4) Todo item do 📥 sobre
  dinheiro com valor e data (ou total e período): a-receber (caiu, com a data), debito-nao-caiu (aviso por e-mail e "ver com o banco"),
  contas-mes (sugestão de conta fixa: N pagamentos, total, período, último), material-escolar e viagem (total e período das compras), viagem
  "Parece que você está viajando" (total), profissionais (período), pj (o contador: a data), seguros (o prêmio), avisos do index (a data).
  Testes: `teste-saldo-dono` (3b), `teste-confirmar-detalhe.js` (novo: 1–6).
  **3.115 — A versão na tela inicial.** `viewHub()` ganhou, embaixo da linha dos dados, `.hub-versao` (à direita, mais apagada):
  "MoneyTRIO <VERSAO> · <I18n.data(VERSAO_DATA)>" (do topo de `textos/mudancas.js`), botão `ver-mudancas` (abre as Novidades).
  `teste-fumaca-telas` passa a fotografar também a tela inicial (`hub`) e ignora o `style=""` vazio que a foto com animações
  desligadas às vezes deixa num campo em transição. Teste: `teste/teste-versao-hub.js`. Também (dono, a lista "Seus aparelhos"
  confusa: no Android, a aba aberta dentro de outro app e o Chrome têm armazenamento separado, então cada um vira um aparelho):
  nuvem.js 1.16.0 — `Painel.aparelhos` em "No MoneyTRIO" / "Em outros apps SolverONE"; "aprovado em …, mas nunca terminou de entrar"
  (visto = criado, > 1 h) com "Tirar da lista"; `Aparelhos.substituirAntigos` (item 5: no primeiro `aoAbrir` do aparelho novo, os registros
  antigos do mesmo nome e app que nunca terminaram de entrar ou sumiram há > 7 dias saem sozinhos, com o aviso "Substituímos o registro
  antigo do seu celular (de 11/Nov)." nos dois aparelhos; substitui a sugestão da 3.106 e a dica); `nomeAparelho()` com `AbrirChrome.detectar(…).dentroDeApp`
  → "Android · dentro de outro app"; abrir-no-chrome 1.0.1 explica que lá dentro o app não fica guardado. Teste: `teste/teste-lista-aparelhos.js`.
  E o defeito "Falta só um passo" (dono: "que confusão esse negócio de PIN"): `Portao.pinAntigo` com a digital primeiro (quando há
  `L.prf`) e texto simples; `Portao.migrarPin(info)` — chamado por `conferirPin` quando a conta tem PIN, este aparelho não tem `L.srv` e a
  chave do aparelho está na memória — pede UMA vez o PIN da conta e já grava (`Pin.conferir` + `Pin.gravar`), em vez de o próximo
  desbloqueio exigir o PIN antigo; `novoPin` avisa ("nos seus outros aparelhos, confirme uma vez…"). Testes: `teste-tempo-real` (2b, 2c),
  `teste-seguranca`. E o convite de instalar (defeito no celular do dono: translúcido, a figura parecia botão, mandou usar "⋮ → Instalar app"
  numa Custom Tab): abrir-no-chrome 1.1.0 — botão fixo "📲 Instalar o app" no ☰ (`montarNav` + `htmlBotao('menu')`) e em Configurações
  (`config.todos`), que some em `display-mode: standalone`/`window-controls-overlay` e no `appinstalled`; janela sólida (`--bg2`, fundo
  escurecido, foco preso, Esc e Voltar fecham, `pushState`); com `PWA.prompt`, "Instalar" de verdade; sem ele, `passos(contexto())` com o
  nome exato do menu (Custom Tab, Chrome, `android-incerto` = Android sem o prompt depois de 3 s → primeiro "Abrir no Chrome", Samsung pelo
  Chrome, iPhone, computador); a figura apagada e não clicável, com legenda; o convite automático 1 vez (`dgo:moneytrio:aviso:instalar:visto`).
  "Primeira vez" no app instalado com aparelho já na lista: "Você instalou o app: aprove uma última vez pelo outro aparelho".
  **3.106 — Busca que acha o app, PIN sem beco sem saída, fotos no aparelho.** (1) `modulos/assistone-indice.js` 1.0.0 (`window.AssistIndice`;
  diretriz "O AssistONE conhece TUDO o que o app tem"): índice montado na hora (cache 20 s, por idioma) das telas (`ABAS` + `AJUDA_TELAS` +
  `MoneyModulos.telas()`, base 1.1.1), das seções de Configurações (`viewConfig()` passado pelo `Verter` e lido com DOMParser: o `h3` e a
  primeira linha), do Tutorial e do Começar, das Novidades (15 versões; um item por versão nos resultados) e da conta/aparelhos (nuvem.js:
  criar/trocar/esqueci o PIN, aparelho novo, Pedido de acesso, 6 números, digital, passkey, código de recuperação, tirar aparelho,
  bloquear, instalar). Sem acento, PT/EN/ES (ES pelo FRASES_ES; sem ele, o EN); "cartão" também acha "cartões"; 1-2 letras ("OS") só com
  palavra inteira do título ou das palavras-chave. `resultadosBusca(q, true)` (só no AssistONE) põe "No app" antes do Coach e do
  glossário; a ação `ai-ir` leva à tela ou faz a ação. Quando sair o master `assistone.js` 1.3 (RootifyONE #153), vira só a lista do
  MoneyTRIO e o teste `teste/assistone-indice.js` (nome combinado; fora do padrão `teste-*.js`: a suíte o chama à parte) é trocado
  pela cópia do master. (2) nuvem.js 1.15.7: `Portao.comChave` + `Cadeado.reabrirDuk(pin|null)`: reaberto pela sessão guardada
  (`Vale.usar` → `usarChave`, sem `dukRaw`), Criar/Trocar o PIN, Ligar a digital e a passkey pedem o PIN deste aparelho ou a digital ali
  mesmo; o aviso do PIN da conta é opcional ("Depois" = `dgo:moneytrio:aviso:pin-conta:depois`, 7 dias, volta sempre; "O que é isso?" →
  `Portao.ajudaPin`, também `MoneyNuvem.ajudaPin`); painel em colunas fixas (`Painel.colunas`: 1/2/3 pela largura, Seus aparelhos no fim
  da coluna; redesenha ao mudar o número de colunas), pedidos no cartão (`#nvApPedEst`, escuta a cada 5 s com o painel aberto),
  `nomeHumano`, "remover…" discreto, "não aparece desde" (> 7 dias); "Primeira vez" de um aparelho já listado (mesmo nome e app)
  explica que o navegador apagou a chave (o id `L.ap` morava no armazenamento apagado: reaproveitar a linha precisaria do banco).
  (3) cartoes 1.2.0: `cartao.topo` "Detectados nas suas compras" (`rotuloEnc`), Painel "Achamos N cartões nas suas faturas: cadastrar"
  (`ct-cadastrar`). (4) arquivos 1.1.0 (decisão do dono): `guardar({… soAqui: true})` nas fotos de leitura (canhotos 1.3.3, print-colar
  1.3.1): não sobem ao `money-arquivos` (o que já está lá fica), ficam no IndexedDB 90 dias (`expira`, `limpar()` no início) e, com o
  Drive conectado, vão para MoneyTRIO/Fotos lidas (`aoDrive`, `m.drive = {id, link}`; o 📎 abre lá). `aqui(id)`/`disponivel(id)`:
  carro-drive 1.0.2 não oferece "Enviar ao Drive" sem a foto aqui; veiculos 1.0.2 esconde o 📄. Rodapé de privacidade com a linha.
  (5) Itens g-l do dono (24/Nov/2026): `modulos/abrir-no-chrome.js` 1.0.0 (`window.AbrirChrome`: `detectar(ua, referrer, instalado)` —
  Android dentro de outro app ("; wv)", referrer `android-app://`, FBAN/Instagram/GSA) ou fora do Chrome (Samsung, Firefox, Edge, Opera…);
  na dúvida, nada —, `link()` = `intent://…#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=…;end`, `htmlEntrada()` na
  tela de entrada da nuvem (no Samsung, o porquê do Play Protect e o lembrete da cópia), `oferecerInstalar()` depois de entrar no Chrome do
  Android: o `PWA.prompt` guardado no toque, ou a instrução com a figura (SVG) do menu; "Agora não" = 30 dias em
  `dgo:moneytrio:aviso:instalar:depois`). nuvem.js: aprovação girando com o tempo nos dois lados, Wake Lock, 20 s → "parou de responder",
  "Não fui eu: recusar" e "Agora não" como links, erros com o próximo passo; `Aparelhos.avisoDuplicado` (registro antigo do mesmo
  aparelho, > 7 dias, "Não" lembrado por id); o aviso do PIN sai a cada busca quando `sol_pin_info().tem`; `criarPinConta` confere antes
  (`Portao.jaTemPin`; o aparelho e a data de criação precisariam de um campo novo no `sol_pin_info`); `Portao._usaApps` (de
  `sol_aparelhos_meus`) decide se os textos citam o OmniLifeONE; "Primeira vez" com `#nvPinDepois`.
  (6) Item j revisto (dono: "tem que ter uma verificação"): `Aparelhos.conferirPin(forcar)` — `sol_pin_info` no `visibilitychange`
  visível e no `focus` (no máximo 1 a cada 5 s), 30 s depois de aprovar aqui, quando a lista de aparelhos muda e no aviso em tempo real;
  tem PIN → o aviso sai; versão mudou → `trancar('pinTrocado')`. Nada nas voltas da busca. (7) Item m: `TempoReal` no nuvem.js (websocket
  Phoenix mínimo em `wss://<projeto>/realtime/v1/websocket?apikey=…&vsn=1.0.0`, `phx_join` privado em `realtime:sol:conta:<uid>` com o
  access_token, heartbeat 25 s, token renovado pelo evento `access_token`, volta com espera crescente até 60 s, para ao sair). Eventos
  `pin` → `conferirPin`; `pedido` → `olharPedidos`; `pedido_estado` → `Aparelhos.acordar(id)` (acorda o `esperar` e o laço do `aprovar`);
  `aparelho` {id, removido:true} deste aparelho → `tirado()`; {removido:false} → a lista do painel na hora. **Ligado** desde a migração
  `sol_conta_tempo_real` (24/Nov/2026 20h40 UTC); tópico `sol:conta:<uid em minúsculas>`, `postgres_changes: []`, heartbeat 30 s; join com
  erro, `phx_error`/`phx_close` ou "unauthorized" → desiste em silêncio e fica o poll. Em `localhost`/`127.0.0.1` (os testes) só conecta
  com `TempoReal.local = true`. (8) Item n: `modulos/toast-fechavel.js` 1.0.0 (`window.Toque`): `fechavel(el)` —
  toque, arrasto ≥ 60 px (pointer events, botões de dentro continuam botões) e ✕ de 44 px — no `toast()` e no `aviso()` do nuvem.js;
  `#toasts` com `pointer-events:none` (a caixa vazia tampava os botões do topo no celular) e no topo, abaixo da barra, no celular
  (estilo.css 3.106); `pular(msg)`: "N ativos da B3 precisam do token gratuito" 1 vez por dia (`dgo:moneytrio:aviso:b3-token:dia`) e no 📥
  (Avisos) com "Resolver" (`as-chaves`). Diretriz "Avisos passageiros": `toast(texto, {tipo, id, acao, diario})` (troca fácil pelo
  `DGO.toast` do master, #155), `dgo:moneytrio:toast:<id>:dia`, "reduzir movimento" sem animação, `role` "alert" só no urgente, no topo
  também no computador (nunca sobre a barra de baixo nem o AssistONE), e o toast com `id` tem tópico no AssistONE (`Toque.topicos`).
  Testes: `teste-pin-sessao`, `teste-seguranca` (colunas, pedidos), `teste-aparelhos` (aprovação, registro antigo), `assistone-indice`, `teste-tempo-real`, `teste-toast`,
  `teste-cartoes-contraparte`, `teste-fotos-aparelho`, `teste-abrir-chrome`.
  **3.93 — RachAI (nome provisório): rachar a conta da mesa.** Dentro do BudgetONE (tela `b-rachai`, item no menu `nav.rachai`, cartão no
  `budget.painel`); sem internet, sem IA, sem convite nem servidor. `modulos/rachai.js` 1.0.0 (`window.RachAI`, coleção `rachai_mesas`, reservada;
  visao-casa 1.1.4 respeita `escopo: 'casa'`): `calcMesa` em centavos (item por pessoa com `por {pid: qtd}`, ou `divide [pids]` entre um grupo, sem quem
  `semBebida` nas bebidas; serviço % proporcional ao consumo; couvert por pessoa presente; gorjeta proporcional; `repartir` não perde centavo);
  `pix(saldos)` guloso (o maior devedor paga o maior credor); `lerCardapio` e `lerConta` (linhas "nome ... preço" do `Ocr.texto`, no Fundo);
  `conferir` (item a item e o total × o marcado); `mensagem` (texto; a imagem é o texto num canvas, pelo compartilhar do aparelho);
  `lancarFamilia` (as pessoas com `pessoaId` → Lazer › Restaurantes, dividido por pessoa pelo `Divisao`, uma vez só). Teste: `teste/teste-rachai.js`.
  **3.92 — canhotos pelo Leitor OCR.** O motor do leitor-ocr 0.9.5 (motor 1.12.0, `Leitura.lerVarios`, contrato 1) copiado SEM alterar:
  `leitor/leitura.js`, `leitor/leitura/` (com `varios.js`; `foto.js` e `texto.js` atualizados) e `leitor/leitores/` (todos); `leitor/tesseract/` já era
  igual. No sw.js, `varios.js`, `relacoes.js`, `estabelecimentos.js`, `modelos.js` e os leitores. Não copiados: `leitor/dados/` (a base de lojas e os
  modelos: sem eles, o motor segue com a base vazia) e `libs/` (QR/código de barras, que o canhoto não usa). `modulos/canhotos.js` 1.0.0
  (`window.Canhotos`): carrega o motor só quando usado e desliga `Leitura.consultaCnpjLigada` nesta página (a consulta de CNPJ na internet seria
  integração nova); `classificar(itens)` → casou (valor 'alta' + data ±3 com um lançamento de saída OU uma pendente do robô; único, ou o que ganha
  de todos no desempate: final 2, loja 2, hora 1, mesmo dia 1), parecido (valor não 'alta' ou empate), novo, dúvida (`valor` null, com `opcoes`);
  `mesmaCompra` conta uma vez. Casado: quem, grupo, categoria e ✂️ dividir → `Gasto.atualizar` (ou, na pendente, `doPrintClass`/`partes`, que o
  print-colar leva ao postado). "Lançar à mão" (origem 'canhoto') e "Esperar o banco" (item `doPrint` do print). Teste: `teste/teste-canhotos.js`.
  **3.91 — pedidos do dono de 18/11 (sem IA).** `modulos/transf-agendada.js` 1.0.0 → 1.0.1 na 3.92 ("Renovei" com `data-inb-fica`: o 📥 do index não se redesenha num botão que só abre um campo ali mesmo) (`window.TransfAgendada`, coleção reservada
  `transf_agendadas`; diferente do `modulos/agendamentos.js` da N37, que é a conta fixa paga "Agendado no banco"): `primeira`/`ultima` (dia do mês a
  partir do início, até o prazo em meses), `eventos(conta)` no saldo-previsto 1.2.0 (sai de `de`, entra em `para`, só no prazo), `causa(conta)` na
  frase do aviso de saldo quando acabou e nada de valor parecido chegou no mês, 📥 30/7 dias e "acabou" com "Renovei" (nova data de início), e
  `sugestoes()` (a mesma transferência em 3 meses seguidos). `custos.adicionar` agora aceita `es`/`des`. `modulos/salto-preco.js` 1.0.0: grupos =
  conta fixa (lançamentos com `recorrenteId`, 4+) e origem uma vez por mês (4+ meses); último × média dos 3 anteriores (ou a base do "Esperado"),
  limite `r.saltoPct` → `config.saltoPctDe` → `config.saltoPct` (15); `r.reajusteMes`/`saltoReajuste` silencia o mês; % e mês no cadastro da conta
  (`compromisso.form` + `compromisso.salvo`) e o % geral em `config.todos`. nf-ir 1.1.0: despesa médica (Saúde sem farmácia/remédio) com etapas
  `aguardando`→`pedida`(+7 dias)→`recebida`→`ir`, `com`, `dispensada`; dados da consulta no `nf_status`; `frase`, `nomeSugerido` ("AAAA-MM-DD Pessoa -
  categoria - sessão|consulta|exame.pdf"), `relatorio(ano)`; 📥 'docs'. `modulos/recibo-exterior.js` 1.0.0 (coleção reservada `recibos_ext`):
  `ehRecibo`/`ler` (serviço, moeda, valor, data, número), `casar` (cartão, ±5 dias, palavra forte do serviço; IOF do mesmo cartão), ≈ R$ pela
  `BS2Extrato.ptax`, marca negócio/casa na origem em `ST.pj_cpf`; print-colar 1.2.0 aceita PDF e manda o recibo para cá. `modulos/recebi-dinheiro.js`
  1.0.0: entrada (Renda, forma Dinheiro, `irTexto` como o robô). Teste: `teste/teste-pedidos-1811.js`.
  **3.90 — conciliação do print pelo caso real (14/11).** print-colar 1.1.0: `lojaParecida` compara antes a forma compacta (sem espaço, acento e
  pontuação, maiúsculas, sem o "BR" do fim): se uma começa com a outra (5+ letras), é a mesma loja ("LOJAGUARUJABR"); as palavras ficam como
  alternativa. `mesmoLugar`: com o final no print (`it.final`, "final 1234"), o mesmo cartão ou o mesmo final; sem ele, qualquer cartão do mesmo banco
  (`bancoCartao`: o banco do cadastro ou o apelido) e o lançamento sem cartão que traz o banco em `conta`. `candidatos` inclui as PENDENTES do robô
  (`ST.cartao_pendentes`); 1 igual → une, 2+ → `p.par` e o 📥 pergunta ("No banco (ainda pendente) veio como: …"). `unirPendente`: o print vira
  `estado: 'unido'` e a pendente ganha grupo, categoria, quem, `partes`, a nota, o cartão escolhido, `doPrintClass` e `printId`; `levarClassificacao`
  leva tudo ao lançamento postado quando a 3.80 a substitui (`cobrado`, `gastoId`). pre-autorizacao 1.0.2: `mesmoCartao` sem final em nenhum dos dois
  = o mesmo banco; com o cartão de um lado e o final do outro, o final do cadastro; `receber` guarda a classificação da pendente casada e emite
  `preaut.novo` (o print concilia na hora); `gasto.novo` também substitui o lançamento sem `cartaoId`. Teste: `teste/teste-print-pluggy.js`.
  **3.89 — estrutura para 3 idiomas (PT, EN, ES da Espanha), com o ES escondido.** `IDIOMAS.es` (es-ES, moeda R$, `oculto: true`);
  `I18n.tr(pt, en, es)` e `I18n.de({pt, en, es})` (sem ES → EN → PT); `t()` com `es`; `I18n.visiveis()` (o seletor de ⚙ mostra o escondido só
  quando é o atual); `?lang=es` liga só na aba (sessionStorage `<CHAVE_IDIOMA>.teste`; não vai ao localStorage nem ao `ST.config`, logo não
  sobe para a nuvem); `?lang=pt|en` desliga. Datas: `MESES_CURTOS.es` em minúsculas (`18/sep/2026`), `MESES_LONGOS.es`, `DIAS_SEMANA.es`;
  números e voz pelo `I18n.locale()`. `textos/frases-es.js` (`FRASES_ES`, o mesmo esquema; o Verter procura nele e cai no `FRASES_EN`).
  Os testes binários viraram "é português?" (`I18n.atual === 'pt'`; 136 trocas mecânicas `!== 'en'`→`=== 'pt'` e `=== 'en'`→`!== 'pt'`, o
  que mantém PT e EN iguais e faz o ES cair no EN), `X[I18n.atual] || X.pt` → `I18n.de(X)`, o `tr` dos 33 módulos ganhou o 3º argumento,
  nuvem.js 1.15.4 `tt(pt, en, es)` pelo I18n. Os ternários `pt ? … : …` continuam binários e caem no EN no espanhol; viram `tr(pt, en, es)` à
  medida que o texto ganha ES. `I18n.pendenciasEs()`: chaves e frases com ES e, por tela, o que caiu no inglês na sessão (em ⚙ só no teste).
  Teste: `teste/teste-idioma-es.js`.
  **3.88 — N70: o Ocr lê sem internet.** `Ocr.idioma()` = 'por' com o motor local (leitor/tesseract/ tem só o português) e 'por+eng' só com o da CDN;
  `Ocr.texto` usa `createWorker(lingua, …, opcoesTrabalhador(lingua))` nos dois caminhos (o simples, com um trabalhador que fecha no fim, e o de
  psm/lote). Antes, o simples (`T.recognize`) buscava o trabalhador na CDN e o de psm buscava o idioma na rede. Teste: `teste/teste-ocr-local.js`.
  **3.87 — Colar print, Dividir e Loja nova (sem IA).** `modulos/print-colar.js` 1.0.0 (`window.PrintColar`): botões "📋 Colar print" e "🖼️ Escolher
  imagem" em `lancamentos.topo` e no ponto novo `inbox.topo` (index.html `abrirInbox`); Ctrl+V de imagem em Lançamentos ou com o 📥 aberto;
  `navigator.clipboard.read()` (sem permissão → escolher arquivo); Web Share Target (manifest.json `share_target` POST multipart `imagens` →
  sw.js guarda no cache de passagem `partilha-moneytrio` e redireciona para `./?print=1`; o app lê e apaga). OCR no aparelho no `Fundo`:
  `Tesseract.createWorker('por')` com `Ocr.opcoesTrabalhador('por')` (trabalhador, núcleo e idioma de `leitor/tesseract/`, sem internet).
  `itensDoTexto(texto)`: notificação de compra ("Compra aprovada de R$ X em LOJA no dia DD/MM às HH:MM…", também a cortada "R$ X em LOJA… HH:MM"),
  Pix enviado/recebido, comprovante; um item por valor. Prévia (genModal): valor, loja, data, hora, onde (`opcoes()`: cartão com lançamento do robô
  = `c:`, conta do `saldos_banco` = `b:`, o resto "à mão" = `mc:`/`m:`), quem pagou, grupo, categoria (regra da loja ou o que já foi usado),
  "Dividir". Confirmado em `c:`/`b:` → `ST.cartao_pendentes` com `doPrint: true` (pre-autorizacao 1.0.1 não concilia nem libera esses; selo
  "⏳ aguardando o banco (print)"; fatura e previsto pela PreAut; saldo-previsto 1.1.1 `PrintColar.eventos` para a conta). `conciliar()` (em
  `gasto.novo` do robô, `lancamentos.topo` e no 📥): valor exato, ±3 dias, mesmo cartão/conta, `lojaParecida` (palavras normalizadas, ≥ 60% da
  menor) → `unir`: o lançamento do robô fica com grupo, categoria, quem, a divisão e "conferido com o print"; loja diferente → `p.par` e no 📥
  "No banco veio como: …" (`pc-par` / `pc-parnao`); 5 dias sem o banco → "Lançar à mão" / "Tirar". `m:`/`mc:` → `Gasto.add` com origem 'print'
  e forma "manual (print)". "Guardar como comprovante" → `ArquivosFamilia.guardar` (tipo 'comprovante'); sem marcar, a imagem só vive na memória.
  `modulos/dividir.js` 1.0.0 (`window.Divisao`): `aplicar(gid, partes)` faz lançamentos de verdade (o original fica com a 1ª parte e o mesmo id;
  as outras `<id>~k`, sem `idRobo`), todos com `divisao {id, total, n, k}` e `divNota`; `desfazer`; `blocoHtml`/`ler` (o mesmo bloco na edição
  via `lancamento.form`, na prévia e na loja nova; soma ao vivo); `lembrar`/`ultima` (a última divisão por ORIGEM, em proporção) → no 📥
  "dividir como da última vez?" (`dv-sugerida`, nunca sozinho). nuvem.js 1.15.3: `corrigir` de um lançamento dividido compara o valor com o total e
  ignora grupo/categoria/quem/para quem (o robô mandar de novo não desfaz); `MoneyNuvem.corrigirRobo` para o teste. `modulos/loja-nova.js` 1.0.0
  (`window.LojaNova`): `lojas()` = os grupos "A identificar" do Origem com lançamento do robô e nenhum já confirmado/editado; no 📥 "🏪 Loja nova:
  X. O que é?" (o index tira o "A identificar" dessa origem); `ln-salvar` atualiza o último, `Espelho.registrar` (regra para a planilha),
  `Origem.replicar`, `ST.config.lojaRegras[origem]` e, em `gasto.novo`, classifica o próximo dessa loja. Teste: `teste/teste-print-colar.js`.
  **3.86 — "Parece conta fixa" com Revisar.** `modulos/contas-mes.js` 1.1.0: `sugestoes()` pula o GASTO FREQUENTE (categoria por regex — mercado,
  padaria, restaurante, farmácia, combustível, transporte, compras; grupo TRANSPORTE — e MCC 5411/5412/5499/5462/5812–5814/5912/5541/5542/4111/4121/
  4131/4789/5310/5311/5651/5691/5699) e a origem em `ST.config.cfFrequentes`; cada sugestão traz `ultimo`, `diaMin/diaMax`, `pj`/`empresaId`/`pjTipo`
  (DAS-SIMPLES, DARF, "PGTO CONCES.PUB … RECEITA FED" ou conta da PJ); na visão da casa, nada da PJ. Botões `cfs-revisar` ("Revisar") e `cfs-nao`
  ("Não acompanhar"). A janela (genModal): 5 tipos em rádio, campos preenchidos, prévia ao vivo, `cfs-salvar` → recorrente (`varia`, `janela [de, até]`,
  `ate`; imposto: `empresaId`, `pjTipo`, `condicional:'receita'`, `diaUtilSeguinte`, `escopo:'reservado'`), gasto frequente → `cfFrequentes`, uma vez →
  `cfRecusadas`; barra "Desfazer" por 10 s (`cfs-desfazer`). index.html: `Recorrente.datasNoMes` com `r.diaUtilSeguinte` (fim de semana/feriado → próximo
  dia útil) e o ponto novo `recorrente.pula` em `ocorrencias` (o módulo diz que a ocorrência não entra; um pagamento registrado sempre entra).
  `modulos/pj.js` 1.2.0: `receitaMes`, `notasMes` (pj_contas a receber), `aliquota` (DAS do mês seguinte ÷ receita, últimos 6 meses com receita),
  `diaUtilAnterior` (index: em fim de semana/feriado antecipa; o DARF do pró-labore, IRRF/INSS), `pula` (empresa `a-encerrar` depois de `situacaoData`; condicional sem receita nem nota no mês anterior), `previsto` (receita do mês anterior ×
  alíquota, fonte 'receita') pelos pontos `recorrente.pula`/`recorrente.previsto`; o calendário cria o DAS do Simples condicional e no próximo dia útil e o DARF
  no dia útil anterior; `ateTransferir` (o dia útil anterior ao vencimento, também no saldo-previsto 1.0.3); no 📥 "O contador mudou … Usar o último valor"
  (`pj-ultimo` → `Recorrente.reajustar`). Teste: `teste/teste-conta-fixa-revisar.js`.
  **3.86 — o aviso de saldo diz de quem e de quando.** saldo-banco 2.1.2 grava `atualizadoEm` (o `atualizado_em`/`coletado_em`/`criado_em` do item do
  robô, se vier; senão, a hora em que chegou ao app). saldo-previsto 1.1.0: `nome(c)` = banco + " do/da " + o apelido da pessoa (`Pessoas.achar(c.dono)`;
  "da" por `pessoa.genero === 'f'` ou nome terminado em "a") + "···final", sem repetir o banco; `dados(c)` → "dados de dd/mm hh:mm" e `velho` (> 24 h,
  amarelo, "pode estar desatualizado"); "Já agendei" no aviso (Painel e 📥) grava `saldo_ajustes` com `criadoEm`; o ajuste conta até data + 2 dias e sai
  quando `substituido()` acha a entrada real na conta (±5%, entre `criadoEm` e data + 2). `contaDe(r)` e `inboxDadosConta(r)` (index.html) põem a conta e a
  data dos dados nas contas atrasadas do 📥. Teste: `teste/teste-saldo-dono.js`.
  **3.85 — a data de revisar a reforma.** `PJ_TEXTOS.reformaRevisar` = '2027-02-15' (antes da janela de março de 2027; a de setembro de 2026, para o 1º
  semestre, já passou) e `fontes.simplesIbsCbs` (aviso oficial do Portal do Simples). `PJOport.revisarEm(e)` (pj-oportunidades 1.0.1): sem data gravada,
  15/02/2027; a gravada mais cedo continua; a mais tarde cai para 15/02/2027 enquanto ela não chega; depois, vale a gravada. O texto da regra diz que a
  escolha é por semestre (setembro → 1º, março → 2º) e que quem não escolhe paga IBS/CBS no DAS.
  **3.84 — N10 e N35.** nuvem.js 1.15.2: no fim do `reconstruir`, `cartoes`, `metas`, `bancos` e `empresas` em ordem alfabética (apelido/nome/razão,
  depois o id), a mesma em todo aparelho (as coleções com data não mudam). Tabelas novas com `<thead>`: "próximos 90 dias" (pj-gestao 1.0.1, dentro de
  `.tbl-wrap`, ganha `tbl-topo` pelo `UX.cabecalhoFixo`) e a prévia do BS2 (bs2-extrato 1.0.1, `.tbl-fixa`: cabeçalho preso na rolagem da janela).
  Teste: `teste/teste-ordem-tabelas.js`.
  **3.83 — FiscalONE, gestor de CNPJ (itens 2, 3, 4, 8, 10 e 11).** `textos/pj-textos.js` (const `PJ_TEXTOS`, carregado depois do glossário): TODOS
  os textos das regras (PT/EN, `{chaves}` trocadas pelos números), as fontes oficiais, as tabelas dos Anexos III e V da LC 123 (teto, alíquota, parcela a
  deduzir), a parte de ISS+PIS+COFINS que zera na exportação (aproximada), os parâmetros do Fator R (28%, folga 31%, INSS 11%, IR marginal 27,5%), a
  checklist da troca, o plano de contas e 11 verbetes do glossário (categoria FiscalONE; `darf-pj` porque `darf` já era dos investimentos).
  `modulos/pj-oportunidades.js` 1.0.0 (`window.PJOport`): `simples(anexo, rbt12)`; `regras.{fatorR, exportacao, despesasCasa, mistura, reforma}(e, mes)`
  → cartão `{k, nivel, titulo, frase, porque, fonte, valor}`; `plano(g)` e `dre(e, de, ate)`; `pacote(e, mes)` → `{texto, csv, assunto}` (baixar .txt e .csv;
  `mailto:` para o contador); `contextoIA(e)` pelo ponto novo `ia.contexto` (o `IA.contexto()` do index chama `MoneyModulos.itens('ia.contexto', {app,
  tela})` e diz "FiscalONE"); a data de revisar a reforma (`empresa.reformaRevisar`, padrão 15/02/2027 desde a 3.85; "Revisei" +6 meses) no 📥; a troca
  (`empresa.troca[passo] = data`) quando há empresa "a encerrar"/"a reativar". Tudo no ponto `pj.empresa`. Teste: `teste/teste-pj-oportunidades.js`.
  **3.82 — FiscalONE, gestão da PJ (itens 1, 6, 7 e 9).** `modulos/pj-gestao.js` 1.0.0 (`window.PJGestao`), no ponto novo `pj.empresa` da tela
  `t-pj` (pj 1.1.0: as empresas pela `CofreEmpresa.ordenadas()`, a ativa primeiro). `serie(e, mesFim)`: 12 meses com receita (faturamento + entradas que
  não são transferência; `moedas` pelo `valorMoeda`), impostos (DAS+DARF), contador, taxas (TFE), tarifas, câmbio (`rb_cambio-`/"IOF / TED / DOC"), custos,
  margem e PF (pró-labore + lucros); gráfico com `Viz.auto` no desenho do BudgetONE (`.viz-duplo` `col-e`/`col-s`, `viz-zero`, `viz-saldo`) e tabela
  com 12 meses e o ano. `ST.pj_contas` (receber/pagar, `empresaId`, moeda); `casar(e)`: a entrada da empresa ±2% (na moeda, se estrangeira) e ±10 dias
  marca `feitoEm`/`gid`; `aPagar(e, 90)` = compromissos com `empresaId` + contas à mão; `fluxo(e)`: saldo das contas da PJ, realizado 3 meses (sem as
  conversões entre contas da empresa) e os próximos 90 dias com saldo corrido (moeda estrangeira ≈ pela última PTAX guardada). Custos do negócio no CPF:
  `REGRAS_CPF` (revisáveis), `candidatosCpf()` (gastos da PF, não PJ, 12 meses, por `Origem.origemDe`), `ST.pj_cpf` (negocio/casa/dividido %),
  `cpfDoMes(mes)`. Cofre da empresa 1.2.0: ficha (fantasia, CNAEs, anexo, abertura, inscrição municipal, endereço, sócios e %, honorário, situação e
  data), documentos certificado digital e CND. Teste: `teste/teste-pj-gestao.js`.
  **3.81 — PJ no FiscalONE; importador BS2; dados para receber.** `modulos/pj.js` 1.0.0 (`window.PJ`, tela `t-pj` em `ABAS.tax`): a empresa é a
  do Cofre (`ST.empresas`); `sugestoes()` = fontes pagadoras da declaração cujo nome tem o `titular` (📥 grupo novo 'pj': `pj-cadastrar`/`pj-recusar`,
  `ST.config.pjRecusadas`); `contasSemEmpresa()` (rótulos do robô com `irTexto` 'PJ' ou contraparte = CNPJ de empresa) → `pj-conta` (`empresa.contasRobo`).
  `empresaDe(x)`: o rótulo do robô (gasto: `conta`; transferência: `banco`) em `contasRobo` ou `contas[].rotuloRobo`. `categoria(x)`: os rótulos e os
  textos do extrato que o robô usa (conversão chegada/saída, DAS-SIMPLES, RECEITA FED-DARF, PREF MUN SAO PAULO, contador do Cofre, pró-labore, lucros,
  PF → PJ, Faturamento PJ, tarifas). `resumo(e, mes)` soma gastos E transferências (Transferencia.receber passou a guardar `sub` e `irTexto`). `fatorR`:
  12 meses, folha = pró-labore + DARF; ≥ 28% Anexo III, senão V. `criarCalendario(e)`: compromissos com `empresaId`, `escopo` 'reservado', `pjTipo`
  (DAS/DARF dia 20, contador dia 10, TFE anual julho; MEI: DAS-MEI); valor = média das 3 últimas. Saldo previsto 1.0.2: compromisso com `empresaId` sai
  um dia antes como "Transferir para a PJ" e as contas da PJ (PJ.ehContaPJ) ficam fora; 📥 "Transfira R$ X para a PJ até DD/MM" (5 dias antes);
  DEFIS (março) e DASN-SIMEI (maio) como avisos. `modulos/bs2-extrato.js` 1.0.0 (`window.BS2Extrato`): CSV (conta da 2ª linha do cabeçalho; ids
  `bs2-<movimentação|transação>`) e OFX (STMTRS com movimento; BRL `bs2-<FITID>`; moeda `bs2usd-[pf-]<FITID>-c|d[-tarifa]`); PTAX de compra SGS 10813
  (volta até 7 dias; cache `moneytrio.ptax.compra`); regras do robô na ordem (a–d e moeda estrangeira), conta → rótulo → empresa pelo Cofre (sem número
  no código); custo de câmbio `cambio-AAAA-MM-DD`; conversão pela `MoneyNuvem.converterRobo` (nuvem.js 1.15.1) e `Transferencia.receber`; prévia;
  Documentos que o app pede 1.1.0 (`bs2-extrato`, importador 'bs2'). Cofre da empresa 1.1.0: `contas[]` com os dados completos (BRL e internacional),
  `rotuloRobo`, `pixes`; empresa com `socio`, `prolabore` {bruto, irrf, liquido}, `contador.cnpj`; painel "Dados para receber" (📋 por campo, copiar tudo
  PT/EN, `mailto:`, Web Share; confirmação antes). Testes: `teste/teste-pj.js`, `teste/teste-bs2-extrato.js`.
  **3.80 — Pré-autorizações do cartão.** O robô manda `pendente: true` e `caucao_provavel` nos lançamentos de cartão PENDING (não
  vão para a planilha). nuvem.js 1.15.0: no lote da caixa, o pendente vai para `PreAut.receber(g, l)` (não para `ST.gastos`); no fim do lote,
  `PreAut.entrega()` e `PreAut.limpar()`. `modulos/pre-autorizacao.js` 1.0.0 (`window.PreAut`): `ST.cartao_pendentes` (id `pa_<idRobo>`,
  `caucao`, `vistoEm`, `estado` pendente|cobrado|liberado, `gastoId`, `nota`). O definitivo casa por mesmo cartão (ou final), mesmo recebedor
  (CNPJ → `Origem.origemDe` → `Profissionais.parecido` ≥ 0,8), valor igual ou ±10%, de 1 dia antes a 15 dias depois — pelo evento `gasto.novo`,
  no `receber` (definitivo que chegou antes) e no `limpar`; nunca pelo id. Liberado: não apareceu numa entrega posterior (`ST.config.preEntrega`)
  e já passaram 7 dias do último `vistoEm`. Entra em `Banco.faturas` (campo `pendente`), no `previstoMes` da previsao 1.2.1 (só o que não é
  caução, como comprometido), nos eventos do saldo-previsto 1.0.1 (no vencimento da fatura) e no cartão do saldo-banco 2.1.1 ("limite usado por
  pendentes/cauções"). Lista em `lancamentos.topo`; 📥 Avisos "A caução de … foi liberada". Escopo: `cartao_pendentes` = regra dos gastos
  (visao-casa 1.1.3). Testes: `teste/teste-pre-autorizacao.js` e um passo no `teste-nuvem.js` (pela caixa de verdade).
  **3.79 — Valores a receber.** `modulos/a-receber.js` 1.0.0 (`window.AReceber`, tela `b-receber`): `ST.a_receber = [{id, quem, cnpj, origem,
  tipo, total, parcelas, valorParcela, ondeCartaoId, ondeBancoId, pedidoEm, prometido, protocolo, gastoId, estado, recebidos:[{gid, valor, data,
  manual?}], adiadoAte}]`. `vigiar()` liga créditos (`g.estorno`/valor negativo ou `fluxo` 'entrada') a partir do `pedidoEm`, de valor até o que
  falta, do mesmo recebedor (CNPJ → `g.estornoDe` = `gastoId` → `Origem.origemDe` → nome parecido pelo `Profissionais.parecido`); roda no 📥, na
  tela e no evento `gasto.novo`. `prazo` = `adiadoAte` || `prometido` || pedido + 30 dias; `atrasados()` → `budget.atencao` e 📥 (grupo novo
  'receber' em `INBOX_GRUPOS`) com `ar-recebi`/`ar-cobrei` (+30 dias)/`ar-desisti`. `sugestoes()`: crédito dos últimos 60 dias sem pedido, de quem
  cobrou antes (`estornoDe` ou mesma origem) → `ar-marcar`/`ar-nao` (`ST.config.arRecusados`). Atalho `ar-pedir` no `lancamento.form` (`deGasto`:
  parcela k/N → total = parcela × N). Também: `custos.topo` (cartão), `custos.adicionar`. Escopo: `Escopo.de('a_receber')` (visao-casa 1.1.2) segue o
  lançamento de origem (`C.gCasa`); sem ele, `escopo` manual ou reservado. Teste: `teste/teste-a-receber.js`.
  **3.78 — TaxONE → FiscalONE (só o nome).** O nome exibido mudou em todo lugar (APPS.tax.nome, títulos, ajuda, glossário, passeio, textos);
  o id interno continua 'tax' (ABAS.tax, VIEWS_TAX, t-*, coleções, `ST.appAtual`), a cor `--c-tax` e o ícone 🧾 também. As Novidades antigas
  (textos/mudancas.js) não mudam. `buscarConteudo` troca "taxone" por "fiscalone" na busca. Teste: `teste/teste-fiscalone.js`.
  **3.77 — Saldo previsto da conta, aviso de débito automático, Cofre da empresa.**
  Saldo previsto (`modulos/saldo-previsto.js` 1.0.0, `window.SaldoPrevisto`): para cada `ST.saldos_banco` tipo 'conta' (fora da visão da casa),
  `linha(c)` = 46 pontos (hoje + 45 dias) a partir do saldo do robô, com `eventos(c)`: ocorrências em aberto de `Recorrente` (estado que "conta";
  saída −, `fluxo` 'entrada' +; o que é pago no cartão fica de fora e entra pela fatura), a fatura aberta de cada `saldos_banco` tipo 'cartao' no dia
  `cartao.vence`, as parcelas futuras de `Parcelados.compras()` depois de 31 dias, e `ST.saldo_ajustes` ("já resgatei / já agendei", reservado).
  Conta de cada evento: uma conta só = ela; senão a que tem a 1ª palavra do banco no texto (conta/forma/pagador/nome; banco do cartão); senão a de
  maior saldo. `alerta(c)` → 1º dia negativo, `resgate` = ⌈|pior| × 1,05 / 100⌉ × 100, `de` = `deOnde` (posições com `liquidez(p)`: campo da
  posição; caixa e CDB/LCI/LCA de liquidez diária D+0; Tesouro Selic e fundo DI D+1), `ate` = véspera, `pedirAte` = véspera − dias. Pontos:
  `budget.painel` e `custos.contas` (cartão com SVG: linha do zero, `.sp-pos`/`.sp-neg` por clipPath), `budget.atencao`, `inbox.grupos` (grupo novo
  'saldo' em `INBOX_GRUPOS`). Teste: `teste/teste-saldo-previsto.js`.
  Débito automático (`modulos/debito-auto.js` 1.0.0, `window.DebitoAuto`): `conflito({nome, cnpj, texto}, ignorarId)` procura conta fixa ativa de
  saída com `estadoPadrao` 'automatico' (ou forma débito automático) do mesmo CNPJ (só números; `cnpj`, `contraparte.cnpj` ou no nome/obs) ou com
  uma palavra não genérica do nome (≥ 4 letras, uma começa com a outra). `aviso()` = caixa `.aviso-vermelho`; usado no "Chegou um boleto"
  (previsto 1.0.2, que agora lê o CNPJ do boleto) e no gasto do contrato (compromisso-de 1.7.2). `perguntar()` no `salvarRecorrente` (antes do
  "parece repetido"): conta fixa nova/editada que não é débito automático → pergunta; "Salvar mesmo assim" (`da-salvar`) chama de novo com
  `debitoOk`. Teste: `teste/teste-debito-auto.js`.
  Cofre da empresa (`modulos/cofre-empresa.js` 1.0.0, `window.CofreEmpresa`, tela `t-empresa` no TaxONE, `ABAS.tax`): `ST.empresas = [{id, cnpj,
  razao, regime, contador:{nome, contato}, contas:[{banco, agencia, conta}], pix:[], docs:[{id, tipo, nome, arquivoId, validade}]}]` (reservado;
  fora de `CASA_COLS`). Arquivos pelo `ArquivosFamilia.guardar` (tipo 'empresa', `ligado` = id da empresa). `vencendo()` (≤ 60 dias) → 📥 Avisos
  com "ok, entendi" (`inb-visto`, chave `emp|doc|validade`). Sem campo de senha. Teste: `teste/teste-cofre-empresa.js`.
  **3.76 — 📥 de pendências, Contas fixas, Gastos planejados, Projeção.**
  📥: `inboxGrupos()` (index.html) junta os grupos em `INBOX_GRUPOS` (confirmar, atrasadas, contafixa, docs, viagem, familia, avisos);
  o núcleo põe as origens "A confirmar" (`Origem.grupos`, ✓ `or-confirmar-grupo`, Corrigir `or-mudar`), os `g.revisar` (`data-grev`), as atrasadas
  (`inb-pago`/`inb-nao-pago` → `Pagamento.marcar`) e os avisos de vencer/entrar (`inb-visto` → `ST.config.inboxVistos`); os módulos entram pelo ponto
  `inbox.grupos` → `[{id, n, html}]` (contas-mes, documentos, previsao, mes-a-mes, visao-casa, seguros, profissionais). O sino = `inboxContagem()`.
  Uma ação dentro do 📥 refaz a lista sem fechar (ouvinte de clique em `#genBody[data-inbox]`). `inboxItens()` continua (lista simples).
  Contas fixas: `custosSecao` ('contas' | 'planejados', ação `cf-secao`), "+ Adicionar" (`abrirAdicionarConta`, ponto `custos.adicionar` →
  `[{ico, pt, en, dpt, den, acao | label}]`; compromisso-de, previsto, assinaturas, seguros); sem renda, sem "Sobrou"; as abas "Todos" e "Revisar"
  saíram (`blocoTodos`/`blocoRevisar` removidos). Gastos planejados: `modulos/planejados.js` (ponto `custos.planejados`, partes carro/viagens/
  parcelados/manutencao; rotinas = trajetos de Deslocamentos com `plano` 'rotina'|'fds'; `ST.viagens_longas`; `provisaoMes` entra no combustível
  pelo `eventoNoMes` do previsao 1.2.0, que também usa o km da viagem longa). `irPara('b-desloc')` → b-custos/planejados/carro. Menu: b-desloc saiu
  de ABAS. Projeção (`viewBFuturo`, id b-futuro): `Orcamento.seriesDoCache/velho/atualizarSeVelho` (IPCA em segundo plano, uma vez por sessão,
  com internet; também 4 s depois de abrir o app); tabela única `.proj-tbl` (grupos → categorias `proj-grupo`, `projModo` mês/ano, `projTodosAnos`,
  `projMaisCol` no celular, `.proj-col1` sticky). Testes: `teste-inbox.js`, `teste-planejados.js`, `teste-projecao.js`.
  **Contas fixas: o status de cada conta (3.75)** (`modulos/contas-mes.js` 1.0.0, `window.ContasMes`): ponto novo `custos.contas` no topo de
  `viewBCustos` (as abas de antes continuam embaixo). `itens('mes'|'45')`: ocorrências de saída (sem as anteriores ao `criadoEm`) com status paga
  (Pagamento pago/confirmado ou lançamento com `recorrenteId` no mês; data e valor reais) / atrasada / hoje / avencer / debito (`estadoPadrao`
  'automatico'; depois do dia, paga). `atrasadasAntigas()` (12 meses até ontem) no topo dos 45 dias. `resumo(l)`; "Por grupo" em `<details>` na ordem
  de GRUPOS. Seletores em `ST.config.contasModo`/`contasArruma`. `sugestoes()`: saídas sem `recorrenteId` nem parcela, por `Origem.origemDe`
  (sem 'u:' genérica), separadas por faixa de valor (±15%) e dia (±5); 3 meses seguidos = mensal; o mesmo mês em anos seguidos = anual; some se há
  compromisso parecido ou se foi recusada (`ST.config.cfRecusadas`). Cartão em `budget.atencao` e item no 📥; "Sim" abre `abrirRecorrente` preenchido.
  Teste: `teste/teste-contas-mes.js`.
  **Família (3.75)**: `visao-casa` 1.1.0 — sem adivinhar pelo nome: sem vínculo, pergunta uma vez "Qual destas fichas é você?" (`vc-sou` →
  `ST.config.vcEu = {uid, pessoa}`, a ficha ganha o uid). `chefeEJuntar`: a ficha escolhida e a ficha da conta (uid = `escopos.eu()` ou nome =
  `nomePessoa()`) ficam fora de "Quem é da casa"; a da conta recebe `vc-juntar` → `Pessoas.juntar(fica, sai)` (pessoas 1.3.0: os
  `*Id` passam, nomes viram aliases, uid/perfil vão junto); `nomeVer` (nome completo + apelido entre parênteses); tipo 'outra' separado;
  `escopos.pinConta()` false → "Preparar" travado + `vc-criar-pin` (`escopos.criarPinConta`). Pontos `inbox.itens` (o que se pede e por quê) e
  `inbox.rodape` (botão `data-irpara="config" data-rolar="vcFamilia"`). index.html: `data-irpara="config"` não troca mais de app (antes ia para o
  InvestifyONE); `data-rolar` abre a aba Compartilhadas e rola até o cartão. nuvem.js 1.14.3: `escopos.eu/pinConta/criarPinConta`.
  Teste: `teste/teste-familia-casa.js`.
  **Parcelados do cartão (3.74)** (`modulos/parcelados.js` 1.0.0, `window.Parcelados`): `Gasto.parcela(desc, g)` (index.html) também lê o k/N
  no fim da descrição de lançamento de cartão (1≤k≤N≤24, N≥2; a data dd/mm não conta). `compras()`: por (descrição sem o k/N + valor + cartão + N)
  guarda a última parcela vista e projeta as N−k que faltam no vencimento da fatura (`Banco.faturaDe`/`Gasto.cobranca`); `doMes(mes)` dá as que
  chegaram (pelo mês da fatura) e as a vir; `resumo()` o total e os meses. `previsao` 1.1.0 soma `Parcelados.doMes` às contas certas e tira as
  parcelas da média dos variáveis. Cartão `.pc-card` em `budget.painel` e `futuro.topo`. Visão da casa: só os lançamentos dela. Teste: `teste/teste-parcelados.js`.
  **Contas fixas (3.74)** (`modulos/contas-fixas.js` 1.0.0, `window.ContasFixas`): a tela 'b-custos' passou a se chamar "Contas fixas" (chave `nav.custos`
  + subtítulo `nav.custos.sub`; id mantido). `resumo()`: nº de compromissos de saída ativos, o mensal (por categoria, não por `r.fluxo`) e as 3 próximas a
  vencer. Cartão `.cf-card` em `budget.painel` (botão "Ver todas" → b-custos); o botão "Contas fixas" na Projeção do mês (orcamento 1.1.1); passo do tour.
  Visão da casa: só os compromissos dela. Teste: `teste/teste-contas-fixas.js`.
  **Documentos que o app pede (3.74)** (`modulos/documentos.js` 1.0.0, `window.DocsPedidos`): pedidos periódicos gerados quando há cartão Porto ou consórcio
  Porto (fatura mensal dia 1, cotas mensal dia 23, informe de IR anual fev — janela de 60 dias). `recebido` é calculado do dado importado (faturas_cartao,
  historico fonte 'csv'); `atencao()` os vencidos não recebidos nem adiados. `ST.config.docsAdiados`/`docsFeitos` (adiar 7 dias / marcar feito). Cartão em
  `budget.atencao` e item no 📥 com passo a passo; "Subir o arquivo" abre o leitor certo (dvFatArq/dvCsvArq/sgArq); "Copiar o pedido para o Claude in Chrome"
  copia o PROMPT genérico (sem número pessoal). Visão da casa: nada. Teste: `teste/teste-documentos.js`.
  **Mês a mês refeito (3.73)** (`modulos/mes-a-mes.js` 1.0.0, `window.MesAMes`): fora da visão da casa, o cartão `.mm-card` do Painel usa
  `MesAMes.html(doze)` (a casa continua com `vizMesAMes`). `itens(lista)` por mês: `conta` = entrada − saída − aplicação (líquida: o resgate é
  aplicação negativa), `dia` = entrada recorrente (sem `rendaExtra`) − saída; `estrela` (renda extraordinária), `invest` (aplicação > média da renda
  recorrente nos meses com renda), `par` (🔗: a ★ de X com o 📈 de X−1, X ou X+1, o maior; frase em `frasePar`). Escala: 2,5 × p75 dos |valores|
  da vista (`escala`), ⫽ no que passa. `ST.config.mesAMesModo` = 'conta'|'dia' (ação `mm-modo`). `perguntas()`: entrada dos últimos 12 meses,
  sem `g.extra` decidido e sem a regra automática, maior que 2× a média da renda recorrente dos 6 meses anteriores (com ≥3 meses) → cartão
  `.mm-atencao` em `budget.atencao` e item no 📥; `mm-extra-sim`/`mm-extra-nao` gravam `g.extra`. Verbete `caixa-mensal` reescrito. Teste:
  `teste/teste-mes-a-mes.js`; `teste-painel-mes.js` ajustado.
 (`Anuncio.html`) para a barra de cima (`#btnIA`, `.ia-ico`, antes da 🔍; `ia-off` posto no
  `Anuncio.render`). A faixa só existe com anúncio ou com a tarja do modo de teste (senão `html()` devolve '' e o `medirTopo` mede de novo).
  No celular o nome do app encolhe (`.brand-caixa{flex:1 1 0}`) para o topo não quebrar de linha (quebrar fazia o fundo pular ao abrir
  uma janela, pelo `scrollbar-gutter`); abaixo de 360 px o ✨ some da barra e fica no menu 👤. Teste: `teste/teste-topo-ia.js`; a fumaça
  tira o ✨ e a faixa vazia nas duas cópias. **Calendário do menu** (`calendario-menu` 1.2.0): seta invertida (aberto ⌄ "Recolher";
  recolhido ⌃ "Abrir o calendário").
- 3.68.1: o Enter global (keydown no `document`) escolhe o botão por prioridade de verdade: `.modal-foot .btn.primary`, senão `.f-actions .btn.primary`, senão o primeiro `.btn.primary` (uma lista com vírgula no `querySelector` devolve o primeiro na ordem do documento). Teste: `teste/teste-enter.js`.
- 3.68 (módulo novo `apelido` 1.0.0; `pessoas` 1.2.0; `visao-casa` 1.0.2; o layout do Painel continua o mesmo, fora o "Mês a mês").
  **"Mês a mês"** (`vizMesAMes(itens, fmt)`, itens `{nome, rec, extra, entRec, saida, aplic}`): a barra é o resultado real (entrou − saiu;
  aplicação fora), em dois pedaços — o recorrente (`.mm-up`/`.mm-down`) e o extraordinário (`.mm-extra`, amarelo listrado, ★). A régua é
  só do recorrente (+15% de folga quando há extraordinária); o que passa da borda é cortado com `⫽` (`.mm-quebra`) e o número diz o total;
  embaixo "sem a rescisão/FGTS: ±R$ X". Cada mês é um `<details>` com entrou recorrente / extraordinária / saiu / foi para investimento.
  **Renda extraordinária à mão**: `#glExtra` na edição (só no grupo Renda); grava `g.extra` só quando difere da regra automática
  (`RX_RENDA_EXTRA`), senão apaga (volta a valer a regra). Verbete `renda-extra`.
  **`modulos/apelido.js`** (`window.Apelido`): `ST.apelidos = [{id, origem, nome}]`, a origem é `Origem.origemDe(g)` (CNPJ → idp → chave
  da descrição; genérica = `u:<id>`, só aquele lançamento). Campo `#glApelido` na edição; a lista mostra `Apelido.texto(g)` (o nome do
  banco no `title`); a busca (`Gasto.filtrar`) olha o apelido e a descrição. Cofre: `Escopo.de('apelidos')` = casa quando algum
  lançamento da casa tem essa origem (`C.origCasa`, montado no `preparar`), senão reservado.
  **Quem pelo nome**: `Pessoas.nomeVer(texto)` / `quemVer(t)` no index: o código gravado (o apelido da casa, que o robô usa) NÃO muda;
  quem é da casa aparece pelo `nome` do cadastro (lista, chips do filtro, edição, Custos, Rendas, compromissos), igual em PT e EN. A edição
  mostra o nome e o `Pessoas.ligar` do `arruma` devolve o código ao salvar; a busca aceita os dois. O backup guarda os códigos.
  Testes: `teste/teste-painel-mes.js` (3 e 3b), `teste/teste-apelido.js`, `teste/teste-quem-nome.js`.
- 3.67 (módulo novo `orcamento` 1.0.0; o layout do Painel não muda — o dono vai colher propostas).
  **Painel do BudgetONE** (`viewBPainel`): um período só para o Painel inteiro (`periodoPainel(lista)`: o filtro, ou os últimos 12
  meses; o nome vem de `periodosProntos`), rótulo `.pn-periodo` em cada bloco; todo "por mês" divide por `P.meses`; os quatro números
  do topo usam o mesmo período dos blocos. "Para onde foi" com drill-down (`vizBarrasDrill`; `painelGrupoAberto`; `data-pngrupo` abre,
  `data-pnsub` filtra os lançamentos no mesmo período). Renda extraordinária: `rendaExtra(g)` (rescisão, FGTS, indenização pelo nome — resgate de investimento NÃO, é a volta de um aporte —, ou
  `g.extra` true/false à mão) fora das médias e das barras do "Mês a mês" (★ e lista embaixo).
  **`modulos/orcamento.js`** (`window.OrcamentoMes`; o nome `Orcamento` já é o do IPCA): `ST.orcamentos = [{id:'GRUPO|sub', grupo, sub,
  limite}]`; cartão "Orçamento do mês" (barra; ≥80% perto, >100% estourou; aviso no `gasto.novo`) e "Projeção do mês" (entra = maior entre
  a renda do mês e a média sem extraordinária; sai = o que já saiu + média diária de 12 meses × dias que faltam; não aparece na visão da casa).
  **Visão da casa** (`visao-casa` 1.0.1): `orcamentos` é coleção da casa (o limite vale para a família); o `resumo` do mês leva `orc`
  (o total só das categorias com limite, sem lançamento nenhum); para quem vê só a casa, `gastoNoMes` = `resumo.orc` + o que ela lançou
  depois do `atualizadoEm`. O aviso diz só a categoria e os totais. A "Projeção do mês" não aparece para ela (a renda dele nunca entra).
  Teste: `teste/teste-painel-mes.js` (fotos `/tmp/painel-mes-*.png`).
- 3.66.1: título da aba, `og:title` e manifest = "MoneyTRIO" (sem frase). Ícone novo (cifrão sobre o gráfico de crescimento): `icone.svg`
  (favicon), `icone-32.png`, `icone-192.png`, `icone-512.png` e `icone-512-maskable.png` (fundo inteiro, desenho na zona segura de 76%).
  Teste: `teste/teste-nome-icone.js`.
- 3.66 (`nuvem.js` 1.14.0; módulo novo `visao-casa` 1.0.0; `espelho` 1.1.2; SQL `supabase/2026-11-12-moneytrio-escopos.sql`).
  **Dois cofres** (desenho: `DESENHO-visao-da-casa.md`; contrato do robô: `supabase/CONTRATO-robo-escopos.md`):
  - **Chaves próprias do MoneyTRIO:** CC (casa) e CR (reservada), AES-256, em `money_chaves` embrulhadas (RSA-OAEP, `Cifra.embrulhar`)
    para cada pessoa; no aparelho em `L.fam[gid].mk` (chave do aparelho) e no Vale. A CF da plataforma continua só para abrir o
    cadeado e a ponte; nenhum registro vivo do MoneyTRIO abre com ela (conferido na migração e por `money_migracao_concluir`).
  - **Registro:** `{c:1, m:'c'|'r', mv, iv, ct}`. Reservado = id `r.<id>` e escopo `reservado` (a regra é `Escopo.de`, em
    `modulos/visao-casa.js`; PJ é sempre reservado; o chefe muda um item com `escopo` no lançamento ou compromisso). O
    reservado que sai é apagado de verdade (`money_reservar_apagar`). Config reservada `r.<chave>` vale por cima da da casa.
  - **Banco:** visão por pessoa (`money_visao`: só o chefe é "tudo" sem linha); RLS por escopo; "casa" só depois da migração
    concluída (`money_migracao`); gatilhos: só chave nova depois da migração; grupo, coleção, id e escopo fixos.
  - **Migração** (`Escopos.migrar`, pelo `Fundo`, retomável): caixa vazia → chaves → recifra a casa, move o reservado para `r.` →
    rastros fora → duas caixas (`config|caixa_casa`, `config|r.caixa_robo`) → comprovantes `MTA2` em `r/` → marcador
    `config|r.escopos` (os outros aparelhos baixam tudo de novo) → conferência → `money_migracao_concluir`.
  - **Visão da casa:** `appsVisiveis()` = só o BudgetONE; Painel sem "Sobrou", com "Gastos da família" (coleção `resumo`, por mês,
    calculada no aparelho do chefe); sem robô, espelho, ponte nem "Família no MoneyTRIO".
  - **CF:** a de versão mais alta (`buscarMinha`), conferida ao abrir pelo PIN (`conferirCf`) e antes de aprovar pela família
    (nunca repassa uma CF velha); a ponte percebe uma CF mais nova (`cfNova`). Girar a CF é com o OmniLifeONE.

  Teste: `teste/teste-visao-casa.js` (mock `teste/mock-escopos.js`, duas pessoas) e `teste/sql/teste-moneytrio-escopos.sql`.
- 3.65.2 (`nuvem.js` 1.13.0; módulo novo `lancamento-form` 1.0.0; `saldo-banco` 2.1.0).
  **Gráficos** (regra do app, vale para todo gráfico novo):
  1. **Largura real e altura que cabe:** todo gráfico em SVG passa por `Viz.auto(fn(W, H), {frac, min, max})`. O desenho é feito na
     largura medida do lugar (sem esticar o viewBox: o texto do eixo fica com o tamanho do CSS) e com a altura = `frac` da janela
     (entre `min` e `max`). Um `MutationObserver` e o `resize` chamam `Viz.ajustar()`, que redesenha só quando a medida muda. O
     cartão inteiro, com a legenda, cabe sem rolar no 1366×768 e no 1920×1080.
  2. **Eixo legível:** `.ax` = 12 px, cor `--viz-eixo` (contraste AA ≥ 4,5 nos dois temas), formato curto (`vizEixo`/`fmtCurto`:
     "R$ 150 mil", "R$ 2,5 mil") e marcas redondas (`vizMarcas`: 1, 2, 2,5, 5 × 10ⁿ).
  3. **Zero sempre:** `.viz-zero` (cor `--viz-zero`) em todo gráfico com valor negativo ou barras para cima e para baixo;
     `.viz-div-zero` nas barras divergentes.
  4. **Cores do tema:** nada de cor fixa no código. `--viz-*` e `--s1…--s8` mudam com o tema; o saldo do mês é `--viz-saldo`
     (roxo-claro no escuro, roxo mais escuro no claro).
  5. **Escalas diferentes = blocos diferentes:** blocos com título e eixo próprios. No Fluxo, "O que você tem" (estoque) e
     "Entrou e saiu, mês a mês" (barras, zero e a linha do saldo do mês).

  **Painel:** "Para onde foi" e "Mês a mês" lado a lado a partir de 1200 px (`.painel-par`); "Os meses caros" em 12 colunas
  (`vizColunas`).

  **Aporte:** a aplicação ou o resgate do robô (`Caixa.aporte`, pela descrição; grupo INVESTIMENTO sem a palavra = aplicação) vira
  lançamento do grupo Investimento com `fluxo` 'aplicacao'. O resgate é negativo (`g.resgate`, em `Gasto.arruma`). As já guardadas
  como transferência migram uma vez (`config.aportesV`).

  **Patrimônio de hoje** (`patrimonioHoje`):
  - caixa = os saldos das contas e poupanças que o robô manda (`SaldoBanco.patrimonio`);
  - investido = a carteira do InvestifyONE (sem a classe "Dinheiro em conta" quando o robô já trouxe as contas) ou, sem carteira,
    os investimentos do robô.

  **Lançamento** (`modulos/lancamento-form.js`):
  - Categoria: combobox com a lista INTEIRA do grupo (`Gasto.arvore`), com a atual marcada; o texto livre continua valendo.
  - "A confirmar": o selo e "✓ Confirmar como está" no topo (ponto `lancamento.topo`); com pendência, a bandeira "Marcar para
    conferir" sai.
  - "Falta: …" destaca o grupo, a categoria, "como pagou", o banco e o cartão vazios.
  - "Por qual banco" vem de `Banco.palpite(g.conta)` (o cadastrado ou `cod:341`, que salvar cadastra).

  Teste: `teste/teste-graficos.js` (1366, 1920 e 390, nos dois temas; fotos em `/tmp/graf2-*.png`).
- 3.65.1 (`origem` 1.0.1, `espelho` 1.1.1): descrição genérica do banco (`Origem.GENERICA`, a mesma lista do robô, espelho.py GENERICA:
  boleto "PAG TIT", Pix enviado/recebido sem nome, TED, DOC, compra débito) SEM `contraparte.cnpj` nem `id_pessoa` → a origem é só aquele
  lançamento (`origemDe` = `u:<id>`, `mesma` = false): confirmar não replica e o espelho não manda `regra`. O Itaú não manda o beneficiário
  do boleto. Teste: `teste/teste-origem.js`.
- 3.65 (`nuvem.js` 1.12.0; módulos novos `tour` 1.0.0, `cartoes` 1.0.0, `contraparte` 1.0.0, `declaracao-escolhas` 1.0.0; `pessoas` 1.1.0,
  `profissionais` 1.2.0, `compromisso-de` 1.7.0, `calendario-menu` 1.1.0).
  **Barra de andamento global** (`Fundo.mostrar(id, frac|null, rótulo)` / `Fundo.esconder(id)` / `Fundo.renderBarra`): `#barraAndamento`
  na base do cabeçalho, role=progressbar; mostra as tarefas do Fundo e os trabalhos curtos (caixa do robô com "x de N", sincronizar,
  espelho); com algum total, o %; sem total, indeterminada; só aparece depois de 400 ms; some com fade; respeita reduzir movimento.
  **Passeio** (`modulos/tour.js`, `Assist.abrir('tutorial')`): spotlight (sombra recortando o alvo), balão que se move (transition em
  left/top) com seta, alvo por lista de seletores em ordem (computador: `#navLista`; celular: `#btnMenu`), fora da tela rola até ele,
  teclado (→ ← Esc), foco preso, sem alvo → balão no meio; `html:has(.tour)` trava o fundo. **1.1.0 (3.108): um passeio por tela**
  (`TOURS.inicio` quando `#hubTela` está aberto: os três cartões `.hub-card[data-app]`, `.hub-topo` "ir e voltar", `#nvSelo`, AssistONE;
  `TOURS.app` dentro de um módulo: menu, `#btnMarca`, e os passos com `app:'budget'` só no BudgetONE); o passo cuja peça não está à vista
  é pulado ao começar (`montarLista`), e o balão no meio fica só para peça que some no meio do passeio; `Tour.atual()` diz o passeio
  aberto, `Tour.PASSOS` junta todos os textos (testes de nome e tradução). **Calendário do menu**: animação de altura
  (Web Animations, 220 ms) e o chevron gira; `pedirLateral()` no fim. **Lançamentos**: `.desc-txt` com line-clamp 2 e o texto no title.
  **Cartões** (`modulos/cartoes.js`): o cartão é a conta (fatura) com `finais [{fim, tipo, titular}]`, `contaId` (conta_cartao da
  Pluggy), `titular`, `usa` ("Quem usa"); final novo da mesma conta entra como virtual (novo); sem conta pergunta uma vez
  (`ST.config.cartoesPergunta`); "Cartões encontrados" agrupa por conta; `ligarRetro` liga as compras antigas; quem pagou = titular do
  adicional → quem usa → titular. Ponto novo `cartao.form` e `cartoes.config`. Corrigido: `cartao-salvar` usava `bt` (não existia).
  **Contraparte** (`modulos/contraparte.js`): CNPJ → id_pessoa → nome (Pessoas e Profissionais guardam `cnpjs`/`idps`; aprendem ao
  confirmar); MCC só palpite. **Pessoas 1.1.0**: nomes no banco gerados do nome completo (`nomesDoBanco`), apelido da casa e nomes antigos
  em `aliases` (nunca como nome de banco); pares novos `contato`, `titular`, `usa`; SolverONE como empresa quando há "IA e software".
  **Segurança e aparelhos** (`nuvem.js` `Painel`): tela larga (`.nv-largo`, `.nv-grade` 1/2/3 colunas em <760/≥760/≥1600 px) com 5 seções
  (Seus dados · PIN e digital · Seus aparelhos · Robô do banco · Sair), cada uma com "Avançado" (`<details>`) para o que é raro (passkey,
  e-mail do robô, apagar a cópia, só neste aparelho). Abre pelo item do menu do perfil `data-perfil="nuvem"` ("☁️ Dados salvos · hh:mm",
  amarelo guardando, vermelho com erro; `MoneyNuvem.itemMenu()`; só esse item é atualizado, sem redesenhar o menu) e por Configurações
  (`#cfgSeguranca`, `data-acao="nuvem-painel"`). O selo "Tudo guardado" saiu: `#nvSelo` é um ícone ao lado do perfil (no início, solto no
  canto). Aparelhos do mesmo nome em apps diferentes viram uma linha ("Linux · Chrome · MoneyTRIO e OmniLifeONE"). Com a tela aberta, o
  pedido de acesso aparece dentro dela. **Jornada entre apps**: o PIN é da pessoa; `Portao.primeiraVez` lê `sol_aparelhos_meus` (coluna
  `app`) e `sol_pin_info` antes de mostrar; já usa outro app → "Você já usa o OmniLifeONE. Aprove por um aparelho seu…" (+ aviso de que o
  PIN escolhido também vale lá, se a conta não tem PIN); `novoPin` → "Crie o PIN da sua conta SolverONE. Ele vale no MoneyTRIO, no
  OmniLifeONE e nos próximos apps". Os textos ficam no `nuvem.js` para o OmniLifeONE reaproveitar. Teste: `teste/teste-seguranca.js`.
  **Cartão por foto** (`modulos/cartao-foto.js` 1.0.0, ponto novo `cartao.topo` no `abrirCartao`, só no cadastro novo): "📷 Fotografar cartão"
  (`capture="environment"`) e "🖼️ Imagem ou print do cartão" (galeria). O motor do Leitor OCR (cópia SEM alterar do leitor-ocr 0.9.4,
  motor 1.11.0, em `leitor/`: `leitura.js`, `leitura/`, `leitores/cartao-plastico.js`, `tesseract/`) carrega só no toque, em ordem
  (`leitura.js`, `leitura/catalogo.js`, `leitura/texto.js`, `leitores/cartao-plastico.js`; o `foto.js` o motor carrega sozinho);
  `Leitura.lerCartao(file, {aviso, progresso})` → `{final, bandeira, nome, validade, emissor, conferido, virtual}`. Preenche o vazio; o
  final já de um cartão → "Abrir esse cartão"; o final nas compras do robô (`Cartoes.encontrados`) → reabre o cadastro com a semente da
  conta; virtual com final novo → "Juntar a" um cartão do robô do mesmo banco. Segurança: o arquivo vai direto ao motor e o input é limpo
  (`input.value = ''`); nada no IndexedDB, histórico ou fila; sem IA e sem internet; só a frente. `sw.js`: os .js do motor no básico;
  `leitor/tesseract/` no cache do OCR (1º uso). **Uma cópia só do Tesseract**: o leitor antigo do app (`Ocr`, `Leitor`) também lê de
  `leitor/tesseract/`; de `assets/ocr/` saiu tudo menos ZXing e jsQR; `CACHE_OCR` foi para `moneytrio-ocr-2` e a ativação apaga o
  `ocr-1` (quem já tinha baixa o Tesseract uma vez, de `leitor/`). Atualizar o motor: copiar de novo do leitor-ocr (mudanças lá só pelo PEDIDOS.md).
  Teste: `teste/teste-cartao-foto.js` (cartões fictícios com os números de teste públicos das bandeiras).
  **Reenvio do robô** (`Caixa.corrigir`, 1.12.0): lançamento editado OU confirmado pela pessoa (`editadoPessoa` ou `confirmadoEm`) fica
  como ela deixou; os campos que ela não vê nem edita (`CAMPOS_META`: `finalCartao`, `contaCartao`, `contraparte`) entram sem perguntar; o
  resto vira `roboSugeriu` (e só ele marca para conferir). Intocado: ganha tudo, mais a `confianca` (`marcarConfianca`). O id do robô
  (`rb_…`) evita dobra. Teste: `teste/teste-nuvem.js` (reenvio de tudo).
  **Declaração com escolhas** (`modulos/declaracao-escolhas.js`, ponto `declaracao.escolhas`): bens sem liquidez com dono e dívida,
  restituição prevista (desmarcada), imposto em compromissos (dia −1), conferência de deduções. Testes: `teste/teste-tour.js`,
  `teste/teste-cartoes-contraparte.js`; teste-desktop (descrição longa, calendário animado); teste-pessoas-espelho (barra com %).
  **Origem** (`modulos/origem.js`): selos "A confirmar"/"A identificar" na coluna Categoria (ponto `lancamento.categoria`), filtros
  `bFiltro.aconfirmar/aidentificar`, mesma origem = cnpj → id_pessoa → chave da descrição (NFKD, A–Z, sem palavras de 1 letra);
  `Origem.depoisDe` replica grupo/sub/paraQuem/irpf nos pendentes da mesma origem (nunca nos editados/confirmados), com Desfazer, e
  manda cada um ao espelho sem regra (`semRegra`); tela `b-confirmar` agrupada. Caixa: `marcarConfianca` põe a confiança também no
  lançamento já existente que ninguém tocou. "Debito" do robô = `debconta` (ou Pix/TED/boleto pela contraparte). **Categorias**
  (`modulos/categorias.js`): `ST.config.subAlias` aplicado no `Gasto.arruma`/`Recorrente.arruma`; migração única para "Streaming e
  mídias"; "Renomear categoria" em Configurações. **Assinaturas 1.1.0**: "Não vou renovar" (fim → `r.ate`), "já paga até" (sem
  cobrança), cobrança depois do fim → aviso. **Conferência com o banco 2.0.0**: conta_id/categoria_conta/final_conta; três seções;
  cartão com a fatura positiva; itens `investimento` (`SaldoBanco.receberInvest`). Teste: `teste/teste-origem.js`.
- 3.64.1 (`nuvem.js` 1.11.1), correção de segurança: "Sair" do menu do perfil e da conta (`case 'sair'`/`'conta-sair'`) chamavam o
  `Sessao.sair()` antigo; com a nuvem ligada agora chamam `MoneyNuvem.sair(false)` (tela "Saindo…", tranca, sai, `location.replace`;
  `pageshow` com página guardada pelo navegador → recarrega). "Criar o PIN da conta" (`Portao.criarPinConta`): conta sem PIN da conta e
  cadeado aberto (PIN ou digital: a DUK fica na memória) → `sol_pin_definir` com o atual nulo + `Pin.gravar` (L.pin e L.srv); o painel
  mostra "Criar" ou "Trocar" conforme `Pin.info().tem`. Conta sem PIN da conta: `Pin.abrir` abre com o PIN do aparelho e **não** cria o
  PIN da conta em silêncio (só nasce quando a pessoa cria de propósito); `Aparelhos.aoAbrir` mostra no topo `#nvAvisoPin` "Crie o PIN da
  sua conta SolverONE … · Criar agora"; criado, o L.pin é refeito e o PIN antigo dá "PIN errado". "🔒 Fechar agora" → "🔒 Bloquear
  agora". Mesma regra para o OmniLifeONE. Teste: `teste/teste-sair-pin.js` (digital simulada: autenticador virtual com PRF).
- 3.64 (`nuvem.js` 1.11.0; módulos novos `pessoas` 1.0.0, `espelho` 1.0.0, `saldo-banco` 1.0.0, `indicadores` 1.0.0; `profissionais` 1.1.0).
  **Pessoas** (`modulos/pessoas.js`, coleção `pessoas`): da casa (responsável/dependente), outras pessoas, empresas (CNPJ opcional; nunca
  CPF). Cada registro guarda o ID ao lado do texto nos pares `quem/quemId`, `paraQuem/paraQuemId`, `pagador/pagadorId` (`Gasto.arruma`
  e `Recorrente.arruma` chamam `Pessoas.ligarTudo`); renomear reescreve o texto em todas as listas do Store (`Pessoas.propagar`).
  Texto livre continua valendo; parecido sem certeza → "É a mesma pessoa?" (uma vez por nome); sem parecido → "A identificar".
  Migração única (`ST.config.pessoasV`): os "quem" de hoje viram pessoas, "PJ" vira empresa, o texto antigo fica nos apelidos do
  extrato; pré-preenche com `sol_grupo_membros` (`MoneyNuvem.membros()`) e com as pessoas da ponte do OmniLife. Lançamento: "Quem
  pagou" (`quem`; vazio → o dono da conta/cartão, `Pessoas.donoDe`) e "Para quem é" (`paraQuem`). Pagamento de compromisso: `quem` =
  "Quem paga", `paraQuem` = "Para quem é". IR (`Tax.daPessoa`): beneficiário adulto → a declaração dele; dependente → quem pagou.
  Profissionais 1.1.0: "para quem é" = `paraQuem` (o pagante continua da conta). Categoria Saúde "Terapias (TO/Fono/Psicopedagogia)".
  **Caixa do robô** (nuvem.js 1.11.0): `irDe` ("IRPF…" marca o IR; `irTexto`), `TIPOS` (desconhecido → ignorado e anotado em
  `Caixa.desconhecidos`), `saldo` → `SaldoBanco.receber`, estorno → `estornar` (negativo, na categoria do original de até 120 dias;
  `Gasto.arruma` mantém o sinal com `estorno: true`; `migrarEstornos` uma vez), `confianca` (só lançamento novo), `para_quem`,
  `descRobo`, `contaRobo`; gasto já entregue que o robô reclassifica como transferência/fatura (`virouTransferencia`): sem edição sai do
  livro (a transferência fica só em Movimentações, sem contar em dobro), editado vira sugestão em Revisar. **Espelho** (`modulos/espelho.js` + `Espelho` no nuvem.js): a edição da PESSOA (formulário, apagar,
  confirmar palpite, confirmar profissional) vira o texto do contrato v1, entra na fila do IndexedDB fechada com a CF e vai fechada para
  a chave do robô (`money_espelho_chave_de` → ECDH P-256 efêmero → HKDF "money-espelho-v1|grupo" → AES-256-GCM, AAD grupo) em lotes de
  200 (`money_espelho_depositar`); correção do robô não gera pacote; `regra` só quando a pessoa mudou grupo/categoria/para quem de um
  lançamento do robô (ou confirmou: `confirmada: true`). Link da planilha em `ST.config.espelhoLink` (só docs.google.com/spreadsheets),
  no menu do perfil. **Painel**: `budget.painel` (ponto novo) com os indicadores do mês e a conferência com o saldo do banco; "Peso na
  renda" no "Para onde foi". Configurações: ponto novo `config.todos`. Teste: `teste/teste-pessoas-espelho.js` (51 verificações, inclusive o reenvio de 2.330 itens pela caixa: ~27 s, a tela não trava;
  o vetor do espelho em `teste/espelho/vetor-espelho.json`).
- 3.63 (`estilo.css` 3.63, `nuvem.js` 1.10.1): **janela aberta trava o fundo** (diretriz "janela.js"). Só CSS, no fim do estilo.css:
  `html:has(.modal-wrap:not(.hidden) | #nvPortao | .nv-painel | .lock-wrap:not(.hidden) | .popup-an | dialog[open]){overflow:hidden;
  scrollbar-gutter:stable}` e, até 760 px, `html:has(.sidenav.open)` (o menu ☰); a trava fica só no `<html>`, nunca no `<body>`, e
  como `overflow:hidden` não mexe no `scrollY`, ao fechar a página está onde estava (nada de guardar e devolver a posição por JS).
  `overscroll-behavior:contain` em `.modal-wrap/.modal/.modal-body/.lock-wrap/.popup-an/.sidenav/#navLista/dialog` e nas telas da nuvem.
  A faixa do anúncio, com janela aberta, fica `visibility:hidden` (antes `display:none` encolhia a página 44 px e a lista pulava).
  Janela nova: se cobre a tela, acrescente o seletor dela nessa regra. Teste: `teste/teste-desktop.js` ("janelas", 1366, 1920 e 390,
  com roda do mouse e dedo, 5 janelas + o menu no celular).
- 3.62 (`nuvem.js` 1.10.0, seção `Pin`): **PIN da conta**, igual em todos os aparelhos. Plataforma: `supabase/2026-11-11-sol-pin-conta.sql`
  (sol_pin_conta, sol_aparelho_pin; RPCs sol_pin_info / sol_pin_conferir / sol_pin_definir; "primeiro" só na conta sem aparelho).
  v = PBKDF2-SHA256(PIN, sal da conta, 600 mil), base64url; o banco guarda SHA-256(v) e as tentativas (espera do 5º erro; 24 h por erro
  do 10º em diante; aprovação por outro aparelho próprio, como='aparelho' há < 10 min, troca o PIN sem o atual e desbloqueia). Com o PIN
  certo o banco entrega o segredo do aparelho. A DUK fica fechada duas vezes: `L.pin` (PBKDF2 do PIN da conta, abre sem internet, limite
  local de 10) e `L.srv` (AES(HKDF(segredo, "sol-pin-v1"), AES(chave não extraível 'chaveAp|uid' do IndexedDB, DUK)), abre com internet).
  `L.pinVersao` = a versão do PIN que o L.pin conhece; versão diferente no banco → o aparelho aberto tranca ("trocado em outro aparelho").
  `Pin.abrir`: sem internet/sem SQL → o PIN local; conta sem PIN → este PIN vira o da conta; migração: `pinConta` (o PIN antigo daqui
  abriu, a conta tem outro → digite o da conta) e `pinAntigo` (o da conta está certo, falta o antigo daqui uma vez, ou a digital, ou
  aprovar). Aparelho aprovado/passkey/código antigo: `Pin.pedir` → "Digite o PIN da sua conta" (ou "Escolha o PIN da conta" se a conta
  não tem). "Esqueci o PIN" → aprovação → "Não lembro o PIN da conta: escolher outro" (sol_pin_definir sem o atual); o lugar antigo do
  aparelho na lista sai. Teste: `teste/teste-pin-conta.js` (ponta a ponta) e `teste/sql/teste-sol-pin-conta.sql`; o banco de mentira
  comum dos testes da plataforma fica em `teste/mock-sol.js`.
- 3.61 (`nuvem.js` 1.9.0, seção `Aparelhos`): **sem código de recuperação**. Plataforma: `supabase/2026-11-07-sol-aparelhos.sql`
  (sol_aparelhos, sol_acesso_pedidos, sol_passkeys; só funções, nenhuma regra de acesso direto). Formato v2 (o mesmo no OmniLifeONE):
  B (aparelho novo) cria o pedido com pubB (ECDH P-256 efêmero, não extraível, guardado no IndexedDB para continuar se recarregar)
  e C = SHA-256("sol-ap-v2|c|x.y|nB"); A (aparelho aberto da mesma conta, ou chefe/responsável da família) grava pubA e nA
  (`sol_pedido_desafio`); B revela nB (`sol_pedido_revelar`); A confere C; os dois mostram 6 números = SHA-256("sol-ap-v2|id|pubA|pubB|nA|nB")
  (4 primeiros bytes mod 10⁶). A aprova com o PIN ou a digital (`Cadeado.duk`, sem abrir nada) e grava a resposta: ECDH → HKDF
  (info "sol-ap-v2|id|uid|nA|nB") → AES-GCM (AAD = id): pessoal = {sk: pkcs8 da pessoa}; família = {gid, kv, fk, cf} (só a chave da família).
  B lê uma vez (`sol_pedido_buscar` → "usado", a resposta sai do banco), cria o PIN e `Cadeado.montar`. O aparelho guarda `L.ap`
  (id na lista) e `L.como`. Ao abrir: `sol_aparelho_registrar` (quem já usava, "primeiro"), `sol_aparelho_visto` (false = tirado →
  apaga o cadeado e a cópia) e o aviso "aprovado por X" (aparelho novo da conta aprovado pela família, depois de `L.avisosAte`).
  A cada busca: `sol_pedidos_para_mim` → faixa "🔔 Pedido de acesso". Passkey: rp.id solverone.com.br, PRF → HKDF("sol-passkey-v2")
  fecha o pkcs8 (`sol_passkeys`); a opção só aparece com leitor de digital e passkey na conta. O código antigo: link discreto
  "Tenho o código de recuperação antigo", só se existe a cópia em `omni_chave_privada`. Sem o SQL, tudo isso fica quieto.
  Testes: `teste/teste-aparelhos.js` (ponta a ponta, contextos separados: aprovar, repetir, recusar, vencer, pub trocada, responsável
  aprova, tirar, passkey só interface) e `teste/sql/teste-sol-aparelhos.sql` (Postgres local).
- 3.60 (`compromisso-de` 1.6.0): "Conferir o que foi lido" orientada a decisão. Chips no topo (`.cdl-chip`, um por seção, estado
  recalculado a cada escolha: ✓ já cadastrado / ⚠ escolha a opção / ✓ já paga em dd/mm / + será criado / ↻ vai atualizar). Seção aberta
  só quando pede decisão (opção não marcada e nada cadastrado; boleto sem valor claro); o resto com "ver detalhes" (`aria-expanded`).
  Com cadastro existente e "Manter", a opção não importa (nada é criado): o chip fica ✓. Repetidos numa faixa (`.cdl-faixa`, "Limpar"
  `aria-pressed`, apaga ao Criar, Desfazer devolve). Um cadastro só: "Manter" escolhido e Manter · Atualizar este · Criar novo em
  "mudar". "valor do documento…" vira ⓘ (title) no Valor; "o contrato não diz o dia" vira ⚠ no Vence. Janela até `min(1200px, 94vw)`;
  celular em uma coluna. Teste: `teste/teste-parte14.js` (390, 1366, 1920, com fotos, teclado, inglês).
- 3.59 (`compromisso-de` 1.5.0): boleto lido como o app lê (PdfTexto): a linha com os 3 valores (bruto, descontos, a pagar)
  pode vir SOZINHA logo abaixo de "1ª Parcela da Anuidade" ou do cabeçalho "Valor Bruto Descontos Valor a Pagar"; o rótulo nunca
  pega um percentual ("multa de 2,00%"). "Já existe" (`jaExistem`) compara só o MESMO tipo (`tipoComp`: escolar × escolar,
  ampliado × ampliado; lanche, cantina, uniforme, material, transporte nunca) e `agrupar` junta os existentes iguais entre si
  (`Recorrente.parecemRepetidos`): fica o que não está "a confirmar" (ou o mais antigo) e o outro é "o repetido", que dá para
  apagar (o Desfazer devolve, com os pagamentos dele). Cada existente aparece uma vez só. Tela "Conferir o que foi lido": janela
  `min(960px, 92vw)` (`#genModal:has(.cdl-tela)`), seções em grade `auto-fit minmax(280px,1fr)`, cabeçalho com checkbox e nome
  claro ("Mensalidades 2027 · 12 × R$ … · dia 10", "Período ampliado 2027", "Matrícula 2027 (1ª parcela) · R$ … · 30/10"),
  "já existe" em uma linha por existente com botões segmentados (rádios de verdade: Manter · Atualizar este · Criar novo; "Apagar
  o repetido"). Com uma janela aberta o selo da nuvem sai (como a pílula do Fundo). Teste: `teste/teste-parte14.js`.
- 3.58 (N44, estilo.css): no celular (≤ 760 px), com o menu ☰ aberto (`body:has(.sidenav.open)`), o selo da nuvem (`.nv-selo`, de
  nuvem.js) vai para o lado do menu (`left: 248px + 12px`, quebra em duas linhas se precisar), como o computador faz com a barra lateral;
  em tela com menos de 360 px não cabe ao lado e ele sai enquanto o menu está aberto (o mesmo da pílula do Fundo e do AssistONE).
  Sem z-index. Teste: `teste/teste-desktop.js`, celular 390×800, calendário aberto e recolhido, e de volta ao canto ao fechar o menu.
- 3.57 `modulos/calendario-menu.js` (`CalendarioMenu.recolhido/alternar/aplicar`): o calendário do pé do menu (barra lateral no
  computador, menu ☰ no celular; o mesmo `#navCal`) ganha no cabeçalho um botão discreto (seta, `aria-expanded`, `aria-controls`) que o
  recolhe numa etiqueta "📅 Novembro de 2026 ⌄" (botão de verdade; tocar abre). Padrão aberto; a escolha fica em localStorage
  `moneytrio.calMenu.recolhido` (só preferência de tela, com try/catch). Ligação no index.html: `renderCalendarioMenu` chama
  `CalendarioMenu.aplicar(#navCal)` depois de desenhar; o `ResizeObserver` da barra lateral observa também o `#navCal`. Estilo `.calm-*`
  no fim do estilo.css. Teste: `teste/teste-desktop.js` (aberto, recolhido pelo teclado, lembrado ao recarregar, aberto de novo, nas 4
  larguras e no celular 390×800). O botão ✨ IA não foi mexido (posição a decidir na diretriz da plataforma).
- 3.56 (`nuvem.js` 1.8.1): `Tela.mostrar` põe o cursor no 1º campo 60 ms depois de abrir a tela **só se o cursor ainda não estiver
  dentro dela** (antes roubava o campo de quem já estava digitando ou do preenchimento automático; era a causa do teste-nuvem instável, N43).
  Teste: `teste/teste-nuvem.js`, "cursor não é roubado do campo onde a pessoa já está".
- 3.55 (`compromisso-de` 1.4.1): amostra oficial `teste/amostras/boleto-matricula-layout.txt` no teste; com boleto no lote e "a pagar" não lido,
  usa documento − desconto; sem isso, a parcela do contrato com o aviso "confira o valor" (nunca o bruto calado, nunca zero).
- Boleto REAL (fixture literal em `teste/teste-parte13.js`): a linha da tabela "1ª Parcela da Anuidade … bruto descontos a pagar"
  ganha; sem ela, os rótulos ("Valor do Documento" aparece duas vezes, com o a pagar E com o bruto: não confiar nele sozinho;
  a pagar = "Valor a pagar/cobrado" ou documento − desconto). Vencimento = a data logo abaixo do rótulo "Vencimento" (nunca a
  "Data do Documento"; "após o vencimento" é instrução de multa, não rótulo). "Série / Turma 3º Ano" do boleto também escolhe a etapa.
- Repetido (itens 7 e 8 do dono): `Recorrente.parecemRepetidos(a, b)` = períodos que se cruzam E (nome igual sem acentos,
  maiúsculas e ano OU mesma categoria + mesmo "para quem é" + valor ±10%); números diferentes no nome (1 × 2, "6 cartas")
  nunca são repetidos. O formulário pergunta NA HORA, só ao criar: [Cancelar] [Criar mesmo assim] [Atualizar o existente];
  "Criar mesmo assim" grava `repetidoOk` e o par não ganha o selo "⚠ repetido?" (o selo fica para o que já existia).
  O importar JSON usa a mesma regra; o contrato PDF tem a sua (mais larga: mesmo aluno e uma palavra do nome) porque sempre mostra a escolha.
- Tabelas no computador (item 9): `UX.cabecalhoFixo` mede de novo a cada vez (tira a marca antes), roda no `resize` (150 ms) e um
  `ResizeObserver` em cada tabela marcada tira a marca se ela crescer depois: tabela que não cabe rola para o lado, nunca é cortada.
- Testes: `teste/teste-parte13.js` (36 ok), `teste/teste-desktop.js` (58 ok), `teste/teste-compromisso.js` (64 ok),
  `teste/teste-sem-dados-reais.js`.

### Ligação com o OmniLifeONE (3.50) — especificação
Decidido pelo dono em 06/Nov/2026 (respostas "sim" às perguntas a e b): o OmniLifeONE manda um resumo mínimo da saúde da família e o
MoneyTRIO usa para (a) preencher o plano de saúde (operadora e quem ele cobre) e (b) transformar o médico de referência em profissional conhecido.

**Caminho:** a ponte da plataforma (contrato C5, `sol_ponte`), que já existe na base. Nenhum SQL novo. Um app nunca lê a tabela do outro (C3):
o OmniLifeONE não lê `money_docs`, o MoneyTRIO não lê `omni_docs`.

**O que o OmniLifeONE faz (lado dele; o MoneyTRIO não mexe naquele repositório):**
1. Quem manda: um aparelho de **chefe ou responsável** com o cofre aberto (tem a CF). Quando muda o plano (`health.plan.operator`) ou o
   médico de referência (`health.doctor`) de alguém, e uma vez ao ligar a integração, chama:
   `sol_ponte_enviar(p_de := 'omnilife-one', p_para := 'moneytrio', p_tipo := 'saude-resumo', p_dados := <abaixo>, p_grupo := <id da família>)`.
   Se a pessoa desligou a integração (`sol_ponte_config`), a função devolve NULL e nada é mandado.
2. `p_dados` = `{"v": 1, "cif": "<texto>"}`. O `cif` é o MESMO formato do cofre e do `money_docs`:
   `JSON.stringify({c: 1, kv, fk, iv, ct})`, AES-GCM 256 com a **CF** (a chave que só chefe e responsável recebem embrulhada), iv de 12 bytes
   novo a cada envio, `ct` = texto + tag, tudo em base64. Nada de saúde vai em claro no `dados`.
3. O texto aberto (UTF-8, JSON) é sempre o **resumo inteiro** (não só o que mudou):
   `{"v": 1, "enviado_em": "<ISO>", "pessoas": [{"perfil_id": "<id da pessoa no OmniLife>", "apelido": "<nome curto, o mesmo da família>",
   "operadora": "<health.plan.operator ou vazio>", "validade": "<AAAA-MM-DD ou vazio>", "medico": "<health.doctor, texto livre, ou vazio>"}]}`.
   **Fica de fora, sempre:** número da carteirinha, cartão SUS, tipo sanguíneo, alergias, remédios, condições, telefone de emergência.
4. Quem lê: membros do grupo conseguem ver a linha da ponte (regra da base), mas só quem tem a CF (chefe e responsável) abre o `cif`.

**O que o MoneyTRIO faz (3.50):**
- `nuvem.js` 1.8.0: a cada 3 buscas (≈ 1 min) chama `sol_ponte_minha_caixa('moneytrio', true)`, abre o `cif` com a CF (registro com outro `fk`
  não abre e fica na caixa) e entrega aos módulos pelo evento `ponte.recebida` `[{id, de_app, tipo, criado_em, conteudo|null}]`.
- `modulos/ponte-omnilife.js` (`PonteOmni`): pega só o `saude-resumo` mais novo; mais velho que o último aplicado é só marcado como lido.
  Plano: `Saude.juntarDaPonte` (`saude` 1.1.0) junta pela operadora (nome conhecido: "amil" → "Amil"), cria o plano se não existir
  (PF, sem reembolso, `origem: 'omnilife'`) e acrescenta quem ele cobre; nunca troca reembolso, tabela ou PF/PJ, e plano "cobre todos" continua assim.
  Médico: o nome sai do texto livre até o primeiro "(", "-", "," ou número ("Dra. Ana Lima (pediatra) 11 9…" → "Dra. Ana Lima") e vira profissional
  conhecido (Saúde, categoria de consulta, a pessoa quando é de uma só, IR). Já conhecido: só ganha o apelido. "Não é profissional": fica assim.
  Depois marca cada mensagem como lida (`sol_ponte_marcar_lido`); o que foi aplicado sobe fechado no `money_docs` (`ponte_omnilife` guarda o último).
- Teste: `teste/teste-nuvem.js` (mensagem fechada com a CF; só a mais nova vale; outra chave fica na caixa; nada em claro no banco).

### Profissionais conhecidos (3.43)
- `modulos/profissionais.js` (`Profissionais`, N39): `Store.estado.profissionais` = [{id, nome, apelidos (nomes normalizados), grupo, sub, quem,
  irpf} | {id:'prign', ignorar: true, apelidos}]. Normaliza sem IA (acentos, PIX/TED/PAGAMENTO, DR/DRA, LTDA/ME/S/A, números) e compara
  palavra a palavra (1 letra de diferença vale nas palavras de 5+ letras). Nota ≥ 0,8 = o mesmo (classifica sozinho); 0,5–0,8 = pergunta
  com sugestão; nome novo de saúde/educação = pergunta. Ouve `gasto.novo`; cartão em `custos.revisar`; tela `b-profissionais`.
  Muda o lançamento no próprio objeto (quem chamou `Gasto.add` continua com a referência) e nunca mexe em `editadoPessoa`.
- Teste: `teste/teste-parte7.js`.

### Plano de saúde e reembolso (3.44)
- `modulos/saude.js` (`Saude`, N38): `Store.estado.saude_planos`. Tipo e especialidade do gasto por palavras (sem IA); reembolso estimado =
  menor entre o gasto e a tabela (especialidade ganha do tipo); "fica para o IR" = gasto − reembolso (só gasto com IR). Leitor de apólice
  "por modelo": lista de operadoras, frases de "sem reembolso"/"coparticipação" e linhas "tipo … R$ valor"; a pessoa confere antes de salvar.
  A apólice vai para `ArquivosFamilia` (tipo `apolice`). Pontos: `lancamento.linha`, `tax.deducoes.topo`, `custos.topo`; tela `b-saude`.
- Teste: `teste/teste-parte8.js`.

### Integração com o OmniLifeONE (relatório, 06/Nov/2026; nada foi mexido no OmniLife)
**O que existe**
- Na tela Saúde do OmniLifeONE, por pessoa: operadora do plano, nº da carteirinha, validade, cartão SUS, médico de referência,
  alergias e remédios. Fica **só no aparelho** (`NUVEM_LOCAL = ["health","docs","files"]` no index.html do OmniLife), de propósito,
  por ser dado sensível. Os outros dados vão para `omni_docs`, cifrados com a mesma chave da família que o MoneyTRIO usa.
- O `para-o-chat-do-MoneyTrio-integracao-OmniLifeONE.txt` descreve uma ponte antiga por `localStorage` (`ecossistema.ponte.v1`:
  gastos e preços do OmniLife para o BudgetONE). O MoneyTRIO nunca leu essa ponte; com a nuvem e o domínio próprio de cada app ela não
  funciona mais (cada app tem a sua origem).

**O que proponho** (decisão do dono e do chat do OmniLife)
1. Fonte de cada dado: a **identidade do plano** (operadora, carteirinha, quem é coberto) mora no OmniLife; a **parte financeira**
   (reembolso, coparticipação, tabela, PF/PJ) mora no MoneyTRIO. Nenhum app escreve no outro.
2. Para o MoneyTRIO preencher sozinho "operadora" e "quem é coberto", o OmniLife precisaria subir uma visão mínima da Saúde
   (só operadora e pessoas; sem alergias, remédios ou carteirinha) numa coleção própria do `omni_docs`, por exemplo `health_plan`.
   Leitura só de chefe/responsável, cifrada com a chave da família. Contrato escrito no `PLATAFORMA-DADOS.md`.
3. O "médico de referência" do OmniLife pode virar um profissional conhecido (N39), para o extrato reconhecê-lo desde o primeiro PIX.
4. A ponte por `localStorage` deve ser registrada como obsoleta nos dois repositórios.

### Patrimônio sem liquidez e Importar posições (3.45)
- `modulos/patrimonio-iliquido.js` (`PatrimonioIliquido`): `Store.estado.patrimonio_iliquido` = [{id, nome, tipo (fgts|previdencia|imovel|empresa|outro),
  inst, valor, data, obs}]. Entra no "Patrimônio total" do Painel pelo ponto `patrimonio.extra`, separado do líquido; `totais()` da carteira
  (alocação, rentabilidade, rebalanceamento) não muda.
- `modulos/importar-posicoes.js` (`ImportarPosicoes`): arquivo `{"tipo":"moneytrio-posicoes","versao":1,"itens":[…]}`.
  - Posição líquida: `{ticker, nome?, tipo (chave de TIPOS), inst?, qtd, pm, moeda?, data?, valorAtual? (fundo/previdência/outro), ix?/taxa? (renda fixa), notas?}`;
    em renda fixa, fundo, previdência e outro, `pm` é o valor aplicado (qtd = 1).
  - Sem liquidez: `{semLiquidez: true, nome, tipo, inst?, valor, data?, obs?}`.
  - "Já existe" = mesmo ticker e instituição (líquida) ou mesmo nome e instituição (sem liquidez): vem desmarcado.
- Teste: `teste/teste-parte9.js`.

### Sobras (3.46)
- `modulos/assinaturas.js` (`Assinaturas`, N29 b): `Store.estado.assinaturas` = [{id do compromisso, plano, renova, precoMensal, precoAnual}];
  `proxima()` avança a renovação sozinha; aviso em Custos e na fita (7/30 dias); comparação anual × mensal.
- `modulos/compromisso-de.js` (`CompromissoDe`): "Virar compromisso" (lançamento → semente) e contrato PDF por modelo (escola, aluno,
  ano letivo, anuidade, N parcelas de R$ X, dia de vencimento, matrícula; 11 parcelas = fev–dez). Abre o formulário para conferir;
  o PDF vai para `ArquivosFamilia` (tipo `contrato`). Regras de texto só dentro da linha (`[ \t]`, não `\s`).
- `modulos/previsto.js` (`Previsto`, N28): `previsto_cfg` (época do ano ligada por compromisso) e `boletos`. Pesos por mês = média do mês
  ÷ média geral (12+ meses, até 2 anos). Boleto: texto ("valor do documento", "vencimento", "beneficiário") e linha digitável (valor nos 10
  últimos números; fator de vencimento com a base nova de 22/02/2025). Ajusta o previsto pelo ponto `recorrente.previsto`
  (`Recorrente.ocorrencia` → `previstoFonte` 'sazonal' | 'boleto'); o valor marcado/conciliado ainda ganha.
- Teste: `teste/teste-parte10.js`.

### Contrato da escola pelo modelo e extrato do FGTS (3.47)
- `modulos/compromisso-de.js` 1.1.0: `lerModelo(texto)` reconhece 3 modelos (texto do pdftotext): **contrato escolar** ("educação escolar - AAAA":
  curso/turno marcados com `( X )`, tabela "Curso/Etapa | Anuidade | 1ª Parcela Antecipada | Restante | Nº | Parcela" com o nome da etapa
  quebrado em até 2 linhas acima do valor, "N mensais … de <mês> a <mês> … vencíveis no dia D"); **período ampliado** (tabela "Modalidade |
  Horário | Anuidade | Nº | Parcela", opção com `( X )` ou −1 = perguntar; "vencimento nos meses de fev a jun e de ago a dez" → `fora` [7]);
  **boleto da matrícula** ("1ª Parcela da Anuidade": os 3 últimos valores = bruto, desconto, a pagar; "Vencimento dd/mm/aaaa").
  `planoModelo(docs)` → compromissos `aConfirmar`, `origem: 'contrato'`, IR, Dependentes/escola + 1ª parcela como gasto pontual
  (`jaLancado` = mesmo valor ±15 dias → vem desmarcado). Prévia no `genModal`; leitura no `Fundo`. Texto sem modelo → leitor genérico (1.0.0).
  O aviso "A confirmar" do compromisso diz "Criado a partir do contrato" quando `origem === 'contrato'`.
- `modulos/fgts.js` (`Fgts`): `lerExtrato` (empregador, CNPJ, admissão, afastamento, saldo, data, lançamentos com saque negativo, taxa do último
  CREDITO DE JAM = crédito ÷ saldo antes dele); `estimar(item)` = saldo × (1 + taxa)^n, n = dias 21 desde a data do extrato (sem JAM no extrato:
  3% a.a. sem TR); distribuição de resultado fica "a confirmar" (fora da estimativa). Sem coleção própria: grava em `patrimonio_iliquido`
  (`tipo: 'fgts'`, `fgts: {empregador, admissao, afastamento, taxaJam, lancs (últimos 60)}`); acha a conta pelo 1º nome significativo do empregador.
  Aviso em agosto enquanto houver conta com saldo lida antes de 1º/ago. Extrato vai para `ArquivosFamilia` (tipo `fgts`).
- `modulos/patrimonio-iliquido.js` 1.1.0: `valorHoje(item)` (ponto `iliquido.valor`), `total()` pelo valor de hoje; FGTS pode ter valor 0
  (conta sacada: guardada e escondida, "N contas zeradas guardadas — mostrar").
- Teste: `teste/teste-contrato-fgts.js` (textos sintéticos, sem dado real).
- 3.49 (`compromisso-de` 1.2.0), conferido pela sessão principal contra o texto real (`pdftotext -layout`): o complemento "(1º ao 5º ano)" /
  "(5x na semana)" vem na linha DE BAIXO dos valores e completa a linha de cima; linha de valores sem nome herda a etapa de cima; o
  horário sai do nome (`horario`); aluno = "Nome do Aluno:" ou o 1º "Nome Completo:" depois de "Informações do(a) educando(a)";
  espaços repetidos viram um antes das regras; só as linhas da etapa marcada com X entram na prévia, e a série ("Ano/Série" ou o
  "3º Ano" do contrato do ampliado) pré-seleciona. O teste usa o mesmo layout, com nomes fictícios.
- 3.52 (`compromisso-de` 1.3.0): a tabela é lida em BLOCOS, pelo layout exato que a sessão principal mandou (fixture literal no teste):
  o nome vem nas linhas ACIMA dos valores ("Ens. Fundamental", "Horário Estendido –", horários, "Opcional"), o complemento "(…)" na linha
  de baixo; horários vão para `horario`, "Opcional" e o travessão saem do nome; linha com "R$" sem valores completos (Diária Avulsa) é ignorada.
  3.53 (1.3.1): linha só com palavras de cabeçalho (Valor, da, Anuidade, Nº, de, Parcelas, Parcela, Modalidade, Horário…) não começa bloco.
  Os exemplos das telas (placeholders) usam nomes genéricos; o catálogo de compromissos sugere "Salário" (não mais com um nome de pessoa).
- Nenhum nome real nos testes, nos módulos e na documentação (3.49): crianças, pais, escola, empregadores e saldos foram trocados
  por fictícios. O que já está no histórico do git só sai reescrevendo a main (decisão do dono).

## AssistONE com Hermes — piloto (3.107, 26/Nov/2026)

Primeira IA da **plataforma** no MoneyTRIO (sem chave nenhuma no app). Item "💬 Perguntar ao assistente" no menu do AssistONE,
logo depois de "Ajuda desta tela"; só aparece com a conta SolverONE logada e `assist_config` ligado para `moneytrio`.

- **Caminho:** `modulos/assist-hermes.js` → `MoneyNuvem.assist` (`nuvem.js` 1.15.8) → `assist_perguntar` (fila `assist_perguntas` no
  Supabase da plataforma, 20 perguntas por pessoa por dia) → o leitor na VPS da SolverONE entrega ao Hermes, que responde pelos
  artigos do `ajuda.json` (solverone-dados) e grava a resposta → o app consulta `assist_minha_resposta` a cada 2 s (até 75 s).
- **Vai junto:** a pergunta, o nome da tela e o idioma. O aviso na caixinha pede para não escrever valores, contas, senhas nem dados
  pessoais. Modelos grátis que não treinam com os dados; pergunta e resposta apagadas do banco depois de 30 dias.
- **No index.html:** só a opção `perguntar` em `AssistOne.html()` e o caso dela em `AssistOne.opcao()`. A caixinha abre depois do
  clique (`setTimeout`), porque o AssistONE fecha o balão quando o alvo do clique sai da tela.
- **Desligar sem publicar:** `update assist_config set ligado = false where app = 'moneytrio'` (o item some em até 5 min).
  **Desfazer o código:** reverter o commit da 3.107.
- **Desenho do lado da plataforma:** solverone-app, `ARQUITETURA.md` ("Fila do AssistONE para o Hermes") e `supabase/2026-11-26b*` e `26c*`.
- **Quando o item aparece (1.1.1, 3.113):** `assist_disponivel` é assíncrono. O menu pergunta `AssistHermes.disponivel()` a cada desenho;
  ela confere de novo quando a última conferência ficou velha (5 min com o item liberado, 30 s sem; sem login não chama o banco e confere
  assim que a conta entra) e, se a resposta muda com o menu aberto, o próprio `conferir()` redesenha o menu. (Na 3.109 isso ficava num
  embrulho de `AssistOne.abrir`, que o toque no personagem deixou de usar na 3.110: o item sumia.)
- **Teste:** `node teste/teste-assist-hermes.js` (nuvem simulada).

## AssistONE de visual novo (3.110, 26/Nov/2026)

Desenho aprovado pelo dono no Claude Design (pacote em MarceloNeco/assist-one, `docs/desenho-pacote/`). O personagem e o menu
deixaram de ser do MoneyTRIO: vêm do **master** do AssistONE, `balao/visual/` do repositório privado `assist-one`, copiado
**igual** para a pasta `assistone/` daqui (nunca editar a cópia; `node teste/copias.js` no assist-one confere).

- **Arquivos:** `assistone/assistone-visual.js` (personagem `AssistOneCharacter` + painel `AssistOneVisual`), `assistone/assistone-visual.css`
  (cores Joia/Pérola, personagem, painel), `assistone/img/` (quadros WebP: 8 no celular, 40 só no computador com mouse) e
  `assistone/fontes/` (Manrope e Newsreader, licença OFL, nada do Google Fonts). Sem rede: funciona sem internet.
- **No index.html:** o `#assistOne` ficou vazio (o master monta tudo); o objeto `AssistOne` só diz o que é cada tela (`infoTela`), o
  que cada item faz (`opcao`) e monta a "Ajuda desta tela" dentro do painel (`ajudaTela`). Começar, Tour rápido e Procurar algo abrem o
  que já existia (`Assist.abrir`); "Ajuda e tutorial" do menu da conta abre o mesmo menu e religa o AssistONE desligado pela pessoa.
- **Menu (ordem fixa):** Perguntar ao assistente (selo IA, só com o Hermes liberado) · Começar · Tour rápido · Procurar algo · Ajuda
  desta tela; rodapé discreto: Agora não · Desligar o AssistONE. Celular: folha de baixo sem rolar, com película; computador: painel
  lateral de 420 px. O personagem sai da frente do painel (sobe com a folha ou vai para a esquerda).
- **Tema:** segue o `data-theme` do app (escuro = Joia, claro = Pérola). Para com "reduzir movimento" do aparelho, com o "menos
  movimento" do app (`html.sem-animacao`) e com a aba escondida.
- **Onde mora:** `estilo.css` só posiciona o `#assistOne` (26 px de folga; aberto, z-index acima do selo da nuvem e abaixo do passeio).
- **Perguntar ao assistente (3.111):** `modulos/assist-hermes.js` 1.1.0 abre a conversa do master (`AssistOne.vis.conversa`): manda a
  pergunta e espera a resposta (a cada 2 s, até 30 s desde a 3.156, antes 75 s, mesmo com o painel fechado), mostra as conversas dos últimos 7 dias
  (`MoneyNuvem.assist.conversas` → `assist_minhas_conversas`) e guarda o "Isso responde?" (`MoneyNuvem.assist.avaliar` → `assist_avaliar`).
  `nuvem.js` 1.15.9 também já tem `apagar` e `apagarTudo` para a tela Conversas (próxima fase). SQL: solverone-app `2026-11-26g`.
- **Teste:** `node teste/teste-assistone-visual.js` (encaixe no app, celular e computador); o resto (44 px, Esc, movimento, aba
  escondida, tema e idioma com ele aberto) é testado no master (`node teste/rodar.js` no assist-one).

## Trava de testes (3.151.1, 29/Nov/2026, "pode a trava" do dono)
- **Nenhum merge com a verificação "Testes · resultado" vermelha.**
- `teste/rodar-todos.js` roda todos os `teste/teste-*.js` (as personas inclusive) e o `teste/assistone-indice.js`, um arquivo por processo, com tempo máximo por arquivo (`LIMITE_S`, padrão 600 s); `--parte N/M` divide pelo peso de cada arquivo; `--listar` mostra as partes; no fim, "N arquivos ok, M falharam: …" e código 1 se algum falhar. Fora da suíte padrão: `teste-fumaca-telas.js` (as fotos de todas as telas). Precisam de rede de verdade: nenhum hoje (cotação, PTAX, FIPE e a nuvem usam respostas falsas dentro do teste; a lista `REDE` fica no arquivo e roda à parte com `--rede`, sem bloquear).
- `.github/workflows/testes.yml` ("Testes"): em pull_request e push para `main`; ubuntu-latest, Node 20, `playwright@1.63.0` com o Chromium, `poppler-utils` (pdftotext); 5 partes em paralelo; `permissions: contents: read`, sem segredo e sem `pull_request_target`. O job final **"Testes · resultado"** só passa com as 5 partes verdes: é ele que vira a regra obrigatória do repositório.


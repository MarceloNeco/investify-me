# Anexo 4: como é o design do Sure

09/Dez/2026. As imagens são do próprio repositório do Sure (licença AGPL-3). Os links abaixo levam às originais. Uma
**cópia de segurança fiel** está em [referencias-sure/](referencias-sure/LEIA-ME.md), com a origem e a licença (pedido do
dono, 09/Dez/2026). Servem só de referência para o desenho do MoneyTRIO; nada vai para o app.

## Imagens oficiais

| Tela | Link |
|---|---|
| Painel, tema claro | https://raw.githubusercontent.com/we-promise/sure/main/docs/screenshots/dashboard-light.webp |
| Painel, tema escuro | https://raw.githubusercontent.com/we-promise/sure/main/docs/screenshots/dashboard-dark.webp |
| Primeiro uso (uma conta, painel vazio, assistente) | https://raw.githubusercontent.com/we-promise/sure/main/docs/onboarding/assets/guide-dashboard-one-account.png |
| Painel vazio | https://raw.githubusercontent.com/we-promise/sure/main/docs/onboarding/assets/guide-empty-dashboard.png |
| Nova conta | https://raw.githubusercontent.com/we-promise/sure/main/docs/onboarding/assets/guide-create-account.png |
| Novo lançamento | https://raw.githubusercontent.com/we-promise/sure/main/docs/onboarding/assets/guide-expense-form.png |

## O que se vê

**Estrutura da tela (computador):**

- **Barra estreita à esquerda**, só ícone com nome embaixo: Início, Transações, Relatórios, Orçamentos. Embaixo, ajuda
  e as iniciais da pessoa.
- **Painel das contas** que abre e fecha ao lado, com abas "Todas · Ativos · Dívidas", contas agrupadas por tipo, saldo
  e variação de cada uma.
- **Centro:** saudação ("Bem-vindo de volta, Fulano"), um botão escuro **"+ Novo"**, seletor de período ("90D") e os
  blocos do painel em duas colunas.
- **Assistente fixo à direita**: conversa com perguntas prontas ("Avaliar a carteira", "Mostrar gastos", "Achar
  padrões fora do comum") e o aviso "não é conselho financeiro".
- No topo: o caminho (Início › Painel), o **olho do modo privacidade** e o botão de abrir ou fechar o assistente.

**Blocos do painel:** cada um é um cartão que se recolhe pela setinha.

- **Fluxo de caixa** em diagrama de Sankey: de onde veio o dinheiro (salário, freelance, rendimento), para onde foi
  (moradia, mercado, saúde, viagem) e a sobra.
- **Patrimônio**: número grande, variação em verde e uma linha só.
- **Gastos do mês**: linha acumulada do mês comparada com a do mês anterior.
- **Saídas**: rosca com o total no meio e, embaixo, tabela "categoria · valor · peso".

**Formulário de lançamento:** janela pequena com três abas no topo (Despesa · Receita · Transferência), campos empilhados
com o nome em cima (descrição, conta, valor com a moeda, categoria, data), "Detalhes" recolhido e um botão escuro
inteiro embaixo.

**Estilo:**

| Item | Como é |
|---|---|
| Visual geral | Minimalista e "calmo": fundo quase branco (ou quase preto), cartões brancos com sombra bem leve e borda fina, muito espaço vazio |
| Cor | Quase tudo em cinza. A cor aparece **só no dado**: verde para entrada e alta, vermelho para saída e queda, cores por categoria nos gráficos. Botão principal preto (branco no tema escuro), não colorido |
| Fonte | Geist (texto) e Geist Mono (números alinhados nos gráficos) |
| Cantos | Arredondados médios (8 a 10 px) |
| Ícones | Lucide, de traço fino |
| Temas | Claro, escuro e "como o sistema", com prévia na hora de escolher |
| Números | Grandes e escuros; a variação vem pequena, ao lado, colorida |
| Tokens | Cores e tamanhos com nome ("texto principal", "fundo do cartão", "sucesso", "perigo"), num arquivo só, com a versão escura de cada um |

## O que serve para o MoneyTRIO (como ideia)

1. **Cor só no dado.** A interface fica neutra e o dinheiro chama a atenção. Ajuda a "menos coisa na tela" (12 % das
   reclamações do mercado são tela carregada).
2. **Um botão "+ Novo" só**, sempre no mesmo lugar, que abre despesa, receita ou transferência.
3. **Cartões que se recolhem** e um seletor de período único para a tela toda.
4. **Sankey "de onde vem, para onde vai"**: responde direto à pergunta do dono sobre a destinação do dinheiro.
5. **Mês atual × mês anterior na mesma linha**: mostra se o mês está gastando mais ou menos que o anterior.
6. **Tabela "categoria · valor · peso"** embaixo da rosca: o número exato, não só a fatia.
7. **Assistente no canto, com perguntas prontas**, para quem não sabe o que perguntar. No MoneyTRIO isso conversa com o
   AssistONE, que é da conversa ASSISTONE (pedir pela Ponte).
8. **Olho do modo privacidade** no topo.

## O que não serve ou exige cuidado

- **Celular é secundário** no Sure: as imagens são de computador. O MoneyTRIO é usado muito pelo celular (P-8).
- **Três painéis lado a lado** (contas, centro, assistente) não cabem no celular. Precisa de um desenho próprio.
- **Inglês e dólar** nas imagens. O nosso nasce em PT/EN/ES e em R$.
- O visual é bonito, mas genérico. O MoneyTRIO já tem identidade própria (tema escuro com verde). O caminho é usar as
  ideias de organização, não a cara.

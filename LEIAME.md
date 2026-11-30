# Fotos ANTES — Custos (versão 3.153, main de 30/Nov/2026)

Base para comparar com a 3.155 (Custos novo). Dados fictícios (persona exemplo).

Telas (cada uma em 3 temas — escuro, pérola, claro — e 2 larguras — 1366 e 390, página inteira):

1. `01-custos-contas-fixas` — Contas fixas
2. `02-planejados-carro` — Gastos planejados → Carro
3. `03-planejados-viagens` — Gastos planejados → Viagens
4. `04-planejados-parcelados` — Gastos planejados → Parcelados
5. `05-viagens` — menu Viagens
6. `06-carro` — menu Carro
7. `07-material-escolar` — menu Material escolar

Nome: `<tela>-<tema>-<largura>.png` (dark = escuro, perola = pérola, light = claro). 42 fotos.

# Fotos DEPOIS — Custos (versão 3.155, ramo moneytrio-custos)

Persona: Família Exemplo + o de Custos (teste/personas/familias.js → comCustos; tudo inventado). Pasta `fotos-depois/`, 42 fotos
(7 telas × escuro/pérola/claro × 1366/390, página inteira; a Nova viagem é a janela, sem rolar):

1. `01-gestao-de-gastos` — os 2 cartões do topo, Por categoria, Vencimentos por semana, saldo uma linha por conta e a lista de compromissos
2. `02-gastos-planejados` — Impostos do ano, Viagens e eventos, Parcelados, Material escolar
3. `03-detalhamento` — Veículo, Habitação, Dependentes
4. `04-acompanhamento-veiculo` — barras por mês, a nota do mês acima da média, as configurações, os lançamentos e "Quanto o carro custa"
5. `05-acompanhamento-viagem` — barras por dia, total × orçamento, os gastos do período e as dicas de fora
6. `06-material-escolar` — por filha e a tela de antes
7. `07-nova-viagem` — nome, sai em e volta em (dia e hora), orçamento

O botão "Sincronizar com o banco agora" só aparece com a nuvem (quem vê tudo): sem foto aqui; o teste `teste/teste-sincronizar.js` confere.

## Revisão do PR #113 (`fotos-revisao/`, 30/Nov/2026)
Uma foto por defeito, nos temas escuro (`dark`) e claro (`light`), em 1366 e 390. Família Exemplo, dados inventados.
1. `01-sinal-antes-do-RS` — negativo como "−R$", categoria negativa "+R$" em verde
2. `02-filtros-vencimentos` — Categoria em árvore e Conta no menu de Lançamentos (Marcar todos · Limpar), sem `<select>`
3. `03-semana-com-pendente-aberta` — abre a primeira semana com pendente ou atrasada
4. `04-renda-na-persona` — salário e pró-labore no topo ("Sobrou" não negativo)
5. `05-ipva-uma-linha` — "IPVA · Carro Fictício · cota única R$ 900,00 ou 3× R$ 300,00"; cada imposto uma vez no total do ano
6. `06-material-previsto` — "previsto Jan/<ano>" pelo começo do ano anterior
7. `07a-veiculo-detalhamento` e `07b-veiculo-acompanhamento` — uma conta só (12 meses e média iguais); só "Meus veículos"
8. `08-mes-3-letras` — nenhum mês por extenso
9. `09-configuracoes-tabela` — Categoria · Todo mês · Varia um pouco · Avisar acima de; a explicação uma vez; caixas de 20 px no tema (nos 3 temas: dark, perola, light)
10–11. `10-11-nova-viagem-data-hora` — a data inteira, começando hoje; hora em 24 h (08:00 e 20:00)

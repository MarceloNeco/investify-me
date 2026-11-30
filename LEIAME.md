# Fotos do salário: a tela Renda ANTES (3.152.1) e DEPOIS (3.153)

Ramo só de imagens: o app não muda. Dados INVENTADOS: Família Exemplo (Carlos CLT na Empresa Exemplo, Ana com pró-labore) e
Família Smith (John é PJ: a Smith Consulting Fictícia fatura, paga pró-labore fixo e lucros; Mary é CLT), de `teste/personas/familias.js`.
Três temas (dark = Escuro, perola = Pérola, light = Claro); computador (1366) e celular (390). Nome: `<foto>-<família>-<tema>-<largura>.png`.

## antes/ (o que está no ar hoje)
| Foto | O que mostra |
|---|---|
| `01-renda-pagina-inteira` | a Renda inteira: "+ Salário" ao lado de "+ Nova renda", Salários primeiro; na Smith, o faturamento da PJ aparece como renda da pessoa |
| `02-nova-renda` | "Nova renda" com a lista "Que renda é" aberta (pró-labore e freelance repetidos) |
| `03-cadastrar-salario` | o cadastro do salário de hoje |

## depois/ (a 3.153)
| Foto | O que mostra |
|---|---|
| `01-renda-pagina-inteira` | Visão geral primeiro, o índice no topo (sem abas), Trabalho, Faturamento Empresas (Smith), Benefícios, Outras rendas |
| `02-nova-renda` | um botão só: "Que renda é" em grupos (Trabalho · Empresa sua · Patrimônio, Governo e Pontuais) |
| `03-nova-renda-salario` | o tipo Salário escolhido: os campos de hoje e o atalho "Importar e preencher pelo PDF da Carteira" |
| `04-trabalho-aberto` | um vínculo aberto: a linha do tempo, "Novo valor a partir de…", Editar, Encerrar vínculo |
| `05-faturamento-empresas` | só a Família Smith (a Exemplo não tem empresa): lucros que chegaram, faturamento da empresa, o que ficou em dólar |
| `06-novo-valor` | a janela "Novo valor a partir de…" |
| `07-importar-historico` | a prévia editável (Carteira de Trabalho + holerite fictícios): a linha do mesmo mês desmarcada, o retroativo, os benefícios para confirmar |
| `07b-importar-historico-tabela` | a tabela da prévia de perto: valor em R$, nome inteiro, caixa de 20 px com área de toque de 44 px; no celular (390) cada linha vira um cartão |
| `08-inbox-trabalho` | o 📥 "Trabalho e renda" (Exemplo: o salário mudou, a entrada fora do normal; Smith: pró-labore ou lucros) |

## Revisão do PR #111 (30/Nov/2026)
As fotos de `depois/` foram refeitas depois das correções da revisão: o topo conta pró-labore e lucros; o John mostra a data; os
cartões do Trabalho mostram "2 em vigor · R$ 8.088,39"; o índice só tem número onde bate com o bloco; a Mary recebe salário todo mês;
a prévia em R$, sem corte, em cartões no celular e, no computador (1366), cabendo na janela com o bruto inteiro e a coluna "Entra?" visível; o botão do 📥 com o texto inteiro. O eixo do gráfico (centavos) já era assim na 3.152.1: pendência.

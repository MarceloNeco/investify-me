# Anamnese da navegação do MoneyTRIO 3.155 (o que está ruim hoje)

09 e 10/Dez/2026. Feita por um agente no Chrome, só olhando, com o login do chefe da família, seguindo o roteiro em
`prompt-mapeamento-chrome.md`. **Objetivo: achar erros, telas confusas e layout ruim para desenhar o app novo. Nada aqui
vai ser corrigido no app atual** (decisão do dono, 10/Dez/2026).

Os prints e o mapa completo ficam só no Drive do dono (têm dados reais). Aqui tudo está mascarado: valores como
"R$ ●●●", pessoas como "Pessoa A", sem nomes de lojas, finais de conta ou e-mails.

## Situação das rodadas

| Rodada | Escopo | Situação |
|---|---|---|
| 1 | Hub, topo, ☁, AssistONE, busca, 📥, avatar, varredura rápida | feita com o roteiro v1 (mais frouxo); o topo precisa ser refeito no formato estrito |
| 2 | BudgetONE: Painel e Lançamentos | feita |
| 3 | BudgetONE: Custos e Renda | feita |
| 4 | BudgetONE: Fluxo, Projeção, Preços, RachAI | feita |
| 5 | Configurações | roteiro entregue |
| 6 | Segurança e aparelhos, e o 📥 | roteiro entregue |
| 7 e 8 | InvestifyONE (9 telas) e FiscalONE | sem roteiro ainda |

## 1. Erro de número que estraga o Painel

- Em "Mês atual", "Saiu por mês" aparece **negativo**, "Sobrou" fica maior que "Entrou" ("6.799% do que entrou"),
  "Taxa de poupança" ≈ 18.679% e "Peso na renda" passa de 1.000% (Saúde 1644%, Pessoal 1601%). O centro da rosca mostra
  um total negativo.
- **Causa vista no print da rosca:** o grupo **"Sem grupo" tem um valor negativo de R$ ●●● (−71,6% do total)**. No
  código, "Sem grupo" conta como saída (`GRUPOS.OUTROS`, `fluxo:'saida'`); um valor negativo ali abate todos os gastos.
  Provável origem: uma entrada grande (resgate, transferência ou estorno) que chegou sem grupo.
- Em "Mês passado" os números são coerentes.
- **Lição para o app novo:** um único lançamento sem classificação não pode distorcer o Painel. Entrada sem grupo
  precisa ficar fora de "gastos" até ser classificada (o Sure resolve com o "tipo" da transação: transferência,
  pagamento de cartão, aporte e pontual não contam no orçamento).

## 2. Achados por tela

### Painel
- Cerca de 18.300 px de altura (21,6 telas de rolagem).
- "Precisa da sua atenção" aparece 2 vezes.
- "Mês a mês" não existe.
- Nenhum número responde "quanto ainda dá para gastar". O mais próximo ("Falta prevista") está a ~7.000 px de rolagem.
- "mais filtros" não tem lista "Ano…" nem filtro de Categoria.
- Tocar numa categoria de "Para onde foi" abre Lançamentos filtrado, sem caminho de volta.
- As barras de "Os meses caros do seu ano" não respondem ao toque.
- Só os itens de "atenção" dizem quando os dados foram atualizados ("dados de DD/Mmm HH:MM · pode estar desatualizado").

### Lançamentos
- O "?" só expande um texto e empurra o botão "+ Novo".
- "Categoria" é texto livre: criar categoria é digitar uma nova.
- Avisos acumulados: dezenas de notas fiscais faltando; centenas "a confirmar"; dezenas "a identificar"; "Possíveis
  repetidos" na casa das centenas, com falsos positivos.
- "limpar tudo" também troca o período (vai para 12 meses).
- Sem seleção em lote.
- Lançamento confirmado não mostra a origem (robô, arquivo, à mão).
- O valor aparece cru no formulário ("279").

### Custos
- Abre na última aba usada.
- Os ícones da tabela de compromissos (☆ ↗ ⧉ ⏭ 📋) só dizem o que são ao passar o mouse.
- **"editar" e "desligar" ficam fora da tela**, atrás de uma rolagem horizontal.
- "Saldo previsto das contas" repete uma conta na lista.
- "37 vencimentos passaram sem você marcar nada" enquanto Vencimentos diz 45 atrasadas.
- O acompanhamento é o mesmo na aba Gestão e na aba Detalhamento.
- O topo de Gestão pede "Cadastrar renda" mesmo com renda chegando pelo robô.

### Renda
- Os chips (Visão geral, Trabalho, Benefícios, Outras rendas) são só âncoras de rolagem.
- Título "1 lançamentos" (erro de plural).
- Visão geral mostra a média de 12 meses mesmo com "Mês atual".
- "De onde vem: Entrada a identificar 100%".
- Holerite, Carteira de Trabalho e FGTS só entram por "Importar histórico".

### Fluxo
- Em "Mês atual" só diz "Poucos meses no recorte".
- Não tem "Entrou/Gastou no período".
- Não existe visão "de onde vem, para onde vai".
- Verde quer dizer "dentro do previsto" aqui e "entrada" no resto do app.
- O gráfico tem dois azuis.

### Projeção
- O cabeçalho da tabela sobrepõe a linha de dívidas.
- "mais colunas" e "todos os anos" não foram achados.
- O "i" das dívidas leva para outro app (InvestifyONE → Carteira → Dívidas).

### Preços
- "Alerta de salto de preço" (em Configurações) é outro assunto com o mesmo nome.

### RachAI
- "Viagens" do RachAI não é a mesma coisa que "Viagens e eventos" de Custos.
- O rodapé apareceu acima do título uma vez.

## 3. Conceitos repetidos ou incoerentes

- **Custo mensal em 5 números diferentes:**
  - "Sai todo mês" (Custos);
  - "Custo de viver" (Painel);
  - "Custa hoje" (Projeção);
  - "padrão de vida atual" (Projeção, igual à média de "Saiu por mês" em 12 meses);
  - "Só com o essencial" (Projeção, igual ao "Custo de viver").
- **8 "previstos" diferentes:**
  - Painel: Orçamento do mês, Projeção do mês, Saldo previsto da conta;
  - Custos: Saldo previsto das contas, Vencimentos, "Sai todo mês";
  - Fluxo: Por categoria;
  - Projeção: "Custa hoje".
- **Dois "Patrimônio de hoje" com valores diferentes** (Fluxo × Projeção).
- **"Como pagou" não é a mesma lista:** 12 opções no formulário, 9 no filtro do Painel e abreviações nos atalhos
  ("debaut", "transf").
- **Grupos aparecem em 4 lugares.** Renomear só em Configurações. Apagar categoria não existe.
- **Salário em 3 lugares:** Renda, Configurações "Salário" e Configurações "Salários" (vazio).
- **Limite de categoria só existe em Custos** → grupo → "⚙ Configurações deste custo". A aba "BudgetONE · Avisos e
  orçamento" não tem orçamento.
- **Comparação com o mês anterior em 4 lugares:** Indicadores do Painel, Custos, fita do topo e Fluxo.
- **Cores:** verde muda de sentido; barras laranjas sem legenda em Custos.
- **Mesmos chips de período em 5 telas**, cada uma guardando o seu.

## 4. Do código (inventário de 09/Dez), a conferir nas rodadas 5 e 6

- **Duplicados em Configurações:**
  - Instalar o app (2 cartões + item do ☰);
  - Google Drive (3 lugares);
  - digital e biometria (3);
  - PIN e bloquear (3);
  - Sair (3);
  - backup e "onde ficam os dados";
  - Tema;
  - Nível das explicações;
  - AssistONE;
  - Família (3);
  - Avisos (4);
  - Planilha espelho.
- **Textos que contradizem a nuvem:**
  - "Nada é enviado a servidor desta ferramenta" (rodapé e "Uso, sigilo e responsabilidade");
  - "Onde seus dados ficam salvos" sem a nuvem SolverONE;
  - "Conta" sem servidor;
  - "Valem nos dois apps" (são três);
  - passo a passo do Google Drive com o endereço antigo.
- **A janela ✨ IA fala direto com o provedor**, contra a regra do porteiro `solverone-ia`.
- **Não existe tela de "conectar ao banco de dados"**: o endereço fica fixo no código.
- O 📥 tem 15 grupos possíveis e chegou a cerca de 510 itens (contador "99+").

## 5. O que levar para o desenho novo (primeira leitura)

1. Uma pergunta por tela e um número no topo que a responde (o Painel responde "quanto ainda dá para gastar").
2. Um só "custo do mês" e um só "previsto", com a mesma definição em todo lugar.
3. Tipo da transação decide o que conta como gasto; o que está sem grupo não distorce nada.
4. Ajustes da função dentro da função (limite na categoria, não em Configurações).
5. Uma lista única de categorias e de meios de pagamento, editável num lugar só.
6. Ações visíveis sem rolagem lateral e com nome escrito, não só ícone.
7. Configurações em poucos grupos, sem o legado de antes da nuvem.
8. 📥 em no máximo 5 grupos, com o que é urgente separado do que é só aviso.
9. Origem e data de atualização visíveis em todo número.
10. Cor só no dado, com um sentido só (verde entra, vermelho sai).

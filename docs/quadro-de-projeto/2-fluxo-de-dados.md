<!-- Fonte do quadro de projeto do MoneyTRIO. Página do quadro: 2 · Fluxo de dados (depois do esquema) -->

# MoneyTRIO: o caminho de um dado (fluxo de dados)

- Cartão de outro artefato: <https://claude.ai/artifact/MzXXdtbESeGq5wVZsBTRyB>

**Passo 2 da ordem do trabalho.** Esta página é o retrato de como o dado caminha no app de hoje (versão 3.155) e fica guardada até o esquema de dados (passo 1) estar decidido; aí o fluxo do app novo é desenhado em cima das tabelas aprovadas.

Um dado entra por quatro portas (à mão, foto ou arquivo, banco conectado e e-mail), mais as cotações. O que é lido de um arquivo sempre passa pela conferência da pessoa; o que vem do banco só para na conferência quando a categoria é um palpite; o que vem do e-mail nunca vira lançamento sozinho. As correções da pessoa voltam para o robô, que aprende com elas. Retângulo cinza: quem está de fora. Cilindro: onde o dado fica guardado. Losango: decisão.

**Legenda das cores:** laranja = Entrada · roxo = Leitura e comparação · azul = O app decide, guarda e mostra · verde = Fora do app: robô e Intake da plataforma · cinza = Ainda não existe

Antes desta página: [1 · Esquema de dados](1-esquema-de-dados.md). Como o app é hoje: [Q · o que o app guarda](1Q-consulta-o-que-o-app-guarda-hoje.md) e [R · tipos e duplicidades](1R-consulta-tipos-e-duplicidades-de-hoje.md).

### O que o app guarda

- D2 · Lançamentos
- D3 · Compromissos e orçamento
- D4 · Renda e trabalho
- D5 · Contas, bens e dívidas
- D6 · Carteira de investimentos
- D7 · Imposto, empresa e arquivos
- D8 · Cadastros: pessoas e categorias

### 11. O app calcula e mostra

- **BudgetONE**: Painel · Lançamentos · Custos · Renda · Patrimônio *(azul)*
- **InvestifyONE**: Carteira · Mercado · Prognóstico *(azul)*
- **FiscalONE**: Imposto do ano · Documentos e deduções · Minha empresa · Simulações *(azul)*
- **Pendências e avisos**: O que precisa de você hoje *(azul)*
- **Para fora do app**: Backup · Pasta do IR · Pacote do contador *(azul)*
- Pessoa
- 1. Registrar à mão (botão “+”) *(laranja)*
- D1 · A conferir (hoje são várias filas)
- 2. Mandar foto, print ou arquivo *(laranja)*
- 5. Dizer o que é (“O que é isto?”) e ler os dados *(roxo)*
- 6. Comparar com o que já existe: é repetido? *(roxo)*
- 9. Guardar no lugar certo *(azul)*
- 8. Precisa da pessoa? *(azul)*
- D0 · Caixa de entrada na nuvem
- Banco (Open Finance, pelo Pluggy)
- 3. Robô busca no banco todo dia e já classifica *(verde)*
- 7. O app abre a caixa e separa por tipo *(azul)*
- E-mail da casa
- 4. Intake da plataforma lê o e-mail *(verde)*

### Ainda não existe (falta fazer)

- Conectar o banco por dentro do app (hoje é feito fora, no Pluggy)
- Aviso de banco parado ou de conexão vencida
- Uma fila só de conferência (hoje são várias marcas e telas)
- D9 · Cotações do dia (só no aparelho)
- Mercado: bolsa, câmbio e inflação
- 10. Buscar cotações, câmbio e inflação *(laranja)*

## O que cada tela busca (proposta inicial; fecha depois do esquema)

**Hoje (fato):** toda tela filtra na cópia que fica no aparelho; o app baixa da nuvem as linhas da família e, depois, só o que mudou. **Proposta:** cada tela pede só o pedaço de que precisa. Nenhuma tela busca a tabela inteira: lista comprida vem aos poucos, e total vem já somado. Isso vale para a cópia do aparelho e, se a resposta à pergunta dos dados fechados deixar ([página O](1O-tamanho-e-acesso.md)), também para a nuvem.

| Tela | O que busca | Com qual filtro | Máximo de cada vez |
| --- | --- | --- | --- |
| **BudgetONE · Painel** | Os totais do mês, já somados (entradas, saídas, aplicações, por categoria), e os próximos vencimentos | O mês escolhido e o que a pessoa pode ver | 12 categorias e 10 vencimentos; nunca a lista de lançamentos |
| **BudgetONE · Lançamentos** | Lançamentos | O mês ou o período; conta, cartão, pessoa, categoria ou texto | 100 por vez; rolar a tela traz mais |
| **BudgetONE · Custos** | Compromissos ativos, vencimentos do mês e orçamento | O mês escolhido | 100 linhas |
| **BudgetONE · Renda** | Vínculos de trabalho, salários, benefícios e as entradas do mês | O ano e o mês | 50 linhas |
| **BudgetONE · Patrimônio** | Contas, bens, dívidas e investimentos, com os totais; a foto do patrimônio por mês | Os últimos 12 meses | 12 fotos e 50 itens |
| **BudgetONE · RachAÍ** | Mesas e viagens | As abertas; as antigas, por ano | 20 por vez |
| **InvestifyONE · Carteira** | Ativos com a posição de hoje; movimentações do ativo aberto | A carteira; o ativo aberto | 100 ativos; 50 movimentações por vez |
| **InvestifyONE · Mercado** | Cotações dos ativos acompanhados | O período do gráfico | 260 pontos por ativo (período longo vem resumido) |
| **InvestifyONE · Prognóstico** | Totais por mês, não as linhas | O horizonte escolhido | 120 meses |
| **FiscalONE · Imposto do ano** | A declaração do ano, com as deduções | O ano | 200 linhas |
| **FiscalONE · Documentos e deduções** | Documentos do IR | O ano e o tipo | 50 por vez |
| **FiscalONE · Minha empresa** | Contas da empresa; pessoal × empresa | O ano e o mês | 100 linhas |
| **FiscalONE · Simulações** | Nada novo: usa a declaração do ano já aberta | O ano | — |
| **Pendências** | O que está para conferir | Só o que está aberto, por grupo | 10 por grupo, com “ver mais” |
| **Registrar (+)** | Nada ao abrir; ao digitar, sugestões de loja e de categoria | O texto digitado | 10 sugestões |
| **Configurações** | Os cadastros: pessoas, contas, cartões, categorias | — | Listas pequenas (menos de 150 linhas) |

## Ligações (as setas do desenho)

- Pessoa → 1. Registrar à mão (botão “+”)
- Pessoa → 2. Mandar foto, print ou arquivo
- 1. Registrar à mão (botão “+”) → 9. Guardar no lugar certo
- 2. Mandar foto, print ou arquivo → 5. Dizer o que é (“O que é isto?”) e ler os dados
- 5. Dizer o que é (“O que é isto?”) e ler os dados → 6. Comparar com o que já existe: é repetido?
- 6. Comparar com o que já existe: é repetido? → D1 · A conferir (hoje são várias filas)
- D1 · A conferir (hoje são várias filas) → 9. Guardar no lugar certo
- Banco (Open Finance, pelo Pluggy) → 3. Robô busca no banco todo dia e já classifica
- 3. Robô busca no banco todo dia e já classifica → D0 · Caixa de entrada na nuvem
- D0 · Caixa de entrada na nuvem → 7. O app abre a caixa e separa por tipo
- 7. O app abre a caixa e separa por tipo → 8. Precisa da pessoa?
- 8. Precisa da pessoa? → D1 · A conferir (hoje são várias filas)
- 8. Precisa da pessoa? → 9. Guardar no lugar certo
- E-mail da casa → 4. Intake da plataforma lê o e-mail
- 4. Intake da plataforma lê o e-mail → D0 · Caixa de entrada na nuvem
- Mercado: bolsa, câmbio e inflação → 10. Buscar cotações, câmbio e inflação
- 10. Buscar cotações, câmbio e inflação → D9 · Cotações do dia (só no aparelho)
- 9. Guardar no lugar certo → O que o app guarda
- O que o app guarda → 11. O app calcula e mostra

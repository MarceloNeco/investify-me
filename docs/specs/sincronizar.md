# Ficha: Sincronizar com o banco agora (pedir uma rodada do robô da família)

App: MoneyTRIO · Unidade: `sincronizar` · Versão: 3.155 · Estado: **feita (3.155)**; aprovada pelo dono (30/Nov/2026); SQL aplicado pelo chat principal com o "pode aplicar" do dono (30/Nov/2026 11:58 UTC)
Nome: "Sincronizar com o banco agora" (EN "Sync with the bank now"; ES "Sincronizar con el banco ahora", rascunho, revisar). Nunca a palavra "puxar".
Arquivos: `modulos/sincronizar.js` 1.0.0 (botão, textos, mensagens), `nuvem.js` 1.21.0 (`MoneyNuvem.sincronizar()`, `podeSincronizar()`), `modulos/limpar-recarregar.js` 1.0.1 (o botão na tela final), `supabase/2026-11-30-moneytrio-sincronizar.sql` (aplicado; desfazer em `supabase/undo/`)
Origem: pedido do dono pelo chat principal (30/Nov/2026), para entrar no PR de Custos (3.155). Substitui o "puxar agora não entra" da ficha limpar-e-recarregar RN-11 (era ligação nova; o dono deu o "pode").
Testes: `teste/teste-sincronizar.js` (nuvem de mentira com Ana, que vê tudo, e Beta, que vê só a casa; dados fictícios)

## 0. O que já existe hoje
- **Despertador da plataforma** (`sol_processadores`, solverone-app 2026-11-28): a cada 2 min dá a partida no robô de quem tem `dados_pendentes`, com intervalo mínimo de 20 min.
- **RPC** `money_sincronizar_agora(p_grupo)` (aplicada): só quem vê tudo (`money_vejo_tudo`), senão erro **42501**; sem robô autorizado → `{ok:false, motivo:'sem-robo'}`; menos de 20 min do último pedido → `{ok:false, motivo:'cedo', proxima}`; 10 no dia (dia de Brasília) → `{ok:false, motivo:'limite-dia'}`; senão marca `dados_pendentes` e devolve `{ok:true, hoje:N}`. Nenhum dado financeiro passa por ela.
- **Última entrega**: `MoneyNuvem.caixaUltima()` (3.154) guarda, na sessão, a hora e quantos itens novos vieram do robô.
- **Quem vê tudo**: `Cadeado.vejoTudo()` (nuvem.js); `Escopo.soCasa()` (visao-casa.js).

## 1. Para que serve
A pessoa pede ao robô da família que busque o que há de novo no banco agora, sem esperar a próxima rodada.

## 2. Regras
| # | Regra | Confiança | Onde |
|---|---|---|---|
| RN-1 | **Onde**: na tela final do "Limpar e recarregar" (com nuvem) e em Configurações → BudgetONE (cartão próprio). | 🟢 (dono) | `sincronizar.js`, `limpar-recarregar.js` |
| RN-2 | **Quem**: só quem vê tudo, com a nuvem ligada; quem vê só a casa não vê o botão (e a função recusa com 42501). Interruptor do RootifyONE `sincronizar-banco` (`data-recurso`; `recursos-do-app.json`). | 🟢 (dono) | `sincronizar.js`, `nuvem.js` |
| RN-3 | **Sem internet**: o botão aparece desligado, com o motivo "Sem internet: ligue a internet para sincronizar". | 🟢 (dono) | `sincronizar.js` |
| RN-4 | **Respostas** (PT; EN e ES no código): ok → "Pedido enviado. Os dados do banco chegam em alguns minutos"; cedo → "Já sincronizando. Tente de novo às HH:MM" (hora de `proxima`, no fuso do aparelho); limite-dia → "Limite de 10 por dia atingido. Amanhã libera"; sem-robo → "Esta família ainda não tem o robô do banco ligado"; 42501 → "Só quem vê tudo da família pode sincronizar"; outro erro → "Não deu para pedir agora: …". | 🟢 (dono) | `sincronizar.js` |
| RN-5 | **Última entrega**: quando conhecida nesta sessão, "Última entrega do banco: dd/Mmm hh:mm" (mês em 3 letras). | 🟢 (dono) | `sincronizar.js` |
| RN-6 | Enquanto o pedido vai, o botão fica desligado (um clique só). | 🟡 (proposta da sessão de apoio, comportamento comum do app) | `sincronizar.js` |

## 3. Critérios de aceite (fictícios)
- **CA-1** (RN-4): com a RPC de mentira devolvendo ok, cedo, limite-dia e sem-robo, a mensagem é a da regra (cedo com a hora certa).
- **CA-2** (RN-4, RN-2): a RPC dando 42501 → "Só quem vê tudo da família pode sincronizar".
- **CA-3** (RN-2): Beta (vê só a casa) não vê o botão nem em Configurações nem na tela final; sem nuvem, ninguém vê.
- **CA-4** (RN-3): sem internet, o botão está desligado e o motivo aparece.
- **CA-5** (RN-1): Ana vê o botão em Configurações → BudgetONE e na tela final do "Limpar e recarregar".
- **CA-6** (RN-5): com uma entrega conhecida, aparece "Última entrega do banco: dd/Mmm hh:mm".
- **CA-7** (RN-2): o interruptor `sincronizar-banco` está no `recursos-do-app.json` e no `data-recurso` do cartão.

## 4. Perguntas
Nenhuma aberta.

## 5. Fora do escopo
- Mostrar quantas vezes já pediu hoje (a RPC devolve `hoje`; a tela não mostra, para não confundir com o limite).
- Qualquer mudança no robô ou no despertador.

## 6. Histórico
| Data | Versão | O que mudou | Quem |
|---|---|---|---|
| 30/Nov/2026 | 3.155 | Ficha criada a partir do pedido do dono e do SQL aplicado | chat principal → sessão de apoio |
| 30/Nov/2026 | 3.155 | Feita: `modulos/sincronizar.js` 1.0.0, `nuvem.js` 1.21.0, `limpar-recarregar.js` 1.0.1; o cartão em Configurações abre na sanfona como os outros; teste `teste/teste-sincronizar.js` (23 ok) | sessão de apoio |

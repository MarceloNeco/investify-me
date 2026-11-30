# Ficha: Recomeçar os dados financeiros (apagar o que veio dos bancos e recarregar ~12 meses pelo robô)

App: MoneyTRIO · Unidade: `recomecar` · Versão: 3.154 · Estado: **feita (3.154), com as propostas de P-R1 a P-R4; esperando o "pode" da ficha** (o "pode" do recurso veio do dono, 30/Nov/2026: R-1, R-2, R-3)
Arquivos (a mexer): um módulo novo `modulos/recomecar.js` (tela, regras FICA/SAI, montagem do estado novo), `nuvem.js` (passar pela trava de 20 só neste fluxo; `recomecoEm` descarta a fila velha de outro aparelho; chamar `money_entrada_limpar`), `index.html` (o botão em Configurações → BudgetONE; `Store.exportar` devolve se deu certo)
Origem: pedido do dono pelo chat principal (30/Nov/2026): a base ficou suja (duplicatas, confirmações erradas); ele quer começar de novo os dados que vêm dos bancos, sem perder o que cadastrou à mão
Testes: `teste/teste-recomecar.js` (persona Família Exemplo "suja" de propósito; dados fictícios)

## 0. O que já existe hoje (para não refazer)
- **Backup**: `Store.exportar()` (index.html) baixa o `investifyone-backup-AAAA-MM-DD.json` sem as chaves; `Store.importarTexto(t, 'substituir')` volta tudo (Configurações → Restaurar de arquivo).
- **Estado vazio**: `estadoPadrao()` (index.html) monta o estado novo; `Store.migrar()` completa o que faltar.
- **Coleções dos módulos**: `MoneyModulos.colecoes()` (modulos/base.js). Hoje: arquivos, agendamentos, nf_status, profissionais, saude_planos, ponte_omnilife, patrimonio_iliquido, assinaturas, previsto_cfg, boletos, pessoas, saldos_banco, apelidos, resumo, eventos, orcamentos, patrimonio_mes, dividas, faturas_cartao, vinculos, seguros, viagens_longas, saldo_ajustes, empresas, a_receber, cartao_pendentes, transf_agendadas, recibos_ext, rachai_mesas, rachai_viagens, comprovantes, importacoes, terceiros, pistas_pdf, viagens, compras_parceladas, veiculos, materiais, pj_contas, pj_cpf.
- **Nuvem** (`nuvem.js`, `Sinc`): o Store vira registros fechados; `_registrar()` compara com o último retrato e põe na fila o que mudou. **Trava**: apagar mais de 20 registros e mais de 30 % dos vivos pede confirmação; se a pessoa recusa, recarrega da nuvem. Na nuvem, o apagado vira `apagado_em` (o servidor não lê nada: é cifrado).
- **Conflito**: `Sinc.conflito()`: "apagado lá e mudado aqui: fica o daqui". **Risco**: um aparelho desligado com edições velhas na fila traria a sujeira de volta. Daí o `recomecoEm` (RN-7).
- **Caixa do robô**: o robô deposita em `money_entrada` (`money_robo_depositar`: `on conflict (grupo_id, id) do nothing`); o app aproveita e marca `consumido_em`. `money_entrada_limpar(p_grupo)` **já existe** (supabase/2026-11-12-moneytrio-escopos.sql:381; só quem vê tudo) e apaga os já aproveitados. Sem isso, o depósito de novo do mesmo id não entra.
- **Repetidos**: `Repetidos.saiu(id)` usa `config.repSaiu`; a caixa pula o id que "saiu" (nuvem.js:2011).
- **Espelho (app → robô)** 🟢 conferido: `Espelho.apagar(g)` só é chamado quando a **pessoa** apaga um lançamento na tela (index.html:11633 e 30187). Apagar pelo Store não chama o espelho. No robô, a lista `removidos` (atualizar.py:115-122) é de **transações apagadas no banco** (Pluggy), não de exclusões da pessoa. Nada no robô precisa mudar.
- **Quem vê tudo**: `Escopo.soCasa()` (modulos/visao-casa.js:150) é verdadeiro para quem vê só a casa.

## 1. Para que serve
Limpar de uma vez o que veio dos bancos e das confirmações (lançamentos, contas fixas detectadas, pagamentos marcados, extratos, faturas, saldos…), **sem perder nada do que a pessoa cadastrou à mão**, e deixar o robô trazer de novo os últimos ~12 meses, limpos.

## 2. Regras
| # | Regra | Confiança | Onde |
|---|---|---|---|
| RN-1 | **Onde**: Configurações → BudgetONE → "Recomeçar os dados financeiros". **Quem**: só quem vê tudo (chefe ou responsável). Quem vê só a casa não vê o botão, e a função recusa se for chamada. | 🟢 (dono, 30/Nov/2026) | `recomecar.js`, `Escopo.soCasa()` |
| RN-2 | **Explicar antes**, em duas listas em linguagem simples: **o que FICA** e **o que SAI** (RN-5, RN-6). Texto PT/EN/ES; ES "rascunho, revisar". | 🟢 (dono) | `recomecar.js` |
| RN-3 | **Backup obrigatório antes de apagar**: o app gera e baixa o backup (`Store.exportar()`). Se gerar o arquivo der erro, **nada é apagado**. O navegador não avisa se a pessoa salvou o arquivo; por isso o passo seguinte só libera depois de a pessoa marcar "Baixei o backup e sei onde ele está" (P-R1). | 🟢 (dono) + 🟡 P-R1 | `Store.exportar`, `recomecar.js` |
| RN-4 | **Confirmação forte**: a pessoa digita **RECOMEÇAR** (EN **RESTART**, ES **REINICIAR**). Sem maiúscula obrigatória; sem acento obrigatório. | 🟢 (dono) | `recomecar.js` |
| RN-5 | **SAI** (vira lista vazia): `gastos`, `recorrentes` (contas fixas; voltam pela detecção), `pagamentos` (confirmações), `transferencias`, `extratos`, `movimentos`, `posicoes`, `precos`, `agenda`, `tax.declaracoes/processos/docs`; dos módulos: `importacoes`, `comprovantes`, `saldos_banco`, `saldo_ajustes`, `cartao_pendentes`, `faturas_cartao`, `compras_parceladas`, `transf_agendadas`, `a_receber`, `nf_status`, `patrimonio_mes`, `resumo`, `pistas_pdf`, `recibos_ext`, `boletos` (P-R2). Marcas de `config` que saem: `repSaiu`, `repNao`, `saltoBase`, `arRecusados`, `pjRecusadas`, `invUltima`, `inboxVistos`, `aluguelCriadas`, `salarioUnificado`. | 🟢 (dono, R-1) + 🟡 P-R2 (boletos) | `recomecar.js` |
| RN-5a | **Em `recorrentes` só sai a conta fixa que o detector criou** (`auto: true`, modulos/contas-auto.js; ela volta pela detecção). **Fica** o que foi cadastrado à mão (R-1): o salário (`sal`, com `vinculoId`), os benefícios (`ben`), as outras rendas (grupo RENDA: aluguel recebido, pensão…), o aluguel e as contas fixas criadas à mão. Nos que ficam, saem as marcas de pagamento confirmadas (elas moram em `pagamentos`, que sai). | 🟡 proposta P-R4 (o pedido dizia "recorrentes sai"; a R-1 diz "o que foi cadastrado à mão fica") | `recomecar.js` |
| RN-6 | **FICA, byte a byte**: `config` (menos as marcas da RN-5; `config.chaves` nunca é tocado; `config.senhasArquivosN` fica); `bancos`, `cartoes`, `pessoas`, `apelidos`, `empresas`, `pj_contas`, `pj_cpf`, `veiculos`, `seguros`, `saude_planos`, `profissionais`, `terceiros`, `lugares`, `trajetos`, `metas`, `categorias`, `vistos`, `coachFeitos`, `tema`, `moedaBase`; o que foi feito à mão: `config.salario*`, `vinculos`, `beneficios`, `dividas`, `viagens`, `viagens_longas`, `eventos`, `orcamentos`, `assinaturas`, `agendamentos`, `patrimonio_iliquido`, `materiais`, `rachai_mesas`, `rachai_viagens`, `previsto_cfg`, `ponte_omnilife`, `arquivos` (o cofre de PDFs); as regras `lojaRegras`, `itemRegras`, `viagemRegras`, `veicRegras`, `subAlias`, `fluxoCat`, `divisoes`; os reservados da nuvem `caixa_robo`, `caixa_casa`, `escopos`. **Qualquer coleção nova que não esteja em nenhuma das duas listas FICA** (na dúvida, não apaga) e o teste avisa (CA-9). | 🟢 (dono, R-1) + 🟡 P-R2 | `recomecar.js` |
| RN-7 | **Outros aparelhos**: grava a hora do recomeço numa chave própria, `Store.estado.recomecoEm` (vira o registro `config|recomecoEm`, da casa, para os aparelhos de quem vê só a casa também receberem). Não fica dentro do `config` porque o `config` é um registro só, quase sempre na fila do aparelho, e a busca pula o que está na fila: a marca não chegaria. Um aparelho que recebe um `recomecoEm` mais novo que algum item da fila dele **descarta a cópia local e a fila** e baixa tudo de novo da nuvem. Assim, um celular desligado não devolve a sujeira. | 🟢 (dono) + 🟡 onde guardar (proposta) | `nuvem.js` (`Sinc.buscar`), `visao-casa.js` (`CASA_CONFIG`) |
| RN-8 | **Trava de 20**: o recomeço passa por ela **só neste fluxo**, com uma marca explícita (`Sinc.recomecando`), ligada logo antes de apagar e desligada logo depois, com sucesso ou erro. Em todo o resto a trava vale como hoje. | 🟢 (dono) | `nuvem.js` |
| RN-9 | **Espelho**: durante o recomeço o espelho **não manda exclusões** (hoje já não manda, ver seção 0; o teste prova que a fila do espelho fica vazia). | 🟢 conferido | `espelho.js` (sem mudança) |
| RN-10 | **Esvaziar a caixa velha**: com nuvem, depois de apagar, chama `money_entrada_limpar(p_grupo)` (já existe). **Nada de SQL novo.** Sem nuvem ("só neste aparelho"), o passo não existe e a tela final diz isso. | 🟢 (dono) | `nuvem.js` |
| RN-11 | **Tela final**: "Pronto. O robô vai recarregar os últimos ~12 meses. A declaração do IR precisa ser reenviada por e-mail. Para desfazer: Configurações → Restaurar de arquivo, com o backup baixado." O app **não tem** um jeito de acordar o robô (não há disparo do GitHub no app; conferido); a tela diz "o robô busca de novo na próxima rodada" e o chat principal dispara à mão (`desde` 12 meses, `modo=tudo`, `reler_pdfs=sim`). | 🟢 (dono) + 🟢 conferido | `recomecar.js` |
| RN-12 | **Recarga sem duplicar**: os itens que o robô devolve (ids `rb_…`, `tf_…`) entram **uma vez só**, sem cair no `Repetidos.saiu` (o `repSaiu` foi zerado) e sem duplicar o que chegar duas vezes. | 🟢 (dono) | `nuvem.js` (já é assim; o teste prova) |
| RN-13 | **Desfazer**: restaurar o backup (Configurações → Restaurar de arquivo) volta o estado de antes, igual. | 🟢 (dono) | `Store.importarTexto` |
| RN-14 | **Trabalho demorado**: com muitos registros, apagar na nuvem e esvaziar a caixa roda no módulo `Fundo` (pílula de andamento, aviso antes de fechar). | 🟢 diretriz | `Fundo` |

## 3. Critérios de aceite (fictícios; persona Família Exemplo "suja": duplicatas, confirmações, `repSaiu` cheio, marcas de "já visto")
- **CA-1** (RN-5, RN-6): depois do recomeço, todas as coleções da RN-5 estão vazias e as marcas da RN-5 saíram do `config`; **tudo da RN-6 está igual, byte a byte** (JSON antes = depois), inclusive `config.chaves`.
- **CA-2** (RN-5a): em `recorrentes` continuam, iguais, o salário, o benefício, a outra renda e a conta fixa criada à mão; a conta fixa detectada (`auto`) saiu.
- **CA-3** (RN-3): o backup é gerado **antes** de apagar; se gerar o backup falhar, **nada** é apagado e a tela diz por quê.
- **CA-4** (RN-4): sem a palavra certa, o botão final fica desligado; com "recomeçar" (minúsculas) funciona.
- **CA-5** (RN-8): com nuvem, o recomeço apaga mais de 20 registros **sem** a pergunta da trava; uma exclusão grande fora do recomeço **continua** pedindo confirmação.
- **CA-6** (RN-7): um aparelho com fila mais velha que `recomecoEm` descarta a fila e fica com o que está na nuvem; um item da fila mais novo que `recomecoEm` continua.
- **CA-7** (RN-1): quem vê só a casa não vê o botão, e `Recomecar.executar()` recusa.
- **CA-8** (RN-9): a fila do espelho continua vazia depois do recomeço.
- **CA-9** (RN-6): toda coleção de `MoneyModulos.colecoes()` está numa das duas listas; uma coleção nova sem lista é mantida e o teste avisa.
- **CA-10** (RN-12): simulação de recarga: a caixa devolve os mesmos itens do robô (`rb_…`) duas vezes; cada um entra uma vez só, nenhum cai no `Repetidos.saiu`.
- **CA-11** (RN-13): restaurar o backup volta o estado de antes (JSON igual, menos `atualizadoEm`).
- **CA-12** (RN-10): com nuvem, `money_entrada_limpar` é chamado uma vez, com o grupo; sem nuvem, não é chamado.
- **CA-13** (RN-2, RN-11): textos PT/EN/ES; fotos do fluxo inteiro em 1366 e 390, nos 3 temas (ramo `prints/recomecar`).

## 4. Perguntas (em PERGUNTAS.md)
- **P-R1** (RN-3): o navegador não conta se a pessoa salvou o arquivo. Proposta: depois do download, a pessoa marca "Baixei o backup e sei onde ele está" para seguir. Serve?
- **P-R2** (RN-5, RN-6): coleções que não estavam nas listas do pedido. Proposta: **SAI** `boletos` (boletos lidos, ligados aos vencimentos que saem); **FICA** `arquivos` (o cofre de PDFs: NF, informes, apólices), `eventos` (viagens e eventos planejados), `rachai_viagens`, `previsto_cfg` (escolhas de "usar a época do ano"), `ponte_omnilife` (o que veio do OmniLifeONE), `pj_cpf` (custos do negócio pagos no CPF: regra por origem), `beneficios`, `lugares`, `trajetos`.
- **P-R3** (RN-5): `posicoes` e `movimentos` (a carteira do InvestifyONE) saem, como pedido. Atenção: posição digitada à mão (ex.: valor informado sem banco) também sai, e o robô só traz de volta o que vem dos bancos e corretoras dele. Confirma que sai tudo, ou fica a posição digitada à mão (`valorManual` sem origem do robô)?
- **P-R4** (RN-5a): o pedido diz "`recorrentes` sai", mas a R-1 diz "o que ele cadastrou à mão fica", e o salário, os benefícios, as outras rendas e as contas fixas criadas à mão moram em `recorrentes`. Proposta: sai só a conta fixa que o detector criou (`auto: true`); o resto fica. Confirma?

## 5. Fora do escopo
- Nenhum SQL novo; nenhuma mudança no robô (financas-robo). O disparo da recarga é à mão, pelo chat principal.
- Recomeçar só uma parte (um banco, um período): não nesta versão.

## 6. Histórico
| Data | Versão | O que mudou | Quem |
|---|---|---|---|
| 30/Nov/2026 | 3.154 | Ficha criada a partir do pedido (R-1, R-2, R-3) e do código (seção 0); P-R1 a P-R4 abertas | chat principal → sessão de apoio |
| 30/Nov/2026 | 3.154 | Feita com as propostas. Achado no teste (CA-6): a busca vem depois do envio, então a fila velha subia antes de a marca chegar; `Sinc.recomecoAntes()` confere a marca antes de enviar. `teste/teste-recomecar.js`: 41 ok | sessão de apoio |

# Ficha: Limpar e recarregar os dados financeiros (o que veio dos bancos sai; o robô recarrega ~12 meses)

App: MoneyTRIO · Unidade: `limpar-e-recarregar` · Versão: 3.154 · Estado: **feita (3.154)**; P-R1 a P-R4 respondidas como aplicação da R-1 do dono (30/Nov/2026); P-R5 decidida pelo dono (30/Nov/2026): ele escolhe na hora
Nome: o dono trocou "Recomeçar os dados financeiros" por **"Limpar e recarregar os dados financeiros"** (EN "Clear and reload financial data"; ES "Limpiar y volver a cargar los datos financieros", rascunho, revisar). Botão final: "Limpar e recarregar". Palavra: LIMPAR (EN CLEAR, ES LIMPIAR).
Arquivos: `modulos/limpar-recarregar.js` 1.0.0 (tela, regras FICA/SAI, montagem do estado novo), `nuvem.js` 1.20.0 (trava de 20 só neste fluxo; `limparEm` descarta a fila velha de outro aparelho; `money_entrada_limpar`; `caixaUltima()`), `modulos/visao-casa.js` 1.6.3 (`limparEm` da casa)
Origem: pedido do dono pelo chat principal (30/Nov/2026): a base ficou suja (duplicatas, confirmações erradas); ele quer limpar os dados que vêm dos bancos e recarregar, sem perder o que fez à mão. R-1: **o que veio do robô sai (porque volta), o que a pessoa fez à mão fica**; R-2: recarregar o máximo que o banco der (~12 meses); R-3: fazer isto primeiro.
Testes: `teste/teste-limpar-recarregar.js` (persona Família Exemplo "suja" de propósito; nuvem de mentira com Ana e Beta; dados fictícios)

## 0. O que já existe hoje (para não refazer)
- **Backup**: `Store.exportar()` (index.html) baixa o `investifyone-backup-AAAA-MM-DD.json` sem as chaves; `Store.importarTexto(t, 'substituir')` volta tudo (Configurações → Restaurar de arquivo).
- **Coleções dos módulos**: `MoneyModulos.colecoes()` (modulos/base.js).
- **Nuvem** (`nuvem.js`, `Sinc`): o Store vira registros fechados; `_registrar()` põe na fila o que mudou. **Trava**: apagar mais de 20 registros e mais de 30 % dos vivos pede confirmação. Na nuvem, o apagado vira `apagado_em`.
- **Conflito**: `Sinc.conflito()`: "apagado lá e mudado aqui: fica o daqui". Um aparelho desligado com edições velhas na fila traria a sujeira de volta. Daí o `limparEm` (RN-7).
- **Caixa do robô**: o robô deposita em `money_entrada` (`money_robo_depositar`: `on conflict (grupo_id, id) do nothing`). `money_entrada_limpar(p_grupo)` **já existe** (supabase/2026-11-12-moneytrio-escopos.sql:381; só quem vê tudo) e apaga os já aproveitados; sem isso, o depósito de novo do mesmo id não entra. `Caixa.ultimos` guarda, na memória da sessão, a hora e quantos itens novos vieram na última entrega.
- **Repetidos**: `Repetidos.saiu(id)` usa `config.repSaiu`; a caixa pula o id que "saiu".
- **Espelho (app → robô)** 🟢 conferido: `Espelho.apagar(g)` só é chamado quando a **pessoa** apaga um lançamento na tela (index.html:11633 e 30187). No robô, a lista `removidos` (atualizar.py:115-122) é das transações apagadas no banco (Pluggy). Nada no robô precisa mudar.
- **Origem de cada coisa** 🟢 conferido: lançamento do robô `idRobo`/`rb_…`/`origem: 'robo'`; importados no app `origem` `ofx`, `planilha`, `print`, `importado`; confirmação de conta fixa `origem: 'recorrente'`; à mão `manual` (Recebi dinheiro), `rachai`, e o formulário normal **sem marca**. Posição do robô `doBanco`/`doExtrato` (`invest-banco.js` `origemDe`); de arquivo `veioDe: 'arquivo'` (extrato, foto ou declaração); digitada sem marca. Movimento `origem` `importado`, `manual`, `saldo-inicial`. Conta fixa detectada `auto: true` (contas-auto.js); da declaração `origem: 'dirpf'` (index.html:22223-22257, declaracao-escolhas.js:542).
- **Quem vê tudo**: `Escopo.soCasa()` (modulos/visao-casa.js) é verdadeiro para quem vê só a casa.

## 1. Para que serve
Limpar de uma vez o que veio dos bancos, do robô e das confirmações, **sem perder nada do que a pessoa fez à mão**, e deixar o robô trazer de novo os últimos ~12 meses, limpos.

## 2. Regras
| # | Regra | Confiança | Onde |
|---|---|---|---|
| RN-1 | **Onde**: Configurações → BudgetONE → "Limpar e recarregar os dados financeiros". **Quem**: só quem vê tudo. Quem vê só a casa não vê o botão, e a função recusa. | 🟢 (dono) | `limpar-recarregar.js`, `Escopo.soCasa()` |
| RN-2 | **Explicar antes**, em duas listas: **o que FICA** e **o que SAI (volta pelo robô)**. PT/EN/ES; ES "rascunho, revisar". | 🟢 (dono) | `limpar-recarregar.js` |
| RN-3 | **Backup obrigatório**: `Store.exportar()`; erro ao gerar o arquivo = **nada é apagado**. A pessoa marca "Baixei o backup e sei onde ele está" para seguir. | 🟢 (dono; P-R1) | `limpar-recarregar.js` |
| RN-4 | **Confirmação forte**: a pessoa digita **LIMPAR** (EN **CLEAR**, ES **LIMPIAR**); maiúscula e acento não são obrigatórios. | 🟢 (dono) | `limpar-recarregar.js` |
| RN-5 | **SAI inteiro** (lista vazia): `pagamentos`, `transferencias` (todas vêm do robô ou de extrato: `tf_…`), `extratos`, `precos`, `agenda`, `tax.declaracoes/processos/docs`, `importacoes`, `comprovantes`, `saldos_banco`, `saldo_ajustes`, `cartao_pendentes`, `faturas_cartao`, `compras_parceladas`, `transf_agendadas`, `a_receber`, `nf_status`, `patrimonio_mes`, `resumo`, `pistas_pdf`, `recibos_ext`, `boletos`. Marcas do `config`: `repSaiu`, `repNao`, `saltoBase`, `arRecusados`, `pjRecusadas`, `invUltima`, `inboxVistos`, `aluguelCriadas`, `salarioUnificado`. | 🟢 (dono; P-R2) | `limpar-recarregar.js` |
| RN-5a | **Contas fixas** (`recorrentes`): saem a **detectada** (`auto: true`) e a **criada pela declaração** (`origem: 'dirpf'`, marca confiável); voltam pela detecção e quando a declaração for reenviada. **Ficam** o salário (`sal`/`vinculoId`), os benefícios, as outras rendas, o aluguel e as contas fixas criadas à mão (inclusive `contrato` e `importado` de planilha, feitos pela pessoa). | 🟢 aplicação da R-1 do dono (30/Nov/2026; P-R4) | `saiRecorrente()` |
| RN-5b | **Lançamentos** (`gastos`): saem os do robô (`idRobo`, `rb_…`, `origem: 'robo'`), os importados de arquivo do banco (`ofx`, `planilha`, `print`, `importado`, `extrato`) e as confirmações de conta fixa (`origem: 'recorrente'`). `manual` e `rachai` **ficam sempre**. Os **sem marca nenhuma** (o formulário normal não marca; ou importados antes de o app marcar) aparecem num **grupo próprio** na tela: "N lançamentos sem origem conhecida (podem ser digitados por você ou importados antes de o app marcar a origem)", com os 5 mais antigos e os 5 mais recentes (data, descrição, valor), e a caixa "Apagar também estes N lançamentos" **desmarcada** (na dúvida, fica); marcada, eles saem. | 🟢 aplicação da R-1 + P-R5 (dono, 30/Nov/2026) | `saiGasto()`, `semMarca()`, `semMarcaLista()`, `montar(estado, {semMarca})` |
| RN-5c | **Investimentos**: sai a posição do robô (`doBanco`, `doExtrato`) e os movimentos dela; saem os movimentos `importado` (extrato). **Ficam** a posição digitada, a de arquivo (`veioDe: 'arquivo'`: mistura extrato, foto e declaração; na dúvida, fica) e os movimentos `manual`/`saldo-inicial` das posições que ficam. | 🟢 aplicação da R-1 do dono (30/Nov/2026; P-R3) | `saiPosicao()`, `montar()` |
| RN-6 | **FICA, byte a byte**: `config` (menos as marcas da RN-5; `config.chaves` nunca é tocado; `config.senhasArquivosN` fica); `bancos`, `cartoes`, `pessoas`, `apelidos`, `empresas`, `pj_contas`, `pj_cpf`, `veiculos`, `seguros`, `saude_planos`, `profissionais`, `terceiros`, `lugares`, `trajetos`, `metas`, `categorias`, `vistos`, `coachFeitos`, `tema`, `moedaBase`, `vinculos`, `beneficios`, `dividas`, `viagens`, `viagens_longas`, `eventos`, `orcamentos`, `assinaturas`, `agendamentos`, `patrimonio_iliquido`, `materiais`, `rachai_mesas`, `rachai_viagens`, `previsto_cfg`, `ponte_omnilife`, `arquivos`; as regras do config; os reservados da nuvem `caixa_robo`, `caixa_casa`, `escopos`. **Coleção nova que não esteja em nenhuma lista FICA**, e o teste avisa (CA-9). | 🟢 (dono; P-R2) | `limpar-recarregar.js` |
| RN-7 | **Outros aparelhos**: grava a hora numa chave própria, `Store.estado.limparEm` (registro `config|limparEm`, da casa: chega também a quem vê só a casa). Não fica dentro do `config` porque o `config` é um registro só, quase sempre na fila, e a busca pula o que está na fila. **Antes de enviar** (`Sinc.limpezaAntes()`, uma consulta pequena, só quando há fila) e na busca: marca mais nova que algum item da fila → o aparelho apaga a cópia local e a fila e baixa tudo de novo. Achado do teste (CA-6): o app envia antes de buscar; sem a conferência antes de enviar, a fila velha subia primeiro. | 🟢 (dono) | `nuvem.js`, `visao-casa.js` |
| RN-8 | **Trava de 20**: passa por ela **só neste fluxo** (`Sinc.limpando`, ligada e desligada no `MoneyNuvem.limparRecarregar()`). No resto, a trava vale como hoje. | 🟢 (dono) | `nuvem.js` |
| RN-9 | **Espelho**: não manda exclusões (o teste prova que a fila do espelho fica igual). | 🟢 conferido | `espelho.js` (sem mudança) |
| RN-10 | **Esvaziar a caixa velha**: com nuvem, depois de apagar, `money_entrada_limpar(p_grupo)` (já existe). **Nada de SQL novo.** Sem nuvem, o passo não existe e a tela diz isso. | 🟢 (dono) | `nuvem.js` |
| RN-11 | **Tela final, "O que acontece depois"**: "Os dados do banco voltam sozinhos na próxima rodada do robô (normalmente em minutos), com os últimos ~12 meses. Aqui você vê quando chegaram:" + a **última entrega da caixa do robô** (`MoneyNuvem.caixaUltima()`, a hora e quantos novos; atualiza a cada 15 s; "Ainda não chegou nada desde a limpeza" até chegar). "A declaração do IR precisa ser reenviada por e-mail." "Para desfazer: Configurações → Restaurar de arquivo." Um botão "puxar agora" **não entra**: seria uma ligação nova (app → despertador da plataforma) e precisa do "pode" do dono à parte. | 🟢 (dono) | `limpar-recarregar.js`, `nuvem.js` |
| RN-12 | **Recarga sem duplicar**: os itens que o robô devolve (`rb_…`, `tf_…`) entram uma vez só, sem cair no `Repetidos.saiu`. | 🟢 (dono) | `nuvem.js` (já é assim; o teste prova) |
| RN-13 | **Desfazer**: restaurar o backup volta o estado de antes, igual. | 🟢 (dono) | `Store.importarTexto` |
| RN-14 | **Trabalho demorado** no módulo `Fundo` (pílula de andamento). | 🟢 diretriz | `Fundo` |

## 3. Critérios de aceite (fictícios; Família Exemplo "suja": duplicatas, confirmações, `repSaiu` cheio, marcas de "já visto", lançamentos do robô, OFX, digitados e do RachAI, posição do banco, digitada e de arquivo, conta fixa detectada e da declaração)
- **CA-1** (RN-5, RN-6): as coleções da RN-5 ficam vazias e as marcas saem do `config`; **tudo da RN-6 fica igual, byte a byte**, inclusive `config.chaves`.
- **CA-1c** (RN-5b, P-R5): o grupo "sem origem conhecida" aparece com até 5+5 exemplos e a caixa desmarcada; desmarcada, os sem marca ficam; marcada, saem; `manual` e `rachai` ficam nos dois casos.
- **CA-1b** (RN-5b, RN-5c): o lançamento digitado e o do RachAI ficam; os do robô, do OFX e a confirmação saem; a posição do banco e os movimentos dela saem; a digitada e a de arquivo ficam; o movimento importado sai; o que ficou está igual, byte a byte.
- **CA-2** (RN-5a): o salário, a outra renda e a conta fixa à mão ficam iguais; a detectada (`auto`) e a da declaração (`dirpf`) saem.
- **CA-3** (RN-3): se gerar o backup falhar, **nada** é apagado.
- **CA-4** (RN-4, RN-11): sem a palavra certa, o botão final fica desligado; "limpar" (minúsculas) liga; a tela final diz o que acontece depois.
- **CA-5** (RN-8): com nuvem, a limpeza apaga mais de 20 registros **sem** a pergunta da trava; fora dela, a trava continua perguntando.
- **CA-6** (RN-7): o celular da Beta, sem internet com um preço mudado antes da limpeza, volta: a mudança velha não sobe, o preço some e a fila fica vazia.
- **CA-7** (RN-1): quem vê só a casa não vê o botão, e `LimparRecarregar.executar()` recusa.
- **CA-8** (RN-9): a fila do espelho continua igual.
- **CA-9** (RN-6): toda coleção de `MoneyModulos.colecoes()` está numa das listas.
- **CA-10** (RN-12): a caixa devolve os mesmos itens do robô duas vezes; cada um entra uma vez só.
- **CA-11** (RN-13): restaurar o backup volta o estado de antes.
- **CA-12** (RN-10): com nuvem, `money_entrada_limpar` é chamado uma vez e a caixa velha fica vazia.
- **CA-13** (RN-2, RN-11): fotos do fluxo inteiro em 1366 e 390, nos 3 temas (ramo `prints/limpar-e-recarregar`).

## 4. Perguntas
- **P-R1** 🟢 (aplicação da R-1 do dono, 30/Nov/2026): a pessoa marca "Baixei o backup e sei onde ele está"; erro ao gerar = nada apagado.
- **P-R2** 🟢 (aplicação da R-1 do dono, 30/Nov/2026): `boletos` sai; a lista FICA da RN-6 está certa; coleção desconhecida fica e o teste avisa.
- **P-R3** 🟢 (aplicação da R-1 do dono, 30/Nov/2026): em investimentos sai só o que tem origem no robô ou em importação de banco; o digitado fica; sem origem conhecida, fica (RN-5c).
- **P-R4** 🟢 (aplicação da R-1 do dono, 30/Nov/2026): o salário fica; saem as contas fixas detectadas e as da declaração (marca `dirpf` confiável no código); as criadas à mão ficam (RN-5a).
- **P-R5** 🟢 (dono, 30/Nov/2026): a decisão é do dono na hora de limpar, com os dados na frente: grupo próprio "N lançamentos sem origem conhecida" com 5+5 exemplos e a caixa "Apagar também" desmarcada (RN-5b).

## 5. Fora do escopo
- Nenhum SQL novo; nenhuma mudança no robô (financas-robo). O disparo da recarga é à mão, pelo chat principal (`desde` 12 meses, `modo=tudo`, `reler_pdfs=sim`).
- Botão "puxar agora" (ligação nova app → despertador da plataforma): só com o "pode" do dono à parte.
- Limpar só uma parte (um banco, um período): não nesta versão.

## 6. Histórico
| Data | Versão | O que mudou | Quem |
|---|---|---|---|
| 30/Nov/2026 | 3.154 | Ficha criada a partir do pedido (R-1, R-2, R-3) e do código (seção 0), como "Recomeçar"; P-R1 a P-R4 abertas | chat principal → sessão de apoio |
| 30/Nov/2026 | 3.154 | Feita com as propostas. Achado no teste (CA-6): o app envia antes de buscar, e a fila velha subia antes de a marca chegar; a marca passou a ser conferida antes de enviar | sessão de apoio |
| 30/Nov/2026 | 3.154 | P-R5 decidida pelo dono (grupo "sem origem conhecida" com a caixa desmarcada); correção: a troca de nome tinha atingido classes antigas do app (`.rc-var`, `.rc-sug` do formulário de conta fixa) no `index.html` e no `estilo.css`; o CI pegou (teste-parte3, teste-compromisso) e os dois arquivos voltaram a ter só as mudanças desta versão | dono, pelo chat principal; sessão de apoio |
| 30/Nov/2026 | 3.154 | Nome novo do dono: "Limpar e recarregar os dados financeiros" (palavra LIMPAR; arquivos e marca renomeados: `limpar-recarregar.js`, `limparEm`); tela "O que acontece depois" com a última entrega do robô; P-R1 a P-R4 respondidas como aplicação da R-1 do dono (RN-5a, RN-5b, RN-5c: sai pela origem; na dúvida, fica); P-R5 aberta | chat principal → sessão de apoio |
| 30/Nov/2026 | 3.155 | RN-11: o dono deu o "pode" para o botão "Sincronizar com o banco agora" na tela final (ficha [sincronizar.md](sincronizar.md)) | dono, pelo chat principal |

# Especificações do MoneyTRIO (`docs/specs/`)

Fichas no formato SolverONE (`rootify-one/docs/specs/sdd-solverone.md`, seção 4). Toda mudança de comportamento começa pela
ficha da unidade que ela toca; o dono dá o "pode" na ficha e só depois vem o código com teste. Ainda não é a extração do app
inteiro: entram aqui só as unidades mexidas desde a diretriz (28/Nov/2026).

## Unidades
| Unidade | Ficha | Estado | Versão base | Data |
|---|---|---|---|---|
| Fundo animado (`modulos/fundo-animado.js`) | [fundo-animado.md](fundo-animado.md) | aprovada pelo dono (28/Nov/2026) | 3.148 | 28/Nov/2026 |
| Tema Escuro/Pérola/Claro (`index.html` `aplicarTema()`, `estilo.css`) | [tema.md](tema.md) | aprovada pelo dono (28/Nov/2026; três temas 29/Nov/2026) | 3.148 | 29/Nov/2026 |
| Conferir a declaração do IR (`modulos/declaracao-escolhas.js`, `modulos/irpf-dec.js`, `abrirDeclaracao()`) | [declaracao.md](declaracao.md) | extraída (proposta 3.149 esperando o "pode") | 3.148 | 29/Nov/2026 |
| 📥 pendências (`index.html` `inboxGrupos()`/`abrirInbox()`, `modulos/comprovantes.js`) | [inbox.md](inbox.md) | extraída (proposta 3.149 esperando o "pode") | 3.148 | 29/Nov/2026 |
| Saldo previsto da conta (`modulos/saldo-previsto.js`, `modulos/saldo-banco.js`) | [saldo-previsto.md](saldo-previsto.md) | extraída (proposta 3.149 esperando o "pode") | 3.148 | 29/Nov/2026 |
| Lançamentos (`index.html` `viewBLanc()`, `barraFiltros()`, `Gasto.filtrar()`) | [lancamentos.md](lancamentos.md) | extraída (proposta 3.149 esperando o "pode") | 3.148 | 29/Nov/2026 |
| Custos e categorias (`viewBCustos()`, `modulos/consorcio.js`, `modulos/dividas.js`, `modulos/categorias.js`) | [custos-e-categorias.md](custos-e-categorias.md) | aprovada 3.155 (Custos em 3 abas; "pode" do dono no protótipo; P-C4 a P-C10 🟢 30/Nov/2026) | 3.148 | 30/Nov/2026 |
| Carteira em três partes, bruto × líquido, parcelas na projeção (`viewCarteira()`, `viewBFluxo()`, `viewBFuturo()`, `modulos/patrimonio-mes.js`, `modulos/dividas.js`) | [carteira.md](carteira.md) | feita (3.152) | 3.152 | 29/Nov/2026 |
| Salário com histórico: vínculos, "novo valor a partir de…", importação por FGTS, holerites, banco e declaração (`Salarios`, `modulos/fgts.js`, `lerHolerite()`, `declaracao-escolhas.js`) | [salario.md](salario.md) | feita (3.153) | 3.153 | 29/Nov/2026 |
| Limpar e recarregar os dados financeiros: o que veio dos bancos sai, o robô recarrega ~12 meses (`modulos/limpar-recarregar.js`, `nuvem.js` `Sinc`, `Store.exportar`) | [limpar-e-recarregar.md](limpar-e-recarregar.md) | feita (3.154) | 3.154 | 30/Nov/2026 |
| Sincronizar com o banco agora: pedir uma rodada do robô da família (`modulos/sincronizar.js`, `nuvem.js` `sincronizar()`, RPC `money_sincronizar_agora`) | [sincronizar.md](sincronizar.md) | aprovada pelo dono (30/Nov/2026); SQL aplicado | 3.155 | 30/Nov/2026 |
| AssistONE (`assistone/`, `modulos/assist-hermes.js`, objeto `AssistOne`) | — | unidade de outra conversa (ASSISTONE): sem ficha aqui | — | — |

**Personas (regra do dono, 29/Nov/2026): todo defeito novo que o dono achar vira um caso numa persona antes da correção.**
As duas famílias de teste ficam em `teste/personas/familias.js` (Família Exemplo: Carlos, Ana, Bia, Clara; Família Smith: John Doe
Smith, Mary, Tom; dados inventados) e `teste/teste-personas.js` roda as mesmas conferências nas duas (faz parte da suíte padrão,
que roda todo `teste/teste-*.js`). O caso entra na persona, o teste falha na versão de antes, a correção o faz passar.

Também: [PERGUNTAS.md](PERGUNTAS.md) (lacunas para o dono) e [RASTREABILIDADE.md](RASTREABILIDADE.md) (arquivo → regra → teste).

## Legenda
- 🟢 confirmada no código (arquivo e função)
- 🟡 inferida (diz de onde)
- 🔴 lacuna: virou pergunta em PERGUNTAS.md

## Estados da ficha
- **extraída**: escrita a partir do código, ainda sem o "pode" do dono
- **aprovada pelo dono (data)**: o dono deu o "pode"
- **desatualizada**: o código mudou e a ficha ainda não acompanhou

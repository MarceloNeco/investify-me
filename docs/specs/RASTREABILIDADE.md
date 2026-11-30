# Rastreabilidade: arquivo/função → ficha e regra → teste

| Arquivo / função | Ficha · regra | Teste que prova |
|---|---|---|
| `modulos/fundo-animado.js` → `qual()`, `aplicar()` | fundo-animado RN-1, RN-2, RN-3; tema RN-3 | `teste/teste-3148-fundo.js` seção 1 (CA-1, CA-3, CA-4) |
| `modulos/fundo-animado.js` → `encaixar()` | fundo-animado RN-4 | `teste/teste-3148-fundo.js` ("a cena cobre a tela toda") |
| `modulos/fundo-animado.js` → `aplicar()`; `estilo.css` → `.mt-bg` | fundo-animado RN-5 | `teste/teste-3148-fundo.js` ("aria-hidden, sem toque, atrás de tudo …") |
| `estilo.css` → `@keyframes mt*`; `modulos/fundo-animado.js` → `CENAS` | fundo-animado RN-6 | `teste/teste-3148-fundo.js` seção 2 |
| `estilo.css` → `prefers-reduced-motion`, `html.sem-animacao` | fundo-animado RN-7, RN-8 | `teste/teste-3148-fundo.js` seção 3 |
| `modulos/fundo-animado.js` → `pausa()` | fundo-animado RN-9 | `teste/teste-3148-fundo.js` ("aba escondida: tudo pausado", "aba de volta …") |
| `index.html` → `liga('cFundo')`, `aplicarTema()`; `fundo-animado.js` → `qual()` | fundo-animado RN-10 | `teste/teste-3148-fundo.js` ("Tema animado: Desligado …", "ligado de novo …") |
| `estilo.css` → placas (`html:not(.sem-fundo) …`) e cores do Pérola/Joia | fundo-animado RN-11, RN-12; tema RN-4, RN-5, RN-6, RN-8 | `teste/teste-3148-fundo.js` seção 4 (contraste AA nos pixels, 20 casos) |
| (medição à mão, `ARQUITETURA.md` 3.148) | fundo-animado RN-13 | **sem teste** |
| `modulos/fundo-animado.js` → `porta()`, `lugar()` | fundo-animado RN-14 | `teste/teste-portao-fundo.js` (CA-13, CA-14) |
| `modulos/fundo-animado.js` → `soltar()`, espera da primeira pintura | fundo-animado RN-16 | `teste/teste-portao-fundo.js` (CA-15); tempo da tela de entrar **sem teste** (CA-16) |
| `index.html` → `temaDoAparelho()`, `aplicarTema()`, `acaoPerfil('tema')`, `liga('cTema')` | tema RN-1, RN-2, RN-10 | `teste/teste-3148-tema.js` seções 1 e 2 (CA-4 a CA-7) |
| `index.html` → `campo('Tema animado' …)`; `textos/frases-en.js`, `frases-es.js` | tema RN-11; fundo-animado RN-10, RN-15 | `teste/teste-3148-tema.js` seção 3 (CA-8) |
| `modulos/irpf-dec.js` → `doRobo()`, `jaGuardada()`, ponto `inbox.grupos` | declaracao RN-1 | `teste/teste-3146-irpf.js`, `teste/teste-3148-irpf-antigo.js` |
| `modulos/declaracao-escolhas.js` → `marcaInicial()`, `guardar()`, `separar()` | declaracao RN-4, RN-5 | `teste/teste-3146-irpf.js` |
| `index.html` → `salvarDeclaracaoTela()`; `declaracao-escolhas.js` → `aplicar()` | declaracao RN-6, RN-7 | `teste/teste-declaracao-apps.js`, `teste/teste-3147-importacoes.js` |
| `declaracao-escolhas.js` → `tipoIliq()`; `irpf-dec.js` → `paraApp()` | declaracao RN-9, RN-10 | `teste/teste-declaracao-apps.js` |
| `irpf-dec.js` 1.1.0 → `bem()`, `ler()` (Reg 28), `paraApp()`; `declaracao-escolhas.js` 1.3.0 → `bens()`, `dividas()`, `secoes()`, `html()`, `ler()`, `aplicar()`; `index.html` → `importarDeclaracao()` (vários anos), `abrirDeclaracao()` (larga, R$), `salvarDeclaracaoTela()`; `dividas.js` 1.1.0 (`seguro`) | declaracao RN-13 a RN-26 (3.150) | `teste/teste-3150-declaracao.js` (CA-0 a CA-12) |
| `index.html` → `INBOX_GRUPOS`, `inboxGrupos()`, `abrirInbox()`, `inboxContagem()` | inbox RN-1, RN-2, RN-4 | `teste/teste-inbox.js` |
| `index.html` → `inboxListaHtml()`, `INBOX_PASSO` | inbox RN-3 | `teste/teste-3144-inbox.js` |
| `modulos/comprovantes.js` → `receber()` | inbox RN-6 | `teste/teste-comprovantes.js` §7 |
| (proposta 3.149) | inbox RN-8 a RN-13 | `teste/teste-3149-inbox.js` **a escrever** (CA-1 a CA-6) |
| `modulos/saldo-previsto.js` → `contas()`, `linha()`, `eventos()`, `alerta()`, `frase()` | saldo-previsto RN-1 a RN-7 | `teste/teste-saldo-previsto.js`, `teste/teste-saldo-dono.js` |
| `modulos/saldo-previsto.js` → `porque()`, `dados()` | saldo-previsto RN-8, RN-10 | `teste/teste-saldo-dono.js` |
| `modulos/saldo-previsto.js` → `eventos()` (`semRepetidas`, `mesmaFixa`), `contaDaFixa()`, `migrarContas()`, `alerta()` (`confirmar`), `frase()`; `modulos/declaracao-escolhas.js` → `aplicar()` (`jaTem`) | saldo-previsto RN-18 a RN-21, RN-19a, RN-20a | `teste/teste-personas.js` (CA-12 a CA-15, nas duas famílias), `teste/teste-saldo-previsto.js`, `teste/teste-saldo-dono.js` |
| `teste/personas/familias.js` | todo defeito do dono vira caso numa persona antes da correção (declaração RN-35, inbox RN-15 a RN-23, saldo-previsto RN-18 a RN-21) | `teste/teste-personas.js` |
| (proposta, depois da 3.150) | saldo-previsto RN-12 a RN-17 e RN-13a | `teste/teste-saldo-previsto-futuros.js` **a escrever** (CA-1 a CA-7 e CA-9) |
| `index.html` → `viewBLanc()`, `barraFiltros()`, `Gasto.filtrar()` | lancamentos RN-1 a RN-5 | `teste/teste-quem-nome.js`, `teste/teste-desktop.js`, `teste/teste-painel-mes.js` |
| `index.html` → `Gasto.formas()`, `FORMAS_PGTO`, `Banco.formaDoTextoAntigo()`; `nuvem.js` (conversor) | lancamentos RN-6, RN-7 | `teste/teste-origem.js` (o "Debito" do robô vira Pix/Débito em conta); o filtro "Como pagou" **sem teste** |
| (proposta 3.149) | lancamentos RN-9 a RN-15 | `teste/teste-3149-lancamentos.js` **a escrever** (CA-1 a CA-7) |
| `modulos/comprovantes.js` → `receber()`; `modulos/irpf-dec.js` → `doRobo()` | declaracao RN-1 (3.149: sempre reservada) | `teste/teste-3149-irpf-escopo.js` |
| `index.html` → `viewBCustos()`; `modulos/consorcio.js`, `modulos/dividas.js` | custos-e-categorias RN-1 a RN-4 | `teste/teste-custos.js`, `teste/teste-consorcio.js`, `teste/teste-dividas.js`, `teste/assistone-indice.js` |
| `modulos/categorias.js` → `renomear()` | custos-e-categorias RN-5 | `teste/teste-tag-pedagio.js`, `teste/teste-origem.js`; o robô saber do nome novo **sem teste** (não existe) |
| `index.html` → `Pagamento.conciliarAutomatico()`; `ContasMes.item()`; `inb-pago` | custos-e-categorias RN-8 | `teste/teste-contas-auto.js`, `teste/teste-conta-atraso.js`, `teste/teste-inbox.js` |
| (proposta 3.150) | custos-e-categorias RN-9 a RN-19 | `teste/teste-3150-custos.js` **a escrever** (CA-1 a CA-8) |
| `modulos/custos.js` → `htmlAbas()`, `irAba()`, `abrirAcomp()`, `voltar()`; `index.html` → `ABAS.budget` (`menu:false`), `montarNav()`, `Barra`, `irPara()`, `viewBCustos()` | custos-e-categorias RN-29, RN-30, RN-31, RN-42 (ids antigos), P-C10 | `teste/teste-custos-3155.js` (CA-20, CA-21) |
| `modulos/custos.js` → `porCategoria()` | custos-e-categorias RN-28, RN-32 | `teste/teste-custos-3155.js` (CA-22; persona: um "a confirmar" para cada filha) |
| `modulos/contas-mes.js` → `cartao()` (Vencimentos), `filtrar()`, `contaDe()` | custos-e-categorias RN-33 | `teste/teste-custos-3155.js` (CA-23), `teste/teste-contas-mes.js` |
| `modulos/saldo-previsto.js` → `compacto()` | custos-e-categorias RN-34 | `teste/teste-custos-3155.js` (CA-24), `teste/teste-saldo-previsto.js` |
| `modulos/custos.js` → `impostos()`, `imovelDoIptu()`, `repasse()`, ponto `inbox.grupos`; `htmlViagens()`, `htmlMaterial()` | custos-e-categorias RN-36, P-C6 | `teste/teste-custos-3155.js` (CA-25) |
| `modulos/custos.js` → `acompGrupo()`, `configGrupo()`, `acompViagem()`, `acompMaterial()` | custos-e-categorias RN-28, RN-37, P-C9 | `teste/teste-custos-3155.js` (CA-26, CA-28) |
| Revisão do PR #113: `modulos/valor-exibido.js` 1.1.0, `contas-mes.js` (filtros e semana aberta), `custos.js` (impostos, material, Veículo uma conta, tabela, Nova viagem), `veiculos.js` 1.0.5 `cadastro()`, `previsao.js` `eventoNoMes` | custos-e-categorias RN-33, RN-36, RN-37, RN-38, RN-40, RN-41 | `teste/teste-custos-3155.js` (`revisao()`, defeitos 1 a 12), `teste/teste-carro.js`, `teste/teste-contas-mes.js`, `teste/teste-planejados.js`, `teste/teste-previsao.js` |
| `modulos/custos.js` → `detalhe()` | custos-e-categorias RN-38, RN-39, P-C7 | `teste/teste-custos-3155.js` (CA-27) |
| `modulos/viagem.js` 1.1.0 → `noPeriodo()`, `entraSozinho()`, `itens()`, `tirarDaViagem()`, `migrar()`; `modulos/custos.js` → `formViagem()` | custos-e-categorias RN-41, RN-42, P-C4, P-C5 | `teste/teste-custos-3155.js` (CA-28, RN-42), `teste/teste-viagem.js` |
| `modulos/planejados.js` 1.1.0, `modulos/previsao.js` 1.4.0 (sem a calculadora e sem a provisão) | custos-e-categorias RN-40 | `teste/teste-custos-3155.js` (CA-29), `teste/teste-planejados.js` |
| (todas as abas e o acompanhamento em 390, 360, 768) | custos-e-categorias CA-30 | `teste/teste-custos-3155.js` (CA-30), `teste/teste-31511-celular.js` |
| `modulos/sincronizar.js`, `nuvem.js` → `sincronizar()`, `podeSincronizar()`; `limpar-recarregar.js` → `telaFim()` | sincronizar RN-1 a RN-6 | `teste/teste-sincronizar.js` (CA-1 a CA-7) |
| `modulos/repetidos.js` → `rodar()`, `juntar()`, `desfazer()`, `pares()`, `removido()`; `nuvem.js` 1.19.1 | lancamentos RN-17, RN-18, RN-19 | `teste/teste-3149-repetidos.js` (18 ok), `teste/teste-3149-repetidos-nuvem.js` (6 ok) |
| `modulos/debito-auto.js` 1.0.2 → `conflito()`, `perguntar()` | (correção 3.149, sem ficha: ajuste de bug) | `teste/teste-3149-debito-auto.js` |
| `index.html` → `inboxGrupos()` (`primeiro`); `modulos/irpf-dec.js` | inbox RN-3a; declaracao RN-1 | `teste/teste-3149-irpf-topo.js` |
| `modulos/comprovantes.js` 1.8.0 → `abrirLista()`, `botoes()`, `ilegivel()`, `quem()`, `fichaDe()`; `modulos/consorcio.js` 1.0.1 → `cotas()` | inbox RN-3b | `teste/teste-3149-comprovantes-lista.js` (11 ok) |
| `modulos/carteira-partes.js` → `cabecalho()`, `parte()`; `index.html` → `viewCarteira()` | carteira RN-1 a RN-5, RN-8 | `teste/teste-3152-carteira.js` parte A (CA-1, CA-2, CA-3, CA-8) |
| `modulos/patrimonio-mes.js` → `realDe()`, `aplicarModo()`, `botao()`; `index.html` → `viewBFluxo()`, Painel do InvestifyONE | carteira RN-6, RN-6a, P-2 | `teste/teste-3152-carteira.js` parte B (CA-4, CA-5) |
| `modulos/dividas.js` → `projecao()`, `reajuste()`, `parcelasVistas()`, `ehParcelaDeAlguma()`; `index.html` → `Orcamento.projetar()`, `viewBFuturo()` | carteira RN-7, RN-7a, RN-7e | `teste/teste-3152-carteira.js` parte C (CA-6, CA-7, CA-9) |
| `modulos/dividas.js` → `doMes()`; `modulos/previsao.js` → `certasDoMes()`, `historico()` | carteira RN-7b | `teste/teste-3152-carteira.js` parte C ("RN-7b …") |
| `modulos/dividas.js` → `parcelaQuaseFixa()`, `perguntasParcela()`, ponto `inbox.grupos`, ações `dv-p-*` | carteira RN-7c, RN-7d | `teste/teste-3152-carteira.js` parte D (CA-10, CA-11) |
| `modulos/vinculos.js` → `migrar()`, `salEm()`; `index.html` → `Salarios.doMes()` | salario RN-1, RN-10; retrocompatibilidade | `teste/teste-salario-vinculos.js` ("retrocompatibilidade", CA-8) |
| `modulos/vinculos.js` → `novoValor()`, `abrirNovoValor()`, `linha()` | salario RN-2, RN-3 | `teste/teste-salario-vinculos.js` (CA-1) |
| `modulos/vinculos.js` → `lerCarteira()`, `previa()`, `gravar()`, `abrirImportarHistorico()`; `importacoes.js` | salario RN-8, RN-9, RN-17 | `teste/teste-salario-vinculos.js` (CA-11, CA-6) |
| `modulos/vinculos.js` → `lerHolerite()`, `conferirHolerite()` | salario RN-5, RN-21 | `teste/teste-salario-vinculos.js` (CA-12, CA-3) |
| `modulos/vinculos.js` → `daFgts()` | salario RN-4 (P-1) | `teste/teste-salario-vinculos.js` (CA-2) |
| `modulos/vinculos.js` → `sugestao()`, `foraDoNormal()`, `pjSemCategoria()`, 📥 `trabalho` | salario RN-6, RN-14, RN-16, RN-22 | `teste/teste-salario-vinculos.js` (CA-4, CA-10) |
| `modulos/vinculos.js` → `daDeclaracao()`; `index.html` → `salvarDeclaracaoTela()` | salario RN-7 (P-4) | `teste/teste-salario-vinculos.js` (CA-5) |
| `modulos/vinculos.js` → `rendaPJ()`, `sem()`, `blocoEmpresas()`; `index.html` → `viewBRenda()` | salario RN-11 a RN-13, RN-15, RN-19 | `teste/teste-salario-vinculos.js` (CA-9) |
| `index.html` → `viewBRenda()`, `abrirNovaRenda()`, `chipsNovaRenda()`; `vinculos.js` → `bloco()` | salario RN-18, RN-20 | `teste/teste-salario-vinculos.js` (CA-13, CA-7) |
| `modulos/limpar-recarregar.js` → `SAI`/`SAI_CFG`/`FICA`, `saiGasto()`/`saiPosicao()`/`saiRecorrente()`, `montar()`, `executar()`, `pode()` | limpar-e-recarregar RN-1 a RN-6, RN-5a, RN-5b, RN-5c | `teste/teste-limpar-recarregar.js` (CA-1, CA-1b, CA-2, CA-7, CA-9) |
| `index.html` → `Store.exportar()` | limpar-e-recarregar RN-3, RN-13 | `teste/teste-limpar-recarregar.js` (CA-3, CA-11) |
| `nuvem.js` → `Sinc._registrar()` (trava de 20), `Sinc.limpezaAntes()`/`limpezaVelha()`, `Nuvem.limparRecarregar()` (`money_entrada_limpar`), `Nuvem.caixaUltima()`; `visao-casa.js` → `CASA_CONFIG.limparEm` | limpar-e-recarregar RN-7, RN-8, RN-10, RN-11, RN-12 | `teste/teste-limpar-recarregar.js` (CA-4, CA-5, CA-6, CA-10, CA-12) |

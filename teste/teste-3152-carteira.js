/* =====================================================================
   teste/teste-3152-carteira.js — 3.152: a Carteira em três partes, bruto × líquido e as parcelas das dívidas
   (ficha docs/specs/carteira.md). Dados FICTÍCIOS (nomes e valores inventados).
   Parte A (RN-1 a RN-5, RN-8): CA-1 três partes com os totais, abre em Investimentos, sem o cartão de bens; CA-2 Bens e Dívidas
   com os botões de cada um, a última parte fica lembrada; CA-3 a linha "Patrimônio bruto" = investimentos + bens, dívidas à parte;
   CA-8 visão da casa sem as partes. Em PT, EN e ES; no computador (1366) e no celular (390, nada sai da tela).
   Parte B (RN-6, RN-6a): CA-4 o patrimônio mês a mês é o bruto (igual ao "Patrimônio de hoje"); "Líquido" tira a dívida de cada mês;
   o remontado das contas não desconta mais a dívida; também no "Evolução do patrimônio" do Painel do InvestifyONE; CA-5 sem dívida,
   sem o botão.
   Parte C (RN-7, RN-7a, RN-7b, RN-7e): CA-6 a linha "💳 Parcelas de dívidas" na Projeção (este ano 1.000/mês, ano que vem 8 meses =
   666,67/mês, depois 0) e a média do grupo sem essas parcelas; CA-7 em EN e ES; CA-9 a correção anual de cada cota (a observada
   no histórico, o IPCA sem histórico, a fixa do financiamento, a que a pessoa escreveu); RN-7b a parcela como conta certa no
   previsto do mês, uma vez só quando já existe conta fixa ligada.
   Parte D (RN-7c, RN-7d): a parcela "quase fixa" (até 3% o app troca sozinho); CA-10 subiu 5% na fatura nova → o 📥 pergunta
   "mudou de R$ X para R$ Y (+5%). Usar o valor novo na previsão?" [Usar] [Manter o anterior]; CA-11 sem dado novo há 7 meses →
   "A parcela de … continua R$ X?" [Sim, continua] [Mudou].
   Uso: node teste/teste-3152-carteira.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
const agora = new Date(), HOJE = new Date(agora.getTime() - agora.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

const LOCAL = { v: 1, config: { fitaLigada: false }, gastos: [], recorrentes: [],
  posicoes: [
    { id: 'pp1', ticker: 'CDB BANCO FICTICIO', nome: 'CDB', tipo: 'fundo', inst: 'Banco Fictício', qtd: 1, pm: 20000, valorManual: 20000, moeda: 'BRL' },
    { id: 'pp2', ticker: 'TESOURO SELIC 2031', nome: 'Tesouro Selic', tipo: 'renda-fixa', inst: 'Tesouro', qtd: 1, pm: 15000, valorManual: 15000, moeda: 'BRL' }],
  patrimonio_iliquido: [{ id: 'bem1', nome: 'Apartamento Exemplo', tipo: 'imovel', inst: '', valor: 300000, data: HOJE }],
  dividas: [{ id: 'dA', nome: 'Consórcio Exemplo', tipo: 'consorcio', instituicao: 'Consórcio Fictício', grupo: '4321', cota: '9',
    pctPago: 25, saldo: 30000, parcela: 1000, atualizadoEm: HOJE, historico: [{ data: HOJE, saldo: 30000, pctPago: 25, fonte: 'manual' }], pagas: [] }] };

async function abrir(b, BASE, vp) {
  const ctx = await b.newContext({ viewport: vp, serviceWorkers: 'block' });
  await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
  await ctx.addInitScript((t) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('investifyme.dados.v1', t); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); sessionStorage.setItem('s', '1'); } }, JSON.stringify(LOCAL));
  const p = await ctx.newPage(); p.erros = []; p.on('pageerror', (e) => p.erros.push(String(e))); p.on('dialog', (x) => x.accept());
  await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && window.CarteiraPartes && window.Dividas && window.PatrimonioIliquido);
  await p.evaluate(() => { I18n.atual = 'pt'; ST.config.assistOne = false; AssistOne.aplicar(); abrirApp('investify'); irPara('carteira'); render(); });
  return { ctx, p };
}
const ler = (p) => p.evaluate(() => {
  const v = document.querySelector('#view-carteira') || document.querySelector('.view:not(.hidden)') || document.body;
  const abas = [...v.querySelectorAll('.cp-parte')].map((x) => ({ txt: x.textContent.replace(/\s+/g, ' ').trim(), on: x.getAttribute('aria-selected') === 'true' }));
  const linha = (v.querySelector('.cp-linha') || {}).textContent || '';
  return { abas, linha: linha.replace(/\s+/g, ' '), tabela: !!v.querySelector('.tbl-carteira, .cart-cartoes, [data-acoes-ativo]'), bens: !!v.querySelector('.il-card'), divs: !!v.querySelector('.dv-card'),
    novo: !!v.querySelector('[data-acao="nova"]'), item: !!v.querySelector('.il-card [data-acao="bens-novo"]'), dvBot: v.querySelector('.dv-card') ? v.querySelector('.dv-card').textContent.replace(/\s+/g, ' ') : '',
    sai: [...v.querySelectorAll('.cp-parte')].some((x) => { const r = x.getBoundingClientRect(); return r.right > innerWidth + 1 || r.left < -1; }),
    cortado: [...v.querySelectorAll('.cp-parte .cp-nome, .cp-parte .cp-total')].filter((x) => x.scrollWidth > x.clientWidth + 1).map((x) => x.textContent) };
});

const mesMais = (iso, n) => { const d = new Date(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1 + n, 15); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); };
const M0 = HOJE.slice(0, 7), M1 = mesMais(HOJE, -1), M2 = mesMais(HOJE, -2);
function localB(comDivida) {
  const g = (id, m, v, fl) => ({ id, data: m + '-10', valor: v, grupo: fl === 'entrada' ? 'RENDA' : 'ALIMENTACAO', sub: fl === 'entrada' ? 'Salário' : 'Mercado', desc: fl === 'entrada' ? 'SALARIO FICTICIO' : 'MERCADO FICTICIO', fluxo: fl });
  return { v: 1, config: { fitaLigada: false }, recorrentes: [],
    gastos: [g('e2', M2, 5000, 'entrada'), g('s2', M2, 3000, 'saida'), g('e1', M1, 5000, 'entrada'), g('s1', M1, 3000, 'saida'), g('e0', M0, 5000, 'entrada'), g('s0', M0, 3000, 'saida')],
    posicoes: [{ id: 'pp1', ticker: 'CDB BANCO FICTICIO', nome: 'CDB', tipo: 'fundo', inst: 'Banco Fictício', qtd: 1, pm: 100000, valorManual: 100000, moeda: 'BRL' }],
    patrimonio_mes: [{ id: M2, mes: M2, valor: 96000, caixa: 0, invest: 96000, em: M2 + '-28' }, { id: M1, mes: M1, valor: 98000, caixa: 0, invest: 98000, em: M1 + '-28' }],
    fotos: [[M2 + '-28', 96000], [M1 + '-28', 98000], [HOJE, 100000]],
    dividas: comDivida ? [{ id: 'dB', nome: 'Financiamento Exemplo', tipo: 'financiamento', instituicao: 'Banco Fictício', saldo: 28000, parcela: 1000, atualizadoEm: HOJE, pagas: [],
      historico: [{ data: M2 + '-05', saldo: 30000 }, { data: M1 + '-05', saldo: 29000 }, { data: HOJE, saldo: 28000 }] }] : [] };
}
async function parteB(b, BASE) {
  for (const comDivida of [true, false]) {
    console.log('\n=== Bruto × Líquido · ' + (comDivida ? 'com dívida' : 'sem dívida'));
    const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: 'block' });
    await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
    await ctx.addInitScript((t) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('investifyme.dados.v1', t); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); sessionStorage.setItem('s', '1'); } }, JSON.stringify(localB(comDivida)));
    const p = await ctx.newPage(); p.erros = []; p.on('pageerror', (e) => p.erros.push(String(e)));
    await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && window.PatrimonioMes && window.Dividas);
    const fluxo = () => p.evaluate((ms) => {
      I18n.atual = 'pt'; ST.config.assistOne = false; AssistOne.aplicar(); abrirApp('budget'); bFiltro.periodo = 'tudo'; bFiltro.de = ''; bFiltro.ate = ''; irPara('b-fluxo'); render();
      const s = PatrimonioMes.aplicarModo(PatrimonioMes.serie(ms.map((t) => ({ t, entrada: 5000, saida: 3000 })))), bt = document.querySelector('#view-b-fluxo .pm-modo');
      return { s: s.map((x) => x.valor), bt: bt ? bt.textContent : '', on: bt ? (bt.querySelector('.active') || {}).textContent : '', hoje: patrimonioHoje().valor };
    }, [M2, M1, M0]);
    const f = await fluxo();
    if (!comDivida) { ok(!f.bt, 'CA-5: sem dívida, o botão Bruto · Líquido não aparece no Fluxo'); }
    else {
      ok(f.bt === 'BrutoLíquido' && f.on === 'Bruto', 'CA-4: no Fluxo, o botão "Bruto · Líquido", começando em Bruto');
      ok(f.s.join() === '96000,98000,100000' && f.s[2] === f.hoje, 'CA-4: a linha é a bruta, igual ao "Patrimônio de hoje": ' + f.s.join(' → '));
      await p.click('#view-b-fluxo .pm-modo [data-v="liquido"]');
      const l = await fluxo();
      ok(l.on === 'Líquido' && l.s.join() === '66000,69000,72000', 'CA-4: "Líquido": cada mês menos a dívida daquele mês (30.000, 29.000, 28.000): ' + l.s.join(' → '));
      ok(await p.evaluate(() => localStorage.getItem('moneytrio.patrimonio.modo')) === 'liquido', 'a escolha fica guardada no aparelho');
      const pi = await p.evaluate(() => { abrirApp('investify'); irPara('painel'); render(); const v = document.querySelector('#view-painel'); const bt = v.querySelector('.pm-modo'); return { bt: bt ? (bt.querySelector('.active') || {}).textContent : '', preco: (v.querySelector('.graf-preco') || {}).textContent || '' }; });
      ok(pi.bt === 'Líquido' && /72\.000,00/.test(pi.preco), 'P-2: no Painel do InvestifyONE, "Evolução do patrimônio" com o mesmo botão, em Líquido: ' + pi.preco);
      await p.click('#view-painel .pm-modo [data-v="bruto"]');
      ok(/100\.000,00/.test(await p.evaluate(() => document.querySelector('#view-painel .graf-preco').textContent)), 'de volta a Bruto: 100.000,00');
      /* RN-6a: o mês remontado das contas (sem foto do mês) é bruto */
      const r = await p.evaluate((m) => { ST.patrimonio_mes = []; ST.posicoes = []; ST.saldos_banco = [{ id: 'sb_x', contaId: 'x', tipo: 'conta', banco: 'Banco Fictício', conta: 'Conta', saldo: 50000, data: m + '-20', abertura: { data: m + '-01', saldo: 50000 }, hist: [{ data: m + '-20', saldo: 50000 }] }]; return PatrimonioMes.realDe(m); }, M1);
      ok(r && r.valor === 50000 && r.fonte === 'fontes', 'RN-6a: o mês remontado das contas não desconta mais a dívida (50.000, bruto): ' + JSON.stringify(r));
    }
    ok(p.erros.length === 0, 'sem erro de página' + (p.erros.length ? ': ' + p.erros.join(' | ') : ''));
    await ctx.close();
  }
}

function localC() {
  const ano0 = Number(HOJE.slice(0, 4)), mes0 = Number(HOJE.slice(5, 7)), n = (12 - mes0) + 8, gastos = [];
  for (let k = 1; k <= 12; k++) {
    const m = mesMais(HOJE, -k);
    gastos.push({ id: 'cs' + k, data: m + '-10', valor: 1000, grupo: 'VEICULO', sub: 'Consórcio', desc: 'CONSORCIO FICTICIO', fluxo: 'saida' });
    gastos.push({ id: 'mk' + k, data: m + '-12', valor: 2000, grupo: 'ALIMENTACAO', sub: 'Mercado', desc: 'MERCADO FICTICIO', fluxo: 'saida' });
  }
  const dv = (id, nome, tipo, parcela, saldo, extra) => Object.assign({ id, nome, tipo, instituicao: 'Fictícia', grupo: tipo === 'consorcio' ? id : '', cota: tipo === 'consorcio' ? '1' : '', parcela, saldo, pctPago: 10,
    atualizadoEm: HOJE, historico: [{ data: HOJE, saldo, pctPago: 10, fonte: 'manual' }], pagas: [] }, extra || {});
  return { ano0, mes0, n, local: { v: 1, config: { fitaLigada: false }, recorrentes: [], gastos, posicoes: [],
    dividas: [
      dv('dC', 'Consórcio Exemplo', 'consorcio', 1000, n * 1000, { reajusteAno: 0 }),                              /* CA-6: a pessoa escreveu 0% */
      dv('dH', 'Consórcio Reajustado', 'consorcio', 880, 50 * 880, { pagas: [{ mes: mesMais(HOJE, -14), valor: 800 }, { mes: mesMais(HOJE, -1), valor: 880 }] }),   /* CA-9: 13 meses de histórico */
      dv('dI', 'Consórcio Novo', 'consorcio', 1500, 40 * 1500),                                                     /* CA-9: sem histórico → IPCA */
      dv('dF', 'Financiamento Exemplo', 'financiamento', 2000, 30 * 2000)] } };                                     /* CA-9: fixa */
}
async function parteC(b, BASE) {
  console.log('\n=== Parcelas das dívidas na Projeção e no previsto do mês');
  const C = localC();
  const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: 'block' });
  await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
  await ctx.addInitScript((t) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('investifyme.dados.v1', t); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); sessionStorage.setItem('s', '1'); } }, JSON.stringify(C.local));
  const p = await ctx.newPage(); p.erros = []; p.on('pageerror', (e) => p.erros.push(String(e)));
  await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && window.Dividas && window.Previsao);
  const proj = (lg) => p.evaluate((l) => {
    I18n.atual = l; ST.config.assistOne = false; AssistOne.aplicar();
    const sc = { 433: { ano: 4.5 } }; bProj = Orcamento.projetar(5, sc); bProj.series = sc; abrirApp('budget'); irPara('b-futuro'); render();
    const tr = document.querySelector('#view-b-futuro tr.proj-dividas'), cels = tr ? [...tr.querySelectorAll('td.num')].map((x) => x.textContent.replace(/\s/g, ' ')) : [];
    return { d: bProj.dividas, linhas: bProj.linhas.map((x) => [x.grupo, Math.round(x.anual)]), rot: tr ? tr.querySelector('th').textContent.replace(/\s+/g, ' ') : '', cels };
  }, lg);
  const r = await proj('pt'), it = {}; (r.d ? r.d.itens : []).forEach((x) => { it[x.id] = x; });
  const um = await p.evaluate(() => { const s = Dividas.lista().filter((d) => d.id !== 'dC'); ST.dividas = Dividas.lista().filter((d) => d.id === 'dC'); const x = Dividas.projecao(5, 0.045); ST.dividas = ST.dividas.concat(s); return x; });
  ok(Math.abs(um.ano[0] - 1000) < 0.01 && Math.abs(um.ano[1] - 666.67) < 0.01 && um.ano[2] === 0 && um.ano[5] === 0,
    'CA-6: o consórcio de 1.000 que acaba em ago do ano que vem: este ano 1.000/mês, ano que vem 8 meses (666,67/mês), depois 0: ' + um.ano.join(' · '));
  ok(/💳 Parcelas de dívidas/.test(r.rot) && r.cels.length >= 4, 'CA-6: a Projeção tem a linha "💳 Parcelas de dívidas": ' + r.rot.slice(0, 160));
  ok(!r.linhas.some((x) => x[0] === 'VEICULO') && r.linhas.some((x) => x[0] === 'ALIMENTACAO' && x[1] === 24000), 'RN-7a: a média do grupo não tem mais as 12 parcelas do consórcio (sem o grupo do consórcio; Mercado 24.000/ano): ' + JSON.stringify(r.linhas));
  const ipcaOk = it.dI && Math.abs(it.dI.taxa - 0.045) < 1e-9 && it.dI.fonte === 'ipca';
  const hist = it.dH && it.dH.fonte === 'historico' && Math.abs(it.dH.taxa - (Math.pow(880 / 800, 12 / 13) - 1)) < 1e-9;
  ok(hist, 'CA-9: a cota com reajuste visto (800 → 880 em 13 meses) é corrigida por ele: ~' + (it.dH ? (it.dH.taxa * 100).toFixed(2) : '?') + '% ao ano');
  ok(ipcaOk, 'CA-9: a cota sem histórico é corrigida pelo IPCA da projeção (4,5%)');
  ok(it.dF && it.dF.fonte === 'fixa' && it.dF.taxa === 0 && it.dC && it.dC.fonte === 'pessoa' && it.dC.taxa === 0, 'CA-9: o financiamento é fixo; o que a pessoa escreveu (0%) vale');
  ok(/4 dívidas · corrigidas de ~0,0% a ~9,2%\/ano \(estimativa\)/.test(r.rot) && !/mude a correção/.test(r.rot), 'a linha fechada é um agrupamento: só o resumo (' + r.rot.slice(0, 120) + ')');
  /* ⓘ: a explicação de cada uma e o link para Carteira → Dívidas; ▸: uma linha por dívida; o parcial por mês e por ano */
  const ab = await p.evaluate(() => {
    const q = (s) => document.querySelector(s), linha = () => q('#view-b-futuro tr.proj-dividas');
    const parcialMes = [...linha().querySelectorAll('td.num')].map((x) => x.textContent)[2];
    q('#view-b-futuro [data-acao="proj-div-info"]').click();
    const exp = (q('#view-b-futuro .proj-div-exp') || {}).textContent || '', link = !!q('#view-b-futuro .proj-div-exp [data-acao="proj-ir-dividas"]');
    q('#view-b-futuro [data-acao="proj-grupo"][data-g="__dividas"]').click();
    const filhos = [...document.querySelectorAll('#view-b-futuro tr.proj-div-item')].map((tr) => tr.querySelector('th').textContent.trim());
    document.querySelector('#view-b-futuro [data-acao="proj-modo"][data-v="ano"]').click();
    const parcialAno = [...linha().querySelectorAll('td.num')].map((x) => x.textContent)[2], nota = (q('#view-b-futuro .proj-div-nota') || {}).textContent || '';
    document.querySelector('#view-b-futuro [data-acao="proj-modo"][data-v="mes"]').click();
    return { parcialMes: parcialMes.replace(/\s/g, ' '), parcialAno: parcialAno.replace(/\s/g, ' '), exp, link, filhos, nota, hoje: bProj.dividas.hoje, ano0: bProj.dividas.ano[0] };
  });
  ok(/parcela corrigida ~4,5% ao ano \(estimativa: o IPCA/.test(ab.exp) && /parcela fixa no contrato/.test(ab.exp) && /\(você escreveu\)/.test(ab.exp) && ab.link, 'CA-9: o ⓘ explica a correção de cada uma e tem o link "Mudar a correção em Carteira → Dívidas"');
  ok(ab.filhos.length === 4 && ab.filhos.some((x) => /^Consórcio Exemplo · até Ago\/\d{4}$/.test(x)), '▸ abre uma linha por dívida, com o "até": ' + ab.filhos.join(' | '));
  ok(ab.parcialMes === 'R$ ' + ab.hoje.toLocaleString('pt-BR', { minimumFractionDigits: 2 }), 'POR MÊS, a coluna parcial é a parcela do mês (' + ab.parcialMes + ' = Hoje)');
  ok(/parcial: o que já foi pago este ano \+ o que falta até dezembro/.test(ab.nota) && ab.parcialAno !== ab.parcialMes, 'POR ANO, o parcial é o pago + o que falta, com a nota: ' + ab.parcialAno);
  for (const [lg, re] of [['en', /Debt instalments/], ['es', /Cuotas de deudas/]]) { const x = await proj(lg); ok(re.test(x.rot), 'CA-7 ' + lg.toUpperCase() + ': ' + x.rot.slice(0, 90)); }
  /* RN-7b: a parcela no previsto do mês (Painel do BudgetONE) */
  const pv = await p.evaluate((m) => {
    I18n.atual = 'pt'; const antes = ST.recorrentes; const auto = Dividas.doMes(m).map((x) => x.nome);
    const fixaAuto = (antes || []).filter((r) => /CONSORCIO/i.test(r.nome)).map((r) => r.nome);
    ST.recorrentes = []; const c = Dividas.doMes(m);
    ST.recorrentes = [{ id: 'rf1', nome: 'Financiamento do apê', grupo: 'HABITACAO', sub: 'Financiamento', valor: 2000, dia: 5, freq: 'mensal', inicio: m + '-01', dividaId: 'dF', ativo: true }];
    const c2 = Dividas.doMes(m); ST.recorrentes = antes; return { a: c.map((x) => x.nome + '=' + x.valor), b: c2.map((x) => x.nome), auto, fixaAuto };
  }, mesMais(HOJE, 1));
  ok(pv.fixaAuto.length >= 1 && pv.auto.indexOf('💳 Consórcio Exemplo') < 0 && pv.auto.length === 3, 'RN-7b: o app já criou a conta fixa do consórcio (pelos pagamentos de todo mês): ele entra uma vez só, pela conta fixa: ' + pv.fixaAuto.join(', '));
  ok(pv.a.length === 4 && pv.a.indexOf('💳 Consórcio Exemplo=1000') >= 0, 'RN-7b: no mês que vem, as 4 parcelas como conta certa: ' + pv.a.join(' · '));
  ok(pv.b.length === 3 && pv.b.indexOf('💳 Financiamento Exemplo') < 0, 'RN-7b: com a conta fixa ligada ao financiamento, ele entra uma vez só (pela conta fixa)');
  const pf = await p.evaluate((m) => { const n = mesMais0(m); function mesMais0(x) { return x; } const fim = Dividas.doMes(Dividas.estado(Dividas.lista()[0]).quitaEm.replace(/^(\d{4})-(\d{2})$/, (a, y, mm) => mm === '12' ? (+y + 1) + '-01' : y + '-' + ('0' + (+mm + 1)).slice(-2))); return fim.map((x) => x.nome); }, HOJE);
  ok(pf.indexOf('💳 Consórcio Exemplo') < 0, 'RN-7b: depois do mês em que acaba, a parcela não entra mais');
  const tm = await p.evaluate(() => { abrirApp('budget'); irPara('b-painel'); render(); return (document.querySelector('#view-b-painel .orc-proj') || {}).textContent || ''; });
  ok(/Projeção do mês/.test(tm) && /Próximos meses/.test(tm), 'o cartão "Projeção do mês" continua aparecendo');
  ok(p.erros.length === 0, 'sem erro de página' + (p.erros.length ? ': ' + p.erros.join(' | ') : ''));
  await ctx.close();
}

async function parteD(b, BASE) {
  console.log('\n=== A parcela do consórcio "quase fixa" e as perguntas do 📥');
  const dv = (id, grupo, parcela, extra) => Object.assign({ id, nome: 'Consórcio ' + grupo, tipo: 'consorcio', instituicao: 'Fictícia', grupo, cota: '7', parcela, saldo: 40 * parcela, pctPago: 20,
    atualizadoEm: HOJE, historico: [{ data: HOJE, saldo: 40 * parcela, pctPago: 20, fonte: 'manual' }], pagas: [] }, extra || {});
  const velho = mesMais(HOJE, -7) + '-05';
  const local = { v: 1, config: { fitaLigada: false }, recorrentes: [], posicoes: [], gastos: [{ id: 'g1', data: HOJE, valor: 10, grupo: 'ALIMENTACAO', sub: 'Mercado', desc: 'MERCADO FICTICIO', fluxo: 'saida' }],
    dividas: [dv('dP', '1111', 1000, { pagas: [{ mes: mesMais(HOJE, -1), valor: 1050 }] }),        /* CA-10: +5% na fatura nova */
      dv('dQ', '2222', 1000, { pagas: [{ mes: mesMais(HOJE, -1), valor: 1020 }] }),               /* +2%: troca sozinho */
      dv('dS', '3333', 700, { atualizadoEm: velho, historico: [{ data: velho, saldo: 28000, pctPago: 20, fonte: 'manual' }] })] };   /* CA-11 */
  const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: 'block' });
  await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
  await ctx.addInitScript((t) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('investifyme.dados.v1', t); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); sessionStorage.setItem('s', '1'); } }, JSON.stringify(local));
  const p = await ctx.newPage(); p.erros = []; p.on('pageerror', (e) => p.erros.push(String(e)));
  await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && window.Dividas);
  await p.waitForTimeout(300);
  const st = () => p.evaluate(() => Dividas.lista().map((d) => d.id + '=' + d.parcela).join(' '));
  ok(/dQ=1020/.test(await st()) && /dP=1000/.test(await st()), 'RN-7c: até 3% (1.000 → 1.020) o app usa a parcela mais recente sozinho; com 5% espera a resposta: ' + await st());
  const inb = () => p.evaluate(() => { I18n.atual = 'pt'; ST.config.assistOne = false; AssistOne.aplicar(); abrirInbox(); return [...document.querySelectorAll('#genBody .dv-pq')].map((x) => x.textContent.replace(/\s+/g, ' ')); });
  const a = await inb();
  ok(a.some((x) => /A parcela do consórcio 1111\/7 mudou de R\$\s1\.000,00 para R\$\s1\.050,00 \(\+5%\)\. Usar o valor novo na previsão\?/.test(x) && /Usar/.test(x) && /Manter o anterior/.test(x)),
    'CA-10: ' + (a.find((x) => /1111/.test(x)) || '(nada)'));
  ok(a.some((x) => /A parcela de 3333\/7 continua R\$\s700,00\?/.test(x) && /Sim, continua/.test(x) && /Mudou/.test(x)), 'CA-11: ' + (a.find((x) => /3333/.test(x)) || '(nada)'));
  ok(a.length === 2, 'só as duas perguntas (a de 2% não pergunta)');
  ok(await p.evaluate(() => { const g = document.querySelector('#genBody [data-inbgrupo="dividas"]'); return !!g && /Dívidas e parcelas/.test(g.textContent) && !/Só informação/.test(g.textContent) && g.querySelectorAll('.dv-pq').length === 2; }), 'as perguntas ficam no grupo de ação "💳 Dívidas e parcelas", não no "Só informação"');
  await p.click('#genBody [data-acao="dv-p-usar"][data-id="dP"]');
  ok(/dP=1050/.test(await st()) && !(await inb()).some((x) => /1111/.test(x)), '"Usar": a previsão passa a usar 1.050 e a pergunta some');
  await p.click('#genBody [data-acao="dv-p-continua"][data-id="dS"]');
  ok(!(await inb()).some((x) => /3333/.test(x)), '"Sim, continua": a pergunta some (por mais 6 meses)');
  /* "Manter o anterior" */
  await p.evaluate((m) => { const d = Dividas.lista().find((x) => x.id === 'dQ'); d.pagas.push({ mes: m, valor: 1200 }); }, HOJE.slice(0, 7));
  ok((await inb()).some((x) => /2222\/7 mudou de R\$\s1\.020,00 para R\$\s1\.200,00/.test(x)), 'uma parcela nova com +17,6% pergunta de novo');
  await p.click('#genBody [data-acao="dv-p-manter"][data-id="dQ"]');
  ok(/dQ=1020/.test(await st()) && !(await inb()).some((x) => /2222/.test(x)), '"Manter o anterior": fica 1.020 e não pergunta de novo pela mesma parcela');
  const en = await p.evaluate(() => { I18n.atual = 'en'; const d = Dividas.lista().find((x) => x.id === 'dQ'); d.pagas.push({ mes: '2099-01', valor: 1500 }); return Dividas.perguntasParcela().length; });
  ok(en === 1, 'a pergunta volta quando chega outra parcela diferente');
  ok(p.erros.length === 0, 'sem erro de página' + (p.erros.length ? ': ' + p.erros.join(' | ') : ''));
  await ctx.close();
}

(async () => {
  const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  try {
    for (const vp of [{ width: 1366, height: 900 }, { width: 390, height: 844 }, { width: 360, height: 780 }]) {
      console.log('\n=== Carteira em três partes · ' + vp.width + ' px');
      const { ctx, p } = await abrir(b, BASE, vp);
      const a = await ler(p);
      ok(a.abas.length === 3 && /Investimentos.*35\.000,00/.test(a.abas[0].txt) && /Bens.*300\.000,00/.test(a.abas[1].txt) && /Dívidas.*−R\$\s30\.000,00/.test(a.abas[2].txt),
        'CA-1: "Investimentos · Bens · Dívidas" com os totais (35.000 · 300.000 · −30.000): ' + JSON.stringify(a.abas.map((x) => x.txt)));
      ok(a.abas[0].on && a.tabela && a.novo && !a.bens && !a.divs, 'CA-1: abre em Investimentos, com a tabela de hoje e "+ Novo investimento", sem o cartão de bens');
      ok(/Patrimônio bruto R\$\s335\.000,00 \(investimentos \+ bens\) · 💳 Dívidas R\$\s30\.000,00 \(à parte, não descontadas\)/.test(a.linha), 'CA-3: ' + a.linha);
      ok(!a.sai, 'as três partes cabem na largura da tela');
      ok(!a.cortado.length, 'nenhum nome nem total cortado com "…"' + (a.cortado.length ? ': ' + a.cortado.join(' | ') : ''));
      /* o total sempre inteiro, também com números grandes (milhões) */
      const g = await p.evaluate(() => { const d = Dividas.lista()[0], s0 = d.saldo, h0 = d.historico; d.saldo = 1298500.55; d.historico = [{ data: hojeISO(), saldo: 1298500.55, pctPago: 25 }]; render();
        const v = document.querySelector('#view-carteira') || document.body, c = [...v.querySelectorAll('.cp-parte .cp-nome, .cp-parte .cp-total')].filter((x) => x.scrollWidth > x.clientWidth + 1).map((x) => x.textContent),
          t = (v.querySelectorAll('.cp-parte .cp-total')[2] || {}).textContent || '', fora = [...v.querySelectorAll('.cp-parte')].some((x) => x.getBoundingClientRect().right > innerWidth + 1);
        d.saldo = s0; d.historico = h0; render(); return { c, t, fora }; });
      ok(!g.c.length && !g.fora && /1\.298\.500,55/.test(g.t), 'um total de milhões (' + g.t + ') também cabe inteiro' + (g.c.length ? ': ' + g.c.join(' | ') : ''));
      await p.click('.cp-parte[data-parte="bens"]');
      const bn = await ler(p);
      ok(bn.abas[1].on && bn.bens && bn.item && !bn.tabela && /Patrimônio bruto R\$\s335\.000,00/.test(bn.linha), 'CA-2: em Bens, o cartão "Imóveis, carro e outros bens" com "+ Item", e a mesma linha do patrimônio');
      await p.click('.cp-parte[data-parte="dividas"]');
      const dv = await ler(p);
      ok(dv.abas[2].on && dv.divs && !dv.bens && /Consórcio Exemplo/.test(dv.dvBot) && /À parte do patrimônio, não descontadas/.test(dv.dvBot), 'CA-2: em Dívidas, o cartão das dívidas (e o texto: à parte, não descontadas)');
      await p.evaluate(() => { irPara('painel'); render(); irPara('carteira'); render(); });
      ok((await ler(p)).abas[2].on, 'CA-2: volto à Carteira e ela abre na última parte (Dívidas)');
      await p.reload(); await p.waitForFunction(() => window.CarteiraPartes && Store.estado);
      await p.evaluate(() => { I18n.atual = 'pt'; abrirApp('investify'); irPara('carteira'); render(); });
      ok((await ler(p)).abas[2].on && await p.evaluate(() => localStorage.getItem('moneytrio.carteira.parte')) === 'dividas', 'a escolha fica guardada no aparelho (depois de recarregar)');
      if (vp.width === 1366) {
        for (const [lg, re] of [['en', /Investments.*Assets.*Debts/], ['es', /Inversiones.*Bienes.*Deudas/]]) {
          await p.evaluate((l) => { I18n.atual = l; render(); }, lg);
          const x = await ler(p);
          ok(re.test(x.abas.map((y) => y.txt).join(' ')) && (lg === 'en' ? /Gross net worth/ : /Patrimonio bruto/).test(x.linha), lg.toUpperCase() + ': ' + x.abas.map((y) => y.txt).join(' · ') + ' | ' + x.linha);
        }
        await p.evaluate(() => { I18n.atual = 'pt'; Escopo.soCasa = () => true; render(); });
        const c = await ler(p);
        ok(c.abas.length === 0 && !c.divs && !c.linha && c.tabela, 'CA-8: visão da casa sem as partes e sem dívidas; a Carteira como antes (os bens são do cofre reservado: na casa não vêm)');
      }
      ok(p.erros.length === 0, 'sem erro de página' + (p.erros.length ? ': ' + p.erros.join(' | ') : ''));
      await ctx.close();
    }
    await parteB(b, BASE);
    await parteC(b, BASE);
    await parteD(b, BASE);
  } finally { await b.close(); srv.close(); }
  console.log('\n' + oks + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})();

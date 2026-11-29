/* =====================================================================
   teste/teste-3152-carteira.js — 3.152: a Carteira em três partes, bruto × líquido e as parcelas das dívidas
   (ficha docs/specs/carteira.md). Dados FICTÍCIOS (nomes e valores inventados).
   Parte A (RN-1 a RN-5, RN-8): CA-1 três partes com os totais, abre em Investimentos, sem o cartão de bens; CA-2 Bens e Dívidas
   com os botões de cada um, a última parte fica lembrada; CA-3 a linha "Patrimônio bruto" = investimentos + bens, dívidas à parte;
   CA-8 visão da casa sem as partes. Em PT, EN e ES; no computador (1366) e no celular (390, nada sai da tela).
   Parte B (RN-6, RN-6a): CA-4 o patrimônio mês a mês é o bruto (igual ao "Patrimônio de hoje"); "Líquido" tira a dívida de cada mês;
   o remontado das contas não desconta mais a dívida; também no "Evolução do patrimônio" do Painel do InvestifyONE; CA-5 sem dívida,
   sem o botão.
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
    sai: [...v.querySelectorAll('.cp-parte')].some((x) => { const r = x.getBoundingClientRect(); return r.right > innerWidth + 1 || r.left < -1; }) };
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

(async () => {
  const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  try {
    for (const vp of [{ width: 1366, height: 900 }, { width: 390, height: 844 }]) {
      console.log('\n=== Carteira em três partes · ' + vp.width + ' px');
      const { ctx, p } = await abrir(b, BASE, vp);
      const a = await ler(p);
      ok(a.abas.length === 3 && /Investimentos.*35\.000,00/.test(a.abas[0].txt) && /Bens.*300\.000,00/.test(a.abas[1].txt) && /Dívidas.*−R\$\s30\.000,00/.test(a.abas[2].txt),
        'CA-1: "Investimentos · Bens · Dívidas" com os totais (35.000 · 300.000 · −30.000): ' + JSON.stringify(a.abas.map((x) => x.txt)));
      ok(a.abas[0].on && a.tabela && a.novo && !a.bens && !a.divs, 'CA-1: abre em Investimentos, com a tabela de hoje e "+ Novo investimento", sem o cartão de bens');
      ok(/Patrimônio bruto R\$\s335\.000,00 \(investimentos \+ bens\) · 💳 Dívidas R\$\s30\.000,00 \(à parte, não descontadas\)/.test(a.linha), 'CA-3: ' + a.linha);
      ok(!a.sai, 'as três partes cabem na largura da tela');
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
  } finally { await b.close(); srv.close(); }
  console.log('\n' + oks + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})();

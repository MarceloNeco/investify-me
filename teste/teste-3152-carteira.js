/* =====================================================================
   teste/teste-3152-carteira.js — 3.152: a Carteira em três partes, bruto × líquido e as parcelas das dívidas
   (ficha docs/specs/carteira.md). Dados FICTÍCIOS (nomes e valores inventados).
   Parte A (RN-1 a RN-5, RN-8): CA-1 três partes com os totais, abre em Investimentos, sem o cartão de bens; CA-2 Bens e Dívidas
   com os botões de cada um, a última parte fica lembrada; CA-3 a linha "Patrimônio bruto" = investimentos + bens, dívidas à parte;
   CA-8 visão da casa sem as partes. Em PT, EN e ES; no computador (1366) e no celular (390, nada sai da tela).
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
  } finally { await b.close(); srv.close(); }
  console.log('\n' + oks + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})();

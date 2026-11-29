/* =====================================================================
   teste/teste-31511-datas.js — a data SEMPRE com o mês em 3 letras (dono, 29/Nov/2026): "01/Nov/2026" (ES "01/Nov/2026" com os
   meses em espanhol; EN "Nov 01, 2026"). Procura data com mês em número (01/11, 01/11/2026) no texto à vista das telas principais,
   com as duas famílias das personas, em PT, EN e ES. Os campos de data mostram o mês em letras e aceitam 01/11/2026, 1/11 e 01112026.
   Uso: node teste/teste-31511-datas.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const F = require('./personas/familias.js');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
const agora = new Date(), HOJE = new Date(agora.getTime() - agora.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const TELAS = [['budget', 'b-painel'], ['budget', 'b-lanc'], ['budget', 'b-custos'], ['investify', 'i-painel'], ['investify', 'carteira'], ['tax', 't-declaracoes'], ['inbox', ''], ['dec', '']];

(async () => {
  const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  try {
    for (const fam of [F.exemplo(HOJE), F.smith(HOJE)]) {
      console.log('\n=== ' + fam.nome);
      const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: 'block' });
      await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
      await ctx.addInitScript((t) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('investifyme.dados.v1', t); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); sessionStorage.setItem('s', '1'); } }, JSON.stringify(fam.local));
      const p = await ctx.newPage(); p.erros = []; p.on('pageerror', (e) => p.erros.push(String(e)));
      await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && window.Comprovantes && window.ReciboExterior);
      await p.evaluate((fm) => { ST.config.assistOne = false; AssistOne.aplicar(); fm.recibos.concat(fm.consorcios).forEach((x) => Comprovantes.receber(x));
        Comprovantes.receber({ id: 'evid-irpf-' + fm.exercicio, tipo: 'comprovante', subtipo: 'declaracao_ir', loja: 'Receita Federal', descricao: 'Declaração', declaracao: Object.assign(IrpfDec.ler(fm.dec), { titular_primeiro_nome: fm.declarante }) }); }, fam);
      for (const L of ['pt', 'en', 'es']) {
        const achados = await p.evaluate(([L, telas]) => {
          I18n.atual = L; const out = [];
          /* dd/mm ou dd/mm/aaaa (e mm/dd em EN), fora de números de conta, valores e horas */
          const rx = /(^|[^\d\/.,:·-])(\d{1,2})\/(\d{1,2})(\/\d{2,4})?(?![\d\/])/g;
          for (const [app, view] of telas) {
            if (app === 'inbox' || app === 'dec') { if (typeof fechar === 'function') fechar('assetModal'); abrirApp('budget'); abrirInbox(); document.querySelectorAll('#genBody details').forEach((d) => { d.open = true; });
              if (app === 'dec') { const b0 = document.querySelector('#genBody .inb-dec [data-acao="ird-ver"]'); if (b0) b0.click(); document.querySelectorAll('#assetModal details').forEach((d) => { d.open = true; }); } }
            else { if (typeof fechar === 'function') fechar('genModal'); abrirApp(app); if (view) irPara(view); render(); }
            const raiz = app === 'inbox' ? document.getElementById('genModal') : app === 'dec' ? document.getElementById('assetModal') : document.querySelector('.view:not(.hidden)') || document.body;
            const txt = (raiz.innerText || '') + ' ' + [...raiz.querySelectorAll('input')].filter((i) => i.offsetParent && /Txt$/.test(i.id)).map((i) => i.value).join(' ');
            let m; while ((m = rx.exec(txt))) { const d = +m[2], mm = +m[3]; if (d >= 1 && d <= 31 && mm >= 1 && mm <= 12) out.push(app + '/' + view + ': "' + txt.slice(Math.max(0, m.index - 25), m.index + m[0].length + 10).replace(/\s+/g, ' ') + '"'); }
          }
          if (typeof fechar === 'function') fechar('genModal');
          return out;
        }, [L, TELAS]);
        ok(achados.length === 0, L + ': nenhuma data com o mês em número nas telas principais' + (achados.length ? ': ' + achados.slice(0, 8).join(' | ') : ''));
      }
      ok(p.erros.length === 0, 'sem erro de página' + (p.erros.length ? ': ' + p.erros.join(' | ') : ''));
      await ctx.close();
    }
  } finally { await b.close(); srv.close(); }
  console.log('\n' + oks + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})();

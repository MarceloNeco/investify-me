/* =====================================================================
   teste/teste-31511-celular.js — "nada sai da tela" no celular e no tablet (dono, 29/Nov/2026: o celular é tão importante quanto
   o computador). Com a Família Exemplo e a Família Smith das personas, em 390×844 (iPhone), 360×800 (Android) e 768×1024 (tablet),
   nos 3 temas, as telas mudadas na versão consolidada: Painel do BudgetONE (saldo previsto), Lançamentos, Contas fixas, Painel do
   InvestifyONE (dívidas), Configurações (temas), o 📥 aberto e a conferência da declaração.
   Confere: a página não rola para o lado; nada visível passa da borda da tela; no celular, os controles novos têm 44 px de toque;
   os campos de data mostram "01/Nov/2026" sem quebrar.
   Uso: node teste/teste-31511-celular.js   (FOTOS=pasta tira as fotos)
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const F = require('./personas/familias.js');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
const agora = new Date(), HOJE = new Date(agora.getTime() - agora.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const FOTOS = process.env.FOTOS || '';
const TELAS = [['budget', 'b-painel'], ['budget', 'b-lanc'], ['budget', 'b-custos'], ['investify', 'i-painel'], ['budget', 'config'], ['inbox', ''], ['dec', '']];

(async () => {
  const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  try {
    for (const fam of [F.exemplo(HOJE), F.smith(HOJE)]) for (const [w, h] of [[390, 844], [360, 800], [768, 1024]]) for (const tema of (fam.nome === 'Família Exemplo' ? ['dark', 'perola', 'light'] : ['dark'])) {
      const rot = fam.nome + ' · ' + w + ' · ' + tema;
      const ctx = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block', hasTouch: w < 700, isMobile: w < 700 });
      await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
      await ctx.addInitScript((t) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('investifyme.dados.v1', t); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); sessionStorage.setItem('s', '1'); } }, JSON.stringify(Object.assign({}, fam.local, { tema, config: { temaEscolhido: true } })));
      const p = await ctx.newPage(); p.erros = []; p.on('pageerror', (e) => p.erros.push(String(e)));
      await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && window.Comprovantes && window.IrpfDec);
      await p.evaluate((fm) => { I18n.atual = 'pt'; ST.config.assistOne = false; AssistOne.aplicar(); fm.recibos.concat(fm.consorcios).forEach((x) => Comprovantes.receber(x));
        Comprovantes.receber({ id: 'evid-irpf-' + fm.exercicio, tipo: 'comprovante', subtipo: 'declaracao_ir', loja: 'Receita Federal', descricao: 'Declaração', declaracao: Object.assign(IrpfDec.ler(fm.dec), { titular_primeiro_nome: fm.declarante }) }); }, fam);
      const ruins = [];
      for (const [app, view] of TELAS) {
        const r = await p.evaluate(([app, view]) => {
          ['genModal', 'assetModal'].forEach((m) => { if (document.getElementById(m) && !document.getElementById(m).classList.contains('hidden')) fechar(m); });
          if (app === 'inbox' || app === 'dec') { abrirApp('budget'); abrirInbox(); document.querySelectorAll('#genBody details').forEach((d) => { d.open = true; }); if (app === 'dec') { const b0 = document.querySelector('#genBody .inb-dec [data-acao="ird-ver"]'); if (b0) b0.click(); } }
          else { abrirApp(app); irPara(view); render(); }
          return new Promise((ok2) => setTimeout(() => {
            const W = innerWidth, raiz = app === 'inbox' ? document.getElementById('genModal') : app === 'dec' ? document.getElementById('assetModal') : document.querySelector('.view:not(.hidden)');
            const fora = [];
            if (raiz) raiz.querySelectorAll('button, a, input, select, label, .card, .inb-item, td, th, p, span, b').forEach((e) => {
              const q = e.getBoundingClientRect(); if (!q.width || !q.height || getComputedStyle(e).visibility === 'hidden') return;
              let a = e.parentElement, cortado = false; while (a && a !== document.body) { const cs = getComputedStyle(a); if (/(auto|scroll|hidden|clip)/.test(cs.overflowX)) { const ar = a.getBoundingClientRect(); if (ar.right <= W + 1 && ar.left >= -1) { cortado = true; break; } } a = a.parentElement; }
              if (!cortado && (q.right > W + 2 || q.left < -2)) fora.push((e.tagName + '.' + (e.className || '').toString().split(' ')[0] + ' "' + (e.textContent || '').trim().slice(0, 30) + '" ' + Math.round(q.left) + '–' + Math.round(q.right)));
            });
            const toque = W < 700 && raiz ? [...raiz.querySelectorAll('.bf-item, .jf-pergunta .btn, select.sp-sai, #inbOrdem, .dec-indice .dec-ir')].filter((e) => { const q = e.getBoundingClientRect(); return q.height && q.height < 43.5; }).map((e) => e.className + ' ' + Math.round(e.getBoundingClientRect().height)) : [];
            const datas = [...document.querySelectorAll('.view:not(.hidden) .cdt-in, #assetModal .cdt-in')].filter((i) => i.offsetParent && i.value && (i.scrollWidth > i.clientWidth + 1 || /^\d{2}\/\d{2}/.test(i.value))).map((i) => i.id + '=' + i.value);
            ok2({ sw: document.documentElement.scrollWidth, W, fora: fora.slice(0, 4), toque: toque.slice(0, 4), datas });
          }, 250));
        }, [app, view]);
        if (r.sw > r.W + 1 || r.fora.length || r.toque.length || r.datas.length) ruins.push((app + '/' + view) + ' ' + JSON.stringify(r));
        if (FOTOS && fam.nome === 'Família Exemplo') await p.screenshot({ path: FOTOS + '/cel-' + (view || app) + '-' + tema + '-' + w + '.png' });
      }
      ok(ruins.length === 0, rot + ': nada sai da tela, toque de 44 px, datas com o mês em letras' + (ruins.length ? ': ' + ruins.join(' || ').slice(0, 900) : ''));
      ok(p.erros.length === 0, rot + ': sem erro de página' + (p.erros.length ? ': ' + p.erros.join(' | ').slice(0, 300) : ''));
      await ctx.close();
    }
  } finally { await b.close(); srv.close(); }
  console.log('\n' + oks + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})();

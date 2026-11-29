/* =====================================================================
   teste/teste-3148-tema.js — 3.148 (dono, na ficha docs/specs/tema.md): o tema de quem nunca escolheu segue o do APARELHO
   (claro → Pérola, escuro ou sem informação → Joia); a escolha da pessoa vale acima; quem tinha escolhido o claro antes da 3.148
   conta como escolha (o escuro antigo era só o padrão). E o interruptor do fundo: Configurações → Tema → "Tema animado"
   (EN "Animated theme", ES "Tema animado"), sem a expressão antiga. Uso: node teste/teste-3148-tema.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };

(async () => {
  const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': TIPOS[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  /* "sem informação": navegador que não responde a prefers-color-scheme (o Chromium trata "no-preference" como claro) */
  const abrir = async (aparelho, estado) => {
    const ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 1366, height: 800 }, colorScheme: aparelho === 'sem' ? 'light' : aparelho });
    if (aparelho === 'sem') await ctx.addInitScript(() => { const mm = window.matchMedia.bind(window);
      window.matchMedia = (q) => /prefers-color-scheme/.test(q) ? { matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} } : mm(q); });
    await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
    await ctx.addInitScript((t) => { localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto');
      if (t && !sessionStorage.getItem('ja')) { localStorage.setItem('investifyme.dados.v1', t); sessionStorage.setItem('ja', '1'); } }, estado ? JSON.stringify(estado) : null);
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', (e) => p.__e.push(String(e)));
    await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && window.FundoAnimado && FundoAnimado.pronto());
    return { ctx, p };
  };
  const tema = (p) => p.evaluate(() => document.documentElement.getAttribute('data-theme') + '|' + FundoAnimado.cena().split('-')[0]);
  const BASE_ESTADO = { v: 1, config: { fitaLigada: false }, posicoes: [], recorrentes: [], cartoes: [], gastos: [] };
  try {
    console.log('1) quem nunca escolheu segue o aparelho');
    for (const [ap, esp, nome] of [['light', 'light|pearl', 'aparelho claro → Pérola'], ['dark', 'dark|dark', 'aparelho escuro → Joia'], ['sem', 'dark|dark', 'aparelho sem informação → Joia (escuro)']]) {
      const { ctx, p } = await abrir(ap, null);
      ok((await tema(p)) === esp, nome + ' (' + (await tema(p)) + ')');
      ok(p.__e.length === 0, nome + ': sem erro de página');
      await ctx.close();
    }
    console.log('2) a escolha da pessoa vale acima do aparelho');
    {
      const { ctx, p } = await abrir('light', Object.assign({}, BASE_ESTADO, { tema: 'dark', config: { temaEscolhido: true } }));
      ok((await tema(p)) === 'dark|dark', 'escolheu o escuro, aparelho claro → continua escuro');
      await ctx.close();
    }
    {
      const { ctx, p } = await abrir('dark', Object.assign({}, BASE_ESTADO, { tema: 'light' }));
      ok((await tema(p)) === 'light|pearl', 'antes da 3.148 tinha escolhido o claro (sem a marca nova), aparelho escuro → continua Pérola');
      ok(await p.evaluate(() => ST.config.temaEscolhido === true), '… e isso passa a contar como escolha');
      await ctx.close();
    }
    {
      const { ctx, p } = await abrir('light', Object.assign({}, BASE_ESTADO, { tema: 'dark' }));
      ok((await tema(p)) === 'light|pearl', 'antes da 3.148 estava no escuro padrão (nunca escolheu), aparelho claro → segue o aparelho (Pérola)');
      await p.emulateMedia({ colorScheme: 'dark' }); await p.waitForTimeout(300);
      ok((await tema(p)) === 'dark|dark', 'o aparelho muda para escuro com o app aberto → o app acompanha');
      /* a pessoa escolhe pelo menu 👤 → "Tema claro" */
      await p.evaluate(() => acaoPerfil('tema'));
      await p.emulateMedia({ colorScheme: 'dark' }); await p.waitForTimeout(200);
      ok((await tema(p)) === 'light|pearl', 'escolheu o claro → fica claro mesmo com o aparelho escuro');
      await p.reload(); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && window.FundoAnimado && FundoAnimado.pronto());
      ok((await tema(p)) === 'light|pearl', 'a escolha fica guardada (depois de abrir de novo)');
      await ctx.close();
    }
    console.log('3) o interruptor do fundo: Configurações → Tema → "Tema animado"');
    for (const [L, rot, liga] of [['pt', 'Tema animado', 'Ligado'], ['en', 'Animated theme', 'On'], ['es', 'Tema animado', 'Activado']]) {
      const { ctx, p } = await abrir('dark', BASE_ESTADO);
      const r = await p.evaluate((L) => { I18n.atual = L; ST.config.assistOne = false; AssistOne.aplicar(); abrirApp('budget'); irPara('config'); cfgSecao = 'todos'; render();
        const sel = document.getElementById('cFundo'), campo = sel && (sel.closest('label, .campo, .fgrid > div') || sel.parentElement), t = document.getElementById('cTema');
        const txt = document.querySelector('.view:not(.hidden)').textContent;
        return { tem: !!sel, rotulo: campo ? campo.textContent : '', opc: sel ? [...sel.options].map((o) => o.textContent).join('/') : '', depoisDoTema: !!(t && sel && (t.compareDocumentPosition(sel) & Node.DOCUMENT_POSITION_FOLLOWING)), velho: /decorativ|Decorative/i.test(txt) };
      }, L);
      ok(r.tem && r.rotulo.indexOf(rot) >= 0 && r.opc.indexOf(liga) >= 0 && r.depoisDoTema && !r.velho, L.toUpperCase() + ': "' + rot + '" (' + r.opc + ') logo depois do Tema, e sem a expressão antiga');
      await p.evaluate(() => { const s = document.getElementById('cFundo'); s.value = 'nao'; s.dispatchEvent(new Event('change', { bubbles: true })); });
      ok(await p.evaluate(() => ST.fundo === false && document.querySelectorAll('.mt-bg').length === 0), L.toUpperCase() + ': Desligado → sem cena');
      await ctx.close();
    }
  } catch (e) { falhas++; console.log('  ✗ ERRO: ' + (e && e.stack || e)); }
  await b.close(); srv.close();
  console.log('\n' + oks + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})();

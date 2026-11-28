/* =====================================================================
   teste/teste-portao-fundo.js — as telas do portão (nuvem: entrar, digital, PIN, bloqueado…; e a tela de senha antiga #lockScreen)
   3.72: mostravam a mesma imagem de fundo do app. 3.148 (pedido do dono na ficha docs/specs/fundo-animado.md, RN-14): mostram o
   FUNDO ANIMADO, a mesma cena do app (modulos/fundo-animado.js), que muda para dentro delas enquanto estão abertas, com as mesmas
   regras: Joia/Pérola, versão leve até 700 px, parada com menos movimento, sem cena com "Fundo decorativo: Desligado"; o cartão
   continua quase opaco e recebe o toque; as peças só entram depois que a primeira tela já apareceu. Fotos em /tmp/portao-fundo-*.png.
   Uso: node teste/teste-portao-fundo.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };

(async () => {
  const css = fs.readFileSync(path.join(RAIZ, 'estilo.css'), 'utf8');
  ok(!/data:image\/webp;base64/.test(css), 'a imagem de fundo antiga saiu do estilo.css (3.148: o fundo é a cena animada)');
  const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  try {
    for (const tema of ['dark', 'light']) for (const [w, h] of [[1366, 800], [390, 844]]) {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block' });
      await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
      await ctx.addInitScript(() => { localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); });
      const p = await ctx.newPage(); const erros = []; p.on('pageerror', (e) => erros.push(String(e)));
      await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && window.MoneyNuvem && MoneyNuvem._teste && window.FundoAnimado && FundoAnimado.pronto());
      const nome = tema + ' ' + w, cena = (tema === 'light' ? 'pearl' : 'dark') + '-' + (w <= 700 ? 'mob' : 'desk');
      const ordem = await p.evaluate(() => { const f = performance.getEntriesByName('first-contentful-paint')[0]; return { fcp: f ? Math.round(f.startTime) : -1, pronto: FundoAnimado.prontoEm }; });
      ok(ordem.fcp > 0 && ordem.pronto > ordem.fcp, nome + ': as peças da cena só entram depois que a primeira tela aparece (primeira pintura ' + ordem.fcp + ' ms, cena ' + ordem.pronto + ' ms)');
      const abriuEm = await p.evaluate((t) => { ST.tema = t; aplicarTema(); const a = performance.now(); MoneyNuvem._teste.Portao.mensagem('MoneyTRIO bloqueado', 'Você continua conectado. Só falta desbloquear.', [['OK', function () {}]]); return a; }, tema);
      await p.waitForFunction(() => FundoAnimado.pronto() && !!document.querySelector('#nvPortao .mt-bg .mt-scene'), null, { timeout: 5000 });
      const entrou = await p.evaluate(() => FundoAnimado.prontoEm);
      ok(entrou > abriuEm, nome + ': ao abrir a tela do portão, as peças entram de novo só depois que ela aparece (' + Math.round(entrou - abriuEm) + ' ms depois)');
      const r = await p.evaluate(() => {
        const el = document.getElementById('nvPortao'), bg = document.querySelector('.mt-bg'), card = el.querySelector('.nv-card'), q = card.getBoundingClientRect();
        const topo = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
        return { dentro: !!bg && bg.parentNode === el, n: document.querySelectorAll('.mt-bg').length, cena: FundoAnimado.cena(), anim: bg ? bg.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length : 0,
          cb: getComputedStyle(card).backgroundColor, toque: !!topo && card.contains(topo), aria: bg && bg.getAttribute('aria-hidden') };
      });
      ok(r.dentro && r.n === 1 && r.cena === cena && r.aria === 'true', nome + ': a tela do portão mostra a cena (' + r.cena + ') atrás do cartão, uma só, aria-hidden');
      ok(r.anim > 5, nome + ': e ela mexe (' + r.anim + ' animações rodando)');
      const alfa = Number((/rgba?\([^)]*,\s*([\d.]+)\)$/.exec(r.cb) || [0, 1])[1]);
      ok(alfa >= 0.85 && r.toque, nome + ': o cartão continua quase opaco (' + r.cb + ') e recebe o toque');
      await p.screenshot({ path: '/tmp/portao-fundo-' + w + '-' + tema + '.png' });
      const fecha = await p.evaluate(() => { MoneyNuvem._teste.Tela && MoneyNuvem._teste.Tela.fechar ? MoneyNuvem._teste.Tela.fechar() : document.getElementById('nvPortao').remove(); return new Promise((ok) => setTimeout(() => ok(document.querySelector('.mt-bg').parentNode === document.body), 50)); });
      ok(fecha, nome + ': fechou a tela do portão → a cena volta para trás do app');
      const lk = await p.evaluate(() => new Promise((ok) => { const l = document.getElementById('lockScreen'); l.classList.remove('hidden');
        setTimeout(() => { const a = document.querySelector('.mt-bg').parentNode === l; l.classList.add('hidden'); setTimeout(() => ok(a && document.querySelector('.mt-bg').parentNode === document.body), 50); }, 50); }));
      ok(lk, nome + ': a tela de senha antiga (#lockScreen) também: a cena entra nela e volta ao fechar');
      await p.emulateMedia({ reducedMotion: 'reduce' });
      const parado = await p.evaluate(() => { MoneyNuvem._teste.Portao.mensagem('MoneyTRIO bloqueado', 'x', [['OK', function () {}]]);
        return new Promise((ok) => setTimeout(() => ok(document.querySelector('.mt-bg').parentNode === document.getElementById('nvPortao') && document.querySelector('.mt-bg').getAnimations({ subtree: true }).length === 0), 50)); });
      ok(parado, nome + ': aparelho com "menos movimento": no portão a cena fica parada');
      await p.emulateMedia({ reducedMotion: 'no-preference' });
      const sf = await p.evaluate(() => { document.documentElement.classList.add('sem-fundo'); return new Promise((ok) => setTimeout(() => ok(document.querySelectorAll('.mt-bg').length), 50)); });
      ok(sf === 0, nome + ': com "Fundo decorativo: Desligado", a tela do portão fica sem cena');
      ok(erros.length === 0, nome + ': sem erro de página' + (erros.length ? ': ' + erros[0] : ''));
      await ctx.close();
    }
  } catch (e) { falhas++; console.log('  ✗ ERRO: ' + (e && e.stack || e)); }
  await b.close(); srv.close();
  console.log('\n' + oks + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})();

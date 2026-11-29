/* =====================================================================
   teste/teste-31511-temas.js — 3.151.1 (dono, ficha docs/specs/tema.md): TRÊS temas — Escuro · Pérola · Claro
   ---------------------------------------------------------------------
   Confere: aparelho claro → Pérola (data-theme="light" + data-tom="perola"); aparelho escuro → Escuro; quem já tinha escolhido o
   claro continua no Claro (cartões brancos, sem data-tom); o Pérola com as camadas (cartão #F7F0E0, campos #EEE4CC, borda
   #DDD0B0, menu em champanhe e o item ativo dourado #8F6A1F, campo em edição branco com borda dourada); o menu 👤 com as três
   opções; Configurações → Tema com as três, em PT/EN/ES; a escolha fica guardada. Dados fictícios.
   Uso: node teste/teste-31511-temas.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const BASE_ESTADO = { v: 1, config: { fitaLigada: false }, posicoes: [], recorrentes: [], cartoes: [], gastos: [] };

(async () => {
  const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': TIPOS[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  const abrir = async (aparelho, estado) => {
    const ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 1366, height: 800 }, colorScheme: aparelho });
    await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
    await ctx.addInitScript((t) => { localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto');
      if (t && !sessionStorage.getItem('ja')) { localStorage.setItem('investifyme.dados.v1', t); sessionStorage.setItem('ja', '1'); } }, estado ? JSON.stringify(estado) : null);
    const p = await ctx.newPage(); p.__e = []; p.on('pageerror', (e) => p.__e.push(String(e)));
    await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && window.FundoAnimado && FundoAnimado.pronto());
    await p.evaluate(() => { ST.config.assistOne = false; AssistOne.aplicar(); });
    return { ctx, p };
  };
  const tema = (p) => p.evaluate(() => ST.tema + '|' + document.documentElement.getAttribute('data-theme') + '|' + (document.documentElement.getAttribute('data-tom') || ''));
  try {
    console.log('1) quem nunca escolheu segue o aparelho; quem escolheu o claro continua no Claro');
    { const { ctx, p } = await abrir('light', null); ok((await tema(p)) === 'perola|light|perola', 'aparelho claro → Pérola: ' + (await tema(p))); await ctx.close(); }
    { const { ctx, p } = await abrir('dark', null); ok((await tema(p)) === 'dark|dark|', 'aparelho escuro → Escuro: ' + (await tema(p))); await ctx.close(); }
    { const { ctx, p } = await abrir('light', Object.assign({}, BASE_ESTADO, { tema: 'light', config: { temaEscolhido: true } }));
      ok((await tema(p)) === 'light|light|', 'já tinha escolhido o claro → continua no Claro (cartões brancos): ' + (await tema(p)));
      ok(await p.evaluate(() => /255, 255, 255/.test(getComputedStyle(document.documentElement).getPropertyValue('--card')) || getComputedStyle(document.documentElement).getPropertyValue('--card').indexOf('255,255,255') >= 0), 'o Claro tem o cartão branco de sempre');
      await ctx.close(); }
    { const { ctx, p } = await abrir('dark', Object.assign({}, BASE_ESTADO, { tema: 'light' }));
      ok((await tema(p)) === 'light|light|', 'antes da 3.148 tinha escolhido o claro (sem a marca) → Claro: ' + (await tema(p))); await ctx.close(); }

    console.log('2) as camadas do Pérola');
    { const { ctx, p } = await abrir('light', null);
      const c = await p.evaluate(() => { abrirApp('budget'); irPara('b-painel'); render();
        const css = (sel, prop) => { const e = document.querySelector(sel); return e ? getComputedStyle(e)[prop] : ''; }, v = (k) => getComputedStyle(document.documentElement).getPropertyValue(k).trim();
        const inp = document.createElement('input'); document.querySelector('.view:not(.hidden)').appendChild(inp); const antes = getComputedStyle(inp).backgroundColor; inp.focus(); const foco = getComputedStyle(inp).backgroundColor, borda = getComputedStyle(inp).borderTopColor; inp.remove();
        return { card: v('--card'), campo: antes, foco, borda, linha: v('--line'), side: css('.sidenav', 'backgroundColor'), ativo: css('.nav-item.active', 'backgroundColor'), ativoCor: css('.nav-item.active', 'color') }; });
      ok(c.card.toUpperCase() === '#F7F0E0' && c.linha.toUpperCase() === '#DDD0B0', 'cartão #F7F0E0 e borda #DDD0B0: ' + c.card + ' / ' + c.linha);
      ok(c.campo === 'rgb(238, 228, 204)', 'campo #EEE4CC: ' + c.campo);
      ok(c.foco === 'rgb(255, 255, 255)' && c.borda === 'rgb(143, 106, 31)', 'o campo em edição é o destaque: branco com a borda dourada: ' + c.foco + ' / ' + c.borda);
      ok(c.side === 'rgb(234, 223, 196)' && c.ativo === 'rgb(143, 106, 31)' && c.ativoCor === 'rgb(255, 255, 255)', 'menu lateral champanhe e o item ativo dourado: ' + JSON.stringify(c));
      await ctx.close(); }

    console.log('3) a escolha: menu 👤 e Configurações, em PT/EN/ES');
    { const { ctx, p } = await abrir('dark', null);
      const m = await p.evaluate(() => { const d = document.createElement('div'); d.innerHTML = Verter.html(htmlPerfilMenu()); return [...d.querySelectorAll('[data-perfil^="tema-"]')].map((x) => x.dataset.perfil + ':' + x.textContent.trim()); });
      ok(m.join() === 'tema-dark:🌙 Escuro,tema-perola:🦪 Pérola,tema-light:☀️ Claro', 'menu 👤: ' + m.join(' · '));
      await p.evaluate(() => acaoPerfil('tema-light'));
      ok((await tema(p)) === 'light|light|', 'tocar em Claro no menu → Claro');
      await p.reload(); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && window.FundoAnimado && FundoAnimado.pronto());
      ok((await tema(p)) === 'light|light|', 'a escolha fica guardada (aparelho escuro)');
      for (const [L, esp] of [['pt', 'Escuro/Pérola/Claro'], ['en', 'Dark/Pearl/Light'], ['es', 'Oscuro/Perla/Claro']]) {
        const r = await p.evaluate((L) => { I18n.atual = L; abrirApp('budget'); irPara('config'); cfgSecao = 'todos'; render(); const d = document.createElement('div'); d.innerHTML = Verter.html(htmlPerfilMenu());
          const s = document.getElementById('cTema'); return { opc: s ? [...s.options].map((o) => o.textContent.trim()).join('/') : '', menu: [...d.querySelectorAll('[data-perfil^="tema-"]')].map((x) => x.textContent.replace(/^\S+\s/, '').trim()).join('/') }; }, L);
        ok(r.opc === esp && r.menu === esp, L.toUpperCase() + ': Configurações ' + r.opc + ' · menu ' + r.menu);
      }
      await p.evaluate(() => { I18n.atual = 'pt'; const s = document.getElementById('cTema'); s.value = 'perola'; s.dispatchEvent(new Event('change', { bubbles: true })); });
      ok((await tema(p)) === 'perola|light|perola', 'Configurações → Pérola');
      ok(p.__e.length === 0, 'sem erro de página' + (p.__e.length ? ': ' + p.__e.join(' | ') : ''));
      await ctx.close(); }
  } catch (e) { falhas++; console.log('  ✗ ERRO: ' + (e && e.stack || e)); }
  await b.close(); srv.close();
  console.log('\n' + oks + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})();

/* =====================================================================
   teste/teste-3148-fundo.js — 3.148: o fundo animado (modulos/fundo-animado.js) e o tema claro Pérola. Dados FICTÍCIOS.
   1) Uma cena só na página: a do tema (Joia/Pérola) e do tamanho (até 700 px = a leve do celular); troca com o tema e com o
      tamanho; aria-hidden, sem toque, atrás de tudo; "Tema animado: Desligado" tira a cena.
   2) Só transform e opacity mexem (nada que redesenhe a tela a cada quadro).
   3) Parada com "menos movimento" do aparelho e com "Reduzir animações"; pausada com a aba escondida.
   4) Contraste AA medido nos pixels (o texto contra o que está de verdade atrás dele, com a cena parada) em Início, Lançamentos,
      Carteira, Configurações e 📥, no escuro e no Pérola, em 390 e 1366 px: 4,5 para texto normal e 3 para texto grande.
   Uso: node teste/teste-3148-fundo.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
const LOCAL = { v: 1, config: { fitaLigada: false, temaEscolhido: true }, recorrentes: [], cartoes: [], gastos: [],
  posicoes: [{ id: 'pos1', ticker: 'TESTE11', nome: 'Fundo Exemplo', tipo: 'fii', qtd: 10, pm: 100, data: '2025-01-10' }] };
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const TELAS = [['Início', () => { abrirApp('budget'); mostrarHub(); }], ['Lançamentos', () => { abrirApp('budget'); irPara('b-lanc'); }],
  ['Carteira', () => { abrirApp('investify'); irPara('carteira'); }], ['Configurações', () => { abrirApp('budget'); irPara('config'); }], ['📥', () => { (abrirInbox(), document.querySelectorAll('#genBody details.inb-grupo').forEach((d) => { d.open = true; })); }]];

/* os textos visíveis: o retângulo, a cor e se é texto grande (as letras ficam invisíveis depois, para ver só o que está atrás) */
function textos() {
  const out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  /* o nome MoneyTRIO (logotipo) não entra: a regra de contraste não vale para logotipo (WCAG 1.4.3) */
  const soEmoji = /^[\s\p{Extended_Pictographic}‍️←-⇿•·•▾▸▶◀›‹×✓✗…\-–—|/]*$/u;
  let n;
  while ((n = w.nextNode())) {
    const t = n.textContent; if (!t.trim() || soEmoji.test(t)) continue;
    const el = n.parentElement; if (!el || el.closest('.fv-marca, .hub-marca, b.trio, .mt-bg, [aria-hidden="true"], svg, .sr-only, option, script, style, [disabled], [aria-disabled="true"], .assistone, #assistone, [class*="ao-"]')) continue;
    const fechado = el.closest('details:not([open])'); if (fechado && !el.closest('summary')) continue;   /* o que está dentro de um details fechado não aparece */
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden') continue;
    let op = 1; for (let e = el; e; e = e.parentElement) op *= Number(getComputedStyle(e).opacity);
    if (op < 0.99) continue;   /* o que está de propósito apagado (ex.: dia de outro mês) não é texto para ler */
    /* 3.151: o que está no meio de um aparecer/sumir (ex.: o aviso "Criei N lançamentos…" entrando) não tem a cor final na foto */
    let somindo = false; for (let e = el; e && !somindo; e = e.parentElement) somindo = (e.getAnimations ? e.getAnimations() : []).some((a) => a.playState === 'running' && a.effect && a.effect.getKeyframes().some((k) => 'opacity' in k));
    if (somindo) continue;
    /* só as letras: o emoji continua colorido com o texto invisível e entraria como "fundo" */
    const rects = []; const re = /[^\s\p{Extended_Pictographic}\u200d\ufe0f]+/gu; let m;
    while ((m = re.exec(t))) { const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); rects.push(...r.getClientRects()); }
    /* só a parte que aparece: o que passa da borda de uma caixa que rola (ex.: o fim da lista da 📥) está escondido */
    const caixas = []; for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) { if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(e).overflow)) caixas.push(e.getBoundingClientRect()); }
    rects.forEach((q0) => {
      let q = { left: q0.left, top: q0.top, right: q0.right, bottom: q0.bottom };
      caixas.forEach((c) => { q = { left: Math.max(q.left, c.left), top: Math.max(q.top, c.top), right: Math.min(q.right, c.right), bottom: Math.min(q.bottom, c.bottom) }; });
      q.width = q.right - q.left; q.height = q.bottom - q.top;
      if (q.width * q.height < 0.8 * q0.width * q0.height) return;
      if (q.width < 4 || q.height < 6 || q.bottom < 0 || q.right < 0 || q.top > innerHeight || q.left > innerWidth) return;
      const topo = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, q.left + q.width / 2)), Math.min(innerHeight - 1, Math.max(0, q.top + q.height / 2)));
      if (!topo || !(topo === el || el.contains(topo) || topo.contains(el))) return;   /* coberto por outra coisa */
      /* 3.151: coberto em parte (ex.: o selo fixo "Entrar na nuvem" passa por cima de um canto) também não é texto para medir */
      const meu = (x) => !!x && (x === el || el.contains(x) || x.contains(el));
      if (![[q.left + 1, q.top + 1], [q.right - 1, q.top + 1], [q.left + 1, q.bottom - 1], [q.right - 1, q.bottom - 1]].every(([x, y]) => x < 0 || y < 0 || x >= innerWidth || y >= innerHeight || meu(document.elementFromPoint(x, y)))) return;
      const px = parseFloat(cs.fontSize), peso = Number(cs.fontWeight) || 400;
      out.push({ x: q.left, y: q.top, w: q.width, h: q.height, cor: cs.color, sel: [el, el.parentElement].filter(Boolean).map((e) => e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 3).join('.') : '')).join('<'), grande: px >= 24 || (px >= 18.66 && peso >= 700), txt: t.trim().slice(0, 40) });
    });
  }
  /* transition:none: o botão que anima a cor ainda estaria no meio do caminho na foto */
  const st = document.createElement('style'); st.id = 'semLetra';
  st.textContent = '*{transition:none !important; color:transparent !important; -webkit-text-fill-color:transparent !important; text-shadow:none !important; caret-color:transparent !important} ::placeholder{color:transparent !important}';
  document.head.appendChild(st);
  return out;
}
/* contraste de cada texto contra os pixels atrás dele (o 5º pior por cento, para um tracinho da cena não decidir sozinho) */
async function medir(ctx, png, itens, dpr) {
  const p = await ctx.newPage();
  const r = await p.evaluate(async ([b64, itens, dpr]) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const lum = (r, gg, b) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(gg) + 0.0722 * f(b); };
    return itens.map((it) => {
      const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)/.exec(it.cor); if (!m) return null;
      const lt = lum(+m[1], +m[2], +m[3]);
      const x0 = Math.max(0, Math.floor(it.x * dpr)), y0 = Math.max(0, Math.floor(it.y * dpr)), w = Math.max(1, Math.min(c.width - x0, Math.ceil(it.w * dpr))), h = Math.max(1, Math.min(c.height - y0, Math.ceil(it.h * dpr)));
      const d = g.getImageData(x0, y0, w, h).data, cs = [];
      for (let i = 0; i < d.length; i += 4 * 3) { const lb = lum(d[i], d[i + 1], d[i + 2]); cs.push((Math.max(lt, lb) + 0.05) / (Math.min(lt, lb) + 0.05)); }
      cs.sort((a, b) => a - b);
      const k = Math.floor(cs.length * 0.05); return Object.assign({}, it, { c: cs[k], fundo: (() => { let best = 0, bi = 0; for (let i = 0; i < d.length; i += 12) { const lb = lum(d[i], d[i + 1], d[i + 2]); const cc = (Math.max(lt, lb) + 0.05) / (Math.min(lt, lb) + 0.05); if (Math.abs(cc - cs[k]) < 0.02) { bi = i; break; } } return 'rgb(' + d[bi] + ',' + d[bi + 1] + ',' + d[bi + 2] + ')'; })() });
    }).filter(Boolean);
  }, [png.toString('base64'), itens, dpr]);
  await p.close();
  return r;
}

(async () => {
  const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': TIPOS[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  const abrir = async (w, h, tema, extra) => {
    const ctx = await b.newContext(Object.assign({ viewport: { width: w, height: h }, serviceWorkers: 'block' }, extra || {}));
    await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
    await ctx.addInitScript((t) => { localStorage.setItem('investifyme.dados.v1', t); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); }, JSON.stringify(Object.assign({}, LOCAL, { tema })));
    const p = await ctx.newPage(); p.__erros = []; p.on('pageerror', (e) => p.__erros.push(String(e)));
    await p.clock.setFixedTime(new Date('2026-11-28T12:00:00-03:00'));
    await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && window.FundoAnimado && FundoAnimado.pronto());
    await p.evaluate(() => { ST.config.assistOne = false; AssistOne.aplicar(); });
    return { ctx, p };
  };

  console.log('1) uma cena só, a do tema e do tamanho');
  {
    const { ctx, p } = await abrir(1366, 768, 'dark');
    const a = await p.evaluate(() => { const bg = document.querySelectorAll('.mt-bg'), cs = getComputedStyle(bg[0]);
      return { n: bg.length, cenas: bg[0].querySelectorAll('.mt-scene').length, cena: FundoAnimado.cena(), aria: bg[0].getAttribute('aria-hidden'), toque: cs.pointerEvents, z: cs.zIndex, pos: cs.position,
        cima: (() => { const e = document.elementFromPoint(1300, 700); return !!(e && e.closest('.mt-bg')); })() }; });
    ok(a.n === 1 && a.cenas === 1 && a.cena === 'dark-desk', 'escuro no computador: 1 cena (dark-desk)');
    ok(a.aria === 'true' && a.toque === 'none' && a.z === '-1' && a.pos === 'fixed' && !a.cima, 'aria-hidden, sem toque, atrás de tudo (o clique não cai no fundo)');
    await p.evaluate(() => { ST.tema = 'light'; aplicarTema(); });
    ok((await p.evaluate(() => [FundoAnimado.cena(), document.documentElement.dataset.theme, document.querySelectorAll('.mt-scene').length].join())) === 'pearl-desk,light,1', 'Tema claro → a cena Pérola (e continua 1 só)');
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(400);
    ok((await p.evaluate(() => FundoAnimado.cena())) === 'pearl-mob', 'até 700 px: a versão leve do celular');
    const leve = await p.evaluate(() => document.querySelectorAll('.mt-bg *').length);
    await p.setViewportSize({ width: 1366, height: 768 }); await p.waitForTimeout(400);
    const cheia = await p.evaluate(() => document.querySelectorAll('.mt-bg *').length);
    ok(leve < cheia * 0.8, 'a do celular tem menos peças (' + leve + ' contra ' + cheia + ')');
    const cobre = await p.evaluate(() => { const r = document.querySelector('.mt-stage').getBoundingClientRect(); return r.left <= 1 && r.top <= 1 && r.right >= innerWidth - 1 && r.bottom >= innerHeight - 1; });
    ok(cobre, 'a cena cobre a tela toda');
    await p.evaluate(() => { ST.fundo = false; aplicarTema(); });
    ok((await p.evaluate(() => document.querySelectorAll('.mt-bg').length + '|' + FundoAnimado.cena())) === '0|', '"Tema animado: Desligado": a cena sai da página');
    await p.evaluate(() => { ST.fundo = true; aplicarTema(); });
    ok((await p.evaluate(() => document.querySelectorAll('.mt-bg').length)) === 1, 'ligado de novo: a cena volta');

    console.log('2) só transform e opacity');
    const props = await p.evaluate(() => { const s = new Set(); let n = 0;
      document.querySelector('.mt-bg').getAnimations({ subtree: true }).forEach((an) => { n++; an.effect.getKeyframes().forEach((k) => Object.keys(k).forEach((x) => { if (!/^(offset|easing|composite|computedOffset)$/.test(x)) s.add(x); })); });
      return { n, props: [...s].sort() }; });
    ok(props.n > 20 && props.props.every((x) => x === 'transform' || x === 'opacity'), props.n + ' animações, só ' + props.props.join(' e '));
    const svgMexe = await p.evaluate(() => document.querySelector('.mt-bg').getAnimations({ subtree: true }).filter((an) => an.effect.target.closest('svg')).length);
    ok(svgMexe === 0, 'nada mexe dentro de um SVG (lá, mexer redesenha o desenho inteiro)');

    console.log('3) parada e pausada');
    await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
    ok(await p.evaluate(() => document.querySelector('.mt-bg').getAnimations({ subtree: true }).every((a) => a.playState === 'paused')), 'aba escondida: tudo pausado');
    await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); });
    ok(await p.evaluate(() => document.querySelector('.mt-bg').getAnimations({ subtree: true }).some((a) => a.playState === 'running')), 'aba de volta: mexe de novo');
    await p.evaluate(() => { ST.config.semAnimacao = true; aplicarTema(); });
    ok((await p.evaluate(() => document.querySelector('.mt-bg').getAnimations({ subtree: true }).length)) === 0, '"Reduzir animações": parada');
    await p.evaluate(() => { ST.config.semAnimacao = false; aplicarTema(); });
    await p.emulateMedia({ reducedMotion: 'reduce' });
    ok((await p.evaluate(() => document.querySelector('.mt-bg').getAnimations({ subtree: true }).length + '|' + getComputedStyle(document.querySelector('.mt-sheen')).display)) === '0|none', 'aparelho com "menos movimento": parada e sem o brilho');
    ok(p.__erros.length === 0, 'sem erro de página' + (p.__erros.length ? ': ' + p.__erros[0] : ''));
    await ctx.close();
  }

  console.log('4) contraste AA medido nos pixels (cena parada)');
  for (const [w, h] of [[390, 844], [1366, 768]]) for (const tema of ['dark', 'perola', 'light'])   /* 3.151.1: três temas */ {
    const { ctx, p } = await abrir(w, h, tema, { reducedMotion: 'reduce' });
    await p.evaluate(() => { const C = MoneyNuvem._teste && MoneyNuvem._teste.Caixa;
      [['g1', 'MERCADO EXEMPLO', 123.45, 'ALIMENTACAO', 'Supermercado'], ['g2', 'FARMACIA TESTE', 58.9, 'SAUDE', 'Farmácia'], ['g3', 'POSTO FICTICIO', 210, 'TRANSPORTE', 'Combustível']]
        .forEach(([id, d, v, g, s]) => Gasto.add({ id, data: '2026-11-1' + id.slice(1), valor: v, grupo: g, sub: s, desc: d })); Store.salvar(); });
    for (const [nome, fn] of TELAS) {
      await p.evaluate((src) => { const m = document.querySelector('.modal-wrap:not(.hidden)'); if (m && typeof fechar === 'function') fechar(m.id); new Function('return (' + src + ')')()(); if (typeof render === 'function' && !/abrirInbox/.test(src)) render(); window.scrollTo(0, 0); document.querySelectorAll('#toasts > *').forEach((t) => t.remove()); }, fn.toString());   /* 3.151.1: os avisos passageiros (somem sozinhos no meio da foto) não são a tela */
      await p.waitForTimeout(350);
      const itens = await p.evaluate(textos);
      const png = await p.screenshot();
      await p.evaluate(() => document.getElementById('semLetra').remove());
      const res = await medir(ctx, png, itens, 1);
      const ruins = res.filter((x) => x.c < (x.grande ? 3 : 4.5));
      ok(res.length > 5 && !ruins.length, ({ dark: 'escuro', perola: 'Pérola', light: 'Claro' }[tema]) + ' ' + w + ' px, ' + nome + ': ' + res.length + ' textos, todos AA' +
        (ruins.length ? ' — abaixo: ' + ruins.slice(0, process.env.TUDO ? 99 : 6).map((x) => '"' + x.txt + '" ' + x.c.toFixed(2) + (process.env.TUDO ? ' [' + x.sel + ' ' + x.cor + ' fundo ' + x.fundo + ']' : '')).join(' · ') : ''));
    }
    ok(p.__erros.length === 0, 'sem erro de página' + (p.__erros.length ? ': ' + p.__erros[0] : ''));
    await ctx.close();
  }

  await b.close(); srv.close();
  console.log('\n' + oks + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})();

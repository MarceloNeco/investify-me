/* =====================================================================
   teste/teste-fumaca-telas.js — teste de fumaça para ARRUMAÇÃO INTERNA (3.48)
   ---------------------------------------------------------------------
   Compara as telas principais de duas cópias do app — a de ANTES (outra pasta, ex.: uma cópia do main) e a
   de agora (esta pasta) — foto da tela e o HTML desenhado em PT, EN e ES.
   3.142 (REGRA FIXA do dono, 28/Nov/2026: toda tela mexida é conferida em celular, tablet, notebook e monitor grande): as larguras
   são 360 e 390 (celular), 768 (tablet), 1366 (notebook), 1920 e 2560 (monitor grande). As duas cópias são fotografadas ao mesmo
   tempo, uma tela por vez (3 telas de uma vez deixou o Painel do Budget instável sob carga).
   Também abre cada verbete do glossário e cada aula do Coach nas duas cópias e compara o texto.
   Tem de dar igual (o número da versão vira 0.00 e a data dela 00/Xxx/0000, "N versões" e a lista "O que há de novo" sai, nas duas), e sem nenhum erro de página. Serve para mudanças que "não mudam nada para você".
   Uso (na pasta raiz):
     git worktree add /tmp/antes origin/main        (uma cópia do que está publicado)
     node teste/teste-fumaca-telas.js /tmp/antes
     git worktree remove /tmp/antes
   As fotos diferentes ficam em <pasta temporária>/fumaca-*.png para olhar.
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require('playwright');
const AGORA = path.join(__dirname, '..'), ANTES = path.resolve(process.argv[2] || '');
if (!process.argv[2] || !fs.existsSync(path.join(ANTES, 'index.html'))) { console.log('Uso: node teste/teste-fumaca-telas.js <pasta da cópia de antes>'); process.exit(2); }
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };
function servidor(raiz) {
  const srv = http.createServer((q, s) => { const p = path.join(raiz, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html'); if (!p.startsWith(raiz) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': TIPOS[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(s); });
  return new Promise((r) => srv.listen(0, '127.0.0.1', () => r(srv)));
}
/* dados fixos (sem data de hoje nos valores) para as duas cópias desenharem o mesmo */
const LOCAL = { v: 1, config: { fitaLigada: false }, posicoes: [
  { id: 'p1', ticker: 'PETR4', nome: 'Petrobras', tipo: 'acao', inst: 'Corretora X', qtd: 100, pm: 30.5, moeda: 'BRL' },
  { id: 'p2', ticker: 'CDB X', nome: 'CDB X', tipo: 'rf', inst: 'Banco X', qtd: 1, pm: 10000, moeda: 'BRL' } ],
  gastos: [{ id: 'g1', data: '2026-10-05', valor: 120, grupo: 'HABITACAO', sub: 'Energia', desc: 'LUZ', fluxo: 'saida' },
    { id: 'g2', data: '2026-10-10', valor: 3000, grupo: 'DEPENDENTES', sub: 'Escola', desc: 'ESCOLA', quem: 'Ana', irpf: true, fluxo: 'saida' }],
  recorrentes: [{ id: 'r1', nome: 'Aluguel', valor: 2500, grupo: 'HABITACAO', sub: 'Aluguel', regra: 'dia', dia: 5 }],
  patrimonio_iliquido: [{ id: 'il1', nome: 'FGTS — Exemplo', tipo: 'fgts', inst: 'Exemplo', valor: 1000, data: '2026-10-30', obs: '' }] };
const TELAS = [['investify', 'painel'], ['investify', 'carteira'], ['investify', 'coach'], ['budget', 'b-painel'], ['budget', 'b-custos'],
  ['budget', 'b-lanc'], ['tax', 't-painel'], ['tax', 't-deducoes'], ['investify', 'glossario'], ['investify', 'config'],
  ['budget', 'hub']];   /* 3.115: a tela inicial (dos três cartões), com a linha da versão */

(async () => {
  const sA = await servidor(ANTES), sB = await servidor(AGORA);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fumaca-'));
  const b = await chromium.launch(), b0 = b;
  async function foto(srv, vp, lang, tela) {
    const BASE = 'http://127.0.0.1:' + srv.address().port;
    const ctx = await b.newContext({ viewport: vp, serviceWorkers: 'block', locale: 'pt-BR', timezoneId: 'America/Sao_Paulo' });
    await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
    await ctx.addInitScript((t) => { localStorage.setItem('investifyme.dados.v1', t); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); }, JSON.stringify(LOCAL));
    const p = await ctx.newPage(); const erros = []; p.on('pageerror', (e) => erros.push(String(e)));
    await p.clock.setFixedTime(new Date('2026-11-06T10:00:00-03:00'));
    await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && (Store.estado.posicoes || []).length === 2);
    /* 3.142: as categorias do Veículo entram num laço de 500 ms nas versões até a 3.141 (corrida com o primeiro desenho); espera as duas cópias */
    await p.waitForFunction(() => !!(Store.estado.config && Store.estado.config.veic399), null, { timeout: 5000 }).catch(() => {});
    await p.evaluate((a) => { I18n.atual = a.lang; abrirApp(a.tela[0]); if (a.tela[1] === 'hub') mostrarHub(); else irPara(a.tela[1]); }, { lang, tela });
    /* 3.142: a normalização vira uma função da página e roda de novo na hora da foto e na hora de ler o HTML: sob carga a tela às
       vezes se redesenha sozinha depois (ex.: aviso de cotação) e a versão e "O que há de novo" voltavam numa das cópias */
    await p.evaluate(() => { window.__norm = () => {
      document.querySelectorAll('#toasts .toast').forEach((e) => e.parentNode.removeChild(e));
      /* a lista "O que há de novo" ganha a versão nova de propósito: sai das duas cópias */
      document.querySelectorAll('ol.mudancas').forEach((e) => e.parentNode.removeChild(e));
      /* 3.69: o ✨ IA saiu da faixa e foi para a barra de cima (#btnIA); a faixa sem anúncio nem modo de teste sumiu.
         Nas duas cópias: tira o ✨ (nos dois lugares) e a faixa que ficar vazia, e mede o topo de novo */
      document.querySelectorAll('#btnIA, .faixa .ia-bt').forEach((e) => e.parentNode.removeChild(e));
      document.querySelectorAll('.faixa').forEach((f) => { if (!f.children.length) f.parentNode.removeChild(f); });
      if (typeof medirTopo === 'function') medirTopo();
      /* o número da versão muda de propósito: troca pelo mesmo texto nas duas cópias */
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
      const rv = new RegExp('(^|[^\\d.,])' + VERSAO.replace('.', '\\.') + '(?![\\d,])', 'g');   /* só o número inteiro: "3.56" não mexe em "R$ 3.561,50" */
      /* a data da versão também muda de propósito ("atualizado em 11/Nov/2026"): vira o mesmo texto nas duas cópias */
      /* só perto do número da versão (o rodapé e "Versão e o que mudou"): outra data igual na tela é dado, fica */
      const dvs = []; if (typeof MUDANCAS !== 'undefined' && MUDANCAS[0] && MUDANCAS[0].d) { const L0 = I18n.atual; ['pt', 'en', 'es'].forEach((L) => { I18n.atual = L; dvs.push(I18n.data(MUDANCAS[0].d)); });   /* 3.142: ES também */ I18n.atual = L0; }
      const pertoDaVersao = (n) => { const e = n.parentElement, q = e && (e.parentElement || e); return !!q && (q.textContent.indexOf(VERSAO) >= 0 || /atualizado em|updated on/i.test(q.textContent)); };
      while ((n = w.nextNode())) { let t = n.nodeValue; if (pertoDaVersao(n)) dvs.forEach((dv) => { t = t.split(dv).join('00/Xxx/0000'); }); n.nodeValue = t.replace(rv, '$10.00').replace(/\b\d+ (versões|versions)\b/g, 'N $1'); }
    }; window.scrollTo(0, 0); window.__norm(); });
    /* foto só depois de imagens e fontes prontas (senão a mesma tela sai diferente por carregar a tempo ou não) */
    await p.waitForFunction(() => Array.from(document.images).every((i) => i.complete) && document.fonts.status === 'loaded');
    await p.waitForTimeout(150);
    await p.addStyleTag({ content: '#toasts{visibility:hidden}' });   /* aviso que chega a qualquer momento (tempo) não é mudança de tela */
    /* 3.105: o desfoque do fundo (backdrop-filter dos cartões, só em tela larga) não sai igual a cada foto: medido na mesma tela,
       8 fotos deram 2 resultados diferentes com ele (1 unidade de cor na borda do "‹" do mini-calendário) e 1 só sem ele. Sai nas
       duas cópias; o HTML e o estilo continuam comparados */
    await p.addStyleTag({ content: '*{backdrop-filter:none !important; -webkit-backdrop-filter:none !important}' });
    await p.evaluate(() => window.__norm());
    const png = await p.screenshot({ fullPage: true, animations: 'disabled', caret: 'hide' });
    /* o atributo style na forma canônica do navegador ("flex:1" e "flex: 1 1 0%" são o mesmo estilo; o 2º aparece quando algo mexeu no elemento) */
    const html = await p.evaluate(() => { window.__norm(); document.querySelectorAll('[style]').forEach((e) => e.setAttribute('style', e.style.cssText)); const h = document.getElementById('hubTela'), v = (h && !h.classList.contains('hidden') ? h : null) || document.querySelector('.view:not(.hidden)') || document.body; return v.innerHTML.replace(/\?v=[\w.]+/g, '').replace(/ style=""/g, ''); });   /* 3.115: style vazio que a foto com animações desligadas deixa (às vezes) num campo que estava em transição: não é mudança de tela */
    const css = await p.evaluate(() => { const v = document.querySelector('.view:not(.hidden) .card') || document.body; const c = getComputedStyle(v); return [c.backgroundColor, c.color, c.borderRadius, c.padding, c.fontFamily].join('|'); });
    await ctx.close();
    return { png, html, css, erros };
  }
  /* 3.147: compara duas fotos pixel a pixel (no próprio navegador): quantos pixels mudam e a maior diferença de cor */
  let pgCmp = null;
  async function ruido(a, b) {
    if (!pgCmp) pgCmp = await b0.newPage();
    return pgCmp.evaluate(async ([x, y]) => {
      const img = (s) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = 'data:image/png;base64,' + s; });
      const [ia, ib] = await Promise.all([img(x), img(y)]);
      if (ia.width !== ib.width || ia.height !== ib.height) return { mesmoTamanho: false, n: -1, max: 255 };
      const px = (i) => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; };
      const da = px(ia), db = px(ib); let n = 0, max = 0;
      for (let k = 0; k < da.length; k += 4) { const m = Math.max(Math.abs(da[k] - db[k]), Math.abs(da[k + 1] - db[k + 1]), Math.abs(da[k + 2] - db[k + 2])); if (m) { n++; if (m > max) max = m; } }
      return { mesmoTamanho: true, n, max };
    }, [a.toString('base64'), b.toString('base64')]);
  }
  /* todo o conteúdo de explicação: cada verbete do glossário (3 níveis × PT/EN, como abre no ⓘ) e cada aula do Coach */
  async function conteudo(srv) {
    const BASE = 'http://127.0.0.1:' + srv.address().port;
    const ctx = await b.newContext({ serviceWorkers: 'block' });
    await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
    await ctx.addInitScript((t) => { localStorage.setItem('investifyme.dados.v1', t); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); }, JSON.stringify(LOCAL));
    const p = await ctx.newPage(); const erros = []; p.on('pageerror', (e) => erros.push(String(e)));
    await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && (Store.estado.posicoes || []).length === 2);
    const r = await p.evaluate(() => {
      const out = [];
      ['pt', 'en'].forEach((L) => { I18n.atual = L; ['iniciante', 'medio', 'expert'].forEach((nv) => { ST.nivel = nv;
        GLOSSARIO.map((g) => g.k).sort().forEach((k) => { abrirInfo(k); out.push(k + '|' + $('#infoTitle').textContent + '|' + $('#infoBody').innerHTML); });
        abrirApp('investify'); COACH.forEach((c) => { coachAtual = c.id; irPara('coach'); out.push(c.id + '|' + document.getElementById('view-coach').innerHTML); }); }); });
      return { n: GLOSSARIO.length + '/' + COACH.length, txt: out.join('\n') };
    });
    await ctx.close();
    return Object.assign(r, { erros });
  }
  try {
    console.log('conteúdo do glossário e do Coach');
    const cA = await conteudo(sA), cB = await conteudo(sB);
    ok(cA.n === cB.n && cA.txt === cB.txt, 'glossário e Coach iguais (' + cB.n + ' verbetes/aulas, 3 níveis, PT e EN; ' + Math.round(cB.txt.length / 1024) + ' KB de texto)');
    ok(cB.erros.length === 0, 'glossário e Coach: sem erro de página' + (cB.erros.length ? ': ' + cB.erros.join(' | ') : ''));
    const LARGURAS = [{ width: 360, height: 800 }, { width: 390, height: 800 }, { width: 768, height: 1024 }, { width: 1366, height: 768 }, { width: 1920, height: 1080 }, { width: 2560, height: 1440 }];
    for (const vp of LARGURAS) {
      for (const lang of ['pt', 'en', 'es']) {
        if (process.env.FUMACA_SO && !process.env.FUMACA_SO.split(',').includes(vp.width + ':' + lang)) continue;   /* ex.: FUMACA_SO=390:pt,1366:pt,1366:en (só essas) */
        console.log('tela ' + vp.width + 'x' + vp.height + ' · ' + lang);
        const par = async (tela) => { const r = await Promise.all([foto(sA, vp, lang, tela), foto(sB, vp, lang, tela)]); return { A: r[0], B: r[1] }; };
        for (let i = 0; i < TELAS.length; i += 1) {
          const lote = TELAS.slice(i, i + 1), res = await Promise.all(lote.map(par));
          for (let k = 0; k < lote.length; k++) {
            const tela = lote[k]; let A = res[k].A, B = res[k].B;
            const nome = tela[1] + ' ' + vp.width + ' ' + lang;
            /* HTML e estilo iguais e só a foto diferente: tira as duas de novo uma vez (ex.: a borda do aviso laranja de Deduções em 390 px
               às vezes sai 2 px diferente, com HTML e estilo iguais) */
            if (Buffer.compare(A.png, B.png) !== 0 && A.html === B.html && A.css === B.css) { A = await foto(sA, vp, lang, tela); B = await foto(sB, vp, lang, tela); }
            let igual = Buffer.compare(A.png, B.png) === 0;
            /* 3.147: com o MESMO HTML e o MESMO estilo, uma diferença de até 2 pontos de cor (de 255) em poucos pixels é o desenho
               da borda suavizada do navegador, não mudança de tela (medido no Coach em 390 px: a 3.145 saía de 2 jeitos com o mesmo
               HTML, 6 pixels com 1 ponto de diferença na borda arredondada de um cartão). Mais que isso continua falha. */
            if (!igual && A.html === B.html && A.css === B.css) {
              const d = await ruido(A.png, B.png);
              if (d.mesmoTamanho && d.max <= 2 && d.n <= 200) { igual = true; console.log('    ' + nome + ': ruído de desenho aceito (' + d.n + ' pixels, no máximo ' + d.max + ' ponto de cor)'); }
            }
            if (!igual) { fs.writeFileSync(path.join(tmp, 'fumaca-antes-' + nome.replace(/ /g, '-') + '.png'), A.png); fs.writeFileSync(path.join(tmp, 'fumaca-agora-' + nome.replace(/ /g, '-') + '.png'), B.png); }
            ok(igual && A.html === B.html && A.css === B.css, nome + ': mesma foto, mesmo HTML e mesmo estilo' + (igual ? '' : ' (fotos em ' + tmp + ')'));
            ok(B.erros.length === 0, nome + ': sem erro de página' + (B.erros.length ? ': ' + B.erros.join(' | ') : ''));
          }
        }
      }
    }
  } finally { await b.close(); sA.close(); sB.close(); }
  console.log('\n' + oks + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})();

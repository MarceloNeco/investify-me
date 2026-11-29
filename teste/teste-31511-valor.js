/* =====================================================================
   teste/teste-31511-valor.js — o VALOR pelo sentido do dinheiro e o "entre contas" (dono, 29/Nov/2026; ficha lancamentos RN-22, RN-23)
   ---------------------------------------------------------------------
   Nas duas personas (teste/personas/familias.js; nomes e valores inventados), nos 3 temas:
     1) ValorExibido.de(g): gasto −R$ vermelho; receita +R$ verde; aplicação −R$ neutra; resgate +R$ neutro; estorno +R$ verde com
        "estorno"; entre contas ± pelo lado, neutro, "entre contas"
     2) a migração única marca os entre contas (Pix entre o casal, TED para a corretora, pagamento da fatura) e guarda o fluxo de antes
     3) Entrou/Saiu (Gasto.caixa) não contam os entre contas
     4) na tabela de Lançamentos, a célula tem o texto e a cor certos; a cor neutra tem contraste ≥ 4,5 no tema
     5) "Não é entre contas" no lançamento volta a contar; desfazer a migração volta tudo
   Uso: node teste/teste-31511-valor.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const F = require('./personas/familias.js');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
const agora = new Date(), HOJE = new Date(agora.getTime() - agora.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

(async () => {
  const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  try {
    for (const fam of [F.exemplo(HOJE), F.smith(HOJE)]) for (const tema of ['dark', 'perola', 'light']) {
      console.log('\n=== ' + fam.nome + ' · ' + tema);
      const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: 'block' });
      await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
      await ctx.addInitScript((t) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('investifyme.dados.v1', t); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); sessionStorage.setItem('s', '1'); } }, JSON.stringify(Object.assign({}, fam.local, { tema, config: { temaEscolhido: true } })));
      const p = await ctx.newPage(); p.erros = []; p.on('pageerror', (e) => p.erros.push(String(e)));
      await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && window.ValorExibido && ST.config && ST.config.entreContas31511);
      const r = await p.evaluate((fm) => {
        I18n.atual = 'pt'; ST.config.assistOne = false; AssistOne.aplicar();
        const g = (id) => ST.gastos.find((x) => x.id === id), out = { de: {}, migr: {}, cel: {} };
        Object.keys(fm.valores).forEach((id) => { const x = ValorExibido.de(g(id)); out.de[id] = [x.texto.replace(/\s/g, ' '), x.classe, x.selo]; });
        fm.entre.forEach((id) => { out.migr[id] = [g(id).fluxo, g(id).fluxoAntes31511, g(id).lado]; });
        const c = Gasto.caixa(Gasto.todos()), soma = (fl) => Gasto.todos().filter((x) => x.fluxo === fl).reduce((t, x) => t + x.valor, 0);
        out.caixa = { saida: Math.round(c.saida * 100) / 100, esperado: Math.round(soma('saida') * 100) / 100, transf: Math.round(c.transferencia * 100) / 100,
          entre: Math.round(Gasto.todos().filter((x) => x.fluxoAntes31511 != null).reduce((t, x) => t + x.valor, 0) * 100) / 100 };   /* os casos + os pagamentos de fatura da persona */
        abrirApp('budget'); irPara('b-lanc'); bFiltro.periodo = 'tudo'; bFiltro.de = ''; bFiltro.ate = ''; render();
        const lum = (rgb) => { const m = rgb.match(/[\d.]+/g).map(Number).slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]; };
        const fundo = (el) => { while (el) { const cs = getComputedStyle(el).backgroundColor, a = (cs.match(/[\d.]+/g) || []).map(Number); if (a.length === 3 || (a.length === 4 && a[3] > 0.5)) return cs; el = el.parentElement; } return 'rgb(255,255,255)'; };
        Object.keys(fm.valores).forEach((id) => { const td = document.querySelector('#view-b-lanc tr[data-bid="' + id + '"] td.num'); if (!td) { out.cel[id] = null; return; }
          const L1 = lum(getComputedStyle(td).color), L2 = lum(fundo(td)), cr = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
          out.cel[id] = [td.childNodes[0].textContent.replace(/\s/g, ' '), td.classList.contains(fm.valores[id][1]), Math.round(cr * 10) / 10]; });
        return out;
      }, fam);
      const errados = Object.keys(fam.valores).filter((id) => !(r.de[id] && r.de[id][0] === fam.valores[id][0] && r.de[id][1] === fam.valores[id][1]));
      ok(!errados.length, 'cada tipo com o sinal e a cor certos' + (errados.length ? ': ' + errados.map((id) => id + '=' + JSON.stringify(r.de[id]) + ' (esperado ' + fam.valores[id] + ')').join(' | ') : ''));
      if (r.de.vEst) ok(r.de.vEst[2] === 'estorno', 'o estorno tem o selo "estorno"');
      ok(fam.entre.every((id) => r.migr[id][0] === 'transferencia' && r.migr[id][1] && r.de[id][2] === 'entre contas'), 'a migração marcou os entre contas, guardando o fluxo de antes: ' + JSON.stringify(r.migr));
      ok(r.caixa.saida === r.caixa.esperado && Math.abs(r.caixa.transf - r.caixa.entre) < 0.01, 'Entrou/Saiu não contam os entre contas (à parte: ' + r.caixa.transf + ')');
      const cel = Object.keys(fam.valores).filter((id) => !(r.cel[id] && r.cel[id][0] === fam.valores[id][0] && r.cel[id][1] && (fam.valores[id][1] !== 'neutro' || r.cel[id][2] >= 4.5)));
      ok(!cel.length, 'na tabela, o texto e a cor de cada um; a neutra com contraste ≥ 4,5' + (cel.length ? ': ' + cel.map((id) => id + '=' + JSON.stringify(r.cel[id])).join(' | ') : ''));
      if (tema === 'dark') {
        const t = await p.evaluate(() => { abrirLancamento('vPixSai'); const b0 = document.querySelector('[data-acao="ve-trocar"][data-id="vPixSai"]'); const txt = b0 ? b0.textContent : ''; if (b0) b0.click();
          const g = ST.gastos.find((x) => x.id === 'vPixSai'); const um = [txt, g.fluxo, g.entreContasManual];
          ValorExibido.desfazer(); return { um, volta: ST.gastos.filter((x) => x.fluxoAntes31511 != null).length, flag: ST.config.entreContas31511 }; });
        ok(/Não é entre contas/.test(t.um[0]) && t.um[1] === 'saida' && t.um[2] === false, '"Não é entre contas" no lançamento volta a contar como gasto: ' + JSON.stringify(t.um));
        ok(t.volta === 0 && t.flag === 'desfeita', 'desfazer a migração volta todos ao fluxo de antes');
      }
      ok(p.erros.length === 0, 'sem erro de página' + (p.erros.length ? ': ' + p.erros.join(' | ') : ''));
      await ctx.close();
    }
  } finally { await b.close(); srv.close(); }
  console.log('\n' + oks + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})();

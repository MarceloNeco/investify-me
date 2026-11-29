/* =====================================================================
   teste/teste-3148-irpf-antigo.js — 3.148: a declaração do IR que o robô mandou e que uma versão ANTIGA do app já tinha mexido.
   Até a 3.145 o app não conhecia a declaração: o pacote aparecia no 📥 como "Outro · Receita Federal" com [Guardar só] / [Não é meu],
   e um toque ali deixava o estado 'ok' ou 'dispensado'; a 3.147 só mostrava o item no estado 'novo', então ele sumia para sempre.
   Agora (modulos/irpf-dec.js 1.0.1) o item "Chegou a sua declaração do IR" aparece enquanto a declaração não foi salva, em qualquer
   estado, e sai quando ela é salva (pelo robô ou pelo .DEC à mão do mesmo exercício). Dados FICTÍCIOS (o .DEC do teste-3146-irpf.js).
   Uso: node teste/teste-3148-irpf-antigo.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
const src = fs.readFileSync(path.join(RAIZ, 'teste/teste-3146-irpf.js'), 'utf8');
const i0 = src.indexOf('const ESPERADO = '), ESPERADO = JSON.parse(src.slice(i0 + 'const ESPERADO = '.length, src.indexOf(';\n', i0)));
const PACOTE = { id: 'evid-irpf-2026', tipo: 'comprovante', subtipo: 'declaracao_ir', loja: 'Receita Federal', data: null, valor: null, ano: ESPERADO.ano, exercicio: ESPERADO.exercicio,
  descricao: 'Declaração do IR (exemplo)', ir: 'Declaração IRPF', declaracao: ESPERADO, observacao: 'Valores de custo declarados em 31/12.', arquivo: 'exemplo.DEC', arquivos: ['exemplo.DEC'], fotos_a_ler: [], links: [] };

(async () => {
  const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  try {
    const ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 1366, height: 800 } });
    await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
    await ctx.addInitScript(() => { localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); });
    const p = await ctx.newPage(); const erros = []; p.on('pageerror', (e) => erros.push(String(e)));
    await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && window.IrpfDec && window.Comprovantes);
    const no = () => p.evaluate(() => { const m = document.querySelector('.modal-wrap:not(.hidden)'); if (m && typeof fechar === 'function') fechar(m.id); (abrirInbox(), document.querySelectorAll('#genBody details.inb-grupo').forEach((d) => { d.open = true; }));
      const t = (document.querySelector('.modal-wrap:not(.hidden)') || document.body).textContent; return { abertos: IrpfDec.abertosDoRobo().length, inbox: /Chegou a sua declaração do IR/.test(t) }; });
    await p.evaluate((pk) => { ST.config.assistOne = false; AssistOne.aplicar(); Comprovantes.receber(pk, 'reservado'); }, PACOTE);
    let r = await no();
    ok(r.abertos === 1 && r.inbox, 'chegou agora (estado novo): "Chegou a sua declaração do IR" no 📥');
    for (const [estado, como] of [['ok', '"Guardar só" numa versão antiga'], ['dispensado', '"Não é meu" numa versão antiga']]) {
      await p.evaluate((e) => { Comprovantes.lista().find((c) => c.id === 'evid-irpf-2026').estado = e; }, estado);
      r = await no();
      ok(r.abertos === 1 && r.inbox, 'tocado em ' + como + ' (estado ' + estado + '): o item continua no 📥, porque a declaração ainda não foi salva');
    }
    await p.evaluate(() => { const x = Comprovantes.lista().find((c) => c.id === 'evid-irpf-2026'); x.estado = 'novo'; x.subtipo = 'compra'; });
    r = await no();
    ok(r.abertos === 1 && r.inbox, '"Diga o que é: Compra" numa versão antiga: o item continua no 📥');
    await p.evaluate(() => { ST.tax = ST.tax || {}; ST.tax.declaracoes = [{ id: 'd1', exercicio: 2026, origem: 'dec' }]; });
    r = await no();
    ok(r.abertos === 0 && !r.inbox, 'a declaração do mesmo exercício salva pelo .DEC escolhido à mão: o item sai do 📥 (não duplica)');
    await p.evaluate(() => { ST.tax.declaracoes = [{ id: 'd2', exercicio: 2026, robo: 'evid-irpf-2026' }]; });
    r = await no();
    ok(r.abertos === 0 && !r.inbox, 'salva pelo próprio item do robô: sai do 📥');
    await p.evaluate(() => { ST.tax.declaracoes = [{ id: 'd3', exercicio: 2025, origem: 'dec' }]; });
    r = await no();
    ok(r.abertos === 1 && r.inbox, 'a declaração de OUTRO ano salva à mão não tira a de 2026 do 📥');
    ok(erros.length === 0, 'sem erro de página' + (erros.length ? ': ' + erros[0] : ''));
    await ctx.close();
  } catch (e) { falhas++; console.log('  ✗ ERRO: ' + (e && e.stack || e)); }
  await b.close(); srv.close();
  console.log('\n' + oks + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})();

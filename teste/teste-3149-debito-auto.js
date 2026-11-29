/* =====================================================================
   teste/teste-3149-debito-auto.js — 3.149: o "NÃO PAGUE: ESTÁ EM DÉBITO AUTOMÁTICO" (modulos/debito-auto.js 1.0.2) sem falso alarme.
   "IPTU <apelido do imóvel>" × "Internet <operadora> (<apelido>)" não conflita; o mesmo CNPJ conflita; o nome do recebedor
   conflita; renomear uma conta fixa sem mudar recebedor, valor nem forma não pergunta. Dados inventados.
   Uso (na pasta raiz): node teste/teste-3149-debito-auto.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
const CNPJ = '11222333000181';
const LOCAL = { v: 1, posicoes: [], gastos: [], config: { contasAuto: false },
  patrimonio_iliquido: [{ id: 'im1', nome: 'Recanto', tipo: 'imovel', inst: '', valor: 100000, data: '2025-12-31' }],
  recorrentes: [
    { id: 'rNet', nome: 'Internet Operadora Ficticia (Recanto)', valor: 120, grupo: 'HABITACAO', sub: 'Internet', regra: 'dia', dia: 10, forma: 'Débito automático', formaId: 'debaut', estadoPadrao: 'automatico', cnpj: CNPJ, ativo: true },
    { id: 'rIptu', nome: 'IPTU', valor: 300, grupo: 'HABITACAO', sub: 'IPTU', regra: 'dia', dia: 15, forma: 'Boleto', formaId: 'boleto', ativo: true }] };
(async () => {
  const srv = http.createServer((q, s) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html'); if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': p.endsWith('.html') ? 'text/html; charset=utf-8' : p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : 'application/octet-stream' }); fs.createReadStream(p).pipe(s); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  try {
    const ctx = await b.newContext({ viewport: { width: 1366, height: 800 }, serviceWorkers: 'block' });
    await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
    await ctx.addInitScript((t) => { localStorage.setItem('investifyme.dados.v1', t); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); }, JSON.stringify(LOCAL));
    const p = await ctx.newPage(); const erros = []; p.on('pageerror', (e) => erros.push(String(e)));
    await p.goto(BASE + '/'); await p.waitForFunction(() => window.DebitoAuto && typeof Store !== 'undefined' && Store.estado && (Store.estado.recorrentes || []).length === 2);
    const r = await p.evaluate((cnpj) => {
      const id = (c) => c ? c.r.id : null;
      return {
        apelido: id(DebitoAuto.conflito({ nome: 'IPTU Recanto' }, 'rIptu')),
        parenteses: id(DebitoAuto.conflito({ nome: 'IPTU Mirante' }, 'rIptu')),
        recebedor: id(DebitoAuto.conflito({ nome: 'Fatura Operadora Ficticia' })),
        cnpj: id(DebitoAuto.conflito({ nome: 'IPTU', cnpj: cnpj })),
        renomear: DebitoAuto.perguntar({ nome: 'IPTU Recanto', valor: 300, forma: 'Boleto', cnpj: '' }, 'rIptu', {}),
        mudouCnpj: DebitoAuto.perguntar({ nome: 'IPTU Recanto', valor: 300, forma: 'Boleto', cnpj: cnpj }, 'rIptu', {})
      };
    }, CNPJ);
    await p.evaluate(() => { Store.estado.recorrentes[0].nome = 'Internet Operadora Ficticia (Mirante)'; });
    const r2 = await p.evaluate(() => { const c = DebitoAuto.conflito({ nome: 'IPTU Mirante' }, 'rIptu'); return c ? c.r.id : null; });
    ok(r.apelido === null, '"IPTU Recanto" × "Internet Operadora Ficticia (Recanto)": o apelido do imóvel não conflita');
    ok(r2 === null, 'a palavra entre parênteses no nome da conta (anotação) não conflita, mesmo sem cadastro');
    ok(r.recebedor === 'rNet', 'o nome do recebedor conflita ("Fatura Operadora Ficticia" × a internet em débito automático)');
    ok(r.cnpj === 'rNet', 'o mesmo CNPJ conflita, com qualquer nome');
    ok(r.renomear === false, 'renomear a conta fixa (mesmo recebedor, valor e forma) não pergunta');
    ok(r.mudouCnpj === true, 'mudar o recebedor para o CNPJ da conta em débito automático pergunta');
    ok(!erros.length, 'sem erro de página' + (erros.length ? ': ' + erros.join(' | ') : ''));
  } finally { await b.close(); srv.close(); }
  console.log(oks + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})();

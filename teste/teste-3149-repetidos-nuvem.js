/* =====================================================================
   teste/teste-3149-repetidos-nuvem.js — 3.149: o caminho real pela caixa do robô (nuvem.js 1.19.1 + modulos/repetidos.js)
     · o banco troca a transação: o genérico "PAGAMENTO DE BOLETO" e o com recebedor chegam do robô → fica um só;
     · o robô manda de novo o que saiu → não volta;
     · {tipo: 'removido'} → o lançamento sai e o pacote é marcado como aproveitado.
   Dados inventados. Uso: node teste/teste-3149-repetidos-nuvem.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const X = require('./mock-escopos');
const { SB, db, PESSOAS, ANA, BETA } = X;
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
let BASE = '';
const servidor = () => new Promise((r) => { const s = http.createServer((req, res) => { const p = path.join(RAIZ, decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html'); if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res); }); s.listen(0, '127.0.0.1', () => r(s)); });
async function aparelho(browser, nome) { const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, serviceWorkers: 'block' }); await ctx.route('**/*', (route) => { const u = route.request().url(); if (u.startsWith(SB)) return X.supabase(route); if (u.startsWith(BASE)) return route.continue(); return route.abort(); }); const page = await ctx.newPage(); page.erros = []; page.on('pageerror', (e) => page.erros.push(String(e))); page.on('dialog', (d) => d.accept()); return page; }
async function entrar(page, uid) {
  await page.goto(BASE + '/'); await page.waitForSelector('#nvEm');
  await page.fill('#nvEm', PESSOAS[uid].email); await page.fill('#nvPw', PESSOAS[uid].senha); await page.click('#nvIn');
  await page.click('#nvCodigoAntigo', { timeout: 30000 }); await page.waitForSelector('#nvCod');
  await page.fill('#nvCod', PESSOAS[uid].codigo); await page.click('#nvCodOk');
  await page.waitForSelector('#nvP1, #nvPC', { timeout: 30000 });
  if (await page.$('#nvPC')) { await page.fill('#nvPC', '482915'); await page.click('#nvPCOk'); } else { await page.fill('#nvP1', '482915'); await page.fill('#nvP2', '482915'); await page.click('#nvPOk'); }
  await page.waitForSelector('#nvSelo', { timeout: 90000 });
}
const subir = (pg) => pg.evaluate(async () => { const S = MoneyNuvem._teste.Sinc; Store.salvar(); await S.registrar(); await S.enviar(); return S.fila.size; });
const D = (o) => Object.assign({ v: 1, tipo: 'despesa', banco: 'Banco Ficticio', forma: 'Debito', grupo: 'HABITACAO', categoria: 'Condomínio' }, o);
(async () => {
  const srv = await servidor(); BASE = 'http://127.0.0.1:' + srv.address().port;
  await X.prepararChaves();
  const browser = await chromium.launch();
  try {
    const A = await aparelho(browser, 'Ana'); await entrar(A, ANA);
    await A.evaluate(() => { Store.estado.config = Object.assign(Store.estado.config || {}, { contasAuto: false }); });
    await subir(A); await A.evaluate(() => MoneyNuvem._teste.Caixa.preparar());
    const pub = db.money_caixa_chave[0].chave_publica;
    const esvaziar = async () => { await A.evaluate(() => MoneyNuvem._teste.Caixa.esvaziar()); await A.waitForTimeout(600); };
    const ids = () => A.evaluate(() => Gasto.todos().filter((g) => g.origem === 'robo').map((g) => g.idRobo).sort().join(','));
    console.log('1) o banco trocou a transação');
    X.depositar('reservado', 't1', await X.pacoteRobo(pub, D({ id: 't1', data: '2026-11-10', valor: -800, descricao: 'PAGAMENTO DE BOLETO INT PAG TIT BANCO' })));
    await esvaziar();
    X.depositar('reservado', 't2', await X.pacoteRobo(pub, D({ id: 't2', data: '2026-11-10', valor: -800, descricao: 'CONDOMINIO FICTICIO', contraparte: { nome: 'CONDOMINIO FICTICIO', cnpj: '11222333000181' } })));
    await esvaziar();
    ok((await ids()) === 't2', 'chegaram os dois; ficou só o com recebedor (' + (await ids()) + ')');
    ok(db.money_entrada.every((e) => e.consumido_em), 'os dois pacotes marcados como aproveitados');
    console.log('2) o robô manda de novo o que saiu');
    const e1 = db.money_entrada.find((e) => e.id === 't1'); e1.pacote = await X.pacoteRobo(pub, D({ id: 't1', data: '2026-11-10', valor: -800, descricao: 'PAGAMENTO DE BOLETO INT PAG TIT BANCO', obs: 'correção' })); e1.consumido_em = null;
    await esvaziar();
    ok((await ids()) === 't2' && !!e1.consumido_em, 'não volta (e o pacote é aproveitado)');
    console.log('3) o banco apagou a transação');
    X.depositar('reservado', 'rem-t2', await X.pacoteRobo(pub, { v: 1, tipo: 'removido', id: 't2', data: '2026-11-10', motivo: 'pluggy_apagou' }));
    await esvaziar();
    ok((await ids()) === '' && !!db.money_entrada.find((e) => e.id === 'rem-t2').consumido_em, '{tipo: "removido"}: o lançamento sai e o pacote é aproveitado');
    ok(!(await A.evaluate(() => (MoneyNuvem._teste.Caixa.desconhecidos || []).some((d) => d.tipo === 'removido'))), 'não cai mais em "tipo desconhecido"');
    ok(!A.erros.length, 'sem erro de página' + A.erros.join(' '));
  } finally { await browser.close(); srv.close(); }
  console.log(oks + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})();

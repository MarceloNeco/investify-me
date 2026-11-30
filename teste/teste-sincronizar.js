/* =====================================================================
   teste/teste-sincronizar.js — 3.155: "Sincronizar com o banco agora" (ficha docs/specs/sincronizar.md, CA-1 a CA-7)
   Nuvem de mentira (teste/mock-escopos.js): Ana vê tudo, Beta vê só a casa. A RPC money_sincronizar_agora é de mentira
   aqui (devolve o que o teste manda: ok, cedo, limite-dia, sem-robo ou o erro 42501). Dados inventados.
   Uso: node teste/teste-sincronizar.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
let BASE = '';
const servidor = () => new Promise((r) => { const s = http.createServer((req, res) => { const p = path.join(RAIZ, decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html'); if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : p.endsWith('.json') ? 'application/json' : 'text/html' }); fs.createReadStream(p).pipe(res); }).listen(0, () => r(s)); });

async function semNuvem(b) {
  console.log('Sem nuvem: o botão não aparece (CA-3) e o interruptor existe (CA-7)');
  const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: 'block' });
  await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
  await ctx.addInitScript(() => { localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); });
  const pg = await ctx.newPage(); const erros = []; pg.on('pageerror', (e) => erros.push(String(e)));
  await pg.goto(BASE + '/'); await pg.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && window.MoneyModulos, null, { timeout: 30000 });
  const r = await pg.evaluate(() => { I18n.atual = 'pt'; abrirApp('budget'); irPara('config'); render();
    return { mod: !!window.Sincronizar, botao: !!document.querySelector('[data-acao="sinc-agora"]'), fim: window.LimparRecarregar ? LimparRecarregar._telaFim({ nuvem: false }).indexOf('sinc-agora') : -2 }; });
  ok(r.mod, 'o módulo Sincronizar existe');
  ok(!r.botao, 'sem nuvem, Configurações não mostra o botão');
  ok(r.fim === -1, 'sem nuvem, a tela final do "Limpar e recarregar" não mostra o botão');
  const rec = JSON.parse(fs.readFileSync(path.join(RAIZ, 'recursos-do-app.json'), 'utf8'));
  ok(rec.recursos.some((x) => x.id === 'sincronizar-banco'), 'recursos-do-app.json tem o interruptor sincronizar-banco');
  ok(!erros.length, 'sem erro na página (' + erros.join(' | ') + ')');
  await ctx.close();
}

async function comNuvem(b) {
  console.log('Com a nuvem (Ana: vê tudo; Beta: só a casa)');
  const X = require('./mock-escopos');
  const { SB, PESSOAS, ANA, BETA, rpcs } = X;
  /* a RPC de mentira: o teste escolhe a resposta; anota quem chamou e com que grupo */
  let resposta = { ok: true, hoje: 1 }; const chamadas = [];
  rpcs.money_sincronizar_agora = (me, a) => { chamadas.push({ me, a }); if (resposta === '42501') throw [403, { code: '42501', message: 'Só quem vê tudo da família pode sincronizar.' }]; return resposta; };
  async function aparelho(nome) {
    const ctx = await b.newContext({ viewport: { width: 1366, height: 768 }, serviceWorkers: 'block', timezoneId: 'America/Sao_Paulo' });
    await ctx.route('**/*', (route) => { const u = route.request().url(); if (u.startsWith(SB)) return X.supabase(route); if (u.startsWith(BASE)) return route.continue(); return route.abort(); });
    const pg = await ctx.newPage(); pg.erros = []; pg.on('pageerror', (e) => pg.erros.push(String(e))); pg.on('dialog', (d) => d.dismiss()); pg.ctx = ctx; return pg;
  }
  async function entrar(page, uid) {
    await page.goto(BASE + '/'); await page.waitForSelector('#nvEm');
    await page.fill('#nvEm', PESSOAS[uid].email); await page.fill('#nvPw', PESSOAS[uid].senha); await page.click('#nvIn');
    await page.click('#nvCodigoAntigo', { timeout: 30000 }); await page.waitForSelector('#nvCod');
    await page.fill('#nvCod', PESSOAS[uid].codigo); await page.click('#nvCodOk');
    await page.waitForSelector('#nvP1, #nvPC', { timeout: 30000 });
    if (await page.$('#nvPC')) { await page.fill('#nvPC', '482915'); await page.click('#nvPCOk'); } else { await page.fill('#nvP1', '482915'); await page.fill('#nvP2', '482915'); await page.click('#nvPOk'); }
    await page.waitForSelector('#nvSelo', { timeout: 90000 });
  }
  await X.prepararChaves();
  const A = await aparelho('Ana'); await entrar(A, ANA);
  await A.evaluate(() => { I18n.atual = 'pt'; Store.estado.gastos.push({ id: 'g1', data: '2026-11-10', valor: 30, grupo: 'LAZER', sub: 'Bar', desc: 'Loja Ficticia', fluxo: 'saida' }); Store.salvar(); });
  const conf = await A.evaluate(() => MoneyNuvem.escopos.migrar());
  ok(conf && conf.ok, 'família com a visão da casa preparada');
  await A.evaluate(() => MoneyNuvem.escopos.liberar('55555555-5555-5555-5555-555555555555', 'casa'));

  const abrirCfg = async (pg) => { await pg.evaluate(() => { abrirApp('budget'); irPara('config'); cfgSecao = 'budget'; render(); }); await pg.click('[data-recurso="sincronizar-banco"] > .card-head h3'); };   /* a sanfona de Configurações: abrir o cartão */
  const clicar = async (pg) => { await pg.click('[data-acao="sinc-agora"]'); await pg.waitForFunction(() => { const m = document.querySelector('.sinc-msg'); return m && m.textContent.trim() && !document.querySelector('[data-acao="sinc-agora"]').disabled; }, null, { timeout: 10000 }); return pg.$eval('.sinc-msg', (m) => m.textContent.trim()); };

  console.log('CA-5: a Ana vê o botão em Configurações → BudgetONE e na tela final do "Limpar e recarregar"');
  await abrirCfg(A);
  const v = await A.evaluate(() => { const bt = document.querySelector('[data-acao="sinc-agora"]'); const card = bt && bt.closest('[data-recurso]');
    return { bt: bt && bt.textContent.trim(), rec: card && card.getAttribute('data-recurso'), sec: card && card.getAttribute('data-sec'), fim: LimparRecarregar._telaFim({ nuvem: true }).indexOf('sinc-agora') >= 0 }; });
  ok(v.bt && /Sincronizar com o banco agora/.test(v.bt), 'botão "Sincronizar com o banco agora" (' + v.bt + ')');
  ok(v.rec === 'sincronizar-banco' && v.sec === 'budget', 'cartão em BudgetONE com data-recurso="sincronizar-banco" (CA-7)');
  ok(v.fim, 'a tela final do "Limpar e recarregar" (com nuvem) traz o botão');

  console.log('CA-1: as quatro respostas da RPC');
  resposta = { ok: true, hoje: 3 };
  ok(await clicar(A) === 'Pedido enviado. Os dados do banco chegam em alguns minutos', 'ok → "Pedido enviado…"');
  ok(chamadas.length === 1 && chamadas[0].me === ANA && chamadas[0].a && chamadas[0].a.p_grupo, 'chamou money_sincronizar_agora com o grupo da família');
  resposta = { ok: false, motivo: 'cedo', proxima: '2026-11-30T17:25:00+00:00' };
  ok(await clicar(A) === 'Já sincronizando. Tente de novo às 14:25', 'cedo → "Já sincronizando. Tente de novo às 14:25" (hora de Brasília)');
  resposta = { ok: false, motivo: 'limite-dia' };
  ok(await clicar(A) === 'Limite de 10 por dia atingido. Amanhã libera', 'limite-dia → "Limite de 10 por dia atingido. Amanhã libera"');
  resposta = { ok: false, motivo: 'sem-robo' };
  ok(await clicar(A) === 'Esta família ainda não tem o robô do banco ligado', 'sem-robo → "Esta família ainda não tem o robô do banco ligado"');
  console.log('CA-2: erro 42501');
  resposta = '42501';
  ok(await clicar(A) === 'Só quem vê tudo da família pode sincronizar', '42501 → "Só quem vê tudo da família pode sincronizar"');
  console.log('EN e ES');
  resposta = { ok: true, hoje: 4 };
  const en = await A.evaluate(() => { I18n.atual = 'en'; render(); document.querySelector('[data-recurso="sincronizar-banco"]').classList.add('aberta'); return document.querySelector('[data-acao="sinc-agora"]').textContent.trim(); });
  ok(/Sync with the bank now/.test(en), 'EN "Sync with the bank now" (' + en + ')');
  const es = await A.evaluate(() => { I18n.atual = 'es'; render(); document.querySelector('[data-recurso="sincronizar-banco"]').classList.add('aberta'); return document.querySelector('[data-acao="sinc-agora"]').textContent.trim(); });
  ok(/Sincronizar con el banco ahora/.test(es), 'ES "Sincronizar con el banco ahora" (' + es + ')');
  const semPuxar = fs.readFileSync(path.join(RAIZ, 'modulos/sincronizar.js'), 'utf8');
  ok(!/puxar/i.test(semPuxar.replace(/\/\*[\s\S]*?\*\//g, '')), 'os textos do módulo não usam a palavra "puxar"');
  await A.evaluate(() => { I18n.atual = 'pt'; render(); });

  console.log('CA-6: a última entrega do banco');
  const ent = await A.evaluate(() => { MoneyNuvem._teste.Caixa.ultimos = { quando: new Date(2026, 10, 30, 14, 5).getTime(), novos: 3 }; render(); const e = document.querySelector('.sinc-entrega'); return e && e.textContent.trim(); });
  ok(ent === 'Última entrega do banco: 30/Nov 14:05', '"Última entrega do banco: 30/Nov 14:05" (' + ent + ')');

  console.log('CA-4: sem internet, desligado e com o motivo');
  await A.ctx.setOffline(true);
  const off = await A.evaluate(() => { render(); const bt = document.querySelector('[data-acao="sinc-agora"]'); const m = document.querySelector('.sinc-off'); return { dis: bt && bt.disabled, m: m && m.textContent.trim() }; });
  ok(off.dis && off.m === 'Sem internet: ligue a internet para sincronizar', 'desligado com "Sem internet: ligue a internet para sincronizar" (' + JSON.stringify(off) + ')');
  await A.ctx.setOffline(false);
  const on = await A.evaluate(() => { window.dispatchEvent(new Event('online')); render(); const bt = document.querySelector('[data-acao="sinc-agora"]'); return bt && !bt.disabled && !document.querySelector('.sinc-off'); });
  ok(on, 'a internet volta: o botão liga de novo');

  console.log('CA-3: a Beta (só a casa) não vê o botão');
  const B = await aparelho('Beta'); await entrar(B, BETA); await B.waitForTimeout(1200);
  const bv = await B.evaluate(() => { abrirApp('budget'); irPara('config'); render(); return { botao: !!document.querySelector('[data-acao="sinc-agora"]'), fim: LimparRecarregar._telaFim({ nuvem: true }).indexOf('sinc-agora'), pode: MoneyNuvem.podeSincronizar() }; });
  ok(!bv.botao && bv.fim === -1 && bv.pode === false, 'Beta sem botão em Configurações e na tela final (' + JSON.stringify(bv) + ')');

  ok(!A.erros.length && !B.erros.length, 'sem erro nas páginas (' + A.erros.concat(B.erros).join(' | ') + ')');
}

(async () => {
  const srv = await servidor(); BASE = 'http://127.0.0.1:' + srv.address().port;
  const b = await chromium.launch();
  try { await semNuvem(b); await comNuvem(b); }
  catch (e) { falhas++; console.log('  ✗ FALHOU (exceção): ' + (e && e.stack || e)); }
  finally { await b.close(); srv.close(); }
  console.log(oks + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})();

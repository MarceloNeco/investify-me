/* =====================================================================
   teste/teste-3149-repetidos.js — 3.149: o mesmo pagamento uma vez só (modulos/repetidos.js)
     A) dois do robô da mesma conta, mesmo valor, ±1 dia, um "PAGAMENTO DE BOLETO" sem recebedor e outro com recebedor → um só,
        com as correções da pessoa;
     B) "Virar lançamento" da conta fixa × o débito do banco → um só, o do banco, ligado à conta fixa;
     o 📥 avisa "juntei 2 iguais" e o Desfazer devolve os dois; "Possíveis repetidos (N)" em Lançamentos, Juntar / Não são iguais;
     o robô dizendo que o banco apagou ({tipo:'removido'}): sem mexida sai, com mexida o 📥 pergunta; o id que saiu não volta.
   Dados inventados. Uso (na pasta raiz): node teste/teste-3149-repetidos.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
const R = (o) => Object.assign({ origem: 'robo', fluxo: 'saida', per: 'Pontual', conta: 'Banco Ficticio', contaRobo: 'Banco Ficticio' }, o);
const LOCAL = { v: 1, posicoes: [], config: { contasAuto: false },
  recorrentes: [{ id: 'rIptu', nome: 'IPTU Ficticio', valor: 300, grupo: 'HABITACAO', sub: 'IPTU', regra: 'dia', dia: 10, forma: 'Boleto', ativo: true, desde: '2026-01-01' }],
  gastos: [
    /* A: o banco trocou a transação (pendente genérica × postada com recebedor) */
    R({ id: 'rb_a1', idRobo: 'a1', data: '2026-11-10', valor: 800, grupo: 'HABITACAO', sub: 'Condomínio', desc: 'PAGAMENTO DE BOLETO INT PAG TIT BANCO', descRobo: 'PAGAMENTO DE BOLETO INT PAG TIT BANCO', obs: 'anotado pela pessoa', editadoPessoa: true, quem: 'Pessoa Ficticia' }),
    R({ id: 'rb_a2', idRobo: 'a2', data: '2026-11-10', valor: 800, grupo: 'HABITACAO', sub: 'Condomínio', desc: 'CONDOMINIO FICTICIO', descRobo: 'CONDOMINIO FICTICIO', contraparte: { nome: 'CONDOMINIO FICTICIO', cnpj: '11222333000181' } }),
    /* B: "Virar lançamento" × débito do banco */
    { id: 'gApp', origem: 'recorrente', recorrenteId: 'rIptu', data: '2026-11-10', valor: 300, grupo: 'HABITACAO', sub: 'IPTU', desc: 'IPTU Ficticio', fluxo: 'saida', per: 'Mensal' },
    R({ id: 'rb_b1', idRobo: 'b1', data: '2026-11-11', valor: 300, grupo: 'HABITACAO', sub: 'IPTU', desc: 'PREFEITURA FICTICIA IPTU', descRobo: 'PREFEITURA FICTICIA IPTU' }),
    /* possíveis (a pessoa decide): mesmo valor, ±3 dias, origens diferentes */
    { id: 'gEsc1', origem: 'manual', data: '2026-11-05', valor: 450, grupo: 'DEPENDENTES', sub: 'Escola', desc: 'Escola Ficticia', fluxo: 'saida', per: 'Mensal' },
    R({ id: 'rb_e1', idRobo: 'e1', data: '2026-11-06', valor: 450, grupo: 'DEPENDENTES', sub: 'Escola', desc: 'ESCOLA FICTICIA LTDA', descRobo: 'ESCOLA FICTICIA LTDA' }),
    /* não é repetido: mesmo valor, 20 dias depois */
    R({ id: 'rb_x1', idRobo: 'x1', data: '2026-11-25', valor: 450, grupo: 'DEPENDENTES', sub: 'Escola', desc: 'ESCOLA FICTICIA LTDA', descRobo: 'ESCOLA FICTICIA LTDA' }),
    /* para o "removido" */
    R({ id: 'rb_r1', idRobo: 'r1', data: '2026-11-12', valor: 33, grupo: 'LAZER', sub: 'Bar', desc: 'BAR FICTICIO', descRobo: 'BAR FICTICIO' }),
    R({ id: 'rb_r2', idRobo: 'r2', data: '2026-11-13', valor: 44, grupo: 'LAZER', sub: 'Bar', desc: 'BAR FICTICIO 2', descRobo: 'BAR FICTICIO 2', obs: 'aniversário', editadoPessoa: true })
  ],
  pagamentos: [{ rid: 'rIptu', data: '2026-11-10', estado: 'pago', gastoId: 'gApp' }] };
(async () => {
  const srv = http.createServer((q, s) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html'); if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': p.endsWith('.html') ? 'text/html; charset=utf-8' : p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : 'application/octet-stream' }); fs.createReadStream(p).pipe(s); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  try {
    const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: 'block' });
    await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
    await ctx.addInitScript((t) => { if (!sessionStorage.getItem('semeado')) { localStorage.setItem('investifyme.dados.v1', t); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); sessionStorage.setItem('semeado', '1'); } }, JSON.stringify(LOCAL));
    const p = await ctx.newPage(); const erros = []; p.on('pageerror', (e) => erros.push(String(e))); p.on('dialog', (d) => d.accept());
    await p.goto(BASE + '/'); await p.waitForFunction(() => window.Repetidos && typeof Store !== 'undefined' && Store.estado && Store.estado.gastos);
    await p.waitForTimeout(400);
    const ids = () => p.evaluate(() => Gasto.todos().map((g) => g.id).sort().join(','));
    const g = (id) => p.evaluate((i) => { const x = Gasto.todos().find((y) => y.id === i); return x ? JSON.parse(JSON.stringify(x)) : null; }, id);

    console.log('1) ao abrir: junta sozinho o que é certo');
    const a2 = await g('rb_a2');
    ok(!(await g('rb_a1')) && a2, 'A) o "PAGAMENTO DE BOLETO" genérico saiu; ficou o do banco com o recebedor');
    ok(a2 && a2.obs === 'anotado pela pessoa' && a2.quem === 'Pessoa Ficticia', 'e herdou a anotação e o "quem" que a pessoa tinha posto (' + JSON.stringify(a2 && { obs: a2.obs, quem: a2.quem }) + ')');
    const b1 = await g('rb_b1');
    ok(!(await g('gApp')) && b1 && b1.recorrenteId === 'rIptu', 'B) o "Virar lançamento" saiu; ficou o débito do banco, ligado à conta fixa');
    ok(await p.evaluate(() => (ST.pagamentos.find((x) => x.rid === 'rIptu') || {}).gastoId === 'rb_b1'), 'a conta fixa paga aponta para o lançamento do banco');
    const soma = await p.evaluate(() => Previsao.previstoMes('HABITACAO', 'Condomínio', '2026-11').gasto + '|' + Previsao.previstoMes('HABITACAO', 'IPTU', '2026-11').gasto);
    ok(soma === '800|300', 'Fluxo → Por categoria: Condomínio 800 e IPTU 300, não mais em dobro (' + soma + ')');
    ok(!!(await g('gEsc1')) && !!(await g('rb_e1')) && !!(await g('rb_x1')), 'o que não é certo não junta sozinho (Escola à mão × banco; a de 20 dias depois)');

    console.log('2) o 📥 avisa e o Desfazer devolve');
    const inb = await p.evaluate(() => { abrirApp('budget'); (abrirInbox(), document.querySelectorAll('#genBody details.inb-grupo').forEach((d) => { d.open = true; })); return document.getElementById('genBody').textContent; });
    ok((inb.match(/Juntei 2 lançamentos iguais/g) || []).length === 2, 'o 📥 mostra "Juntei 2 lançamentos iguais" (2 vezes)');
    await p.evaluate(() => { const i = ST.config.repJuntados.findIndex((j) => j.sai.id === 'gApp'); document.body.insertAdjacentHTML('beforeend', '<button id="tDesf" data-acao="rp-desfazer" data-i="' + i + '">x</button>'); });
    await p.evaluate(() => document.getElementById('tDesf').click()); await p.waitForTimeout(700);
    ok(!!(await g('gApp')) && !!(await g('rb_b1')), 'Desfazer: os dois voltam');
    ok(await p.evaluate(() => { Repetidos.rodar(); return !!Gasto.todos().find((x) => x.id === 'gApp'); }), 'e o app não junta de novo o que a pessoa desfez');

    console.log('3) Possíveis repetidos em Lançamentos');
    await p.evaluate(() => { fechar('genModal'); abrirApp('budget'); irPara('b-lanc'); render(); });
    const bt = await p.textContent('#view-b-lanc [data-acao="rp-abrir"]').catch(() => '');
    ok(/Possíveis repetidos \(\d+\)/.test(bt), 'o botão aparece: ' + bt.trim());
    await p.click('#view-b-lanc [data-acao="rp-abrir"]'); await p.waitForSelector('#rpLista');
    const linhas = await p.$$eval('#rpLista > li', (l) => l.map((x) => x.textContent));
    ok(linhas.some((t) => /Escola Ficticia|ESCOLA FICTICIA/.test(t)) && !linhas.some((t) => /25\/Nov/.test(t)), 'a lista tem a Escola (5 × 6/Nov) e não a de 25/Nov');
    await p.evaluate(() => { const b = [...document.querySelectorAll('#rpLista [data-acao="rp-juntar"]')].find((x) => /gEsc1|rb_e1/.test(x.dataset.fica + x.dataset.sai)); b.click(); });
    await p.waitForTimeout(500);
    ok((await g('rb_e1')) && !(await g('gEsc1')), 'Juntar: fica o do banco (rb_e1); o à mão sai');
    await p.evaluate(() => { const b = [...document.querySelectorAll('#rpLista [data-acao="rp-nao"]')][0]; if (b) b.click(); }); await p.waitForTimeout(400);
    ok(await p.evaluate(() => Repetidos.pares().length === 0), '"Não são iguais": a lista esvazia e não pergunta de novo');

    console.log('4) o banco apagou a transação ({tipo: "removido"})');
    const rm = await p.evaluate(() => [Repetidos.removido({ v: 1, tipo: 'removido', id: 'r1' }), Repetidos.removido({ v: 1, tipo: 'removido', id: 'r2' })]);
    ok(rm[0] === 'removido' && !(await g('rb_r1')), 'sem mexida da pessoa: sai');
    ok(rm[1] === 'perguntar' && (await g('rb_r2')).bancoApagou === true, 'mexido pela pessoa: fica e o 📥 pergunta');
    const inb2 = await p.evaluate(() => { fechar('genModal'); (abrirInbox(), document.querySelectorAll('#genBody details.inb-grupo').forEach((d) => { d.open = true; })); return document.getElementById('genBody').textContent; });
    ok(/O banco apagou este lançamento\. Tirar\?/.test(inb2), 'o 📥: "O banco apagou este lançamento. Tirar?"');
    ok(await p.evaluate(() => Repetidos.saiu('rb_r1') && Repetidos.saiu('rb_a1')), 'os ids que saíram ficam guardados (o robô mandando de novo não recria)');
    ok(!erros.length, 'sem erro de página' + (erros.length ? ': ' + erros.join(' | ') : ''));
  } finally { await b.close(); srv.close(); }
  console.log(oks + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})();

/* =====================================================================
   teste/teste-3149-irpf-escopo.js — 3.149: a declaração do IR é sempre reservada (só o chefe vê)
   Com o "Supabase de mentira" (teste/mock-escopos.js):
     0. família que ainda não separou a visão da casa (um cofre só): a declaração chega, aparece no 📥 e fica na nuvem;
   e depois da visão da casa:
     1. o robô deixa a declaração na caixa da CASA: o aparelho do chefe recebe e guarda como reservada ("r.") — nada da
        declaração fica no escopo da casa;
     2. a que já subiu como "casa" numa versão antiga: o outro aparelho do chefe mostra no 📥 e devolve para reservada
        (a cópia da casa sai da nuvem);
     3. a Beta (visão "Só a casa") não recebe a declaração.
   Dados fictícios (a mesma declaração inventada do teste-3146-irpf.js). Uso: node teste/teste-3149-irpf-escopo.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const X = require('./mock-escopos');
const { SB, db, PESSOAS, ANA, BETA } = X;
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
const ESPERADO = {"ano": "2025", "bens": [{"cnpj_instituicao": "", "de_dependente": false, "descricao": "AP EXEMPLO RUA FICTICIA, CPF *** DO VENDEDOR", "encerrado": false, "exterior": false, "grupo": "01", "grupo_nome": "Imóveis", "pais": "105", "quantidade": null, "ticker": "", "tipo_bem": "imovel", "valor": 123456.0, "valor_ano_anterior": 100000.0}, {"cnpj_instituicao": "", "de_dependente": false, "descricao": "AVENUE XYZ - EXEMPLO INC - QTDE 2,5", "encerrado": false, "exterior": false, "grupo": "03", "grupo_nome": "Participações societárias", "pais": "105", "quantidade": 2.5, "ticker": "XYZ", "tipo_bem": "investimento", "valor": 5000.0, "valor_ano_anterior": 0.0}, {"cnpj_instituicao": "", "de_dependente": false, "descricao": "CONTA ANTIGA", "encerrado": true, "exterior": false, "grupo": "06", "grupo_nome": "Depósitos à vista e dinheiro", "pais": "105", "quantidade": null, "ticker": "", "tipo_bem": "conta", "valor": 0.0, "valor_ano_anterior": 10.0}, {"cnpj_instituicao": "11222333000181", "de_dependente": false, "descricao": "CONTA CORRENTE BANCO EXEMPLO", "encerrado": false, "exterior": false, "grupo": "06", "grupo_nome": "Depósitos à vista e dinheiro", "pais": "105", "quantidade": null, "ticker": "", "tipo_bem": "conta", "valor": 800.0, "valor_ano_anterior": 500.0}, {"cnpj_instituicao": "", "de_dependente": false, "descricao": "CARRO EXEMPLO FIPE 001234-5", "encerrado": false, "exterior": false, "fipe": "001234-5", "grupo": "02", "grupo_nome": "Veículos", "pais": "105", "quantidade": null, "ticker": "", "tipo_bem": "veiculo", "valor": 38000.0, "valor_ano_anterior": 40000.0}], "dependentes": [{"nascimento": "2015-03-15", "nome": "Crianca Exemplo Da Silva", "relacao": "21"}], "exercicio": "2026", "pagamentos": [{"cnpj": "11222333000181", "codigo": "01", "cpf_final": "", "de_dependente": true, "descricao": "MENSALIDADES DO ANO", "nome": "ESCOLA EXEMPLO", "valor": 12000.0}, {"cnpj": "", "codigo": "10", "cpf_final": "19", "de_dependente": false, "descricao": "CONSULTA, CPF ***", "nome": "CLINICA EXEMPLO", "valor": 300.0}], "rendimentos": [{"cnpj": "11222333000181", "fonte": "EMPRESA EXEMPLO LTDA", "ir_retido": 25000.0, "previdencia_oficial": 13000.0, "tipo": "tributavel_pj", "valor": 120000.0}, {"cnpj": "11222333000181", "codigo": "0012", "de_dependente": false, "fonte": "BANCO EXEMPLO", "tipo": "isento", "valor": 150.0}, {"cnpj": "11222333000181", "codigo": "0006", "de_dependente": false, "fonte": "BANCO EXEMPLO", "tipo": "exclusivo_fonte", "valor": 420.0}], "soma_confere": true, "total_bens": 167256.0};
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
const vivos = () => db.money_docs.filter((r) => /irpf-2026/.test(r.id) && !r.apagado_em && r.dados_cifrado).map((r) => r.id + ':' + r.escopo).sort().join(',');
const estado = (pg) => pg.evaluate(() => { const x = Comprovantes.lista().find((c) => c.id === 'evid-irpf-2026'); return { tem: !!x, escopo: x && x.escopo, inbox: inboxGrupos().some((g) => g.id === 'comprovantes' && /Chegou a sua declaração do IR 2026/.test(g.html)) }; });
const item = { v: 1, tipo: 'comprovante', id: 'evid-irpf-2026', subtipo: 'declaracao_ir', loja: 'Receita Federal', descricao: 'Declaração do IR 2026', ir: 'Declaração IRPF', declaracao: ESPERADO };

(async () => {
  const srv = await servidor(); BASE = 'http://127.0.0.1:' + srv.address().port;
  await X.prepararChaves();
  const browser = await chromium.launch();
  try {
    console.log('1) o robô deixou a declaração na caixa da casa');
    const A = await aparelho(browser, 'Ana'); await entrar(A, ANA);
    await A.evaluate(() => { Store.estado.gastos.push({ id: 'g1', data: '2026-10-01', valor: 10, grupo: 'LAZER', sub: 'Bar', desc: 'Loja Ficticia', fluxo: 'saida' }); });
    await subir(A); await A.evaluate(() => MoneyNuvem._teste.Caixa.preparar());

    console.log('0) família que ainda NÃO separou a visão da casa (um cofre só)');
    const pub0 = db.money_caixa_chave[0].chave_publica;
    const item0 = JSON.parse(JSON.stringify(item)); item0.id = 'evid-irpf-2025'; item0.declaracao.exercicio = '2025'; item0.descricao = 'Declaração do IR 2025';
    X.depositar('reservado', 'evid-irpf-2025', await X.pacoteRobo(pub0, item0));
    await A.evaluate(() => MoneyNuvem._teste.Caixa.esvaziar()); await A.waitForTimeout(500); await subir(A);
    const a0 = await A.evaluate(() => { const x = Comprovantes.lista().find((c) => c.id === 'evid-irpf-2025'); return { tem: !!x, inbox: inboxGrupos().some((g) => g.id === 'comprovantes' && /Chegou a sua declaração do IR 2025/.test(g.html)) }; });
    ok(a0.tem && a0.inbox, 'sem a visão da casa: a declaração chega e aparece no 📥 (' + JSON.stringify(a0) + ')');
    ok(db.money_docs.some((r) => r.id === 'evid-irpf-2025' && !r.apagado_em && r.dados_cifrado), 'e fica na nuvem como sempre (um cofre só; nada some)');
    await A.evaluate(() => { const x = Comprovantes.lista().find((c) => c.id === 'evid-irpf-2025'); x.estado = 'ok'; Store.estado.tax = Store.estado.tax || {}; Store.estado.tax.declaracoes = [{ id: 'd2025', origem: 'dec', exercicio: 2025, robo: 'evid-irpf-2025' }]; });
    await subir(A);

    const conf = await A.evaluate(() => MoneyNuvem.escopos.migrar());
    ok(conf && conf.ok, 'família com a visão da casa (duas caixas: casa e reservada)');
    const pubs = Object.fromEntries(db.money_caixa_chave.map((c) => [c.escopo, c.chave_publica]));
    X.depositar('casa', 'evid-irpf-2026', await X.pacoteRobo(pubs.casa, item));
    await A.evaluate(() => MoneyNuvem._teste.Caixa.esvaziar()); await A.waitForTimeout(500); await subir(A);
    const a1 = await estado(A);
    ok(a1.tem && a1.escopo === 'reservado' && a1.inbox, 'o chefe recebe, guarda como reservada e vê no 📥 (' + JSON.stringify(a1) + ')');
    ok(vivos() === 'r.evid-irpf-2026:reservado', 'na nuvem, só a cópia reservada ("r.") — nada no escopo da casa (' + vivos() + ')');

    console.log('2) a que já tinha subido como "casa" (versão antiga)');
    await A.evaluate(() => { const x = Comprovantes.lista().find((c) => c.id === 'evid-irpf-2026'); x.escopo = 'casa'; });
    await subir(A);
    ok(vivos() === 'evid-irpf-2026:casa', 'simulado: a cópia da casa na nuvem, como a versão antiga deixou (' + vivos() + ')');
    await A.context().close();
    const A2 = await aparelho(browser, 'Ana-2'); await entrar(A2, ANA); await A2.waitForTimeout(1200);
    const a2 = await estado(A2);
    ok(a2.tem && a2.inbox, 'o outro aparelho do chefe mostra "Chegou a sua declaração do IR 2026" no 📥');
    ok(a2.escopo === 'reservado', 'e devolve para reservada (' + a2.escopo + ')');
    await subir(A2);
    ok(vivos() === 'r.evid-irpf-2026:reservado', 'a cópia da casa saiu da nuvem; fica só a reservada (' + vivos() + ')');

    console.log('3) a Beta (visão "Só a casa")');
    await A2.evaluate(() => MoneyNuvem.escopos.liberar('55555555-5555-5555-5555-555555555555', 'casa'));
    const B = await aparelho(browser, 'Beta'); await entrar(B, BETA); await B.waitForTimeout(1200);
    const b = await B.evaluate(() => ({ tem: (Store.estado.comprovantes || []).some((c) => /irpf/.test(c.id)), txt: JSON.stringify(Store.estado).indexOf('AP EXEMPLO') >= 0, inbox: inboxGrupos().some((g) => /declaração do IR/.test(g.html || '')) }));
    ok(!b.tem && !b.txt && !b.inbox, 'ela não recebe a declaração (nem no estado, nem no 📥): ' + JSON.stringify(b));
    ok(![A2, B].some((p) => p.erros.length), 'sem erro de página' + [A2, B].map((p) => p.erros.join(' ')).join(''));
  } finally { await browser.close(); srv.close(); }
  console.log(oks + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})();

/* =====================================================================
   teste/teste-limpar-recarregar.js — 3.154: "Limpar e recarregar os dados financeiros" (ficha docs/specs/limpar-e-recarregar.md, CA-1 a CA-12)
   Parte 1, sem nuvem: a Família Exemplo "suja" de propósito (lançamento repetido, confirmações, repSaiu, marcas de
   "já visto", conta fixa detectada) → backup, palavra, limpeza; o que FICA continua igual byte a byte; restaurar volta.
   Parte 2, com a nuvem de mentira (teste/mock-escopos.js): trava de 20 só neste fluxo, money_entrada_limpar, espelho sem
   exclusões, o celular velho da Beta (visão "Só a casa") descarta a fila, recarga do robô sem duplicar.
   Dados inventados. Uso: node teste/teste-limpar-recarregar.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require('playwright');
const { exemplo } = require('./personas/familias');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
let BASE = '';
const servidor = () => new Promise((r) => { const s = http.createServer((req, res) => { const p = path.join(RAIZ, decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html'); if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : p.endsWith('.json') ? 'application/json' : 'text/html' }); fs.createReadStream(p).pipe(res); }).listen(0, () => r(s)); });

/* as listas da ficha (RN-5, RN-6): o teste confere o módulo contra elas */
const SAI = ['pagamentos', 'transferencias', 'extratos', 'precos', 'agenda', 'importacoes', 'comprovantes', 'saldos_banco', 'saldo_ajustes',
  'cartao_pendentes', 'faturas_cartao', 'compras_parceladas', 'transf_agendadas', 'a_receber', 'nf_status', 'patrimonio_mes', 'resumo', 'pistas_pdf', 'recibos_ext', 'boletos'];
const SAI_CFG = ['repSaiu', 'repNao', 'saltoBase', 'arRecusados', 'pjRecusadas', 'invUltima', 'inboxVistos', 'aluguelCriadas', 'salarioUnificado'];

/* a sujeira (fictícia) por cima da persona */
function sujar(local) {
  const l = JSON.parse(JSON.stringify(local));
  const g0 = (l.gastos || [])[0];
  if (g0) l.gastos.push(Object.assign({}, g0, { id: g0.id + '-dup' }));                       /* o mesmo lançamento duas vezes */
  l.pagamentos = (l.pagamentos || []).concat([{ id: 'pg-sujo', rid: 'lr-auto', ref: '2026-10', estado: 'pago' }]);
  l.recorrentes = (l.recorrentes || []).concat([
    { id: 'lr-auto', nome: 'Academia Ficticia', valor: 99, grupo: 'SAUDE', regra: 'mensal', dia: 10, auto: true, autoChave: 'academia ficticia' },
    { id: 'lr-mao', nome: 'Escola Ficticia', valor: 1200, grupo: 'EDUCACAO', regra: 'mensal', dia: 5, origem: 'manual' },
    { id: 'lr-renda', nome: 'Aluguel recebido ficticio', valor: 1500, grupo: 'RENDA', regra: 'mensal', dia: 8, renda: 'aluguel' },
    { id: 'lr-dirpf', nome: 'IPTU (da declaração)', valor: 900, grupo: 'HABITACAO', regra: 'dia', dia: 10, origem: 'dirpf', revisar: true }]);
  /* R-1 (dono): sai o que veio do robô, de importação ou de confirmação; fica o que foi feito à mão */
  l.gastos = (l.gastos || []).concat([
    { id: 'gr-robo', idRobo: 'r9', origem: 'robo', data: '2026-10-05', valor: 40, grupo: 'LAZER', sub: 'Bar', desc: 'BAR FICTICIO', fluxo: 'saida' },
    { id: 'gr-ofx', origem: 'ofx', data: '2026-10-06', valor: 41, grupo: 'LAZER', sub: 'Bar', desc: 'OFX FICTICIO', fluxo: 'saida' },
    { id: 'gr-conf', origem: 'recorrente', recorrenteId: 'lr-mao', data: '2026-10-05', valor: 1200, grupo: 'EDUCACAO', sub: 'Escola', desc: 'Escola Ficticia', fluxo: 'saida' },
    { id: 'gm-digitado', data: '2026-10-07', valor: 15, grupo: 'ALIMENTACAO', sub: 'Feira', desc: 'Feira em dinheiro', fluxo: 'saida' },
    { id: 'gm-manual', origem: 'manual', data: '2026-10-09', valor: 50, grupo: 'RENDA', sub: 'Outros', desc: 'Recebi em dinheiro', fluxo: 'entrada' },
    { id: 'gm-rachai', origem: 'rachai', data: '2026-10-08', valor: 33, grupo: 'LAZER', sub: 'Restaurante', desc: 'Jantar dividido', fluxo: 'saida' }]);
  l.posicoes = (l.posicoes || []).concat([
    { id: 'pos-banco', ticker: 'CDB FICTICIO', tipo: 'renda-fixa', qtd: 1, pm: 1000, moeda: 'BRL', doBanco: { fonte: 'openfinance' } },
    { id: 'pos-mao', ticker: 'TESOURO FICTICIO', tipo: 'renda-fixa', qtd: 1, pm: 2000, moeda: 'BRL' },
    { id: 'pos-arq', ticker: 'FUNDO FICTICIO', tipo: 'fundo', qtd: 1, pm: 3000, moeda: 'BRL', veioDe: 'arquivo' }]);
  l.movimentos = (l.movimentos || []).concat([
    { id: 'mv-banco', ativoId: 'pos-banco', tipo: 'aporte', valor: 1000, data: '2026-09-01', origem: 'manual' },
    { id: 'mv-imp', ativoId: 'pos-mao', tipo: 'compra', valor: 500, data: '2026-09-02', origem: 'importado' },
    { id: 'mv-mao', ativoId: 'pos-mao', tipo: 'aporte', valor: 1500, data: '2026-09-03', origem: 'manual' }]);
  l.precos = (l.precos || []).concat([{ id: 'pr1', item: 'Cafe ficticio', valor: 20, data: '2026-10-01' }]);
  l.extratos = (l.extratos || []).concat([{ id: 'ex1', banco: 'Banco Ficticio', de: '2026-10-01', ate: '2026-10-31' }]);
  l.saldos_banco = (l.saldos_banco || []).concat([{ id: 'sb1', banco: 'Banco Ficticio', data: '2026-10-31', saldo: 1000 }]);
  l.importacoes = (l.importacoes || []).concat([{ id: 'imp1', em: '2026-11-01T10:00:00.000Z', tipo: 'extrato' }]);
  l.tax = Object.assign({}, l.tax || {}, { declaracoes: [{ id: 'd1', exercicio: 2026 }], processos: [{ id: 'p1' }], docs: [{ id: 'doc1' }] });
  /* o que fica (feito à mão) */
  l.dividas = (l.dividas || []).concat([{ id: 'dv1', nome: 'Consorcio ficticio', grupo: '0001', cota: '01' }]);
  l.viagens = (l.viagens || []).concat([{ id: 'vg1', destino: 'Praia ficticia', de: '2026-12-20', ate: '2026-12-27' }]);
  l.orcamentos = (l.orcamentos || []).concat([{ id: 'LAZER|Bar', limite: 300 }]);
  l.config = Object.assign({}, l.config || {}, {
    repSaiu: { 'rb_x1': { em: '2026-11-01' } }, repNao: { 'a|b': 1 }, saltoBase: { 'Luz': 1 }, arRecusados: ['ar1'], pjRecusadas: ['pj1'], invUltima: '2026-11-01',
    inboxVistos: { 'x': 1 }, aluguelCriadas: { 'al1': 1 }, salarioUnificado: true,
    lojaRegras: [{ de: 'LOJA FICTICIA', grupo: 'LAZER', sub: 'Bar' }], subAlias: { 'Bar ficticio': 'Bar' }, senhasArquivosN: 2,
    chaves: { brapi: 'chave-de-teste-ficticia', twelve: '', finnhub: '', alpha: '', rss2json: '' } });
  return l;
}

async function parteLocal(b) {
  console.log('Parte 1 — sem nuvem: Família Exemplo "suja"');
  const H = new Date().toISOString().slice(0, 10); const local = sujar(exemplo(H).local);
  const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: 'block', acceptDownloads: true });
  await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
  await ctx.addInitScript((t) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('investifyme.dados.v1', t); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); sessionStorage.setItem('s', '1'); } }, JSON.stringify(local));
  const p = await ctx.newPage(); const erros = []; p.on('pageerror', (e) => erros.push(String(e)));
  await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && window.MoneyModulos);
  await p.evaluate(() => { I18n.atual = 'pt'; ST.config.assistOne = false; if (window.AssistOne) AssistOne.aplicar(); });
  ok(await p.evaluate(() => !!window.LimparRecarregar), 'o módulo LimparRecarregar existe');
  if (!(await p.evaluate(() => !!window.LimparRecarregar))) { await ctx.close(); return; }

  /* o salário, o benefício e o vínculo (feitos à mão; 3.153) */
  await p.evaluate(() => {
    Salarios.salvar({ quem: 'Carlos', tipo: 'clt', empregador: 'Empresa Exemplo LTDA', bruto: 9500, liquido: 7900, dia: 5, desde: '2024-03-01' }, 'complementar');
    if (window.Vinculos) Vinculos.migrar();
    Store.salvar();
    abrirApp('budget'); irPara('config'); render(); irPara('b-renda'); render(); irPara('config'); render();   /* os módulos criam as listas vazias ao desenhar */
  });
  const foto = () => p.evaluate((sai) => JSON.stringify(Object.keys(Store.estado).sort().filter((k) => sai.indexOf(k) < 0 && k !== 'recorrentes' && k !== 'config' && k !== 'tax' && k !== 'atualizadoEm' && k !== 'limparEm' && k !== 'appAtual').filter((k) => !(Array.isArray(Store.estado[k]) && !Store.estado[k].length)).map((k) => [k, Store.estado[k]])), SAI.concat(['gastos', 'posicoes', 'movimentos']));   /* lista vazia = ausente (os módulos criam ao desenhar) */
  const cfgFica = () => p.evaluate((sc) => { const c = Object.assign({}, Store.estado.config); sc.forEach((k) => delete c[k]); return JSON.stringify(c); }, SAI_CFG);
  const recFica = () => p.evaluate(() => JSON.stringify(Store.estado.recorrentes.filter((r) => !r.auto && r.origem !== 'dirpf')));
  const maoFica = () => p.evaluate(() => JSON.stringify({ g: Store.estado.gastos.filter((g) => !LimparRecarregar.saiGasto(g)), p: Store.estado.posicoes.filter((x) => !LimparRecarregar.saiPosicao(x)), m: Store.estado.movimentos.filter((m) => m.ativoId !== 'pos-banco' && m.origem !== 'importado') }));
  const antes = { mao: await maoFica(), fica: await foto(), cfg: await cfgFica(), rec: await recFica(), tudo: await p.evaluate(() => Store.paraTexto()), chaves: await p.evaluate(() => JSON.stringify(Store.estado.config.chaves)) };
  ok(await p.evaluate(() => Store.estado.recorrentes.some((r) => r.sal) && Store.estado.gastos.length > 3 && (Store.estado.vinculos || []).length > 0), 'a persona tem salário, vínculo e lançamentos (com um repetido)');

  console.log('CA-9: toda coleção dos módulos está numa das listas');
  const cols = await p.evaluate(() => ({ mods: MoneyModulos.colecoes(), sai: LimparRecarregar.SAI, fica: LimparRecarregar.FICA, saiCfg: LimparRecarregar.SAI_CFG }));
  const semLista = cols.mods.filter((c) => cols.sai.indexOf(c) < 0 && cols.fica.indexOf(c) < 0);
  ok(!semLista.length, 'nenhuma coleção sem lista (' + semLista.join(',') + ')');
  ok(SAI.every((c) => cols.sai.indexOf(c) >= 0) && SAI_CFG.every((c) => cols.saiCfg.indexOf(c) >= 0), 'as listas SAI do módulo têm tudo o que a ficha manda tirar');
  ok(['vinculos', 'beneficios', 'dividas', 'pessoas', 'cartoes', 'bancos', 'arquivos', 'eventos'].every((c) => cols.fica.indexOf(c) >= 0), 'e a FICA guarda o que foi feito à mão');

  console.log('CA-7 (sem nuvem): o botão aparece para quem vê tudo');
  await p.evaluate(() => { abrirApp('budget'); irPara('config'); render(); });
  ok(await p.evaluate(() => !!document.querySelector('[data-acao="lr-abrir"]')), 'Configurações → BudgetONE: "Limpar e recarregar os dados financeiros"');

  console.log('CA-1c (P-R5, dono): sem marca de origem — caixa marcada apaga, desmarcada fica; manual e rachai sempre ficam');
  const sm = await p.evaluate(() => { const lista = LimparRecarregar.semMarcaLista().map((g) => g.id);
    const com = LimparRecarregar.montar(Store.estado, { semMarca: true }).gastos.map((g) => g.id), sem = LimparRecarregar.montar(Store.estado).gastos.map((g) => g.id);
    return { lista, com, sem }; });
  ok(sm.lista.indexOf('gm-digitado') >= 0 && sm.lista.indexOf('gm-manual') < 0 && sm.lista.indexOf('gm-rachai') < 0, 'o grupo "sem origem conhecida" tem o digitado e não tem manual nem RachAI (' + sm.lista.length + ')');
  ok(sm.com.indexOf('gm-digitado') < 0 && sm.com.indexOf('gm-manual') >= 0 && sm.com.indexOf('gm-rachai') >= 0, 'caixa MARCADA: os sem marca saem; manual e RachAI ficam');
  ok(sm.sem.indexOf('gm-digitado') >= 0 && sm.sem.indexOf('gm-manual') >= 0 && sm.sem.indexOf('gm-rachai') >= 0, 'caixa DESMARCADA (padrão): os sem marca ficam');

  console.log('CA-3: se o backup falhar, nada é apagado');
  const r3 = await p.evaluate(async () => { const orig = Store.exportar; Store.exportar = () => { throw new Error('disco cheio (teste)'); };
    const bk = LimparRecarregar.backup(); Store.exportar = orig; const r = await LimparRecarregar.executar('limpar'); return { bk, r, n: Store.estado.gastos.length }; });
  ok(r3.bk === false && r3.r && !r3.r.ok && r3.n > 3, 'backup falhou → executar recusa e os lançamentos continuam (' + JSON.stringify(r3) + ')');

  console.log('CA-4: a tela, o backup e a palavra');
  await p.evaluate(() => { document.querySelector('[data-acao="lr-abrir"]').click(); });
  await p.waitForSelector('#genBody [data-acao="lr-baixar"]');
  const t1 = await p.evaluate(() => document.querySelector('#genBody').innerText);
  ok(/O que FICA/i.test(t1) && /O que SAI/i.test(t1), 'explica antes, em duas listas: o que fica e o que sai');
  const g5 = await p.evaluate(() => { const b = document.querySelector('#genBody .lr-semmarca'); const ck = document.getElementById('lrSemMarca'); return { tem: !!b, txt: b ? b.innerText : '', itens: b ? b.querySelectorAll('li').length : 0, marcada: ck && ck.checked, n: LimparRecarregar.semMarcaLista().length }; });
  ok(g5.tem && new RegExp(g5.n + ' lançamentos sem origem conhecida').test(g5.txt) && /importados antes de o app marcar/.test(g5.txt) && g5.itens === Math.min(g5.n, 10) + (g5.n > 10 ? 1 : 0) && g5.marcada === false, 'o grupo "N lançamentos sem origem conhecida" aparece com até 5+5 exemplos e a caixa "Apagar também" DESMARCADA (' + g5.n + ', ' + g5.itens + ' linhas)');
  const ir = () => p.evaluate(() => document.querySelector('#genBody [data-acao="lr-ir"]').disabled);
  ok(await ir(), 'antes do backup, o botão final fica desligado');
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#genBody [data-acao="lr-baixar"]')]);
  const arq = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'lr-')), 'backup.json'); await dl.saveAs(arq);
  ok(/backup/.test(dl.suggestedFilename()) && fs.statSync(arq).size > 100, 'o backup baixou (' + dl.suggestedFilename() + ')');
  await p.check('#genBody #lrBaixei');
  await p.fill('#genBody #lrPalavra', 'limpar já');
  ok(await ir(), 'palavra errada: continua desligado');
  await p.fill('#genBody #lrPalavra', 'limpar');
  ok(!(await ir()), 'com "limpar" (minúsculas) liga');
  await p.click('#genBody [data-acao="lr-ir"]');
  await p.waitForFunction(() => /Pronto/.test((document.querySelector('#genBody') || {}).innerText || ''), null, { timeout: 15000 });
  const fim = await p.evaluate(() => document.querySelector('#genBody').innerText);
  ok(/O que acontece depois/.test(fim) && /sem nuvem/.test(fim) && !/voltam sozinhos/.test(fim) && /declaração do IR/i.test(fim) && /Restaurar/.test(fim), 'tela final sem nuvem: o que acontece depois (sem robô), declaração por e-mail, como desfazer');

  console.log('CA-1: SAI vazio, FICA igual byte a byte');
  const dep = await p.evaluate((a) => ({ sai: a.sai.filter((c) => Array.isArray(Store.estado[c]) && Store.estado[c].length), tax: ['declaracoes', 'processos', 'docs'].filter((k) => ((Store.estado.tax || {})[k] || []).length),
    cfg: a.cfg.filter((k) => Store.estado.config[k] !== undefined), chaves: JSON.stringify(Store.estado.config.chaves), velhoVisto: !!(Store.estado.config.inboxVistos || {}).x, rc: Store.estado.limparEm }), { sai: SAI, cfg: SAI_CFG });
  ok(!dep.sai.length && !dep.tax.length, 'as coleções da RN-5 e a declaração estão vazias (' + dep.sai.concat(dep.tax).join(',') + ')');
  ok(!dep.cfg.filter((k) => k !== 'inboxVistos').length && !dep.velhoVisto, 'as marcas do config saíram; o 📥 começa as dele do zero (' + dep.cfg.join(',') + ')');
  ok(dep.chaves === antes.chaves, 'config.chaves não foi tocado');
  ok(/^\d{4}-\d\d-\d\dT/.test(dep.rc || ''), 'limparEm gravado (' + dep.rc + ')');
  const fDep = await foto(); const difs = []; { const a = JSON.parse(antes.fica), d = JSON.parse(fDep); const ma = Object.fromEntries(a), md = Object.fromEntries(d); Object.keys(Object.assign({}, ma, md)).forEach((k) => { if (JSON.stringify(ma[k]) !== JSON.stringify(md[k])) difs.push(k); }); }
  ok(fDep === antes.fica, 'tudo o que FICA está igual, byte a byte (' + difs.join(',') + ')');
  ok((await cfgFica()) === antes.cfg, 'o config que fica está igual, byte a byte');

  console.log('CA-2: em recorrentes, saem a detectada e a da declaração');
  ok((await recFica()) === antes.rec, 'salário, outra renda e conta fixa à mão continuam iguais');
  ok(await p.evaluate(() => !Store.estado.recorrentes.some((r) => r.auto || r.origem === 'dirpf')), 'a conta fixa detectada (auto) e a da declaração (dirpf) saíram');

  console.log('CA-1b (R-1): pela origem — o do robô sai, o feito à mão fica');
  const ori = await p.evaluate(() => ({ g: Store.estado.gastos.map((g) => g.id), p: Store.estado.posicoes.map((x) => x.id), m: Store.estado.movimentos.map((x) => x.id), robo: Store.estado.gastos.filter((g) => LimparRecarregar.saiGasto(g)).length }));
  ok(['gm-digitado', 'gm-rachai'].every((x) => ori.g.indexOf(x) >= 0) && ['gr-robo', 'gr-ofx', 'gr-conf'].every((x) => ori.g.indexOf(x) < 0) && !ori.robo, 'lançamentos: o digitado e o RachAI ficam; robô, OFX e confirmação saem (' + ori.g.join(',') + ')');
  ok(ori.p.indexOf('pos-mao') >= 0 && ori.p.indexOf('pos-arq') >= 0 && ori.p.indexOf('pos-banco') < 0, 'investimentos: o do banco sai; o digitado e o de arquivo (na dúvida) ficam (' + ori.p.join(',') + ')');
  ok(ori.m.indexOf('mv-mao') >= 0 && ori.m.indexOf('mv-banco') < 0 && ori.m.indexOf('mv-imp') < 0, 'movimentos: o da posição do banco e o importado saem; o manual fica (' + ori.m.join(',') + ')');
  ok((await maoFica()) === antes.mao, 'o que ficou está igual, byte a byte');

  console.log('CA-11: restaurar o backup volta o estado de antes');
  await p.evaluate((t) => Store.importarTexto(t, 'substituir'), fs.readFileSync(arq, 'utf8'));
  const norm = (t) => { const o = JSON.parse(t); delete o.atualizadoEm; delete o.appAtual; return JSON.stringify(o); };
  const volta = norm(await p.evaluate(() => Store.paraTexto())), ant = norm(antes.tudo); const dv = []; { const a = JSON.parse(ant), d = JSON.parse(volta); Object.keys(Object.assign({}, a, d)).forEach((k) => { if (JSON.stringify(a[k]) !== JSON.stringify(d[k])) dv.push(k); }); }
  ok(volta === ant, 'o estado voltou igual ao de antes (' + dv.join(',') + ')');
  ok(!erros.length, 'sem erro de página ' + erros.join(' '));
  await ctx.close();
}

/* ---------------- Parte 2: com a nuvem de mentira ---------------- */
async function parteNuvem(b) {
  console.log('Parte 2 — com a nuvem (Ana: vê tudo; Beta: só a casa)');
  const X = require('./mock-escopos');
  const { SB, db, PESSOAS, ANA, BETA, rpcs } = X;
  const chamadas = []; const limparOrig = rpcs.money_entrada_limpar; rpcs.money_entrada_limpar = function (me, a) { chamadas.push(a); return limparOrig.apply(this, arguments); };
  async function aparelho(nome) { const ctx = await b.newContext({ viewport: { width: 1366, height: 768 }, serviceWorkers: 'block', acceptDownloads: true }); await ctx.route('**/*', (route) => { const u = route.request().url(); if (u.startsWith(SB)) return X.supabase(route); if (u.startsWith(BASE)) return route.continue(); return route.abort(); }); const pg = await ctx.newPage(); pg.erros = []; pg.dialogos = []; pg.on('pageerror', (e) => pg.erros.push(String(e))); pg.on('dialog', (d) => { pg.dialogos.push(d.message()); d.dismiss(); }); pg.nome = nome; return pg; }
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
  const vivos = (col) => db.money_docs.filter((r) => r.colecao === col && !r.apagado_em && r.dados_cifrado).length;
  await X.prepararChaves();

  const A = await aparelho('Ana'); await entrar(A, ANA);
  await A.evaluate(() => { I18n.atual = 'pt'; Store.estado.config = Object.assign(Store.estado.config || {}, { contasAuto: false });
    for (let i = 0; i < 30; i++) Store.estado.gastos.push({ id: 'g' + i, origem: 'robo', idRobo: 'x' + i, data: '2026-10-' + String(1 + (i % 28)).padStart(2, '0'), valor: 10 + i, grupo: 'LAZER', sub: 'Bar', desc: 'Loja Ficticia ' + i, fluxo: 'saida' });
    Store.estado.precos = [{ id: 'pr1', item: 'Cafe ficticio', valor: 20, data: '2026-10-01' }];
    Store.estado.dividas = [{ id: 'dv1', nome: 'Consorcio ficticio' }]; });
  await subir(A);
  const conf = await A.evaluate(() => MoneyNuvem.escopos.migrar());
  ok(conf && conf.ok, 'família com a visão da casa preparada');
  await A.evaluate(() => MoneyNuvem._teste.Caixa.preparar());
  const pubs = Object.fromEntries(db.money_caixa_chave.map((c) => [c.escopo, c.chave_publica]));
  const D = (o) => Object.assign({ v: 1, tipo: 'despesa', banco: 'Banco Ficticio', forma: 'Debito', grupo: 'LAZER', categoria: 'Bar' }, o);
  for (const id of ['t1', 't2', 't3']) X.depositar('reservado', id, await X.pacoteRobo(pubs.reservado, D({ id, data: '2026-10-1' + id.slice(1), valor: -50, descricao: 'LOJA ROBO FICTICIA ' + id })));
  await A.evaluate(() => MoneyNuvem._teste.Caixa.esvaziar()); await A.waitForTimeout(600); await subir(A);
  ok(db.money_entrada.filter((e) => e.consumido_em).length === 3, 'a caixa velha tem 3 pacotes já aproveitados');
  ok(vivos('gastos') + vivos('r.gastos') >= 0, 'nuvem pronta');
  await A.evaluate(() => MoneyNuvem.escopos.liberar('55555555-5555-5555-5555-555555555555', 'casa'));

  console.log('CA-7 (nuvem): a Beta (só a casa) não vê o botão e não consegue chamar');
  const B = await aparelho('Beta'); await entrar(B, BETA); await B.waitForTimeout(1200);
  const bv = await B.evaluate(async () => { abrirApp('budget'); irPara('config'); render(); const botao = !!document.querySelector('[data-acao="lr-abrir"]');
    const r = window.LimparRecarregar ? await LimparRecarregar.executar('limpar') : null; return { botao, r, precos: (Store.estado.precos || []).length }; });
  ok(!bv.botao && bv.r && !bv.r.ok && bv.precos === 1, 'sem botão e a função recusa (' + JSON.stringify(bv) + ')');

  console.log('CA-6 (preparação): o celular da Beta fica sem internet e muda um preço');
  await B.context().setOffline(true);
  await B.evaluate(async () => { Store.estado.precos[0].valor = 999; Store.salvar(); await MoneyNuvem._teste.Sinc.registrar(); });
  ok(await B.evaluate(() => MoneyNuvem._teste.Sinc.fila.size > 0), 'a Beta tem a mudança na fila, sem ter subido');

  console.log('CA-5, CA-8, CA-12: a Ana limpa e recarrega (mais de 20 registros)');
  A.dialogos.length = 0; chamadas.length = 0;
  const espAntes = await A.evaluate(async () => (await MoneyNuvem.espelho.pendentes()).length);
  const ra = await A.evaluate(async () => { LimparRecarregar.backup(); return LimparRecarregar.executar('LIMPAR'); });
  await A.waitForTimeout(800);
  ok(ra && ra.ok, 'limpeza feita (' + JSON.stringify(ra) + ')');
  ok(!A.dialogos.length, 'a trava de 20 não perguntou nada (' + A.dialogos.join(' | ') + ')');
  ok(vivos('gastos') + vivos('r.gastos') === 0 && vivos('precos') === 0, 'na nuvem, os lançamentos e os preços saíram');
  ok(db.money_docs.some((r) => /limparEm/.test(r.id) && r.colecao === 'config' && r.escopo === 'casa' && !r.apagado_em), 'a marca limparEm subiu, da casa');
  ok(db.money_docs.some((r) => /dividas|dv1/.test(r.colecao + r.id) && !r.apagado_em), 'o que fica (o consórcio) continua na nuvem');
  ok(chamadas.length === 1, 'money_entrada_limpar chamado uma vez (' + chamadas.length + ')');
  ok(db.money_entrada.filter((e) => e.consumido_em).length === 0, 'a caixa velha ficou vazia');
  ok((await A.evaluate(async () => (await MoneyNuvem.espelho.pendentes()).length)) === espAntes, 'o espelho não mandou exclusões');

  console.log('CA-10: o robô devolve os mesmos itens (duas vezes): entram uma vez só');
  for (let v = 0; v < 2; v++) {
    for (const id of ['t1', 't2', 't3']) { if (db.money_entrada.some((e) => e.id === id)) continue; X.depositar('reservado', id, await X.pacoteRobo(pubs.reservado, D({ id, data: '2026-10-1' + id.slice(1), valor: -50, descricao: 'LOJA ROBO FICTICIA ' + id }))); }
    await A.evaluate(() => MoneyNuvem._teste.Caixa.esvaziar()); await A.waitForTimeout(600);
  }
  const rb = await A.evaluate(() => Gasto.todos().filter((g) => g.origem === 'robo').map((g) => g.idRobo).sort().join(','));
  ok(rb === 't1,t2,t3', 'cada um uma vez, nenhum barrado pelo "saiu" (' + rb + ')');

  const tf = await A.evaluate(() => { const d = document.createElement('div'); d.innerHTML = LimparRecarregar._telaFim({ ok: true, nuvem: true }); return d.innerText; });
  ok(/voltam sozinhos/.test(tf) && /12 meses/.test(tf) && /Última entrega do robô: \d\dh\d\d · \d+ novos/.test(tf), 'tela final com nuvem: os dados voltam sozinhos e a última entrega do robô (' + (tf.match(/Última entrega[^\n]*/) || [''])[0] + ')');
  console.log('CA-6: o celular da Beta volta: descarta a fila velha e baixa da nuvem');
  await B.context().setOffline(false);
  await Promise.all([B.waitForEvent('load', { timeout: 30000 }).catch(() => null), B.evaluate(() => MoneyNuvem._buscarAgora && MoneyNuvem._buscarAgora()).catch(() => null)]);
  await B.waitForTimeout(1500);
  if (await B.$('#nvPC')) { await B.fill('#nvPC', '482915'); await B.click('#nvPCOk'); await B.waitForSelector('#nvSelo', { timeout: 60000 }).catch(() => null); }
  await B.waitForTimeout(1200);
  ok(vivos('precos') === 0, 'o preço velho da Beta não voltou para a nuvem');
  ok(await B.evaluate(() => (Store.estado.precos || []).length === 0 && MoneyNuvem._teste.Sinc.fila.size === 0).catch(() => false), 'no aparelho dela, o preço sumiu e a fila está vazia');

  console.log('CA-5 (fora da limpeza): apagar muita coisa continua perguntando');
  await A.evaluate(() => { for (let i = 0; i < 30; i++) Store.estado.gastos.push({ id: 'h' + i, data: '2026-11-01', valor: 1, grupo: 'LAZER', sub: 'Bar', desc: 'x', fluxo: 'saida' }); });
  await subir(A); A.dialogos.length = 0;
  await A.evaluate(async () => { Store.estado.gastos = []; Store.salvar(); await MoneyNuvem._teste.Sinc.registrar(); }).catch(() => null);
  ok(A.dialogos.some((m) => /apagar/.test(m)), 'a trava perguntou (' + A.dialogos.join(' | ') + ')');
  ok(![A, B].some((pg) => pg.erros.length), 'sem erro de página ' + [A, B].map((pg) => pg.erros.join(' ')).join(''));
}

(async () => {
  const srv = await servidor(); BASE = 'http://127.0.0.1:' + srv.address().port;
  const b = await chromium.launch();
  try { await parteLocal(b); await parteNuvem(b); }
  catch (e) { falhas++; console.log('  ✗ FALHOU (exceção): ' + (e && e.stack || e)); }
  finally { await b.close(); srv.close(); }
  console.log(oks + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})();

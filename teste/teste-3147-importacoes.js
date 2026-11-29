/* =====================================================================
   teste/teste-3147-importacoes.js — 3.147: Desfazer importação por 7 dias (modulos/importacoes.js) e a tela da declaração em espanhol.
   Dados FICTÍCIOS: o mesmo .DEC de exemplo do teste-3146-irpf.js (montado lá, lido daqui). Confere:
   1) já existe no app um imóvel "AP EXEMPLO RUA FICTICIA" (R$ 100.000) e uma posição de outra coisa; importar a declaração atualiza o
      imóvel (R$ 123.456,00) e cria o resto; vira um lote "Declaração do IR 2026" com N criados e 1 atualizado;
   2) Carteira → "Importações": o lote com [Desfazer importação] e "dá para desfazer até <data>"; o aviso depois de salvar fala disso;
   3) Desfazer (com confirmação): some o que a importação criou (o carro, a declaração guardada), o imóvel volta a R$ 100.000 com a data
      de antes; a posição que já existia não muda; o cartão some;
   3b) com a carteira vazia (a importação só mexeu no patrimônio sem liquidez) o cartão aparece do mesmo jeito;
   4) depois de 7 dias o lote não aparece mais (e não dá para desfazer);
   5) a coleção importacoes é reservada (quem vê "Só a casa" não recebe a cópia);
   6) ES: a tela "Revisar la declaración leída" com os rótulos, a prévia e os grupos em espanhol; o cartão "Importaciones"; 390 px.
   Uso: node teste/teste-3147-importacoes.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
const src = fs.readFileSync(path.join(RAIZ, 'teste/teste-3146-irpf.js'), 'utf8');
const dec = new Function(src.slice(src.indexOf('function pad('), src.indexOf('/* a saída do irpf.py')) + '; return dec;')();
const LOCAL = { v: 1, config: { fitaLigada: false, pessoasV: 2, pessoasFora3142: 1 }, recorrentes: [], cartoes: [], gastos: [],
  posicoes: [{ id: 'pos1', ticker: 'TESTE11', nome: 'Fundo Exemplo', tipo: 'fii', qtd: 10, pm: 100, data: '2025-01-10' }],
  patrimonio_iliquido: [{ id: 'il1', nome: 'AP EXEMPLO RUA FICTICIA', tipo: 'imovel', inst: '', valor: 100000, data: '2024-12-31', obs: '' }] };

(async () => {
  const arq = path.join(os.tmpdir(), 'declaracao-ficticia-3147.DEC'); fs.writeFileSync(arq, Buffer.from(dec(), 'latin1'));
  const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  try {
    const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: 'block' });
    await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
    await ctx.addInitScript((t) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('investifyme.dados.v1', t); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); sessionStorage.setItem('s', '1'); } }, JSON.stringify(LOCAL));
    const p = await ctx.newPage(); p.erros = []; p.on('pageerror', (e) => p.erros.push(String(e)));
    let dialogo = ''; p.on('dialog', (d) => { dialogo = d.message(); d.accept(); });
    await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && typeof Importacoes !== 'undefined');
    await p.evaluate(() => { I18n.atual = 'pt'; Assist.marcarTutorial(); ST.config.assistOne = false; AssistOne.aplicar(); abrirApp('tax'); irPara('t-declaracoes'); });
    const toasts = () => p.evaluate(() => (document.querySelector('#toasts') || {}).textContent || '');

    console.log('1) importar a declaração');
    await p.setInputFiles('#txArquivo', arq); await p.waitForSelector('#assetModalBody .dec-esc', { timeout: 20000 });
    await p.click('#assetModalBody [data-acao="tx-dec-salvar"]'); await p.waitForTimeout(300);
    await p.evaluate(() => fechar('genModal'));
    const s1 = await p.evaluate(() => ({ il: JSON.parse(JSON.stringify(PatrimonioIliquido.lista())), dec: ST.tax.declaracoes.length, lotes: JSON.parse(JSON.stringify(Importacoes.lista())) }));
    const ap = s1.il.find((x) => x.id === 'il1');
    ok(ap && ap.valor === 123456 && s1.il.some((x) => /CARRO EXEMPLO/.test(x.nome)) && s1.dec === 1, 'o imóvel que existia foi atualizado (R$ 123.456) e o carro entrou; a declaração ficou guardada');
    const l = s1.lotes[0] || {}, nc = Object.keys(l.criados || {}).reduce((s, k) => s + l.criados[k].length, 0);
    ok(s1.lotes.length === 1 && l.rotulo === 'declaracao:2026' && (l.alterados.patrimonio_iliquido || []).length === 1 && (l.criados['tax.declaracoes'] || []).length === 1 && nc >= 2,
      'um lote "Declaração do IR 2026": ' + nc + ' criados e 1 atualizado (com a cópia de antes)');
    ok(/Dá para desfazer por 7 dias em Carteira → Importações\./.test(await toasts()), 'o aviso depois de salvar: "Dá para desfazer por 7 dias em Carteira → Importações."');

    console.log('2) Carteira → Importações');
    await p.evaluate(() => { abrirApp('investify'); irPara('carteira'); render(); });
    const c = await p.evaluate(() => { const x = document.querySelector('.imp-cartao'); return x ? x.textContent.replace(/\s+/g, ' ') : ''; });
    ok(/Importações/.test(c) && /Declaração do IR 2026/.test(c) && /1 atualizado · dá para desfazer até/.test(c) && /Desfazer importação/.test(c), 'o cartão: "Declaração do IR 2026 · N criados, 1 atualizado · dá para desfazer até …" [Desfazer importação] — ' + c.slice(0, 160));

    console.log('3) desfazer');
    await p.click('.imp-cartao [data-acao="imp-desfazer"]'); await p.waitForTimeout(300);
    const s2 = await p.evaluate(() => ({ il: JSON.parse(JSON.stringify(PatrimonioIliquido.lista())), dec: ST.tax.declaracoes.length, pos: JSON.parse(JSON.stringify(ST.posicoes)), card: !!document.querySelector('.imp-cartao') }));
    ok(/Desfazer "Declaração do IR 2026"\? Sai o que essa importação criou e volta como estava o que ela mudou\./.test(dialogo), 'pergunta antes: "Desfazer …? Sai o que essa importação criou e volta como estava o que ela mudou."');
    const ap2 = s2.il.find((x) => x.id === 'il1');
    ok(ap2 && ap2.valor === 100000 && ap2.data === '2024-12-31' && !s2.il.some((x) => /CARRO/.test(x.nome)) && s2.il.length === 1, 'o imóvel voltou a R$ 100.000 com a data de antes; o carro saiu');
    ok(s2.dec === 0 && s2.pos.length === 1 && s2.pos[0].id === 'pos1' && s2.pos[0].qtd === 10, 'a declaração guardada saiu; a posição que já existia ficou como estava');
    ok(!s2.card && /Importação desfeita: \d+ itens saíram, 1 voltou como era\./.test(await toasts()), 'o cartão some e o aviso diz quantos saíram e quantos voltaram');

    console.log('3b) carteira vazia');
    const vazia = await p.evaluate(() => { const pos = ST.posicoes; ST.posicoes = []; ST.importacoes.push({ id: 'so-il', em: new Date().toISOString(), rotulo: 'Só patrimônio', criados: { patrimonio_iliquido: ['x'] }, alterados: {} });
      render(); const r = !!document.querySelector('.imp-cartao [data-id="so-il"]'); ST.importacoes = ST.importacoes.filter((x) => x.id !== 'so-il'); ST.posicoes = pos; render(); return r; });
    ok(vazia, 'com a carteira vazia o cartão "Importações" aparece do mesmo jeito (no topo)');
    console.log('4) só por 7 dias');
    const sete = await p.evaluate(() => { const l = { id: 'velho', em: new Date(Date.now() - 8 * 86400000).toISOString(), rotulo: 'Velha', criados: { posicoes: ['pos1'] }, alterados: {} };
      ST.importacoes.push(l); const vis = Importacoes.lista().some((x) => x.id === 'velho'); const r = Importacoes.desfazer('velho'); return { vis, r, pos: ST.posicoes.length }; });
    ok(!sete.vis && sete.r === null && sete.pos === 1, 'um lote de 8 dias atrás não aparece e não desfaz nada');

    console.log('5) reservado');
    ok(await p.evaluate(() => Escopo.de('importacoes', ST.importacoes[0]) === 'reservado'), 'a coleção importacoes é reservada (a visão da casa não recebe)');

    console.log('6) espanhol');
    await p.evaluate(() => { I18n.atual = 'es'; abrirApp('tax'); irPara('t-declaracoes'); });
    await p.setInputFiles('#txArquivo', arq); await p.waitForSelector('#assetModalBody .dec-esc', { timeout: 20000 });
    const es = await p.evaluate(() => ({ t: document.getElementById('assetModalTitle').textContent, b: document.getElementById('assetModalBody').innerText }));
    ok(es.t === 'Revisar la declaración leída' && /Leí el archivo de la declaración: 5 bienes/.test(es.b), 'ES: título e aviso: ' + es.t);
    ok(/Qué hacer con esta declaración/.test(es.b) && /Todo aquí es la posición a 31\/Dic\/2025/.test(es.b) && /marcar todo/.test(es.b) && /\bnuevo\b/.test(es.b) && /Ejercicio/.test(es.b) && /Bienes y derechos \(5 elementos\)/.test(es.b) && /Inmuebles/.test(es.b) && /Guardar/.test(es.b),
      'ES: a prévia, os rótulos, os bens por grupo e os botões em espanhol');
    const restoEn = ['What to do with this return', 'Filing year', 'Assets (', 'Real estate', 'Payments made', 'Check deductions against the app'].filter((x) => es.b.indexOf(x) >= 0);
    ok(!restoEn.length, 'ES: nada sobrou em inglês nessa tela' + (restoEn.length ? ': ' + restoEn.join(' | ') : ''));
    await p.click('#assetModalBody [data-acao="tx-dec-salvar"]'); await p.waitForTimeout(300); await p.evaluate(() => fechar('genModal'));
    await p.evaluate(() => { abrirApp('investify'); irPara('carteira'); render(); });
    const cES = await p.evaluate(() => (document.querySelector('.imp-cartao') || {}).textContent || '');
    ok(/Importaciones/.test(cES) && /Deshacer importación/.test(cES) && /Declaración de la renta 2026/.test(cES), 'ES: o cartão "Importaciones", o lote "Declaración de la renta 2026" [Deshacer importación]');
    ok(/Declaración guardada\./.test(await toasts()) && /Se puede deshacer durante 7 días en Cartera → Importaciones\./.test(await toasts()), 'ES: o aviso depois de salvar em espanhol');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= 391), '390 px: sem rolagem para o lado');
    ok(p.erros.length === 0, 'sem erro de página' + (p.erros.length ? ': ' + p.erros.join(' | ') : ''));
  } catch (e) { falhas++; console.log('  ✗ FALHOU: ' + (e && e.stack || e)); }
  finally { await b.close(); srv.close(); }
  console.log((falhas ? '✗ ' : '✓ ') + oks + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})();

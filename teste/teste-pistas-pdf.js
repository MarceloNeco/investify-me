/* =====================================================================
   teste/teste-pistas-pdf.js — 🔑 Dados para abrir arquivos com senha (modulos/pistas-pdf.js 1.2.0 → tela comum senhas-arquivos.js).
   Dados FICTÍCIOS: o CNPJ 11.222.333/0001-81 é o exemplo de documentação (de ninguém da família); rótulos inventados.
   Confere: o cartão em Configurações com [Abrir]; a tela comum abre por cima e chama o servidor só por MoneyNuvem.intake
   (simulado aqui), com o grupo da família; adicionar manda p_group/p_label/p_kind/p_value e o número inteiro não fica no aparelho;
   o erro do servidor (hint intake.fp.not_manager) vira "Só o responsável da família cadastra."; fechar volta para Configurações (o
   Voltar do app não sai da tela); a lista antiga (3.141) só para ler, com "Mudou de lugar"; quem vê "Só a casa" não vê; os dois
   interruptores (senhas-arquivos e o antigo pistas-pdf); recursos-do-app.json e o mapa do AssistONE; EN e ES; 390 px.
   3.148 (1.2.0): o cartão mostra a lista NOVA, mascarada, lida do servidor ("Nada cadastrado ainda" sem itens) e lê de novo ao fechar a
   tela comum; com a lista nova cheia, a antiga some do app e vai ao robô o pacote 'pistas' com apagar de todos os ids antigos; quem
   vê "Só a casa" vê só a quantidade ("7 cadastrados pelo responsável"), que vem de ST.config.senhasArquivosN (config da casa).
   Uso: node teste/teste-pistas-pdf.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
const LOCAL = { v: 1, config: { fitaLigada: false }, posicoes: [], recorrentes: [], cartoes: [], gastos: [] };

(async () => {
  const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  try {
    const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: 'block' });
    await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
    await ctx.addInitScript((t) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('investifyme.dados.v1', t); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); sessionStorage.setItem('s', '1'); } }, JSON.stringify(LOCAL));
    const p = await ctx.newPage(); p.erros = []; p.on('pageerror', (e) => p.erros.push(String(e)));
    let dialogo = 'aceita'; p.on('dialog', (d) => { p.ultimoDialogo = d.message(); dialogo === 'aceita' ? d.accept() : d.dismiss(); });
    await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && typeof PistasPdf !== 'undefined' && typeof SolverSenhasArquivos !== 'undefined');
    await p.evaluate(() => { I18n.atual = 'pt'; Assist.marcarTutorial(); ST.config.assistOne = false; AssistOne.aplicar(); abrirApp('budget');
      /* o servidor do motor-intake simulado, atrás da porta MoneyNuvem.intake (nuvem.js): guarda as chamadas */
      window.__rpc = []; window.__itens = []; window.__erro = null; window.__pac = [];
      MoneyNuvem.espelho = { enfileirar: async (o) => { window.__pac.push(JSON.parse(JSON.stringify(o))); return true; } };
      MoneyNuvem.intake = { grupo: () => 'grupo-ficticio-1', rpc: async (nome, a) => { window.__rpc.push([nome, JSON.parse(JSON.stringify(a))]);
        if (window.__erro) { const e = new Error('x'); e.status = 400; e.hint = window.__erro; throw e; }
        if (nome === 'intake_file_password_list') return window.__itens.slice();
        if (nome === 'intake_file_password_add') { const x = { id: 'id-' + (window.__itens.length + 1), label: a.p_label, kind: a.p_kind, hint: String(a.p_value).replace(/\D/g, '').slice(-2) }; window.__itens.push(x); return [{ id: x.id, hint: x.hint }]; }
        if (nome === 'intake_file_password_delete') { window.__itens = window.__itens.filter((x) => x.id !== a.p_id); return true; }
        throw new Error('nome ' + nome); } }; });
    /* a sanfona das Configurações dobra os cartões logo depois do render: espera ela e abre o cartão */
    const cfg = async () => { await p.evaluate(() => { irPara('config'); cfgSecao = 'todos'; render(); });
      await p.waitForFunction(() => { const c = document.querySelector('.pp-cfg'); return !!c && c.classList.contains('cfg-acc'); });
      if (!(await p.evaluate(() => document.querySelector('.pp-cfg').classList.contains('aberta')))) await p.click('.pp-cfg > .card-head h3');
      await p.waitForFunction(() => document.querySelector('.pp-cfg').classList.contains('aberta')); };
    const tela = () => p.evaluate(() => { const v = document.querySelector('.view.active,.view:not(.hidden)'); return (document.body.dataset.view || '') + '|' + (typeof viewAtual !== 'undefined' ? viewAtual : (v && v.id) || ''); });

    console.log('1) o cartão em Configurações');
    await cfg();
    const c0 = await p.evaluate(() => { const c = document.querySelector('.pp-cfg'); return c ? { t: c.textContent, rec: c.dataset.recurso, aj: c.dataset.ajuda, ab: c.querySelectorAll('[data-acao="pp-abrir"]').length, antigos: !!c.querySelector('.pp-antigos') } : null; });
    ok(c0 && /🔑 Dados para abrir arquivos com senha/.test(c0.t) && /PDF, Excel ou ZIP/.test(c0.t) && c0.ab === 1 && !c0.antigos, 'o cartão "🔑 Dados para abrir arquivos com senha" com [Abrir]; sem lista antiga quando não há');
    ok(c0 && c0.rec === 'senhas-arquivos' && c0.aj === 'pistas-pdf', 'data-recurso="senhas-arquivos" e data-ajuda="pistas-pdf" (o lugar do mapa continua)');
    await p.waitForFunction(() => /Nada cadastrado ainda\./.test(document.querySelector('.pp-cfg .pp-nova').textContent));
    ok(true, 'o cartão lê a lista nova do servidor: "Nada cadastrado ainda."');
    ok(await p.evaluate(() => { const a = document.querySelector('.tc-cfg'), b = document.querySelector('.pp-cfg'); return !!a && !!b && (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) > 0; }), 'fica logo depois de "Contas de outras pessoas que chegam no e-mail"');

    console.log('2) [Abrir]: a tela comum, pelo servidor da família');
    const antes = await tela();
    await p.evaluate(() => { window.__rpc = []; });
    await p.click('.pp-cfg [data-acao="pp-abrir"]');
    await p.waitForFunction(() => document.querySelector('#senhasArquivos .ssa-vazio') && !/Carregando/.test(document.querySelector('#senhasArquivos').textContent));
    const t1 = await p.evaluate(() => ({ t: document.querySelector('#senhasArquivos').textContent, z: getComputedStyle(document.querySelector('#senhasArquivos')).zIndex, r: window.__rpc.slice() }));
    ok(/Dados para abrir arquivos com senha/.test(t1.t) && /Nada cadastrado ainda/.test(t1.t) && t1.z === '9992', 'abre a tela comum por cima (z 9992), vazia');
    ok(JSON.stringify(t1.r) === '[["intake_file_password_list",{"p_group":"grupo-ficticio-1"}]]', 'pede a lista com o grupo da família: ' + JSON.stringify(t1.r));
    await p.click('#senhasArquivos [data-ssa="novo"]'); await p.fill('#ssaRotulo', 'Empresa Exemplo'); await p.click('#senhasArquivos [data-tipo="cnpj"]'); await p.fill('#ssaValor', '11.222.333/0001-81');
    await p.click('#senhasArquivos [data-ssa="salvar"]'); await p.waitForFunction(() => /Empresa Exemplo · CNPJ ···81/.test(document.querySelector('#senhasArquivos').textContent));
    const ad = await p.evaluate(() => window.__rpc.filter((x) => x[0] === 'intake_file_password_add'));
    ok(ad.length === 1 && JSON.stringify(ad[0][1]) === '{"p_group":"grupo-ficticio-1","p_label":"Empresa Exemplo","p_kind":"cnpj","p_value":"11.222.333/0001-81"}', 'Salvar manda {p_group, p_label, p_kind, p_value} e a lista mostra "Empresa Exemplo · CNPJ ···81"');
    const vaza = await p.evaluate(() => { Store.salvar(); const tudo = Object.keys(localStorage).map((k) => localStorage.getItem(k)).join(' ') + JSON.stringify(ST) + document.body.innerHTML; return /11222333|11\.222\.333|0001-81|000181/.test(tudo); });
    ok(!vaza, 'o número inteiro não fica no aparelho (dados salvos, outras chaves nem na tela)');
    await p.click('#senhasArquivos [data-ssa="fechar"]'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => !document.getElementById('senhasArquivos')) && (await tela()) === antes && await p.evaluate(() => !!document.querySelector('.pp-cfg')), 'fechar (✕) volta para Configurações, no mesmo lugar (' + antes + ')');
    await p.waitForFunction(() => /Empresa Exemplo · CNPJ ···81/.test(document.querySelector('.pp-cfg .pp-nova').textContent), null, { timeout: 5000 }).catch(() => {});
    const cn = await p.evaluate(() => ({ t: document.querySelector('.pp-cfg .pp-nova').textContent, ab: document.querySelector('.pp-cfg').classList.contains('aberta'), n: ST.config.senhasArquivosN }));
    ok(/Cadastrados \(1\)/.test(cn.t) && /Empresa Exemplo · CNPJ ···81/.test(cn.t) && cn.ab, 'ao fechar, o cartão (ainda aberto) mostra a lista nova mascarada: ' + cn.t);
    ok(cn.n === 1, 'a quantidade fica em ST.config.senhasArquivosN (para quem vê "Só a casa"): ' + cn.n);
    await p.click('.pp-cfg [data-acao="pp-abrir"]'); await p.waitForSelector('#senhasArquivos .ssa-lista');
    await p.goBack(); await p.waitForTimeout(300);
    ok(await p.evaluate(() => !document.getElementById('senhasArquivos')) && (await tela()) === antes, 'o Voltar do celular fecha a tela comum e fica em Configurações');

    console.log('3) o erro do servidor, traduzido');
    await p.evaluate(() => { window.__erro = 'intake.fp.not_manager'; }); await cfg();
    await p.click('.pp-cfg [data-acao="pp-abrir"]'); await p.waitForFunction(() => document.querySelector('#senhasArquivos .ssa-msg'));
    ok(/Só o responsável da família cadastra\./.test(await p.evaluate(() => document.querySelector('#senhasArquivos').textContent)), 'quem não é responsável: "Só o responsável da família cadastra." (o hint chega pelo erro)');
    await p.evaluate(() => { SolverSenhasArquivos.fechar(); window.__erro = null; });
    const semG = await p.evaluate(async () => { const g = MoneyNuvem.intake.grupo; MoneyNuvem.intake.grupo = () => ''; SolverSenhasArquivos.abrir(); const t = document.querySelector('#senhasArquivos').textContent; SolverSenhasArquivos.fechar(); MoneyNuvem.intake.grupo = g; return t; });
    ok(/Entre na sua conta e na família para cadastrar\./.test(semG), 'sem a nuvem da família aberta: "Entre na sua conta e na família para cadastrar."');

    console.log('4) a lista antiga (3.141), só para ler');
    const ler = () => p.evaluate(async () => { PistasPdf.ler(); await new Promise((r) => setTimeout(r, 150)); });
    await p.evaluate(() => { window.__guarda = window.__itens; window.__itens = []; ST.pistas_pdf = [{ id: 'pp1', rotulo: 'Pessoa Exemplo', tipo: 'cpf', final2: '35', criadoEm: '2026-11-27T10:00:00Z' }, { id: 'pp2', rotulo: 'Firma Exemplo', tipo: 'cnpj', final2: '81', criadoEm: '2026-11-27T10:00:00Z' }]; });
    await ler(); await cfg();
    const an = await p.evaluate(() => { const c = document.querySelector('.pp-cfg .pp-antigos'); return c ? { t: c.textContent, ab: c.querySelectorAll('[data-acao="pp-abrir"]').length, btn: c.querySelectorAll('li button').length } : null; });
    ok(an && /Mudou de lugar:/.test(an.t) && /Pessoa Exemplo · CPF •••\.•••\.•••-35/.test(an.t) && an.ab === 1 && an.btn === 0, 'lista nova vazia: "Mudou de lugar: … [Abrir]" e a lista antiga mascarada, sem Apagar');
    ok(await p.evaluate(() => window.__pac.length === 0 && ST.pistas_pdf.length === 2), 'com a lista nova vazia, a antiga fica e nada vai ao robô');
    await p.evaluate(() => { window.__itens = window.__guarda; }); await ler();
    const mg = await p.evaluate(() => ({ pac: window.__pac, antiga: ST.pistas_pdf.length, bloco: !!document.querySelector('.pp-cfg .pp-antigos'), t: document.querySelector('.pp-cfg .pp-nova').textContent }));
    ok(!mg.bloco && /Empresa Exemplo · CNPJ ···81/.test(mg.t), 'com a lista nova cheia, o bloco "Mudou de lugar" some e fica só a lista nova');
    ok(mg.antiga === 0 && mg.pac.length === 1 && mg.pac[0].acao === 'pistas' && JSON.stringify(mg.pac[0].apagar) === '["pp1","pp2"]' && mg.pac[0].adicionar.length === 0, 'a lista antiga sai do app e o robô recebe o pacote "pistas" com apagar de todos os ids antigos: ' + JSON.stringify(mg.pac.map((x) => x.apagar)));
    await cfg(); ok(await p.evaluate(() => !document.querySelector('.pp-cfg .pp-antigos') && window.__pac.length === 1), 'abrir Configurações de novo: nada de lista antiga nem pacote repetido');

    console.log('5) só quem vê tudo, interruptores');
    const casa = await p.evaluate(() => { const o = Escopo.soCasa, n0 = ST.config.senhasArquivosN; Escopo.soCasa = () => true; const r = {};
      for (const n of [7, 1, 0]) { ST.config.senhasArquivosN = n; irPara('config'); cfgSecao = 'todos'; render(); const c = document.querySelector('.pp-cfg');
        r[n] = c ? { t: c.querySelector('.pp-qtd') ? c.querySelector('.pp-qtd').textContent : '', li: c.querySelectorAll('li').length, ab: c.querySelectorAll('[data-acao="pp-abrir"]').length } : null; }
      PistasPdf.abrir(); r.tela = !!document.getElementById('senhasArquivos'); r.cfg = Escopo.deConfig('senhasArquivosN'); r.rpc = window.__rpc.length;
      Escopo.soCasa = o; ST.config.senhasArquivosN = n0; return r; });
    ok(casa[7] && casa[7].t === '7 cadastrados pelo responsável' && casa[7].li === 0 && casa[7].ab === 0, 'quem vê "Só a casa": "7 cadastrados pelo responsável", sem a lista nem [Abrir]');
    ok(casa[1] && casa[1].t === '1 cadastrado pelo responsável' && casa[0] && casa[0].t === 'Nada cadastrado ainda pelo responsável.', 'singular e nada: "1 cadastrado…" / "Nada cadastrado ainda pelo responsável."');
    ok(!casa.tela && casa.cfg === 'casa', 'quem vê "Só a casa" não abre a tela; senhasArquivosN é config da casa (os números nunca)');
    for (const id of ['senhas-arquivos', 'pistas-pdf']) {
      ok(await p.evaluate((x) => { const o = window.SolverRecursos; window.SolverRecursos = { ligado: (i, d) => i === x ? false : d, valor: (k, d) => d, aoMudar: () => {} }; irPara('config'); cfgSecao = 'todos'; render(); const r = !document.querySelector('.pp-cfg'); window.SolverRecursos = o; return r; }, id), 'interruptor "' + id + '" desligado no RootifyONE: o cartão some');
    }
    const recs = JSON.parse(fs.readFileSync(path.join(RAIZ, 'recursos-do-app.json'), 'utf8')).recursos.map((x) => x.id);
    const lug = JSON.parse(fs.readFileSync(path.join(RAIZ, 'assistone-mapa.json'), 'utf8')).lugares.find((x) => x.id === 'pistas-pdf');
    ok(recs.indexOf('senhas-arquivos') >= 0 && recs.indexOf('pistas-pdf') >= 0 && !!lug && lug.tela === 'config', 'recursos-do-app.json tem "senhas-arquivos" e "pistas-pdf"; o mapa do AssistONE tem o lugar');
    ok(!/rpc\('intake_file_password_values'/.test(fs.readFileSync(path.join(RAIZ, 'senhas-arquivos.js'), 'utf8')) && !/intake_file_password_values/.test(fs.readFileSync(path.join(RAIZ, 'nuvem.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')), 'ninguém chama intake_file_password_values (nem a tela nem a porta do nuvem.js)');

    console.log('6) idiomas e celular');
    await p.evaluate(() => { ST.pistas_pdf = []; });
    for (const [l, rx, rx2] of [['en', /Details to open password-protected files/, /Nothing added yet/], ['es', /Datos para abrir archivos con contraseña/, /Nada registrado todavía/]]) {
      await p.evaluate((x) => { I18n.atual = x; window.__itens = []; }, l); await cfg();
      await ler(); const tc = await p.evaluate(() => document.querySelector('.pp-cfg').textContent);
      await p.click('.pp-cfg [data-acao="pp-abrir"]'); await p.waitForFunction(() => document.querySelector('#senhasArquivos .ssa-vazio') && document.querySelector('#senhasArquivos .ssa-lista, #senhasArquivos .btn, #senhasArquivos [data-ssa="novo"]'));
      const tt = await p.evaluate(() => document.querySelector('#senhasArquivos').textContent);
      ok(rx.test(tc) && rx2.test(tc) && rx.test(tt) && rx2.test(tt), l.toUpperCase() + ': o cartão (com a lista nova vazia) e a tela comum traduzidos');
      const cc = await p.evaluate((x) => { const o = Escopo.soCasa; Escopo.soCasa = () => true; ST.config.senhasArquivosN = 7; irPara('config'); cfgSecao = 'todos'; render(); const t = document.querySelector('.pp-cfg .pp-qtd').textContent; Escopo.soCasa = o; return t; }, l);
      ok(cc === (l === 'en' ? '7 added by the guardian' : '7 registrados por el responsable'), l.toUpperCase() + ': a quantidade para quem vê "Só a casa": ' + cc);
      await p.evaluate(() => SolverSenhasArquivos.fechar());
    }
    await p.evaluate(() => { I18n.atual = 'pt'; });
    await p.setViewportSize({ width: 390, height: 800 }); await cfg();
    await p.click('.pp-cfg [data-acao="pp-abrir"]'); await p.waitForSelector('#senhasArquivos [data-ssa="novo"]'); await p.click('#senhasArquivos [data-ssa="novo"]'); await p.waitForTimeout(80);
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= 391 && !!document.querySelector('#ssaValor') && document.querySelector('#senhasArquivos .ssa').getBoundingClientRect().width === 390), '390 px: a folha ocupa a tela toda, sem rolagem para o lado');
    await p.screenshot({ path: path.join(require('os').tmpdir(), 'pistas-390.png') });
    ok(p.erros.length === 0, 'sem erro de página' + (p.erros.length ? ': ' + p.erros.join(' | ') : ''));
  } catch (e) { falhas++; console.log('  ✗ FALHOU: ' + (e && e.stack || e)); }
  finally { await b.close(); srv.close(); }
  console.log((falhas ? '✗ ' : '✓ ') + oks + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})();

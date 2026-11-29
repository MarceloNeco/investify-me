/* =====================================================================
   teste/teste-3146-irpf.js — 3.146: a declaração do IR pelo arquivo .DEC (modulos/irpf-dec.js) e a prévia que lembra (declaracao-escolhas 1.2.0).
   Dados FICTÍCIOS: o .DEC é montado aqui com as posições do leitor do robô (financas-robo, leitores/irpf.py); nomes "Exemplo", o CNPJ e o CPF
   de exemplo de documentação. Confere:
   1) o leitor JS dá EXATAMENTE a saída do irpf.py para o mesmo arquivo (ESPERADO = a saída do Python, guardada aqui), sem nenhum CPF;
   2) FiscalONE → Importar declaração com o .DEC: a prévia abre ("Li o arquivo da declaração: 5 bens (a soma confere…)"); o imóvel e o
      carro novos vêm MARCADOS; a conta encerrada (valor 0) não aparece; a conta pequena (até R$ 1.000) vem desmarcada; a ação XYZ vem
      com o ticker e a quantidade do .DEC;
   3) desmarcar o carro e salvar: o imóvel entra no patrimônio sem liquidez, o carro não; a declaração fica guardada inteira
      (ST.tax.declaracoes, origem 'dec'); a decisão fica guardada ("entra"/"nao");
   4) a mesma declaração de novo: o carro vem DESMARCADO, com o selo "pula" ("você não quis antes", 3.150);
   5) pelo robô: o comprovante (subtipo declaracao_ir → 'outro', ficha.declaracao) aparece no 📥 "Chegou a sua declaração do IR 2026:
      4 bens, R$ …" [Ver e confirmar] e não na lista de comprovantes; o botão abre a mesma prévia; depois de salvar, o item sai do 📥;
   6) EN e ES no item do 📥; 390 px sem rolagem para o lado; nenhum erro de página.
   Uso: node teste/teste-3146-irpf.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
/* o .DEC FICTÍCIO (as posições do leitor do robô): nada aqui é de alguém */
function pad(s, n) { s = String(s); while (s.length < n) s += ' '; return s.slice(0, n); }
function n13(v) { return String(v).padStart(13, '0'); }
function b27(desc, v1, v2, grupo, tick, flag, cnpj) {
  var l = '27' + '00000000000' + '01' + '0105' + pad(desc, 512) + n13(v1) + n13(v2);
  l = pad(l, 1041) + (cnpj || '00000000000000');
  l = pad(l, 1085) + '000' + (flag || 'T') + '00000000000' + grupo;
  l = pad(l, 1131) + (tick ? '000000000000' + '1' + tick : '0000000000000');
  return pad(l, 1251);
}
function b27ex(desc, v1, v2, grupo, tick) { return b27(desc, v1, v2, grupo, tick).replace(/^(.{16})105/, '$1249'); }
function dec() {
  var bens = [
    b27('AP EXEMPLO RUA FICTICIA, CPF 000.000.000-00 DO VENDEDOR', 10000000, 12345600, '01'),
    b27('AVENUE XYZ - EXEMPLO INC - QTDE 2,5', 0, 500000, '03', 'XYZ'),
    b27('CONTA ANTIGA', 1000, 0, '06'),
    b27('CONTA CORRENTE BANCO EXEMPLO', 50000, 80000, '06', '', 'T', '11222333000181'),
    b27('CARRO EXEMPLO FIPE 001234-5', 4000000, 3800000, '02')
  ];
  var soma = 12345600 + 500000 + 80000 + 3800000;
  var linhas = ['IRPF    20262025' + pad('', 200), '20' + '0'.repeat(40) + n13(soma) + '0'.repeat(30)].concat(bens);
  /* pagamento: escola (código 01) e consulta (código 10, profissional com CPF: só os 2 últimos dígitos) */
  linhas.push(pad('26' + '00000000000' + '01' + '00000' + '11222333000181' + 'ESCOLA EXEMPLO' + '   ' + n13(1200000) + '0'.repeat(26) + '0' + 'D' + 'MENSALIDADES DO ANO', 700));
  linhas.push(pad('26' + '00000000000' + '10' + '00000' + '000000000191' .slice(0, 11) + '   ' + 'CLINICA EXEMPLO' + '   ' + n13(30000) + '0'.repeat(26) + '0' + 'T' + 'CONSULTA, CPF 111.444.777-35', 700));
  linhas.push(pad('21' + '00000000000' + '11222333000181' + pad('EMPRESA EXEMPLO LTDA', 60) + n13(12000000) + n13(1300000) + n13(2500000), 300));
  linhas.push(pad('84' + '00000000000' + 'T' + '00000000000' + '0012' + '11222333000181' + pad('BANCO EXEMPLO', 60) + n13(15000), 300));
  linhas.push(pad('88' + '00000000000' + 'T' + '00000000000' + '0006' + '11222333000181' + pad('BANCO EXEMPLO', 60) + n13(42000), 300));
  linhas.push(pad('25' + '00000000000' + '00000' + '21' + pad('CRIANCA EXEMPLO DA SILVA', 60) + '15032015', 200));
  return linhas.join('\r\n');
}


/* a saída do irpf.py do robô para dec() (python3: json.dumps(irpf.ler(...), sort_keys=True)) */
const ESPERADO = {"ano": "2025", "bens": [{"cnpj_instituicao": "", "de_dependente": false, "descricao": "AP EXEMPLO RUA FICTICIA, CPF *** DO VENDEDOR", "encerrado": false, "exterior": false, "grupo": "01", "grupo_nome": "Imóveis", "pais": "105", "quantidade": null, "ticker": "", "tipo_bem": "imovel", "valor": 123456.0, "valor_ano_anterior": 100000.0}, {"cnpj_instituicao": "", "de_dependente": false, "descricao": "AVENUE XYZ - EXEMPLO INC - QTDE 2,5", "encerrado": false, "exterior": false, "grupo": "03", "grupo_nome": "Participações societárias", "pais": "105", "quantidade": 2.5, "ticker": "XYZ", "tipo_bem": "investimento", "valor": 5000.0, "valor_ano_anterior": 0.0}, {"cnpj_instituicao": "", "de_dependente": false, "descricao": "CONTA ANTIGA", "encerrado": true, "exterior": false, "grupo": "06", "grupo_nome": "Depósitos à vista e dinheiro", "pais": "105", "quantidade": null, "ticker": "", "tipo_bem": "conta", "valor": 0.0, "valor_ano_anterior": 10.0}, {"cnpj_instituicao": "11222333000181", "de_dependente": false, "descricao": "CONTA CORRENTE BANCO EXEMPLO", "encerrado": false, "exterior": false, "grupo": "06", "grupo_nome": "Depósitos à vista e dinheiro", "pais": "105", "quantidade": null, "ticker": "", "tipo_bem": "conta", "valor": 800.0, "valor_ano_anterior": 500.0}, {"cnpj_instituicao": "", "de_dependente": false, "descricao": "CARRO EXEMPLO FIPE 001234-5", "encerrado": false, "exterior": false, "fipe": "001234-5", "grupo": "02", "grupo_nome": "Veículos", "pais": "105", "quantidade": null, "ticker": "", "tipo_bem": "veiculo", "valor": 38000.0, "valor_ano_anterior": 40000.0}], "dependentes": [{"nascimento": "2015-03-15", "nome": "Crianca Exemplo Da Silva", "relacao": "21"}], "exercicio": "2026", "pagamentos": [{"cnpj": "11222333000181", "codigo": "01", "cpf_final": "", "de_dependente": true, "descricao": "MENSALIDADES DO ANO", "nome": "ESCOLA EXEMPLO", "valor": 12000.0}, {"cnpj": "", "codigo": "10", "cpf_final": "19", "de_dependente": false, "descricao": "CONSULTA, CPF ***", "nome": "CLINICA EXEMPLO", "valor": 300.0}], "rendimentos": [{"cnpj": "11222333000181", "fonte": "EMPRESA EXEMPLO LTDA", "ir_retido": 25000.0, "previdencia_oficial": 13000.0, "tipo": "tributavel_pj", "valor": 120000.0}, {"cnpj": "11222333000181", "codigo": "0012", "de_dependente": false, "fonte": "BANCO EXEMPLO", "tipo": "isento", "valor": 150.0}, {"cnpj": "11222333000181", "codigo": "0006", "de_dependente": false, "fonte": "BANCO EXEMPLO", "tipo": "exclusivo_fonte", "valor": 420.0}], "soma_confere": true, "total_bens": 167256.0};
const ord = (o) => Array.isArray(o) ? o.map(ord) : (o && typeof o === 'object') ? Object.keys(o).sort().reduce((r, k) => (r[k] = ord(o[k]), r), {}) : o;
const LOCAL = { v: 1, config: { fitaLigada: false, pessoasV: 2, pessoasFora3142: 1 }, posicoes: [], recorrentes: [], cartoes: [], gastos: [] };

(async () => {
  console.log('1) o leitor JS = o irpf.py do robô');
  global.window = global; global.MoneyModulos = { registrar() {} };
  require(path.join(RAIZ, 'modulos/irpf-dec.js'));
  const lido = global.IrpfDec.ler(dec());
  /* 3.150 (irpf-dec 1.1.0): os campos novos (leiaute da Receita) vêm a mais; o robô alinha com o mesmo formato (chat principal) */
  const NOVOS = ['codigo_receita', 'matricula', 'renavam', 'iptu', 'agencia', 'conta', 'grupo_consorcio', 'cota', 'saldo_devedor_texto'];
  const comum = JSON.parse(JSON.stringify(lido)); delete comum.dividas; comum.bens.forEach((b) => NOVOS.forEach((k) => { if (!(k in (ESPERADO.bens.find((e) => e.descricao === b.descricao) || {}))) delete b[k]; }));
  ok(JSON.stringify(ord(comum)) === JSON.stringify(ord(ESPERADO)), 'a mesma saída, campo a campo (bens, pagamentos, rendimentos, dependentes, total e soma)');
  ok(global.IrpfDec.eh(dec()) && !global.IrpfDec.eh('IRPF sem bens'), 'reconhece o .DEC (começa com IRPF e tem linha 27)');
  const tudo = JSON.stringify(lido);
  ok(!/000\.000\.000-00|111\.444\.777-35|00000000019/.test(tudo) && lido.pagamentos[1].cpf_final === '19', 'nenhum CPF: o do texto vira ***, o do profissional fica só com os 2 últimos dígitos');
  delete global.window; delete global.MoneyModulos; delete global.IrpfDec;

  const arq = path.join(os.tmpdir(), 'declaracao-ficticia.DEC'); fs.writeFileSync(arq, Buffer.from(dec(), 'latin1'));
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
    await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && typeof IrpfDec !== 'undefined' && typeof DeclEscolhas !== 'undefined');
    await p.evaluate(() => { I18n.atual = 'pt'; Assist.marcarTutorial(); ST.config.assistOne = false; AssistOne.aplicar(); abrirApp('tax'); irPara('t-declaracoes'); });
    const previa = async () => { await p.waitForSelector('#assetModalBody .dec-esc', { timeout: 20000 });
      return p.evaluate(() => { const li = [...document.querySelectorAll('#assetModalBody .dec-bens li')].filter((l) => l.querySelector('input'));
        return { aviso: (document.querySelector('#assetModalBody .aviso-box') || {}).textContent || '',
          itens: li.map((l) => ({ t: l.textContent.replace(/\s+/g, ' ').trim(), ok: l.querySelector('input').checked, nao: !!l.closest('.dec-nao') })) }; }); };
    const item = (pv, re) => pv.itens.find((x) => re.test(x.t)) || {};

    console.log('2) Importar declaração com o .DEC');
    await p.setInputFiles('#txArquivo', arq);
    let pv = await previa();
    ok(/Li o arquivo da declaração: 5 bens \(a soma confere com o total da Receita\)/.test(pv.aviso), 'o aviso: "Li o arquivo da declaração: 5 bens (a soma confere…)" — ' + pv.aviso.trim().slice(0, 90));
    ok(item(pv, /^AP EXEMPLO/).ok === true && /\bnovo\b/.test(item(pv, /^AP EXEMPLO/).t), 'o imóvel novo vem marcado, com o selo "novo"');
    ok(item(pv, /^CARRO EXEMPLO/).ok === true, 'o carro novo vem marcado');
    ok(!pv.itens.some((x) => /CONTA ANTIGA/.test(x.t)), 'a conta encerrada (valor 0 em 31/12) não aparece');
    ok(item(pv, /CONTA CORRENTE BANCO EXEMPLO/).ok === false, 'a conta pequena (R$ 800, o banco já traz) vem desmarcada');
    ok(/XYZ/.test(item(pv, /XYZ/).t || '') && /2,5 un\./.test(item(pv, /XYZ/).t || ''), 'a ação XYZ com o ticker e a quantidade do .DEC: ' + (item(pv, /XYZ/).t || ''));

    console.log('3) desmarcar o carro e salvar');
    await p.evaluate(() => { const li = [...document.querySelectorAll('#assetModalBody .dec-bens li')].find((l) => /CARRO EXEMPLO/.test(l.textContent)); li.querySelector('input').checked = false; });
    await p.click('#assetModalBody [data-acao="tx-dec-salvar"]'); await p.waitForTimeout(300);
    await p.evaluate(() => fechar('genModal'));   /* a conferência das deduções (declaração × app) abre depois de salvar */
    const s1 = await p.evaluate(() => ({ il: PatrimonioIliquido.lista().map((x) => x.nome), dec: (ST.tax.declaracoes || []).map((d) => ({ o: d.origem, e: d.exercicio, n: (d.itensBens || []).length })), dc: JSON.parse(JSON.stringify(ST.tax.decisoesBens || {})) }));
    ok(s1.il.some((n) => /AP EXEMPLO/.test(n)) && !s1.il.some((n) => /CARRO/.test(n)), 'o imóvel entrou no patrimônio sem liquidez; o carro não: ' + s1.il.join(' | '));
    ok(s1.dec.length === 1 && s1.dec[0].o === 'dec' && s1.dec[0].e === 2026 && s1.dec[0].n === 5, 'a declaração ficou guardada inteira no FiscalONE (origem .DEC, 2026, 5 bens)');
    ok(Object.keys(s1.dc).some((k) => /^02\|carro exemplo/.test(k) && s1.dc[k] === 'nao') && Object.keys(s1.dc).some((k) => /^01\|ap exemplo/.test(k) && s1.dc[k] === 'entra'), 'a decisão de cada item ficou guardada: ' + JSON.stringify(s1.dc));

    console.log('4) a mesma declaração de novo: o app lembra');
    await p.setInputFiles('#txArquivo', arq);
    pv = await previa();
    const carro = item(pv, /^CARRO EXEMPLO/);
    ok(carro.ok === false && /você não quis antes/.test(carro.t) && /\bpula\b/.test(carro.t), 'o carro vem desmarcado, com o selo "pula" e "você não quis antes" (3.150)');
    ok(await p.evaluate(() => { const c = [...document.querySelectorAll('#assetModalBody .de-bem')].find((x) => /CARRO EXEMPLO/.test(x.closest('li').textContent)); return !!c && !c.disabled; }), 'dá para marcar de novo');
    ok(/\batualiza\b/.test(item(pv, /^AP EXEMPLO/).t) && item(pv, /^AP EXEMPLO/).ok === true, 'o imóvel já existe: selo "atualiza", marcado');
    await p.evaluate(() => fechar('assetModal'));

    console.log('5) pelo robô: o comprovante com a declaração');
    const fic = await p.evaluate((esp) => { ST.tax.declaracoes = []; const dc = JSON.parse(JSON.stringify(esp));
      Comprovantes.receber({ id: 'evid-irpf-2026', tipo: 'comprovante', subtipo: 'declaracao_ir', descricao: 'Declaração do IR 2026', ir: 'Declaração IRPF', declaracao: dc });
      const x = Comprovantes.lista().find((c) => c.id === 'evid-irpf-2026'); return { sub: x.subtipo, temDec: !!(x.ficha && x.ficha.declaracao), pend: Comprovantes.pendencias().some((c) => c.id === 'evid-irpf-2026') }; }, ESPERADO);
    ok(fic.sub === 'outro' && fic.temDec && !fic.pend, 'guardado como "outro" com a ficha inteira; fora da lista "Comprovantes a conferir"');
    const inb = await p.evaluate(() => { const g = inboxGrupos().find((x) => x.id === 'declaracao'); return g ? g.html : ''; });
    console.log('    📥: ' + inb.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
    ok(/Chegou a sua declaração do IR 2026: 4 bens, R\$\s?167\.256,00/.test(inb.replace(/<[^>]+>/g, '')) && /data-acao="ird-ver"/.test(inb), 'o 📥: "Chegou a sua declaração do IR 2026: 4 bens, R$ 167.256,00" [Ver e confirmar]');
    await p.evaluate(() => { abrirApp('budget'); document.body.insertAdjacentHTML('beforeend', '<button id="tIrd" data-acao="ird-ver" data-id="evid-irpf-2026">x</button>'); });
    await p.evaluate(() => document.getElementById('tIrd').click());   /* o botão do 📥 (o mesmo data-acao) */
    pv = await previa();
    ok(await p.evaluate(() => ST.appAtual === 'tax') && /Li o arquivo da declaração: 5 bens/.test(pv.aviso) && /você não quis antes/.test(item(pv, /^CARRO EXEMPLO/).t || ''), '[Ver e confirmar] abre a MESMA prévia no FiscalONE (o carro continua "você não quis antes")');
    await p.click('#assetModalBody [data-acao="tx-dec-salvar"]'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => (ST.tax.declaracoes || []).some((d) => d.robo === 'evid-irpf-2026') && !IrpfDec.abertosDoRobo().length), 'salva: a declaração guarda de onde veio e o item sai do 📥');

    console.log('6) idiomas e celular');
    for (const [l, rx] of [['en', /Your tax return arrived: 2026: 4 assets/], ['es', /Llegó tu declaración de la renta 2026: 4 bienes/]]) {
      const h = await p.evaluate((x) => { I18n.atual = x; ST.tax.declaracoes = []; const g = inboxGrupos().find((y) => y.id === 'declaracao'); return g ? g.html.replace(/<[^>]+>/g, ' ') : ''; }, l);
      ok(rx.test(h) && (l === 'en' ? /Review and confirm/ : /Ver y confirmar/).test(h), l.toUpperCase() + ': o item do 📥 traduzido');
    }
    await p.evaluate(() => { I18n.atual = 'pt'; });
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= 391), '390 px: sem rolagem para o lado');
    ok(p.erros.length === 0, 'sem erro de página' + (p.erros.length ? ': ' + p.erros.join(' | ') : ''));
  } catch (e) { falhas++; console.log('  ✗ FALHOU: ' + (e && e.stack || e)); }
  finally { await b.close(); srv.close(); }
  console.log((falhas ? '✗ ' : '✓ ') + oks + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})();

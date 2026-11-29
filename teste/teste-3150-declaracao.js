/* =====================================================================
   teste/teste-3150-declaracao.js — 3.150: a conferência nova da declaração do IR (ficha docs/specs/declaracao.md, CA-1 a CA-12)
   ---------------------------------------------------------------------
   Dados FICTÍCIOS: dois .DEC montados aqui com as posições do leiaute oficial da Receita (Reg 27 e Reg 28); nada é de alguém.
   Confere:
     0) o leitor: o código do bem (CD_BEM), a matrícula, o RENAVAM, o grupo/cota escrito, o saldo devedor escrito e o registro 28;
        o CPF do campo de CNPJ nunca sai (CA-0)
     1) dois anos de uma vez: a conferência é a do mais recente; o mais antigo só entra no histórico (CA-1)
     2) as seções na ordem 01, 02, Consórcios, 03, 06, com a quantidade, o total "em 31/12/2025" e marcar/desmarcar tudo (CA-2)
     3) o carro que já existe pelo RENAVAM: "atualiza", nenhum carro a mais (CA-3)
     4) o imóvel com valor de 15/01/2026 no app: "pula", desmarcado, "o app tem um valor mais novo (15/01/2026)" (CA-4)
     5) o financiamento do veículo (registro 28): uma dívida em Dívidas com o saldo de 31/12/2025, ligada ao veículo, com o seguro (CA-5)
     6) a cota do consórcio que já está em Dívidas: "atualiza", continua uma só (CA-6)
     7) nome e tipo editados ficam lembrados no ano seguinte (CA-7)
     8) fontes pagadoras desmarcadas (CA-8)
     9) InvestifyONE → Carteira → "Importar declaração do IR" abre a mesma tela (CA-9)
    10) 1366: tabela em colunas e janela larga; 390: lista sem rolagem para o lado; EN e ES (CA-10)
    11) R$ com ponto de milhar: 12345,67 vira 12.345,67 e grava 12345.67 (CA-11)
    12) o mesmo .DEC duas vezes: nada duplicado (CA-12)
   Uso: node teste/teste-3150-declaracao.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };

/* posições 0-based do leiaute (Reg 27: CD_BEM 13-15, IN_EXTERIOR 15, CD_PAIS 16-19, TX_BEM 19-531, valores 531-557, MATRIC_IMOV 739-779,
   NR_RENAVAN 932-962, NM_CPFCNPJ 1041-1055, NR_BANCO 1085-1088, IN_TIPO_BENEFIC 1088, CD_GRUPO_BEM 1100-1102) */
function pad(s, n) { s = String(s); while (s.length < n) s += ' '; return s.slice(0, n); }
function n13(v) { return String(Math.round(v)).padStart(13, '0'); }
function b27(o) {
  let l = '27' + '00000000000' + (o.cod || '01') + '0105' + pad(o.desc, 512) + n13(o.v1 || 0) + n13(o.v2 || 0);
  l = pad(l, 739) + pad(o.matricula || '', 40);
  l = pad(l, 932) + pad(o.renavam || '', 30);
  l = pad(l, 1041) + (o.cnpj || '00000000000000');
  l = pad(l, 1085) + '000' + 'T' + '00000000000' + o.grupo;
  l = pad(l, 1131) + '0000000000000';
  return pad(l, 1251);
}
function r28(cod, desc, v1, v2, pago) { return pad('28' + '00000000000' + cod + pad(desc, 512) + n13(v1) + n13(v2) + n13(pago) + '0000000000', 576); }
function dec(exe, f) {
  f = f || 1;
  const bens = [
    b27({ cod: '11', desc: 'APARTAMENTO EXEMPLO RUA FICTICIA 100 FINANCIADO', v1: 20000000 * f, v2: 21000000 * f, grupo: '01', matricula: 'MAT-0001' }),
    b27({ cod: '01', desc: 'CARRO EXEMPLO MODELO FICTICIO 2020', v1: 5000000, v2: 4500000 * f, grupo: '02', renavam: '00011122233' }),
    b27({ cod: '05', desc: 'CONSORCIO ADMINISTRADORA EXEMPLO GRUPO 1234 COTA 56 SALDO DEVEDOR EM 31/12/' + (exe - 1) + ' R$ 20.000,00', v1: 1000000, v2: 1500000 * f, grupo: '99' }),
    b27({ cod: '01', desc: 'CONTA CORRENTE BANCO EXEMPLO', v1: 300000, v2: 500000 * f, grupo: '06', cnpj: '11222333000181' }),
    b27({ cod: '01', desc: 'CONTA OUTRA PESSOA', v1: 0, v2: 250000, grupo: '06', cnpj: '00011144477735' }),   /* um CPF no campo de CNPJ: não pode sair */
    b27({ cod: '01', desc: 'ACOES EXEMPLO SA', v1: 0, v2: 300000, grupo: '03' })
  ];
  const linhas = ['IRPF    ' + exe + (exe - 1) + pad('', 200)].concat(bens);
  linhas.push(r28('12', 'FINANCIAMENTO DE VEICULO BANCO EXEMPLO, CPF 111.444.777-35', 3000000, 2500000, 600000));
  linhas.push(pad('21' + '00000000000' + '11222333000181' + pad('EMPRESA EXEMPLO LTDA', 60) + n13(12000000) + n13(1300000) + n13(2500000), 300));
  return linhas.join('\r\n');
}
/* um trecho do PDF da declaração (texto fictício, no formato do leitor de PDF) */
const PDF = ['DECLARACAO DE AJUSTE ANUAL', 'EXERCICIO 2026 ANO-CALENDARIO 2025', 'DECLARACAO DE BENS E DIREITOS', 'GRUPO CODIGO DISCRIMINACAO SITUACAO EM', '31/12/2024 31/12/2025',
  '99 05 CONSORCIO VEICULO SEGURADORA EXEMPLO - GRUPO AB123 15.000,00 20.000,00', '/ COTA 111 / CONTRATO 999999', '/ SALDO DEVEDOR: 2024 R$ 35.000,00', '/ 2025 R$ 30.000,00', '105 - Brasil',
  '01 11 APARTAMENTO EXEMPLO 200.000,00 200.000,00', '105 - Brasil', 'RUA EXEMPLO 123 APTO 45', 'IPTU 000.000.000-0 MATRICULA 99999',
  '02 01 CARRO EXEMPLO 40.000,00 35.000,00', '105 - Brasil', 'RENAVAM: 012345678901',
  'TOTAL 255.000,00 255.000,00', 'DIVIDAS E ONUS REAIS', 'Sem Informacoes'].join('\n');
const LOCAL = { v: 1, config: { fitaLigada: false, pessoasV: 2, pessoasFora3142: 1 }, posicoes: [], recorrentes: [], cartoes: [], gastos: [],
  /* o carro já cadastrado (sem FIPE) com o mesmo RENAVAM do .DEC; o imóvel com valor de 15/01/2026 (mais novo que 31/12/2025) */
  patrimonio_iliquido: [{ id: 'ilCarro', nome: 'Meu carro', tipo: 'carro', inst: '', valor: 47000, data: '2025-06-30', renavam: '11122233' },
    { id: 'ilAp', nome: 'Apartamento da praia', tipo: 'imovel', inst: '', valor: 220000, data: '2026-01-15', matricula: 'MAT-0001' }],
  /* a cota do consórcio que veio do extrato antes */
  dividas: [{ id: 'dvCons', nome: 'Consórcio 1234/56', tipo: 'consorcio', grupo: '1234', cota: '56', saldo: 21000, pctPago: 10, parcela: 900, atualizadoEm: '2025-06-30', historico: [{ data: '2025-06-30', saldo: 21000, pctPago: 10, fonte: 'manual' }], pagas: [] }] };

(async () => {
  console.log('0) o leitor (leiaute oficial)');
  global.window = global; global.MoneyModulos = { registrar() {} };
  require(path.join(RAIZ, 'modulos/irpf-dec.js'));
  const lido = global.IrpfDec.ler(dec(2026)), app = global.IrpfDec.paraApp(lido);
  const ap = lido.bens[0], car = lido.bens[1], cons = lido.bens[2];
  ok(ap.codigo_receita === '11' && ap.matricula === 'MAT-0001' && car.codigo_receita === '01' && car.renavam === '11122233', 'o código do bem (CD_BEM, codigo_receita como no robô) e as chaves fortes: matrícula e RENAVAM (só dígitos, sem zeros à esquerda)');
  ok(cons.grupo_consorcio === '1234' && cons.cota === '56' && cons.saldo_devedor_texto === '20.000,00', 'o consórcio: grupo 1234, cota 56 e o saldo devedor escrito (R$ 20.000,00)');
  ok(lido.dividas.length === 1 && lido.dividas[0].codigo === '12' && lido.dividas[0].valor === 25000 && lido.dividas[0].pago_no_ano === 6000 && /\*\*\*/.test(lido.dividas[0].descricao), 'o registro 28: código 12, R$ 25.000 em 31/12, R$ 6.000 pagos no ano; o CPF do texto vira ***');
  ok(lido.bens[3].cnpj_instituicao === '11222333000181' && lido.bens[4].cnpj_instituicao === '' && !/00011144477735|111\.444\.777-35/.test(JSON.stringify(lido)), 'o CNPJ válido sai; o CPF no campo de CNPJ nunca sai');
  ok(app.itensBens[0].codigo === '01' && app.itensBens[0].codigoReceita === '11' && app.dividas[0].depois === 25000, 'no app: o código deduzido continua (chaves antigas), o da Receita vai em codigoReceita; a dívida no formato da prévia');
  /* o exemplo do robô (financas-robo#41, o mesmo do evidencias.py): o app e o irpf.py dão os mesmos campos novos */
  const conta = (() => { let l = b27({ cod: '01', desc: 'CONTA EXEMPLO', v1: 100, v2: 200, grupo: '06', cnpj: '11222333000181' }); l = l.slice(0, 1022) + '1234' + l.slice(1026); l = l.slice(0, 1039) + '5 ' + l.slice(1041);
    l = l.slice(0, 1085) + '341' + l.slice(1088); return l.slice(0, 1103) + pad('98765', 20) + l.slice(1123); })();
  const rob = global.IrpfDec.ler(['IRPF    20262025', b27({ cod: '01', desc: 'CARRO EXEMPLO', v1: 1, v2: 2, grupo: '02', renavam: '12345678901' }), conta,
    b27({ cod: '01', desc: 'CONTA COM CPF', v1: 1, v2: 2, grupo: '06', cnpj: '00012345678909' }),
    b27({ cod: '05', desc: 'CONSORCIO EXEMPLO GRUPO 1234 COTA 56 SALDO DEVEDOR EM 31/12/2025 R$ 10.000,00', v1: 1, v2: 2, grupo: '99' }),
    r28('11', 'DIVIDA EXEMPLO', 2000000, 1500000, 500000)].join('\r\n'));
  const [rc, rk, rp, rs] = rob.bens, rd = rob.dividas[0] || {};
  ok(rc.grupo === '02' && rc.codigo_receita === '01' && rc.renavam === '12345678901' && rk.agencia === '1234' && rk.conta === '98765-5' && rk.cnpj_instituicao === '11222333000181' && rp.cnpj_instituicao === '' &&
    rs.grupo_consorcio === '1234' && rs.cota === '56' && rs.saldo_devedor_texto === '10.000,00' && rd.codigo === '11' && rd.valor_ano_anterior === 20000 && rd.valor === 15000 && rd.pago_no_ano === 5000,
    'o exemplo do robô (financas-robo#41): os mesmos campos e valores do irpf.py');
  delete global.window; delete global.MoneyModulos; delete global.IrpfDec;

  const arq25 = path.join(os.tmpdir(), 'declaracao-ficticia-2025.DEC'), arq26 = path.join(os.tmpdir(), 'declaracao-ficticia-2026.DEC'), arq24 = path.join(os.tmpdir(), 'declaracao-ficticia-2024.DEC');
  fs.writeFileSync(arq24, Buffer.from(dec(2024, 0.8) + '\r\n' + b27({ cod: '01', desc: 'TERRENO VENDIDO EXEMPLO', v1: 5000000, v2: 5000000, grupo: '01' }), 'latin1'));
  fs.writeFileSync(arq25, Buffer.from(dec(2025, 0.9), 'latin1')); fs.writeFileSync(arq26, Buffer.from(dec(2026), 'latin1'));
  const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  const abrirPagina = async (w) => {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 }, serviceWorkers: 'block' });
    await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
    await ctx.addInitScript((t) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('investifyme.dados.v1', t); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); sessionStorage.setItem('s', '1'); } }, JSON.stringify(LOCAL));
    const p = await ctx.newPage(); p.erros = []; p.on('pageerror', (e) => p.erros.push(String(e)));
    await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && typeof IrpfDec !== 'undefined' && typeof DeclEscolhas !== 'undefined');
    await p.evaluate(() => { I18n.atual = 'pt'; Assist.marcarTutorial(); ST.config.assistOne = false; AssistOne.aplicar(); abrirApp('tax'); irPara('t-declaracoes'); });
    return p;
  };
  const tela = (p) => p.evaluate(() => ({
    secoes: [...document.querySelectorAll('#assetModalBody .dec-sec[data-sec]:not([data-sec="DIV"])')].map((s) => s.dataset.sec),
    cabs: [...document.querySelectorAll('#assetModalBody .dec-sec[data-sec]:not([data-sec="DIV"]) .dec-sec-cab')].map((c) => c.textContent.replace(/\s+/g, ' ').trim()),
    itens: [...document.querySelectorAll('#assetModalBody .dec-item')].map((l) => { const c = l.querySelector('input[type=checkbox]'); return { t: l.textContent.replace(/\s+/g, ' ').trim(), ok: c ? c.checked : null, selo: (l.querySelector('.dec-selo') || {}).textContent }; }),
    aviso: [...document.querySelectorAll('#assetModalBody .aviso-box')].map((x) => x.textContent).join(' | '),
    fontes: [...document.querySelectorAll('#assetModalBody .de-fonte')].map((c) => c.checked) }));
  const item = (t, re) => t.itens.find((x) => re.test(x.t)) || {};
  try {
    const p = await abrirPagina(1366);
    console.log('1) dois anos de uma vez (CA-1)');
    await p.setInputFiles('#txArquivo', [arq25, arq26]);
    await p.waitForSelector('#assetModalBody .dec-esc', { timeout: 20000 }); await p.evaluate(() => document.querySelectorAll('#assetModalBody details.dec-sec, #assetModalBody details.dec-resumo').forEach((x) => { x.open = true; }));   /* 3.151.1: as seções abrem fechadas */
    let t = await tela(p);
    ok(/Também li as declarações de 2024/.test(t.aviso) && /a mais recente, de 2025/.test(t.aviso), 'o aviso: o ano mais antigo (2024) só entra no histórico; vale o mais recente (2025)');
    ok(await p.evaluate(() => txDec.anoCalendario === 2025), 'a conferência é a de 2025');

    console.log('2) seções pelo código da Receita (CA-2)');
    ok(t.secoes.join() === '01,02,CONS,03,06', 'a ordem: 01, 02, Consórcios, 03, 06 (' + t.secoes.join() + ')');
    ok(t.cabs.every((c) => /em 31\/Dez\/2025/.test(c) && /marcar tudo/.test(c) && /desmarcar tudo/.test(c)) && /^🏠 01 · Imóveis 1 item · R\$\s?210\.000,00 em 31\/Dez\/2025/.test(t.cabs[0]), 'cada seção com código, nome, quantidade, total "em 31/Dez/2025" (3.151.1: o mês em letras)" e marcar/desmarcar tudo: ' + JSON.stringify(t.cabs));
    await p.click('#assetModalBody [data-desec="06"][data-v="0"]');
    ok(await p.evaluate(() => [...document.querySelectorAll('.dec-sec[data-sec="06"] .de-pos')].every((c) => !c.checked)), '"desmarcar tudo" desmarca a seção');
    await p.click('#assetModalBody [data-desec="06"][data-v="1"]');

    console.log('3) o carro pelo RENAVAM (CA-3) · 4) o imóvel com valor mais novo (CA-4)');
    const carro = item(t, /CARRO EXEMPLO/), apto = item(t, /APARTAMENTO EXEMPLO/);
    ok(carro.selo === 'atualiza' && carro.ok === true, 'o carro que já existe (mesmo RENAVAM) vem "atualiza", marcado');
    ok(apto.selo === 'pula' && apto.ok === false && /o app tem um valor mais novo \(15\/Jan\/2026\)/.test(apto.t), 'o imóvel com valor de 15/01/2026: "pula", desmarcado, "o app tem um valor mais novo (15/01/2026)"');

    console.log('5) e 6) dívidas (CA-5, CA-6) · 8) fontes (CA-8)');
    const dvs = t.itens.filter((x) => /Financiamento|Financiación|Consórcio 1234\/56/.test(x.t) && /Seguro/.test(x.t));
    ok(dvs.length === 2 && dvs.every((x) => x.ok), 'duas dívidas propostas, marcadas: o financiamento do veículo e a cota do consórcio');
    ok(/atualiza/.test(item(t, /Consórcio 1234\/56/).selo || ''), 'a cota que já está em Dívidas: "atualiza"');
    ok(t.fontes.length === 1 && t.fontes[0] === false, 'a fonte pagadora vem desmarcada');
    await p.evaluate(() => { const c = [...document.querySelectorAll('.de-dv')].find((x) => /VEICULO/.test(x.closest('li').textContent)); document.querySelector('.de-dv-seg[data-n="' + c.dataset.n + '"]').value = 'sim'; });

    console.log('7) editar nome e tipo (CA-7) · 11) R$ com milhar (CA-11)');
    await p.evaluate(() => { const li = [...document.querySelectorAll('.dec-item')].find((l) => /CONSORCIO ADMINISTRADORA/.test(l.textContent)); li.querySelector('.de-nome').value = 'Carta de consórcio do terreno'; li.querySelector('.de-tipo').value = 'imovel'; });
    const campo = '#assetModalBody [data-txc="restituir"]';
    await p.fill(campo, '12345,67'); await p.click('#assetModalBody .dec-intro');
    ok(await p.$eval(campo, (e) => e.value) === '12.345,67', 'o campo de R$ ganha o ponto de milhar ao sair: 12.345,67');
    const wide = await p.evaluate(() => ({ larga: document.getElementById('assetModal').classList.contains('larga'), grid: getComputedStyle(document.querySelector('.dec-item')).display }));
    ok(wide.larga && wide.grid === 'grid', '1366: janela larga e cada item em colunas (CA-10)');
    await p.click('#assetModalBody [data-acao="tx-dec-salvar"]'); await p.waitForTimeout(400);
    await p.evaluate(() => fechar('genModal'));
    const s1 = await p.evaluate(() => ({ decs: ST.tax.declaracoes.map((d) => d.exercicio + ':' + (d.restituir == null ? null : d.restituir)).sort(), il: PatrimonioIliquido.lista().map((x) => ({ id: x.id, n: x.nome, t: x.tipo, v: x.valor, e: x.escopo })),
      dv: Dividas.lista().map((d) => ({ n: d.nome, t: d.tipo, s: d.saldo, b: d.bemRef, seg: d.seguro, g: d.grupo, c: d.cota, at: d.atualizadoEm })) }));
    ok(s1.decs.join() === '2025:null,2026:12345.67', 'as duas declarações guardadas (2025 só no histórico); a restituição gravada como 12345.67: ' + s1.decs.join());
    ok(s1.il.filter((x) => x.t === 'carro').length === 1 && s1.il.find((x) => x.id === 'ilCarro').v === 45000, 'um carro só, com o valor de 31/12/2025 (R$ 45.000)');
    ok(s1.il.find((x) => x.id === 'ilAp').v === 220000, 'o imóvel com valor mais novo ficou como estava (R$ 220.000)');
    const cart = s1.il.find((x) => x.n === 'Carta de consórcio do terreno');
    ok(cart && cart.t === 'imovel' && cart.e === 'reservado', 'o bem com o nome e o tipo editados, reservado');
    const fin = s1.dv.find((d) => d.t === 'financiamento'), cot = s1.dv.filter((d) => d.g === '1234' && d.c === '56');
    ok(fin && fin.s === 25000 && fin.b === 'ilCarro' && fin.seg === 'sim' && fin.at === '2025-12-31', 'o financiamento do veículo em Dívidas: R$ 25.000 em 31/12/2025, ligado ao carro, seguro "sim"');
    ok(cot.length === 1 && cot[0].s === 20000 && cot[0].at === '2025-12-31', 'a cota do consórcio continua uma só, com o saldo de 31/12/2025 (R$ 20.000)');

    console.log('12) o mesmo .DEC de novo (CA-12) · 7) o nome lembrado');
    const conta = () => p.evaluate(() => [PatrimonioIliquido.lista().length, (ST.posicoes || []).length, Dividas.lista().length, ST.tax.declaracoes.length, Pessoas.todas().length, Recorrente.todos().length].join());
    const antes = await conta();
    await p.setInputFiles('#txArquivo', [arq26]);
    await p.waitForSelector('#assetModalBody .dec-esc', { timeout: 20000 }); await p.evaluate(() => document.querySelectorAll('#assetModalBody details.dec-sec, #assetModalBody details.dec-resumo').forEach((x) => { x.open = true; }));   /* 3.151.1: as seções abrem fechadas */
    t = await tela(p);
    ok(/Carta de consórcio do terreno/.test(item(t, /Carta de consórcio do terreno/).t || '') && await p.evaluate(() => { const li = [...document.querySelectorAll('.dec-item')].find((l) => /Carta de consórcio do terreno/.test(l.textContent)); return li.querySelector('.de-tipo').value === 'imovel'; }),
      'no ano seguinte o bem vem com o nome e o tipo escolhidos');
    await p.click('#assetModalBody [data-acao="tx-dec-salvar"]'); await p.waitForTimeout(400);
    await p.evaluate(() => fechar('genModal'));
    const depois = await conta();
    ok(antes === depois, 'nada duplicado (bens, carteira, dívidas, declarações, pessoas, rendas): ' + antes + ' → ' + depois);

    console.log('13) 3.150.2: depois da de 2026, as de 2024 e 2025 de uma vez → só histórico');
    const conta2 = () => p.evaluate(() => JSON.stringify({ il: PatrimonioIliquido.lista().map((x) => x.id + ':' + x.valor + ':' + x.data).sort(), pos: (ST.posicoes || []).length, dv: Dividas.lista().map((d) => d.id + ':' + d.saldo + ':' + d.atualizadoEm).sort(), rec: Recorrente.todos().length, pes: Pessoas.todas().length, g: Gasto.todos().length }));
    const antes2 = await conta2();
    await p.setInputFiles('#txArquivo', [arq24, arq25]);
    await p.waitForSelector('#assetModalBody .dec-esc', { timeout: 20000 }); await p.evaluate(() => document.querySelectorAll('#assetModalBody details.dec-sec, #assetModalBody details.dec-resumo').forEach((x) => { x.open = true; }));   /* 3.151.1: as seções abrem fechadas */
    const h2 = await p.evaluate(() => ({ hist: !!document.querySelector('#assetModalBody .dec-esc[data-historico]'), txt: document.querySelector('#assetModalBody .dec-esc').textContent, cks: document.querySelectorAll('#assetModalBody .de-bem, #assetModalBody .de-pos, #assetModalBody .de-dv').length, props: [...document.querySelectorAll('#assetModalBody [data-txprop]')].filter((c) => c.checked).length }));
    ok(h2.hist && /Já existe a declaração de 2025, mais nova\. Esta, de 2024, entra só no histórico/.test(h2.txt) && h2.cks === 0 && h2.props === 0, 'a conferência de 2024 vem como "só histórico": nada para marcar, nada marcado (' + h2.txt.slice(0, 120) + ')');
    await p.click('#assetModalBody [data-acao="tx-dec-salvar"]'); await p.waitForTimeout(400);
    await p.evaluate(() => { try { fechar('genModal'); } catch (e) {} });
    ok(await conta2() === antes2, 'nada mudou em bens (nem o terreno vendido entrou), carteira, dívidas, rendas, pessoas e lançamentos');
    const exs = await p.evaluate(() => ST.tax.declaracoes.map((d) => d.exercicio).sort().join()); ok(exs === '2024,2025,2026', 'as declarações de 2024 e 2025 ficaram no histórico, ao lado da de 2026: ' + exs);

    console.log('14) 3.150.2: o PDF da declaração com os mesmos atributos');
    const pdf = await p.evaluate((txt) => { const d = Tax.lerDeclaracao(txt); const cons = d.itensBens.find((b) => /CONSORCIO/.test(b.desc)), ap = d.itensBens.find((b) => /APARTAMENTO/.test(b.desc)), car = d.itensBens.find((b) => b.grupo === '02');
      const dvs = DeclEscolhas.dividas(d); return { cons: cons && [cons.grupo, cons.codigo, cons.saldoDevedor, cons.grupoConsorcio, cons.cota].join('|'), ap: ap && [ap.matricula, ap.iptu, /IPTU|MATRICULA/.test(ap.desc)].join('|'), car: car && car.renavam, dvs: dvs.map((x) => x.nome + ':' + x.valor).join(' ; ') }; }, PDF);
    ok(pdf.cons === '99|05|30000|AB123|111', 'consórcio pelo PDF: grupo 99, código 05, saldo devedor R$ 30.000 (o de 2025), grupo AB123 / cota 111: ' + pdf.cons);
    ok(pdf.ap === '99999|000.000.000-0|false' && pdf.car === '12345678901', 'pelo PDF, as linhas depois da localização dão matrícula, IPTU e RENAVAM, fora da discriminação: ' + pdf.ap + ' · ' + pdf.car);
    ok(/Consórcio AB123\/111:30000/.test(pdf.dvs), 'a dívida do consórcio é proposta também pelo PDF: ' + pdf.dvs);

    console.log('9) pelo InvestifyONE (CA-9)');
    await p.evaluate(() => { fechar('assetModal'); abrirApp('investify'); irPara('carteira'); });
    ok(await p.evaluate(() => !!document.querySelector('#view-carteira [data-acao="cd-abrir"]') && !document.querySelector('[data-acao="de-importar"]')), 'Carteira: o botão único "📎 Carregar arquivos e fotos" (3.151)');
    await p.click('#view-carteira [data-acao="cd-abrir"]');
    const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('#genBody [data-acao="cd-arquivo"]')]);   /* o .DEC vai direto para a declaração, sem perguntar */
    await fc.setFiles([arq26]);
    await p.waitForSelector('#assetModalBody .dec-esc', { timeout: 20000 }); await p.evaluate(() => document.querySelectorAll('#assetModalBody details.dec-sec, #assetModalBody details.dec-resumo').forEach((x) => { x.open = true; }));   /* 3.151.1: as seções abrem fechadas */
    ok(await p.evaluate(() => /Conferir a declaração lida/.test(document.getElementById('assetModalTitle').textContent) && ST.appAtual === 'investify'), 'abre a mesma tela, sem sair do InvestifyONE');

    console.log('10) idiomas e celular (CA-10)');
    await p.evaluate(() => { fechar('assetModal'); I18n.atual = 'en'; abrirDeclaracao(Object.assign({}, txDec), true); });
    t = await tela(p);
    ok(/on Dec 31, 2025/.test(t.cabs[0]) && /tick all/.test(t.cabs[0]) && t.itens.some((x) => /updates|skips|new/.test(x.selo)), 'EN: "on Dec 31, 2025", "tick all" e os selos em inglês');
    await p.evaluate(() => { fechar('assetModal'); I18n.atual = 'es'; abrirDeclaracao(Object.assign({}, txDec), true); });
    t = await tela(p);
    ok(/a 31\/Dic\/2025/.test(t.cabs[0]) && /marcar todo/.test(t.cabs[0]) && /Seguro que la cancela/.test(t.itens.map((x) => x.t).join(' ')), 'ES: "a 31/Dic/2025", "marcar todo" e o seguro em espanhol');
    ok(p.erros.length === 0, 'sem erro de página' + (p.erros.length ? ': ' + p.erros.join(' | ') : ''));

    const m = await abrirPagina(390);
    await m.setInputFiles('#txArquivo', [arq26]);
    await m.waitForSelector('#assetModalBody .dec-esc', { timeout: 20000 }); await m.evaluate(() => document.querySelectorAll('#assetModalBody details.dec-sec, #assetModalBody details.dec-resumo').forEach((x) => { x.open = true; }));   /* 3.151.1: as seções abrem fechadas */
    const lado = await m.evaluate(() => { const c = document.querySelector('#assetModal .modal') || document.getElementById('assetModal'); return { sw: c.scrollWidth, cw: c.clientWidth, grid: getComputedStyle(document.querySelector('.dec-item')).display }; });
    ok(lado.sw <= lado.cw + 1 && lado.grid !== 'grid', '390: em lista, sem rolagem para o lado (' + lado.sw + ' ≤ ' + lado.cw + ')');
    await m.screenshot({ path: path.join(os.tmpdir(), 'dec-3150-390.png') });
    await p.evaluate(() => { fechar('assetModal'); I18n.atual = 'pt'; abrirDeclaracao(Object.assign({}, txDec), true); });
    await p.screenshot({ path: path.join(os.tmpdir(), 'dec-3150-1366.png') });
    ok(m.erros.length === 0, '390: sem erro de página' + (m.erros.length ? ': ' + m.erros.join(' | ') : ''));
  } finally { await b.close(); srv.close(); }
  console.log('\n' + oks + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})();

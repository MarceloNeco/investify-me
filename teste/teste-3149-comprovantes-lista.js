/* =====================================================================
   teste/teste-3149-comprovantes-lista.js — 3.149: Lançamentos → "Comprovantes a conferir" (modulos/comprovantes.js 1.8.0)
     · a lista em grupos: a declaração (com "Ver e confirmar"), "Precisa de você", "Não consegui ler", "Só informação";
     · o demonstrativo do aluguel no formato do robô (líquido em "valor", fora da ficha) vira renda e é só informação;
     · o extrato de cota de consórcio é só informação, sem "Dispensar"; e "Dispensar" de antes não apaga a cota;
     · valor absurdo (acima de R$ 1 milhão) ou sem loja e sem valor: "Não consegui ler", sem "Já paguei", fora do 📥;
     · e-mail de pessoa nunca é o nome da loja; "outro" com as opções de entender; cada item diz quando chegou.
   Dados inventados. Uso (na pasta raiz): node teste/teste-3149-comprovantes-lista.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
const ESPERADO = {"ano": "2025", "bens": [{"cnpj_instituicao": "", "de_dependente": false, "descricao": "AP EXEMPLO RUA FICTICIA, CPF *** DO VENDEDOR", "encerrado": false, "exterior": false, "grupo": "01", "grupo_nome": "Imóveis", "pais": "105", "quantidade": null, "ticker": "", "tipo_bem": "imovel", "valor": 123456.0, "valor_ano_anterior": 100000.0}, {"cnpj_instituicao": "", "de_dependente": false, "descricao": "AVENUE XYZ - EXEMPLO INC - QTDE 2,5", "encerrado": false, "exterior": false, "grupo": "03", "grupo_nome": "Participações societárias", "pais": "105", "quantidade": 2.5, "ticker": "XYZ", "tipo_bem": "investimento", "valor": 5000.0, "valor_ano_anterior": 0.0}, {"cnpj_instituicao": "", "de_dependente": false, "descricao": "CONTA ANTIGA", "encerrado": true, "exterior": false, "grupo": "06", "grupo_nome": "Depósitos à vista e dinheiro", "pais": "105", "quantidade": null, "ticker": "", "tipo_bem": "conta", "valor": 0.0, "valor_ano_anterior": 10.0}, {"cnpj_instituicao": "11222333000181", "de_dependente": false, "descricao": "CONTA CORRENTE BANCO EXEMPLO", "encerrado": false, "exterior": false, "grupo": "06", "grupo_nome": "Depósitos à vista e dinheiro", "pais": "105", "quantidade": null, "ticker": "", "tipo_bem": "conta", "valor": 800.0, "valor_ano_anterior": 500.0}, {"cnpj_instituicao": "", "de_dependente": false, "descricao": "CARRO EXEMPLO FIPE 001234-5", "encerrado": false, "exterior": false, "fipe": "001234-5", "grupo": "02", "grupo_nome": "Veículos", "pais": "105", "quantidade": null, "ticker": "", "tipo_bem": "veiculo", "valor": 38000.0, "valor_ano_anterior": 40000.0}], "dependentes": [{"nascimento": "2015-03-15", "nome": "Crianca Exemplo Da Silva", "relacao": "21"}], "exercicio": "2026", "pagamentos": [{"cnpj": "11222333000181", "codigo": "01", "cpf_final": "", "de_dependente": true, "descricao": "MENSALIDADES DO ANO", "nome": "ESCOLA EXEMPLO", "valor": 12000.0}, {"cnpj": "", "codigo": "10", "cpf_final": "19", "de_dependente": false, "descricao": "CONSULTA, CPF ***", "nome": "CLINICA EXEMPLO", "valor": 300.0}], "rendimentos": [{"cnpj": "11222333000181", "fonte": "EMPRESA EXEMPLO LTDA", "ir_retido": 25000.0, "previdencia_oficial": 13000.0, "tipo": "tributavel_pj", "valor": 120000.0}, {"cnpj": "11222333000181", "codigo": "0012", "de_dependente": false, "fonte": "BANCO EXEMPLO", "tipo": "isento", "valor": 150.0}, {"cnpj": "11222333000181", "codigo": "0006", "de_dependente": false, "fonte": "BANCO EXEMPLO", "tipo": "exclusivo_fonte", "valor": 420.0}], "soma_confere": true, "total_bens": 167256.0};
(async () => {
  const srv = http.createServer((q, s) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html'); if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': p.endsWith('.html') ? 'text/html; charset=utf-8' : p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : 'application/octet-stream' }); fs.createReadStream(p).pipe(s); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  try {
    const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: 'block' });
    await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
    await ctx.addInitScript(() => { localStorage.setItem('investifyme.dados.v1', JSON.stringify({ v: 1, posicoes: [], gastos: [], config: {} })); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); });
    const p = await ctx.newPage(); const erros = []; p.on('pageerror', (e) => erros.push(String(e)));
    await p.goto(BASE + '/'); await p.waitForFunction(() => window.Comprovantes && window.Consorcio && typeof Store !== 'undefined' && Store.estado);
    const r = await p.evaluate((dc) => {
      const R = (o) => Comprovantes.receber(Object.assign({ tipo: 'comprovante' }, o));
      const dcL = JSON.parse(JSON.stringify(dc)); dcL.bens[0].descricao = 'AP EXEMPLO ' + 'RUA FICTICIA '.repeat(30) + 'FIM';
      R({ id: 'evid-irpf-2026', subtipo: 'declaracao_ir', loja: 'Receita Federal', descricao: 'Declaração', declaracao: dcL });
      /* o demonstrativo do aluguel como o robô manda: tudo no nível de cima, o líquido em "valor" */
      R({ id: 'qa-1', subtipo: 'outro', loja: 'Imobiliaria Ficticia', data: '2026-12-12', valor: 2500, aluguel: 2800, iptu: 100, taxa_administracao: 400, competencia: '2026-11', imovel: 'Apto Ficticio' });
      R({ id: 'cons-1', subtipo: 'outro', loja: 'Consorcio Ficticio', data: '2026-11-29', valor: 400, consorcio: { grupo: 'G001', cota: '0001-00', bem: 'Imovel', valor_credito: 100000, prazo_meses: 200, parcelas_pagas: 10, parcelas: [{ parcela: 10, data_pagamento: '29/11/2026', valor: 400 }] } });
      R({ id: 'abs-1', subtipo: 'boleto', loja: 'Pessoa Ficticia <pessoa.ficticia@gmail.com>', valor: 54321987.65, vencimento: '2026-12-01' });
      R({ id: 'vaz-1', subtipo: 'boleto', loja: '', valor: 0 });
      R({ id: 'eml-1', subtipo: 'outro', remetente: 'Pessoa Ficticia <pessoa.ficticia@gmail.com>', descricao: 'Encaminhado', valor: 120, data: '2026-11-20' });
      R({ id: 'out-1', subtipo: 'outro', loja: 'Loja Ficticia', valor: 50, data: '2026-11-21' });
      /* uma cota cujo extrato a pessoa tinha dispensado antes */
      R({ id: 'cons-2', subtipo: 'outro', loja: 'Consorcio Ficticio', data: '2026-11-29', valor: 300, consorcio: { grupo: 'G002', cota: '0002-00', bem: 'Auto', valor_credito: 50000, prazo_meses: 80, parcelas_pagas: 5, parcelas: [{ parcela: 5, data_pagamento: '29/11/2026', valor: 300 }] } });
      Comprovantes.lista().find((x) => x.id === 'cons-2').estado = 'dispensado';
      Comprovantes.ligarTudo(true);
      abrirApp('budget'); irPara('b-lanc'); render();
      document.body.insertAdjacentHTML('beforeend', '<button id="tCp" data-acao="cp-abrir">x</button>'); document.getElementById('tCp').click();
      const body = document.getElementById('genBody');
      const grupo = (t) => { const d = [...body.querySelectorAll('details.cp-grupo')].find((x) => x.querySelector('summary').textContent.indexOf(t) === 0); return d ? [...d.querySelectorAll('.cp-item')].map((li) => ({ id: li.dataset.cp, t: li.textContent, bts: [...li.querySelectorAll('button')].map((b) => b.textContent.trim()) })) : []; };
      return { dec: !!body.querySelector('[data-acao="ird-ver"][data-id="evid-irpf-2026"]'), acao: grupo('Precisa de você'), ruim: grupo('Não consegui ler'), info: grupo('Só informação'),
        pend: Comprovantes.pendencias().map((x) => x.id), seminfo: (body.querySelector('.cp-seminfo li') ? body.querySelectorAll('.cp-seminfo li').length : 0), vaz: Comprovantes.lista().find((x) => x.id === 'vaz-1').estado, descDec: Comprovantes.lista().find((x) => x.id === 'evid-irpf-2026').ficha.declaracao.bens[0].descricao, cotas: Consorcio.cotas().map((c) => c.grupo).sort().join(','), renda: (ST.recorrentes || []).some((x) => x.origem === 'aluguel'), qa: Comprovantes.lista().find((x) => x.id === 'qa-1').estado };
    }, ESPERADO);
    const ids = (l) => l.map((x) => x.id).sort().join(',');
    ok(/FIM$/.test(r.descDec) && r.descDec.length > 400, 'a declaração guarda a discriminação longa de cada bem (' + r.descDec.length + ' letras)');
    ok(r.dec, 'a declaração aparece em cima, com "Ver e confirmar" (não como "Outro · Receita Federal")');
    ok(ids(r.acao) === 'eml-1,out-1', '"Precisa de você": só os que pedem ação (' + ids(r.acao) + ')');
    ok(ids(r.ruim) === 'abs-1', '"Não consegui ler": o valor absurdo (' + ids(r.ruim) + ')');
    ok(r.seminfo === 1 && r.vaz === 'dispensado', 'o e-mail sem informação (sem valor, sem loja, nada útil) sai sozinho e fica só na contagem discreta "1 e-mails sem informação (ver)"');
    ok(r.ruim.every((x) => !x.bts.some((t) => /Já paguei/.test(t))) && !r.pend.includes('abs-1') && !r.pend.includes('vaz-1'), 'sem "Já paguei" e fora do 📥');
    ok(r.ruim.every((x) => !/@|gmail/.test(x.t)) && !(r.acao.find((x) => x.id === 'eml-1') || { t: '@' }).t.includes('@'), 'e-mail de pessoa nunca aparece como loja');
    const qa = r.info.find((x) => x.id === 'qa-1') || { t: '', bts: [] };
    ok(r.qa === 'ok' && r.renda && /Aluguel de Nov\/2026: R\$\s?2\.500,00 entra em 12\/Dez/.test(qa.t) && qa.bts.join() === 'Ver em Renda', 'aluguel (formato do robô): vira renda, é só informação, "Ver em Renda" (' + qa.t.slice(0, 80) + ')');
    const cs = r.info.filter((x) => /cons-/.test(x.id));
    ok(cs.length >= 1 && cs.every((x) => !x.bts.some((t) => /Dispensar|Não é meu/.test(t)) && x.bts.some((t) => /Todos os consórcios/.test(t))), 'extrato de consórcio: só informação, sem "Dispensar"/"Não é meu", com "Ver em Todos os consórcios"');
    ok(r.cotas === 'G001,G002', 'a cota cujo extrato tinha sido dispensado continua em Todos os consórcios (' + r.cotas + ')');
    const out = r.acao.find((x) => x.id === 'out-1') || { bts: [], t: '' };
    ok(['É renda (aluguel, reembolso que entra)', 'É conta a pagar', 'É compra', 'Só informação (guardar)'].every((t) => out.bts.includes(t)), '"outro": as opções de entender (' + out.bts.join(' | ') + ')');
    ok(/chegou em/.test(out.t), 'cada item diz quando chegou');
    ok(!erros.length, 'sem erro de página' + (erros.length ? ': ' + erros.join(' | ') : ''));
  } finally { await b.close(); srv.close(); }
  console.log(oks + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})();

/* =====================================================================
   teste/teste-3149-irpf-topo.js — 3.149: "Chegou a sua declaração do IR" é um cartão próprio no topo do 📥, os grupos vêm fechados e há um índice dos grupos.
   Causa do sumiço na 3.148: com mais de 50 comprovantes a conferir, a declaração era o último item do grupo e ficava escondida
   atrás do "Mostrar mais N". Dados fictícios (a declaração inventada do teste-3146-irpf.js).
   Uso (na pasta raiz): node teste/teste-3149-irpf-topo.js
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
    for (const vp of [{ width: 390, height: 800 }, { width: 1366, height: 900 }]) {
      const ctx = await b.newContext({ viewport: vp, serviceWorkers: 'block' });
      await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
      await ctx.addInitScript(() => { localStorage.setItem('investifyme.dados.v1', JSON.stringify({ v: 1, posicoes: [], gastos: [], config: {} })); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); });
      const p = await ctx.newPage(); const erros = []; p.on('pageerror', (e) => erros.push(String(e)));
      await p.goto(BASE + '/'); await p.waitForFunction(() => window.Comprovantes && window.IrpfDec && typeof Store !== 'undefined' && Store.estado);
      const r = await p.evaluate((dc) => {
        for (let i = 0; i < 70; i++) Comprovantes.receber({ id: 'evid-x' + i, tipo: 'comprovante', subtipo: 'outro', loja: 'Loja Ficticia ' + i, descricao: 'Documento ' + i, data: '2026-11-0' + (1 + i % 9) });
        Comprovantes.receber({ id: 'evid-irpf-2026', tipo: 'comprovante', subtipo: 'declaracao_ir', loja: 'Receita Federal', descricao: 'Declaração', declaracao: dc });
        abrirApp('budget'); abrirInbox();
        const g = [...document.querySelectorAll('#genBody .inb-grupo')].find((d) => /Comprovantes/.test(d.textContent));
        const dec = document.querySelector('#genBody .inb-dec');
        const filho = document.querySelector('#genBody').firstElementChild, ind = document.querySelector('#genBody .inb-indice');
        return { n: Comprovantes.pendencias().length, primeiro: dec ? dec.textContent : '', visivel: !!(dec && dec.offsetParent && /Chegou a sua declaração do IR 2026/.test(dec.textContent)), mais: !!(g && /Mostrar mais/.test(g.textContent)),
          fechado: !!(g && !g.open), indice: ind ? ind.textContent : '', antesDosGrupos: !!(dec && g && (dec.compareDocumentPosition(g) & Node.DOCUMENT_POSITION_FOLLOWING)) };
      }, ESPERADO);
      ok(r.n >= 70 && r.mais, vp.width + ' px: 70 comprovantes a conferir: o grupo tem "Mostrar mais"');
      ok(r.visivel && r.antesDosGrupos, vp.width + ' px: a declaração é um cartão próprio, à vista, antes dos grupos');
      ok(r.fechado, vp.width + ' px: os grupos vêm fechados (título e contagem)');
      ok(/Declaração do IR \(1\)/.test(r.indice) && /Comprovantes a conferir \(\d+\)/.test(r.indice), vp.width + ' px: o índice no topo: ' + r.indice.slice(0, 90));
      ok(!erros.length, vp.width + ' px: sem erro de página' + (erros.length ? ': ' + erros.join(' | ') : ''));
      await ctx.close();
    }
  } finally { await b.close(); srv.close(); }
  console.log(oks + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})();

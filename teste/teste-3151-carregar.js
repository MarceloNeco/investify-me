/* =====================================================================
   teste/teste-3151-carregar.js — 3.151: UM botão só, "📎 Carregar arquivos e fotos", nos 3 apps (ficha docs/specs/carregar.md)
   ---------------------------------------------------------------------
   Confere (dados fictícios, nada real):
     1) o botão único em Lançamentos, Carteira, Movimentações, Declarações e Documentos do IR; os botões velhos saíram dessas telas
     2) o "?" ao lado mostra a frase curta do dono, sem lista de extensões; PT/EN/ES
     3) a janela: área de soltar/colar, Escolher arquivos, Tirar foto, Colar
     4) Ctrl+V de uma imagem e de um texto com a janela aberta → "O que é isto?"; arrastar e soltar também
     5) "📄 Outro documento" → "Ainda não sei ler isto", com o nome do arquivo e "nada foi gravado nem apagado"; [Voltar] volta à pergunta
     6) o .DEC vai direto para a declaração (sem perguntar); a apólice é reconhecida e vai para Seguros
     7) 390 px sem rolagem para o lado; nenhum erro de página
   Uso: node teste/teste-3151-carregar.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
const LOCAL = { v: 1, config: { fitaLigada: false, pessoasV: 2, pessoasFora3142: 1 }, posicoes: [{ id: 'p1', ticker: 'ABCD3', nome: 'Exemplo SA', tipo: 'acao-br', inst: 'Corretora X', qtd: 10, pm: 10 }],
  recorrentes: [], cartoes: [], gastos: [{ id: 'g1', data: '2026-11-10', valor: 50, desc: 'MERCADO EXEMPLO', grupo: 'ALIMENTACAO', sub: 'Mercado', fluxo: 'saida' }] };

(async () => {
  const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  const pagina = async (w) => {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 }, serviceWorkers: 'block' });
    await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
    await ctx.addInitScript((t) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('investifyme.dados.v1', t); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); sessionStorage.setItem('s', '1'); } }, JSON.stringify(LOCAL));
    const p = await ctx.newPage(); p.erros = []; p.on('pageerror', (e) => p.erros.push(String(e)));
    await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && window.CarregarDoc && window.Partilha);
    await p.evaluate(() => { I18n.atual = 'pt'; Assist.marcarTutorial(); ST.config.assistOne = false; AssistOne.aplicar(); });
    return p;
  };
  try {
    const p = await pagina(1366);
    console.log('1) o botão único nas telas');
    const telas = [['budget', 'b-lanc'], ['investify', 'carteira'], ['investify', 'movimentos'], ['tax', 't-declaracoes'], ['tax', 't-docs']];
    for (const [app, tela] of telas) {
      const r = await p.evaluate(([a, t]) => { abrirApp(a); irPara(t); render(); const v = document.getElementById('view-' + t);
        const velhos = ['b-escanear', 'b-importar', 'cn-abrir', 'pc-colar', 'pc-escolher', 'tx-importar', 'de-importar', 'as-camera', 'doc-ler', 'importar-extrato'].filter((x) => [...v.querySelectorAll('[data-acao="' + x + '"]')].some((e) => e.offsetParent && !e.closest('.doc-item')));   /* o "Importar" ao lado de cada investimento sem extrato é do item: fica */
        const bt = v.querySelector('[data-acao="cd-abrir"]'); return { bt: bt ? bt.textContent.trim() : '', n: v.querySelectorAll('[data-acao="cd-abrir"]').length, velhos }; }, [app, tela]);
      ok(r.bt === '📎 Carregar arquivos e fotos' && r.n === 1 && !r.velhos.length, tela + ': um "📎 Carregar arquivos e fotos" só, sem os botões velhos ' + JSON.stringify(r.velhos));
    }

    console.log('2) o "?" curto');
    await p.evaluate(() => { abrirApp('budget'); irPara('b-lanc'); render(); });
    await p.click('#view-b-lanc .cd-q');
    const q = await p.evaluate(() => { const t = document.querySelector('#view-b-lanc .cd-q-txt'); return { vis: !t.hidden, t: t.textContent }; });
    ok(q.vis && /^Carregue aqui qualquer documento financeiro, em foto, PDF ou arquivo\. Ex\.: notas fiscais, canhotos de maquininha, boletos, faturas, extratos \(conta e investimentos\), declaração do IR, contratos, apólices, ordens de serviço, e-mails\.$/.test(q.t), 'o "?" mostra a frase do dono, sem extensões');
    const en = await p.evaluate(() => { I18n.atual = 'en'; render(); const r = [document.querySelector('#view-b-lanc [data-acao="cd-abrir"]').textContent, document.querySelector('#view-b-lanc .cd-q-txt').textContent]; I18n.atual = 'es'; render();
      r.push(document.querySelector('#view-b-lanc [data-acao="cd-abrir"]').textContent, document.querySelector('#view-b-lanc .cd-q-txt').textContent); I18n.atual = 'pt'; render(); return r; });
    ok(/Upload files and photos/.test(en[0]) && /^Upload any financial document here/.test(en[1]) && /Subir archivos y fotos/.test(en[2]) && /^Sube aquí cualquier documento financiero/.test(en[3]), 'EN e ES: o botão e o "?"');

    console.log('3) a janela');
    await p.click('#view-b-lanc [data-acao="cd-abrir"]');
    const jan = await p.evaluate(() => ({ t: document.getElementById('genTitle').textContent, solta: !!document.querySelector('#genBody .cd-solta'), b: [...document.querySelectorAll('#genBody button')].map((x) => x.textContent.trim()) }));
    ok(jan.t === '📎 Carregar arquivos e fotos' && jan.solta && jan.b.join('|') === '📁 Escolher arquivos|📷 Tirar foto|📋 Colar', 'a janela: área para soltar ou colar, e Escolher arquivos · Tirar foto · Colar');

    console.log('4) colar e arrastar');
    await p.evaluate(() => { const dt = new DataTransfer(); dt.items.add(new File([new Uint8Array([137, 80, 78, 71])], 'print.png', { type: 'image/png' }));
      const e = new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }); document.dispatchEvent(e); });
    await p.waitForTimeout(300);
    let w = await p.evaluate(() => ({ t: document.getElementById('genTitle').textContent, b: document.getElementById('genBody').textContent }));
    ok(w.t === 'O que é isto?' && /print\.png/.test(w.b) && /Print do app do banco/.test(w.b), 'Ctrl+V de uma imagem → "O que é isto?" (com o print do app do banco como opção)');
    await p.evaluate(() => { fechar('genModal'); CarregarDoc.abrir(); const dt = new DataTransfer(); dt.setData('text/plain', 'Extrato da corretora\nABCD3 10 12,00');
      document.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); });
    await p.waitForTimeout(400);
    w = await p.evaluate(() => ({ t: document.getElementById('genTitle').textContent, b: document.getElementById('genBody').textContent }));
    ok(w.t === 'O que é isto?' && /colado\.txt/.test(w.b), 'Ctrl+V de um texto vira um arquivo de texto e vai para a mesma pergunta');
    await p.evaluate(() => { fechar('genModal'); CarregarDoc.abrir(); const z = document.querySelector('#genBody .cd-solta'), dt = new DataTransfer(); dt.items.add(new File(['x'], 'arrastado.pdf', { type: 'application/pdf' }));
      z.dispatchEvent(new DragEvent('dragover', { dataTransfer: dt, bubbles: true, cancelable: true })); z.dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true })); });
    await p.waitForTimeout(600);
    w = await p.evaluate(() => ({ t: document.getElementById('genTitle').textContent, b: document.getElementById('genBody').textContent }));
    ok(w.t === 'O que é isto?' && /arrastado\.pdf/.test(w.b), 'arrastar e soltar → a mesma pergunta');

    console.log('5) sem leitor: o app diz com clareza');
    await p.click('#genBody [data-acao="pa-dest"][data-v="outro"]'); await p.waitForTimeout(200);
    w = await p.evaluate(() => ({ t: document.getElementById('genTitle').textContent, b: document.getElementById('genBody').textContent }));
    ok(w.t === 'Ainda não sei ler isto' && /arrastado\.pdf · 1 KB/.test(w.b) && /Nada foi gravado nem apagado/.test(w.b), '"Outro documento" → "Ainda não sei ler isto", com o arquivo e "nada foi gravado nem apagado"');
    await p.click('#genBody [data-acao="pa-voltar"]'); await p.waitForTimeout(400);
    ok(await p.evaluate(() => document.getElementById('genTitle').textContent === 'O que é isto?' && /arrastado\.pdf/.test(document.getElementById('genBody').textContent)), '[Voltar e escolher o tipo] volta à pergunta, com o mesmo arquivo');
    await p.evaluate(() => fechar('genModal'));

    console.log('6) .DEC direto; apólice reconhecida');
    const pal = await p.evaluate(() => [Partilha.palpite([new File(['x'], 'minha.DEC')]), Partilha.palpite([new File(['x'], 'apolice-auto.pdf', { type: 'application/pdf' })]), Partilha.palpite([new File(['x'], 'doc.pdf')], 'SEGURADORA EXEMPLO vigência 01/01/2026 a 01/01/2027 prêmio total R$ 1.000,00')]);
    ok(pal.join() === 'declaracao,apolice,apolice', 'palpite: .DEC → declaração; apólice pelo nome e pelo texto');
    const dir = await p.evaluate(() => { let foi = ''; const o = Partilha.ir; Partilha.ir = (d) => { foi = d; }; return Partilha.perguntar([new File(['IRPF'], 'decl.DEC')]).then(() => { Partilha.ir = o; return { foi, aberta: !document.getElementById('genModal').classList.contains('hidden') && document.getElementById('genTitle').textContent === 'O que é isto?' }; }); });
    ok(dir.foi === 'declaracao' && !dir.aberta, 'o .DEC vai direto para a declaração, sem perguntar');
    ok(await p.evaluate(() => typeof Seguros.lerArquivo === 'function'), 'a apólice vai para Seguros (Custos), pelo mesmo leitor da 3.73');
    ok(p.erros.length === 0, 'sem erro de página' + (p.erros.length ? ': ' + p.erros.join(' | ') : ''));

    console.log('7) celular');
    const m = await pagina(390);
    await m.evaluate(() => { abrirApp('budget'); irPara('b-lanc'); render(); });
    const l = await m.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    ok(l.sw <= l.cw + 1, '390: Lançamentos sem rolagem para o lado (' + l.sw + ' ≤ ' + l.cw + ')');
    await m.click('#view-b-lanc [data-acao="cd-abrir"]');
    ok(await m.evaluate(() => { const c = document.querySelector('#genModal .modal'); return c.scrollWidth <= c.clientWidth + 1; }), '390: a janela cabe na largura');
    ok(m.erros.length === 0, '390: sem erro de página');
  } finally { await b.close(); srv.close(); }
  console.log('\n' + oks + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})();

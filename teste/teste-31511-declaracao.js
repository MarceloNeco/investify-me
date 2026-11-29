/* =====================================================================
   teste/teste-31511-declaracao.js — versão consolidada depois da 3.151 (dono, ficha docs/specs/declaracao.md RN-27 a RN-32)
   ---------------------------------------------------------------------
   Dados FICTÍCIOS: .DEC montados aqui com as posições do leiaute oficial (nada é de alguém). Confere:
     1) as seções abrem FECHADAS, com o índice no topo (um chip por seção, a quantidade e ✓ quando tudo está marcado); o chip abre e rola
     2) investimentos (04 · Aplicações) vêm DESMARCADOS, com a linha "a declaração traz o custo…"
     3) do .DEC: "Resumo do imposto (opcional)" fechado, sem borda de alerta; Exercício e Ano-calendário à vista
     4) pelo 📥: a mais nova primeiro, a antiga com "(entra só no histórico)"; a conferência ganha "← Voltar ao 📥", que fecha e reabre o 📥
     5) retificadora só pelo cabeçalho do .DEC (posição 21) e só pelo tipo escrito no texto: a palavra solta não marca
     6) nada cortado: um pagamento com descrição de mais de 120 letras aparece inteiro; a linha abre ao tocar e com Enter
   Uso: node teste/teste-31511-declaracao.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
function pad(s, n) { s = String(s); while (s.length < n) s += ' '; return s.slice(0, n); }
function n13(v) { return String(Math.round(v)).padStart(13, '0'); }
function b27(o) {
  let l = '27' + '00000000000' + (o.cod || '01') + '0105' + pad(o.desc, 512) + n13(o.v1 || 0) + n13(o.v2 || 0);
  l = pad(l, 1085) + '000' + 'T' + '00000000000' + o.grupo;
  return pad(l, 1251);
}
const LONGA = 'SESSOES DE FISIOTERAPIA EXEMPLO DEVIDO A UMA DISFUNCAO TEMPOROMANDIBULAR FICTICIA COM ACOMPANHAMENTO SEMANAL E RELATORIO FINAL DO PROFISSIONAL';
function dec(exe, retif, comPalavra) {
  const bens = [
    b27({ cod: '11', desc: 'APARTAMENTO EXEMPLO RUA FICTICIA 100', v1: 20000000, v2: 21000000, grupo: '01' }),
    b27({ cod: '01', desc: 'CARRO EXEMPLO MODELO FICTICIO 2020', v1: 5000000, v2: 4500000, grupo: '02' }),
    b27({ cod: '02', desc: 'CDB BANCO EXEMPLO', v1: 0, v2: 300000, grupo: '04' }),
    b27({ cod: '05', desc: 'CONSORCIO ADMINISTRADORA EXEMPLO GRUPO 1234 COTA 56', v1: 1000000, v2: 1500000, grupo: '99' }),
    b27({ cod: '12', desc: 'TERRENO EXEMPLO EM NOME DE BEATRIZ', v1: 5000000, v2: 5000000, grupo: '01' })
  ];
  const cab = pad('IRPF    ' + exe + (exe - 1) + '3300' + (retif ? '1' : '0'), 220);
  const linhas = [cab].concat(bens);
  linhas.push(pad('26' + '00000000000' + '10' + '00000' + '11222333000181' + 'CLINICA REABILITANDO EXEMPLO' + '   ' + n13(450000) + '0'.repeat(26) + '0' + 'T' + LONGA, 700));
  if (comPalavra) linhas.push(pad('26' + '00000000000' + '10' + '00000' + '11222333000181' + 'OUTRA CLINICA' + '   ' + n13(10000) + '0'.repeat(26) + '0' + 'T' + 'RECIBO DA RETIFICADORA DE DENTES EXEMPLO', 700));
  return linhas.join('\r\n');
}

(async () => {
  const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  try {
    const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: 'block' });
    await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
    await ctx.addInitScript(() => { localStorage.setItem('investifyme.dados.v1', JSON.stringify({ v: 1, posicoes: [], gastos: [], config: {}, pessoas: [{ id: 'pS', tipo: 'casa', papel: 'responsavel', nome: 'Sicrano', sobrenome: 'Exemplo' }, { id: 'pF', tipo: 'casa', papel: 'responsavel', nome: 'Fulano', sobrenome: 'Exemplo' }, { id: 'pB', tipo: 'casa', papel: 'responsavel', nome: 'Beatriz', sobrenome: 'Exemplo' }] })); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); });
    const p = await ctx.newPage(); p.erros = []; p.on('pageerror', (e) => p.erros.push(String(e)));
    await p.goto(BASE + '/'); await p.waitForFunction(() => window.Comprovantes && window.IrpfDec && window.DeclEscolhas && typeof Store !== 'undefined' && Store.estado);
    await p.evaluate(() => { I18n.atual = 'pt'; ST.config.assistOne = false; AssistOne.aplicar(); });

    console.log('5) retificadora');
    const rt = await p.evaluate(([a, b2, c]) => ({ orig: IrpfDec.paraApp(IrpfDec.ler(a)).retificadora, ret: IrpfDec.paraApp(IrpfDec.ler(b2)).retificadora, solta: Tax.lerDeclaracaoSolta ? Tax.lerDeclaracaoSolta(c).retificadora : null,
      escrita: Tax.lerDeclaracaoSolta ? Tax.lerDeclaracaoSolta('EXERCICIO 2026 ANO-CALENDARIO 2025\nTipo de declaracao: Retificadora').retificadora : null }),
      [dec(2026, false, true), dec(2026, true, false), 'EXERCICIO 2026 ANO-CALENDARIO 2025\nPAGAMENTOS\nCLINICA REABILITANDO EXEMPLO\nRECIBO DA RETIFICADORA EXEMPLO 100,00\nTipo de declaracao: Original']);
    ok(rt.orig === false && rt.ret === true, '.DEC: original (com a palavra "RETIFICADORA" num pagamento) → não; cabeçalho com 1 → sim: ' + JSON.stringify(rt));
    ok(rt.solta === false && rt.escrita === true, 'texto: a palavra solta não marca; "Tipo de declaração: Retificadora" marca');

    console.log('4) pelo 📥: a mais nova primeiro, a antiga só no histórico');
    const ib = await p.evaluate(([d25, d26]) => {
      Comprovantes.receber({ id: 'evid-irpf-2025', tipo: 'comprovante', subtipo: 'declaracao_ir', loja: 'Receita Federal', descricao: 'Declaração', declaracao: IrpfDec.ler(d25) });
      Comprovantes.receber({ id: 'evid-irpf-2026', tipo: 'comprovante', subtipo: 'declaracao_ir', loja: 'Receita Federal', descricao: 'Declaração', declaracao: Object.assign(IrpfDec.ler(d26), { titular_primeiro_nome: 'FULANO', resumo: { rend_tributaveis: 123456.78, rend_pj: 100000, imposto_devido: 9876.5 } }) });
      abrirApp('budget'); abrirInbox();
      return [...document.querySelectorAll('#genBody .inb-dec li.ird-item')].map((li) => li.textContent.replace(/\s+/g, ' ').slice(0, 120)); }, [dec(2025), dec(2026)]);
    ok(ib.length === 2 && /2026/.test(ib[0]) && !/só no histórico/.test(ib[0]) && /2025/.test(ib[1]) && /\(entra só no histórico\)/.test(ib[1]), 'mais nova primeiro; a de 2025 diz "(entra só no histórico)": ' + JSON.stringify(ib));
    await p.evaluate(() => { document.querySelector('#genBody .inb-dec [data-acao="ird-ver"]').click(); });
    await p.waitForSelector('#assetModalBody .dec-esc');
    const t = await p.evaluate(() => {
      const secs = [...document.querySelectorAll('#assetModalBody details.dec-sec')];
      const chips = [...document.querySelectorAll('#decIndice [data-decir]')].map((c) => c.textContent.replace(/\s+/g, ' ').trim());
      const s03 = document.getElementById('decSec-04'), resumo = document.querySelector('#assetModalBody details.dec-resumo');
      return { fechadas: secs.length >= 3 && secs.every((s) => !s.open), chips, inv: s03 ? { txt: s03.textContent, marcados: [...s03.querySelectorAll('.de-pos, .de-bem')].filter((c) => c.checked).length, n: s03.querySelectorAll('.de-pos, .de-bem').length } : null,
        resumo: resumo ? { aberto: resumo.open, txt: resumo.textContent, falta: resumo.querySelectorAll('.tx-falta').length, dentro: !!resumo.querySelector('[data-txc="medicas"]') } : null,
        fora: !!document.querySelector('#assetModalBody [data-txc="exercicio"]') && !document.querySelector('#assetModalBody details.dec-resumo [data-txc="exercicio"]'),
        voltar: !!document.getElementById('decVoltar'), html: document.getElementById('assetModalBody').innerHTML };
    });
    console.log('1) seções fechadas e o índice');
    ok(t.fechadas, 'todas as seções abrem fechadas');
    ok(t.chips.length >= 3 && t.chips.some((c) => /Imóveis \(2\)/.test(c)) && t.chips.some((c) => /Aplicações e renda fixa \(1\)/.test(c)), 'o índice: um chip por seção com a quantidade: ' + t.chips.join(' | '));
    const ck = (k) => p.evaluate((k) => { const c = document.querySelector('.dec-ir-ck[data-decsec="' + k + '"]'); return c ? (c.indeterminate ? 'parcial' : c.checked ? 'sim' : 'nao') : 'sem'; }, k);
    ok((await ck('01')) === 'sim' && (await ck('04')) === 'nao', 'a caixinha do chip: Imóveis ☑ (tudo marcado), Aplicações ☐');
    await p.click('#decIndice [data-decir="04"]'); await p.waitForTimeout(400);
    ok(await p.evaluate(() => document.getElementById('decSec-04').open), 'tocar no chip abre a seção');
    await p.click('#decSec-04 [data-desec="04"][data-v="1"]'); await p.waitForTimeout(100);
    ok((await ck('04')) === 'sim' && await p.evaluate(() => document.getElementById('decSec-04').open), '"marcar tudo" no título marca, não fecha a seção e a caixinha do chip fica ☑');
    await p.click('#decSec-04 [data-desec="04"][data-v="0"]');
    console.log('1b) de quem é (sem "titular")');
    const dn = await p.evaluate(() => { const sels = [...document.querySelectorAll('#assetModalBody .de-dono')]; const li = (re) => sels.find((x) => re.test(x.closest('li').textContent));
      return { titular: sels.some((x) => [...x.options].some((o) => /titular/i.test(o.textContent))), imovel: (li(/APARTAMENTO/) || {}).value, terreno: (li(/BEATRIZ/) || {}).value, rotulo: !!document.querySelector('#assetModalBody label.dec-dono-l select'),
        aviso: /Já vem como está na declaração; mude só se estiver errado/.test(document.getElementById('assetModalBody').textContent), resumo: (document.querySelector('[data-txc="rendTributaveis"]') || {}).value }; });
    ok(!dn.titular && dn.rotulo && dn.aviso, 'nenhuma opção "titular"; "De quem é" fora da caixa; a frase acima da lista');
    ok(dn.imovel === 'pF' && dn.terreno === 'pB', 'o declarante "FULANO" do robô → Fulano (não o primeiro da lista); o bem com BEATRIZ → Beatriz: ' + JSON.stringify(dn));
    ok(/123\.456,78/.test(dn.resumo || ''), 'o resumo do imposto do robô preenchido: ' + dn.resumo);
    console.log('2) investimentos desmarcados');
    ok(t.inv && t.inv.n === 1 && t.inv.marcados === 0 && /a declaração traz o custo; o valor de hoje vem dos extratos/.test(t.inv.txt), 'o CDB (04) vem desmarcado, com a explicação: ' + JSON.stringify(t.inv && { n: t.inv.n, m: t.inv.marcados }));
    console.log('3) o resumo do imposto');
    ok(t.resumo && !t.resumo.aberto && t.resumo.falta === 0 && t.resumo.dentro && /O arquivo \.DEC não traz estes números/.test(t.resumo.txt), '"Resumo do imposto (opcional)" fechado, sem borda de alerta, com a frase');
    ok(t.fora, 'Exercício e Ano-calendário à vista, fora do bloco');
    console.log('6) nada cortado');
    ok(t.html.indexOf(LONGA) >= 0 && LONGA.length > 120, 'a descrição inteira do pagamento (' + LONGA.length + ' letras) está na conferência');
    const ab = await p.evaluate(() => { const l = [...document.querySelectorAll('#assetModalBody tr.dec-abre')].find((x) => /REABILITANDO/.test(x.textContent)); l.scrollIntoView(); return !!l; });
    const linha = p.locator('#assetModalBody tr.dec-abre', { hasText: 'REABILITANDO' });
    await linha.click(); ok((await linha.getAttribute('aria-expanded')) === 'true', 'tocar na linha abre');
    await linha.focus(); await p.keyboard.press('Enter'); ok((await linha.getAttribute('aria-expanded')) === 'false', 'Enter recolhe (teclado)');
    console.log('9) o fluxo do dono: Desmarcar tudo, ☑ Imóveis, ☑ Veículos, ☑ Consórcios');
    await p.click('[data-detudo="0"]');
    ok(/Vai entrar: 0 itens · R\$\s?0,00/.test(await p.evaluate(() => document.getElementById('decVai').textContent)), '"Desmarcar tudo": "Vai entrar: 0 itens · R$ 0,00"');
    for (const k of ['01', '02', 'CONS']) await p.click('.dec-ir-ck[data-decsec="' + k + '"]');
    const vai = await p.evaluate(() => document.getElementById('decVai').textContent);
    ok(/Vai entrar: 4 itens · R\$\s?320\.000,00/.test(vai) && (await ck('04')) === 'nao' && (await ck('01')) === 'sim', 'o resumo vivo bate (2 imóveis + carro + consórcio): ' + vai);
    await p.evaluate(() => { const c = document.querySelector('#decSec-01 .de-bem'); c.checked = false; c.dispatchEvent(new Event('change', { bubbles: true })); });
    ok((await ck('01')) === 'parcial', 'com parte da seção marcada, a caixinha mostra "parcial" (−)');
    await p.evaluate(() => { const c = document.querySelector('#decSec-01 .de-bem'); c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); });
    console.log('4b) ← Voltar ao 📥');
    ok(t.voltar, 'aberta pelo 📥, a conferência tem "← Voltar ao 📥"');
    await p.click('#decVoltar'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => document.getElementById('assetModal').classList.contains('hidden') && !document.getElementById('genModal').classList.contains('hidden') && document.getElementById('genBody').dataset.inbox === '1'), 'Voltar fecha a conferência e reabre o 📥');
    await p.evaluate(() => { document.querySelector('#genBody .inb-dec [data-acao="ird-ver"]').click(); }); await p.waitForSelector('#decVoltar');
    await p.goBack(); await p.waitForTimeout(400);
    ok(await p.evaluate(() => document.getElementById('assetModal').classList.contains('hidden') && document.getElementById('genBody').dataset.inbox === '1'), 'o Voltar do aparelho faz o mesmo');
    await p.evaluate(() => { document.querySelector('#genBody .inb-dec [data-acao="ird-ver"]').click(); }); await p.waitForSelector('#decVoltar');
    await p.click('#assetModal [data-close="assetModal"]'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => document.getElementById('assetModal').classList.contains('hidden') && document.getElementById('genModal').classList.contains('hidden') && !document.getElementById('decVoltar')), 'o X fecha tudo (e o botão sai)');
    await p.evaluate(() => { abrirApp('tax'); irPara('t-declaracoes'); abrirDeclaracao({ exercicio: 2026, anoCalendario: 2025, origem: 'dec', itensBens: [] }, true); });
    ok(await p.evaluate(() => !document.getElementById('decVoltar')), 'aberta fora do 📥, sem o "Voltar ao 📥"');
    console.log('9b) salvar só o que o dono marcou; Levar para o BudgetONE e Deduções sem os dados do ano');
    await p.evaluate(() => fechar('assetModal'));
    await p.evaluate(() => { document.querySelector('#btnInbox') && abrirInbox(); document.querySelector('#genBody .inb-dec [data-acao="ird-ver"]').click(); }); await p.waitForSelector('#assetModalBody .dec-esc');
    const lv = await p.evaluate(() => { const d = document.querySelector('#assetModalBody details.dec-levar'); return d ? { aberto: d.open, marcados: [...d.querySelectorAll('[data-txprop]')].filter((c) => c.checked).length, n: d.querySelectorAll('[data-txprop]').length, txt: d.textContent } : null; });
    ok(lv && !lv.aberto && lv.marcados === 0 && /O app não tem os seus lançamentos de 2025/.test(lv.txt) && /Cada linha vira UM lançamento em 31\/Dez\/2025/.test(lv.txt), '"Levar para o BudgetONE de 2025": fechado, nada marcado, com as frases: ' + JSON.stringify(lv && { aberto: lv.aberto, m: lv.marcados, n: lv.n }));
    await p.click('[data-detudo="0"]'); for (const k of ['01', '02', 'CONS']) await p.click('.dec-ir-ck[data-decsec="' + k + '"]');
    const antes = await p.evaluate(() => ({ il: (ST.patrimonio_iliquido || []).length, pos: (ST.posicoes || []).length, g: Gasto.todos().length }));
    await p.click('[data-acao="tx-dec-salvar"]'); await p.waitForTimeout(500);
    const dep = await p.evaluate(() => ({ il: (ST.patrimonio_iliquido || []).map((x) => x.nome + '|' + (x.donoId || '')), pos: (ST.posicoes || []).length, g: Gasto.todos().length, conf: !document.getElementById('genModal').classList.contains('hidden') ? document.getElementById('genBody').textContent : '' }));
    ok(dep.il.length - antes.il === 4 && dep.pos === antes.pos && dep.g === antes.g, 'salvar: os 4 bens marcados entram (nenhum investimento, nenhum lançamento em 31/12): ' + JSON.stringify(dep.il));
    ok(dep.il.every((x) => /\|p[FB]$/.test(x)), 'cada bem guardado com o dono (nunca vazio): ' + dep.il.join(', '));
    ok(!/diferença/.test(dep.conf), 'sem os lançamentos de 2025, a janela das Deduções não abre sozinha com "diferença"');
    const semDados = await p.evaluate(() => { DeclEscolhas.mostrarConferencia(DeclEscolhas.conferir(txDec)); return document.getElementById('genBody').textContent; });
    ok(/O app não tem os lançamentos de 2025 para comparar\. Esta conferência serve a partir da declaração de 2027 \(ano 2026\)/.test(semDados) && !/diferença/.test(semDados), 'aberta à mão, as Deduções explicam (sem diferença)');
    ok(p.erros.length === 0, 'sem erro de página' + (p.erros.length ? ': ' + p.erros.join(' | ') : ''));
  } finally { await b.close(); srv.close(); }
  console.log('\n' + oks + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})();

/* =====================================================================
   teste/teste-viagem.js — 3.98: viagem por janela de tempo. Dados FICTÍCIOS (o caso real, com nomes e valores trocados).
   3.155 (ficha custos-e-categorias RN-41, RN-42, P-C4, P-C5; viagem.js 1.1.0): o PERÍODO manda. Tudo o que foi gasto entre a
   saída e a volta entra sozinho (sem confirmar um a um); ficam fora as contas fixas, assinaturas, parcelas de antes, a PJ e o
   cartão de quem não foi; dá para tirar um lançamento. Os sinais viraram dica só para o que ficou fora do período (a passagem e o
   hotel pagos antes, o estorno depois). A margem e as perguntas "primeiro/último gasto" saíram (a hora vem no cadastro).
   Caso: janela 18–22/11 (margem 1 dia); passagens compradas meses antes; hotel pago antes, com estorno; extras do hotel no dia
   da saída; restaurante e loja de chocolate no destino; uma assinatura e uma parcela antiga na janela (ficam fora); o posto
   no cartão de quem não foi (fora); conta fixa e PJ (fora); uma compra pendente (entra quando virar definitiva, sem dobrar).
   Confere: a sugestão no 📥 ("Parece que você está viajando (Gramado…)"), sem confundir com a cidade de casa; o cadastro (evento
   da viagem, escopo da casa); o que entra e o que fica fora; ✅/❌/✂️ e "Confirmar todos"; regra por loja; a categoria não muda;
   o resumo (total, por categoria, dia, pessoa e cartão, antes/durante/depois, previsto × realizado, por dia e por pessoa); ✈️ no
   Mês a mês; visão da casa; EN/ES.
   Uso: node teste/teste-viagem.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
const R = (id, data, valor, desc, extra) => Object.assign({ id: 'rb_' + id, idRobo: id, data, valor, desc, descRobo: desc, fluxo: 'saida', grupo: 'OUTROS', sub: 'Sem categoria', origem: 'robo', cartaoId: 'c1', conta: 'Banco Ficticio' }, extra || {});
const LOCAL = { v: 1, config: { fitaLigada: false }, posicoes: [],
  pessoas: [{ id: 'p1', tipo: 'casa', papel: 'titular', nome: 'Ana Ficticia', apelido: 'Ana' }, { id: 'p2', tipo: 'casa', papel: 'conjuge', nome: 'Beto Ficticio', apelido: 'Beto' }, { id: 'p3', tipo: 'casa', papel: 'outro', nome: 'Caio Ficticio', apelido: 'Caio' }],
  cartoes: [{ id: 'c1', apelido: 'Cartao Ficticio', bandeira: 'visa', fim: '1234', vence: 10, fecha: 3, titularId: 'p1', titular: 'Ana' }, { id: 'c2', apelido: 'Cartao do Caio', bandeira: 'master', fim: '9876', vence: 10, fecha: 3, titularId: 'p3', titular: 'Caio' }],
  recorrentes: [{ id: 'rViagem', nome: 'Viagem: Serra', grupo: 'LAZER', sub: 'Viagens', regra: 'dia', dia: 18, valor: 3000, fluxo: 'saida', desde: '2026-11-18', ate: '2026-11-18', estadoPadrao: 'pendente', ativo: true },
    { id: 'rCond', nome: 'Condominio Ficticio', grupo: 'HABITACAO', sub: 'Condomínio', regra: 'dia', dia: 19, valor: 900, fluxo: 'saida', ativo: true }],
  gastos: [
    /* a cidade de casa (antes e durante): não vira viagem */
    R('h1', '2026-09-05', 20, 'PADARIA BAIRROSAOPAULOBR'), R('h2', '2026-09-12', 30, 'MERCADO VILASAOPAULOBR'), R('h3', '2026-09-20', 25, 'FARMACIA CENTROSAOPAULOBR'),
    R('h4', '2026-11-03', 22, 'PADARIA BAIRROSAOPAULOBR'), R('h5', '2026-11-05', 31, 'MERCADO VILASAOPAULOBR'), R('h6', '2026-11-07', 27, 'FARMACIA CENTROSAOPAULOBR'),
    /* antes */
    R('a1', '2026-08-10', 1800, 'LATAM AIRLINES BRASIL'), R('a2', '2026-10-01', 1200, 'HOTEL SERRA FICTICIA', { grupo: 'LAZER', sub: 'Hospedagem' }),
    /* durante (janela 17–23/11) */
    R('d1', '2026-11-22', 180, 'HOTEL SERRA FICTICIAGRAMADOBR'), R('d2', '2026-11-19', 230, 'RESTAURANTE SABOR SERRAGRAMADOBR', { grupo: 'LAZER', sub: 'Restaurantes' }),
    R('d3', '2026-11-20', 150, 'CHOCOLATES FICTICIOSGRAMADOBR'), R('d6', '2026-11-21', 300, 'MERCADO FICTICIO'),
    R('d4', '2026-11-19', 55.9, 'NETFLIX.COM', { grupo: 'LAZER', sub: 'Assinaturas' }), R('d5', '2026-11-20', 99, 'LOJA ANTIGA 03/10'),
    R('d7', '2026-11-20', 250, 'POSTO SERRA GRAMADOBR', { cartaoId: 'c2', grupo: 'VEICULO', sub: 'Combustível' }),
    R('d8', '2026-11-19', 900, 'CONDOMINIO FICTICIO', { recorrenteId: 'rCond', grupo: 'HABITACAO', sub: 'Condomínio' }),
    R('d9', '2026-11-19', 400, 'CONTABILIDADE FICTICIA', { empresaId: 'e1', pj: true }),
    /* complemento do dono: o lanche no aeroporto de casa na volta entra; o mesmo lanche em casa fora da janela não; Canela também é destino */
    R('d11', '2026-11-22', 45, 'HAMBURGUERIA AEROPORTO SAOPAULOBR'), R('h7', '2026-11-10', 45, 'HAMBURGUERIA BAIRROSAOPAULOBR'),
    R('d12', '2026-11-21', 120, 'MALHARIA FICTICIA CANELABR'),
    /* ida e volta com hora: padaria às 7h em casa (fora), Uber às 9h (o primeiro), lanche no aeroporto às 10h (dentro);
       na volta, lanche no aeroporto às 15h (dentro), Uber às 17h (o último), mercado às 19h em casa (fora) */
    R('i1', '2026-11-18', 15, 'PADARIA BAIRROSAOPAULOBR', { hora: '07:00' }), R('i2', '2026-11-18', 60, 'UBER *TRIP', { hora: '09:00' }), R('i3', '2026-11-18', 35, 'LANCHONETE AEROPORTO GRU', { hora: '10:00' }),
    R('v1', '2026-11-22', 40, 'LANCHE AEROPORTO POA', { hora: '15:00' }), R('v2', '2026-11-22', 70, 'UBER *TRIP', { hora: '17:00' }), R('v3', '2026-11-22', 90, 'SUPERMERCADO BAIRROSAOPAULOBR', { hora: '19:00' }),
    /* depois: o estorno do hotel */
    R('a3', '2026-11-25', -200, 'HOTEL SERRA FICTICIA ESTORNO', { estorno: true })],
  cartao_pendentes: [Object.assign(R('px', '2026-11-21', 120, 'CAFE COLONIALGRAMADOBR'), { id: 'pa_px', estado: 'pendente', pendente: true, vistoEm: '2026-11-21' })] };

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
    await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && typeof Viagem !== 'undefined');
    await p.evaluate(() => { I18n.atual = 'pt'; Assist.marcarTutorial(); ST.config.assistOne = false; AssistOne.aplicar(); abrirApp('budget'); irPara('b-painel'); render(); Viagem._hoje = '2026-11-24'; });
    const inbox = () => p.evaluate(() => (inboxGrupos().find((g) => g.id === 'viagem') || {}).html || '');
    const g = (id) => p.evaluate((i) => JSON.parse(JSON.stringify(Gasto.todos().find((x) => x.id === i) || null)), id);

    console.log('1) a sugestão no 📥');
    const det = await p.evaluate(() => Viagem.detectar().map((s) => s.nome + '|' + s.de + '|' + s.ate));
    ok(det.length === 1 && det[0] === 'Gramado|2026-11-19|2026-11-22', 'gastos seguidos numa cidade que não é a de casa: Gramado, 19–22/11 (a cidade de casa não vira viagem): ' + det.join());
    ok(/Parece que você está viajando \(Gramado, 19–22\/Nov\)\. Criar a viagem\?/.test(await inbox()), '📥: "Parece que você está viajando (Gramado, 19–22/Nov). Criar a viagem?"');
    await p.evaluate(() => (abrirInbox(), document.querySelectorAll('#genBody details.inb-grupo').forEach((d) => { d.open = true; }))); await p.click('#genBody [data-acao="vg-criar"]'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => document.getElementById('vgDest').value === 'Gramado' && document.getElementById('vgIni').value === '2026-11-19' && document.getElementById('vgFim').value === '2026-11-22'), '"Criar a viagem" abre o cadastro com o destino e as datas');

    console.log('2) o cadastro');
    await p.evaluate(() => { const s = (id, v) => { document.getElementById(id).value = v; };
      s('vgNome', 'Serra em novembro'); s('vgDest', 'Gramado, Canela, Porto Alegre'); s('vgIni', '2026-11-18'); s('vgFim', '2026-11-22'); s('vgHotel', 'Hotel Serra Ficticia'); s('vgLink', 'https://exemplo.invalid/roteiro');
      document.querySelectorAll('#vgPess input').forEach((x) => { x.checked = x.value === 'p1' || x.value === 'p2'; }); });
    ok(await p.evaluate(() => document.getElementById('vgOrc').value === '3000'), 'o orçamento vem do planejado em Viagens (R$ 3.000)');
    await p.click('#genBody [data-acao="vg-salvar"]'); await p.waitForTimeout(300);
    const v0 = await p.evaluate(() => JSON.parse(JSON.stringify(Viagem.lista()[0])));
    ok(v0 && v0.horaInicio === '00:00' && v0.horaFim === '23:59' && v0.orcamento === 3000 && v0.link === 'https://exemplo.invalid/roteiro' && v0.pessoas.join() === 'p1,p2' && !!v0.eventoId, 'salva sem hora = o dia inteiro (00:00–23:59), orçamento, link do roteiro, quem foi e o evento da viagem (sai da média do mês)');
    ok(await p.evaluate(() => !document.getElementById('vgAntes') && !document.getElementById('vgKm')), '3.155: o cadastro não tem mais "dias antes/depois" nem "km"');
    ok(await p.evaluate(() => Escopo.de('viagens', Viagem.lista()[0]) === 'casa'), 'quem foi é da casa: a viagem é da casa');
    ok(!/Parece que você está viajando/.test(await inbox()), 'com a viagem criada, o 📥 não pergunta mais');

    console.log('2b) a hora da saída e da volta (no cadastro; 3.155: as perguntas "primeiro/último gasto" saíram)');
    await p.evaluate(() => { Viagem.abrir(Viagem.lista()[0].id); render(); });
    await p.click('#view-b-custos [data-acao="vg-editar"]'); await p.waitForTimeout(150);
    await p.evaluate(() => { document.getElementById('vgHIni').value = '09:00'; document.getElementById('vgHFim').value = '17:00'; });
    await p.click('#genBody [data-acao="vg-salvar"]'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => { const v = Viagem.lista()[0]; return v.horaInicio === '09:00' && v.horaFim === '17:00' && Viagem.perguntasHora(v).length === 0; }), 'a hora de saída (09:00) e de chegada (17:00) gravadas; o 📥 não pergunta');
    ok(!/PRIMEIRO|ÚLTIMO/.test(await inbox()), 'sem as perguntas de primeiro/último gasto');

    console.log('3) o período manda: o que entra sozinho, o que fica fora e as dicas de fora do período');
    const its = await p.evaluate(() => Viagem.itens(Viagem.lista()[0]).map((g) => g.id));
    const sg = await p.evaluate(() => Viagem.sugestoes(Viagem.lista()[0]).map((s) => s.g.id + ':' + s.fase + (s.pend ? ':pend' : '') + (s.estorno ? ':est' : '')));
    const tem = (id) => sg.some((x) => x.indexOf(id + ':') === 0), dentro = (id) => its.indexOf(id) >= 0;
    ok(['rb_d1', 'rb_d2', 'rb_d3', 'rb_d6', 'rb_d11', 'rb_d12'].every(dentro), 'no período, sem confirmar: os extras do hotel, o restaurante, o chocolate, o mercado, o lanche no aeroporto de casa na volta e Canela: ' + its.join());
    ok(!dentro('rb_i1') && dentro('rb_i2') && dentro('rb_i3') && dentro('rb_v1') && dentro('rb_v2') && !dentro('rb_v3'), 'pela hora: padaria às 7h fora, Uber às 9h e lanche às 10h dentro; na volta, lanche às 15h e Uber às 17h dentro, mercado às 19h fora');
    ok(!['rb_d4', 'rb_d5', 'rb_d7', 'rb_d8', 'rb_d9', 'rb_h7'].some(dentro) && !its.some((x) => /^rb_h/.test(x)), 'ficam fora (P-C4): a assinatura, a parcela antiga (3/10), o posto no cartão de quem não foi, a conta fixa, a PJ e os gastos de casa');
    ok(await p.evaluate(() => Viagem.fora(Viagem.lista()[0], Gasto.todos().find((x) => x.id === 'rb_d5'), 'durante') === 'parcela' && Viagem.fora(Viagem.lista()[0], Gasto.todos().find((x) => x.id === 'rb_d4'), 'durante') === 'assinatura'), 'o motivo: "parcela" e "assinatura"');
    ok(sg.includes('rb_a1:antes') && tem('rb_a2') && sg.includes('rb_a3:depois:est') && sg.includes('pa_px:durante:pend') && !sg.some((x) => /^rb_d|^rb_i|^rb_v/.test(x)), 'dicas só de fora do período: a passagem e o hotel pagos antes, o estorno depois e a compra pendente: ' + sg.join());

    console.log('4) tirar, pôr, ✂️ parte e "pôr todos"');
    await p.evaluate(() => { Viagem.abrir(Viagem.lista()[0].id); render(); });
    ok(await p.evaluate(() => /Parece desta viagem: pôr\? \(4\)/.test(document.getElementById('view-b-custos').textContent) && /Gastos da viagem \(\d+\)/.test(document.getElementById('view-b-custos').textContent)), 'tela da viagem (dentro de Custos): "Gastos da viagem (N)" e "Parece desta viagem: pôr? (4)"');
    await p.click('#view-b-custos .vg-item-g[data-g="rb_d6"] [data-acao="vg-tirar-item"]'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => { const v = Viagem.lista()[0]; return v.decisoes.rb_d6 === 'nao' && !Viagem.itens(v).some((g) => g.id === 'rb_d6'); }), '"Tirar da viagem": o mercado sai');
    await p.evaluate(() => { Gasto.add({ id: 'rb_d10', idRobo: 'd10', data: '2026-11-21', valor: 45, desc: 'MERCADO FICTICIO', descRobo: 'MERCADO FICTICIO', fluxo: 'saida', grupo: 'OUTROS', sub: '', origem: 'robo', cartaoId: 'c1' }); });
    ok(await p.evaluate(() => Viagem.itens(Viagem.lista()[0]).some((g) => g.id === 'rb_d10')), 'outra compra na mesma loja, no período: entra (tirar vale para aquele lançamento, não para a loja)');
    await p.click('#view-b-custos .vg-sug[data-g="rb_a2"] [data-acao="vg-parte"]');
    await p.fill('#view-b-custos .vg-parte-box[data-g="rb_a2"] .vg-parte-v', '1000');
    await p.evaluate(() => render());   /* 3.105: a tela se redesenha sozinha no meio da digitação */
    ok(await p.evaluate(() => { const b = document.querySelector('#view-b-custos .vg-parte-box[data-g="rb_a2"]'); return !!b && !b.hidden && b.querySelector('.vg-parte-v').value === '1000'; }), 'a caixa "✂️ Parte" e o valor digitado continuam lá quando a tela se redesenha');
    await p.click('#view-b-custos .vg-parte-box[data-g="rb_a2"] [data-acao="vg-parte-ok"]'); await p.waitForTimeout(200);
    const pt1 = await p.evaluate(() => Gasto.todos().filter((x) => x.id === 'rb_a2' || x.id.indexOf('rb_a2~') === 0).map((x) => x.id + '=' + x.valor + ':' + (x.viagem ? 'v' : '-')).sort());
    ok(pt1.join() === 'rb_a2=1000:v,rb_a2~2=200:-', '✂️ "Parte" no hotel pago antes: 1.000 da viagem + 200 fora: ' + pt1.join());
    await p.click('#view-b-custos [data-acao="vg-todos"]'); await p.waitForTimeout(300);
    const a1 = await g('rb_a1');
    ok(a1.viagem && a1.grupo === 'OUTROS', '"Pôr todos": a passagem ganha a etiqueta da viagem; a categoria não muda');
    ok(await p.evaluate(() => Viagem.sugestoes(Viagem.lista()[0]).length === 0), 'nada mais para pôr');

    console.log('5) a pendente vira definitiva (sem dobrar)');
    const ESP = ['rb_a1', 'rb_a2', 'rb_a3', 'rb_i2', 'rb_i3', 'rb_d1', 'rb_d2', 'rb_d3', 'rb_d11', 'rb_d12', 'rb_v1', 'rb_v2', 'rb_d10'];
    let r = await p.evaluate(() => Viagem.resumo(Viagem.lista()[0]));
    const ids0 = await p.evaluate(() => Viagem.itens(Viagem.lista()[0]).map((g) => g.id).sort().join());
    ok(ids0 === ESP.slice().sort().join(), 'os lançamentos da viagem: ' + ids0);
    ok(r.total === 3575 && r.pendentes === 120, 'total 1.800 + 1.000 − 200 + 60 + 35 + 180 + 230 + 150 + 45 + 120 + 40 + 70 + 45 = R$ 3.575; a pendente (120) ainda não conta: ' + r.total + ' / ' + r.pendentes);
    await p.evaluate(() => { const g = Gasto.add({ id: 'rb_def', idRobo: 'def', data: '2026-11-22', valor: 120, desc: 'CAFE COLONIALGRAMADOBR', descRobo: 'CAFE COLONIALGRAMADOBR', fluxo: 'saida', grupo: 'OUTROS', sub: '', origem: 'robo', cartaoId: 'c1' }); PreAut.substituir(Gasto.todos().find((x) => x.id === 'rb_def')); Viagem.ligarTudo(); });
    r = await p.evaluate(() => Viagem.resumo(Viagem.lista()[0]));
    ok(r.total === 3695 && r.pendentes === 0 && (await g('rb_def')).viagem, 'o definitivo chegou: entra na viagem uma vez (R$ 3.695), sem dobrar');

    console.log('6) o resumo');
    ok(r.porCat['Lazer · Restaurantes'] === 230 && r.porCat['Lazer · Hospedagem'] === 1000, 'por categoria (Restaurantes 230, Hospedagem 1.000)');
    ok(r.porDia['2026-11-19'] === 230 && r.porDia['2026-08-10'] === 1800 && r.porCartao['Cartao Ficticio ••1234'] === 3695 && r.porPessoa.todos === 3695, 'por dia, por cartão e por pessoa');
    ok(r.fases.antes === 2800 && r.fases.durante === 1095 && r.fases.depois === -200, 'antes 2.800 · durante 1.095 · depois −200 (o estorno)');
    ok(r.orcamento === 3000 && r.diferenca === 695 && r.dias === 5 && r.porDiaMedio === 739 && r.porPessoaMedio === 1847.5, 'previsto 3.000 × realizado 3.695 (passou 695); por dia 739 (5 dias); por pessoa 1.847,50 (2 pessoas)');
    await p.evaluate(() => render());
    const tx = await p.evaluate(() => document.getElementById('view-b-custos').textContent);
    ok(/Previsto R\$\s?3\.000,00 × realizado R\$\s?3\.695,00 · passou R\$\s?695,00/.test(tx) && /Por categoria/.test(tx) && /Por cartão/.test(tx), 'a tela mostra o previsto × realizado e os blocos');
    ok(await p.evaluate(() => Viagem.noMes('2026-11') && !Viagem.noMes('2026-10')), 'Mês a mês: ✈️ em novembro');
    ok(await p.evaluate(() => { abrirLancamento('rb_d2'); const t = document.getElementById('assetModal').textContent; fechar('assetModal'); return /Da viagem: Serra em novembro/.test(t) && /Tirar da viagem/.test(t); }), 'a edição do lançamento (entrou pelo período) mostra "✈️ Da viagem: Serra em novembro" e "Tirar da viagem"');

    console.log('7) visão da casa e idiomas');
    await p.evaluate(() => { Viagem.salvar({ nome: 'Congresso', destinos: ['Recife'], inicio: '2026-10-05', fim: '2026-10-07', pessoas: ['p3'], escopo: 'reservado' }); });
    ok(await p.evaluate(() => { Escopo.soCasa = () => true; const n = Viagem.lista().filter((v) => Escopo.de('viagens', v) === 'casa').length; Escopo.soCasa = () => false; return n === 1; }), 'a viagem marcada como reservada fica fora da visão da casa');
    ok(await p.evaluate(() => { I18n.atual = 'en'; render(); const a = document.getElementById('view-b-custos').textContent; I18n.atual = 'es'; render(); const b = document.getElementById('view-b-custos').textContent; I18n.atual = 'pt'; render(); return /Trip summary/.test(a) && /Resumen del viaje/.test(b); }), 'EN e ES (rascunho)');
    console.log('8) guardar no aparelho (mais de 200 lançamentos)');
    const cod = await p.evaluate(() => {
      const l = [{ id: 'x1', data: '2026-11-19', valor: 230, grupo: 'LAZER', sub: 'Restaurantes', desc: 'R', fluxo: 'saida', descRobo: 'R GRAMADOBR', idRobo: 'x1', viagem: 'vg1', evento: 'ev1', hora: '12:30', contraparte: { nome: 'R' }, divisao: { id: 'd', total: 300, n: 2, k: 1 }, ficha: { cid: 'c' } },
        { id: 'x2', data: '2026-11-25', valor: -200, grupo: 'OUTROS', desc: 'E', fluxo: 'entrada', estorno: true }];
      const pac = GastoCodec.empacotar(l), de = GastoCodec.desempacotar(JSON.parse(JSON.stringify(pac)));
      const velho = JSON.parse(JSON.stringify(pac)); velho.l.forEach((x) => x.splice(25)); const dv = GastoCodec.desempacotar(velho);
      return { a: de[0], b: de[1], velho: dv[0].id === 'x1' && dv[0].valor === 230 && !dv[0].viagem };
    });
    ok(cod.a.viagem === 'vg1' && cod.a.evento === 'ev1' && cod.a.hora === '12:30' && cod.a.descRobo === 'R GRAMADOBR' && cod.a.contraparte.nome === 'R' && cod.a.divisao.total === 300 && cod.a.ficha.cid === 'c', 'o formato compacto agora guarda a etiqueta da viagem, a hora, o texto do robô, a contraparte, a divisão e a ficha (antes se perdiam ao recarregar)');
    ok(cod.b.fluxo === 'entrada' && cod.b.estorno === true && cod.velho, 'o fluxo de entrada fora de Renda volta certo; o pacote antigo (sem a coluna nova) abre igual');
    console.log('9) "Como foi": carro e ônibus');
    const meios = await p.evaluate(() => {
      const add = (id, data, valor, desc, extra) => Gasto.add(Object.assign({ id: 'rb_' + id, idRobo: id, data, valor, desc, descRobo: desc, fluxo: 'saida', grupo: 'OUTROS', sub: '', origem: 'robo', cartaoId: 'c1' }, extra || {}));
      add('f0', '2026-10-03', 200, 'AUTO POSTO BAIRRO', { grupo: 'VEICULO', sub: 'Combustível' });          /* a semana anterior: fora */
      add('f1', '2026-10-10', 250, 'AUTO POSTO ESTRADA', { grupo: 'VEICULO', sub: 'Combustível', hora: '07:30' });
      add('f2', '2026-10-10', 30, 'SEM PARAR');
      add('f3', '2026-10-10', 45, 'FRANGO ASSADO KM 50');
      add('o1', '2026-08-15', 150, 'CLICKBUS PASSAGEM');                                                      /* passagem de ônibus comprada antes */
      add('o2', '2026-09-20', 25, 'LANCHONETE RODOVIARIA TIETE');
      const vc = Viagem.salvar({ nome: 'Praia de carro', destinos: ['Praia Ficticia'], inicio: '2026-10-10', fim: '2026-10-12', pessoas: ['p1'], meio: 'carro', km: 400 });
      const vo = Viagem.salvar({ nome: 'Ônibus', destinos: ['Cidade Ficticia'], inicio: '2026-09-20', fim: '2026-09-21', pessoas: ['p1'], meio: 'onibus' });
      const ids = (v) => Viagem.sugestoes(v).map((x) => x.g.id);
      /* 3.155: no período entra sozinho; não precisa confirmar */
      return { c: ids(vo).length >= 0 && Viagem.itens(vc).map((g) => g.id).sort().join(), o: ids(vo).sort().join(), oItens: Viagem.itens(vo).map((g) => g.id).join(), est: Viagem.resumo(vc).combEstimado,
        carroSemOnibus: !Viagem.sugestoes(vc).some((x) => x.g.id === 'rb_o1') };
    });
    ok(meios.c === 'rb_f1,rb_f2,rb_f3', 'de carro: o combustível do dia da ida, o pedágio e o lanche de estrada entram (período); o combustível da semana anterior fica fora: ' + meios.c);
    ok(meios.o.split(',').includes('rb_o1') && /rb_o2/.test(meios.oItens), 'de ônibus: a passagem comprada antes vira dica; o lanche na rodoviária, no período, entra: ' + meios.o + ' / ' + meios.oItens);
    ok(meios.carroSemOnibus && meios.est === 225.45, 'a passagem de ônibus não aparece na viagem de carro; 400 km → combustível estimado R$ 225,45 (11 km/l, R$ 6,20)');
    ok(p.erros.length === 0, 'sem erro de página' + (p.erros.length ? ': ' + p.erros[0] : ''));
  } catch (e) { falhas++; console.log('  ✗ ERRO: ' + (e && e.stack || e)); }
  await b.close(); srv.close();
  console.log('\n' + oks + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})();

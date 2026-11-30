/* =====================================================================
   teste/teste-personas.js — as mesmas conferências nas DUAS famílias de teste (teste/personas/familias.js; dados inventados)
   ---------------------------------------------------------------------
   Regra (dono, 29/Nov/2026): todo defeito novo que o dono achar vira um caso numa persona antes da correção.
   Em cada família confere:
     1) saldo previsto: a mesma conta fixa (robô + declaração, mesmo dia) uma vez só; cada conta fixa na conta do histórico dela;
        a migração grava a conta e guarda a anterior; a conta da esposa (Família Exemplo) não fica negativa; o texto novo
        ("Conta Banco … ···NNNN", sem "Sua"; "Fica negativa em…", "Pior dia: …", "Resgatar … até …, da …")
     2) resgate só com base: conta fixa sem histórico → "Pode ficar negativa se estes pagamentos saírem desta conta: confira", sem valor
     3) 📥: nenhum grupo repetido, nenhuma linha repetida, um "Valores a receber" só
     4) declaração (formato do robô, titular_primeiro_nome): o dono certo de cada bem, nenhuma opção "titular"; "Levar para o
        BudgetONE" diz que o app não tem o ano só na família sem os dados do ano passado
     5) recibos: nenhum sem nome
     6) (3.151.2) Família Smith: a fatura do cartão sai da conta da mesma conexão da Pluggy (conexao_id do robô; item_id também vale)
   Uso: node teste/teste-personas.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const F = require('./personas/familias.js');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
const agora = new Date(), HOJE = new Date(agora.getTime() - agora.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

async function rodar(b, BASE, fam) {
  console.log('\n=== ' + fam.nome + ' ===');
  const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: 'block' });
  await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
  await ctx.addInitScript((t) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('investifyme.dados.v1', t); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); sessionStorage.setItem('s', '1'); } }, JSON.stringify(fam.local));
  const p = await ctx.newPage(); p.erros = []; p.on('pageerror', (e) => p.erros.push(String(e))); p.on('dialog', (x) => x.accept());
  await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && window.SaldoPrevisto && window.Comprovantes && window.IrpfDec && window.ReciboExterior);
  await p.waitForTimeout(300);
  await p.evaluate(() => { I18n.atual = 'pt'; ST.config.assistOne = false; AssistOne.aplicar(); });

  console.log('1) saldo previsto');
  const s = await p.evaluate((fm) => {
    const cs = SaldoPrevisto.contas(), por = {}; cs.forEach((c) => { por[c.id] = { ev: SaldoPrevisto.eventos(c), a: SaldoPrevisto.alerta(c) }; });
    const r = (id) => Recorrente.achar(id) || {};
    return { por, ids: cs.map((c) => c.id), migr: ST.config.contaFixa31511 || '', rec: ST.recorrentes.map((x) => ({ id: x.id, contaId: x.contaId || '', antes: x.contaIdAntes31511 })) };
  }, fam);
  const ev = (id) => s.por[id].ev.filter((e) => e.valor < 0).map((e) => e.nome + '@' + e.data);
  if (fam.nome === 'Família Exemplo') {
    const todos = ev(fam.contas.esposa).concat(ev(fam.contas.chefe)), escolas = todos.filter((x) => /col[eé]gio/i.test(x)), dia = {};
    escolas.filter((x) => !/Beta/.test(x)).forEach((x) => { const d = x.split('@')[1]; dia[d] = (dia[d] || 0) + 1; });
    ok(Object.keys(dia).length >= 1 && Object.keys(dia).every((d) => dia[d] === 1) && escolas.filter((x) => !/Beta/.test(x)).every((x) => /COLEGIO EXEMPLO/.test(x)), 'a escola do robô e a da declaração (mesmo dia) entram UMA vez por dia, fica a do robô (tem histórico): ' + JSON.stringify(escolas));
    ok(ev(fam.contas.chefe).some((x) => /COLEGIO/.test(x)) && !ev(fam.contas.esposa).some((x) => /col[eé]gio/i.test(x)), 'a escola sai do Itaú do Carlos ···2222 (o histórico), não do primeiro Itaú da lista');
    ok(ev(fam.contas.esposa).some((x) => /Plano/.test(x)) && !ev(fam.contas.chefe).some((x) => /Plano/.test(x)), 'o plano de saúde sai do Itaú da Ana ···1111 (o histórico dele)');
    ok(todos.some((x) => /Colégio Beta/.test(x)), 'a outra escola de verdade (Colégio Beta, da Clara, quase o mesmo valor e um dia depois) continua no saldo: ' + JSON.stringify(escolas));
    const fat = (id) => s.por[id].ev.filter((e) => /^Fatura/.test(e.nome));
    ok(fat(fam.contas.chefe).length === 1 && fat(fam.contas.chefe)[0].confirmada === true && fat(fam.contas.esposa).length === 0,
      'a fatura do cartão Itaú do Carlos sai da conta do Carlos (deduzida pelos pagamentos de fatura, sem perguntar); a conta da Ana não tem a fatura: ' + JSON.stringify(fat(fam.contas.chefe)));
    ok(s.por[fam.contas.esposa].a === null, 'a conta da esposa não fica negativa (o aviso some)');
    const m = s.rec.reduce((o, x) => (o[x.id] = x, o), {});
    ok(s.migr && m.escAuto.contaId === fam.contas.chefe && m.escAuto.antes === '' && m.plano.contaId === fam.contas.esposa && m.escDec.contaId === '', 'a migração (uma vez) grava a conta do histórico e guarda a anterior; a da declaração (sem histórico) fica sem: ' + JSON.stringify(s.rec));
  } else {
    const aj = s.por[fam.contas.chefe].a, am = s.por[fam.contas.esposa].a;
    ok(aj && aj.resgate > 0 && aj.confirmar.length === 0, 'conta do John: luz e internet com histórico na conta → resgate sugerido (' + (aj && aj.resgate) + ')');
    ok(am && am.resgate === null && am.confirmar.length === 1 && /Academia/.test(am.confirmar[0].nome), 'conta da Mary: a academia não tem histórico → nenhum valor de resgate, a academia na lista "confira"');  }

  console.log('3) 📥');
  const inb = await p.evaluate(() => {
    abrirApp('budget'); abrirInbox(); document.querySelectorAll('#genBody details.inb-grupo').forEach((d) => { d.open = true; });
    const gs = [...document.querySelectorAll('#genBody [data-inbgrupo]')].map((g) => g.dataset.inbgrupo);
    const linhas = [...document.querySelectorAll('#genBody li.inb-item')].map((li) => li.textContent.replace(/\s+/g, ' ').trim());
    const saldo = document.querySelector('#genBody [data-inbgrupo="saldo"]');
    return { gs, linhas, receber: document.querySelectorAll('#genBody [data-inbgrupo="receber"]').length, saldo: saldo ? saldo.textContent.replace(/\s+/g, ' ') : '', recibos: (document.querySelector('#genBody [data-inbgrupo="recibos"]') || {}).textContent || '' };
  });
  const rep = (l) => l.filter((x, i) => l.indexOf(x) !== i);
  ok(rep(inb.gs).length === 0, 'nenhum grupo repetido: ' + inb.gs.join(','));
  ok(rep(inb.linhas).length === 0, 'nenhuma linha repetida' + (rep(inb.linhas).length ? ': ' + rep(inb.linhas).join(' | ') : ''));
  ok(inb.receber === 1, 'um "Valores a receber" só');
  if (fam.nome === 'Família Smith') {
    ok(/Conta Banco Alfa do John ···3333/.test(inb.saldo) && !/Sua conta/.test(inb.saldo) && /Fica negativa em \d{2}\/\w{3}: −R\$\s350,00/.test(inb.saldo) && /Pior dia: \d{2}\/\w{3}\/\d{4}: −R\$\s350,00/.test(inb.saldo.split('Conta Banco Beta')[0]) && /Resgatar R\$\s[\d.]+,00 até .+ · origem: Tesouro Selic \(cai no dia seguinte: peça até/.test(inb.saldo), 'o aviso do John no texto novo, uma linha cada: ' + inb.saldo.slice(0, 260));
    ok(/Conta Banco Beta da Mary ···4444/.test(inb.saldo) && /Pode ficar negativa se estes pagamentos saírem desta conta: confira/.test(inb.saldo) && /Academia Ficticia/.test(inb.saldo), 'o aviso da Mary: "Pode ficar negativa… confira", com a academia');
    const mary = inb.saldo.slice(inb.saldo.indexOf('Conta Banco Beta'));
    ok(!/Resgatar/.test(mary.split('Conta Banco Alfa')[0]), 'sem valor de resgate no aviso da Mary');
  } else ok(!/Conta Itaú/.test(inb.saldo), 'nenhum aviso de conta negativa na Família Exemplo');

  console.log('4) declaração (formato do robô)');
  await p.evaluate((fm) => { fechar('genModal'); Comprovantes.receber({ id: 'evid-irpf-' + fm.exercicio, tipo: 'comprovante', subtipo: 'declaracao_ir', loja: 'Receita Federal', descricao: 'Declaração', declaracao: Object.assign(IrpfDec.ler(fm.dec), { titular_primeiro_nome: fm.declarante }) }); abrirInbox(); document.querySelector('#genBody .inb-dec [data-acao="ird-ver"]').click(); }, fam);
  await p.waitForSelector('#assetModalBody .dec-esc');
  const dn = await p.evaluate(() => { const sels = [...document.querySelectorAll('#assetModalBody .de-dono')], lev = document.querySelector('#assetModalBody details.dec-levar');
    return { titular: sels.some((x) => [...x.options].some((o) => /titular/i.test(o.textContent))), donos: sels.map((x) => ({ t: x.closest('li').textContent.replace(/\s+/g, ' ').slice(0, 80), v: x.value })), levar: lev ? lev.textContent : '' }; });
  ok(!dn.titular, 'nenhuma opção "titular" no "De quem é"');
  Object.keys(fam.donos).forEach((k) => { const d = dn.donos.find((x) => x.t.indexOf(k) >= 0); ok(d && d.v === fam.donos[k], k + ' → ' + fam.donos[k] + ': ' + JSON.stringify(d)); });
  const semAno = /O app não tem os seus lançamentos de/.test(dn.levar);
  ok(semAno === !fam.temAnoPassado, '"Levar para o BudgetONE": ' + (fam.temAnoPassado ? 'a família tem o ano passado, sem o aviso' : 'a família não tem o ano passado, com o aviso'));
  await p.evaluate(() => fechar('assetModal'));

  console.log('7) a conta das contas fixas: "Sai de" no aviso e no cadastro; "Parece repetida: juntar?" em Contas fixas');
  if (fam.nome === 'Família Smith') {
    const sx = await p.evaluate((fm) => {
      abrirApp('budget'); abrirInbox(); document.querySelectorAll('#genBody details.inb-grupo').forEach((d) => { d.open = true; });
      const sel = document.querySelector('#genBody select.sp-sai[data-fixa="acad"]'); if (!sel) return null;
      sel.value = fm.contas.esposa; sel.dispatchEvent(new Event('change', { bubbles: true }));
      const c = SaldoPrevisto.contas().find((x) => x.id === fm.contas.esposa), a = SaldoPrevisto.alerta(c);
      abrirRecorrente('acad'); const f = document.getElementById('spFixaConta'), fv = f ? f.value : null; fechar('assetModal');
      return { contaId: Recorrente.achar('acad').contaId, resgate: a && a.resgate, confirmar: a ? a.confirmar.length : -1, form: fv };
    }, fam);
    ok(sx && sx.contaId === fam.contas.esposa && sx.resgate > 0 && sx.confirmar === 0, '"Sai de: Banco Beta da Mary" no aviso grava a conta e o aviso passa a sugerir o resgate: ' + JSON.stringify(sx));
    ok(sx && sx.form === fam.contas.esposa, 'o cadastro da academia mostra "Sai da conta" com a conta escolhida');
  } else {
    const jx = await p.evaluate(() => {
      abrirApp('budget'); irPara('b-custos'); render();
      const b = [...document.querySelectorAll('[data-acao="jf-juntar"]')].find((x) => /escDec|escAuto/.test(x.dataset.a + x.dataset.b));
      const txt = b ? b.closest('.jf-pergunta').textContent : ''; if (b) b.click();
      return { txt, auto: Recorrente.achar('escAuto').ativo !== false, dec: Recorrente.achar('escDec').ativo, com: Recorrente.achar('escDec').juntadaCom };
    });
    ok(/Parece repetida com .+: juntar\?/.test(jx.txt) && jx.auto && jx.dec === false && jx.com === 'escAuto', 'Contas fixas pergunta "Parece repetida: juntar?"; Juntar mantém a do robô (com pagamentos) e desliga a da declaração: ' + JSON.stringify(jx));
  }

  console.log('6) consórcio: o extrato vira dívida (grupo+cota), contemplado ou não');
  const cs = await p.evaluate((fm) => { fm.consorcios.forEach((x) => Comprovantes.receber(x)); abrirApp('investify'); irPara('i-painel'); render();
    const dv = Dividas.lista().filter((d) => d.tipo === 'consorcio'), card = [...document.querySelectorAll('.dv-linha')].map((x) => x.textContent.replace(/\s+/g, ' '));
    const ex = dv.map((d) => ({ gc: d.grupo + '/' + d.cota, saldo: Dividas.estado(d).saldo, fonte: (d.historico || []).slice(-1)[0].fonte, cont: d.contemplada }));
    Dividas.doExtrato(); const n2 = Dividas.lista().filter((d) => d.tipo === 'consorcio').length;
    return { n: dv.length, n2, total: Dividas.total(), ex, card }; }, fam);
  ok(cs.n === fam.consorcios.length && cs.n2 === cs.n, 'uma dívida por cota do extrato, sem repetir ao sincronizar de novo: ' + JSON.stringify(cs.ex));
  ok(Math.abs(cs.total - fam.dividaTotal) < 0.01 && cs.ex.every((x) => x.fonte === 'extrato'), 'contemplado e não contemplado somam na dívida (' + cs.total + ' = ' + fam.dividaTotal + '), fonte "extrato"');
  ok(cs.card.some((t) => /não contemplada/.test(t)) && (fam.nome !== 'Família Exemplo' || cs.card.some((t) => /· contemplada/.test(t))), 'a etiqueta "contemplada"/"não contemplada" aparece só como informação no Painel');
  if (fam.dividasGrupo) {
    /* 3.152.1 (chat principal, nas fotos de custos): "Parcelas de dívidas" aparecia em "❔ Sem grupo" no Fluxo → Por categoria
       (o Dividas.doMes caía em 'OUTROS'). Cada parcela vai para o grupo da própria dívida; nunca 'OUTROS'. */
    const gp = await p.evaluate((x) => {
      ST.patrimonio_iliquido = (ST.patrimonio_iliquido || []).concat(x.bens); x.dividas.forEach((d) => Dividas.salvar(d));
      const m = hojeISO().slice(0, 7), out = {};
      Dividas.doMes(m).forEach((it) => { const d = Dividas.lista().find((y) => y.id === it.divida); out[d.tipo === 'consorcio' ? d.grupo + '/' + d.cota : d.nome] = it.grupo; });
      return out; }, fam.dividasGrupo);
    ok(JSON.stringify(gp) === JSON.stringify(Object.assign({}, ...Object.keys(gp).map((k) => ({ [k]: fam.dividasGrupo.esperado[k] })))) && Object.keys(fam.dividasGrupo.esperado).every((k) => gp[k]),
      'cada parcela no grupo da dívida: imóvel → Habitação, carro → Veículo, outra sem pagamento → Bancários; nenhuma em "Sem grupo": ' + JSON.stringify(gp));
    const fx = await p.evaluate(() => { abrirApp('budget'); irPara('b-fluxo'); render(); const c = document.getElementById('fluxoCat'); return c ? c.textContent.replace(/\s+/g, ' ') : ''; });
    ok(!/Sem grupo[^❔]*Parcelas de dívidas/.test(fx), 'Fluxo → Por categoria: "Parcelas de dívidas" fora de "❔ Sem grupo"');
  }
  if (fam.nome === 'Família Exemplo') {
    const dd = await p.evaluate((fm) => { const d = IrpfDec.paraApp(IrpfDec.ler(fm.dec)); d.itensBens.push({ grupo: '01', codigo: '99', desc: 'CONSORCIO PORTO GRUPO 1234 COTA 56', antes: 0, depois: 60000, saldoDevedor: 250000, grupoConsorcio: '1234', cota: '56' });
      const l = DeclEscolhas.dividas(d), x = l.find((y) => y.grupo === '1234'); return x ? { selo: x.selo, ja: !!x.ja } : null; }, fam);
    ok(dd && dd.ja && dd.selo === 'pula', 'a declaração com a mesma cota (1234/56, sem zeros) acha a dívida do extrato e PULA (o extrato é mais novo): ' + JSON.stringify(dd));
  }
  /* 3.152 (chat principal, nas fotos): na Projeção POR MÊS a coluna "parcial" das dívidas é a parcela do mês (igual a "Hoje");
     POR ANO, o pago este ano + o que falta até dezembro, com a nota. Antes: R$ 1.089,58 contra R$ 2.600,00 por mês, confuso. */
  const pj = await p.evaluate(() => {
    const sc = { 433: { ano: 4.5 } }; bProj = Orcamento.projetar(5, sc); bProj.series = sc; projModo = 'mes'; abrirApp('budget'); irPara('b-futuro'); render();
    const cel = () => [...document.querySelectorAll('#view-b-futuro tr.proj-dividas td.num')].map((x) => x.textContent.replace(/\s/g, ' '));
    const mes = cel(); projModo = 'ano'; render(); const ano = cel(), nota = !!document.querySelector('#view-b-futuro .proj-div-nota'); projModo = 'mes'; render();
    return { mes, ano, nota, hoje: bProj.dividas ? bProj.dividas.hoje : null };
  });
  ok(pj.hoje > 0 && pj.mes[1] === pj.mes[2] && pj.ano[2] !== pj.mes[2] && pj.nota, 'Projeção: POR MÊS o parcial das dívidas é a parcela do mês (' + pj.mes[1] + ' = ' + pj.mes[2] + '); POR ANO é o pago + o que falta (' + pj.ano[2] + '), com a nota');

  if (fam.nome === 'Família Exemplo') {
    console.log('8) revisão: desfazer a migração, a conta pelo histórico vivo, duas escolas da mesma declaração');
    const rv = await p.evaluate((fm) => {
      const r = Recorrente.achar('escAuto'), out = {};
      SaldoPrevisto.desfazerMigracao(); render();
      out.desfeita = { contaId: r.contaId || '', flag: ST.config.contaFixa31511 };
      /* a família passa a pagar a escola pela ···1111: 5 pagamentos novos depois dos antigos */
      for (let k = 0; k < 5; k++) Gasto.add({ id: 'novo' + k, data: hojeISO().slice(0, 8) + '0' + (k + 1), valor: 2000, grupo: 'OUTROS', sub: 'Outros', desc: 'PAGAMENTO COLEGIO EXEMPLO', fluxo: 'saida', origem: 'robo', conta: 'Itaú', contaRobo: 'itau-1111', recorrenteId: 'escAuto' });
      ST.config.contaFixa31511 = undefined; SaldoPrevisto.migrarContas();
      out.vivo = SaldoPrevisto.contaDaFixa(r).c.id;
      for (let k = 0; k < 5; k++) Gasto.excluir ? Gasto.excluir('novo' + k) : null;
      /* duas escolas na MESMA declaração: as duas nascem; a que já existe (COLEGIO EXEMPLO) não nasce de novo */
      const d = { exercicio: fm.exercicio, anoCalendario: fm.exercicio - 1, itensBens: [], pagamentos: [
        { codigo: '01', nome: 'ESCOLA ALFA LTDA', valor: 18000, para: 'Bia' }, { codigo: '01', nome: 'COLEGIO GAMA', valor: 17400, para: 'Clara' }, { codigo: '01', nome: 'COLEGIO EXEMPLO', valor: 24000, para: 'Bia' }] };
      const bg = DeclEscolhas.budget(d), ks = bg.compromissos.map((c, i) => i);
      const antes = Recorrente.todos().length, res = DeclEscolhas.aplicar(d, { comps: ks, todosBens: [], bens: [], dividas: [] });
      out.dec = { criadas: Recorrente.todos().length - antes, comps: res.comps, ja: res.compsJaNomes || [] };
      return out;
    }, fam);
    ok(rv.desfeita.contaId === '' && rv.desfeita.flag === 'desfeita', 'desfazer a migração volta a conta de antes e não migra de novo sozinho no próximo render: ' + JSON.stringify(rv.desfeita));
    ok(rv.vivo === fam.contas.esposa, 'depois da migração, 5 pagamentos novos pela ···1111 levam a escola para a ···1111 (a conta não congela): ' + rv.vivo);
    ok(rv.dec.criadas === 2 && rv.dec.comps === 2 && rv.dec.ja.length === 1 && /EXEMPLO/.test(rv.dec.ja[0]), 'a declaração com duas escolas novas cria as DUAS; a que já existia não nasce de novo e é dita: ' + JSON.stringify(rv.dec));
  }

  console.log('5) recibos');
  const rc = await p.evaluate((fm) => { fm.recibos.forEach((x) => Comprovantes.receber(x)); return ReciboExterior.lista().map((x) => x.servico); }, fam);
  ok(rc.length === fam.recibos.length && rc.every((n) => n && String(n).trim()), 'todo recibo tem nome: ' + JSON.stringify(rc));
  if (fam.conexao) {
    /* 3.151.2: o robô manda conexao_id (#45); a fatura do cartão sem titular e sem histórico sai da conta da MESMA conexão */
    const cx = await p.evaluate((x) => {
      x.contas.concat([x.cartao]).forEach((it) => SaldoBanco.receber(it));
      const sb = (id) => (ST.saldos_banco || []).filter((r) => r.id === id)[0] || {};
      const fat = {}; SaldoPrevisto.contas().forEach((c) => { fat[c.id] = SaldoPrevisto.eventos(c).filter((e) => /^Fatura/.test(e.nome)).map((e) => e.confirmada); });
      const um = SaldoBanco.receber(Object.assign({}, x.cartao, { conexao_id: undefined, item_id: 'item-antigo-1' })) !== false && sb('sb_alfa-cartao-7').itemId;
      return { ids: [sb('sb_alfa-3333').itemId, sb('sb_alfa-5555').itemId], fat, antigo: um };
    }, fam.conexao);
    ok(cx.ids[0] === 'a1b2c3d4e5f6' && cx.ids[1] === 'f6e5d4c3b2a1', 'a conta guarda a conexão que o robô manda (conexao_id): ' + JSON.stringify(cx.ids));
    ok((cx.fat[fam.conexao.contaCerta] || []).length === 1 && cx.fat[fam.conexao.contaCerta][0] === true && !(cx.fat['sb_alfa-5555'] || []).length,
      'a fatura do cartão Alfa (sem titular, sem histórico) sai da conta do John pela mesma conexão, sem perguntar: ' + JSON.stringify(cx.fat));
    ok(cx.antigo === 'item-antigo-1', 'sem conexao_id, o item_id antigo continua valendo: ' + cx.antigo);
  }
  ok(p.erros.length === 0, 'sem erro de página' + (p.erros.length ? ': ' + p.erros.join(' | ') : ''));
  await ctx.close();
}

(async () => {
  const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  try { await rodar(b, BASE, F.exemplo(HOJE)); await rodar(b, BASE, F.smith(HOJE)); }
  finally { await b.close(); srv.close(); }
  console.log('\n' + oks + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})();

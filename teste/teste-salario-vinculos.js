/* =====================================================================
   teste/teste-salario-vinculos.js — 3.153: o salário com histórico (ficha docs/specs/salario.md, CA-1 a CA-13)
   ---------------------------------------------------------------------
   Nas duas personas (teste/personas/familias.js; nomes, CNPJ e valores INVENTADOS), por critério de aceite:
     retrocompatibilidade (o salário de hoje vira vínculo sem perder nada) · CA-13 (a tela Renda) · CA-4 e RN-22 (o 📥) ·
     CA-1 (novo valor a partir de…) · CA-11 (PDF da Carteira de Trabalho, prévia editável) · CA-12 (2 leiautes de holerite, um em
     PDF com lixo antes do %PDF e 2 cópias na página; benefícios; adiantamento) · CA-5 (declaração) · CA-2 e CA-6 (FGTS e desfazer) ·
     CA-7 (EN/ES) · CA-8 (visão da casa) · celular 390 · Família Smith: CA-9 (John PJ), CA-10 (📥 da PJ), CA-3 (holerites mês a mês).
   Uso: node teste/teste-salario-vinculos.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const { chromium } = require('playwright');
const F = require('./personas/familias.js');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
const agora = new Date(), HOJE = new Date(agora.getTime() - agora.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const ANO = Number(HOJE.slice(0, 4));
const mesMais = (iso, n) => { const d = new Date(Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1 + n, 15)); return d.toISOString().slice(0, 7); };
const M1 = mesMais(HOJE, -1), M2 = mesMais(HOJE, -2);
const br = (m) => m.slice(5, 7) + '/' + m.slice(0, 4);
const EXT = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const CPF_FIC = '000.000.000-00';

/* um PDF mínimo com as linhas (como o teste do contrato e do FGTS) */
function pdfCom(linhas) {
  const e = (l) => l.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const conteudo = 'BT /F1 8 Tf 30 780 Td 10 TL ' + linhas.map((l) => '(' + e(l) + ') Tj T*').join(' ') + ' ET';
  const objs = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    '<< /Length ' + conteudo.length + ' >>\nstream\n' + conteudo + '\nendstream', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'];
  let out = '%PDF-1.4\n'; const offs = [];
  objs.forEach((o, i) => { offs.push(out.length); out += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
  const x = out.length;
  out += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n' + offs.map((o) => String(o).padStart(10, '0') + ' 00000 n \n').join('') +
    'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + x + '\n%%EOF\n';
  return Buffer.from(out, 'latin1');
}
/* holerite leiaute (a) "DEMONSTRATIVO DE PAGAMENTO" — mesmos números do (b) */
function holeriteA(mes, emp, o) {
  o = Object.assign({ base: '10.500,00', creche: '1.200,00', inss: '908,86', ir: '1.602,77', adiant: '4.000,00', venc: '11.700,00', desc: '6.512,63', liq: '5.187,37' }, o || {});
  return ['DEMONSTRATIVO DE PAGAMENTO', 'Empresa: ' + emp + ' CNPJ: 00.000.000/0001-00', 'Mês / Ano ' + br(mes),
    'Nome: FUNCIONARIO FICTICIO CPF: ' + CPF_FIC, 'Data de Admissão: 01/03/' + (ANO - 2) + ' Salário: ' + o.base + ' Dep IR: 2 Dep SF: 0',
    'Cód. Descrição Qtde. Vencimentos Descontos', '001 Salário - Mensalistas 30,00 ' + o.base]
    .concat(o.creche ? ['045 Beneficio Infantil - Até 6 anos 1,00 ' + o.creche] : [])
    .concat(['210 Vale-Refeição 1,00', '310 INSS Normal 14,00 ' + o.inss, '320 Imposto de Renda Normal 27,50 ' + o.ir])
    .concat(o.adiant ? ['350 Adiantamento Quinzenal ' + o.adiant] : [])
    .concat(['TOTAIS ' + o.venc + ' ' + o.desc, 'LÍQUIDO: ' + o.liq, 'Bases', 'Base INSS 8.475,55 Base IRRF 7.566,69 Base de FGTS ' + o.venc + ' Valor Dep FGTS 936,00',
      'Banco: 000 Agência: 0000 Conta: 00000-0']);
}
/* holerite leiaute (b) "Folha Mensal" (mês por extenso) */
function holeriteB(mes, emp) {
  const um = ['Folha Mensal', 'Empregador: ' + emp, EXT[Number(mes.slice(5, 7)) - 1].replace('ç', 'c') + ' de ' + mes.slice(0, 4), 'CPF: ' + CPF_FIC,
    'Código Descrição Referência Vencimentos Descontos', '8781 DIAS NORMAIS 30,00 10.500,00', '8792 AUXILIO CRECHE 35% 35,00 1.200,00',
    '9201 DESCONTO DE VA/VR 1,00', '998 I.N.S.S. 14,00 908,86', '999 IMPOSTO DE RENDA 27,50 1.602,77', '981 DESC.ADIANT.SALARIAL 4.000,00',
    'Total de Vencimentos 11.700,00 Total de Descontos 6.512,63', 'Valor Liquido 5.187,37',
    'Salario Base 10.500,00 Sal. Contr. INSS 8.475,55 Base Calc. FGTS 11.700,00 F.G.T.S do Mes 936,00 Base Calc. IRRF 7.566,69 Faixa IRRF 27,50',
    'Banco 000 Agencia 0000 Conta 00000-0'];
  return um.concat(um);   /* 2 cópias iguais na mesma página */
}
/* o PDF da Carteira de Trabalho Digital no leiaute real (conferido pelo chat principal, P-S1), tudo INVENTADO: dados pessoais (ignorados),
   2 contratos, a quebra de página no meio das anotações, nomes e frases quebrados em 2 linhas, a linha do aviso prévio */
const A1 = ANO - 1, A2 = ANO - 2;
const CTPS = ['Carteira de Trabalho Digital', 'Data de emissão: 29/11/' + ANO, 'Dados Pessoais', 'Nome civil', 'FUNCIONARIO FICTICIO', 'CPF', CPF_FIC, 'Nome da mãe', 'MAE FICTICIA',
  'Contratos de Trabalho',
  '01/03/' + A2 + ' -', 'Empregador', 'EMPRESA EXEMPLO', 'LTDA.', 'CNPJ RAIZ: 00.000.000', 'Estabelecimento', 'EMPRESA EXEMPLO LTDA.', 'CNPJ: 00.000.000/0001-00', ' RUA FICTICIA 100 ANDAR 1 00000000', 'BAIRRO EXEMPLO SAO PAULO SP',
  'Cargo', 'ANALISTA DE DESENVOLVIMENTO DE', 'SISTEMA FICTICIO', 'CBO Cargo', '0000-00', 'Tipo de contrato', 'Prazo indeterminado', 'Salário contratual', 'R$ 10.500,00 por mês', 'Relação de trabalho', 'Empregado',
  'Tipo de admissão', 'Admissão', 'Fonte da informação', 'ESOCIAL', 'ANOTAÇÕES',
  '05/01/' + ANO + ' - Salário definido para R$ 10.500,00 Por mês',
  '10/07/' + A1 + ' - Férias 10/07/' + A1 + ' a 29/07/' + A1 + ' Período aquisitivo: 01/03/' + A2 + ' a', '28/02/' + A1,
  '20/05/' + A1 + ' - Salário definido para R$ 10.000,00 Por mês , com efeito a partir de',
  'Página 1', 'Documento assinado digitalmente pela Dataprev em 29/11/' + ANO + '.', 'Este documento somente é válido acompanhado de um documento de identificação oficial.',
  'Carteira de Trabalho Digital', 'Data de emissão: 29/11/' + ANO,
  '01/03/' + A1,
  '20/05/' + A1 + ' - Salário definido para R$ 9.950,00 Por mês',
  '01/03/' + A2 + ' a 31/12/' + A1 + ' - Cargo exercido de ANALISTA DE DESENVOLVIMENTO DE SISTEMA FICTICIO',
  '01/03/' + A2 + ' - Salário definido para R$ 9.500,00 Por mês', '01/03/' + A2 + ' - Admissão',
  '02/01/2018 - 28/02/' + A2, 'Data da projeção do aviso prévio indenizado', '30/03/' + A2, 'Empregador', 'EMPRESA ANTIGA LTDA.', 'CNPJ RAIZ: 11.111.111', 'Estabelecimento', 'EMPRESA ANTIGA LTDA.',
  'CNPJ: 11.111.111/0001-11', 'Cargo', 'ASSISTENTE FICTICIO', 'CBO Cargo', '0000-01', 'Salário contratual', 'R$ 8.200,00 por mês', 'ANOTAÇÕES',
  '28/02/' + A2 + ' - Rescisão Contratual', '05/01/2020 - Salário definido para R$ 8.200,00 Por mês', '02/01/2018 - Salário definido para R$ 8.000,00 Por mês', '02/01/2018 - Admissão',
  'Página 2', 'Documento assinado digitalmente pela Dataprev em 29/11/' + ANO + '.'].join('\n');
/* dois extratos do FGTS fictícios (CA-2) */
const dep = (d, mes, v, tot) => d + ' 115-DEPOSITO ' + mes + ' R$ ' + v + ' R$ ' + tot;
const FGTS_ALFA = ['EXTRATO DO FGTS', 'Empregador: EMPRESA ALFA FICTICIA LTDA CNPJ: 33.333.333/0001-33', 'Data de admissao: 01/02/2019', 'Data de afastamento: 30/11/2022',
  dep('07/03/2022', 'FEVEREIRO/2022', '640,00', '20.000,00'), dep('07/04/2022', 'MARCO/2022', '640,00', '20.640,00'), dep('07/05/2022', 'ABRIL/2022', '680,00', '21.320,00'),
  'Saldo disponivel: R$ 21.320,00', 'Atualizado em 01/12/2022'].join('\n');
const FGTS_BETA = ['EXTRATO DO FGTS', 'Empregador: EMPRESA BETA FICTICIA SA CNPJ: 44.444.444/0001-44', 'Data de admissao: 02/01/2023',
  dep('07/02/2023', 'JANEIRO/2023', '560,00', '560,00'), dep('07/03/2023', 'FEVEREIRO/2023', '560,00', '1.120,00'), 'Saldo disponivel: R$ 1.120,00', 'Atualizado em 01/03/2023'].join('\n');

async function abrirFamilia(b, BASE, fam, sal, w) {
  const local = JSON.parse(JSON.stringify(fam.local));
  local.gastos = (local.gastos || []).concat(sal.gastos); local.transferencias = (local.transferencias || []).concat(sal.transferencias);
  local.empresas = (local.empresas || []).concat(sal.empresas); local.saldos_banco = (local.saldos_banco || []).concat(sal.saldos || []);
  const ctx = await b.newContext({ viewport: { width: w || 1366, height: 900 }, serviceWorkers: 'block' });
  await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
  await ctx.addInitScript((t) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('investifyme.dados.v1', t); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); sessionStorage.setItem('s', '1'); } }, JSON.stringify(local));
  const p = await ctx.newPage(); p.erros = []; p.on('pageerror', (e) => p.erros.push(String(e))); p.on('dialog', (x) => x.accept(x.type() === 'prompt' ? '' : undefined));
  await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && window.Vinculos && window.PJ);
  await p.evaluate((s) => {
    I18n.atual = 'pt'; ST.config.assistOne = false; if (window.AssistOne) AssistOne.aplicar();
    s.cadastros.forEach((c) => Salarios.salvar(c, 'complementar'));
    if (s.beneficio) { const r = Salarios.todos().find((x) => x.quem === s.beneficio.quem); Beneficios.salvar(Object.assign({ salarioId: r.id }, s.beneficio)); }
    if (s.aluguel) { const r = Recorrente.arruma(s.aluguel); r.id = Recorrente.novoId(); r.renda = s.aluguel.renda; ST.recorrentes.push(r); }
    Gasto._idx = null; Store.salvar();
  }, sal);
  return { ctx, p };
}
const renda = (p) => p.evaluate(() => { fechar('genModal'); fechar('assetModal'); abrirApp('budget'); irPara('b-renda'); render(); });
const inbox = (p) => p.evaluate(() => { abrirApp('budget'); abrirInbox(); document.querySelectorAll('#genBody details.inb-grupo').forEach((d) => { d.open = true; });
  const g = document.querySelector('#genBody [data-inbgrupo="trabalho"]'); return g ? g.textContent.replace(/\s+/g, ' ') : ''; });

async function exemplo(b, BASE, tmp) {
  console.log('\n=== Família Exemplo ===');
  const { ctx, p } = await abrirFamilia(b, BASE, F.exemplo(HOJE), F.salarioExemplo(HOJE));

  console.log('retrocompatibilidade: o salário de hoje vira vínculo, sem perder nada');
  const rc = await p.evaluate(() => {
    const antes = JSON.stringify(Salarios.todos().map((r) => [r.id, r.sal, r.valor, r.desde, r.ate]));
    Vinculos.migrar(); Vinculos.migrar();
    return { antes, depois: JSON.stringify(Salarios.todos().map((r) => [r.id, r.sal, r.valor, r.desde, r.ate])), ligados: Salarios.todos().every((r) => r.vinculoId && Vinculos.achar(r.vinculoId)),
      vs: Vinculos.todos().map((v) => v.quem + '|' + v.empregador + '|' + v.tipo + '|' + v.admissao) };
  });
  ok(rc.antes === rc.depois && rc.ligados, 'cada salário ganhou o vínculo e nada mudou nele (sal, valor, vigência)');
  ok(rc.vs.length === 2 && rc.vs.some((x) => /^Carlos\|Empresa Exemplo\|clt\|/.test(x)) && rc.vs.some((x) => /^Ana\|Consultoria Fictícia\|prolabore\|/.test(x)), 'um vínculo por emprego, migrar 2× não duplica: ' + JSON.stringify(rc.vs));

  console.log('CA-13: a tela Renda');
  await renda(p);
  const t13 = await p.evaluate(() => {
    const v = document.getElementById('view-b-renda'), ids = [...v.querySelectorAll('#renda-geral, #renda-trabalho, #renda-beneficios, #renda-outras')].map((x) => x.id);
    return { ids, indice: v.querySelectorAll('.renda-indice [data-acao="renda-ir"]').length, abas: v.querySelectorAll('.abas, [role="tablist"]').length, abertos: v.querySelectorAll('.vc-item.aberto').length,
      fechados: v.querySelectorAll('.vc-item').length, salNovo: v.querySelectorAll('[data-acao="sal-cad-novo"]').length, nova: v.querySelector('h1').parentElement.querySelectorAll('[data-acao="renda-nova"]').length,
      cab: v.querySelector('.card-head h1').parentElement.textContent, indTxt: [...v.querySelectorAll('.renda-indice [data-acao="renda-ir"]')].map((x) => x.textContent.trim()) };
  });
  ok(t13.ids.join() === 'renda-geral,renda-trabalho,renda-beneficios,renda-outras', 'Visão geral primeiro, depois Trabalho, Benefícios e Outras rendas: ' + t13.ids.join());
  ok(t13.indice >= 4 && t13.abas === 0, 'índice de atalhos no topo e nenhuma aba (a página continua uma só)');
  ok(!/\(\d+\)/.test(t13.indTxt.filter((x) => /Benefícios|Outras rendas/.test(x)).join()), '(PR #111, defeito 4) Benefícios e Outras rendas sem número no índice (o bloco mostra também as avulsas): ' + JSON.stringify(t13.indTxt));
  ok(t13.fechados === 2 && t13.abertos === 0, 'cada vínculo começa fechado');
  ok(t13.salNovo === 0 && t13.nova === 1 && !/\+ Salário/.test(t13.cab), 'um botão só no topo, "+ Nova renda"; sai o "+ Salário"');
  const nr = await p.evaluate(() => { abrirNovaRenda(); const g = [...document.querySelectorAll('#assetModalBody .nr-grupo')].map((x) => x.textContent.replace(/\s+/g, ' ').trim());
    abrirNovaRenda('clt'); const sal = !!document.getElementById('scValor') && document.querySelectorAll('#assetModalBody .nr-grupos').length === 1, op = [...document.querySelectorAll('#scTipo option')].map((o) => o.value).join();
    abrirNovaRenda('aluguel'); const al = document.getElementById('rdTipo').value, cat = [...document.querySelectorAll('#rdTipo option')].map((o) => o.value); fechar('assetModal');
    return { g, sal, op, al, cat }; });
  ok(nr.g.length === 3 && /TRABALHO.*Salário \(CLT\).*Pró-labore.*PJ/.test(nr.g[0]) && /EMPRESA SUA.*Lucros de empresa/.test(nr.g[1]) && /Aluguel recebido.*Outra renda/.test(nr.g[2]), '"Que renda é" em 3 grupos: ' + JSON.stringify(nr.g));
  ok(nr.sal && nr.op === 'clt,prolabore,pj' && nr.al === 'aluguel' && nr.cat.indexOf('prolabore') < 0 && nr.cat.indexOf('freelance') < 0, 'Salário abre os campos de hoje (tipos clt, pró-labore, PJ, sem o "outro" repetido); Aluguel abre o de renda, sem pró-labore e freelance repetidos');

  console.log('CA-4 e RN-22: o 📥 "Trabalho e renda"');
  const s4 = await p.evaluate(() => { const v = Vinculos.todos().find((x) => x.quem === 'Carlos'), s = Vinculos.sugestao(v); return { s: s && { de: s.de, novo: s.novo, antes: s.antes }, dez: Vinculos.caiu(v, (Number(hojeISO().slice(0, 4)) - 1) + '-12').caiu }; });
  ok(s4.s && s4.s.de === M2 && s4.s.novo === 7650 && s4.s.antes === 7900, 'R$ 7.900 por meses e R$ 7.650 nos 2 últimos → "novo valor a partir de ' + M2 + ': R$ 7.650?": ' + JSON.stringify(s4.s));
  ok(s4.dez === 7900, 'o 13º de dezembro não conta (o mês fica com o salário normal): ' + s4.dez);
  let tx = await inbox(p);
  ok(/Empresa Exemplo: o salário que caiu mudou nos últimos 2 meses/.test(tx) && /de R\$\s7\.900,00 para R\$\s7\.650,00 líquido/.test(tx), '📥: "o salário que caiu mudou nos últimos 2 meses · de R$ 7.900,00 para R$ 7.650,00"');
  ok(/entrada fora do normal, R\$\s18\.400,00/.test(tx), '📥: a entrada bem acima do salário pergunta "O que é?" [Bônus/PLR] [Férias] [Outro]');
  const bt = await p.evaluate(() => { const b = document.querySelector('#genBody [data-acao="vc-p-sim"]'); return { t: b.textContent, cort: b.scrollWidth > b.clientWidth + 1 }; });
  ok(!/…|\.\.\.$/.test(bt.t) && !bt.cort, '(PR #111, defeito 7) o botão do 📥 mostra o texto inteiro: "' + bt.t + '"');
  await p.click('#genBody [data-acao="vc-p-sim"]');
  const sim = await p.evaluate(() => ({ v: document.getElementById('nvValor').value, de: document.getElementById('nvDe').value, base: document.getElementById('nvBase').value }));
  ok(sim.v === '7650' && sim.de === M2 + '-01' && sim.base === 'liquido', '"Sim, novo valor a partir de…" abre a janela já preenchida (líquido, a data): ' + JSON.stringify(sim));
  await p.evaluate(() => fechar('assetModal')); await inbox(p);
  await p.click('#genBody [data-acao="vc-p-nao"]'); await p.click('#genBody [data-acao="vc-f-bonus"]');
  tx = await inbox(p);
  const bon = await p.evaluate(() => { const g = Gasto.todos().find((x) => x.id === 'salBonus'); return { t: g.salTipo, e: g.extra, n: Salarios.todos().length }; });
  ok(!/mudou nos últimos 2 meses/.test(tx) && !/fora do normal/.test(tx) && bon.t === 'bonus' && bon.e === true && bon.n === 2, '"Não, foi extra" e "Bônus/PLR" somem do 📥; o bônus vira renda extraordinária e nunca muda o salário');

  console.log('CA-1: "Novo valor a partir de…"');
  await renda(p);
  const vid = await p.evaluate(() => Vinculos.todos().find((x) => x.quem === 'Carlos').id);
  await p.click('#view-b-renda [data-acao="vc-abrir"][data-id="' + vid + '"]');
  await p.click('#view-b-renda [data-acao="vc-novo-valor"]');
  await p.fill('#nvValor', '11000'); await p.fill('#nvDe', ANO + '-01-01'); await p.check('input[name="nvMotivo"][value="aumento"]');
  const prev = await p.evaluate(() => document.getElementById('nvConta').textContent);
  await p.click('[data-acao="vc-nv-salvar"]');
  const c1 = await p.evaluate((a) => {
    const r = Salarios.todos().find((x) => x.quem === 'Carlos'), liq = Salarios.calcular({ tipo: 'clt', base: 'bruto', valor: 11000, calcular: true, dependentes: 2 }).liquido;
    const liqA = Salarios.calcular({ tipo: 'clt', base: 'bruto', valor: 10500, calcular: true, dependentes: 2 }).liquido;
    return { n: Salarios.todos().length, dez: Recorrente.valorEm(r, (a - 1) + '-12-15'), jan: Recorrente.valorEm(r, a + '-01-15'), liq, liqA,
      bDez: Salarios.doMes((a - 1) + '-12-15', 'Carlos').bruto, bJan: Salarios.doMes(a + '-01-15', 'Carlos').bruto,
      fis: Salarios.ano(a, 'Carlos').meses[0].bruto, fis0: Salarios.ano(a - 1, 'Carlos').meses[11].bruto,
      tl: Vinculos.linha(Vinculos.achar(r.vinculoId)).map((x) => x.bruto + '@' + x.de + (x.motivo ? ':' + x.motivo : '')) };
  }, ANO);
  ok(/Fica assim: R\$\s10\.500,00 até 31\/Dez\/\d{4} → R\$\s11\.000,00 de 01\/Jan\/\d{4} em diante \(\+4,8%\)/.test(prev), 'a janela mostra "Fica assim: R$ 10.500,00 até 31/Dez → R$ 11.000,00 de 01/Jan em diante (+4,8%)": ' + prev.slice(0, 160));
  ok(c1.n === 2 && Math.abs(c1.dez - c1.liqA) < 0.01 && Math.abs(c1.jan - c1.liq) < 0.01, 'o salário continua um só; dez vale o líquido de R$ 10.500 e jan o de R$ 11.000 (previsto, Fluxo): ' + JSON.stringify([c1.dez, c1.jan]));
  ok(c1.bDez === 10500 && c1.bJan === 11000 && c1.fis === 11000 && c1.fis0 === 10500, 'no FiscalONE (Salarios.ano/doMes) dez = R$ 10.500 e jan = R$ 11.000');
  ok(c1.tl.length === 2 && /^11000@\d{4}-01-01:aumento$/.test(c1.tl[0]), 'a linha do tempo guarda os dois: ' + JSON.stringify(c1.tl));

  console.log('CA-11: o PDF da Carteira de Trabalho, com a prévia editável');
  await renda(p);
  await p.evaluate((t) => abrirImportarHistorico({ carteira: t }), CTPS);
  const pv = await p.evaluate(() => { const i = Vinculos._imp().p; return { cargo: i.vincs[0] && i.vincs[0].cargo, v: i.vincs.map((v) => v.empregador + '|' + v.admissao + '|' + (v.saida || '') + '|' + v.cnpj), l: i.linhas.map((l) => l.v.empregador.split(' ')[1] + ':' + l.bruto + '@' + l.de + (l.marcado ? '' : '(desmarcada)') + (l.retroativo ? '(retro)' : '')) }; });
  ok(pv.v.join() === ['Empresa Exemplo LTDA|' + A2 + '-03-01||00000000000100', 'Empresa Antiga LTDA|2018-01-02|' + A2 + '-02-28|11111111000111'].join() && pv.cargo === 'Analista De Desenvolvimento De Sistema Ficticio',
    'a prévia mostra os 2 vínculos (admissão, saída — não a data do aviso prévio —, CNPJ, o nome e o cargo quebrados em 2 linhas): ' + JSON.stringify([pv.v, pv.cargo]));
  ok(pv.l.join() === ['Exemplo:10500@' + ANO + '-01-05', 'Exemplo:9950@' + A1 + '-05-20(desmarcada)', 'Exemplo:10000@' + A1 + '-03-01(retro)', 'Exemplo:9500@' + A2 + '-03-01', 'Antiga:8200@2020-01-05', 'Antiga:8000@2018-01-02'].join(),
    'as alterações nas datas certas (sem "com efeito", a do registro; com ele, a de efeito, mesmo depois da quebra de página); das 2 registradas no mesmo mês vale a de cima e a outra vem desmarcada; férias não mudam o salário: ' + JSON.stringify(pv.l));
  const lay = await p.evaluate(() => { const t = document.querySelector('#genBody .vc-previa'); return {
    vals: [...t.querySelectorAll('.vc-ed[data-k="bruto"]')].map((x) => x.value).slice(0, 2),
    cortado: [...t.querySelectorAll('.vc-ed[data-k="nome"]')].filter((x) => x.scrollWidth > x.clientWidth + 1 || x.scrollHeight > x.clientHeight + 1).length,
    caixa: [...t.querySelectorAll('.vc-ok')].map((x) => x.offsetWidth), toque: [...t.querySelectorAll('.vc-toque')].map((x) => x.offsetHeight),
    alinh: [...t.querySelectorAll('thead th')].slice(0, 4).map((th, i) => { const td = t.querySelector('tbody tr td:nth-child(' + (i + 1) + ')'); const a = th.getBoundingClientRect(), b = td.getBoundingClientRect(); return Math.abs((i === 2 ? a.right - b.right : a.left - b.left)) < 24; }) }; });
  ok(lay.vals.join() === 'R$\u00a010.500,00,R$\u00a09.950,00' || /^R\$\s10\.500,00$/.test(lay.vals[0]), '(PR #111, defeito 6) o valor aparece em R$ também dentro do campo: ' + JSON.stringify(lay.vals));
  ok(lay.cortado === 0 && lay.caixa.every((w) => w <= 22) && lay.toque.every((h) => h >= 44) && lay.alinh.every(Boolean), '(PR #111, defeito 6) nomes inteiros (sem corte), caixa de marcar de ~20 px com área de toque de 44 px, cabeçalhos alinhados com as colunas: ' + JSON.stringify(lay));
  /* revisão do PR #111 (foto 07b em 1366): o bruto cortava os centavos ("R$ 10.500,0") e a coluna "Entra?" saía da janela */
  const caber = await p.evaluate(() => { const t = document.querySelector('#genBody .vc-previa'), m = document.querySelector('#genModal .modal');
    const b0 = t.querySelector('.vc-ed[data-k="bruto"]'); const antes = b0.value; b0.value = 'R$ 100.000,00';
    const r = { largura: innerWidth, cortados: [...t.querySelectorAll('input.vc-ed')].filter((x) => x.scrollWidth > x.clientWidth + 1).map((x) => x.getAttribute('data-k') + ':' + x.value),
      tabela: t.offsetWidth, cabe: t.parentElement.clientWidth, rolagem: t.parentElement.scrollWidth > t.parentElement.clientWidth + 1,
      fora: [...t.querySelectorAll('th, td')].filter((x) => x.getBoundingClientRect().right > Math.min(m.getBoundingClientRect().right, t.parentElement.getBoundingClientRect().right) + 1).length };
    b0.value = antes; return r; });
  ok(caber.largura === 1366 && !caber.cortados.length && !caber.rolagem && caber.tabela <= caber.cabe + 1 && caber.fora === 0, '(PR #111, foto 07b em 1366) a prévia cabe na janela sem rolagem lateral e nenhum campo corta o texto (nem "R$ 100.000,00"): ' + JSON.stringify(caber));
  const iAnt = await p.evaluate(() => Vinculos._imp().p.linhas.findIndex((l) => /Antiga/.test(l.v.empregador) && l.bruto === 8200));
  await p.selectOption('#vcQuem', 'Carlos');
  await p.fill('#genBody .vc-ed[data-i="' + iAnt + '"][data-k="nome"]', 'Empresa Antiga Fictícia · CLT');
  await p.fill('#genBody .vc-ed[data-i="' + iAnt + '"][data-k="de"]', '2020-02-01');
  await p.click('#genBody [data-acao="vc-gravar"]');
  const g11 = await p.evaluate(() => {
    const vs = Vinculos.todos().filter((v) => v.quem === 'Carlos'), ex = vs.find((v) => /Exemplo/.test(v.empregador)), an = vs.find((v) => /Antiga/.test(v.empregador));
    return { dbg: an && [an.empregador, an.saida], n: vs.length, ant: an && an.empregador, antSaida: an && an.saida, tl: an ? Vinculos.linha(an).map((x) => x.bruto + '@' + x.de) : [], ex: Vinculos.linha(ex).map((x) => x.bruto + '@' + x.de + (x.retroativo ? '(retro)' : '')),
      sal: Salarios.todos().filter((r) => r.quem === 'Carlos').length };
  });
  ok(g11.n === 2 && g11.ant === 'Empresa Antiga Fictícia' && /^\d{4}-02-28$/.test(g11.antSaida) && g11.tl.indexOf('8200@2020-02-01') >= 0 && g11.tl.indexOf('8000@2018-01-02') >= 0, 'o nome e a data corrigidos na prévia foram gravados; a linha do tempo do emprego antigo aparece: ' + JSON.stringify([g11.n, g11.dbg, g11.tl]));
  ok(g11.ex.join() === ['10500@' + ANO + '-01-05', '10000@' + A1 + '-03-01(retro)', '9500@' + A2 + '-03-01'].join(), 'na Empresa Exemplo: R$ 10.500 (jan) · R$ 10.000 (retroativo) · R$ 9.500 (admissão): ' + JSON.stringify(g11.ex));

  console.log('CA-12: 2 holerites de leiautes diferentes (um em PDF com lixo antes do %PDF e 2 cópias na página)');
  await p.evaluate((m) => { [['hAd', m + '-15', 4000], ['hLq', m + '-30', 5187.37]].forEach((x) => Gasto.add({ id: x[0], data: x[1].replace(/-30$/, '-28'), valor: x[2], grupo: 'RENDA', sub: 'Salário', desc: 'SALARIO EMPRESA EXEMPLO', fluxo: 'entrada', origem: 'robo', quem: 'Carlos' })); Gasto._idx = null; }, M1);
  const la = await p.evaluate((t) => Vinculos.lerHolerite(t), holeriteA(M1, 'EMPRESA EXEMPLO LTDA').join('\n'));
  const lb = await p.evaluate((t) => Vinculos.lerHolerite(t), holeriteB(M2, 'EMPRESA EXEMPLO LTDA').join('\n'));
  const k = (h) => [h.bruto, h.liquido, h.inss, h.irrf, h.adiantamento, h.salarioBase].join('|');
  ok(k(la) === '11700|5187.37|908.86|1602.77|4000|10500' && k(la) === k(lb), 'os 2 leiautes dão o mesmo bruto, líquido, INSS, IR, adiantamento e salário base: ' + k(la) + ' = ' + k(lb));
  ok(la.competencia === M1 && lb.competencia === M2 && la.confere === true && lb.confere === true, 'competência ("Mês / Ano MM/AAAA" e "<mês> de AAAA") e a conta fecha (vencimentos − descontos = líquido)');
  ok(la.beneficios.map((x) => x.tipo).join() === 'creche,vr' && lb.beneficios.map((x) => x.tipo).join() === 'creche,vr', 'auxílio-creche e VR (só o desconto) achados nos dois');
  const arq = path.join(tmp, 'holerite-folha.pdf'); fs.writeFileSync(arq, Buffer.concat([Buffer.from('lixo do sistema de folha\r\n', 'latin1'), pdfCom(holeriteB(M1, 'EMPRESA EXEMPLO LTDA'))]));
  await p.evaluate(() => abrirImportarHistorico());
  await p.setInputFiles('#genBody .vc-arq[data-tipo="holerites"]', arq);
  await p.waitForFunction(() => Vinculos._imp() && Vinculos._imp().p && Vinculos._imp().p.holerites.length === 1, null, { timeout: 20000 });
  const h12 = await p.evaluate(() => { const i = Vinculos._imp().p, h = i.holerites[0]; return { k: [h.bruto, h.liquido, h.inss, h.irrf].join('|'), ben: [...document.querySelectorAll('#genBody .vc-ben')].map((x) => x.parentElement.textContent.trim()),
    conf: [...document.querySelectorAll('#genBody .vc-hol')].map((x) => x.textContent.replace(/\s+/g, ' ')).join(' ') }; });
  ok(h12.k === '11700|5187.37|908.86|1602.77', 'o PDF com lixo antes do %PDF e 2 cópias na página dá um holerite só, com os mesmos números: ' + h12.k);
  ok(h12.ben.length === 2 && /Auxilio Creche/i.test(h12.ben[0]) && /desconto R\$\s1,00/.test(h12.ben[1]), 'auxílio-creche e VR vêm para confirmar: ' + JSON.stringify(h12.ben));
  ok(/dia 15: R\$\s4\.000,00 ✓ \(adiantamento\)/.test(h12.conf) && /dia 28: R\$\s5\.187,37 ✓ \(líquido\)/.test(h12.conf) && /soma as duas para conferir o mês: R\$\s9\.187,37/.test(h12.conf), 'a conferência acha os 2 depósitos do mês e soma: ' + h12.conf.slice(0, 220));
  await p.selectOption('#vcQuem', 'Carlos'); await p.click('#genBody [data-acao="vc-gravar"]');
  const g12 = await p.evaluate((m) => { const r = Salarios.todos().find((x) => x.quem === 'Carlos'); return { b: Beneficios.doSalario(r.id).map((x) => x.tipo).sort().join(), s: Salarios.doMes(m + '-15', 'Carlos'), txt: JSON.stringify(ST) }; }, M1);
  ok(g12.b === 'creche,va,vr', 'os benefícios marcados viram itens em Benefícios (o VA de antes continua): ' + g12.b);
  ok(g12.s.bruto === 11700 && g12.s.liquido === 9187.37, 'o mês com holerite usa os números dele (bruto R$ 11.700; caiu R$ 9.187,37 = adiantamento + líquido)');
  ok(g12.txt.indexOf(CPF_FIC) < 0 && !/ag[eê]ncia/i.test(g12.txt) && g12.txt.indexOf('00000-0') < 0, 'nenhum CPF e nenhum dado do banco ficou guardado');

  console.log('CA-5: a declaração confirma os vínculos do ano, sem criar salário');
  const c5 = await p.evaluate((a) => {
    const n0 = Salarios.todos().length;
    const k = Vinculos.daDeclaracao({ exercicio: a, anoCalendario: a - 1, titular: 'Carlos', fontes: [{ nome: 'EMPRESA EXEMPLO LTDA', cnpj: '00.000.000/0001-00', rendimentos: 126000 }, { nome: 'OUTRA FONTE FICTICIA SA', cnpj: '22.333.444/0001-05', rendimentos: 24000 }] });
    const ex = Vinculos.todos().find((v) => /Exemplo/.test(v.empregador)), ou = Vinculos.todos().find((v) => /Outra Fonte/.test(v.empregador));
    return { k, n: Salarios.todos().length - n0, ex: ex.ir, ou: ou && [ou.quem, ou.admissao, ou.saida, ou.ir[a - 1]], tl: ou ? Vinculos.linha(ou).map((x) => x.fonte + ':' + x.bruto) : [] };
  }, ANO);
  ok(c5.k === 2 && c5.n === 0 && c5.ex[ANO - 1] === 10500, 'as 2 fontes pagadoras: a Empresa Exemplo é confirmada (média R$ 10.500/mês) e nenhum salário novo nasce');
  ok(c5.ou && c5.ou.join() === ['Carlos', (ANO - 1) + '-01-01', (ANO - 1) + '-12-31', 2000].join() && c5.tl.join() === 'declaracao:2000', 'a outra fonte vira o vínculo daquele ano, com a "média da declaração": ' + JSON.stringify(c5.ou));

  console.log('CA-2 e CA-6: dois extratos do FGTS, depois "Desfazer importação"');
  const nV0 = await p.evaluate(() => [Vinculos.todos().length, Salarios.todos().length]);
  await p.evaluate((x) => abrirImportarHistorico({ fgts: x }), [FGTS_ALFA, FGTS_BETA]);
  const c2 = await p.evaluate(() => { const i = Vinculos._imp().p; return { v: i.vincs.map((v) => v.empregador + '|' + v.admissao + '|' + (v.saida || '')), l: i.linhas.map((l) => l.v.empregador.split(' ')[1] + ':' + l.bruto + '@' + l.de + ':' + l.fonte) }; });
  ok(c2.v.join() === ['Empresa Alfa Ficticia LTDA|2019-02-01|2022-11-30', 'Empresa Beta Ficticia SA|2023-01-02|'].join(), '2 vínculos com admissão e saída: ' + JSON.stringify(c2.v));
  ok(c2.l.join() === ['Alfa:8500@2022-04-01:fgts', 'Alfa:8000@2022-02-01:fgts', 'Beta:7000@2023-01-01:fgts'].join(), 'o bruto estimado pelos depósitos (÷ 8%), um período por valor: ' + JSON.stringify(c2.l));
  await p.selectOption('#vcQuem', 'Ana'); await p.click('#genBody [data-acao="vc-gravar"]');
  const g2 = await p.evaluate(() => { const v = Vinculos.todos().find((x) => /Alfa/.test(x.empregador)); return { tl: Vinculos.linha(v).map((x) => x.bruto + '@' + x.de + ':' + x.fonte), quem: v.quem, n: [Vinculos.todos().length, Salarios.todos().length], lote: (Importacoes.lista()[0] || {}).id }; });
  ok(g2.quem === 'Ana' && g2.tl.join() === '8500@2022-04-01:fgts,8000@2022-02-01:fgts', 'gravado: a linha do tempo aparece, "estimado pelo FGTS": ' + JSON.stringify(g2.tl));
  await p.evaluate((id) => { Importacoes.desfazer(id); render(); }, g2.lote);
  const d6 = await p.evaluate(() => [Vinculos.todos().length, Salarios.todos().length]);
  ok(g2.n[0] === nV0[0] + 2 && d6.join() === nV0.join(), 'desfazer a importação volta como antes: ' + JSON.stringify([nV0, g2.n, d6]));

  console.log('CA-7: EN e ES');
  const c7 = await p.evaluate(() => { const out = {}; ['en', 'es'].forEach((l) => { I18n.atual = l; abrirApp('budget'); irPara('b-renda'); render(); out[l] = document.getElementById('view-b-renda').textContent; }); I18n.atual = 'pt'; render(); return out; });
  ok(/Overview/.test(c7.en) && /Work/.test(c7.en) && /Import history/.test(c7.en) && /New income/.test(c7.en) && !/Histórico do salário|Importar histórico/.test(c7.en), 'EN: Overview · Work · Import history · New income');
  ok(/Resumen/.test(c7.es) && /Trabajo/.test(c7.es) && /Importar historial/.test(c7.es) && /Nuevo ingreso/.test(c7.es), 'ES (rascunho): Resumen · Trabajo · Importar historial · Nuevo ingreso');

  console.log('CA-8: visão da casa');
  const c8 = await p.evaluate(() => { const a = Escopo.soCasa; Escopo.soCasa = () => true; const out = { b: Vinculos.bloco(), e: Vinculos.blocoEmpresas(), q: Vinculos.perguntas().length }; Escopo.soCasa = a; return out; });
  ok(c8.b === '' && c8.e === '' && c8.q === 0, 'só a casa: sem o bloco Trabalho (salários reservados), sem empresas e sem perguntas');

  console.log('celular 390');
  await p.setViewportSize({ width: 390, height: 844 }); await renda(p);
  await p.evaluate(() => { const v = Vinculos.todos()[0]; Vinculos.abrir(v.id, true); render(); });
  const lar = await p.evaluate(() => ({ w: document.documentElement.scrollWidth, fora: [...document.querySelectorAll('#view-b-renda .vc-item, #view-b-renda .renda-indice')].filter((x) => x.getBoundingClientRect().right > 391).length }));
  ok(lar.w <= 390 && lar.fora === 0, 'nada sai da tela em 390: ' + JSON.stringify(lar));
  await p.evaluate((t) => abrirImportarHistorico({ carteira: t }), CTPS);
  const pc = await p.evaluate(() => { const t = document.querySelector('#genBody .vc-previa'), m = document.querySelector('#genModal .modal').getBoundingClientRect();
    return { larg: t.scrollWidth <= t.parentElement.clientWidth + 1, fora: [...t.querySelectorAll('td')].filter((x) => x.getBoundingClientRect().right > m.right + 1).length }; });
  ok(pc.larg && pc.fora === 0, '(PR #111, defeito 6) no celular a prévia vira cartões: nenhuma coluna fica para fora ou cortada: ' + JSON.stringify(pc));
  /* foto do celular: "Salário bruto" e "Entra?" saíam uma letra por linha e o campo do bruto espremido (td.num e td.vc-c-ok com width 1%) */
  const pe = await p.evaluate(() => { const t = document.querySelector('#genBody .vc-previa');
    return { estreitas: [...t.querySelectorAll('tbody tr:first-child td')].filter((x) => x.offsetWidth < 120).map((x) => x.getAttribute('data-rot') + ':' + x.offsetWidth),
      bruto: t.querySelector('.vc-ed[data-k="bruto"]').offsetWidth }; });
  ok(!pe.estreitas.length && pe.bruto >= 100, '(PR #111, foto do celular) cada campo do cartão tem largura para o rótulo numa linha e o bruto cabe: ' + JSON.stringify(pe));
  await p.evaluate(() => fechar('genModal'));
  ok(p.erros.length === 0, 'sem erro de página' + (p.erros.length ? ': ' + p.erros.join(' | ') : ''));
  await ctx.close();
}

async function smith(b, BASE) {
  console.log('\n=== Família Smith ===');
  const S = F.salarioSmith(HOJE);
  const { ctx, p } = await abrirFamilia(b, BASE, F.smith(HOJE), S);
  const fr0 = await p.evaluate(() => JSON.stringify(PJ.fatorR(ST.empresas[0], hojeISO().slice(0, 7))));

  console.log('CA-9: John é PJ — só o pró-labore é salário');
  await renda(p);
  const c9 = await p.evaluate((m1) => {
    const v = Vinculos.todos().find((x) => x.empresaId), e = ST.empresas[0], tl = Vinculos.linha(v);
    const geral = document.getElementById('renda-geral').textContent.replace(/\s+/g, ' '), emp = document.getElementById('renda-empresas').textContent.replace(/\s+/g, ' ');
    return { quem: v.quem, tipo: v.tipo, tl: tl.map((x) => x.liquido + ':' + x.fonte), r: Vinculos.rendaPJ(e, m1), geral, emp, res: PJ.resumo(e, m1), fr: JSON.stringify(PJ.fatorR(e, hojeISO().slice(0, 7))) };
  }, M1);
  ok(c9.quem === 'John' && c9.tipo === 'pj' && c9.tl.join() === '3115:prolabore', 'a linha do tempo do John: "Pró-labore R$ 3.115,00" (os lucros não viram salário): ' + JSON.stringify(c9.tl));
  ok(c9.r.prolabore === 3115 && c9.r.lucros === 5000 && c9.r.prolabore + c9.r.lucros === 8115, 'a renda dele no mês = pró-labore + lucros (R$ 8.115,00)');
  const din = (rot) => { const m = new RegExp(rot + '\\s*R\\$\\s([\\d.]+,\\d{2})').exec(c9.geral); return m ? Number(m[1].replace(/\./g, '').replace(',', '.')) : 0; };
  ok(din('Pró-labore') > 0 && din('Lucros da empresa') === 15000 && !/Faturamento PJ/.test(c9.geral), '"De onde vem": pró-labore e lucros em barras separadas; o faturamento da PJ fica fora');
  ok(Math.abs(din('Salário') / 4973.39 - din('Pró-labore') / 3115) < 0.001, '(PR #111, defeito 5) o mesmo período para tudo: os meses do salário da Mary (' + (din('Salário') / 4973.39) + ') = os meses do pró-labore do John (' + (din('Pró-labore') / 3115) + ')');

  console.log('revisão do PR #111: os defeitos 1 a 5 (casos na persona Smith)');
  const rv = await p.evaluate(() => {
    const v = document.getElementById('view-b-renda'), cab = v.querySelector('h1').parentElement.textContent.replace(/\s+/g, ' ');
    const john = [...v.querySelectorAll('#renda-trabalho .vc-item')].map((x) => x.textContent.replace(/\s+/g, ' ')).find((t) => /John/.test(t)) || '';
    const kp = [...v.querySelectorAll('#renda-trabalho .kpis .kpi')].map((x) => x.textContent.replace(/\s+/g, ' '));
    const ind = [...v.querySelectorAll('.renda-indice [data-acao="renda-ir"]')].map((x) => x.textContent.trim());
    const nLista = v.querySelectorAll('#renda-trabalho > .vc-lista > .vc-item').length;
    const geral = document.getElementById('renda-geral').textContent.replace(/\s+/g, ' ');
    const num = (t) => Number(String(t).replace(/[^\d,]/g, '').replace(',', '.'));
    const pjN = ST.empresas.reduce((t, e) => t + PJ.lancamentos(e).filter((g) => /prolabore|lucros/.test(PJ.categoria(g)) && (!bFiltro.de || g.data >= bFiltro.de) && (!bFiltro.ate || g.data <= bFiltro.ate)).length, 0);
    const pf = bLista({ fluxo: 'entrada' }).filter((g) => !Vinculos.sem(g)).length;
    return { cab, n: Number((/Renda\s*(\d+) lançamentos/.exec(cab) || [])[1]), esperado: pf + pjN, john, kp, ind, nLista, entrou: num((/Entrou por mês\s*(R\$\s[\d.,]+)/.exec(geral) || [])[1]), cai: num((/Cai na conta por mês\s*(R\$\s[\d.,]+)/.exec(kp[0] || '') || [])[1]), salBarra: /Salário/.test((geral.split('De onde vem')[1] || '')) };
  });
  ok(rv.n === rv.esperado && /lançamentos desde \d{2}\/\w{3}\/\d{4}/.test(rv.cab), '(1) o topo conta as entradas da pessoa: as do banco + o pró-labore e os lucros da PJ (' + rv.esperado + '), nunca "0 lançamentos desde —": ' + rv.cab.slice(0, 60));
  ok(/\d{2}\/\w{3}\/\d{4} → sem fim|desde: sem data/.test(rv.john) && !/…|\.\.\./.test(rv.john.split('bruto')[0]), '(2) o John mostra desde quando (do vínculo ou do primeiro pró-labore), nunca "…": ' + rv.john.slice(0, 90));
  ok(/2 em vigor/.test(rv.kp[0] || '') && /R\$\s8\.088,39/.test(rv.kp[0] || ''), '(3) os cartões do Trabalho contam todo vínculo em vigor, o PJ também: "2 em vigor · R$ 8.088,39" (Mary R$ 4.973,39 + John R$ 3.115,00): ' + rv.kp[0]);
  ok(rv.ind.every((t) => !/\(\d+\)/.test(t) || /Trabalho|Work|Trabajo|Faturamento|Company|Facturación/.test(t)) && rv.ind.some((t) => new RegExp('Trabalho \\(' + rv.nLista + '\\)').test(t)), '(4) no índice, número só onde ele bate com o bloco (Trabalho = os vínculos da lista): ' + JSON.stringify(rv.ind));
  ok(rv.salBarra && rv.entrou >= rv.cai, '(5) a Mary recebe: a Visão geral tem a barra "Salário" e o Entrou por mês (R$ ' + rv.entrou + ') não fica abaixo do que o Trabalho diz que cai (R$ ' + rv.cai + ')');
  const coe = await p.evaluate((m) => {
    const e = ST.empresas[0], r = PJ.resumo(e, m), sal = Gasto.todos().filter((g) => String(g.data).slice(0, 7) === m && g.fluxo === 'entrada' && !(window.Vinculos && Vinculos.sem(g)));
    return { sal: sal.reduce((t, g) => t + g.valor, 0), pl: r.prolabore, lu: r.lucros, outros: sal.filter((g) => !/sal[aá]rio/i.test(g.sub)).reduce((t, g) => t + g.valor, 0) };
  }, M1);
  ok(Math.abs(coe.sal - coe.outros - 4973.39) < 0.01 && coe.pl === 3115 && coe.lu === 5000, '(5) coerência do mês ' + M1 + ': entrou = salário da Mary (R$ 4.973,39) + pró-labore (R$ 3.115) + lucros (R$ 5.000) ± avulsas (R$ ' + coe.outros + ')');
  ok(/Lucros que chegaram para você \(\w{3}\)\s*R\$\s5\.000,00/.test(c9.emp) && /Faturamento da empresa \(\w{3}\)\s*R\$\s20\.000,00/.test(c9.emp) && /US\$ 10\.500,00/.test(c9.emp) && c9.res.lucros === 5000 && c9.res.faturamento === 20000,
    '"Faturamento Empresas" com os números do PJ.resumo; o que ficou em dólar aparece como caixa: ' + c9.emp.slice(0, 260));
  ok(c9.fr === fr0, 'o FiscalONE (Fator R) mostra os mesmos números de antes');

  console.log('CA-10: transferência da PJ de valor novo → o 📥 pergunta');
  let tx = await inbox(p);
  const nov = await p.evaluate(() => PJ.resumo(ST.empresas[0], hojeISO().slice(0, 7)).prolabore);
  ok(/Transferência da Smith Consulting Ficticia LTDA: R\$\s2\.700,00/.test(tx) && /É pró-labore ou distribuição de lucros\?/.test(tx), '📥: "Transferência da … R$ 2.700,00 · É pró-labore ou distribuição de lucros?"');
  await p.click('#genBody [data-acao="vc-pj-prolabore"]');
  tx = await inbox(p);
  const c10 = await p.evaluate(() => { const t = ST.transferencias.find((x) => x.id === 'tf_jNova'); return { sub: t.sub, cat: PJ.categoria(t), pl: PJ.resumo(ST.empresas[0], hojeISO().slice(0, 7)).prolabore }; });
  ok(c10.sub === 'Pró-labore PJ → PF' && c10.cat === 'prolabore' && c10.pl === nov + 2700 && !/Transferência da Smith/.test(tx), 'a resposta fica no lançamento e o painel da PJ passa a contar como pró-labore: ' + JSON.stringify(c10));

  console.log('CA-3: 3 holerites (jan, fev, mar) da Empresa Beta, de uma vez');
  const mj = ANO + '-01', mf = ANO + '-02', mm = ANO + '-03';
  await p.evaluate((m) => { Gasto.add({ id: 'mBanco', data: m + '-05', valor: 4100, grupo: 'RENDA', sub: 'Salário', desc: 'SALARIO EMPRESA BETA FICTICIA', fluxo: 'entrada', origem: 'robo', quem: 'Mary' }); Gasto._idx = null; }, mm);
  const hs = [holeriteA(mj, 'EMPRESA BETA FICTICIA LTDA', { base: '6.000,00', creche: '', inss: '554,96', ir: '385,10', adiant: '', venc: '6.000,00', desc: '941,06', liq: '5.058,94' }),
    holeriteA(mf, 'EMPRESA BETA FICTICIA LTDA', { base: '6.000,00', creche: '', inss: '554,96', ir: '385,10', adiant: '', venc: '6.000,00', desc: '941,06', liq: '5.058,94' }),
    holeriteA(mm, 'EMPRESA BETA FICTICIA LTDA', { base: '6.000,00', creche: '', inss: '588,24', ir: '480,00', adiant: '', venc: '6.300,00', desc: '1.069,24', liq: '5.230,76' })].map((x) => x.join('\n'));
  await p.evaluate((h) => abrirImportarHistorico({ holerites: h }), hs);
  await p.selectOption('#vcQuem', 'Mary'); await p.click('#genBody [data-acao="vc-gravar"]');
  const c3 = await p.evaluate((ms) => ms.map((m) => { const d = Salarios.doMes(m + '-15', 'Mary'); return [d.bruto, d.liquido, d.inss, d.irrf].join('|'); }), [mj, mf, mm]);
  ok(c3[0] === '6000|5058.94|554.96|385.1' && c3[1] === c3[0] && c3[2] === '6300|5230.76|588.24|480', 'cada mês com bruto/líquido/INSS/IR do holerite: ' + JSON.stringify(c3));
  ok(c3[2].split('|')[1] !== '4100', 'o mês com holerite ignora o valor do banco (R$ 4.100,00) e do FGTS');
  const nMary = await p.evaluate(() => Salarios.todos().filter((r) => r.quem === 'Mary').length);
  ok(nMary === 1, 'Mary continua com um salário só (os holerites entram no vínculo dela)');
  ok(p.erros.length === 0, 'sem erro de página' + (p.erros.length ? ': ' + p.erros.join(' | ') : ''));
  await ctx.close();
}

(async () => {
  const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch(), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sal-'));
  try { await exemplo(b, BASE, tmp); await smith(b, BASE); }
  finally { await b.close(); srv.close(); }
  console.log('\n' + oks + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})();

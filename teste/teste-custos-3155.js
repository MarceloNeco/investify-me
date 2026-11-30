/* =====================================================================
   teste/teste-custos-3155.js — 3.155: Custos em 3 abas (ficha docs/specs/custos-e-categorias.md, seção 10; CA-20 a CA-30)
   Persona: Família Exemplo + o de Custos (teste/personas/familias.js → comCustos; tudo inventado).
   Uso: node teste/teste-custos-3155.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const F = require('./personas/familias');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
let BASE = '';
const servidor = () => new Promise((r) => { const s = http.createServer((req, res) => { const p = path.join(RAIZ, decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html'); if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : p.endsWith('.json') ? 'application/json' : 'text/html' }); fs.createReadStream(p).pipe(res); }).listen(0, () => r(s)); });
const H = new Date().toISOString().slice(0, 10);
const C = F.custosExemplo(H);

async function abrirPagina(b, largura, extra) {
  const local = F.comCustos(F.exemplo(H).local, H);
  if (extra) extra(local);
  const ctx = await b.newContext({ viewport: { width: largura, height: 900 }, serviceWorkers: 'block' });
  await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
  await ctx.addInitScript((t) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('investifyme.dados.v1', t); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); sessionStorage.setItem('s', '1'); } }, JSON.stringify(local));
  const p = await ctx.newPage(); p.erros = []; p.on('pageerror', (e) => p.erros.push(String(e)));
  await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && window.MoneyModulos);
  await p.evaluate(() => { I18n.atual = 'pt'; ST.config.assistOne = false; if (window.AssistOne) AssistOne.aplicar(); abrirApp('budget'); });
  p.ctx = ctx; return p;
}
const custos = (p, aba) => p.evaluate((a) => { if (window.Custos) Custos.irAba(a); irPara('b-custos'); render(); }, aba);
const txt = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); return e ? e.innerText : null; }, sel);

async function principal(b) {
  const p = await abrirPagina(b, 1366);
  const temMod = await p.evaluate(() => !!window.Custos);
  ok(temMod, 'o módulo Custos existe');
  if (!temMod) { await p.ctx.close(); return; }
  /* CA-29 (antes): a calculadora de km guardada */
  const antes = await p.evaluate(() => JSON.stringify([ST.lugares, ST.trajetos, ST.viagens_longas, ST.config.veiculo]));

  console.log('CA-20: menu "Custos" sem Viagens, Carro e Material escolar; os ids antigos levam ao lugar certo');
  const menu = await p.evaluate(() => [...document.querySelectorAll('#navLista .nav-item')].map((b) => b.dataset.view + '=' + b.innerText.replace(/\s+/g, ' ').trim()));
  ok(menu.some((x) => x === 'b-custos=📌 Custos'), 'o menu mostra "Custos" (' + menu.filter((x) => /custos/.test(x)).join(',') + ')');
  ok(!menu.some((x) => /^b-(viagens|carro|material|desloc)=/.test(x)), 'sem Viagens, Carro e Material escolar no menu');
  const ida = await p.evaluate(() => { const r = {}; [['b-viagens', ''], ['b-carro', ''], ['b-material', ''], ['b-desloc', '']].forEach((x) => { irPara(x[0]); r[x[0]] = viewAtual + '|' + Custos.aba() + '|' + (Custos.acomp() || ''); }); return r; });
  ok(ida['b-viagens'] === 'b-custos|planejados|', 'b-viagens → Custos › Gastos planejados (' + ida['b-viagens'] + ')');
  ok(ida['b-carro'] === 'b-custos|detalhe|g:VEICULO', 'b-carro → Custos › Detalhamento › Veículo (' + ida['b-carro'] + ')');
  ok(ida['b-material'] === 'b-custos|planejados|m:material', 'b-material → Custos › Gastos planejados › Material escolar (' + ida['b-material'] + ')');
  ok(ida['b-desloc'] === 'b-custos|planejados|', 'b-desloc → Custos › Gastos planejados (' + ida['b-desloc'] + ')');
  /* P-C10: o atalho fixado de Viagens na barra de baixo continua e abre Custos */
  const barra = await p.evaluate(() => { ST.config.barra = { budget: ['b-painel', 'b-viagens'] }; montarNav(); const bt = document.querySelector('#tabLista .tab[data-view="b-viagens"]'); if (!bt) return 'sem botão'; bt.click(); return viewAtual + '|' + Custos.aba(); });
  ok(barra === 'b-custos|planejados', 'atalho fixado "Viagens" abre Custos no lugar certo (' + barra + ')');

  console.log('CA-21: abre em Gestão de gastos, com os 2 cartões do topo iguais aos de hoje');
  const g = await p.evaluate(() => { Custos.irAba(''); localStorage.removeItem('moneytrio.custos.aba'); irPara('b-custos'); render();
    const abas = [...document.querySelectorAll('.cu-abas [data-acao="cu-aba"]')].map((b) => b.innerText.trim() + (b.getAttribute('aria-pressed') === 'true' ? '*' : ''));
    const kp = [...document.querySelectorAll('#view-b-custos .kpis .kpi')].map((k) => k.innerText.replace(/\s+/g, ' ').trim());
    return { abas, kp, sai: fmt(Recorrente.porMes().sai).replace(/\s+/g, ' ') }; });
  ok(g.abas.join('|') === 'Gestão de gastos*|Gastos planejados|Detalhamento', 'as 3 abas, Gestão aberta (' + g.abas.join('|') + ')');
  ok(g.kp.some((k) => k.indexOf('Sai todo mês') >= 0 && k.indexOf(g.sai) >= 0), '"Sai todo mês" com o mesmo valor (' + g.sai + ')');
  ok(g.kp.some((k) => /Quanto sobra|Sobrou/.test(k)), 'o segundo cartão (quanto sobra) continua');
  const lembra = await p.evaluate(() => { Custos.irAba('detalhe'); render(); const a = localStorage.getItem('moneytrio.custos.aba'); Custos.irAba('gestao'); render(); return a; });
  ok(lembra === 'detalhe', 'a aba escolhida é lembrada');

  console.log('CA-22: Por categoria — Dependentes com as 2 filhas e o "a confirmar" das duas');
  const cat = await p.evaluate(() => { const l = [...document.querySelectorAll('.cu-cat')]; const d = l.find((x) => x.dataset.grupo === 'DEPENDENTES'); return { grupos: l.map((x) => x.dataset.grupo), dep: d ? d.innerText : '' }; });
  ok(cat.grupos.indexOf('DEPENDENTES') >= 0 && cat.grupos.indexOf('VEICULO') >= 0 && cat.grupos.indexOf('HABITACAO') >= 0, 'grupos na lista (' + cat.grupos.join(',') + ')');
  ok(/2 a confirmar/.test(cat.dep), 'Dependentes diz "2 a confirmar" (' + cat.dep.replace(/\s+/g, ' ').slice(0, 160) + ')');
  ok(/Bia/.test(cat.dep) && /Clara/.test(cat.dep), 'Dependentes cita a Bia e a Clara');
  const per = await p.evaluate(() => { const r = {}; ['mes', 'passado', '12m'].forEach((k) => { Custos.periodo(k); render(); const d = document.querySelector('.cu-cat[data-grupo="DEPENDENTES"]'); r[k] = d ? d.innerText : ''; }); Custos.periodo('mes'); render(); return r; });
  ok(per['12m'] !== per.passado && /2 a confirmar/.test(per['12m']) && /2 a confirmar/.test(per.passado), 'o período muda o total e o "a confirmar" nunca some');

  console.log('CA-23: Vencimentos por semana (a atual aberta), "Só pendentes" e o filtro de Conta');
  const v1 = await p.evaluate(() => { const s = [...document.querySelectorAll('.cu-venc details.cu-semana')]; return { n: s.length, abertas: s.filter((x) => x.open).map((x) => x.querySelector('summary').innerText.trim()), hoje: s.filter((x) => x.dataset.atual === '1').length, resumo: (document.querySelector('.cu-vresumo') || {}).innerText || '', linhas: document.querySelectorAll('.cu-venc .cm-linha').length }; });
  ok(v1.n >= 2, 'agrupado por semana (' + v1.n + ' semanas)');
  ok(v1.abertas.length === 1, 'uma semana só aberta (' + v1.abertas.join(' | ') + ')');
  ok(/^Este mês: R\$/.test(v1.resumo) && /pagas R\$/.test(v1.resumo) && /faltam R\$/.test(v1.resumo), 'resumo "Este mês: R$ X · pagas R$ Y · faltam R$ Z" (' + v1.resumo + ')');
  const v2 = await p.evaluate(() => { Custos.filtroVenc({ pend: true }); render(); return { resumo: document.querySelector('.cu-vresumo').innerText, linhas: document.querySelectorAll('.cu-venc .cm-linha').length, pagas: document.querySelectorAll('.cu-venc .cm-linha.cm-paga').length }; });
  ok(v2.pagas === 0 && v2.linhas <= v1.linhas, '"Só pendentes" tira as pagas (' + v1.linhas + ' → ' + v2.linhas + ')');
  const v3 = await p.evaluate(() => { const op = [...document.querySelectorAll('.cu-venc [data-cuvck="conta"]')].map((o) => o.value).filter(Boolean); Custos.filtroVenc({ pend: false, conta: [op[0]] }); render(); const r = { op, resumo: document.querySelector('.cu-vresumo').innerText, linhas: document.querySelectorAll('.cu-venc .cm-linha').length }; Custos.filtroVenc({ conta: [] }); render(); return r; });
  ok(v3.op.length >= 2 && v3.linhas < v1.linhas && v3.resumo !== v1.resumo, 'o filtro de Conta muda a lista e o resumo (' + v3.linhas + ' linhas; ' + v3.resumo + ')');
  const v4 = await p.evaluate(() => { Custos.filtroVenc({ modo: '45' }); render(); const r = { meses: document.querySelectorAll('.cu-venc details.cu-mes').length, sem: document.querySelectorAll('.cu-venc details.cu-semana').length, resumo: document.querySelector('.cu-vresumo').innerText }; Custos.filtroVenc({ modo: 'mes' }); render(); return r; });
  ok(/^Próximos 45 dias:/.test(v4.resumo) && v4.meses + v4.sem >= 2, 'Próximos 45 dias: semanas deste mês e os meses seguintes em grupos (' + v4.sem + ' semanas, ' + v4.meses + ' meses)');
  const v5 = await p.evaluate(() => { Custos.filtroVenc({ ver: 'pontuais' }); render(); const a = !!document.querySelector('.cu-venc'); Custos.filtroVenc({ ver: 'agenda' }); render(); const b = !!document.querySelector('#calPrincipal'); Custos.filtroVenc({ ver: 'contas' }); render(); return a && b; });
  ok(v5, '"Pontuais" e "Agenda" continuam como filtro dentro de Vencimentos');

  console.log('CA-24: saldo previsto, uma linha por conta, gráfico só ao tocar');
  const s1 = await p.evaluate(() => { const l = [...document.querySelectorAll('details.sp-linha')]; return { n: l.length, abertos: l.filter((x) => x.open).length, svgVisivel: [...document.querySelectorAll('#view-b-custos .sp-graf')].filter((s) => s.checkVisibility()).length, txt: l.map((x) => x.querySelector('summary').innerText.replace(/\s+/g, ' ')) }; });
  ok(s1.n === 2 && s1.abertos === 0 && s1.svgVisivel === 0, 'duas contas, nenhum gráfico aberto (' + JSON.stringify(s1.txt) + ')');
  ok(s1.txt.every((t) => /hoje −?R\$/.test(t) && /em 45 dias −?R\$/.test(t) && /menor −?R\$/.test(t)), 'cada linha: "hoje R$ X · em 45 dias R$ Y · menor R$ Z"');
  await p.click('details.sp-linha >> nth=1 >> summary');
  const s2 = await p.evaluate(() => [...document.querySelectorAll('details.sp-linha')].map((x) => x.open + ':' + [...x.querySelectorAll('.sp-graf')].filter((s) => s.checkVisibility()).length));
  ok(s2[0] === 'false:0' && s2[1] === 'true:1', 'tocar abre o gráfico só daquela conta (' + s2.join(' ') + ')');
  const s3 = await p.evaluate(() => !!document.querySelector('#view-b-custos .tg-card, #view-b-custos [data-acao^="tg-"]') || /Transferências agendadas/.test(document.querySelector('#view-b-custos').innerText));
  ok(s3, 'as transferências agendadas continuam (RN-35)');
  const s4 = await p.evaluate(() => !!document.querySelector('#view-b-custos [data-recfav]'));
  ok(s4, 'a lista de compromissos continua (editar, desligar, juntar) (RN-35)');

  console.log('CA-25: Gastos planejados — Impostos do ano, sem a calculadora de km e sem Manutenção do carro');
  await custos(p, 'planejados');
  const pl = await p.evaluate(() => { const v = document.querySelector('#view-b-custos'); const imp = [...document.querySelectorAll('.cu-imposto')].map((x) => x.innerText.replace(/\s+/g, ' ')); return { imp, total: (document.querySelector('.cu-impostos .cu-imp-total') || {}).innerText || '', t: v.innerText }; });
  ok(pl.imp.filter((x) => /^IPTU/.test(x)).length === 2, 'IPTU dos 2 imóveis (' + pl.imp.join(' || ') + ')');
  ok(pl.imp.some((x) => /Apto Fictício/.test(x) && /repasse: em dia ✓/.test(x)), 'o imóvel alugado: "repasse: em dia ✓" pelo demonstrativo do aluguel');
  ok(pl.imp.some((x) => /^IPVA/.test(x) && /Carro Fictício/.test(x)), 'IPVA do carro');
  ok(/R\$/.test(pl.total), 'total do ano (' + pl.total + ')');
  ok(!/Carro e deslocamentos/.test(pl.t) && !/Manutenção do carro/.test(pl.t) && !/Rotina de todo dia/.test(pl.t), 'sem "Carro e deslocamentos" e sem "Manutenção do carro"');
  ok(/Parcelados no cartão/.test(pl.t), 'Parcelados no cartão continua');
  ok(/Material escolar/.test(pl.t), 'Material escolar aparece em Gastos planejados');
  ok(/Viagens passadas \(\d+\)/.test(pl.t), '"Viagens passadas (N)" recolhido');
  ok(/Cidade Antiga Ficticia/.test(await p.evaluate(() => (document.querySelector('details.cu-passadas') || {}).textContent || '')), 'RN-42: a viagem antiga sem nome aparece com o destino no nome');
  ok(/Evento Fictício/.test(pl.t), 'RN-42: o evento antigo continua em Viagens e eventos');
  const velha = await p.evaluate(() => { const v = Viagem.lista().find((x) => x.id === 'cuVelha'); return v.horaInicio + '|' + v.horaFim + '|' + v.nome; });
  ok(velha === '00:00|23:59|Cidade Antiga Ficticia', 'RN-42: a viagem de antes vira viagem com hora 00h00 → 23h59 e nome (' + velha + ')');

  console.log('CA-26: tocar em Veículo abre o acompanhamento (12 barras, nota, configurações, lançamentos) e Voltar volta');
  await custos(p, 'gestao');
  await p.click('.cu-cat[data-grupo="VEICULO"] [data-acao="cu-acomp"]');
  const ac = await p.evaluate(() => { const a = document.querySelector('.cu-acomp'); return a ? { barras: a.querySelectorAll('.cu-barra').length, nota: (a.querySelector('.cu-nota') || {}).innerText || '', cfg: (a.querySelector('.cu-config') || {}).innerText || '', lanc: a.querySelectorAll('.cu-lanc li').length, titulo: (a.querySelector('h1, h2') || {}).innerText || '' } : null; });
  ok(ac && ac.barras === 12, '12 barras (' + (ac && ac.barras) + ')');
  ok(ac && /acima da média/.test(ac.nota) && /OFICINA FICTICIA REVISAO 40 MIL KM/.test(ac.nota) && /R\$\s640,00/.test(ac.nota), 'a nota do mês acima da média com o maior lançamento (' + (ac && ac.nota) + ')');
  ok(ac && /Todo mês/.test(ac.cfg) && /Varia um pouco/.test(ac.cfg) && /Avisar acima de/.test(ac.cfg), 'as configurações do custo');
  ok(ac && ac.lanc > 0, 'os lançamentos do mês escolhido (' + (ac && ac.lanc) + ')');
  const mes5 = await p.evaluate(() => { const bs = [...document.querySelectorAll('.cu-acomp .cu-barra')]; const alvo = bs.find((b) => b.dataset.mes && b.classList.contains('cu-acima')); if (!alvo) return ''; alvo.click(); return [...document.querySelectorAll('.cu-acomp .cu-lanc li')].map((l) => l.innerText).join(' | '); });
  ok(/REVISAO 40 MIL KM/.test(mes5), 'tocar na barra do mês mostra os lançamentos daquele mês');
  const cfgSalva = await p.evaluate(() => { const c = document.querySelector('.cu-config [data-cucfg="todoMes"]'); if (!c) return null; c.click(); const lim = document.querySelector('.cu-config input[data-culim]'); lim.value = '700'; lim.dispatchEvent(new Event('change', { bubbles: true })); return { cfg: JSON.stringify(ST.config.custosCat || {}), orc: (ST.orcamentos || []).map((o) => o.id + '=' + o.limite).join(',') }; });
  ok(cfgSalva && /todoMes/.test(cfgSalva.cfg) && /=700/.test(cfgSalva.orc), '"Acontece todo mês" guardado e "Avisar se passar de" vira o orçamento da categoria (' + JSON.stringify(cfgSalva) + ')');
  await p.click('.cu-acomp [data-acao="cu-voltar"]');
  const volta = await p.evaluate(() => Custos.aba() + '|' + (Custos.acomp() || '') + '|' + !!document.querySelector('.cu-cat'));
  ok(volta === 'gestao||true', '"‹ Voltar" volta para Gestão (' + volta + ')');

  console.log('CA-27: Detalhamento — Veículo por tipo (combustível fora das viagens) e Habitação com o consórcio');
  await custos(p, 'detalhe');
  const dt = await p.evaluate(() => {
    const it = (d) => Object.fromEntries([...document.querySelectorAll('.cu-det[data-det="' + d + '"] .cu-det-item')].map((x) => [x.dataset.tipo, x.innerText.replace(/\s+/g, ' ')]));
    const j = Custos.janela12(), comb = Gasto.todos().filter((g) => g.grupo === 'VEICULO' && /Combust/.test(g.sub) && g.data >= j.de && g.data <= j.ate);
    const dentro = comb.filter((g) => Viagem.lista().some((v) => Viagem.noPeriodo(v, g))).reduce((s, g) => s + g.valor, 0);
    return { v: it('veiculo'), h: it('habitacao'), d: it('dependentes'), soma: comb.reduce((s, g) => s + g.valor, 0), dentro, fora: Custos.detalhe('veiculo').tipos.combustivel, acompanhar: document.querySelectorAll('.cu-det [data-acao="cu-acomp"]').length };
  });
  ok(dt.dentro >= 210 && Math.abs(dt.fora - (dt.soma - dt.dentro)) < 0.01, 'combustível fora das viagens = total − o das viagens (' + dt.soma + ' − ' + dt.dentro + ' = ' + dt.fora + ')');
  ok(/fora das viagens/.test(dt.v.combustivel || ''), 'a linha diz "fora das viagens" (' + dt.v.combustivel + ')');
  ok(['consorcio', 'seguro', 'ipva', 'manutencao', 'estacionamento'].every((k) => dt.v[k]), 'Veículo por tipo: consórcio, combustível, seguro, IPVA, manutenção, estacionamento e pedágio (' + Object.keys(dt.v).join(',') + ')');
  ok(/saldo a pagar aparece em Dívidas/.test(dt.h.consorcio || ''), 'Habitação: o consórcio com "saldo a pagar aparece em Dívidas" (' + dt.h.consorcio + ')');
  ok(dt.h.condominio && dt.h.iptu, 'Habitação: condomínio e IPTU');
  ok(/Bia/.test(dt.d.pB || '') && /Clara/.test(dt.d.pL || '') && /a confirmar/.test(dt.d.pB || '') && /a confirmar/.test(dt.d.pL || ''), 'Dependentes por filha, com "a confirmar" nas duas');
  ok(dt.acompanhar >= 3, 'cada bloco com "Acompanhar ›"');

  console.log('CA-28: Nova viagem (nome, sai em, volta em, orçamento): o período manda (P-C4)');
  await custos(p, 'planejados');
  await p.click('[data-acao="cu-viagem-nova"]');
  const fm = await p.evaluate(() => { const b = document.querySelector('#genBody'); return { t: b.innerText, campos: ['cuVgNome', 'cuVgSai', 'cuVgSaiH', 'cuVgVolta', 'cuVgVoltaH', 'cuVgOrc'].filter((id) => document.getElementById(id)).length }; });
  ok(fm.campos === 6, 'os campos: nome, sai em (dia e hora), volta em (dia e hora), orçamento');
  ok(!/de carro/i.test(fm.t) && !/km de ida/i.test(fm.t) && /Nome da viagem/.test(fm.t), 'sem "de carro" e sem "km de ida"; "Nome da viagem"');
  const pr = C.praia;
  await p.evaluate((x) => { const set = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
    set('cuVgNome', x.nome); set('cuVgSai', x.sai); set('cuVgSaiH', x.saiHora); set('cuVgVolta', x.volta); set('cuVgVoltaH', x.voltaHora); set('cuVgOrc', String(x.orcamento)); }, pr);
  await p.click('[data-acao="cu-viagem-salvar"]');
  const vg = await p.evaluate((x) => { const v = Viagem.lista().find((y) => y.nome === x.nome); if (!v) return null; return { ids: Viagem.itens(v).map((g) => g.id), h: v.horaInicio + '-' + v.horaFim, orc: v.orcamento }; }, pr);
  ok(vg && vg.h === '08:00-20:00' && vg.orc === 800, 'a viagem guardou as horas e o orçamento (' + JSON.stringify(vg && { h: vg.h, orc: vg.orc }) + ')');
  ok(vg && pr.entra.every((id) => vg.ids.indexOf(id) >= 0), 'o posto e o restaurante do período entram (' + (vg && vg.ids.join(',')) + ')');
  ok(vg && pr.fora.every((id) => vg.ids.indexOf(id) < 0), 'a escola, a fatura e o que foi antes da saída ou depois da volta ficam fora');
  const tirar = await p.evaluate((x) => { const v = Viagem.lista().find((y) => y.nome === x.nome); Viagem.tirarDaViagem(v, 'cuPraiaRest'); return Viagem.itens(v).map((g) => g.id).indexOf('cuPraiaRest'); }, pr);
  ok(tirar === -1, 'dá para tirar um lançamento da viagem depois');
  /* P-C9: o acompanhamento da viagem: por dia e total × orçamento */
  const av = await p.evaluate((x) => { const v = Viagem.lista().find((y) => y.nome === x.nome); Custos.abrirAcomp('v:' + v.id); render(); const a = document.querySelector('.cu-acomp'); return a ? { t: a.innerText, barras: a.querySelectorAll('.cu-barra').length } : null; }, pr);
  ok(av && av.barras === 3 && /orçamento/.test(av.t), 'o acompanhamento da viagem: uma barra por dia (3) e o total × orçamento (' + (av && av.barras) + ')');
  ok(av && /Gastos da viagem|Resumo da viagem/.test(av.t), 'com o que a tela de Viagens mostrava');
  await p.evaluate(() => Custos.voltar());

  console.log('CA-29: a calculadora de km saiu da tela, os dados ficaram');
  const depois = await p.evaluate(() => JSON.stringify([ST.lugares, ST.trajetos, ST.viagens_longas, ST.config.veiculo]));
  ok(depois === antes, 'lugares, trajetos, viagens longas e o veículo continuam iguais');
  const semCalc = await p.evaluate(() => { const r = []; ['gestao', 'planejados', 'detalhe'].forEach((a) => { Custos.irAba(a); render(); r.push(/Carro e deslocamentos|Rotina de todo dia|Viagens longas|Interior Fictício/.test(document.querySelector('#view-b-custos').innerText)); }); return r; });
  ok(semCalc.every((x) => !x), 'nada da calculadora aparece em nenhuma aba');

  console.log('EN e ES');
  const en = await p.evaluate(() => { I18n.atual = 'en'; montarNav(); Custos.irAba('gestao'); irPara('b-custos'); render(); const r = { nav: document.querySelector('#navLista [data-view="b-custos"]').innerText.trim(), abas: [...document.querySelectorAll('.cu-abas [data-acao="cu-aba"]')].map((b) => b.innerText.trim()).join('|') }; I18n.atual = 'es'; montarNav(); render(); r.navEs = document.querySelector('#navLista [data-view="b-custos"]').innerText.trim(); r.abasEs = [...document.querySelectorAll('.cu-abas [data-acao="cu-aba"]')].map((b) => b.innerText.trim()).join('|'); I18n.atual = 'pt'; montarNav(); render(); return r; });
  ok(/Costs/.test(en.nav) && en.abas === 'Cost management|Planned costs|Breakdown', 'EN: "Costs" e as abas (' + en.nav + ' · ' + en.abas + ')');
  ok(/Gastos/.test(en.navEs) && en.abasEs === 'Gestión de gastos|Gastos planificados|Detalle', 'ES: "Gastos" e as abas (' + en.navEs + ' · ' + en.abasEs + ')');

  ok(!p.erros.length, 'sem erro na página (' + p.erros.join(' | ') + ')');
  await p.ctx.close();
}

/* revisão do PR #113 (chat principal, 30/Nov/2026): cada defeito vira caso antes da correção */
async function revisao(b) {
  console.log('Revisão do PR #113');
  const p = await abrirPagina(b, 1366);
  const semMenos = async (rot) => { const r = await p.evaluate(() => { const v = document.querySelector('#view-b-custos'); const m = v.textContent.match(/.{0,30}R\$\s?-.{0,12}/); return m ? m[0] : ''; }); ok(!r, rot + ': nenhum "R$ -" na tela (o sinal vem antes do R$)' + (r ? ' — achou: ' + r : '')); };
  console.log('1) o sinal antes do R$');
  ok(await p.evaluate(() => window.ValorExibido && ValorExibido.moeda && ValorExibido.moeda(-9845) === '−R$ 9.845,00' && ValorExibido.moeda(10) === 'R$ 10,00'), 'ValorExibido.moeda(−9.845) = "−R$ 9.845,00" com espaço que não quebra');
  for (const a of ['gestao', 'planejados', 'detalhe']) { await custos(p, a); await semMenos(a); }
  await p.evaluate(() => { Custos.abrirAcomp('g:VEICULO', 'detalhe'); render(); }); await semMenos('acompanhamento');
  const neg = await p.evaluate(() => { Custos.irAba('gestao'); Custos.periodo('12m'); render(); const o = Custos.porCategoria('12m').find((x) => x.total < 0); if (!o) return null; const el = document.querySelector('.cu-cat[data-grupo="' + o.grupo + '"] .cu-cat-num b'); return { t: el.textContent, up: el.classList.contains('up') }; });
  ok(!neg || (/^\+R\$/.test(neg.t) && neg.up), 'categoria com estorno maior que o gasto: "+R$" em verde (' + JSON.stringify(neg) + ')');
  await p.evaluate(() => { Custos.periodo('mes'); render(); });
  console.log('2) os filtros de Vencimentos como os de Lançamentos');
  const f = await p.evaluate(() => { const v = document.querySelector('.cu-venc'); const cat = v.querySelector('details.bf-menu[data-bmenu="cuvcat"]'), conta = v.querySelector('details.bf-menu[data-bmenu="cuvconta"]');
    return { select: v.querySelectorAll('select').length, cat: !!cat, conta: !!conta, todos: [cat, conta].every((d) => d && /Marcar todos/.test(d.textContent) && /Limpar/.test(d.textContent)),
      arvore: cat ? cat.querySelectorAll('[data-cuvg]').length > 0 && cat.querySelectorAll('[data-cuvs]').length > 0 : false, rotulos: v.querySelectorAll('.cu-vsel').length }; });
  ok(f.select === 0 && f.cat && f.conta && f.rotulos === 0, 'sem <select>: Categoria e Conta em menus (sem o rótulo repetido) ' + JSON.stringify(f));
  ok(f.todos && f.arvore, '"Marcar todos" e "Limpar" em cada um; Categoria em árvore (grupo › categoria)');
  await p.click('details[data-bmenu="cuvcat"] > summary'); await p.waitForTimeout(50);   /* abre Categoria e depois Conta, como a pessoa faz */
  await p.click('details[data-bmenu="cuvconta"] > summary'); await p.waitForTimeout(50);
  ok(await p.evaluate(() => !document.querySelector('details[data-bmenu="cuvcat"]').open && document.querySelector('details[data-bmenu="cuvconta"]').open), 'um menu aberto por vez');
  const filtrou = await p.evaluate(() => { const antes = document.querySelectorAll('.cu-venc .cm-linha').length; const ck = document.querySelector('.cu-venc [data-cuvck="conta"]'); ck.click(); const depois = document.querySelectorAll('.cu-venc .cm-linha').length; const aberto = !!document.querySelector('details[data-bmenu="cuvconta"][open]'); Custos.filtroVenc({ conta: [] }); render(); return { antes, depois, aberto }; });
  ok(filtrou.depois < filtrou.antes && filtrou.aberto, 'marcar uma conta filtra e o menu continua aberto ' + JSON.stringify(filtrou));
  console.log('3) a semana aberta é a primeira com pendente');
  const sem = await p.evaluate(() => { const l = [...document.querySelectorAll('.cu-venc details.cu-semana')]; const tem = (d) => [...d.querySelectorAll('.cm-linha')].some((x) => !x.classList.contains('cm-paga') && !x.classList.contains('cm-pagaatraso')); const i = l.findIndex((d) => d.open); return { i, aberta: i >= 0 && tem(l[i]), antes: l.slice(0, Math.max(0, i)).some(tem), alguma: l.some(tem) }; });
  ok(sem.alguma ? sem.aberta && !sem.antes : sem.i >= 0, 'a primeira semana com pendente ou atrasada fica aberta ' + JSON.stringify(sem));
  console.log('4) a persona tem renda');
  ok(await p.evaluate(() => Recorrente.porMes().sobra >= 0), 'com salário e pró-labore, "Sobrou" não é negativo');
  console.log('5) um imposto por bem, contado uma vez');
  await custos(p, 'planejados');
  const imp = await p.evaluate(() => { const l = [...document.querySelectorAll('.cu-imposto')].map((x) => x.innerText.replace(/\s+/g, ' ')); const ano = hojeISO().slice(0, 4);
    const oc = (id) => Recorrente.ocorrencias(ano + '-01-01', ano + '-12-31').filter((o) => o.r.id === id).reduce((s, o) => s + o.valor, 0);
    return { l, total: Custos.impostos().total, esperado: oc('cuIptuMora') + oc('cuIptuAlug') + 900 }; });
  ok(imp.l.filter((x) => /^IPVA/.test(x)).length === 1, 'uma linha de IPVA (' + imp.l.join(' || ') + ')');
  ok(imp.l.some((x) => /^IPVA · Carro Fictício/.test(x) && /cota única R\$\s900,00 ou 3× R\$\s300,00/.test(x)), 'IPVA · Carro Fictício · "cota única R$ 900,00 ou 3× R$ 300,00"');
  ok(Math.abs(imp.total - imp.esperado) < 0.01, 'o total do ano conta cada imposto uma vez (' + imp.total + ' = ' + imp.esperado + ')');
  console.log('6) o material escolar com o previsto');
  const mat = await p.evaluate(() => { const c = document.querySelector('.cu-material'); return c ? c.innerText.replace(/\s+/g, ' ') : ''; });
  const anoMat = Number(H.slice(0, 4)) + (Number(H.slice(5, 7)) >= 7 ? 1 : 0);
  ok(new RegExp('previsto Jan/' + anoMat + ' R\\$\\s830,00').test(mat), 'Material: "previsto Jan/' + anoMat + ' R$ 830,00" pelo começo do ano anterior (' + mat + ')');
  console.log('7) Veículo: uma conta só');
  await custos(p, 'detalhe');
  const vei = await p.evaluate(() => { const d = Custos.detalhe('veiculo'); Custos.abrirAcomp('g:VEICULO', 'detalhe'); render(); const a = document.querySelector('.cu-acomp'); return { dt: d.total, dm: d.media, at: Number(a.dataset.total), am: Number(a.dataset.media), txt: a.innerText }; });
  ok(Math.abs(vei.dt - vei.at) < 0.01 && Math.abs(vei.dm - vei.am) < 0.01, 'total e média de 12 meses iguais no Detalhamento e no Acompanhamento (' + [vei.dt, vei.at, vei.dm, vei.am].join(' / ') + ')');
  ok(!/Ter o carro|Quanto o carro custa|Últimos 12 meses: R\$/.test(vei.txt) && /Meus veículos/.test(vei.txt), 'sem o resumo antigo (Ter, Usar, Manutenção); fica o cadastro "Meus veículos"');
  console.log('8) mês em 3 letras');
  ok(!/janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro/i.test(vei.txt), 'nenhum mês por extenso no acompanhamento');
  console.log('9) configurações em tabela compacta');
  const cfgT = await p.evaluate(() => { const c = document.querySelector('.cu-config'); const t = c && c.querySelector('table'); return t ? { cab: [...t.querySelectorAll('thead th')].map((x) => x.innerText.trim()), linhas: t.querySelectorAll('tbody tr').length, explica: (c.innerText.match(/média dos últimos 6 meses/g) || []).length } : null; });
  ok(cfgT && cfgT.cab.join('|') === 'Categoria|Todo mês|Varia um pouco|Avisar acima de' && cfgT.linhas >= 5 && cfgT.explica === 1, 'uma linha por categoria e a explicação uma vez só ' + JSON.stringify(cfgT));
  /* chat principal (30/Nov): caixa do tamanho normal do app (≤ 24 px visível), toque de 44 px na célula; nos 3 temas e em 1366 e 390 */
  for (const tema of ['dark', 'perola', 'light']) for (const W of [1366, 390]) {
    await p.setViewportSize({ width: W, height: 900 });
    const cx = await p.evaluate((t) => { ST.tema = t; if (typeof aplicarTema === 'function') aplicarTema(); else document.documentElement.setAttribute('data-theme', t === 'dark' ? 'dark' : 'light'); render();
      return [...document.querySelectorAll('.cu-config table input[type=checkbox]')].map((i) => { const r = i.getBoundingClientRect(), l = i.closest('label'), lr = l ? l.getBoundingClientRect() : r; return { w: Math.round(r.width), h: Math.round(r.height), tw: Math.round(lr.width), th: Math.round(lr.height), bg: getComputedStyle(i).colorScheme }; }); }, tema);
    ok(cx.length >= 10 && cx.every((c) => c.w <= 24 && c.h <= 24 && c.tw >= 44 && c.th >= 44), tema + ' · ' + W + ': caixas de no máximo 24 px, toque de 44 px ' + JSON.stringify(cx[0]) + ' (' + cx.length + ')');
    if (tema === 'dark') ok(cx.every((c) => /dark/.test(c.bg)), 'no tema escuro a caixa segue o tema (não é quadrado branco): color-scheme ' + (cx[0] && cx[0].bg));
  }
  await p.ctx.close();
  console.log('10, 11) Nova viagem: data inteira, de hoje, e hora 24 h');
  for (const W of [1366, 390]) {
    const q = await abrirPagina(b, W);
    await custos(q, 'planejados'); await q.click('[data-acao="cu-viagem-nova"]'); await q.waitForTimeout(150);
    const nv = await q.evaluate(() => { const b = document.querySelector('#genBody'); const ins = [...b.querySelectorAll('input')].filter((i) => i.type !== 'hidden' && i.offsetParent);
      return { corta: ins.filter((i) => i.value && i.scrollWidth > i.clientWidth + 1).map((i) => i.id + '=' + i.value), ampm: /\b(AM|PM)\b/.test(b.innerText + ins.map((i) => i.value).join(' ')),
        sai: document.getElementById('cuVgSai').value, hoje: hojeISO(), hora: document.getElementById('cuVgSaiH').value + '|' + document.getElementById('cuVgVoltaH').value }; });
    ok(!nv.corta.length && nv.sai === nv.hoje, W + ': a data aparece inteira e começa em hoje (' + JSON.stringify(nv) + ')');
    ok(!nv.ampm && nv.hora === '08:00|20:00', W + ': a hora em 24 h (08:00 e 20:00), sem AM/PM');
    await q.ctx.close();
  }
  console.log('12) o combustível previsto é a média do histórico; viagem de carro não soma');
  const r = await abrirPagina(b, 1366);
  const pv = await r.evaluate(() => { const m = hojeISO().slice(0, 7), prox = Previsao.nomeMes ? null : null; const y = +m.slice(0, 4), mm = +m.slice(5, 7) + 1, M2 = (mm > 12 ? y + 1 : y) + '-' + ('0' + (mm > 12 ? 1 : mm)).slice(-2);
    const a = Previsao.previstoMes('VEICULO', 'Combustível', M2);
    Previsao.salvarEvento({ destino: 'Praia Fictícia', de: M2 + '-10', ate: M2 + '-12', carro: true, km: 400 });
    const d = Previsao.previstoMes('VEICULO', 'Combustível', M2);
    const meses = []; for (let k = 1; k <= 6; k++) { let yy = +M2.slice(0, 4), mo = +M2.slice(5, 7) - k; while (mo < 1) { mo += 12; yy--; } meses.push(yy + '-' + ('0' + mo).slice(-2)); }   /* os 6 meses antes do mês previsto */
    const media = meses.reduce((s, x) => s + Gasto.todos().filter((g) => g.grupo === 'VEICULO' && g.sub === 'Combustível' && g.fluxo === 'saida' && String(g.data).slice(0, 7) === x).reduce((t, g) => t + g.valor, 0), 0) / 6;
    return { a: a.previsto, d: d.previsto, ev: d.evento, base: a.base, media: Math.round(media * 100) / 100 }; });
  ok(pv.ev === 0 && Math.abs(pv.a - pv.d) < 0.01, 'a viagem "de carro" com km não soma nada ao combustível previsto (' + JSON.stringify(pv) + ')');
  ok(Math.abs(pv.base - pv.media) < 0.01, 'a base do previsto é a média dos últimos 6 meses do combustível (' + pv.base + ' = ' + pv.media + ')');
  await r.ctx.close();
}

/* CA-30: nada sai da tela em 390, 360 e tablet (as 3 abas e o acompanhamento) */
async function larguras(b) {
  console.log('CA-30: nada sai da tela em 390, 360 e 768');
  for (const W of [390, 360, 768]) {
    const p = await abrirPagina(b, W);
    if (!(await p.evaluate(() => !!window.Custos))) { ok(false, W + ': sem o módulo'); await p.ctx.close(); continue; }
    const ruins = [];
    for (const passo of ['gestao', 'planejados', 'detalhe', 'acomp']) {
      const r = await p.evaluate((x) => {
        if (x === 'acomp') Custos.abrirAcomp('g:VEICULO'); else Custos.irAba(x);
        irPara('b-custos'); render();
        const v = document.querySelector('#view-b-custos'), Wd = innerWidth, fora = [];
        v.querySelectorAll('*').forEach((e) => { const q = e.getBoundingClientRect(); if (!q.width || getComputedStyle(e).visibility === 'hidden') return; if (e.closest('details:not([open])') && !e.closest('summary')) return; if (e.closest('.tbl-wrap, .rolar-x')) return; if (q.right > Wd + 2 || q.left < -2) fora.push(e.tagName + '.' + String(e.className || '').split(' ')[0] + ' "' + (e.textContent || '').trim().slice(0, 30) + '" ' + Math.round(q.left) + '–' + Math.round(q.right)); });
        return { sw: document.documentElement.scrollWidth, Wd, fora: fora.slice(0, 3) };
      }, passo);
      if (r.sw > r.Wd + 1 || r.fora.length) ruins.push(passo + ' ' + JSON.stringify(r));
    }
    ok(!ruins.length, W + ': nada sai da tela' + (ruins.length ? ' (' + ruins.join(' | ') + ')' : ''));
    ok(!p.erros.length, W + ': sem erro na página (' + p.erros.join(' | ') + ')');
    await p.ctx.close();
  }
}

/* RN-42: uma família sem nada de Custos (só a Smith) abre as 3 abas sem erro */
async function smith(b) {
  console.log('RN-42: a Família Smith (sem viagens, sem material, sem imóveis) abre as 3 abas sem erro');
  const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: 'block' });
  await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
  await ctx.addInitScript((t) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('investifyme.dados.v1', t); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); sessionStorage.setItem('s', '1'); } }, JSON.stringify(F.smith(H).local));
  const p = await ctx.newPage(); const erros = []; p.on('pageerror', (e) => erros.push(String(e)));
  await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && window.MoneyModulos);
  const r = await p.evaluate(() => { I18n.atual = 'pt'; abrirApp('budget'); if (!window.Custos) return null; const out = []; ['gestao', 'planejados', 'detalhe'].forEach((a) => { Custos.irAba(a); irPara('b-custos'); render(); out.push(document.querySelector('#view-b-custos').innerText.length > 50); }); return out; });
  ok(r && r.every(Boolean), 'as 3 abas desenham (' + JSON.stringify(r) + ')');
  ok(!erros.length, 'sem erro na página (' + erros.join(' | ') + ')');
  await ctx.close();
}

(async () => {
  const srv = await servidor(); BASE = 'http://127.0.0.1:' + srv.address().port;
  const b = await chromium.launch();
  try { await principal(b); await revisao(b); await larguras(b); await smith(b); }
  catch (e) { falhas++; console.log('  ✗ FALHOU (exceção): ' + (e && e.stack || e)); }
  finally { await b.close(); srv.close(); }
  console.log(oks + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})();

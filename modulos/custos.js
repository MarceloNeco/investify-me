/* =====================================================================
   modulos/custos.js — Custos em 3 abas (3.155; ficha docs/specs/custos-e-categorias.md, seção 10)        1.0.0 · 30/Nov/2026
   ---------------------------------------------------------------------
   O QUE FAZ (protótipo aprovado pelo dono, 30/Nov/2026; P-C4 a P-C10 ok)
     "Contas fixas" virou CUSTOS, sem tipo de gasto (fixo, dia a dia, pontual): só categoria e histórico (RN-28). Três abas (RN-30),
     a escolhida fica guardada neste aparelho:
       · Gestão de gastos: os 2 cartões do topo iguais (index.html), Por categoria (RN-32: Este mês · Mês passado · Últimos 12
         meses; o que tem dentro, quantas contas, a média de 12 meses e o total; o "a confirmar" aparece e nunca some), Vencimentos
         (contas-mes.js, RN-33), o saldo previsto uma linha por conta (saldo-previsto.js, RN-34) e, como antes, transferências
         agendadas, o aviso de vencimentos sem marcação e a lista de compromissos (RN-35).
       · Gastos planejados (RN-36): Impostos do ano (IPTU por imóvel, com o repasse da inquilina pelo demonstrativo do aluguel;
         IPVA por veículo; o total do ano), Viagens e eventos (+ Nova viagem; a em curso com "R$ X até agora"; as passadas
         recolhidas), Parcelados no cartão (igual) e Material escolar (saiu do menu). Saíram "Carro e deslocamentos" (a calculadora
         de km, RN-40: os dados ficam guardados, só não aparecem) e "Manutenção do carro".
       · Detalhamento (RN-38): Veículo por tipo (o combustível fora das viagens), Habitação (o consórcio com "saldo a pagar aparece
         em Dívidas") e Dependentes por pessoa (com o "a confirmar"); nada para digitar.
     Acompanhamento de um custo (RN-37): tocar num grupo abre "‹ Voltar", as barras por mês (Últimos 12 meses · Ano atual · Tudo),
     a nota do mês fora da média (o maior lançamento dele), as configurações de cada categoria ("Acontece todo mês", "Varia um
     pouco", "Avisar se passar de" = o orçamento da categoria, orcamento.js) e os lançamentos do mês escolhido. A viagem abre por
     dia, com o total × orçamento e a tela de antes (viagem.js, P-C9); o material escolar, por filha, com a tela de antes; o
     Veículo traz também o "Quanto o carro custa" (veiculos.js). Os ids antigos b-viagens, b-carro, b-material e b-desloc levam
     ao lugar novo (index.html irPara; o atalho fixado na barra de baixo também, P-C10).
     "Nova viagem" (RN-41): nome, sai em e volta em (dia e hora), orçamento; tudo do período conta (viagem.js 1.1.0).
     IPTU sem imóvel certo (P-C6): o 📥 pergunta "De qual imóvel é este IPTU?" (grupo Confirmar classificação).
   API (window.Custos)
     aba() · irAba(a) · acomp() · abrirAcomp(chave, de?) · voltar() · periodo(k) · filtroVenc(o) · janela12() → {de, ate}
     porCategoria(per) · detalhe('veiculo'|'habitacao'|'dependentes') · impostos() · html*() (index.html viewBCustos)
   DADOS
     ST.config.custosCat = {'GRUPO|sub': {todoMes, varia}} (RN-28) · recorrente.imovelId (P-C6) · localStorage moneytrio.custos.aba
   PONTOS QUE USA
     custos.contas (Vencimentos e saldo) · custos.topo · planejados.parcelados · inbox.grupos ('confirmar') · ações cu-*
   ===================================================================== */
(function () {
  'use strict';
  var CH_ABA = 'moneytrio.custos.aba', ABAS = ['gestao', 'planejados', 'detalhe'];
  function pt() { return typeof I18n === 'undefined' || I18n.atual === 'pt'; }
  function tr(a, b, c) { return pt() ? a : (c != null && I18n.atual === 'es' ? c : b); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function n2(v) { return Math.round((Number(v) || 0) * 100) / 100; }
  function hoje() { return API._hoje || hojeISO(); }
  function cfg() { return (ST.config = ST.config || {}); }
  function N(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function somaMes(mes, k) { var y = +mes.slice(0, 4), m = +mes.slice(5, 7) + k; while (m < 1) { m += 12; y--; } while (m > 12) { m -= 12; y++; } return y + '-' + ('0' + m).slice(-2); }
  function ultimo(mes) { return mes + '-' + ('0' + new Date(+mes.slice(0, 4), +mes.slice(5, 7), 0).getDate()).slice(-2); }
  function mais(iso, d) { var x = new Date(iso + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + d); return x.toISOString().slice(0, 10); }
  function mesRot(m) { return I18n.data(m + '-15', { semAno: true }).replace(/^\d+\W*/, '') + '/' + m.slice(0, 4); }   /* "Nov/2026" */
  function dia(iso) { return I18n.data(iso, { semAno: true }); }
  function saidaG(g) { return (GRUPOS[g] || {}).fluxo === 'saida' && g !== 'OUTROS'; }
  function casa() { return !!(window.Escopo && Escopo.soCasa && Escopo.soCasa()); }
  /* um custo: saída de um grupo de saída, fora do entre contas (o estorno já vem negativo e abate) */
  function custo(g) { return g && g.fluxo === 'saida' && saidaG(g.grupo) && !(window.ValorExibido && ValorExibido.entreContas && ValorExibido.entreContas(g)); }
  function gastos(de, ate) { return Gasto.todos().filter(function (g) { return custo(g) && g.data >= de && g.data <= ate; }); }
  function soma(l) { return n2(l.reduce(function (s, g) { return s + (Number(g.valor) || 0); }, 0)); }
  function recs() { return typeof Recorrente !== 'undefined' ? Recorrente.ativos().filter(function (r) { return (GRUPOS[r.grupo] || {}).fluxo === 'saida'; }) : []; }
  function valorMes(r) { return n2(typeof Recorrente !== 'undefined' && Recorrente.valorEm ? Recorrente.valorEm(r, hoje()) : r.valor); }
  function ocorr(r, de, ate) { return typeof Recorrente === 'undefined' ? [] : Recorrente.ocorrencias(de, ate).filter(function (o) { return o.r.id === r.id && o.estado !== 'cancelado'; }); }

  /* ---------- estado da tela ---------- */
  var E = { aba: null, periodo: 'mes', acomp: null, acompDe: '', faixa: '12m', mes: '' };
  function abaGuardada() { try { var a = localStorage.getItem(CH_ABA); return ABAS.indexOf(a) >= 0 ? a : 'gestao'; } catch (e) { return 'gestao'; } }

  var API = {
    _hoje: null,
    aba: function () { if (!E.aba) E.aba = abaGuardada(); return E.aba; },
    irAba: function (a) { E.aba = ABAS.indexOf(a) >= 0 ? a : 'gestao'; E.acomp = null; try { localStorage.setItem(CH_ABA, E.aba); } catch (e) {} },
    acomp: function () { return E.acomp; },
    abrirAcomp: function (k, de) { if (de) API.irAba(de); else API.aba(); E.acomp = k; E.acompDe = E.aba; E.mes = ''; E.faixa = /^v:/.test(k) ? 'tudo' : '12m'; },
    voltar: function () { E.acomp = null; if (E.acompDe) E.aba = E.acompDe; },
    periodo: function (k) { E.periodo = ['mes', 'passado', '12m'].indexOf(k) >= 0 ? k : 'mes'; },
    filtroVenc: function (o) { if (window.ContasMes && ContasMes.filtrar) ContasMes.filtrar(o); },
    janela12: function () { var m = hoje().slice(0, 7); return { de: somaMes(m, -11) + '-01', ate: ultimo(m) }; },
    custo: custo
  };

  /* ---------- Por categoria (RN-32) ---------- */
  function intervalo(per) {
    var m = hoje().slice(0, 7);
    if (per === 'passado') return { de: somaMes(m, -1) + '-01', ate: ultimo(somaMes(m, -1)) };
    if (per === '12m') return API.janela12();
    return { de: m + '-01', ate: ultimo(m) };
  }
  function pessoaDe(x) {
    var ps = window.Pessoas && Pessoas.ativas ? Pessoas.ativas() : [];
    var id = x.paraQuemId || x.quemId, nome = N(x.paraQuem || x.quem);
    return ps.filter(function (p) { return (id && p.id === id) || (nome && (N(p.nome) === nome || N(Pessoas.rotulo ? Pessoas.rotulo(p) : '') === nome)); })[0] || null;
  }
  API.porCategoria = function (per) {
    var iv = intervalo(per || E.periodo), j = API.janela12(), out = {};
    var base = function (g) { return out[g] = out[g] || { grupo: g, total: 0, t12: 0, subs: {}, contas: 0, aConfirmar: [], pessoas: {} }; };
    gastos(iv.de, iv.ate).forEach(function (g) { base(g.grupo).total += Number(g.valor) || 0; });
    gastos(j.de, j.ate).forEach(function (g) { var o = base(g.grupo); o.t12 += Number(g.valor) || 0; o.subs[g.sub || ''] = (o.subs[g.sub || ''] || 0) + (Number(g.valor) || 0); var p = pessoaDe(g); if (p) o.pessoas[p.id] = Pessoas.rotulo ? Pessoas.rotulo(p) : p.nome; });
    recs().forEach(function (r) {
      var o = base(r.grupo); o.contas++; if (!o.subs[r.sub || '']) o.subs[r.sub || ''] = 0;
      if (r.aConfirmar) o.aConfirmar.push(r);
      var p = pessoaDe(r); if (p) o.pessoas[p.id] = Pessoas.rotulo ? Pessoas.rotulo(p) : p.nome;
    });
    return Object.keys(out).map(function (k) { var o = out[k]; o.total = n2(o.total); o.media = n2(o.t12 / 12); return o; })
      .filter(function (o) { return o.total || o.t12 || o.contas; })
      .sort(function (a, b) { return (b.total || b.media) - (a.total || a.media); });
  };
  function htmlPorCategoria() {
    var l = API.porCategoria(E.periodo);
    var bt = function (k, rot) { return '<button type="button" class="btn sm' + (E.periodo === k ? ' primary' : '') + '" data-acao="cu-periodo" data-v="' + k + '" aria-pressed="' + (E.periodo === k) + '">' + esc(rot) + '</button>'; };
    return '<div class="card cu-cats"><div class="card-head"><h3>🗂 ' + esc(tr('Por categoria', 'By category', 'Por categoría')) + '</h3></div>' +
      '<div class="seg" role="group" style="margin:0 0 10px">' + bt('mes', tr('Este mês', 'This month', 'Este mes')) + bt('passado', tr('Mês passado', 'Last month', 'Mes pasado')) + bt('12m', tr('Últimos 12 meses', 'Last 12 months', 'Últimos 12 meses')) + '</div>' +
      (l.length ? l.map(function (o) {
        var G = GRUPOS[o.grupo] || {}, subs = Object.keys(o.subs).filter(Boolean).sort(function (a, b) { return o.subs[b] - o.subs[a]; }).slice(0, 4).map(function (s) { return s.toLowerCase(); });
        var nomes = Object.keys(o.pessoas).map(function (k) { return o.pessoas[k]; });
        var sub = [subs.join(', '), o.grupo === 'DEPENDENTES' && nomes.length ? nomes.join(tr(' e ', ' and ', ' y ')) : '', o.contas ? o.contas + (o.contas === 1 ? tr(' conta', ' bill', ' cuenta') : tr(' contas', ' bills', ' cuentas')) : '']
          .filter(Boolean).join(' · ');
        return '<div class="cu-cat" data-grupo="' + esc(o.grupo) + '"><button type="button" class="cu-cat-bt" data-acao="cu-acomp" data-k="g:' + esc(o.grupo) + '">' +
          '<span class="cu-cat-txt"><b>' + (G.ico || '') + ' ' + esc(G.nome || o.grupo) + '</b>' +
          (o.aConfirmar.length ? ' <span class="tag-conf">⚠ ' + esc(o.aConfirmar.length + tr(' a confirmar', ' to confirm', ' por confirmar')) + '</span>' : '') +
          '<span class="t-sub">' + esc(sub) + '</span>' +
          (o.aConfirmar.length ? '<span class="t-sub cu-aconf">' + esc(o.aConfirmar.map(function (r) { return r.nome; }).join(' · ')) + '</span>' : '') + '</span>' +
          '<span class="cu-cat-num"><b class="num">' + fmt(o.total) + '</b><span class="t-sub">' + esc(tr('média 12m ', 'avg 12m ', 'media 12m ') + fmt(o.media)) + '</span></span>' +
          '<span class="cu-seta" aria-hidden="true">›</span></button></div>';
      }).join('') : '<p class="small muted">' + esc(tr('Nenhum custo no período.', 'No costs in the period.', 'Ningún gasto en el período.')) + '</p>') +
      '<p class="tiny muted" style="margin:8px 0 0">' + esc(tr('Toque numa categoria para ver o histórico, os lançamentos e as configurações.', 'Tap a category to see its history, entries and settings.', 'Toca una categoría para ver el historial, los movimientos y los ajustes.')) + '</p></div>';
  }

  /* ---------- Detalhamento (RN-38) ---------- */
  var TIPOS_V = [['consorcio', /cons[oó]rcio|presta[cç]|financ/i, 'Consórcio e prestação', 'Consortium and instalment', 'Consorcio y cuota'],
    ['combustivel', /combust|gasolin|etanol|diesel|abastec|posto/i, 'Combustível', 'Fuel', 'Combustible'],
    ['seguro', /seguro/i, 'Seguro', 'Insurance', 'Seguro'],
    ['ipva', /ipva|licenc|inspe/i, 'IPVA e licenciamento', 'Vehicle tax and licence', 'Impuesto y matrícula'],
    ['manutencao', /mec[aâ]nic|revis|manuten|oficina|pneu|funilar|pintura|pe[cç]a/i, 'Manutenção e revisão', 'Maintenance and service', 'Mantenimiento y revisión'],
    ['estacionamento', /estacion|ped[aá]gio|sem ?parar|conectcar|veloe|\btag\b/i, 'Estacionamento e pedágio', 'Parking and tolls', 'Aparcamiento y peajes'],
    ['outros', /./, 'Outros', 'Other', 'Otros']];
  var TIPOS_H = [['consorcio', /cons[oó]rcio|presta[cç]|financ/i, 'Consórcio do imóvel (parcela)', 'Property consortium (instalment)', 'Consorcio del inmueble (cuota)'],
    ['condominio', /condom/i, 'Condomínio', 'Condo fee', 'Comunidad'],
    ['iptu', /iptu/i, 'IPTU', 'Property tax', 'Impuesto inmobiliario'],
    ['luz', /\bluz\b|energia|el[eé]tric/i, 'Luz', 'Electricity', 'Luz'],
    ['internet', /./, 'Internet e outros', 'Internet and other', 'Internet y otros']];
  function tipoDe(T, g) { var t = (g.sub || '') + ' ' + (g.desc || ''); for (var i = 0; i < T.length; i++) if (T[i][1].test(t)) return T[i][0]; return T[T.length - 1][0]; }
  function naViagem(g) { return !!g.viagem || (window.Viagem && Viagem.lista().some(function (v) { return Viagem.noPeriodo(v, g); })); }
  API.detalhe = function (qual) {
    var j = API.janela12();
    if (qual === 'dependentes') {
      var ps = (window.Pessoas && Pessoas.ativas ? Pessoas.ativas() : []).filter(function (p) { return p.papel === 'dependente'; });
      var por = {}, add = function (pid) { return por[pid] = por[pid] || { subs: {}, aConfirmar: [], total: 0 }; };
      gastos(j.de, j.ate).filter(function (g) { return g.grupo === 'DEPENDENTES'; }).forEach(function (g) { var p = pessoaDe(g), o = add(p ? p.id : ''); o.subs[g.sub || ''] = (o.subs[g.sub || ''] || 0) + (Number(g.valor) || 0) / 12; });
      recs().filter(function (r) { return r.grupo === 'DEPENDENTES'; }).forEach(function (r) { var p = pessoaDe(r), o = add(p ? p.id : ''); if (r.aConfirmar) o.aConfirmar.push(r); if (!o.subs[r.sub || '']) o.subs[r.sub || ''] = valorMes(r); });
      Object.keys(por).forEach(function (k) { var o = por[k]; Object.keys(o.subs).forEach(function (s) { o.subs[s] = n2(o.subs[s]); o.total += o.subs[s]; }); o.total = n2(o.total); });
      return { pessoas: ps, por: por };
    }
    var T = qual === 'veiculo' ? TIPOS_V : TIPOS_H, G = qual === 'veiculo' ? 'VEICULO' : 'HABITACAO', tipos = {}, n = {};
    T.forEach(function (t) { tipos[t[0]] = 0; });
    gastos(j.de, j.ate).filter(function (g) { return g.grupo === G; }).forEach(function (g) {
      var t = tipoDe(T, g); if (qual === 'veiculo' && t === 'combustivel' && naViagem(g)) return;   /* o combustível dos dias de viagem fica com a viagem */
      tipos[t] += Number(g.valor) || 0; n[t] = 1;
    });
    var total = 0; Object.keys(tipos).forEach(function (k) { tipos[k] = n2(tipos[k]); total += tipos[k]; });
    return { tipos: tipos, total: n2(total), media: n2(total / 12), tem: n };
  };
  function htmlDetalhe() {
    var it = function (tipo, rot, v, extra) { return '<li class="cu-det-item" data-tipo="' + esc(tipo) + '"><span>' + esc(rot) + (extra ? ' <span class="t-sub">' + esc(extra) + '</span>' : '') + '</span><b class="num">' + fmt(v) + '</b></li>'; };
    var bloco = function (det, G, titulo, sub, corpo, nota) {
      return '<div class="card cu-det" data-det="' + det + '"><div class="card-head"><h3>' + ((GRUPOS[G] || {}).ico || '') + ' ' + esc(titulo) + '</h3>' +
        '<button type="button" class="btn sm" data-acao="cu-acomp" data-k="g:' + G + '">' + esc(tr('Acompanhar', 'Follow', 'Seguir')) + ' ›</button></div>' +
        (sub ? '<p class="small muted" style="margin:0 0 8px">' + esc(sub) + '</p>' : '') + '<ul class="cu-det-lista">' + corpo + '</ul>' + (nota ? '<p class="tiny muted" style="margin:8px 0 0">' + esc(nota) + '</p>' : '') + '</div>';
    };
    var v = API.detalhe('veiculo'), h = API.detalhe('habitacao'), d = API.detalhe('dependentes'), nome = function (t, T) { var x = T.filter(function (y) { return y[0] === t; })[0]; return x ? tr(x[2], x[3], x[4]) : t; };
    var nImoveis = (ST.patrimonio_iliquido || []).filter(function (b) { return b.tipo === 'imovel'; }).length;
    var out = bloco('veiculo', 'VEICULO', tr('Veículo', 'Vehicle', 'Vehículo'), tr('12 meses: ', '12 months: ', '12 meses: ') + fmt(v.total) + tr(' · média ', ' · average ', ' · media ') + fmt(v.media) + tr('/mês', '/month', '/mes'),
      TIPOS_V.filter(function (t) { return v.tem[t[0]] || t[0] !== 'outros'; }).filter(function (t) { return v.tem[t[0]]; }).map(function (t) { return it(t[0], nome(t[0], TIPOS_V), v.tipos[t[0]], t[0] === 'combustivel' ? tr('(fora das viagens)', '(outside trips)', '(fuera de los viajes)') : ''); }).join('') ||
        '<li class="small muted">' + esc(tr('Nenhum gasto de veículo nos últimos 12 meses.', 'No vehicle costs in the last 12 months.', 'Ningún gasto de vehículo en los últimos 12 meses.')) + '</li>',
      tr('Quilometragem e revisões programadas: no OmniLifeONE (ligação entre os apps só com um "pode" separado, depois).', 'Mileage and scheduled services: in OmniLifeONE (the link between the apps only with a separate approval, later).', 'Kilometraje y revisiones programadas: en OmniLifeONE (el vínculo entre las apps solo con una aprobación aparte, más adelante).'));
    out += bloco('habitacao', 'HABITACAO', tr('Habitação', 'Housing', 'Vivienda'), tr('12 meses: ', '12 months: ', '12 meses: ') + fmt(h.total) + tr(' · média ', ' · average ', ' · media ') + fmt(h.media) + tr('/mês', '/month', '/mes'),
      TIPOS_H.filter(function (t) { return h.tem[t[0]]; }).map(function (t) {
        var extra = t[0] === 'consorcio' ? tr('· saldo a pagar aparece em Dívidas', '· the balance due shows in Debts', '· el saldo pendiente aparece en Deudas') : t[0] === 'iptu' && nImoveis ? '(' + nImoveis + (nImoveis === 1 ? tr(' imóvel', ' property', ' inmueble') : tr(' imóveis', ' properties', ' inmuebles')) + ')' : '';
        return it(t[0], nome(t[0], TIPOS_H), h.tipos[t[0]], extra);
      }).join('') || '<li class="small muted">' + esc(tr('Nenhum gasto de habitação nos últimos 12 meses.', 'No housing costs in the last 12 months.', 'Ningún gasto de vivienda en los últimos 12 meses.')) + '</li>');
    var linhasD = d.pessoas.map(function (p) {
      var o = d.por[p.id]; if (!o) return '';
      var subs = Object.keys(o.subs).filter(Boolean).map(function (s) { return s.toLowerCase() + ' ' + fmt(o.subs[s]); }).join(' · ');
      return '<li class="cu-det-item" data-tipo="' + esc(p.id) + '"><span><b>' + esc(Pessoas.rotulo ? Pessoas.rotulo(p) : p.nome) + '</b> <span class="t-sub">' + esc(subs) + '</span>' +
        (o.aConfirmar.length ? ' <span class="tag-conf">⚠ ' + esc(o.aConfirmar.length + tr(' a confirmar', ' to confirm', ' por confirmar')) + '</span>' : '') + '</span><b class="num">' + fmt(o.total) + tr('/mês', '/month', '/mes') + '</b></li>';
    }).join('') + (d.por[''] ? '<li class="cu-det-item" data-tipo="familia"><span><b>' + esc(tr('Da família (sem pessoa)', 'Family (no person)', 'De la familia (sin persona)')) + '</b> <span class="t-sub">' +
      esc(Object.keys(d.por[''].subs).filter(Boolean).map(function (s) { return s.toLowerCase() + ' ' + fmt(d.por[''].subs[s]); }).join(' · ')) + '</span>' +
      (d.por[''].aConfirmar.length ? ' <span class="tag-conf">⚠ ' + esc(d.por[''].aConfirmar.length + tr(' a confirmar', ' to confirm', ' por confirmar')) + '</span>' : '') + '</span><b class="num">' + fmt(d.por[''].total) + tr('/mês', '/month', '/mes') + '</b></li>' : '');
    out += bloco('dependentes', 'DEPENDENTES', tr('Dependentes', 'Dependants', 'Dependientes'), tr('por pessoa, por mês', 'per person, per month', 'por persona, por mes'),
      linhasD || '<li class="small muted">' + esc(tr('Nenhum gasto de dependentes.', 'No dependant costs.', 'Ningún gasto de dependientes.')) + '</li>');
    return out;
  }

  /* ---------- Gastos planejados (RN-36) ---------- */
  function imoveis() { return (ST.patrimonio_iliquido || []).filter(function (b) { return b.tipo === 'imovel'; }); }
  function palavras(t) { return N(t).split(' ').filter(function (w) { return w.length > 3 && ['iptu', 'apto', 'apartamento', 'casa', 'imovel', 'predio', 'parcela'].indexOf(w) < 0; }); }
  /* P-C6: o imóvel do IPTU — o que a pessoa escolheu, ou o nome do bem dentro do nome da conta (o mais parecido) */
  function imovelDoIptu(r) {
    var ims = imoveis(); if (!ims.length) return null;
    if (r.imovelId) return ims.filter(function (b) { return b.id === r.imovelId; })[0] || null;
    var nr = N(r.nome), melhor = null, pts = 0;
    ims.forEach(function (b) {
      var nb = N(b.nome); if (nb && nr.indexOf(nb) >= 0) { if (nb.length + 100 > pts) { melhor = b; pts = nb.length + 100; } return; }
      var p = palavras(b.nome).filter(function (w) { return nr.indexOf(w) >= 0; }).length; if (p > pts) { melhor = b; pts = p; }
    });
    return melhor;
  }
  /* o repasse da inquilina: o IPTU no demonstrativo do aluguel daquele imóvel, do mês passado ou deste */
  function repasse(b) {
    var fs = window.Aluguel && Aluguel.fichas ? Aluguel.fichas().filter(function (f) { return f.iptu > 0 && f.imovel && (N(f.imovel) === N(b.nome) || N(b.nome).indexOf(N(f.imovel)) >= 0 || N(f.imovel).indexOf(N(b.nome)) >= 0); }) : [];
    if (!fs.length) return null;
    var ult = fs[fs.length - 1].competencia, m = hoje().slice(0, 7);
    return { emDia: ult >= somaMes(m, -1), ate: ult };
  }
  API.impostos = function () {
    var ano = hoje().slice(0, 4), de = ano + '-01-01', ate = ano + '-12-31', out = [], total = 0;
    recs().filter(function (r) { return /iptu/i.test(r.sub || '') || /\biptu\b/i.test(r.nome || ''); }).forEach(function (r) {
      var oc = ocorr(r, de, ate), prox = ocorr(r, hoje(), mais(hoje(), 400))[0], b = imovelDoIptu(r);
      total += oc.reduce(function (s, o) { return s + (Number(o.valor) || 0); }, 0);
      out.push({ tipo: 'iptu', r: r, imovel: b, n: oc.length, prox: prox ? prox.data : '', valor: valorMes(r), repasse: b ? repasse(b) : null, semImovel: !b && imoveis().length > 0 });
    });
    recs().filter(function (r) { return /ipva/i.test(r.sub || '') || /\bipva\b/i.test(r.nome || ''); }).forEach(function (r) {
      var oc = ocorr(r, de, ate), vs = window.Veiculos && Veiculos.ativos ? Veiculos.ativos() : [];
      total += oc.reduce(function (s, o) { return s + (Number(o.valor) || 0); }, 0) || (r.regra === 'anual' ? valorMes(r) : 0);
      out.push({ tipo: 'ipva', r: r, veiculo: vs.length === 1 ? vs[0].apelido : '', valor: valorMes(r) });
    });
    return { itens: out, total: n2(total), ano: ano };
  };
  function htmlImpostos() {
    var im = API.impostos(); if (!im.itens.length) return '';
    return '<div class="card cu-impostos"><div class="card-head"><h3>🧾 ' + esc(tr('Impostos do ano', 'Taxes for the year', 'Impuestos del año')) + '</h3><b class="num cu-imp-total">' + esc(fmt(im.total) + tr(' no ano', ' in the year', ' en el año')) + '</b></div>' +
      im.itens.map(function (x) {
        if (x.tipo === 'iptu') {
          var nome = x.imovel ? x.imovel.nome : x.r.nome, sub = [x.n ? x.n + (x.n === 1 ? tr(' parcela', ' instalment', ' cuota') : tr(' parcelas', ' instalments', ' cuotas')) : '', x.prox ? tr('próxima ', 'next ', 'próxima ') + I18n.data(x.prox) : ''].filter(Boolean).join(' · ');
          var rep = x.repasse ? tr('a inquilina repassa todo mês · repasse: ', 'the tenant pays it back every month · repayment: ', 'la inquilina lo reembolsa cada mes · reembolso: ') + (x.repasse.emDia ? tr('em dia ✓', 'up to date ✓', 'al día ✓') : tr('atrasado ⚠', 'late ⚠', 'atrasado ⚠')) : '';
          return '<div class="cu-imposto" data-r="' + esc(x.r.id) + '"><span><b>' + esc('IPTU · ' + nome) + '</b><span class="t-sub">' + esc([sub, rep].filter(Boolean).join(' · ')) + '</span>' +
            (x.semImovel ? '<span class="t-sub">' + esc(tr('De qual imóvel é este IPTU? Responda no 📥.', 'Which property is this tax for? Answer in 📥.', '¿De qué inmueble es este impuesto? Responde en 📥.')) + '</span>' : '') + '</span>' +
            '<b class="num">' + fmt(x.valor) + tr('/mês', '/month', '/mes') + '</b></div>';
        }
        var ano = Number(hoje().slice(0, 4));
        return '<div class="cu-imposto" data-r="' + esc(x.r.id) + '"><span><b>' + esc('IPVA · ' + (x.veiculo || x.r.nome)) + '</b><span class="t-sub">' +
          esc(tr('cota única ou 3 parcelas · valor de ', 'single payment or 3 instalments · amount of ', 'pago único o 3 cuotas · importe de ') + (ano - 1) + tr(' + correção', ' + adjustment', ' + corrección')) + '</span></span><b class="num">' + fmt(x.valor) + '</b></div>';
      }).join('') + '</div>';
  }
  function hh(h) { return h ? ' ' + String(h).replace(':', 'h') : ''; }
  function htmlViagens() {
    var vs = window.Viagem ? Viagem.lista().filter(function (v) { return !casa() || (window.Escopo && Escopo.de('viagens', v) === 'casa'); }) : [], h0 = hoje();
    var evs = window.Previsao && Previsao.eventos ? Previsao.eventos().filter(function (e) { return !e.detectado && !vs.some(function (v) { return v.eventoId === e.id; }); }) : [];
    var linha = function (v, passada) {
      var r = Viagem.resumo(v);
      return '<button type="button" class="cu-viagem" data-acao="cu-acomp" data-k="v:' + esc(v.id) + '"><span><b>✈️ ' + esc(v.nome) + '</b><span class="t-sub">' +
        esc(dia(v.inicio) + hh(v.horaInicio) + ' → ' + dia(v.fim || v.inicio) + hh(v.horaFim) + (v.orcamento ? tr(' · orçamento ', ' · budget ', ' · presupuesto ') + fmt(v.orcamento) : '')) + '</span>' +
        (!passada ? '<span class="t-sub">' + esc(tr('tudo o que for gasto nesse período conta aqui', 'everything spent in this period counts here', 'todo lo gastado en ese período cuenta aquí')) + '</span>' : '') + '</span>' +
        '<span class="num">' + (passada ? fmt(r.total) : (v.inicio <= h0 ? fmt(r.total) + '<span class="t-sub">' + esc(tr('até agora', 'so far', 'hasta ahora')) + '</span>' : '<span class="t-sub">' + esc(tr('planejada', 'planned', 'planificada')) + '</span>')) + '</span></button>';
    };
    var ev = function (e) { return '<div class="cu-viagem cu-evento"><span><b>🧳 ' + esc(e.destino || tr('Evento', 'Event', 'Evento')) + '</b><span class="t-sub">' + esc(dia(e.de) + (e.ate && e.ate !== e.de ? ' → ' + dia(e.ate) : '')) + '</span></span><span class="t-sub">' + esc(e.de >= h0 ? tr('planejada', 'planned', 'planificada') : tr('passou', 'past', 'pasada')) + '</span></div>'; };
    var futuras = vs.filter(function (v) { return (v.fim || v.inicio) >= h0; }).sort(function (a, b) { return a.inicio < b.inicio ? -1 : 1; });
    var passadas = vs.filter(function (v) { return (v.fim || v.inicio) < h0; }).sort(function (a, b) { return a.inicio > b.inicio ? -1 : 1; });
    var totP = n2(passadas.reduce(function (s, v) { return s + Viagem.resumo(v).total; }, 0));
    return '<div class="card cu-viagens"><div class="card-head"><h3>🧳 ' + esc(tr('Viagens e eventos', 'Trips and events', 'Viajes y eventos')) + '</h3>' +
      '<button type="button" class="btn sm primary" data-acao="cu-viagem-nova">+ ' + esc(tr('Nova viagem', 'New trip', 'Nuevo viaje')) + '</button></div>' +
      futuras.map(function (v) { return linha(v, false); }).join('') + evs.filter(function (e) { return e.de >= h0; }).map(ev).join('') +
      (!futuras.length && !evs.some(function (e) { return e.de >= h0; }) ? '<p class="small muted">' + esc(tr('Nenhuma viagem marcada.', 'No trips planned.', 'Ningún viaje previsto.')) + '</p>' : '') +
      (passadas.length || evs.some(function (e) { return e.de < h0; }) ? '<details class="cu-passadas"><summary><span><b>' + esc(tr('Viagens passadas', 'Past trips', 'Viajes pasados') + ' (' + passadas.length + ')') + '</b><span class="t-sub">' +
        esc(tr('toque para ver quanto cada uma custou', 'tap to see what each one cost', 'toca para ver cuánto costó cada uno')) + '</span></span><b class="num">' + fmt(totP) + '</b></summary>' +
        passadas.map(function (v) { return linha(v, true); }).join('') + evs.filter(function (e) { return e.de < h0; }).map(ev).join('') + '</details>' : '') + '</div>';
  }
  function htmlMaterial() {
    var M = window.MaterialEscolar; if (!M) return '';
    var l = M.lista().slice().sort(function (a, b) { return (b.ano || 0) - (a.ano || 0); }), c = l[0];
    var corpo;
    if (c) {
      var r = M.resumo(c), prev = r.total || (r.anterior && r.anterior.total) || 0, fs = Object.keys(r.porFilho);
      corpo = '<p class="small" style="margin:0 0 6px">' + esc(c.nome + (prev ? ' · ' + (r.total ? tr('até agora ', 'so far ', 'hasta ahora ') : tr('previsto ', 'forecast ', 'previsto ')) + fmt(prev) : '')) + '</p>' +
        (fs.length ? '<p class="small muted" style="margin:0 0 6px">' + esc(fs.map(function (f) { return f + ' ' + fmt(r.porFilho[f]); }).join(' · ')) + '</p>' : '');
    } else corpo = '<p class="small muted" style="margin:0 0 6px">' + esc(tr('Crie o ano letivo para juntar o material de cada filho.', 'Create the school year to gather each child\'s supplies.', 'Crea el año escolar para juntar el material de cada hijo.')) + '</p>';
    return '<div class="card cu-material"><div class="card-head"><h3>📚 ' + esc(tr('Material escolar', 'School supplies', 'Material escolar')) + '</h3>' +
      '<button type="button" class="btn sm" data-acao="cu-acomp" data-k="m:material">' + esc(c ? tr('Acompanhar', 'Follow', 'Seguir') + ' ›' : tr('Abrir', 'Open', 'Abrir')) + '</button></div>' + corpo + '</div>';
  }
  function htmlPlanejados() {
    return htmlImpostos() + htmlViagens() +
      (MoneyModulos.html('planejados.parcelados', {}) || '<div class="card"><h3>💳 ' + esc(tr('Parcelados no cartão', 'Card instalments', 'Cuotas de la tarjeta')) + '</h3><p class="small muted" style="margin:0">' + esc(tr('Nenhuma compra parcelada no cartão por enquanto.', 'No card instalments for now.', 'Ninguna compra a plazos en la tarjeta por ahora.')) + '</p></div>') +
      htmlMaterial();
  }

  /* ---------- Acompanhamento (RN-37) ---------- */
  function barras(l, rotulo, sel, acima) {
    var mx = Math.max.apply(null, l.map(function (x) { return x.v; }).concat([1]));
    return '<div class="cu-barras" role="img" aria-label="' + esc(tr('Gráfico', 'Chart', 'Gráfico')) + '">' + l.map(function (x) {
      var pct = Math.max(2, Math.round(x.v / mx * 100));
      return '<button type="button" class="cu-barra' + (x.k === sel ? ' on' : '') + (acima && acima(x) ? ' cu-acima' : '') + '" data-acao="cu-mes" data-mes="' + esc(x.k) + '" title="' + esc(rotulo(x.k) + ' · ' + fmt(x.v)) + '" aria-label="' + esc(rotulo(x.k) + ' · ' + fmt(x.v)) + '">' +
        '<span class="cu-barra-v" style="height:' + pct + '%"></span><span class="cu-barra-r">' + esc(rotulo(x.k)) + '</span></button>';
    }).join('') + '</div>';
  }
  function curto(m) { return I18n.data(m + '-15', { semAno: true }).replace(/^\d+\W*/, ''); }
  function voltarBt(titulo) { return '<div class="cu-acomp-topo"><button type="button" class="btn sm" data-acao="cu-voltar">‹ ' + esc(tr('Voltar', 'Back', 'Volver')) + '</button><h2>' + titulo + '</h2></div>'; }
  function configGrupo(G) {
    var j = API.janela12(), subs = {};
    gastos(j.de, j.ate).filter(function (g) { return g.grupo === G; }).forEach(function (g) { subs[g.sub || ''] = 1; });
    recs().filter(function (r) { return r.grupo === G; }).forEach(function (r) { subs[r.sub || ''] = 1; });
    var cc = cfg().custosCat || {}, orc = window.OrcamentoMes ? OrcamentoMes.lista() : [];
    return '<div class="card cu-config"><div class="card-head"><h3>⚙ ' + esc(tr('Configurações deste custo', 'Settings for this cost', 'Ajustes de este gasto')) + '</h3></div>' +
      Object.keys(subs).filter(Boolean).sort().map(function (s) {
        var k = G + '|' + s, c = cc[k] || {}, o = orc.filter(function (x) { return x.id === k; })[0];
        return '<div class="cu-cfg-linha"><b>' + esc(s) + '</b>' +
          '<label class="linha-check"><input type="checkbox" data-cucfg="todoMes" data-cat="' + esc(k) + '"' + (c.todoMes ? ' checked' : '') + '> ' + esc(tr('Acontece todo mês', 'Happens every month', 'Ocurre cada mes')) + '</label>' +
          '<label class="linha-check"><input type="checkbox" data-cucfg="varia" data-cat="' + esc(k) + '"' + (c.varia ? ' checked' : '') + '> ' + esc(tr('Varia um pouco (o previsto usa a média dos últimos 6 meses)', 'Varies a little (the forecast uses the last 6 months\' average)', 'Varía un poco (lo previsto usa la media de los últimos 6 meses)')) + '</label>' +
          '<label class="cu-lim"><span class="small">' + esc(tr('Avisar se passar de', 'Warn if over', 'Avisar si pasa de')) + '</span><input type="text" inputmode="decimal" data-culim="' + esc(k) + '" value="' + esc(o ? String(o.limite).replace('.', ',') : '') + '" placeholder="R$"></label></div>';
      }).join('') + '</div>';
  }
  function acompGrupo(G) {
    var m = hoje().slice(0, 7), meses = [];
    if (E.faixa === 'ano') for (var k = 1; k <= +m.slice(5, 7); k++) meses.push(m.slice(0, 4) + '-' + ('0' + k).slice(-2));
    else if (E.faixa === 'tudo') {
      var pri = Gasto.todos().filter(function (g) { return g.grupo === G && custo(g); }).map(function (g) { return g.data.slice(0, 7); }).sort()[0] || m;
      for (var x = pri; x <= m && meses.length < 60; x = somaMes(x, 1)) meses.push(x);
    } else for (var i = 11; i >= 0; i--) meses.push(somaMes(m, -i));
    var porMes = {}; meses.forEach(function (k) { porMes[k] = []; });
    Gasto.todos().forEach(function (g) { if (g.grupo === G && custo(g) && porMes[g.data.slice(0, 7)]) porMes[g.data.slice(0, 7)].push(g); });
    var l = meses.map(function (k) { return { k: k, v: soma(porMes[k]) }; }), media = l.length ? l.reduce(function (s, x) { return s + x.v; }, 0) / l.length : 0;
    var acima = function (x) { return media > 0 && x.v > media * 1.25; };
    if (!E.mes || !porMes[E.mes]) E.mes = porMes[m].length ? m : (l.filter(function (x) { return x.v; }).map(function (x) { return x.k; }).pop() || m);
    /* a nota: o mês mais acima da média e o maior lançamento dele */
    var pior = l.filter(acima).sort(function (a, b) { return b.v - a.v; })[0], nota = '';
    if (pior) { var g0 = porMes[pior.k].slice().sort(function (a, b) { return b.valor - a.valor; })[0]; nota = mesRot(pior.k) + tr(' acima da média: ', ' above the average: ', ' por encima de la media: ') + (g0.descRobo || g0.desc || g0.sub) + ' (' + fmt(g0.valor) + ').'; }
    var fx = function (k, rot) { return '<button type="button" class="btn sm' + (E.faixa === k ? ' primary' : '') + '" data-acao="cu-faixa" data-v="' + k + '" aria-pressed="' + (E.faixa === k) + '">' + esc(rot) + '</button>'; };
    var G0 = GRUPOS[G] || {}, lanc = porMes[E.mes].slice().sort(function (a, b) { return a.data < b.data ? -1 : 1; });
    return '<div class="cu-acomp" data-k="g:' + esc(G) + '">' + voltarBt((G0.ico || '') + ' ' + esc(G0.nome || G)) +
      '<div class="card"><div class="seg" role="group" style="margin:0 0 10px">' + fx('12m', tr('Últimos 12 meses', 'Last 12 months', 'Últimos 12 meses')) + fx('ano', tr('Ano atual', 'This year', 'Año actual')) + fx('tudo', tr('Tudo', 'All', 'Todo')) + '</div>' +
      '<p class="small muted" style="margin:0 0 6px">' + esc(tr('Por mês · média ', 'Per month · average ', 'Por mes · media ') + fmt(n2(media))) + '</p>' + barras(l, curto, E.mes, acima) +
      (nota ? '<p class="small cu-nota">⚠ ' + esc(nota) + '</p>' : '') + '</div>' + configGrupo(G) +
      '<div class="card"><div class="card-head"><h3>' + esc(tr('Lançamentos de ', 'Entries of ', 'Movimientos de ') + mesRot(E.mes)) + '</h3><b class="num">' + fmt(soma(lanc)) + '</b></div><ul class="cu-lanc">' +
      (lanc.length ? lanc.map(function (g) { return '<li><span><b>' + esc(g.descRobo || g.desc || '') + '</b><span class="t-sub">' + esc(I18n.data(g.data) + ' · ' + (g.sub || '')) + '</span></span><span class="num">' + fmt(g.valor) + '</span></li>'; }).join('')
        : '<li class="small muted">' + esc(tr('Nada neste mês.', 'Nothing this month.', 'Nada este mes.')) + '</li>') + '</ul></div>' +
      (G === 'VEICULO' ? telaModulo('b-carro') : '') + '</div>';
  }
  function telaModulo(id) { var f = MoneyModulos.tela(id); return f ? '<div class="cu-tela-antiga">' + f() + '</div>' : ''; }
  function acompViagem(id) {
    var v = window.Viagem && Viagem.lista().filter(function (x) { return x.id === id; })[0];
    if (!v) { E.acomp = null; return ''; }
    var its = Viagem.itens(v), dias = [], d0 = v.inicio, d1 = v.fim || v.inicio;
    for (var d = d0; d <= d1 && dias.length < 60; d = mais(d, 1)) dias.push(d);
    var l = dias.map(function (k) { return { k: k, v: soma(its.filter(function (g) { return g.data === k; })) }; }), r = Viagem.resumo(v);
    return '<div class="cu-acomp" data-k="v:' + esc(id) + '">' + voltarBt('✈️ ' + esc(v.nome)) +
      '<div class="card"><p class="small muted" style="margin:0 0 6px">' + esc(tr('Por dia da viagem', 'Per day of the trip', 'Por día del viaje')) + '</p>' + barras(l, function (k) { return k.slice(8, 10); }, '', null) +
      '<p class="cu-vg-total"><b>' + esc(tr('Total ', 'Total ', 'Total ') + fmt(r.total)) + '</b>' + (r.orcamento ? ' · ' + esc(tr('orçamento ', 'budget ', 'presupuesto ') + fmt(r.orcamento) + ' · ' + (r.diferenca > 0 ? tr('passou ', 'over by ', 'pasó ') + fmt(r.diferenca) : tr('sobrou ', 'under by ', 'sobró ') + fmt(-r.diferenca))) : ' · ' + esc(tr('sem orçamento', 'no budget', 'sin presupuesto'))) + '</p></div>' +
      Viagem.html(id) + '</div>';
  }
  function acompMaterial() {
    var M = window.MaterialEscolar, c = M ? M.lista().slice().sort(function (a, b) { return (b.ano || 0) - (a.ano || 0); })[0] : null;
    var r = c ? M.resumo(c) : null, l = r ? Object.keys(r.porFilho).map(function (f) { return { k: f, v: r.porFilho[f] }; }) : [];
    return '<div class="cu-acomp" data-k="m:material">' + voltarBt('📚 ' + esc(tr('Material escolar', 'School supplies', 'Material escolar'))) +
      (l.length ? '<div class="card"><p class="small muted" style="margin:0 0 6px">' + esc(tr('Por filho', 'Per child', 'Por hijo')) + '</p>' + barras(l, function (k) { return k; }, '', null) + '</div>' : '') +
      telaModulo('b-material') + '</div>';
  }
  API.htmlAcomp = function () {
    var k = E.acomp || '';
    if (/^g:/.test(k)) return acompGrupo(k.slice(2));
    if (/^v:/.test(k)) return acompViagem(k.slice(2));
    if (k === 'm:material') return acompMaterial();
    E.acomp = null; return '';
  };

  /* ---------- as abas e as partes (index.html viewBCustos) ---------- */
  API.htmlAbas = function () {
    var a = API.aba(), b = function (k, longo, curtoR) { return '<button type="button" class="aba-c' + (a === k && !E.acomp ? ' on' : '') + '" data-acao="cu-aba" data-v="' + k + '" aria-pressed="' + (a === k) + '"><span class="cu-longo">' + esc(longo) + '</span><span class="cu-curto">' + esc(curtoR) + '</span></button>'; };
    return '<div class="abas-c cu-abas" role="group">' + b('gestao', tr('Gestão de gastos', 'Cost management', 'Gestión de gastos'), tr('Gestão', 'Management', 'Gestión')) +
      b('planejados', tr('Gastos planejados', 'Planned costs', 'Gastos planificados'), tr('Planejados', 'Planned', 'Planificados')) + b('detalhe', tr('Detalhamento', 'Breakdown', 'Detalle'), tr('Detalhamento', 'Breakdown', 'Detalle')) + '</div>';
  };
  API.htmlGestao = function () { return htmlPorCategoria() + (MoneyModulos.html('custos.contas', {}) || ''); };
  API.htmlPlanejados = htmlPlanejados;
  API.htmlDetalhe = htmlDetalhe;

  /* ---------- Nova viagem (RN-41) ---------- */
  function formViagem() {
    var f = function (rot, campo) { return '<label class="field"><span>' + esc(rot) + '</span>' + campo + '</label>'; };
    $('#genTitle').textContent = tr('Nova viagem ou evento', 'New trip or event', 'Nuevo viaje o evento');
    $('#genBody').innerHTML = Verter.html('<div class="cu-vg-form"><div class="grid g2">' +
      f(tr('Nome da viagem', 'Trip name', 'Nombre del viaje'), '<input id="cuVgNome" maxlength="80" placeholder="' + esc(tr('Ex.: Praia em janeiro', 'E.g.: Beach in January', 'Ej.: Playa en enero')) + '">') +
      f(tr('Orçamento (opcional)', 'Budget (optional)', 'Presupuesto (opcional)'), '<input id="cuVgOrc" inputmode="decimal" placeholder="R$">') +
      f(tr('Sai em (dia)', 'Leaves on (day)', 'Sale el (día)'), '<input id="cuVgSai" type="date">') + f(tr('às (hora)', 'at (time)', 'a las (hora)'), '<input id="cuVgSaiH" type="time" value="08:00">') +
      f(tr('Volta em (dia)', 'Back on (day)', 'Vuelve el (día)'), '<input id="cuVgVolta" type="date">') + f(tr('às (hora)', 'at (time)', 'a las (hora)'), '<input id="cuVgVoltaH" type="time" value="20:00">') + '</div>' +
      '<p class="small muted">' + esc(tr('Tudo o que for gasto entre a saída e a volta conta como gasto desta viagem: hotel, comida, passeios e combustível. Dá para tirar um lançamento da viagem depois.',
        'Everything spent between leaving and coming back counts as this trip\'s spending: hotel, food, tours and fuel. You can remove an entry from the trip later.',
        'Todo lo gastado entre la salida y la vuelta cuenta como gasto de este viaje: hotel, comida, paseos y combustible. Puedes quitar un movimiento del viaje después.')) + '</p>' +
      '<div class="f-actions"><button class="btn" data-close="genModal">' + esc(tr('Cancelar', 'Cancel', 'Cancelar')) + '</button><button class="btn primary" data-acao="cu-viagem-salvar">' + esc(tr('Salvar', 'Save', 'Guardar')) + '</button></div></div>');
    abrir('genModal');
  }
  function val(id) { var e = document.getElementById(id); return e ? String(e.value || '').trim() : ''; }
  function num(t) { var s = String(t || '').replace(/[^\d,.-]/g, ''); if (/,/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); return Number(s) || 0; }

  /* ---------- P-C6: "De qual imóvel é este IPTU?" no 📥 ---------- */
  function iptuSemImovel() { return casa() ? [] : API.impostos().itens.filter(function (x) { return x.tipo === 'iptu' && x.semImovel; }); }

  document.addEventListener('change', function (e) {
    var t = e.target; if (!t || !t.dataset) return;
    if (t.dataset.cucfg && t.dataset.cat) {   /* RN-28: as duas chaves por categoria */
      var cc = cfg().custosCat = Object.assign({}, cfg().custosCat), k = t.dataset.cat;
      cc[k] = Object.assign({}, cc[k]); cc[k][t.dataset.cucfg] = !!t.checked; Store.salvar(); return;
    }
    if (t.dataset.culim && window.OrcamentoMes) {   /* "Avisar se passar de" = o orçamento da categoria (um lugar só) */
      var p = t.dataset.culim.split('|'), v = num(t.value);
      if (v > 0) OrcamentoMes.salvar(p[0], p.slice(1).join('|'), v); else OrcamentoMes.tirar(t.dataset.culim);
      Store.salvar(); return;
    }
    if (t.dataset.cuimovel) { var r = Recorrente.achar(t.dataset.cuimovel); if (r && t.value) { r.imovelId = t.value; Store.salvar(); if (typeof render === 'function') render(); if (typeof abrirInbox === 'function' && document.querySelector('#genModal:not(.hidden)')) abrirInbox(); } }
  });

  MoneyModulos.registrar({
    id: 'custos', versao: '1.0.0', colecoes: [],
    pontos: {
      'inbox.grupos': function () {
        var l = iptuSemImovel(); if (!l.length) return [];
        var ims = imoveis();
        return [{ id: 'confirmar', n: l.length, html: l.map(function (x) {
          return '<li class="inb-item cu-iptu-q"><div><b>🏠 ' + esc(tr('De qual imóvel é este IPTU? ', 'Which property is this tax for? ', '¿De qué inmueble es este impuesto? ') + x.r.nome) + '</b><span class="t-sub">' + esc(fmt(x.valor) + tr('/mês', '/month', '/mes')) + '</span></div>' +
            '<span class="inb-acoes"><select data-cuimovel="' + esc(x.r.id) + '"><option value="">—</option>' + ims.map(function (b) { return '<option value="' + esc(b.id) + '">' + esc(b.nome) + '</option>'; }).join('') + '</select></span></li>';
        }).join('') }];
      }
    },
    acoes: {
      'cu-aba': function (el) { API.irAba(el.dataset.v); render(); },
      'cu-periodo': function (el) { API.periodo(el.dataset.v); render(); },
      'cu-acomp': function (el) { API.abrirAcomp(el.dataset.k); render(); window.scrollTo({ top: 0 }); },
      'cu-voltar': function () { API.voltar(); render(); },
      'cu-faixa': function (el) { E.faixa = el.dataset.v; E.mes = ''; render(); },
      'cu-mes': function (el) { if (/^g:/.test(E.acomp || '')) { E.mes = el.dataset.mes; render(); } },
      'cu-viagem-nova': function () { formViagem(); },
      'cu-viagem-salvar': function () {
        var nome = val('cuVgNome'), ini = val('cuVgSai'), fim = val('cuVgVolta') || ini;
        if (!nome || !/^\d{4}-\d{2}-\d{2}$/.test(ini)) return toast(tr('Diga o nome e o dia da saída.', 'Give the name and the leaving day.', 'Indica el nombre y el día de salida.'), 'warn');
        if (fim < ini) return toast(tr('A volta é antes da saída.', 'The return is before leaving.', 'La vuelta es antes de la salida.'), 'warn');
        var v = Viagem.salvar({ nome: nome, inicio: ini, fim: fim, horaInicio: val('cuVgSaiH'), horaFim: val('cuVgVoltaH'), orcamento: num(val('cuVgOrc')) });
        if (!v) return; Store.salvar(); fechar('genModal'); API.abrirAcomp('v:' + v.id, 'planejados'); render();
      }
    }
  });
  window.Custos = API;
})();

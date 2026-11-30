/* =====================================================================
   modulos/dividas.js — dívidas, consórcios e a fatura do cartão Porto (3.73)        1.3.1 · 30/Nov/2026 (3.152.1: a parcela no grupo da dívida — Habitação, Veículo ou Bancários —, nunca em "Sem grupo")
   1.3.0 · 29/Nov/2026 (3.152: o cartão também na parte Dívidas da Carteira; o texto "à parte, não descontadas")
   1.2.0 (3.151.1, dono: "por que não aparece a dívida do consórcio imobiliário?"): cada cota do EXTRATO do consórcio que o robô
   lê (modulos/consorcio.js) cria ou atualiza UMA dívida pela chave grupo+cota (doExtrato); o extrato mais recente manda sobre o
   31/12 da declaração e o CSV; a declaração e o CSV usam a mesma chave (porCota) e não duplicam. Contemplada ou não, é dívida
   (falta pagar); a etiqueta "contemplada"/"não contemplada" é só informação.
   ---------------------------------------------------------------------
   O QUE FAZ (pedido do dono, 13/Nov/2026)
     · Cadastro de dívidas: consórcio, financiamento ou outra. Cada uma tem saldo, % pago, parcela e, se quiser, o bem
       a que pertence (um item do "Sem liquidez": imóvel, carro…). Cada atualização de saldo fica no histórico.
     · Cartão "Dívidas" no Painel do InvestifyONE e no Painel do BudgetONE: uma barra por dívida (cheia = o que já foi
       pago, tracejada = o que falta), saldo, parcela e "quita em ~mm/aaaa (estimativa)", agrupadas por bem, total no topo.
     · O bem ligado mostra "valor − dívida = parte sua". O patrimônio total (patrimonioHoje, Fluxo, Painel do
       InvestifyONE) mostra o BRUTO e a dívida numa linha à parte, sem descontar (3.150.1, dono: "não tirar automático";
       de 3.73 a 3.150 ela era descontada).
     · Cada parcela paga reconhecida baixa o saldo em uma parcela (estimativa) até a próxima atualização: o lançamento ligado à dívida
       (g.dividaId), o lançamento de consórcio/financiamento com valor a ±3% da parcela, ou a linha da fatura Porto.
       Uma por mês. A parcela continua gasto fixo no orçamento, sem fluxo novo nem cor nova.
     · Importar posições de consórcio (CSV): grupo/cota, tipo, situação, % pago, % a pagar, saldo, parcela — com acento
       ou sem, nomes parecidos. Prévia; a mesma grupo+cota atualiza e soma ao histórico; depois dá para editar à mão.
     · Fatura do cartão Porto (XLSX "nacional" ou PDF com texto): lê as compras; "PORTO SEGURO CONSORCIO" vai para a cota
       de parcela mais parecida (±3%); empate ou nenhuma → "A confirmar", com a escolha na prévia. A fatura vira DETALHE do
       pagamento "PORTOSEG" que o robô trouxe do Itaú (sem gasto em dobro) e a diferença aparece.
     · Visão da casa: não vê nada disso (coleções do cofre reservado; o cartão nem aparece).
   API (window.Dividas)
     lista() · estado(d) → {saldo, pctPago, estimado, quitaEm, pagas} · total() · emMes('AAAA-MM') · doBem(id)
     salvar(dados, id) → d · num(t) · lerCsv(tabela) → [linha] · aplicarCsv(linhas)
     lerPortoTabela(tabela, nome) · lerPortoTexto(texto, nome) → fatura · consorcios(f) · pagamentoDe(f) · aplicarFatura(f)
   DADOS (no money_docs, cofre RESERVADO: Escopo.de devolve 'reservado' para coleção que não é da casa)
     Store.estado.dividas = [{id, nome, tipo: 'consorcio'|'financiamento'|'outro', instituicao, grupo, cota, contrato, bemRef,
       pctPago, saldo, parcela, diaVenc, formaPgto, contemplada, seguro ('sim'|'nao'|'', 1.1.0), atualizadoEm, historico: [{data, saldo, pctPago, fonte}],
       pagas: [{mes, data, valor, fonte: 'fatura', fatura}]}]
     Store.estado.faturas_cartao = [{id, cartao: 'porto', venc, final, total, totalArquivo, itens: [{data, desc, valor}],
       pagIds: [id], pago, dif, em}]
     no lançamento: g.faturaId (o pagamento detalhado) · g.dividaId (parcela ligada à mão)
   PONTOS QUE USA
     investify.painel · budget.painel · iliquido.valor (a nota "parte sua") · lancamento.linha (selo 🧾)
   ===================================================================== */
(function () {
  'use strict';
  var COL = 'dividas', FCOL = 'faturas_cartao';
  var TIPOS = { consorcio: ['Consórcio', 'Consortium'], financiamento: ['Financiamento', 'Financing'], outro: ['Outra dívida', 'Other debt'] };
  function pt() { return typeof I18n === 'undefined' || I18n.atual === 'pt'; }
  function tr(a, b, c) { return pt() ? a : (c != null && I18n.atual === 'es' ? c : b); }
  function lista() { return (ST[COL] = Array.isArray(ST[COL]) ? ST[COL] : []); }
  function faturas() { return (ST[FCOL] = Array.isArray(ST[FCOL]) ? ST[FCOL] : []); }
  function casa() { return !!(window.Escopo && Escopo.soCasa && Escopo.soCasa()); }
  function hoje() { return API._hoje || hojeISO(); }
  function N(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9%]+/g, ' ').trim(); }
  function n2(v) { return Math.round((Number(v) || 0) * 100) / 100; }
  function num(v) {
    if (typeof v === 'number') return v;
    var s = String(v == null ? '' : v).replace(/R\$|%|\s/gi, ''), neg = /^-|-$|^\(.*\)$/.test(s);
    s = s.replace(/[()\-]/g, '');
    if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.');
    else if ((s.match(/\./g) || []).length > 1) s = s.replace(/\./g, '');
    var n = parseFloat(s); return isNaN(n) ? null : (neg ? -n : n);
  }
  function mesMais(iso, n) { var a = Number(iso.slice(0, 4)), m = Number(iso.slice(5, 7)) - 1 + n; a += Math.floor(m / 12); m = ((m % 12) + 12) % 12; return a + '-' + ('0' + (m + 1)).slice(-2); }
  function mmaaaa(mes) { return mes.slice(5, 7) + '/' + mes.slice(0, 4); }
  function novoId(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function bens() { return (ST.patrimonio_iliquido || []).filter(function (x) { return x.tipo !== 'fgts'; }); }
  function bemDe(id) { return id ? bens().filter(function (b) { return b.id === id; })[0] || null : null; }
  function grupoCota(d) { return [d.grupo, d.cota].filter(Boolean).join('/'); }
  /* 1.2.0: a chave da cota sem zeros à esquerda nem espaços ("001234"/"056" = "1234"/"56") */
  function chave(g, c) { var z = function (t) { return N(t).replace(/\s+/g, '').replace(/^0+(?=\d)/, ''); }; return g ? z(g) + '/' + z(c) : ''; }
  /* 1.3.1 (3.152.1, chat principal: "Parcelas de dívidas" caía em "❔ Sem grupo" no Fluxo → Por categoria): o grupo da parcela pelo
     tipo da dívida — consórcio ou financiamento de imóvel → Habitação, de veículo → Veículo (o bem ligado, o tipo da cota no extrato
     ou o nome); "outra" (ou sem como saber) no grupo dos pagamentos dela; sem nenhum, Bancários. Nunca 'OUTROS' (o "Sem grupo"). */
  function grupoDaDivida(d, ult) {
    var b = bemDe(d.bemRef), c = d.tipo === 'consorcio' && window.Consorcio && Consorcio.cotas ? Consorcio.cotas().filter(function (x) { return chave(x.grupo, x.cota) === chave(d.grupo, d.cota); })[0] : null;
    var t = b ? b.tipo : (c ? c.tipo : ''), txt = N([d.nome, c ? c.bem : ''].join(' '));
    if (d.tipo !== 'outro') {
      if (t === 'imovel' || (!t && /imovel|casa|apartamento|apto|terreno|habitac/.test(txt))) return 'HABITACAO';
      if (t === 'carro' || t === 'auto' || (!t && /\bauto|veiculo|carro|moto/.test(txt))) return 'VEICULO';
    }
    var g = ult && ult.grupo;
    return g && g !== 'OUTROS' && typeof GRUPOS !== 'undefined' && GRUPOS[g] && GRUPOS[g].fluxo === 'saida' ? g : 'BANCARIOS';
  }
  function dataIsoBr(t) { var m = /^(\d{2})\/(\d{2})\/(\d{4})/.exec(String(t || '')); return m ? m[3] + '-' + m[2] + '-' + m[1] : (/^\d{4}-\d{2}-\d{2}/.test(String(t || '')) ? String(t).slice(0, 10) : ''); }

  /* 1.3.0 (3.152): as dívidas com saldo (guardadas por um instante: o previsto pergunta isto para cada lançamento) */
  var cacheA = null;
  function ativas() {
    var k = lista().length + '|' + (ST.gastos || []).length + '|' + hoje();
    if (cacheA && cacheA.k === k && Date.now() - cacheA.t < 1500) return cacheA.l;
    var l = lista().filter(function (d) { return API.estado(d).saldo > 0; });
    cacheA = { k: k, t: Date.now(), l: l }; return l;
  }
  /* ---------- o saldo de hoje: a última atualização menos as parcelas reconhecidas depois dela ---------- */
  function base(d) {
    var h = (d.historico || []).slice().sort(function (a, b) { return a.data < b.data ? -1 : 1; });
    return h.length ? h[h.length - 1] : { data: d.atualizadoEm || '', saldo: Number(d.saldo) || 0, pctPago: Number(d.pctPago) || 0 };
  }
  function ehParcela(d, g) {
    if (!g || g.fluxo === 'entrada') return false;
    if (g.dividaId) return g.dividaId === d.id;
    var p = Number(d.parcela) || 0, v = Number(g.valor) || 0, x = N(g.desc);
    if (!(p > 0) || Math.abs(v - p) > p * 0.03) return false;
    if (d.tipo === 'consorcio') return /consorc/.test(x);
    if (d.tipo === 'financiamento') return /financ/.test(x) || (!!d.instituicao && x.indexOf(N(d.instituicao)) >= 0);
    return false;
  }
  function pagasDepois(d) {
    var b = base(d), desde = String(b.data || '').slice(0, 7), por = {};
    (d.pagas || []).forEach(function (p) { if (p.mes > desde) por[p.mes] = por[p.mes] || { mes: p.mes, valor: Number(p.valor) || 0, fonte: 'fatura' }; });
    (ST.gastos || []).forEach(function (g) {
      var m = String(g.data || '').slice(0, 7);
      if (m > desde && m <= hoje().slice(0, 7) && !por[m] && ehParcela(d, g)) por[m] = { mes: m, valor: Number(g.valor) || 0, fonte: 'lancamento' };
    });
    return Object.keys(por).sort().map(function (k) { return por[k]; });
  }

  var API = {
    _hoje: null,
    TIPOS: TIPOS,
    num: num,
    lista: lista,
    faturas: faturas,
    estado: function (d) {
      var b = base(d), pagas = pagasDepois(d), pago = pagas.reduce(function (s, p) { return s + (Number(d.parcela) || p.valor); }, 0);   /* uma parcela a menos por mês pago */
      var s0 = Number(b.saldo) || 0, pct0 = Math.min(100, Math.max(0, Number(b.pctPago) || 0));
      var saldo = n2(Math.max(0, s0 - pago)), total = pct0 < 100 ? s0 / (1 - pct0 / 100) : s0;
      var pct = total > 0 ? Math.min(100, (1 - saldo / total) * 100) : pct0, parc = Number(d.parcela) || 0;
      return { saldo: saldo, pctPago: Math.round(pct * 10) / 10, estimado: pagas.length > 0, pagas: pagas, desde: b.data,
        quitaEm: parc > 0 && saldo > 0 ? mesMais(hoje(), Math.ceil(saldo / parc)) : null };
    },
    total: function () { return casa() ? 0 : n2(lista().reduce(function (s, d) { return s + API.estado(d).saldo; }, 0)); },
    /* a dívida no fim de um mês passado (para o patrimônio mês a mês): a última atualização até lá; antes da primeira, a primeira */
    emMes: function (mes) {
      if (casa()) return 0;
      return n2(lista().reduce(function (s, d) {
        var h = (d.historico || []).slice().sort(function (a, b) { return a.data < b.data ? -1 : 1; });
        if (!h.length) return s + (Number(d.saldo) || 0);
        var x = h.filter(function (e) { return String(e.data).slice(0, 7) <= mes; }).pop() || h[0];
        return s + (Number(x.saldo) || 0);
      }, 0));
    },
    doBem: function (id) { return lista().filter(function (d) { return d.bemRef === id; }); },
    /* ---------- 1.3.0 (3.152, ficha carteira RN-7c e RN-7d): a parcela do consórcio é "quase fixa" ----------
       a previsão usa a parcela MAIS RECENTE vista de cada cota (fatura, extrato ou lançamento): até 3% de diferença o app troca
       sozinho; mais de 3%, pergunta no 📥; sem dado novo há mais de 6 meses, pergunta se continua. Devolve quantas trocou. */
    parcelaQuaseFixa: function () {
      if (casa()) return 0;
      var n = 0;
      ativas().forEach(function (d) {
        if (d.tipo !== 'consorcio') return;
        var v = API.parcelasVistas(d), u = v[v.length - 1], p0 = Number(d.parcela) || 0;
        if (!u || !(p0 > 0) || u.valor === p0 || u.mes <= (d.parcelaEm || '')) return;
        if (Math.abs(u.valor - p0) <= p0 * 0.03) { d.parcela = n2(u.valor); d.parcelaEm = u.mes; n++; }
      });
      return n;
    },
    perguntasParcela: function () {
      if (casa()) return [];
      var out = [], seis = mesMais(hoje(), -6);
      ativas().forEach(function (d) {
        if (d.tipo !== 'consorcio') return;
        var v = API.parcelasVistas(d), u = v[v.length - 1], p0 = Number(d.parcela) || 0; if (!(p0 > 0)) return;
        if (u && u.mes > (d.parcelaEm || '') && Math.abs(u.valor - p0) > p0 * 0.03 && d.parcelaResp !== u.mes + '|' + u.valor) out.push({ tipo: 'mudou', d: d, antes: p0, novo: u.valor, mes: u.mes, fonte: u.fonte });
        else {
          var ref = [u ? u.mes : '', String(d.atualizadoEm || '').slice(0, 7), String(d.parcelaConfirmadaEm || '').slice(0, 7)].sort().pop();
          if (ref && ref < seis) out.push({ tipo: 'continua', d: d, antes: p0, mes: ref });
        }
      });
      return out;
    },

    /* ---------- 1.3.0 (3.152, ficha carteira RN-7, RN-7a, RN-7e): as parcelas na projeção ---------- */
    /* o pagamento é parcela de alguma dívida? (sai da média do grupo dele na projeção, porque entra na linha das dívidas) */
    ehParcelaDeAlguma: function (g) { return !casa() && ativas().some(function (d) { return ehParcela(d, g); }); },
    /* RN-7b: a parcela de cada dívida como CONTA CERTA no previsto do mês (Painel do BudgetONE: Projeção do mês e Próximos meses),
       até o mês em que acaba; a que já chegou pelo valor real. Se já existe conta fixa para a dívida (ligada, ou do mesmo tipo com a
       parcela a ±3%), vale a conta fixa: uma vez só. → [{grupo, sub, nome, data, valor, real}] (o formato do Previsao) */
    doMes: function (mes) {
      if (casa()) return [];
      var fixas = typeof Recorrente !== 'undefined' && Recorrente.todos ? Recorrente.todos() : [], out = [];
      ativas().forEach(function (d) {
        var e = API.estado(d), parc = Number(d.parcela) || 0; if (!(parc > 0) || !e.quitaEm || mes > e.quitaEm || mes < hoje().slice(0, 7)) return;
        var temFixa = fixas.some(function (r) { return r.ativo !== false && (r.dividaId === d.id || (Math.abs((Number(r.valor) || 0) - parc) <= parc * 0.03 && ehParcela(d, { valor: parc, desc: [r.nome, r.sub].join(' '), fluxo: 'saida' }))); });
        if (temFixa) return;
        var gs = (ST.gastos || []).filter(function (g) { return ehParcela(d, g); }).sort(function (a, b) { return String(a.data).localeCompare(String(b.data)); });
        var ult = gs[gs.length - 1] || null, noMes = gs.filter(function (g) { return String(g.data).slice(0, 7) === mes; })[0];
        var dia = Number(d.diaVenc) || (ult ? Number(String(ult.data).slice(8, 10)) : 10), fimMes = new Date(Number(mes.slice(0, 4)), Number(mes.slice(5, 7)), 0).getDate();
        var gr = grupoDaDivida(d, ult);
        out.push({ grupo: gr, sub: ult && ult.grupo === gr && ult.sub ? ult.sub : tr('Parcelas de dívidas', 'Debt instalments', 'Cuotas de deudas'), nome: '💳 ' + d.nome,
          data: noMes ? noMes.data : mes + '-' + ('0' + Math.min(dia, fimMes)).slice(-2), valor: n2(parc), real: noMes ? n2(noMes.valor) : null, divida: d.id });
      });
      return out;
    },
    /* as parcelas vistas de uma dívida, mês a mês: a fatura Porto, o extrato do consórcio e os lançamentos reconhecidos */
    parcelasVistas: function (d) {
      var por = {};
      (d.pagas || []).forEach(function (p) { if (p.mes && Number(p.valor) > 0) por[p.mes] = { mes: p.mes, valor: Number(p.valor), fonte: 'fatura' }; });
      if (d.tipo === 'consorcio' && window.Consorcio && Consorcio.cotas) Consorcio.cotas().forEach(function (c) {
        if (chave(c.grupo, c.cota) !== chave(d.grupo, d.cota)) return;
        (c.parcelas || []).forEach(function (p) { var m = String(p.data || '').slice(0, 7); if (m && Number(p.valor) > 0) por[m] = { mes: m, valor: Number(p.valor), fonte: 'extrato' }; });
      });
      (ST.gastos || []).forEach(function (g) { var m = String(g.data || '').slice(0, 7); if (m && !por[m] && ehParcela(d, g)) por[m] = { mes: m, valor: Number(g.valor) || 0, fonte: 'lancamento' }; });
      return Object.keys(por).sort().map(function (k) { return por[k]; });
    },
    /* RN-7e: a correção anual da parcela → {taxa (fração ao ano), fonte: 'pessoa'|'historico'|'ipca'|'fixa'}.
       1) a que a pessoa escreveu; 2) consórcio: o reajuste visto na própria cota (12 meses ou mais entre a primeira e a última parcela vista);
       3) consórcio sem histórico: o IPCA cheio da projeção; 4) financiamento e outras: fixa no contrato. */
    reajuste: function (d, ipca) {
      if (d.reajusteAno != null && isFinite(Number(d.reajusteAno))) return { taxa: Number(d.reajusteAno) / 100, fonte: 'pessoa' };
      if (d.tipo !== 'consorcio') return { taxa: 0, fonte: 'fixa' };
      var v = API.parcelasVistas(d), a = v[0], b = v[v.length - 1];
      var meses = a && b ? (Number(b.mes.slice(0, 4)) - Number(a.mes.slice(0, 4))) * 12 + Number(b.mes.slice(5, 7)) - Number(a.mes.slice(5, 7)) : 0;
      if (meses >= 12 && a.valor > 0 && b.valor > 0) return { taxa: Math.pow(b.valor / a.valor, 12 / meses) - 1, fonte: 'historico' };
      return { taxa: Number(ipca) || 0, fonte: 'ipca' };
    },
    /* RN-7: a média por mês das parcelas em cada ano: k = 0 é o ano de hoje (o que já foi pago este ano + as que faltam até dezembro),
       k ≥ 1 é o ano de hoje + k; só até o mês em que a dívida acaba (quitaEm); a correção anual a partir do ano que vem.
       → {hoje (por mês), ano: [k → por mês], itens: [{id, nome, parcela, quitaEm, taxa, fonte}]} */
    projecao: function (anos, ipca) {
      var h = hoje(), ano0 = Number(h.slice(0, 4)), mes0 = Number(h.slice(5, 7)), out = { hoje: 0, ano: [], itens: [] };
      for (var k = 0; k <= anos; k++) out.ano.push(0);
      if (casa()) return out;
      lista().forEach(function (d) {
        var e = API.estado(d), parc = Number(d.parcela) || 0; if (!(parc > 0) || !(e.saldo > 0) || !e.quitaEm) return;
        var rj = API.reajuste(d, ipca), qa = Number(e.quitaEm.slice(0, 4)), qm = Number(e.quitaEm.slice(5, 7));
        out.hoje += parc;
        var it = { id: d.id, nome: d.nome, parcela: parc, hoje: parc, quitaEm: e.quitaEm, taxa: rj.taxa, fonte: rj.fonte, ano: [] };   /* 3.152: cada dívida com os seus anos (a linha abre) */
        out.itens.push(it);
        var vistas = API.parcelasVistas(d), pagaEsteMes = vistas.some(function (p) { return p.mes === h.slice(0, 7); });
        var jaEsteAno = vistas.filter(function (p) { return p.mes.slice(0, 4) === String(ano0) && p.mes <= h.slice(0, 7); }).reduce(function (s, p) { return s + p.valor; }, 0);
        for (var k = 0; k <= anos; k++) {
          /* este ano: o que já foi pago + a do mês de hoje (se ainda não veio) e as seguintes até dezembro */
          var Y = ano0 + k, de = k === 0 ? (pagaEsteMes ? mes0 + 1 : mes0) : 1, ate = Y < qa ? 12 : (Y === qa ? qm : 0), n = Math.max(0, ate - de + 1);
          var vk = ((k === 0 ? jaEsteAno : 0) + n * parc * Math.pow(1 + rj.taxa, k)) / 12;
          out.ano[k] += vk; it.ano.push(n2(vk));
        }
      });
      out.hoje = n2(out.hoje); out.ano = out.ano.map(n2);
      return out;
    },
    /* 1.2.0: a dívida de uma cota (grupo+cota), venha de onde vier */
    porCota: function (g, c) { var k = chave(g, c); return k ? lista().filter(function (d) { return chave(d.grupo, d.cota) === k; })[0] || null : null; },
    /* 1.2.0: o extrato do consórcio → a dívida (uma por cota). A data é a do último pagamento do extrato (ou a do e-mail);
       só atualiza quando é mais nova que a última atualização. Devolve quantas mudaram. */
    doExtrato: function () {
      if (casa() || !window.Consorcio || !Consorcio.cotas) return 0;
      var n = 0, comps = window.Comprovantes ? Comprovantes.lista() : [];
      Consorcio.cotas().forEach(function (c) {
        if (!c.grupo || c.falta == null) return;
        var x = comps.filter(function (y) { return y.id === c.id; })[0] || {}, f = (x.ficha && x.ficha.consorcio) || {};
        var ult = c.parcelas.map(function (p) { return p.data; }).filter(Boolean).sort().pop() || '';
        var data = ult || dataIsoBr(x.data) || String(x.recebidoEm || '').slice(0, 10) || hoje();
        var d = API.porCota(c.grupo, c.cota), b = d ? base(d) : null;
        if (d && b && String(b.data || '') > data) return;   /* já tem um valor mais novo */
        var sit = N(f.situacao || f.status || ''), cont = f.contemplada != null ? !!f.contemplada : (/contempl/.test(sit) ? !/nao contempl/.test(sit) : (d ? d.contemplada : false));
        var dados = Object.assign({}, d || { nome: tr('Consórcio ', 'Consortium ', 'Consorcio ') + (c.tipo === 'auto' ? tr('auto ', 'car ', 'auto ') : tr('imóvel ', 'property ', 'inmueble ')) + c.grupo + '/' + c.cota, tipo: 'consorcio', instituicao: 'Porto Seguro Consórcio' },
          { grupo: c.grupo, cota: c.cota, saldo: c.falta, pctPago: c.pct != null ? n2(c.pct) : (d ? d.pctPago : 0), parcela: c.atual != null ? c.atual : (d ? d.parcela : 0), contemplada: cont, atualizadoEm: data });
        if (d && b && b.data === data && Number(b.saldo) === n2(c.falta) && d.fonteCota === c.id) return;
        var dv = API.salvar(dados, d && d.id, 'extrato'); dv.fonteCota = c.id; if (f.contemplada != null || sit) dv.contempladaSabida = true; dv.escopo = 'reservado'; n++;
      });
      return n;
    },
    arruma: function (x) {
      var o = { nome: String(x.nome || '').trim().slice(0, 80), tipo: TIPOS[x.tipo] ? x.tipo : 'outro', instituicao: String(x.instituicao || '').trim().slice(0, 80),
        grupo: String(x.grupo || '').trim().slice(0, 20), cota: String(x.cota || '').trim().slice(0, 20), contrato: String(x.contrato || '').trim().slice(0, 40),
        bemRef: x.bemRef || '', pctPago: Math.min(100, Math.max(0, num(x.pctPago) || 0)), saldo: n2(Math.abs(num(x.saldo) || 0)),
        parcela: n2(Math.abs(num(x.parcela) || 0)), diaVenc: Math.min(31, Math.max(0, parseInt(x.diaVenc, 10) || 0)) || '',
        formaPgto: String(x.formaPgto || '').trim().slice(0, 40), contemplada: !!x.contemplada,
        seguro: x.seguro === 'sim' || x.seguro === 'nao' ? x.seguro : '',   /* 1.1.0 (3.150, #18 do dono): seguro que quita no falecimento (só informação) */
        atualizadoEm: /^\d{4}-\d{2}-\d{2}$/.test(String(x.atualizadoEm || '')) ? x.atualizadoEm : hoje() };
      /* 1.3.0 (3.152, RN-7e): a correção anual da parcela que a pessoa escreveu (vazio = o app estima); só quando vem do formulário */
      if (Object.prototype.hasOwnProperty.call(x, 'reajusteAno')) { var rj = String(x.reajusteAno).trim() === '' ? null : num(x.reajusteAno); o.reajusteAno = rj == null ? null : Math.max(-50, Math.min(100, rj)); }
      if (!o.nome) o.nome = o.tipo === 'consorcio' && grupoCota(o) ? tr('Consórcio ', 'Consortium ') + grupoCota(o) : '';
      if (!o.nome) throw new Error(tr('falta o nome', 'missing name'));
      return o;
    },
    /* guarda; saldo ou % pago diferente da última vez → entra no histórico */
    salvar: function (dados, id, fonte) {
      var o = API.arruma(dados), d = id ? lista().filter(function (x) { return x.id === id; })[0] : null;
      if (!d) { d = { id: novoId('dv'), historico: [], pagas: [] }; lista().push(d); }
      var b = (d.historico || []).length ? base(d) : null;
      Object.assign(d, o); d.historico = d.historico || [];
      if (!b || b.saldo !== o.saldo || b.pctPago !== o.pctPago || b.data !== o.atualizadoEm) {
        d.historico = d.historico.filter(function (h) { return h.data !== o.atualizadoEm; });
        d.historico.push({ data: o.atualizadoEm, saldo: o.saldo, pctPago: o.pctPago, fonte: fonte || 'manual' });
      }
      return d;
    },

    /* ---------- CSV de posições de consórcio ---------- */
    lerCsv: function (tab) {
      var t = (tab || []).filter(function (l) { return l && l.some(function (c) { return String(c || '').trim(); }); });
      if (t.length < 2) return [];
      var cab = t[0].map(N), col = function (rx) { for (var i = 0; i < cab.length; i++) if (rx.test(cab[i])) return i; return -1; };
      var c = { gc: col(/^grupo ?(e )?cota$|^grupo cota$/), g: col(/^grupo$/), q: col(/^cota$/), tipo: col(/^tipo|^bem|^produto/), sit: col(/situac|status/),
        pp: col(/(pct|%|perc).*pag|^pago|amortiz/), pf: col(/(pct|%|perc).*(falta|a pagar|restant|pagar)/), saldo: col(/saldo|devedor/), parc: col(/parcela|prestac/) };
      if (c.pp >= 0 && c.pp === c.pf) c.pp = -1;
      if (c.gc < 0 && c.g < 0) return [];
      return t.slice(1).map(function (l) {
        var v = function (i) { return i >= 0 ? String(l[i] == null ? '' : l[i]).trim() : ''; };
        var g = v(c.g), q = v(c.q);
        if (c.gc >= 0) { var p = v(c.gc).split(/\s*[\/\-]\s*/); g = p[0] || ''; q = p[1] || ''; }
        if (!g) return null;
        var pp = num(v(c.pp)), pf = num(v(c.pf)), sit = v(c.sit);
        if (pp == null && pf != null) pp = 100 - pf;
        var x = { grupo: g, cota: q, tipo: 'consorcio', bem: v(c.tipo), situacao: sit, pctPago: pp == null ? 0 : n2(pp), saldo: n2(num(v(c.saldo)) || 0),
          parcela: n2(num(v(c.parc)) || 0), contemplada: /contempl/.test(N(sit)) && !/nao contempl/.test(N(sit)) };
        x.existente = API.porCota(g, q);   /* 1.2.0: a mesma chave do extrato e da declaração */
        x.marcada = true;
        return x;
      }).filter(Boolean);
    },
    aplicarCsv: function (linhas, data) {
      var n = 0;
      (linhas || []).filter(function (x) { return x.marcada; }).forEach(function (x) {
        var d = x.existente;
        var dados = Object.assign({}, d || { nome: tr('Consórcio ', 'Consortium ') + (x.bem ? x.bem + ' ' : '') + x.grupo + '/' + x.cota, tipo: 'consorcio', instituicao: 'Porto Seguro Consórcio' },
          { grupo: x.grupo, cota: x.cota, pctPago: x.pctPago, saldo: x.saldo, parcela: x.parcela || (d && d.parcela) || 0, contemplada: x.contemplada, atualizadoEm: data || hoje() });
        API.salvar(dados, d && d.id, 'csv'); n++;
      });
      return n;
    },

    /* ---------- a fatura do cartão Porto ---------- */
    vencDoNome: function (nome) { var m = String(nome || '').match(/(\d{4})-(\d{2})-(\d{2})/); return m ? m[1] + '-' + m[2] + '-' + m[3] : ''; },
    dataItem: function (t, venc) {
      var s = String(t || '').trim();
      if (/^\d{5}(\.\d+)?$/.test(s)) return new Date(Math.round((Number(s) - 25569) * 864e5)).toISOString().slice(0, 10);   /* data do Excel */
      var m = s.match(/^(\d{2})\/(\d{2})(?:\/(\d{2,4}))?$/); if (!m) return '';
      var a = m[3] ? (m[3].length === 2 ? '20' + m[3] : m[3]) : '';
      if (!a) { var va = Number((venc || hoje()).slice(0, 4)), vm = Number((venc || hoje()).slice(5, 7)); a = String(Number(m[2]) > vm ? va - 1 : va); }
      return a + '-' + m[2] + '-' + m[1];
    },
    fechar: function (f) {
      f.itens = f.itens.filter(function (i) { return i.data && i.desc; });
      f.total = n2(f.itens.filter(function (i) { return !i.pagamento; }).reduce(function (s, i) { return s + i.valor; }, 0));
      f.id = 'porto-' + (f.venc || hoje()); f.cartao = 'porto';
      return f;
    },
    /* XLSX, aba "nacional": linha 1 cabeçalhos ['', '', 'Crédito', 'Débito', 'Total', 'Cartão']; linha 2 titular e final;
       depois [DD/MM, descrição, crédito, débito]; PAGAMENTO é crédito; a última é TOTAL */
    lerPortoTabela: function (tab, nome, venc) {
      var f = { venc: venc || API.vencDoNome(nome), final: '', itens: [], totalArquivo: null };
      (tab || []).forEach(function (l, i) {
        l = l || []; var a = String(l[0] || '').trim(), desc = String(l[1] || '').trim();
        if (i < 3 && !f.final) { var fm = l.map(String).join(' ').match(/(\d{4})\s*$/); if (fm && !/^\d{2}\/\d{2}/.test(a)) f.final = fm[1]; }
        if (/^total$/i.test(a) || /^total$/i.test(desc)) { var tt = num(l[4]); f.totalArquivo = tt != null ? n2(tt) : n2((num(l[3]) || 0) - (num(l[2]) || 0)); return; }
        var data = API.dataItem(a, f.venc); if (!data || !desc) return;
        var cr = Math.abs(num(l[2]) || 0), db = Math.abs(num(l[3]) || 0);
        f.itens.push({ data: data, desc: desc, valor: n2(db - cr), pagamento: /pagamento/i.test(desc) });
      });
      return API.fechar(f);
    },
    /* PDF com texto: linhas "DD/MM DESCRIÇÃO 1.234,56" (crédito com sinal de menos) */
    lerPortoTexto: function (texto, nome, venc) {
      var t = String(texto || ''), vm = t.match(/vencimento[^0-9]{0,20}(\d{2})\/(\d{2})\/(\d{4})/i);
      var f = { venc: venc || API.vencDoNome(nome) || (vm ? vm[3] + '-' + vm[2] + '-' + vm[1] : ''), final: '', itens: [], totalArquivo: null };
      var fm = t.match(/final\s*(\d{4})/i); if (fm) f.final = fm[1];
      var tm = t.match(/total (?:desta |da )?fatura[^0-9\-]{0,20}(-?[\d.]+,\d{2})/i); if (tm) f.totalArquivo = n2(num(tm[1]));
      t.split(/\r?\n/).forEach(function (l) {
        var m = l.trim().match(/^(\d{2}\/\d{2})\s+(.+?)\s+(-\s?)?(?:R\$\s?)?([\d.]+,\d{2})\s*(-)?$/); if (!m) return;
        var v = num(m[4]), cred = !!(m[3] || m[5]) || /pagamento/i.test(m[2]);
        f.itens.push({ data: API.dataItem(m[1], f.venc), desc: m[2].trim(), valor: n2(cred ? -v : v), pagamento: /pagamento/i.test(m[2]) });
      });
      return API.fechar(f);
    },
    /* as linhas de consórcio e a cota de cada uma: a de parcela mais parecida (±3%); empate ou nenhuma → a confirmar */
    consorcios: function (f) {
      var cs = lista().filter(function (d) { return d.tipo === 'consorcio'; });
      return (f.itens || []).map(function (it, i) {
        if (!/porto ?seguro ?consorc/.test(N(it.desc)) || it.valor <= 0) return null;
        var perto = cs.filter(function (d) { var p = Number(d.parcela) || 0; return p > 0 && Math.abs(it.valor - p) <= p * 0.03; });
        var melhor = perto.slice().sort(function (a, b) { return Math.abs(it.valor - a.parcela) - Math.abs(it.valor - b.parcela); });
        var empate = melhor.length > 1 && Math.abs(Math.abs(it.valor - melhor[0].parcela) - Math.abs(it.valor - melhor[1].parcela)) < 0.01;
        var ok = melhor.length && !empate;
        return { i: i, item: it, opcoes: cs, escolhida: ok ? melhor[0].id : (it.dividaId || ''), aConfirmar: !ok };
      }).filter(Boolean);
    },
    /* o pagamento da fatura que o robô trouxe do Itaú ("PORTOSEG SA CR"), mesmo dividido em vários lançamentos */
    pagamentoDe: function (f) {
      var v = f.venc || hoje(), ms = 864e5, dv = new Date(v + 'T12:00:00').getTime();
      var gs = (ST.gastos || []).filter(function (g) {
        if (g.fluxo === 'entrada' || !/portoseg|porto seg/.test(N(g.desc)) || /consorc/.test(N(g.desc))) return false;
        return Math.abs(new Date(String(g.data) + 'T12:00:00').getTime() - dv) <= 10 * ms;
      });
      var pago = n2(gs.reduce(function (s, g) { return s + (Number(g.valor) || 0); }, 0));
      return { gastos: gs, pago: pago, dif: gs.length ? n2(f.total - pago) : null };
    },
    /* guarda a fatura como detalhe do pagamento (nenhum gasto novo) e baixa as parcelas de consórcio */
    aplicarFatura: function (f, escolhas) {
      var p = API.pagamentoDe(f), id = f.id;
      ST[FCOL] = faturas().filter(function (x) { return x.id !== id; });
      faturas().push({ id: id, cartao: 'porto', venc: f.venc, final: f.final, total: f.total, totalArquivo: f.totalArquivo,
        itens: f.itens.map(function (i) { return { data: i.data, desc: i.desc, valor: i.valor }; }), pagIds: p.gastos.map(function (g) { return g.id; }),
        pago: p.pago, dif: p.dif, em: hoje() });
      p.gastos.forEach(function (g) { g.faturaId = id; });
      var n = 0;
      (escolhas || []).forEach(function (c) {
        var d = c.escolhida && lista().filter(function (x) { return x.id === c.escolhida; })[0]; if (!d) return;
        var mes = c.item.data.slice(0, 7);
        d.pagas = (d.pagas || []).filter(function (x) { return !(x.fatura === id && x.mes === mes); });
        d.pagas.push({ mes: mes, data: c.item.data, valor: c.item.valor, fonte: 'fatura', fatura: id }); n++;
      });
      return { ligados: p.gastos.length, consorcios: n, dif: p.dif };
    }
  };

  /* ---------- a tela ---------- */
  var editando = null, csv = null, fat = null, verFatura = false;
  function campoTxt(rot, id, v, extra) { return campo(rot, '<input id="' + id + '" value="' + esc(v == null ? '' : v) + '"' + (extra || '') + '>'); }
  function form(d) {
    d = d || { tipo: 'consorcio', atualizadoEm: hoje() };
    var bs = bens();
    return '<div class="card dv-form" id="dvForm"><div class="card-head"><h3>' + (d.id ? tr('Editar dívida', 'Edit debt') : tr('Nova dívida', 'New debt')) + '</h3></div>' +
      '<input type="hidden" id="dvId" value="' + esc(d.id || '') + '">' +
      '<div class="grid g2">' + campoTxt(tr('Nome', 'Name'), 'dvNome', d.nome, ' placeholder="' + esc(tr('Consórcio do carro', 'Car consortium')) + '"') +
        campo(tr('Tipo', 'Type'), '<select id="dvTipo">' + Object.keys(TIPOS).map(function (k) { return '<option value="' + k + '"' + (d.tipo === k ? ' selected' : '') + '>' + esc(TIPOS[k][pt() ? 0 : 1]) + '</option>'; }).join('') + '</select>') +
        campoTxt(tr('Instituição', 'Institution'), 'dvInst', d.instituicao) + campoTxt(tr('Contrato', 'Contract'), 'dvContrato', d.contrato) +
        campoTxt(tr('Grupo', 'Group'), 'dvGrupo', d.grupo) + campoTxt(tr('Cota', 'Quota'), 'dvCota', d.cota) +
        campoTxt(tr('Saldo devedor (R$)', 'Balance owed (R$)'), 'dvSaldo', d.saldo ? String(d.saldo).replace('.', ',') : '', ' inputmode="decimal"') +
        campoTxt(tr('% já pago', '% paid'), 'dvPct', d.pctPago ? String(d.pctPago).replace('.', ',') : '', ' inputmode="decimal"') +
        campoTxt(tr('Parcela (R$)', 'Instalment (R$)'), 'dvParcela', d.parcela ? String(d.parcela).replace('.', ',') : '', ' inputmode="decimal"') +
        campoTxt(tr('Dia do vencimento', 'Due day'), 'dvDia', d.diaVenc, ' inputmode="numeric"') +
        campoTxt(tr('Correção anual da parcela (%)', 'Yearly instalment adjustment (%)', 'Corrección anual de la cuota (%)'), 'dvReajuste', d.reajusteAno == null ? '' : String(d.reajusteAno).replace('.', ','),
          ' inputmode="decimal" placeholder="' + esc(tr('vazio: o app estima', 'empty: the app estimates', 'vacío: la app estima')) + '"') +
        campoTxt(tr('Como paga', 'How it is paid'), 'dvForma', d.formaPgto, ' placeholder="' + esc(tr('cartão Porto, débito…', 'Porto card, debit…')) + '"') +
        campo(tr('De qual bem', 'Which asset'), '<select id="dvBem"><option value="">' + esc(tr('— nenhum —', '— none —')) + '</option>' +
          bs.map(function (b) { return '<option value="' + esc(b.id) + '"' + (d.bemRef === b.id ? ' selected' : '') + '>' + esc(b.nome) + '</option>'; }).join('') + '</select>') +
        campo(tr('Saldo em', 'Balance on'), Cal.campo('dvData', d.atualizadoEm || hoje(), {})) +
        campo(tr('Contemplada', 'Awarded'), '<label class="row" style="gap:6px"><input type="checkbox" id="dvContemplada"' + (d.contemplada ? ' checked' : '') + '> ' + esc(tr('já contemplada', 'already awarded')) + '</label>') + '</div>' +
      '<div class="f-actions">' + (d.id ? '<button class="btn danger" data-acao="dv-excluir" data-id="' + esc(d.id) + '">' + esc(t('ac.excluir')) + '</button>' : '') +
      '<button class="btn" data-acao="dv-fechar">' + esc(t('ac.cancelar')) + '</button>' +
      '<button class="btn primary" data-acao="dv-salvar">' + esc(t('ac.salvar')) + '</button></div></div>';
  }
  function linha(d) {
    var e = API.estado(d), pc = Math.max(0, Math.min(100, e.pctPago));
    var sub = [TIPOS[d.tipo][pt() ? 0 : 1], d.instituicao, grupoCota(d) ? tr('grupo/cota ', 'group/quota ') + grupoCota(d) : '', d.contemplada ? tr('contemplada', 'awarded', 'adjudicada') : (d.tipo === 'consorcio' && d.contempladaSabida ? tr('não contemplada', 'not yet awarded', 'no adjudicada') : '')].filter(Boolean).join(' · ');
    return '<div class="dv-linha linha-click" data-acao="dv-editar" data-id="' + esc(d.id) + '">' +
      '<div class="dv-topo"><span class="t-main">' + esc(d.nome) + '</span><span class="num dv-saldo">−' + fmt(e.saldo) + '</span></div>' +
      '<div class="dv-barra" role="img" aria-label="' + esc(tr(pc + '% pago', pc + '% paid')) + '"><span class="dv-pago" style="width:' + pc + '%"></span></div>' +
      '<div class="t-sub">' + esc(sub) + '</div>' +
      '<div class="t-sub">' + esc(pc.toString().replace('.', ',') + tr('% pago', '% paid') + (d.parcela ? ' · ' + tr('parcela ', 'instalment ') + fmt(d.parcela) : '') +
        (e.quitaEm ? ' · ' + tr('quita em ~', 'paid off ~') + mmaaaa(e.quitaEm) + tr(' (estimativa)', ' (estimate)') : '') +
        (e.estimado ? ' · ' + tr('saldo estimado: ', 'estimated balance: ') + e.pagas.length + tr(' parcela(s) paga(s) desde ', ' instalment(s) paid since ') + I18n.data(e.desde) : '') +
        (d.seguro ? ' · ' + (d.seguro === 'sim' ? tr('seguro quita no falecimento', 'insurance pays it off on death', 'el seguro la cancela por fallecimiento') : tr('sem seguro que quita no falecimento', 'no insurance that pays it off on death', 'sin seguro que la cancele por fallecimiento')) : '')) + '</div></div>';
  }
  function prevCsv() {
    if (!csv) return '';
    if (!csv.linhas.length) return '<div class="aviso-box">' + esc(tr('Não achei as colunas de consórcio neste arquivo (grupo e cota, % pago, saldo, parcela).', 'I could not find consortium columns in this file (group and quota, % paid, balance, instalment).')) +
      ' <button class="btn sm" data-acao="dv-csv-fora">' + esc(t('ac.cancelar')) + '</button></div>';
    return '<div class="card dv-prev" id="dvCsv"><div class="card-head"><h3>' + esc(tr('Conferir as cotas', 'Check the quotas')) + '</h3></div><table class="tbl"><tbody>' +
      csv.linhas.map(function (x, i) {
        return '<tr><td><label class="row" style="gap:6px"><input type="checkbox" data-dvcsv="' + i + '"' + (x.marcada ? ' checked' : '') + '> <span class="t-main">' + esc(x.grupo + '/' + x.cota) + '</span></label>' +
          '<div class="t-sub">' + esc([x.bem, x.situacao, x.existente ? tr('atualiza a cota que já existe', 'updates the existing quota') : tr('nova', 'new')].filter(Boolean).join(' · ')) + '</div></td>' +
          '<td class="num">' + fmt(x.saldo) + '<div class="t-sub">' + esc(String(x.pctPago).replace('.', ',') + tr('% pago', '% paid') + (x.parcela ? ' · ' + fmt(x.parcela) : '')) + '</div></td></tr>';
      }).join('') + '</tbody></table>' +
      '<div class="f-actions"><button class="btn" data-acao="dv-csv-fora">' + esc(t('ac.cancelar')) + '</button><button class="btn primary" data-acao="dv-csv-ok">' + esc(tr('Importar as marcadas', 'Import the checked ones')) + '</button></div></div>';
  }
  function prevFatura() {
    if (!fat) return '';
    var f = fat.f, p = API.pagamentoDe(f);
    if (!f.itens.length) return '<div class="aviso-box">' + esc(tr('Não achei as compras nesta fatura. Ela é do cartão Porto (planilha .xlsx ou PDF com texto)?', 'I could not find the purchases in this bill. Is it a Porto card bill (.xlsx or PDF with text)?')) +
      ' <button class="btn sm" data-acao="dv-fat-fora">' + esc(t('ac.cancelar')) + '</button></div>';
    var h = '<div class="card dv-prev" id="dvFat"><div class="card-head"><h3>🧾 ' + esc(tr('Fatura do cartão Porto', 'Porto card bill')) + '</h3></div>' +
      '<div class="grid g2">' + campo(tr('Vencimento', 'Due date'), Cal.campo('dvFatVenc', f.venc || hoje(), {})) +
      '<p class="small" style="margin:0">' + esc(f.itens.length + tr(' linhas · total ', ' lines · total ') + fmt(f.total)) +
        (f.totalArquivo != null && Math.abs(f.totalArquivo - f.total) >= 0.01 ? '<br><span class="tiny">' + esc(tr('o arquivo diz ', 'the file says ') + fmt(f.totalArquivo)) + '</span>' : '') + '</p></div>' +
      '<p class="small">' + (p.gastos.length
        ? esc(tr('Vira detalhe do pagamento que o robô trouxe ', 'Becomes the detail of the payment the robot brought ') + '(' + p.gastos.map(function (g) { return g.desc + ' ' + I18n.data(g.data); }).join(', ') + '): ' + fmt(p.pago) + '. ') +
          (Math.abs(p.dif) >= 0.01 ? '<b class="dv-dif">' + esc(tr('Diferença: ', 'Difference: ') + (p.dif > 0 ? '+' : '−') + fmt(Math.abs(p.dif))) + '</b>' : esc(tr('Bate certinho.', 'It matches.')))
        : esc(tr('Não achei o pagamento "PORTOSEG" perto do vencimento: a fatura fica guardada e liga quando ele chegar.', 'No "PORTOSEG" payment near the due date: the bill is kept and links when it arrives.'))) +
      ' ' + esc(tr('Nenhum gasto novo é criado.', 'No new spending is created.')) + '</p>';
    if (fat.cs.length) h += '<p class="small"><b>' + esc(tr('Parcelas de consórcio', 'Consortium instalments')) + '</b></p><table class="tbl"><tbody>' + fat.cs.map(function (c, k) {
      return '<tr><td><span class="t-main">' + esc(c.item.desc) + '</span><div class="t-sub">' + esc(I18n.data(c.item.data)) + (c.aConfirmar && !c.escolhida ? ' · <b>⚠ ' + esc(tr('A confirmar', 'To confirm')) + '</b>' : '') + '</div></td>' +
        '<td class="num">' + fmt(c.item.valor) + '<div><select data-dvcota="' + k + '"><option value="">' + esc(tr('— qual cota? —', '— which quota? —')) + '</option>' +
        c.opcoes.map(function (d) { return '<option value="' + esc(d.id) + '"' + (c.escolhida === d.id ? ' selected' : '') + '>' + esc(d.nome + (d.parcela ? ' · ' + fmt(d.parcela) : '')) + '</option>'; }).join('') + '</select></div></td></tr>';
    }).join('') + '</tbody></table>';
    return h + '<div class="f-actions"><button class="btn" data-acao="dv-fat-fora">' + esc(t('ac.cancelar')) + '</button><button class="btn primary" data-acao="dv-fat-ok">' + esc(tr('Guardar o detalhe', 'Save the detail')) + '</button></div></div>';
  }
  function ultimaFatura() {
    var f = faturas().slice().sort(function (a, b) { return a.venc < b.venc ? 1 : -1; })[0]; if (!f) return '';
    var h = '<p class="tiny muted dv-ultima"><button class="btn sm" data-acao="dv-fat-ver">🧾 ' + esc(tr('Fatura Porto ', 'Porto bill ') + I18n.data(f.venc) + ' · ' + fmt(f.total) + ' · ' + f.itens.length + tr(' linhas', ' lines') +
      (f.dif != null && Math.abs(f.dif) >= 0.01 ? tr(' · diferença ', ' · difference ') + (f.dif > 0 ? '+' : '−') + fmt(Math.abs(f.dif)) : '')) + '</button></p>';
    if (verFatura) h += '<table class="tbl dv-itens"><tbody>' + f.itens.map(function (i) { return '<tr><td>' + esc(I18n.data(i.data)) + '</td><td>' + esc(i.desc) + '</td><td class="num">' + fmt(i.valor) + '</td></tr>'; }).join('') + '</tbody></table>';
    return h;
  }
  function botoes() {
    return '<div class="row dv-acoes" style="gap:8px;flex-wrap:wrap"><button class="btn sm" data-acao="dv-novo">+ ' + esc(tr('Dívida', 'Debt')) + '</button>' +
      '<label class="btn sm" for="dvCsvArq">📄 ' + esc(tr('Posições do consórcio (CSV)', 'Consortium positions (CSV)')) + '</label>' +
      '<label class="btn sm" for="dvFatArq">🧾 ' + esc(tr('Fatura do cartão Porto', 'Porto card bill')) + '</label>' +
      '<input type="file" id="dvCsvArq" accept=".csv,.tsv,.txt,.xlsx" hidden><input type="file" id="dvFatArq" accept=".xlsx,.pdf" hidden></div>';
  }
  function cartao() {
    if (casa()) return '';
    var l = lista();
    if (!l.length && editando === null && !csv && !fat)
      return '<div class="card dv-card dv-vazio"><div class="card-head"><h3>💳 ' + esc(tr('Dívidas e consórcios', 'Debts and consortiums')) + '</h3></div>' + botoes() + ultimaFatura() + '</div>';
    var tot = API.total(), grupos = {}, ordem = [];
    l.forEach(function (d) { var k = bemDe(d.bemRef) ? d.bemRef : ''; if (!grupos[k]) { grupos[k] = []; ordem.push(k); } grupos[k].push(d); });
    ordem.sort(function (a, b) { return a ? (b ? 0 : -1) : 1; });
    var h = '<div class="card dv-card"><div class="card-head"><h3>💳 ' + esc(tr('Dívidas', 'Debts')) + ' <span class="small muted dv-total">−' + fmt(tot) + '</span></h3>' +
      '<button class="info-dot" data-info="dividas">i</button></div>' +
      '<p class="small dv-explica">' + esc(tr('À parte do patrimônio, não descontadas. A barra cheia é o que já foi pago; a tracejada, o que falta.', 'Separate from net worth, not subtracted. The solid bar is what is paid; the dashed one, what is left.', 'Aparte del patrimonio, no descontadas. La barra llena es lo que ya se pagó; la discontinua, lo que falta.')) + '</p>';
    ordem.forEach(function (k) {
      var b = bemDe(k);
      if (b) {
        var dv = grupos[k].reduce(function (s, d) { return s + API.estado(d).saldo; }, 0), v = Number(b.valor) || 0;
        h += '<div class="dv-bem"><b>' + esc(b.nome) + '</b> <span class="small">' + esc(fmt(v) + ' − ' + fmt(dv) + ' = ') + '<b>' + esc(fmt(v - dv)) + '</b> ' + esc(tr('parte sua', 'your share')) + '</span></div>';
      } else if (ordem.length > 1) h += '<div class="dv-bem"><b>' + esc(tr('Sem bem ligado', 'No linked asset')) + '</b></div>';
      h += grupos[k].map(linha).join('');
    });
    h += botoes() + ultimaFatura() + prevCsv() + prevFatura();
    if (editando !== null) h += form(editando ? l.filter(function (x) { return x.id === editando; })[0] : null);
    return h + '</div>';
  }

  /* ---------- ler os arquivos (no Fundo: pílula, tela acesa, aviso antes de fechar) ---------- */
  async function lerArquivo(inp, qual) {
    var a = inp.files && inp.files[0]; inp.value = ''; if (!a) return;
    var id = 'dividas-' + qual, temFundo = typeof Fundo !== 'undefined';
    if (temFundo) Fundo.comecar({ id: id, titulo: qual === 'csv' ? tr('Lendo as cotas…', 'Reading the quotas…') : tr('Lendo a fatura…', 'Reading the bill…'),
      aoAbrir: function () { if (typeof abrirApp === 'function') abrirApp('budget'); if (typeof irPara === 'function') irPara('b-painel'); } });
    try {
      if (temFundo) Fundo.passo(id, tr('Lendo ', 'Reading ') + a.name + '…', 0.2);
      var r = await Arquivos.ler(a);
      if (r.erro) throw new Error(r.erro);
      if (qual === 'csv') csv = { linhas: API.lerCsv(r.tabela) };
      else {
        var f = r.tipo === 'xlsx' ? API.lerPortoTabela(r.tabela, a.name) : API.lerPortoTexto(r.texto, a.name);
        fat = { f: f, cs: API.consorcios(f) };
      }
      if (temFundo) Fundo.terminar(id, qual === 'csv' ? tr('Cotas lidas', 'Quotas read') : tr('Fatura lida', 'Bill read'));
      if (temFundo) Fundo.limpar(id);
      if (typeof render === 'function') render();
      setTimeout(function () { var e = document.getElementById(qual === 'csv' ? 'dvCsv' : 'dvFat'); if (e) e.scrollIntoView({ block: 'center' }); }, 60);
    } catch (e) {
      if (temFundo) Fundo.limpar(id);
      toast(tr('Não consegui ler ', 'Could not read ') + a.name + ': ' + (e.message || e), 'warn');
    }
  }
  document.addEventListener('change', function (e) {
    var t0 = e.target; if (!t0) return;
    if (t0.id === 'dvCsvArq') lerArquivo(t0, 'csv');
    else if (t0.id === 'dvFatArq') lerArquivo(t0, 'fatura');
    else if (t0.dataset && t0.dataset.dvcsv != null && csv) csv.linhas[Number(t0.dataset.dvcsv)].marcada = t0.checked;
    else if (t0.dataset && t0.dataset.dvcota != null && fat) { var c = fat.cs[Number(t0.dataset.dvcota)]; c.escolhida = t0.value; }
    else if (t0.id === 'dvFatVenc' && fat) {
      var f = fat.f; f.venc = t0.value; f.itens.forEach(function (i) { i.data = API.dataItem(i.data.slice(8, 10) + '/' + i.data.slice(5, 7), f.venc); });
      API.fechar(f); if (typeof render === 'function') render();
    }
  });

  /* 1.2.0: o extrato que chegou vira dívida antes de mostrar (e salva só quando mudou) */
  function sincronizar() { try { if ((API.doExtrato() + API.parcelaQuaseFixa()) && typeof Store !== 'undefined') Store.salvar(); } catch (e) { console.warn('dividas', e); } }
  /* 1.3.0 (3.152, ficha carteira RN-7d): as perguntas da parcela do consórcio no 📥 */
  function itensParcela() {
    return API.perguntasParcela().map(function (q) {
      var d = q.d, a = ' data-id="' + esc(d.id) + '"', nome = d.tipo === 'consorcio' && grupoCota(d) ? grupoCota(d) : d.nome;
      if (q.tipo === 'mudou') {
        var pc = Math.round((q.novo / q.antes - 1) * 1000) / 10;
        return '<li class="inb-item dv-pq"><div><b>💳 ' + esc(tr('A parcela do consórcio ', 'The instalment of consortium ', 'La cuota del consorcio ') + nome + tr(' mudou de ', ' changed from ', ' cambió de ') + fmt(q.antes) +
          tr(' para ', ' to ', ' a ') + fmt(q.novo) + ' (' + (pc > 0 ? '+' : '') + String(pc).replace('.', I18n.atual === 'en' ? '.' : ',') + '%). ' + tr('Usar o valor novo na previsão?', 'Use the new amount in the forecast?', '¿Usar el valor nuevo en la previsión?')) + '</b>' +
          '<span class="t-sub">' + esc(tr('visto em ', 'seen in ', 'visto en ') + I18n.mesAno(q.mes) + ' (' + ({ fatura: tr('fatura', 'bill', 'factura'), extrato: tr('extrato', 'statement', 'extracto'), lancamento: tr('lançamento', 'transaction', 'movimiento') }[q.fonte] || '') + ')') + '</span></div>' +
          '<span class="inb-acoes"><button type="button" class="btn sm primary" data-acao="dv-p-usar"' + a + '>' + esc(tr('Usar', 'Use', 'Usar')) + '</button>' +
          '<button type="button" class="btn sm" data-acao="dv-p-manter"' + a + '>' + esc(tr('Manter o anterior', 'Keep the previous one', 'Mantener el anterior')) + '</button></span></li>';
      }
      return '<li class="inb-item dv-pq"><div><b>💳 ' + esc(tr('A parcela de ', 'Is the instalment of ', '¿La cuota de ') + nome + tr(' continua ', ' still ', ' sigue siendo ') + fmt(q.antes) + '?') + '</b>' +
        '<span class="t-sub">' + esc(tr('sem dado novo desde ', 'no new data since ', 'sin datos nuevos desde ') + I18n.mesAno(q.mes)) + '</span></div>' +
        '<span class="inb-acoes"><button type="button" class="btn sm primary" data-acao="dv-p-continua"' + a + '>' + esc(tr('Sim, continua', 'Yes, it is the same', 'Sí, sigue igual')) + '</button>' +
        '<button type="button" class="btn sm" data-acao="dv-p-mudou"' + a + '>' + esc(tr('Mudou', 'It changed', 'Cambió')) + '</button></span></li>';
    }).join('');
  }
  MoneyModulos.registrar({
    id: 'dividas',
    versao: '1.3.1',
    colecoes: [COL, FCOL],
    iniciar: function () { setTimeout(sincronizar, 0); },
    pontos: {
      'investify.painel': function () { sincronizar(); return cartao(); },
      'budget.painel': function () { sincronizar(); return cartao(); },
      'iliquido.valor': function (ctx) {
        var x = ctx.item; if (!x || casa() || x.tipo === 'fgts') return [];
        var ds = API.doBem(x.id); if (!ds.length) return [];
        var dv = ds.reduce(function (s, d) { return s + API.estado(d).saldo; }, 0), v = Number(x.valor) || 0;
        return [{ valor: v, nota: fmt(v) + ' − ' + fmt(dv) + tr(' de dívida = ', ' of debt = ') + fmt(v - dv) + tr(' parte sua', ' your share') }];
      },
      'inbox.grupos': function () { var h = itensParcela(); return h ? [{ id: 'dividas', n: API.perguntasParcela().length, html: h }] : []; },   /* 1.3.0 (3.152, RN-7d): grupo de ação "💳 Dívidas e parcelas" (nunca o "Só informação") */
      'lancamento.linha': function (ctx) {
        var g = ctx.g; if (!g || !g.faturaId || casa()) return '';
        var f = faturas().filter(function (x) { return x.id === g.faturaId; })[0]; if (!f) return '';
        return ' <span class="tag dv-tag" title="' + esc(f.itens.length + tr(' linhas na fatura', ' lines on the bill')) + '">🧾 ' + esc(tr('fatura detalhada', 'itemised bill')) + '</span>';
      }
    },
    acoes: {
      'dv-novo': function () { editando = ''; render(); setTimeout(function () { var f = document.getElementById('dvForm'); if (f) f.scrollIntoView({ block: 'center' }); }, 60); },
      'dv-editar': function (el) { editando = el.dataset.id; render(); setTimeout(function () { var f = document.getElementById('dvForm'); if (f) f.scrollIntoView({ block: 'center' }); }, 60); },
      'dv-fechar': function () { editando = null; render(); },
      /* 1.3.0 (3.152, RN-7d): as respostas do 📥 sobre a parcela */
      'dv-p-usar': function (el) { var d = lista().filter(function (x) { return x.id === el.dataset.id; })[0], q = d && API.perguntasParcela().filter(function (x) { return x.d === d && x.tipo === 'mudou'; })[0]; if (!q) return;
        d.parcela = n2(q.novo); d.parcelaEm = q.mes; d.parcelaResp = q.mes + '|' + q.novo; cacheA = null; Store.salvar(); render(); toast(tr('Certo: a previsão usa ', 'OK: the forecast uses ', 'De acuerdo: la previsión usa ') + fmt(q.novo) + '.'); },
      'dv-p-manter': function (el) { var d = lista().filter(function (x) { return x.id === el.dataset.id; })[0], q = d && API.perguntasParcela().filter(function (x) { return x.d === d && x.tipo === 'mudou'; })[0]; if (!q) return;
        d.parcelaResp = q.mes + '|' + q.novo; Store.salvar(); render(); toast(tr('Certo: continua ', 'OK: it stays ', 'De acuerdo: sigue ') + fmt(d.parcela) + '.'); },
      'dv-p-continua': function (el) { var d = lista().filter(function (x) { return x.id === el.dataset.id; })[0]; if (!d) return; d.parcelaConfirmadaEm = hoje(); Store.salvar(); render(); },
      'dv-p-mudou': function (el) { try { localStorage.setItem('moneytrio.carteira.parte', 'dividas'); } catch (e) {} editando = el.dataset.id; if (typeof fechar === 'function') fechar('genModal'); if (typeof abrirApp === 'function') abrirApp('investify'); if (typeof irPara === 'function') irPara('carteira'); render(); },
      'dv-salvar': function () {
        var v = function (id) { var e = document.getElementById(id); return e ? e.value : ''; };
        try {
          API.salvar({ nome: v('dvNome'), tipo: v('dvTipo'), instituicao: v('dvInst'), contrato: v('dvContrato'), grupo: v('dvGrupo'), cota: v('dvCota'),
            saldo: v('dvSaldo'), pctPago: v('dvPct'), parcela: v('dvParcela'), reajusteAno: v('dvReajuste'), diaVenc: v('dvDia'), formaPgto: v('dvForma'), bemRef: v('dvBem'),
            atualizadoEm: v('dvData'), contemplada: !!(document.getElementById('dvContemplada') || {}).checked }, v('dvId'));
        } catch (e) { toast(e.message, 'err'); return; }
        editando = null; Store.salvar(); render(); toast(tr('Guardado.', 'Saved.'));
      },
      'dv-excluir': function (el) { ST[COL] = lista().filter(function (x) { return x.id !== el.dataset.id; }); editando = null; Store.salvar(); render(); },
      'dv-csv-fora': function () { csv = null; render(); },
      'dv-csv-ok': function () { var n = API.aplicarCsv(csv.linhas); csv = null; Store.salvar(); render(); toast(n + tr(' cota(s) importada(s).', ' quota(s) imported.')); },
      'dv-fat-fora': function () { fat = null; render(); },
      'dv-fat-ok': function () {
        var r = API.aplicarFatura(fat.f, fat.cs); fat = null; Store.salvar(); render();
        toast(tr('Fatura guardada', 'Bill saved') + (r.consorcios ? ' · ' + r.consorcios + tr(' parcela(s) de consórcio', ' consortium instalment(s)') : '') +
          (r.dif != null && Math.abs(r.dif) >= 0.01 ? ' · ' + tr('diferença ', 'difference ') + fmt(r.dif) : '') + '.');
      },
      'dv-fat-ver': function () { verFatura = !verFatura; render(); }
    }
  });
  /* 1.3.0 (3.152): o cartão também na parte Dívidas da Carteira (modulos/carteira-partes.js) */
  API.cartao = function () { sincronizar(); return cartao(); };
  window.Dividas = API;
})();

/* =====================================================================
   modulos/vinculos.js — o histórico do trabalho de cada pessoa: vínculos, "novo valor a partir de…" e a importação   1.0.0 · 30/Nov/2026
   ---------------------------------------------------------------------
   Ficha: docs/specs/salario.md (RN-1 a RN-22; "pode o salário" do dono, 30/Nov/2026, protótipo hoje × proposta).
   O QUE FAZ
     · VÍNCULO (RN-1) = pessoa da casa + empregador (nome, CNPJ) + admissão + saída + tipo (CLT, pró-labore, PJ, estágio, outro).
       O salário de cada época continua um recorrente com `sal` (index.html, Salarios), agora ligado ao vínculo (r.vinculoId).
       Retrocompatível: na primeira vez, cada salário de hoje vira (ou entra num) vínculo, sem perder nada (migrar).
     · "NOVO VALOR A PARTIR DE…" (RN-2): a linha do tempo fica em r.sal.valores = [{de, base, valorInformado, bruto, inss, irrf,
       liquido, fonte, motivo, retroativo}] e em r.valores (o líquido, como as contas fixas: previsto, Fluxo, Projeção);
       Salarios.salEm(r, iso) dá os números da época (FiscalONE). Não cria outro salário.
     · LINHA DO TEMPO (RN-3) na tela Renda → Trabalho, com a origem de cada número (Carteira, holerite, FGTS, banco, declaração,
       digitado) e "Mmm: caiu R$ X ✓" ou "caiu R$ X · esperado R$ Y" pelo banco (o adiantamento quinzenal soma no mês).
     · IMPORTAR HISTÓRICO (RN-4, 5, 8, 17, 21): PDF da Carteira de Trabalho (a fonte principal), extratos do FGTS (conferem; sem
       Carteira, o bruto estimado = depósito ÷ 8%, só CLT e só meses passados), holerites (PDF, TXT ou foto; os 2 leiautes
       "Demonstrativo de pagamento" e "Folha mensal"; 2 cópias na mesma página contam uma vez). Prévia editável (nome, data,
       valor), só grava no "Gravar"; entra no "Desfazer importação (7 dias)" (importacoes.js). Lido no aparelho, sem IA; CPF e
       dados bancários são descartados.
     · DECLARAÇÃO (RN-7): cada fonte pagadora confirma (ou cria) o vínculo do ano com a média mensal; nunca cria salário.
     · PJ (RN-11 a RN-16): o salário é só o PRÓ-LABORE (lido de PJ.categoria: o valor do Cofre, a transferência recorrente, ou a
       resposta do 📥); o resto é distribuição de lucros (isenta), nunca "novo valor"; o faturamento é da PJ (bloco
       "Faturamento Empresas", só leitura de PJ.resumo e dos saldos da PJ). Nada de PJ é recalculado aqui.
     · 📥 "💼 Trabalho e renda": o salário que caiu mudou 2 meses seguidos (RN-6) [Sim, novo valor a partir de…] [Não, foi extra];
       transferência da PJ que não é a recorrente (RN-14 c) [Distribuição de lucros] [Pró-labore]; entrada fora do normal do
       empregador (RN-22) [Bônus/PLR] [Férias] [Outro]. 13º, férias, PLR e adiantamento nunca mudam o salário.
   API (window.Vinculos)
     todos() · ativos() · achar(id) · migrar() · salarios(v) · atual(v) · linha(v) · novoValor(rId, {de, valor, base, motivo})
     encerrar(id, data) · creditos(v) · caiu(v, mes) · perguntas() · rendaPJ(e, mes) · empresaDoVinculo(v)
     lerCarteira(texto) · lerHolerite(texto) · daFgts(ext) · previa({carteira, fgts, holerites, quem}) · gravar(previa)
     daDeclaracao(d) · bloco() · blocoEmpresas() · sem(g) (o lançamento é da PJ? fica fora da renda da pessoa, RN-13)
   DADOS
     ST.vinculos = [{id, quem, empregador, cnpj, tipo, admissao, saida, cargo, empresaId, origem, ir: {ano: media}, respostas: {}}]
     (coleção reservada, como o salário). No lançamento: g.salTipo ('bonus'|'ferias'|'outro', RN-22).
   PONTOS QUE USA
     inbox.grupos ('trabalho') · ações vc-*
   ===================================================================== */
(function () {
  'use strict';
  var COL = 'vinculos';
  var TIPOS = {
    clt: ['CLT (carteira assinada)', 'Employee (payroll)', 'Asalariado (nómina)'],
    prolabore: ['Pró-labore (sócio)', 'Partner draw', 'Retiro de socio'],
    pj: ['PJ (você emite nota)', 'Contractor (you invoice)', 'Autónomo (emites factura)'],
    estagio: ['Estágio', 'Internship', 'Prácticas'],
    outro: ['Outro', 'Other', 'Otro']
  };
  var FONTES = {
    carteira: ['Carteira de Trabalho', 'Work card', 'Cartera de trabajo'], holerite: ['holerite', 'payslip', 'nómina'],
    fgts: ['estimado pelo FGTS', 'estimated from FGTS', 'estimado por el FGTS'], banco: ['banco', 'bank', 'banco'],
    declaracao: ['média da declaração', 'tax return average', 'media de la declaración'], digitado: ['digitado', 'typed in', 'escrito a mano'],
    prolabore: ['pró-labore (PJ)', 'partner draw (company)', 'retiro de socio (empresa)']
  };
  var PARADAS = ['ltda', 'sa', 's', 'a', 'brasil', 'do', 'da', 'de', 'dos', 'das', 'e', 'me', 'epp', 'eireli', 'cia', 'companhia', 'servicos', 'grupo', 'salario', 'pagto', 'pagamento', 'credito', 'pix', 'ted', 'transf', 'empresa'];
  var MESES = { janeiro: 1, fevereiro: 2, marco: 3, abril: 4, maio: 5, junho: 6, julho: 7, agosto: 8, setembro: 9, outubro: 10, novembro: 11, dezembro: 12 };
  var abertos = {}, imp = null;

  function pt() { return typeof I18n === 'undefined' || I18n.atual === 'pt'; }
  function tr(a, b, c) { return pt() ? a : (c != null && I18n.atual === 'es' ? c : b); }
  function L3(x) { return pt() ? x[0] : (I18n.atual === 'es' ? x[2] : x[1]); }
  function casa() { return !!(window.Escopo && Escopo.soCasa && Escopo.soCasa()); }
  function hoje() { return API._hoje || hojeISO(); }
  function n2(v) { return Math.round((Number(v) || 0) * 100) / 100; }
  function N(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function chaves(t) { return N(t).split(' ').filter(function (w) { return w.length > 1 && PARADAS.indexOf(w) < 0 && !/^\d+$/.test(w); }); }
  /* o mesmo empregador: todas as palavras que distinguem o nome mais curto estão no outro ("Empresa Exemplo" = "EMPRESA EXEMPLO LTDA";
     "Empresa Alfa Fictícia" ≠ "Empresa Beta Fictícia") */
  function parecido(a, b) { var x = chaves(a), y = chaves(b); if (!x.length || !y.length) return false; var c = x.length <= y.length ? [x, y] : [y, x];
    return c[0].every(function (w) { return c[1].indexOf(w) >= 0; }); }
  function dig(t) { return String(t || '').replace(/\D/g, ''); }
  function num(t) { var m = /(\d{1,3}(?:\.\d{3})*,\d{2}|\d+,\d{2})/.exec(String(t || '')); return m ? parseFloat(m[1].replace(/\./g, '').replace(',', '.')) : null; }
  function br2iso(t) { var m = /(\d{2})\/(\d{2})\/(\d{4})/.exec(String(t || '')); return m ? m[3] + '-' + m[2] + '-' + m[1] : ''; }
  function mesMais(mes, k) { var a = +mes.slice(0, 4), m = +mes.slice(5, 7) - 1 + k; a += Math.floor(m / 12); m = ((m % 12) + 12) % 12; return a + '-' + ('0' + (m + 1)).slice(-2); }
  function vespera(iso) { var d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); }
  function titulo(t) { return String(t || '').toLowerCase().replace(/(^|\s)\S/g, function (m) { return m.toUpperCase(); }).replace(/\b(Ltda|Sa|S\.a\.|Me|Epp)\b/g, function (m) { return m.toUpperCase(); }).replace(/\s+/g, ' ').trim(); }
  function lista() { return (ST[COL] = Array.isArray(ST[COL]) ? ST[COL] : []); }
  function novoId() { return 'vc' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  /* "R$ 10.500,00", "10500", "10.500" ou "10500,5" → número (o campo da prévia mostra em R$) */
  function valorBR(t) { var x = String(t || '').replace(/[^\d,.-]/g, ''); if (x.indexOf(',') >= 0) x = x.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(x)) x = x.replace(/\./g, ''); return Number(x) || 0; }
  function mesData(iso) { return typeof I18n !== 'undefined' && I18n.mesAno ? I18n.mesAno(String(iso).slice(0, 7)) : String(iso).slice(0, 7); }
  function data(iso) { return iso ? (typeof fmtData === 'function' ? fmtData(iso) : iso) : ''; }
  function mesCurto(mes) { return typeof I18n !== 'undefined' && I18n.mesCurto ? I18n.mesCurto(+String(mes).slice(5, 7)) : String(mes).slice(5, 7); }
  function empresas() { return Array.isArray(ST.empresas) ? ST.empresas : []; }
  function recs() { return typeof Recorrente !== 'undefined' ? Recorrente.todos() : []; }
  function tfs() { return Array.isArray(ST.transferencias) ? ST.transferencias : []; }

  /* ---------- o salário de cada época (index.html: Salarios.salEm usa isto também) ---------- */
  function linhaSal(r, x) { return { de: x.de, bruto: n2(x.bruto), inss: n2(x.inss), irrf: n2(x.irrf), liquido: n2(x.liquido), fonte: x.fonte || 'digitado', motivo: x.motivo || '', retroativo: !!x.retroativo, rid: r.id }; }
  function base(r) {
    var s = r.sal || {};
    return { de: r.desde || '', base: s.base, valorInformado: s.valorInformado, bruto: s.bruto, inss: s.inss, irrf: s.irrf, liquido: s.liquido || r.valor, fonte: s.holerite ? 'holerite' : (s.origemImport || 'digitado') };
  }
  /* põe um valor na linha do tempo do salário (substitui o do mesmo mês) e acerta o líquido do recorrente (previsto, Fluxo) */
  function porValor(r, v) {
    var s = r.sal; if (!s) return;
    if (!Array.isArray(s.valores)) s.valores = [base(r)];   /* [] = salário nascido da importação: começa pelo primeiro valor importado */
    var mes = String(v.de).slice(0, 7);
    s.valores = s.valores.filter(function (x) { return String(x.de).slice(0, 7) !== mes; }).concat([v]).sort(function (a, b) { return String(a.de).localeCompare(String(b.de)); });
    if (r.desde && v.de < r.desde) r.desde = v.de;
    r.valores = s.valores.map(function (x) { return { de: x.de, valor: n2(x.liquido) }; });
    var agora = API.salEm(r, hoje());
    ['base', 'valorInformado', 'bruto', 'inss', 'irrf', 'liquido'].forEach(function (k) { if (agora[k] != null) s[k] = agora[k]; });
    r.valor = n2(Recorrente.valorEm(r, hoje()));
  }
  function calcula(r, valor, b) {
    var s = r.sal || {};
    return Salarios.calcular({ tipo: s.tipo, base: b || s.base || 'bruto', valor: valor, calcular: s.calcular !== false, dependentes: s.dependentes, descontos: s.descontos });
  }

  var API = {
    _hoje: null, TIPOS: TIPOS,
    todos: function () { return lista(); },
    achar: function (id) { return lista().filter(function (v) { return v.id === id; })[0] || null; },
    ativos: function () { var h = hoje(); return lista().filter(function (v) { return !v.saida || v.saida >= h; }); },
    tipoNome: function (k) { return L3(TIPOS[k] || TIPOS.outro); },
    fonteNome: function (k) { return L3(FONTES[k] || FONTES.digitado); },
    nome: function (v) { return [v.quem, v.empregador].filter(Boolean).join(' · ') || tr('Vínculo', 'Job', 'Empleo'); },

    salEm: function (r, iso) {
      var s = r && r.sal ? r.sal : {}, d = String(iso || hoje()).slice(0, 10), l = Array.isArray(s.valores) ? s.valores : [], ach = null;
      for (var i = 0; i < l.length; i++) if (l[i].de <= d) ach = l[i];
      if (!ach && l.length) ach = l[0];
      var out = ach ? Object.assign({}, s, ach) : s;
      /* RN-5 / CA-3: o mês com holerite usa os números do holerite (manda sobre banco, FGTS e declaração) */
      var v = r && r.vinculoId ? API.achar(r.vinculoId) : null, h = v && v.holerites ? v.holerites[d.slice(0, 7)] : null;
      return h ? Object.assign({}, out, h, { fonte: 'holerite' }) : out;
    },

    /* ---------- retrocompatibilidade: o salário de hoje vira vínculo, sem perder nada ---------- */
    migrar: function () {
      if (casa() || typeof Salarios === 'undefined') return 0;
      var n = 0, chave = function (q, e, t) { return N(q) + '|' + chaves(e).join(' ') + '|' + t; };
      Salarios.todos().concat(recs().filter(function (r) { return r.grupo === 'RENDA' && !r.sal && !r.ben && r.renda && (r.renda.tipo === 'prolabore' || r.renda.tipo === 'freelance'); }))
        .forEach(function (r) {
          if (r.vinculoId && API.achar(r.vinculoId)) return;
          var tipo = r.sal ? (r.sal.tipo === 'outro' ? 'outro' : r.sal.tipo || 'clt') : (r.renda.tipo === 'prolabore' ? 'prolabore' : 'pj');
          var emp = r.sal ? (r.sal.fonte || '') : (r.renda.fonte || ''), k = chave(r.quem, emp, tipo);
          var v = lista().filter(function (x) { return chave(x.quem, x.empregador, x.tipo) === k && (emp || !x.empregador); })[0];
          if (!v) { v = { id: novoId(), quem: String(r.quem || '').trim(), empregador: emp, cnpj: '', tipo: tipo, admissao: r.desde || '', saida: r.ate || '', cargo: '', origem: 'migracao', criadoEm: hoje() }; lista().push(v); n++; }
          else {
            if (r.desde && (!v.admissao || r.desde < v.admissao)) v.admissao = r.desde;
            if (!r.ate) v.saida = ''; else if (v.saida && r.ate > v.saida) v.saida = r.ate;
          }
          r.vinculoId = v.id;
        });
      /* PJ (RN-11): a empresa com pró-labore vira um vínculo da pessoa (só o pró-labore é salário) */
      if (window.PJ) empresas().forEach(function (e) {
        if (lista().some(function (v) { return v.empresaId === e.id; })) return;
        var tem = (e.prolabore && Number(e.prolabore.liquido) > 0) || [0, 1, 2].some(function (k) { return PJ.resumo(e, mesMais(hoje().slice(0, 7), -k)).prolabore > 0; });
        if (!tem) return;
        var q = e.quem || (e.socio ? titulo(String(e.socio).split(/\s+/)[0]) : '') || ((e.socios || [])[0] || {}).nome || '';
        lista().push({ id: novoId(), quem: q, empregador: titulo(e.razao || ''), cnpj: dig(e.cnpj), tipo: 'pj', admissao: e.abertura || '', saida: '', cargo: '', empresaId: e.id, origem: 'empresa', criadoEm: hoje() });
        n++;
      });
      return n;
    },

    salarios: function (v) { return recs().filter(function (r) { return r.vinculoId === v.id; }).sort(function (a, b) { return String(a.desde || '').localeCompare(String(b.desde || '')); }); },
    atual: function (v) { var h = hoje(), l = API.salarios(v); return l.filter(function (r) { return r.ativo !== false && (!r.desde || r.desde <= h) && (!r.ate || r.ate >= h); }).pop() || l[l.length - 1] || null; },
    empresaDoVinculo: function (v) { return v && v.empresaId ? empresas().filter(function (e) { return e.id === v.empresaId; })[0] || null : null; },

    /* ---------- a linha do tempo (RN-3): do mais novo para o mais antigo ---------- */
    linha: function (v) {
      var out = [], e = API.empresaDoVinculo(v);
      if (e && window.PJ) {
        /* PJ: o pró-labore de cada mês (pelo que caiu); valores iguais em seguida viram um período */
        var m = hoje().slice(0, 7), ult = null;
        for (var k = 23; k >= 0; k--) {
          var mm = mesMais(m, -k), p = PJ.resumo(e, mm).prolabore; if (!(p > 0)) continue;
          if (!ult || Math.abs(ult.liquido - p) > 0.01) { ult = { de: mm + '-01', bruto: e.prolabore && e.prolabore.bruto ? n2(e.prolabore.bruto) : 0, liquido: n2(p), fonte: 'prolabore' }; out.push(ult); }
        }
        if (!out.length && e.prolabore && e.prolabore.liquido) out.push({ de: v.admissao || '', bruto: n2(e.prolabore.bruto), liquido: n2(e.prolabore.liquido), fonte: 'digitado' });
      } else API.salarios(v).forEach(function (r) {
        if (r.sal) (Array.isArray(r.sal.valores) && r.sal.valores.length ? r.sal.valores : [base(r)]).forEach(function (x) { out.push(linhaSal(r, x)); });
        else Recorrente.historicoValor(r).forEach(function (x) { out.push({ de: x.de || r.desde || '', bruto: 0, liquido: n2(x.valor), fonte: 'digitado', rid: r.id }); });
      });
      out.sort(function (a, b) { return String(a.de).localeCompare(String(b.de)); });
      out.forEach(function (x, i) { x.ate = out[i + 1] ? vespera(out[i + 1].de) : (v.saida || ''); if (i === 0 && v.admissao && x.de === v.admissao) x.admissao = true; });
      if (v.ir) Object.keys(v.ir).forEach(function (a) { if (!out.some(function (x) { return x.de.slice(0, 4) <= a && (!x.ate || x.ate.slice(0, 4) >= a); })) out.push({ de: a + '-01-01', ate: a + '-12-31', bruto: v.ir[a], liquido: 0, fonte: 'declaracao' }); });
      return out.sort(function (a, b) { return String(b.de).localeCompare(String(a.de)); });
    },

    /* ---------- RN-2: "Novo valor a partir de…" ---------- */
    novoValor: function (rId, o) {
      var r = Recorrente.achar(rId); if (!r || !r.sal) return null;
      var de = String(o.de || hoje()).slice(0, 10), c = o.calc || calcula(r, Number(o.valor) || 0, o.base);
      var x = { de: de, base: o.base || r.sal.base || 'bruto', valorInformado: Number(o.valor) || c.bruto, bruto: n2(c.bruto), inss: n2(c.inss), irrf: n2(c.irrf), liquido: n2(c.liquido),
        fonte: o.fonte || 'digitado', motivo: o.motivo || '', retroativo: !!o.retroativo };
      if (o.motivo === 'correcao') { var ant = API.salEm(r, de); if (ant && ant.de) x.de = ant.de; }
      porValor(r, x);
      return r;
    },
    encerrar: function (id, quando) {
      var v = API.achar(id); if (!v) return;
      v.saida = quando || hoje();
      API.salarios(v).forEach(function (r) { if (!r.ate || r.ate > v.saida) r.ate = v.saida; });
    },

    /* ---------- o que caiu no banco (RN-6) ---------- */
    ehExtra: function (g) { return !!g.salTipo || !!g.extra || /\b13\b|13o|decimo|ferias|plr|participacao|bonus|bonif|rescis|indeniz/.test(N([g.desc, g.descRobo, g.sub].join(' '))); },
    ehAdiant: function (g) { return /adiant|quinzen/.test(N([g.desc, g.sub].join(' '))); },
    creditos: function (v) {
      var e = API.empresaDoVinculo(v);
      if (e && window.PJ) return tfs().concat(Gasto.todos()).filter(function (g) { var x = PJ.empresaDe(g); return x && x.id === e.id && PJ.categoria(g) === 'prolabore'; });
      var ids = API.salarios(v).map(function (r) { return r.id; }), ch = chaves(v.empregador);
      return Gasto.todos().filter(function (g) {
        if (g.fluxo !== 'entrada' && g.grupo !== 'RENDA') return false;
        if (g.recorrenteId && ids.indexOf(g.recorrenteId) >= 0) return true;
        if (!/sal[aá]rio|pr[oó]-?labore|adiant|folha|vencim|13/i.test([g.sub, g.desc].join(' '))) return false;
        var t = chaves([g.desc, g.descRobo, g.pagador].join(' '));
        return ch.length ? ch.some(function (w) { return t.indexOf(w) >= 0; }) : (v.quem && N(g.quem) === N(v.quem));
      });
    },
    /* o mês: o que caiu (o adiantamento soma) × o esperado (o líquido da época) */
    caiu: function (v, mes) {
      var esperado = 0, r = API.atual(v), e = API.empresaDoVinculo(v);
      if (e) esperado = e.prolabore && Number(e.prolabore.liquido) > 0 ? n2(e.prolabore.liquido) : 0;
      else if (r) esperado = n2(r.sal ? API.salEm(r, mes + '-15').liquido : Recorrente.valorEm(r, mes + '-15'));
      var l = API.creditos(v).filter(function (g) { return String(g.data).slice(0, 7) === mes && !API.ehExtra(g); });
      var normal = l.filter(function (g) { return !esperado || Math.abs(g.valor) <= esperado * 1.5; });
      var v0 = n2(normal.reduce(function (s, g) { return s + Math.abs(Number(g.valor) || 0); }, 0));
      return { mes: mes, caiu: v0, esperado: esperado, n: normal.length, ok: !!v0 && (!esperado || Math.abs(v0 - esperado) <= Math.max(1, esperado * 0.01)) };
    },
    /* RN-6 / CA-4: o líquido que caiu mudou 2 meses seguidos e é diferente do esperado → sugestão */
    sugestao: function (v) {
      if (API.empresaDoVinculo(v)) return null;
      var m = hoje().slice(0, 7), ms = [];
      for (var k = 1; k <= 8; k++) { var c = API.caiu(v, mesMais(m, -k)); if (c.caiu) ms.push(c); }
      if (ms.length < 3) return null;
      var a = ms[0], b = ms[1], antes = ms[2], perto = function (x, y) { return Math.abs(x - y) <= Math.max(1, y * 0.01); };
      if (!perto(a.caiu, b.caiu) || perto(a.caiu, antes.caiu) || perto(a.caiu, a.esperado)) return null;
      var de = b.mes, resp = (v.respostas || {})[de + '|' + a.caiu];
      return resp ? null : { v: v, de: de, novo: a.caiu, antes: antes.caiu, esperado: a.esperado };
    },
    /* RN-22: entrada bem acima do salário (o 13º e as férias pela descrição não perguntam) */
    foraDoNormal: function (v) {
      if (API.empresaDoVinculo(v)) return [];
      var r = API.atual(v), lim = hoje().slice(0, 7);
      return API.creditos(v).filter(function (g) {
        if (g.salTipo || API.ehExtra(g) || String(g.data).slice(0, 7) < mesMais(lim, -12)) return false;
        var esp = r ? (r.sal ? API.salEm(r, g.data).liquido : Recorrente.valorEm(r, g.data)) : 0;
        return esp > 0 && Math.abs(g.valor) > esp * 1.5;
      });
    },
    /* RN-14 (c) / CA-10: transferência da PJ para a pessoa que não é a recorrente nem tem categoria */
    pjSemCategoria: function () {
      if (!window.PJ) return [];
      var lim = mesMais(hoje().slice(0, 7), -3) + '-01';
      return tfs().filter(function (t) {
        var e = PJ.empresaDe(t); if (!e || t.pjResp || String(t.data) < lim) return false;
        var k = PJ.categoria(t); if (k !== 'outra' && k !== 'entrada') return false;
        var nome = chaves(e.socio || e.quem || ''); return nome.length && chaves(t.desc).some(function (w) { return nome.indexOf(w) >= 0; });
      }).map(function (t) { return { t: t, e: PJ.empresaDe(t) }; });
    },
    perguntas: function () {
      if (casa()) return [];
      var out = [];
      lista().forEach(function (v) { var s = API.sugestao(v); if (s) out.push({ tipo: 'mudou', s: s }); API.foraDoNormal(v).forEach(function (g) { out.push({ tipo: 'fora', v: v, g: g }); }); });
      API.pjSemCategoria().forEach(function (x) { out.push({ tipo: 'pj', t: x.t, e: x.e }); });
      return out;
    },

    /* ---------- RN-13: a renda da pessoa com PJ = pró-labore + lucros que chegaram; o resto é da empresa ---------- */
    rendaPJ: function (e, mes) { if (!window.PJ) return { prolabore: 0, lucros: 0 }; var r = PJ.resumo(e, mes); return { prolabore: r.prolabore, lucros: r.lucros, faturamento: r.faturamento }; },
    sem: function (g) { return !!(window.PJ && PJ.empresaDe(g)); },

    /* ---------- leitores (no aparelho, sem IA) ---------- */
    /* RN-17: o PDF da Carteira de Trabalho Digital (Contratos → exportar PDF), pelo leiaute conferido no PDF real (chat principal,
       30/Nov/2026, P-S1): cada contrato começa pela linha "DD/MM/AAAA - DD/MM/AAAA" (admissão e saída; a do aviso prévio é outra data,
       solta, e não é a saída), depois os rótulos "Empregador", "CNPJ RAIZ", "Estabelecimento", "CNPJ:", "Cargo", "CBO Cargo",
       "Salário contratual" (o último valor: só confere) e as ANOTAÇÕES (do mais novo para o mais antigo). "Salário definido para R$ X Por
       mês" vale na data da esquerda; com ", com efeito a partir de <data>" (às vezes na linha de baixo), vale nessa data (retroativo).
       Dois "Salário definido" registrados no mesmo mês: vale o de cima (o mais novo); o outro vem desmarcado. O texto quebra no meio
       de nomes e frases (junta as linhas) e de página (pula rodapé e cabeçalho). Dados pessoais (nome, CPF, mãe…): ignorados. */
    lerCarteira: function (texto) {
      var cru = String(texto || '').replace(/\u00a0/g, ' ').replace(/\r/g, '').split('\n').map(function (l) { return l.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
      if (!cru.some(function (l) { return /^carteira de trabalho digital$/i.test(l); }) && !cru.some(function (l) { return /^empregador$/i.test(l); })) return null;
      var L = cru.filter(function (l) { return !/^p[aá]gina \d+/i.test(l) && !/^documento assinado digitalmente/i.test(l) && !/^este documento somente [eé] v[aá]lido/i.test(l) && !/^carteira de trabalho digital$/i.test(l) && !/^data de emiss[aã]o:/i.test(l); });
      var RX_PER = /^(\d{2}\/\d{2}\/\d{4}) ?- ?(\d{2}\/\d{2}\/\d{4})?(?: ?(?:atual|em aberto|sem data))?$/i;
      var ROT = /^(empregador|cnpj raiz:?.*|estabelecimento|cnpj:.*|cargo|cbo cargo|tipo de contrato|sal[aá]rio contratual|rela[cç][aã]o de trabalho|tipo de admiss[aã]o|fonte da informa[cç][aã]o|anota[cç][oõ]es|data da proje[cç][aã]o do aviso pr[eé]vio indenizado)$/i;
      var inicios = []; L.forEach(function (l, i) { if (RX_PER.test(l) && L.slice(i + 1, i + 5).some(function (x) { return /^empregador$/i.test(x); })) inicios.push(i); });
      if (!inicios.length) return null;
      var depois = function (bl, rot) { var i = bl.findIndex(function (x) { return rot.test(x); }); if (i < 0) return ''; var out = []; for (var k = i + 1; k < bl.length && !ROT.test(bl[k]) && !/^cnpj/i.test(bl[k]); k++) out.push(bl[k]); return out.join(' '); };
      var contratos = inicios.map(function (ini, n) {
        var bl = L.slice(ini, inicios[n + 1] != null ? inicios[n + 1] : L.length), per = RX_PER.exec(bl[0]);
        var c = { empregador: titulo(depois(bl, /^empregador$/i).replace(/\.$/, '')), cnpj: '', admissao: br2iso(per[1]), saida: per[2] ? br2iso(per[2]) : '', cargo: '', salarios: [], contratual: null };
        var cn = bl.filter(function (x) { return /^cnpj:/i.test(x); })[0]; if (cn) c.cnpj = dig(cn);
        c.cargo = titulo(depois(bl, /^cargo$/i));
        var sc = depois(bl, /^sal[aá]rio contratual$/i); if (sc) c.contratual = num(sc);
        /* as anotações: cada uma começa por uma data; as linhas seguintes sem data continuam a mesma */
        var ia = bl.findIndex(function (x) { return /^anota[cç][oõ]es$/i.test(x); }), an = [];
        if (ia >= 0) bl.slice(ia + 1).forEach(function (x) { if (/^\d{2}\/\d{2}\/\d{4}( a \d{2}\/\d{2}\/\d{4})? ?- /.test(x) || !an.length) an.push(x); else an[an.length - 1] += ' ' + x; });
        var vistos = {};
        an.forEach(function (x) {
          var m = /^(\d{2}\/\d{2}\/\d{4})(?: a \d{2}\/\d{2}\/\d{4})? ?- ?(.*)$/.exec(x); if (!m) return;
          var resto = m[2], reg = br2iso(m[1]), s1 = /sal[aá]rio definido para r\$\s*([\d.]+,\d{2})/i.exec(resto);
          if (/^cargo exercido de /i.test(resto) && !c.cargo) c.cargo = titulo(resto.replace(/^cargo exercido de /i, ''));
          if (!s1) return;
          var ef = /com efeito a partir de\s*(\d{2}\/\d{2}\/\d{4})/i.exec(resto), de = ef ? br2iso(ef[1]) : reg, chave = reg.slice(0, 7);
          c.salarios.push({ de: de, valor: num(s1[1]), registro: reg, retroativo: !!ef && de < reg, valido: !vistos[chave], admissao: de === c.admissao });
          vistos[chave] = 1;
        });
        return c;
      }).filter(function (c) { return c.empregador; });
      return contratos.length ? { contratos: contratos } : null;
    },
    /* RN-5 / RN-21: o holerite. Os 2 leiautes conhecidos: "Demonstrativo de pagamento" (Cód. · Descrição · Qtde. · Vencimentos ·
       Descontos; TOTAIS; LÍQUIDO:; bloco Bases) e "Folha mensal" (Código · Descrição · Referência · Vencimentos · Descontos; Total de
       Vencimentos / Total de Descontos; Valor Líquido; rodapé Salário Base, Base Cálc. FGTS, F.G.T.S do Mês). A segunda cópia na mesma
       página (folhas que imprimem 2 vias) conta uma vez. Nada de CPF nem de dados do banco. */
    lerHolerite: function (texto) {
      var t = String(texto || '').replace(/ /g, ' ').replace(/\r/g, '');
      var plano = t.normalize('NFD').replace(/[̀-ͯ]/g, '');
      var marca = /demonstrativo de pagamento|folha mensal|recibo de pagamento de sal/ig, pos = [], m;
      while ((m = marca.exec(plano))) pos.push(m.index);
      if (pos.length >= 2) { t = t.slice(0, pos[1]); plano = plano.slice(0, pos[1]); }
      var linhas = t.split('\n').map(function (l) { return l.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
      var r = { competencia: '', empregador: '', admissao: '', salarioBase: null, bruto: null, descontosTotal: null, liquido: null, inss: null, irrf: null, adiantamento: null,
        beneficios: [], descontos: [], vencimentos: [], fgtsMes: null, baseFgts: null };
      var achaNum = function (rx) { for (var i = 0; i < linhas.length; i++) { var x = rx.exec(linhas[i]); if (x) { var v = num(linhas[i].slice(x.index + x[0].length)); if (v != null) return v; } } return null; };
      if ((m = /m[eê]s\s*\/\s*ano\s*:?\s*(\d{2})\/(\d{4})/i.exec(plano))) r.competencia = m[2] + '-' + m[1];
      else if ((m = /\b(janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)\s+(?:de\s+)?(20\d{2})/i.exec(plano))) r.competencia = m[2] + '-' + ('0' + MESES[m[1].toLowerCase()]).slice(-2);
      else if ((m = /compet[eê]ncia\s*:?\s*(\d{2})\/(\d{4})/i.exec(plano))) r.competencia = m[2] + '-' + m[1];
      if ((m = /(?:empresa|empregador|raz[aã]o social)\s*:\s*([^\n]+)/i.exec(plano))) r.empregador = titulo(m[1].replace(/\b(?:cnpj|cpf|endere)\w*.*$/i, '').replace(/[\d.\/-]{11,}.*$/, '').trim());
      if ((m = /data de admiss[aã]o\s*:?\s*(\d{2}\/\d{2}\/\d{4})/i.exec(plano))) r.admissao = br2iso(m[1]);
      /* as rubricas: código, descrição, (referência), valor — vencimento ou desconto pela descrição */
      var RX = /^(\d{1,5})\s+(.+?)\s+((?:\d+(?:[.,]\d+)?%?\s+)?)(\d{1,3}(?:\.\d{3})*,\d{2})$/;
      var DESC = /\binss\b|i\.n\.s\.s|imposto|\birrf?\b|i\.r\.r\.f|desc|adiant|vale[ -]?(?:refei|alim|transp)|\bva\/vr\b|\bvr\b|\bva\b|\bvt\b|pens[aã]o aliment|plano|odont|copart|contrib|sindic|falta/i;
      linhas.forEach(function (l) {
        var x = RX.exec(l); if (!x) return;
        var nome = x[2].trim(), v = num(x[4]), ref = x[3].trim();
        if (/^(totais|total|base|valor|liquido|salario base)\b/i.test(nome)) return;
        if (DESC.test(nome) && !/aux[ií]lio|benef[ií]cio/i.test(nome)) {
          r.descontos.push({ nome: titulo(nome), valor: v, ref: ref });
          if (/\binss\b|i\.n\.s\.s/i.test(nome)) r.inss = (r.inss || 0) + v;
          else if (/imposto de renda|\birrf?\b|i\.r\.r\.f/i.test(nome)) r.irrf = (r.irrf || 0) + v;
          else if (/adiant/i.test(nome)) r.adiantamento = (r.adiantamento || 0) + v;
          else if (/refei|alim|\bva\b|\bvr\b|va\/vr/i.test(nome)) r.beneficios.push({ tipo: /alim/i.test(nome) && !/refei|vr/i.test(nome) ? 'va' : 'vr', nome: titulo(nome), valor: null, desconto: v });
          else if (/transp|\bvt\b/i.test(nome)) r.beneficios.push({ tipo: 'vt', nome: titulo(nome), valor: null, desconto: v });
        } else {
          r.vencimentos.push({ nome: titulo(nome), valor: v, ref: ref });
          if (/creche|infantil|bab[aá]/i.test(nome)) r.beneficios.push({ tipo: 'creche', nome: titulo(nome), valor: v });
          else if (/aux[ií]lio|benef[ií]cio/i.test(nome)) r.beneficios.push({ tipo: /educa/i.test(nome) ? 'educacao' : /home/i.test(nome) ? 'homeoffice' : 'outro', nome: titulo(nome), valor: v });
          else if (r.salarioBase == null && /sal[aá]rio|dias normais|mensalista|horas normais/i.test(nome)) r.salarioBase = v;
        }
      });
      /* os totais */
      linhas.forEach(function (l) {
        var vs = (l.match(/\d{1,3}(?:\.\d{3})*,\d{2}/g) || []).map(function (s) { return num(s); });
        if (/^totais\b/i.test(l) && vs.length >= 2) { r.bruto = vs[0]; r.descontosTotal = vs[1]; }
        if (/total de vencimentos/i.test(l) && vs.length) { r.bruto = vs[0]; if (/total de descontos/i.test(l) && vs.length >= 2) r.descontosTotal = vs[1]; }
        if (/total de descontos/i.test(l) && !/total de vencimentos/i.test(l) && vs.length) r.descontosTotal = vs[0];
      });
      r.liquido = achaNum(/valor l[ií]quido|l[ií]quido a receber|\bl[ií]quido\s*:/i);
      var sb = achaNum(/sal[aá]rio base\s*:?|^sal[aá]rio\s*:/i); if (sb != null) r.salarioBase = sb;
      r.baseFgts = achaNum(/base (?:de |c[aá]lc\.? )?fgts/i);
      r.fgtsMes = achaNum(/valor dep\.? fgts|f\.?g\.?t\.?s\.? do m[eê]s/i);
      if (r.bruto == null && r.vencimentos.length) r.bruto = n2(r.vencimentos.reduce(function (s, x) { return s + x.valor; }, 0));
      if (r.inss != null) r.inss = n2(r.inss); if (r.irrf != null) r.irrf = n2(r.irrf);
      r.achados = ['bruto', 'inss', 'irrf', 'liquido'].filter(function (k) { return r[k] != null; }).length;
      r.confere = r.bruto != null && r.descontosTotal != null && r.liquido != null ? Math.abs(r.bruto - r.descontosTotal - r.liquido) < 1 : null;
      return r;
    },
    /* RN-4: o extrato do FGTS (Fgts.lerExtrato) → vínculo + o bruto estimado de cada mês (depósito ÷ 8%) + os extras */
    daFgts: function (ext) {
      if (!ext) return null;
      var meses = {}, extras = [];
      (ext.lancs || []).forEach(function (l) {
        var t = N(l.t); if (!(l.v > 0)) return;
        if (/13|decimo|multa|rescis|ferias|indeniz/.test(t)) { extras.push(l); return; }
        if (!/115|deposito/.test(t)) return;
        var c = /(janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)\s*\/?\s*(20\d{2})/.exec(t);
        var mes = c ? c[2] + '-' + ('0' + MESES[c[1]]).slice(-2) : mesMais(String(l.d).slice(0, 7), -1);
        meses[mes] = n2((meses[mes] || 0) + l.v);
      });
      var est = {}; Object.keys(meses).forEach(function (m) { est[m] = n2(meses[m] / 0.08); });
      return { empregador: titulo(ext.empregador), cnpj: dig(ext.cnpj), admissao: ext.admissao, saida: ext.afastamento, estimado: est, extras: extras };
    },

    /* ---------- a prévia (RN-8): Carteira > holerite > FGTS (estimado) > declaração ---------- */
    previa: function (o) {
      var linhas = [], vincs = [], hol = (o.holerites || []).filter(Boolean), fg = (o.fgts || []).filter(Boolean);
      var acha = function (nome, cnpj) { return vincs.filter(function (v) { return (cnpj && v.cnpj && v.cnpj === cnpj) || parecido(v.empregador, nome); })[0]; };
      ((o.carteira && o.carteira.contratos) || []).forEach(function (c) {
        var v = { empregador: c.empregador, cnpj: c.cnpj, admissao: c.admissao, saida: c.saida, cargo: c.cargo, tipo: 'clt' }; vincs.push(v);
        c.salarios.forEach(function (s) { linhas.push({ v: v, de: s.de, bruto: s.valor, fonte: 'carteira', retroativo: !!s.retroativo, admissao: !!s.admissao, marcado: s.valido !== false, trocado: s.valido === false }); });
      });
      fg.forEach(function (f) {
        var v = acha(f.empregador, f.cnpj);
        if (!v) {
          v = { empregador: f.empregador, cnpj: f.cnpj, admissao: f.admissao, saida: f.saida, tipo: 'clt' }; vincs.push(v);
          /* sem Carteira: o bruto estimado pelo FGTS, um período por valor (P-1: só meses passados) */
          var ult = null; Object.keys(f.estimado).sort().forEach(function (m) { if (m >= hoje().slice(0, 7)) return; var b = f.estimado[m];
            if (!ult || Math.abs(ult.bruto - b) > ult.bruto * 0.01) { ult = { v: v, de: m + '-01', bruto: b, fonte: 'fgts', marcado: true }; linhas.push(ult); } });
        }
        v.fgts = f;
      });
      hol.forEach(function (h) {
        var v = acha(h.empregador, '') || (vincs.length === 1 ? vincs[0] : null);
        if (!v) { v = { empregador: h.empregador || tr('Empregador do holerite', 'Payslip employer', 'Empleador de la nómina'), admissao: h.admissao, saida: '', tipo: 'clt' }; vincs.push(v); }
        (v.hols = v.hols || []).push(h);
        var b = h.salarioBase != null ? h.salarioBase : h.bruto, mesH = h.competencia;
        var ja = linhas.filter(function (l) { return l.v === v && l.marcado && l.de.slice(0, 7) <= mesH; }).sort(function (a, c) { return a.de < c.de ? 1 : -1; })[0];
        if (!ja || Math.abs(ja.bruto - b) > 0.01) linhas.push({ v: v, de: mesH + '-01', bruto: b, fonte: 'holerite', liquido: h.liquido, h: h, marcado: true });
        else { ja.fonte2 = 'holerite'; ja.h = h; }
      });
      /* conferência de cada linha */
      linhas.forEach(function (l) {
        var f = l.v.fgts, mes = l.de.slice(0, 7), c = [];
        if (f) { var e = f.estimado[mes] || f.estimado[mesMais(mes, 1)]; c.push(e == null ? tr('FGTS: sem extrato desse período', 'FGTS: no statement for this period', 'FGTS: sin extracto de ese período') : Math.abs(e - l.bruto) <= Math.max(1, l.bruto * 0.02) ? tr('FGTS: igual', 'FGTS: same', 'FGTS: igual') : tr('FGTS: ', 'FGTS: ', 'FGTS: ') + fmt(e)); }
        if (l.h || l.fonte2) c.push(tr('holerite: igual', 'payslip: same', 'nómina: igual'));
        if (l.trocado) c = [tr('trocado no mesmo mês pelo de cima', 'replaced in the same month by the one above', 'sustituido en el mismo mes por el de arriba')];
        l.conf = c.join(' · ');
        l.ok = !l.trocado && !c.some(function (x) { return /sem extrato|no statement|sin extracto/.test(x); }) && c.length > 0;
      });
      linhas.sort(function (a, b) { return a.v === b.v ? (a.de < b.de ? 1 : -1) : vincs.indexOf(a.v) - vincs.indexOf(b.v); });
      return { quem: o.quem || '', vincs: vincs, linhas: linhas, holerites: hol, extras: fg.reduce(function (s, f) { return s.concat(f.extras.map(function (x) { return { e: f.empregador, l: x }; })); }, []) };
    },
    /* o holerite × o banco: o adiantamento e o líquido do mês, cada um com ✓ (RN-21) */
    conferirHolerite: function (h, v) {
      var mes = h.competencia, ch = chaves(v ? v.empregador : h.empregador), out = [];
      var cand = Gasto.todos().filter(function (g) { var d = String(g.data); return (g.fluxo === 'entrada' || g.grupo === 'RENDA') && d >= mes + '-01' && d <= mesMais(mes, 1) + '-10' && (!ch.length || ch.some(function (w) { return chaves([g.desc, g.descRobo].join(' ')).indexOf(w) >= 0; })); });
      [['adiantamento', tr('adiantamento', 'advance', 'anticipo')], ['liquido', tr('líquido', 'net', 'neto')]].forEach(function (k) {
        var val = h[k[0]]; if (!(val > 0)) return;
        var g = cand.filter(function (x) { return Math.abs(Math.abs(x.valor) - val) <= 1; })[0];
        out.push({ k: k[0], nome: k[1], valor: val, g: g || null, dia: g ? String(g.data).slice(8, 10) : '' });
      });
      return { itens: out, total: n2(out.reduce(function (s, x) { return s + x.valor; }, 0)), tudo: out.length > 0 && out.every(function (x) { return x.g; }) };
    },
    /* gravar a prévia: cria (ou acha) o vínculo e o salário dele; cada linha marcada vira um valor da linha do tempo */
    gravar: function (p) {
      var foto = window.Importacoes ? Importacoes.antes(tr('Histórico de salários', 'Salary history', 'Historial de salarios')) : null, n = 0;
      p.vincs.forEach(function (pv) {
        var ls = p.linhas.filter(function (l) { return l.v === pv && l.marcado; }).sort(function (a, b) { return a.de < b.de ? -1 : 1; });
        var quem = pv.quem != null ? pv.quem : p.quem;
        var v = lista().filter(function (x) { return N(x.quem) === N(quem) && ((pv.cnpj && x.cnpj === pv.cnpj) || parecido(x.empregador, pv.empregador)); })[0];
        if (!v) { v = { id: novoId(), quem: quem, empregador: pv.empregador, cnpj: pv.cnpj || '', tipo: pv.tipo || 'clt', admissao: pv.admissao || (ls[0] || {}).de || '', saida: pv.saida || '', cargo: pv.cargo || '', origem: 'importacao', criadoEm: hoje() }; lista().push(v); }
        else { if (pv.admissao && (!v.admissao || pv.admissao < v.admissao)) v.admissao = pv.admissao; if (pv.saida) v.saida = pv.saida; if (pv.cnpj && !v.cnpj) v.cnpj = pv.cnpj; if (pv.cargo) v.cargo = pv.cargo; }
        /* CA-3: os números de cada mês com holerite ficam no vínculo */
        (pv.hols || []).forEach(function (h) { if (!h.competencia) return; v.holerites = v.holerites || {};
          v.holerites[h.competencia] = { bruto: n2(h.bruto), inss: n2(h.inss), irrf: n2(h.irrf), liquido: n2((h.liquido || 0) + (h.adiantamento || 0)) }; });
        if (!ls.length) return;
        var r = API.atual(v);
        if (!r) {
          var ult = ls[ls.length - 1];
          r = Salarios.salvar({ quem: quem, fonte: v.empregador, tipo: v.tipo === 'pj' ? 'pj' : v.tipo === 'prolabore' ? 'prolabore' : 'clt', base: 'bruto', valor: ult.bruto, calcular: true,
            desde: v.admissao || ls[0].de, ate: v.saida || '', dia: 5, regra: 'diaUtil' }, 'complementar');
          r.vinculoId = v.id; r.sal.origemImport = ls[0].fonte;
          r.sal.valores = [];
        }
        ls.forEach(function (l) {
          var c = calcula(r, l.bruto, 'bruto');
          if (l.h && l.h.liquido > 0) c = { bruto: l.bruto, inss: l.h.inss != null ? l.h.inss : c.inss, irrf: l.h.irrf != null ? l.h.irrf : c.irrf, liquido: n2(l.h.liquido + (l.h.adiantamento || 0)) };
          API.novoValor(r.id, { de: l.de, valor: l.bruto, base: 'bruto', calc: c, fonte: l.fonte2 ? l.fonte + '+' + l.fonte2 : l.fonte, retroativo: l.retroativo }); n++;
        });
        /* RN-21: os benefícios do holerite que a pessoa deixou marcados */
        (p.beneficios || []).filter(function (b) { return b.marcado && b.v === pv; }).forEach(function (b) {
          if (Beneficios.doSalario(r.id).some(function (x) { return x.tipo === b.tipo; })) return;
          Beneficios.salvar({ tipo: b.tipo, salarioId: r.id, quem: quem, valor: b.valor || 0, modo: b.valor ? 'renda' : 'desconto', obs: b.nome });
        });
      });
      if (foto) Importacoes.depois(foto);
      return n;
    },

    /* ---------- RN-7: a declaração confirma (ou cria) o vínculo do ano, com a média; nunca cria salário ---------- */
    daDeclaracao: function (d) {
      if (!d || casa()) return 0;
      var ano = String(d.anoCalendario || (d.exercicio ? d.exercicio - 1 : '') || ''), n = 0; if (!ano) return 0;
      (d.fontes || []).forEach(function (f) {
        if (!(Number(f.rendimentos) > 0)) return;
        var cn = dig(f.cnpj), v = lista().filter(function (x) { return (cn && x.cnpj === cn) || parecido(x.empregador, f.nome); })[0];
        if (!v) { v = { id: novoId(), quem: d.titular || '', empregador: titulo(f.nome), cnpj: cn, tipo: 'clt', admissao: ano + '-01-01', saida: ano + '-12-31', cargo: '', origem: 'declaracao', criadoEm: hoje() }; lista().push(v); }
        v.ir = v.ir || {}; v.ir[ano] = n2(f.rendimentos / 12); n++;
      });
      return n;
    }
  };

  /* ---------- a tela: o bloco "Trabalho" (RN-18) ---------- */
  function chipCaiu(v) {
    var m = mesMais(hoje().slice(0, 7), 0), c = API.caiu(v, m);
    if (!c.caiu) c = API.caiu(v, mesMais(m, -1));
    if (!c.caiu) return '';
    var ok = c.ok || !c.esperado;
    return '<span class="vc-caiu' + (ok ? ' ok' : ' dif') + '">' + esc(mesCurto(c.mes) + ': ' + tr('caiu ', 'landed ', 'llegó ') + fmt(c.caiu) + (ok ? ' ✓' : ' · ' + tr('esperado ', 'expected ', 'esperado ') + fmt(c.esperado))) + '</span>';
  }
  function linhaVinc(v) {
    var r = API.atual(v), e = API.empresaDoVinculo(v), tl = API.linha(v), ab = !!abertos[v.id];
    var agora = tl[0] || {}, bruto = r && r.sal ? API.salEm(r, hoje()).bruto : agora.bruto, liq = r ? (r.sal ? API.salEm(r, hoje()).liquido : Recorrente.valorEm(r, hoje())) : agora.liquido;
    var reaj = Math.max(0, tl.filter(function (x) { return x.fonte !== 'declaracao'; }).length - 1);
    /* PR #111 (defeito 2): sem admissão no vínculo, desde o primeiro valor da linha do tempo (o primeiro pró-labore); sem nada, "desde: sem data" */
    var ini = v.admissao || (tl.length ? tl[tl.length - 1].de : '');
    var h = '<div class="vc-item' + (ab ? ' aberto' : '') + '"><button type="button" class="vc-cab" data-acao="vc-abrir" data-id="' + esc(v.id) + '" aria-expanded="' + ab + '">' +
      '<span class="vc-nome"><b>' + (ab ? '▾ ' : '▸ ') + esc(API.nome(v)) + '</b><span class="t-sub">' + esc([e ? tr('PJ (pró-labore)', 'Company (partner draw)', 'Empresa (retiro de socio)') : API.tipoNome(v.tipo),
        (ini ? data(ini) : tr('desde: sem data', 'since: no date', 'desde: sin fecha')) + ' → ' + (v.saida ? data(v.saida) : tr('sem fim', 'open', 'sin fin')), reaj ? reaj + (reaj > 1 ? tr(' reajustes', ' raises', ' reajustes') : tr(' reajuste', ' raise', ' reajuste')) : ''].filter(Boolean).join(' · ')) + '</span></span>' +
      chipCaiu(v) +
      '<span class="vc-val">' + (bruto ? '<span class="t-sub">' + esc(tr('bruto ', 'gross ', 'bruto ') + fmt(bruto)) + '</span>' : '') + '<b class="up">' + fmt(liq || 0) + '</b></span></button>';
    if (ab) {
      h += '<div class="vc-corpo"><div class="small muted">' + esc(e ? tr('Histórico do pró-labore (o salário da PJ; os lucros ficam em Faturamento Empresas)', 'Partner draw history (the company salary; profits are under Company revenue)', 'Historial del retiro de socio (el salario de la empresa; los beneficios están en Facturación de empresas)') : tr('Histórico do salário', 'Salary history', 'Historial del salario')) + '</div>' +
        '<ol class="vc-tl">' + (tl.length ? tl.map(function (x) {
          var fontes = String(x.fonte).split('+').map(API.fonteNome).join(' · ');
          return '<li><b>' + fmt(x.bruto || x.liquido) + '</b><span>' + esc(tr('desde ', 'from ', 'desde ') + data(x.de) + (x.ate ? tr(' até ', ' to ', ' hasta ') + data(x.ate) : '') + (x.retroativo ? tr(' (retroativo)', ' (backdated)', ' (retroactivo)') : x.admissao ? tr(' (admissão)', ' (hiring)', ' (contratación)') : '')) + '</span>' +
            '<span class="vc-fonte">' + esc(fontes + (x.bruto && x.liquido ? ' · ' + tr('líquido ', 'net ', 'neto ') + fmt(x.liquido) : '')) + '</span></li>';
        }).join('') : '<li class="muted">' + esc(tr('Sem valores ainda.', 'No amounts yet.', 'Sin valores todavía.')) + '</li>') + '</ol>' +
        '<div class="vc-acoes">' + (r && r.sal ? '<button type="button" class="btn sm" data-acao="vc-novo-valor" data-id="' + esc(v.id) + '">' + esc(tr('Novo valor a partir de…', 'New amount from…', 'Nuevo valor a partir de…')) + '</button>' : '') +
          (r ? '<button type="button" class="btn sm" data-acao="' + (r.sal ? 'sal-cad-editar' : 'renda-editar') + '" data-id="' + esc(r.id) + '">' + esc(tr('Editar', 'Edit', 'Editar')) + '</button>' : '') +
          (e ? '<button type="button" class="btn sm" data-acao="vc-fiscal-pj">' + esc(tr('Ver no FiscalONE → PJ', 'See in FiscalONE → Company', 'Ver en FiscalONE → Empresa')) + '</button>' : '') +
          (!v.saida ? '<button type="button" class="btn sm" data-acao="vc-encerrar" data-id="' + esc(v.id) + '">' + esc(tr('Encerrar vínculo', 'End this job', 'Cerrar empleo')) + '</button>' : '') + '</div></div>';
    }
    return h + '</div>';
  }
  API.abrir = function (id, sim) { abertos[id] = sim == null ? !abertos[id] : !!sim; };
  API.bloco = function () {
    if (casa()) return '';
    API.migrar();
    var h = hoje(), at = lista().filter(function (v) { return !v.saida || v.saida >= h; }), enc = lista().filter(function (v) { return v.saida && v.saida < h; }), mes = Salarios.doMes(h);
    /* PR #111 (defeito 3): os cartões contam todo vínculo em vigor; o PJ entra pelo pró-labore (o da linha do tempo; bruto e IR do Cofre) */
    at.forEach(function (v) {
      var e = API.empresaDoVinculo(v); if (!e) return;
      var tl = API.linha(v), pl = e.prolabore || {}; if (!tl.length && !(pl.liquido > 0)) return;
      mes.n++; mes.liquido += tl.length ? tl[0].liquido : Number(pl.liquido) || 0; mes.bruto += Number(pl.bruto) || 0; mes.irrf += Number(pl.irrf) || 0;
    });
    var out = '<section class="card" id="renda-trabalho"><div class="card-head"><h3 data-ajuda="renda-salario">' + esc(tr('Trabalho', 'Work', 'Trabajo')) + '</h3>' +   /* o lugar "Cadastrar salário" do AssistONE (assistone-mapa.json) */
      '<button type="button" class="btn sm" data-acao="vc-importar">' + esc(tr('Importar histórico', 'Import history', 'Importar historial')) + '</button></div>';
    if (!lista().length) return out + '<p class="small muted" style="margin:0">' + esc(tr('Nenhum trabalho cadastrado. Use "+ Nova renda" (Salário CLT, Pró-labore ou PJ) ou importe o histórico pelo PDF da Carteira de Trabalho, os holerites e o FGTS.',
      'No work yet. Use "+ New income" (Salary, Partner draw or Contractor) or import the history from the Work Card PDF, payslips and FGTS.', 'Ningún trabajo todavía. Usa "+ Nuevo ingreso" o importa el historial.')) + '</p></section>';
    if (mes.n) out += '<div class="kpis kpis-3">' +
      kpiB(tr('Cai na conta por mês', 'Net per month', 'Llega a la cuenta por mes'), fmt(mes.liquido), null, mes.n + (mes.n > 1 ? tr(' em vigor', ' in force', ' vigentes') : tr(' em vigor', ' in force', ' vigente')), 'up') +
      kpiB(tr('Bruto por mês', 'Gross per month', 'Bruto por mes'), mes.bruto ? fmt(mes.bruto) : '—') +
      kpiB(tr('IR na fonte por mês', 'Tax withheld', 'IR retenido por mes'), fmt(mes.irrf), null, mes.bruto ? pnum(mes.irrf / mes.bruto * 100, 1) + '%' : '') + '</div>';
    out += '<div class="vc-lista">' + at.map(linhaVinc).join('') + '</div>';
    if (enc.length) out += '<details class="vc-enc"><summary>' + esc(tr('Encerrados (' + enc.length + ')', 'Ended (' + enc.length + ')', 'Cerrados (' + enc.length + ')')) + '</summary><div class="vc-lista">' + enc.map(linhaVinc).join('') + '</div></details>';
    return out + '</section>';
  };

  /* ---------- RN-19: Faturamento Empresas (só leitura de PJ.resumo e dos saldos da PJ) ---------- */
  API.blocoEmpresas = function () {
    if (casa() || !window.PJ) return '';
    var es = window.CofreEmpresa && CofreEmpresa.ordenadas ? CofreEmpresa.ordenadas() : empresas(); if (!es.length) return '';
    var m = hoje().slice(0, 7);
    var out = '<section class="card" id="renda-empresas"><div class="card-head"><h3>' + esc(tr('Faturamento Empresas', 'Company revenue', 'Facturación de empresas')) + '</h3></div>' +
      '<p class="tiny muted" style="margin:0 0 10px">' + esc(tr('Lido do Cofre da empresa e do FiscalONE → PJ: nada novo para cadastrar. O faturamento é receita da empresa; para você, só o que chega (pró-labore e lucros).',
        'Read from the Company vault and FiscalONE → Company: nothing new to add. Revenue belongs to the company; yours is only what reaches you (partner draw and profits).', 'Leído del Cofre de la empresa y de FiscalONE → Empresa: nada nuevo que registrar. La facturación es de la empresa; lo tuyo es solo lo que te llega.')) + '</p>';
    es.forEach(function (e) {
      /* o mês mais recente com movimento da empresa (faturamento, pró-labore ou lucros), até 3 meses atrás */
      var mm = m, r = PJ.resumo(e, m);
      for (var k = 1; k <= 3 && !(r.faturamento || r.prolabore || r.lucros); k++) { mm = mesMais(m, -k); r = PJ.resumo(e, mm); }
      var saldos = PJ.saldos(e), usd = saldos.filter(function (s) { return s.moeda === 'USD' || /intern|us\$|usd|dolar|d[oó]lar/i.test(s.conta || ''); }), brl = saldos.filter(function (s) { return usd.indexOf(s) < 0; });
      var soma = function (l) { return n2(l.reduce(function (s, x) { return s + (Number(x.saldo) || 0); }, 0)); };
      var socio = e.quem || (e.socio ? titulo(String(e.socio).split(/\s+/)[0]) : '');
      out += '<div class="vc-emp"><div class="vc-emp-cab"><b>' + esc(titulo(e.razao || e.cnpj || '')) + '</b>' + (socio ? ' <span class="t-sub">· ' + esc(tr('sócio(a): ', 'partner: ', 'socio(a): ') + socio) + '</span>' : '') + '</div>' +
        '<div class="kpis kpis-3">' +
        kpiB(tr('Lucros que chegaram para você', 'Profits that reached you', 'Beneficios que te llegaron') + ' (' + mesCurto(mm) + ')', fmt(r.lucros), null, tr('renda isenta · não é salário', 'tax-free income · not salary', 'ingreso exento · no es salario'), 'up') +
        kpiB(tr('Faturamento da empresa', 'Company revenue', 'Facturación de la empresa') + ' (' + mesCurto(mm) + ')', fmt(r.faturamento), null, tr('receita da empresa, não sua', 'company income, not yours', 'ingreso de la empresa, no tuyo')) +
        kpiB(tr('Ficou na empresa / em dólar', 'Left in the company / in dollars', 'Quedó en la empresa / en dólares'), (usd.length ? 'US$ ' + pnum(soma(usd), 2) : '') + (usd.length && brl.length ? ' + ' : '') + (brl.length || !usd.length ? fmt(soma(brl)) : ''), null, tr('caixa: aparece no patrimônio', 'cash: shows in net worth', 'caja: aparece en el patrimonio')) + '</div>' +
        '<p class="tiny" style="margin:6px 0 0"><button type="button" class="linkinho" data-acao="vc-fiscal-pj">' + esc(tr('Detalhe no FiscalONE → PJ (notas, DAS, Fator R) ›', 'Details in FiscalONE → Company (invoices, DAS, Factor R) ›', 'Detalle en FiscalONE → Empresa (facturas, DAS, Factor R) ›')) + '</button>' +
        (r.prolabore ? ' <span class="muted">· ' + esc(tr('o pró-labore aparece em Trabalho, acima', 'the partner draw shows under Work, above', 'el retiro de socio aparece en Trabajo, arriba')) + '</span>' : '') + '</p></div>';
    });
    return out + '</section>';
  };

  /* ---------- RN-2: a janela "Novo valor a partir de…" ---------- */
  window.abrirNovoValor = function (vid, semente) {
    var v = API.achar(vid), r = v && API.atual(v); if (!r || !r.sal) return;
    var s = semente || {}, at = API.salEm(r, hoje()), b = s.base || at.base || 'bruto', prox = mesMais(hoje().slice(0, 7), 1) + '-01';
    $('#assetModalTitle').textContent = tr('Novo valor a partir de…', 'New amount from…', 'Nuevo valor a partir de…');
    $('#assetModalBody').innerHTML = Verter.html('<p class="small muted" style="margin:0 0 10px">' + esc(API.nome(v) + ' · ' + API.tipoNome(v.tipo) + ' · ' + tr('hoje ', 'today ', 'hoy ') + fmt(b === 'bruto' ? at.bruto : at.liquido) + tr(' desde ', ' since ', ' desde ') + data(at.de || r.desde)) + '</p>' +
      '<input type="hidden" id="nvR" value="' + esc(r.id) + '"><input type="hidden" id="nvV" value="' + esc(v.id) + '">' +
      '<div class="grid g2">' + campo(b === 'bruto' ? tr('Novo salário bruto', 'New gross salary', 'Nuevo salario bruto') : tr('Novo valor líquido', 'New net amount', 'Nuevo valor neto'),
        '<input type="number" inputmode="decimal" data-dinheiro="1" id="nvValor" step="0.01" min="0" value="' + (s.valor || '') + '"><input type="hidden" id="nvBase" value="' + b + '">') +
      campo(tr('Vale a partir de', 'Valid from', 'Vale a partir de'), '<input type="date" id="nvDe" value="' + esc(s.de || prox) + '">') + '</div>' +
      '<fieldset class="sal-base"><legend>' + esc(tr('Motivo', 'Reason', 'Motivo')) + '</legend>' + [['dissidio', tr('Dissídio', 'Collective raise', 'Convenio colectivo')], ['aumento', tr('Aumento', 'Raise', 'Aumento')], ['promocao', tr('Promoção', 'Promotion', 'Ascenso')], ['correcao', tr('Correção (o valor anterior estava errado)', 'Correction (the previous amount was wrong)', 'Corrección (el valor anterior estaba mal)')]]
        .map(function (x, i) { return '<label class="sal-op"><input type="radio" name="nvMotivo" value="' + x[0] + '"' + ((s.motivo || 'dissidio') === x[0] ? ' checked' : '') + '> <span>' + esc(x[1]) + '</span></label>'; }).join('') + '</fieldset>' +
      '<div id="nvConta" class="aviso-box" style="margin-top:10px"></div>' +
      '<div class="f-actions"><button class="btn" data-close="assetModal">' + esc(tr('Cancelar', 'Cancel', 'Cancelar')) + '</button><button class="btn primary" data-acao="vc-nv-salvar">' + esc(tr('Salvar', 'Save', 'Guardar')) + '</button></div>');
    abrir('assetModal');
    var corpo = typeof corpoNovo === 'function' ? corpoNovo('#assetModalBody') : $('#assetModalBody');
    var conta = function () {
      var val = Number($('#nvValor').value) || 0, de = $('#nvDe').value || prox, ant = API.salEm(r, vespera(de)), c = val ? calcula(r, val, b) : null;
      var antes = b === 'bruto' ? ant.bruto : ant.liquido, pct = antes && val ? (val / antes - 1) * 100 : 0;
      $('#nvConta').innerHTML = Verter.html(c ? '<p class="small" style="margin:0">' + esc(tr('Fica assim: ', 'It becomes: ', 'Queda así: ')) + '<b>' + fmt(antes) + '</b>' + esc(tr(' até ', ' until ', ' hasta ') + data(vespera(de)) + ' → ') + '<b>' + fmt(val) + '</b>' +
        esc(tr(' de ', ' from ', ' desde ') + data(de) + tr(' em diante', ' on', ' en adelante') + (pct ? ' (' + (pct > 0 ? '+' : '') + pnum(pct, 1) + '%)' : '') + '. ' + tr('O histórico guarda os dois.', 'The history keeps both.', 'El historial guarda los dos.')) + '</p>' +
        '<p class="tiny muted" style="margin:4px 0 0">' + esc(tr('Cai na conta ', 'Lands in the account ', 'Llega a la cuenta ') + fmt(c.liquido) + '. ' + tr('A renda prevista, a Projeção e o IR do FiscalONE usam o valor novo só a partir dessa data.', 'Forecast income, the Projection and FiscalONE tax use the new amount only from that date.', 'El ingreso previsto, la Proyección y el IR de FiscalONE usan el valor nuevo solo desde esa fecha.')) + '</p>'
        : '<p class="small muted" style="margin:0">' + esc(tr('Escreva o valor novo.', 'Type the new amount.', 'Escribe el valor nuevo.')) + '</p>');
    };
    corpo.addEventListener('input', conta); corpo.addEventListener('change', conta); conta();
  };

  /* ---------- RN-8: "Importar histórico" (prévia editável) ---------- */
  function pessoasOpc(sel) {
    var l = (typeof Gasto !== 'undefined' ? Gasto.pessoas() : []).map(function (p) { return p.chave; }).filter(Boolean);
    lista().forEach(function (v) { if (v.quem && l.indexOf(v.quem) < 0) l.push(v.quem); });
    if (sel && l.indexOf(sel) < 0) l.unshift(sel);
    return l.map(function (q) { return '<option value="' + esc(q) + '"' + (q === sel ? ' selected' : '') + '>' + esc(q) + '</option>'; }).join('');
  }
  function telaImportar() {
    var p = imp && imp.p, out = '<div class="vc-passos">' + [
      ['carteira', tr('1. Carteira de Trabalho', '1. Work card', '1. Cartera de trabajo'), tr('o PDF (app Carteira de Trabalho → Contratos → Exportar PDF): todos os empregos e reajustes', 'the PDF (Work Card app → Contracts → Export PDF): all jobs and raises', 'el PDF (app Cartera de Trabajo → Contratos → Exportar PDF)'), '.pdf,.txt'],
      ['fgts', tr('2. Extratos do FGTS (opcional)', '2. FGTS statements (optional)', '2. Extractos del FGTS (opcional)'), tr('confere os valores', 'checks the amounts', 'confirma los valores'), '.pdf,.txt'],
      ['holerites', tr('3. Holerites', '3. Payslips', '3. Nóminas'), tr('PDF, TXT ou foto · benefícios, descontos e líquido', 'PDF, TXT or photo · benefits, deductions and net', 'PDF, TXT o foto · beneficios, descuentos y neto'), '.pdf,.txt,image/*'],
      ['banco', tr('4. Banco e declaração', '4. Bank and tax return', '4. Banco y declaración'), tr('usados só para conferir', 'used only to check', 'usados solo para confirmar'), '']].map(function (x) {
        var n = imp && imp.n[x[0]] ? imp.n[x[0]] : 0;
        return '<div class="vc-passo' + (n ? ' feito' : '') + '"><b>' + esc(x[1]) + '</b><span class="tiny muted">' + esc(n ? n + tr(' lido(s) · ', ' read · ', ' leído(s) · ') + x[2] : x[2]) + '</span>' +
          (x[3] ? '<label class="btn sm"><input type="file" class="hidden vc-arq" data-tipo="' + x[0] + '" accept="' + x[3] + '" multiple> ' + esc(tr('Escolher', 'Choose', 'Elegir')) + '</label>' : '') + '</div>';
      }).join('') + '</div>';
    if (!p || !p.linhas.length) return out + '<p class="small muted">' + esc(tr('Escolha os arquivos: o app lê aqui no aparelho, sem IA, e mostra tudo antes de gravar.', 'Pick the files: the app reads them on this device, without AI, and shows everything before saving.', 'Elige los archivos: la app los lee en el dispositivo, sin IA, y muestra todo antes de guardar.')) + '</p>' +
      '<div class="f-actions"><button class="btn" data-close="genModal">' + esc(tr('Cancelar', 'Cancel', 'Cancelar')) + '</button></div>';
    out += '<p class="small">' + esc(tr('Confira e corrija o que quiser antes de gravar: nome, data e valor são editáveis em cada linha. Nada muda nos lançamentos: isto monta o histórico do salário. Dá para desfazer por 7 dias.',
      'Check and fix anything before saving: name, date and amount can be edited on each row. Entries do not change: this builds the salary history. You can undo it for 7 days.', 'Revisa y corrige lo que quieras antes de guardar: nombre, fecha y valor se editan en cada fila. Puedes deshacerlo durante 7 días.')) + '</p>' +
      campo(tr('De quem é este histórico', 'Whose history is this', 'De quién es este historial'), '<select id="vcQuem">' + pessoasOpc(p.quem) + '</select>') +
      '<div class="tbl-wrap"><table class="tbl vc-previa"><thead><tr><th>' + esc(tr('Vínculo', 'Job', 'Empleo')) + '</th><th>' + esc(tr('A partir de', 'From', 'A partir de')) + '</th><th class="num">' + esc(tr('Salário bruto', 'Gross salary', 'Salario bruto')) + '</th><th>' + esc(tr('Fonte', 'Source', 'Fuente')) + '</th><th>' + esc(tr('Conferência', 'Check', 'Verificación')) + '</th><th>' + esc(tr('Entra?', 'Include?', '¿Entra?')) + '</th></tr></thead><tbody>' +
      p.linhas.map(function (l, i) {
        return '<tr class="' + (l.marcado ? '' : 'linha-off') + '"><td class="vc-c-nome" data-rot="' + esc(tr('Vínculo', 'Job', 'Empleo')) + '"><textarea class="vc-ed" rows="2" data-i="' + i + '" data-k="nome" aria-label="' + esc(tr('Vínculo', 'Job', 'Empleo')) + '">' + esc(l.v.empregador + ' · ' + API.tipoNome(l.v.tipo || 'clt').split(' (')[0]) + '</textarea></td>' +
          '<td data-rot="' + esc(tr('A partir de', 'From', 'A partir de')) + '"><input type="date" class="vc-ed" data-i="' + i + '" data-k="de" value="' + esc(l.de) + '" aria-label="' + esc(tr('A partir de', 'From', 'A partir de')) + '">' + (l.retroativo ? ' <span class="tiny muted">' + esc(tr('(retroativo)', '(backdated)', '(retroactivo)')) + '</span>' : l.admissao ? ' <span class="tiny muted">' + esc(tr('(admissão)', '(hiring)', '(contratación)')) + '</span>' : '') + '</td>' +
          '<td class="num" data-rot="' + esc(tr('Salário bruto', 'Gross salary', 'Salario bruto')) + '"><input type="text" inputmode="decimal" class="vc-ed num" data-i="' + i + '" data-k="bruto" value="' + esc(fmt(l.bruto)) + '" aria-label="' + esc(tr('Salário bruto', 'Gross salary', 'Salario bruto')) + '"></td>' +
          '<td class="small" data-rot="' + esc(tr('Fonte', 'Source', 'Fuente')) + '">' + esc([API.fonteNome(l.fonte)].concat(l.fonte2 ? [API.fonteNome(l.fonte2)] : []).join(' + ')) + '</td>' +
          '<td class="small ' + (l.ok ? 'up' : 'muted') + '" data-rot="' + esc(tr('Conferência', 'Check', 'Verificación')) + '">' + esc(l.conf || '—') + '</td>' +
          '<td class="vc-c-ok" data-rot="' + esc(tr('Entra?', 'Include?', '¿Entra?')) + '"><label class="vc-toque"><input type="checkbox" class="vc-ok" data-i="' + i + '"' + (l.marcado ? ' checked' : '') + ' aria-label="' + esc(tr('Entra', 'Include', 'Entra')) + '"></label></td></tr>';
      }).join('') + '</tbody></table></div>';
    /* RN-21: o que os holerites trouxeram */
    p.holerites.forEach(function (h) {
      var v = p.vincs.filter(function (x) { return (x.hols || []).indexOf(h) >= 0; })[0], cf = API.conferirHolerite(h, v);
      out += '<div class="vc-hol"><b>' + esc(tr('O que o holerite trouxe', 'What the payslip brought', 'Lo que trajo la nómina') + (h.competencia ? ' (' + mesData(h.competencia) + ')' : '')) + '</b><div class="grid g3">' +
        '<div><div class="tiny muted">' + esc(tr('Benefícios achados (confirmar)', 'Benefits found (confirm)', 'Beneficios encontrados (confirmar)')) + '</div>' + (h.beneficios.length ? h.beneficios.map(function (b) {
          var k = p.beneficios.indexOf(b); return '<label class="linha-check small"><input type="checkbox" class="vc-ben" data-k="' + k + '"' + (b.marcado ? ' checked' : '') + '> ' + esc(b.nome + (b.valor ? ' ' + fmt(b.valor) : b.desconto != null ? ' (' + tr('desconto ', 'deduction ', 'descuento ') + fmt(b.desconto) + ')' : '')) + '</label>'; }).join('') : '<span class="small muted">—</span>') + '</div>' +
        '<div><div class="tiny muted">' + esc(tr('Descontos', 'Deductions', 'Descuentos')) + '</div><div class="small">' + esc(['INSS ' + fmt(h.inss || 0), 'IR ' + fmt(h.irrf || 0)].join(' · ')) + '</div>' +
          (h.adiantamento ? '<div class="small">' + esc(tr('Adiantamento quinzenal ', 'Mid-month advance ', 'Anticipo quincenal ') + fmt(h.adiantamento)) + '</div>' : '') + '<div class="small">' + esc(tr('Líquido ', 'Net ', 'Neto ') + fmt(h.liquido || 0)) + '</div></div>' +
        '<div><div class="tiny muted">' + esc(tr('Conferência com o banco', 'Check against the bank', 'Verificación con el banco')) + '</div>' + (cf.itens.length ? cf.itens.map(function (x) {
          return '<div class="small ' + (x.g ? 'up' : 'muted') + '">' + esc((x.g ? tr('dia ', 'day ', 'día ') + x.dia + ': ' : '') + fmt(x.valor) + (x.g ? ' ✓' : ' · ' + tr('não achei', 'not found', 'no encontrado')) + ' (' + x.nome + ')') + '</div>'; }).join('') : '<span class="small muted">—</span>') + '</div></div>' +
        (h.adiantamento ? '<p class="tiny muted" style="margin:6px 0 0">' + esc(tr('O salário cai em 2 partes; o app soma as duas para conferir o mês: ', 'The salary lands in 2 parts; the app adds both to check the month: ', 'El salario llega en 2 partes; la app suma las dos: ') + fmt(cf.total) + '.') + '</p>' : '') + '</div>';
    });
    if (p.extras.length) out += '<details class="vc-hol"><summary>' + esc(tr('Extras achados no FGTS (fora do salário): ', 'Extras found in FGTS (not salary): ', 'Extras en el FGTS (fuera del salario): ') + p.extras.length) + '</summary><p class="small muted">' +
      esc(p.extras.map(function (x) { return x.l.t + ' ' + data(x.l.d) + ' ' + fmt(x.l.v); }).join(' · ')) + '</p></details>';
    var n = p.linhas.filter(function (l) { return l.marcado; }).length;
    return out + '<div class="f-actions"><button class="btn" data-close="genModal">' + esc(tr('Cancelar', 'Cancel', 'Cancelar')) + '</button><button class="btn primary" data-acao="vc-gravar">' +
      esc(tr('Gravar ' + n + ' período(s)', 'Save ' + n + ' period(s)', 'Guardar ' + n + ' período(s)')) + '</button></div>';
  }
  function montar() {
    var quem = imp.p ? imp.p.quem : imp.quem;
    imp.p = API.previa({ carteira: imp.carteira, fgts: imp.fgts, holerites: imp.holerites, quem: quem });
    imp.p.beneficios = [];
    imp.p.vincs.forEach(function (v) { (v.hols || []).forEach(function (h) { h.beneficios.forEach(function (b) { b.v = v; b.marcado = true; imp.p.beneficios.push(b); }); }); });
  }
  function mostrar() { $('#genTitle').textContent = tr('Importar histórico de salários', 'Import salary history', 'Importar historial de salarios'); $('#genBody').innerHTML = Verter.html(telaImportar()); abrir('genModal'); $('#genModal').classList.add('larga'); }   /* a tabela da prévia pede a janela larga no computador */
  /* os arquivos (vários de uma vez, no Fundo): PDF pelo PdfTexto (com lixo antes do %PDF: corta), foto pelo Ocr, TXT direto */
  async function texto(a) {
    if (/^image\//.test(a.type)) return window.Ocr ? await Ocr.texto(a) : '';
    if (/\.txt$/i.test(a.name) || a.type === 'text/plain') return await a.text();
    var bytes = new Uint8Array(await a.arrayBuffer()), ini = -1;
    for (var i = 0; i < Math.min(bytes.length - 4, 4096); i++) if (bytes[i] === 37 && bytes[i + 1] === 80 && bytes[i + 2] === 68 && bytes[i + 3] === 70) { ini = i; break; }
    var arq = ini > 0 ? new File([bytes.slice(ini)], a.name, { type: 'application/pdf' }) : a;
    return await PdfTexto.extrair(arq, { linhas: true, aceitaVazio: true });
  }
  API.lerArquivos = async function (tipo, arqs) {
    imp = imp || { n: {}, holerites: [], fgts: [], carteira: null };
    var tarefa = 'vc-ler-' + Date.now(), temFundo = typeof Fundo !== 'undefined';
    if (temFundo) Fundo.comecar({ id: tarefa, titulo: tr('Lendo o histórico do trabalho…', 'Reading the work history…', 'Leyendo el historial laboral…'), aoAbrir: mostrar });
    for (var k = 0; k < arqs.length; k++) {
      var a = arqs[k], t = ''; if (temFundo) Fundo.passo(tarefa, tr('Lendo ', 'Reading ', 'Leyendo ') + a.name, k / arqs.length);
      try { t = await texto(a); } catch (e) { t = ''; }
      API.receberTexto(tipo, t);
    }
    if (temFundo) Fundo.terminar(tarefa, tr('Arquivos lidos: ', 'Files read: ', 'Archivos leídos: ') + arqs.length);
    montar(); mostrar();
  };
  API.receberTexto = function (tipo, t) {
    imp = imp || { n: {}, holerites: [], fgts: [], carteira: null };
    if (tipo === 'carteira') { var c = API.lerCarteira(t); if (c) { imp.carteira = imp.carteira ? { contratos: imp.carteira.contratos.concat(c.contratos) } : c; imp.n.carteira = (imp.n.carteira || 0) + 1; } }
    else if (tipo === 'fgts') { var f = window.Fgts ? API.daFgts(Fgts.lerExtrato(t)) : null; if (f) { imp.fgts.push(f); imp.n.fgts = (imp.n.fgts || 0) + 1; } }
    else if (tipo === 'holerites') { var h = API.lerHolerite(t); if (h.achados) { imp.holerites.push(h); imp.n.holerites = (imp.n.holerites || 0) + 1; } }
  };
  window.abrirImportarHistorico = function (amostra) {
    var q = (lista()[0] || {}).quem || '';
    imp = { n: {}, holerites: [], fgts: [], carteira: null, quem: q };
    if (amostra) { Object.keys(amostra).forEach(function (k) { (Array.isArray(amostra[k]) ? amostra[k] : [amostra[k]]).forEach(function (t) { API.receberTexto(k, t); }); }); montar(); }
    mostrar();
  };
  API._imp = function () { return imp; };

  /* ---------- o 📥 ---------- */
  function itensInbox() {
    return API.perguntas().map(function (q) {
      if (q.tipo === 'mudou') { var s = q.s, a = ' data-id="' + esc(s.v.id) + '" data-de="' + esc(s.de) + '" data-novo="' + s.novo + '"';
        return '<li class="inb-item vc-pq"><div><b>💼 ' + esc(s.v.empregador + ': ' + tr('o salário que caiu mudou nos últimos 2 meses', 'the salary that landed changed in the last 2 months', 'el salario que llegó cambió en los últimos 2 meses')) + '</b>' +
          '<span class="t-sub">' + esc(tr('de ', 'from ', 'de ') + fmt(s.antes) + tr(' para ', ' to ', ' a ') + fmt(s.novo) + tr(' líquido. O salário mudou?', ' net. Did the salary change?', ' neto. ¿Cambió el salario?')) + '</span></div>' +
          '<span class="inb-acoes"><button type="button" class="btn sm primary" data-acao="vc-p-sim"' + a + '>' + esc(tr('Sim, informar o valor novo e a data', 'Yes, enter the new amount and date', 'Sí, indicar el valor nuevo y la fecha')) + '</button>' +
          '<button type="button" class="btn sm" data-acao="vc-p-nao"' + a + '>' + esc(tr('Não, foi extra', 'No, it was extra', 'No, fue extra')) + '</button></span></li>'; }
      if (q.tipo === 'pj') { var t = q.t, b = ' data-id="' + esc(t.id) + '"';
        return '<li class="inb-item vc-pq"><div><b>🏢 ' + esc(tr('Transferência da ', 'Transfer from ', 'Transferencia de ') + titulo(q.e.razao || '') + ': ' + fmt(Math.abs(t.valor)) + tr(' em ', ' on ', ' el ') + data(t.data)) + '</b>' +
          '<span class="t-sub">' + esc(tr('É pró-labore ou distribuição de lucros? (o pró-labore fixo o app já reconhece sozinho)', 'Is it partner draw or profit distribution? (the fixed partner draw is recognised automatically)', '¿Es retiro de socio o reparto de beneficios?')) + '</span></div>' +
          '<span class="inb-acoes"><button type="button" class="btn sm primary" data-acao="vc-pj-lucros"' + b + '>' + esc(tr('Distribuição de lucros', 'Profit distribution', 'Reparto de beneficios')) + '</button>' +
          '<button type="button" class="btn sm" data-acao="vc-pj-prolabore"' + b + '>' + esc(tr('Pró-labore', 'Partner draw', 'Retiro de socio')) + '</button></span></li>'; }
      var g = q.g, c = ' data-id="' + esc(g.id) + '"';
      return '<li class="inb-item vc-pq"><div><b>💼 ' + esc(q.v.empregador + ': ' + tr('entrada fora do normal, ', 'unusual income, ', 'ingreso fuera de lo normal, ') + fmt(Math.abs(g.valor)) + tr(' em ', ' on ', ' el ') + data(g.data)) + '</b>' +
        '<span class="t-sub">' + esc(tr('Bem acima do salário. O que é? Se tiver o holerite do mês, mande: o app separa sozinho.', 'Well above the salary. What is it? If you have that month’s payslip, send it: the app sorts it out.', 'Muy por encima del salario. ¿Qué es?')) + '</span></div>' +
        '<span class="inb-acoes"><button type="button" class="btn sm primary" data-acao="vc-f-bonus"' + c + '>' + esc(tr('Bônus / PLR', 'Bonus / profit share', 'Bonus / PLR')) + '</button>' +
        '<button type="button" class="btn sm" data-acao="vc-f-ferias"' + c + '>' + esc(tr('Férias', 'Holiday pay', 'Vacaciones')) + '</button><button type="button" class="btn sm" data-acao="vc-f-outro"' + c + '>' + esc(tr('Outro', 'Other', 'Otro')) + '</button></span></li>';
    }).join('');
  }
  function marcaFora(id, k) { var g = Gasto.todos().filter(function (x) { return x.id === id; })[0]; if (!g) return; g.salTipo = k; g.extra = true; Gasto._idx = null; Store.salvar(); render(); }
  function marcaPJ(id, k) {
    var t = tfs().filter(function (x) { return x.id === id; })[0]; if (!t) return;
    t.sub = k === 'prolabore' ? 'Pró-labore PJ → PF' : 'Distribuição de lucros PJ → PF'; t.pjResp = k; Store.salvar(); render();
    toast(k === 'prolabore' ? tr('Certo: conta como pró-labore.', 'OK: counted as partner draw.', 'De acuerdo: cuenta como retiro de socio.') : tr('Certo: distribuição de lucros (isenta), fora do salário.', 'OK: profit distribution (tax-free), not salary.', 'De acuerdo: reparto de beneficios (exento), fuera del salario.'));
  }

  MoneyModulos.registrar({
    id: 'vinculos',
    versao: '1.0.0',
    colecoes: [COL],
    iniciar: function () { setTimeout(function () { if (API.migrar()) Store.salvar(); }, 0); },
    pontos: {
      'inbox.grupos': function () { var h = itensInbox(); return h ? [{ id: 'trabalho', n: API.perguntas().length, html: h }] : []; }
    },
    acoes: {
      'vc-abrir': function (el) { API.abrir(el.dataset.id); render(); },
      'vc-importar': function () { if (typeof fechar === 'function') fechar('assetModal'); window.abrirImportarHistorico(); },
      'vc-novo-valor': function (el) { window.abrirNovoValor(el.dataset.id); },
      'vc-encerrar': function (el) {
        var v = API.achar(el.dataset.id); if (!v) return;
        var q = prompt(tr('Até quando foi o vínculo? (dd/mm/aaaa)', 'When did the job end? (dd/mm/yyyy)', '¿Hasta cuándo fue el empleo? (dd/mm/aaaa)'), hoje().split('-').reverse().join('/'));
        if (q == null) return; var d = br2iso(q) || hoje(); API.encerrar(v.id, d); Store.salvar(); render();
      },
      'vc-fiscal-pj': function () { if (typeof fechar === 'function') fechar('genModal'); abrirApp('tax'); irPara('t-pj'); render(); },
      'vc-nv-salvar': function () {
        var val = Number($('#nvValor').value) || 0, de = $('#nvDe').value, mo = document.querySelector('input[name="nvMotivo"]:checked');
        if (!val || !de) { toast(tr('Escreva o valor e a data.', 'Type the amount and the date.', 'Escribe el valor y la fecha.'), 'warn'); return; }
        API.novoValor($('#nvR').value, { de: de, valor: val, base: $('#nvBase').value, motivo: mo ? mo.value : '', retroativo: de < hoje() });
        Store.salvar(); fechar('assetModal'); render(); toast(tr('Novo valor guardado a partir de ', 'New amount saved from ', 'Nuevo valor guardado desde ') + data(de) + '.');
      },
      'vc-gravar': function () {
        if (!imp || !imp.p) return;
        var q = $('#vcQuem'); imp.p.quem = q ? q.value : imp.p.quem;
        document.querySelectorAll('#genBody .vc-ed').forEach(function (el) {
          var l = imp.p.linhas[Number(el.dataset.i)]; if (!l) return;
          if (el.dataset.k === 'de' && el.value) l.de = el.value;
          if (el.dataset.k === 'bruto') { var vb = valorBR(el.value); if (vb > 0) l.bruto = vb; }
          if (el.dataset.k === 'nome' && el.value !== el.defaultValue) { var nome = el.value.split('·')[0].trim(); if (nome) l.v.empregador = nome; }   /* só o que a pessoa mudou (as outras linhas do mesmo vínculo trazem o nome antigo) */
        });
        document.querySelectorAll('#genBody .vc-ok').forEach(function (el) { var l = imp.p.linhas[Number(el.dataset.i)]; if (l) l.marcado = el.checked; });
        document.querySelectorAll('#genBody .vc-ben').forEach(function (el) { var b = imp.p.beneficios[Number(el.dataset.k)]; if (b) b.marcado = el.checked; });
        var n = API.gravar(imp.p); imp = null; Store.salvar(); fechar('genModal'); render();
        toast(tr('Histórico gravado: ', 'History saved: ', 'Historial guardado: ') + n + tr(' período(s). Dá para desfazer por 7 dias (Carteira → Importações).', ' period(s). You can undo it for 7 days (Portfolio → Imports).', ' período(s). Puedes deshacerlo durante 7 días.'));
      },
      'vc-p-sim': function (el) { fechar('genModal'); var v = API.achar(el.dataset.id); if (!v) return; window.abrirNovoValor(v.id, { de: el.dataset.de + '-01', valor: Number(el.dataset.novo), base: 'liquido', motivo: 'aumento' }); },
      'vc-p-nao': function (el) { var v = API.achar(el.dataset.id); if (!v) return; v.respostas = v.respostas || {}; v.respostas[el.dataset.de + '|' + el.dataset.novo] = 'nao'; Store.salvar(); render(); },
      'vc-pj-lucros': function (el) { marcaPJ(el.dataset.id, 'lucros'); },
      'vc-pj-prolabore': function (el) { marcaPJ(el.dataset.id, 'prolabore'); },
      'vc-f-bonus': function (el) { marcaFora(el.dataset.id, 'bonus'); },
      'vc-f-ferias': function (el) { marcaFora(el.dataset.id, 'ferias'); },
      'vc-f-outro': function (el) { marcaFora(el.dataset.id, 'outro'); }
    }
  });
  /* os arquivos da prévia (o <input type="file"> dentro do genModal) */
  document.addEventListener('change', function (e) {
    var el = e.target; if (!el || !el.classList || !el.classList.contains('vc-arq') || !el.files || !el.files.length) return;
    var q = $('#vcQuem'); if (imp && q) imp.quem = q.value;
    API.lerArquivos(el.dataset.tipo, Array.prototype.slice.call(el.files));
  });
  window.Vinculos = API;
})();

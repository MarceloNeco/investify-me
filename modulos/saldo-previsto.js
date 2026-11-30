/* =====================================================================
   modulos/saldo-previsto.js — o saldo previsto da conta, dia a dia, e a sugestão de resgate (3.77)        1.6.0 · 30/Nov/2026
   1.3.0 (3.116, dono: "que conta é essa?"): o aviso diz o primeiro dia negativo E o pior dia ("fica negativa em 30/11 (−R$ 123,45) e chega a
   −R$ 1.9xx em 05/12. Resgate R$ 2.100 até 29/11 (cobre o pior dia + 5% de folga)") e "ver por quê" lista as maiores saídas até o pior dia;
   a conta aparece inteira como o banco manda (agência e conta, dígito com hífen nos bancos conhecidos); o nome da pessoa abre a ficha dela.
   1.5.0 (3.151.1, dono: "os números estão errados"): a mesma conta fixa vinda do robô e da declaração entra uma vez só (RN-19);
   a conta de cada conta fixa vem dos últimos pagamentos dela (RN-20; migração única grava contaId e guarda contaIdAntes31511);
   sem conta certa o aviso diz "Pode ficar negativa se estes pagamentos saírem desta conta: confira", sem valor (RN-21);
   o texto do aviso em linhas: "Conta Itaú da Ana ···1111", "Fica negativa em…", "Pior dia: …", "Resgatar … até …, da …" (RN-18).
   1.6.0 (3.155, ficha custos-e-categorias RN-34): em Custos → Gestão, uma linha por conta ("hoje R$ X · em 45 dias R$ Y · menor R$ Z em
   DD/Mmm"); o gráfico abre só ao tocar. O Painel continua com o cartão de antes.
   RN-22 (dono, P-S2): em cada pagamento "a confirmar" do aviso, o seletor "Sai de:"; no cadastro da conta fixa, "Sai da conta". Grava contaId.
   ---------------------------------------------------------------------
     · 1.3.2 (3.144): o dono da conta pelo nome atual da pessoa (Pessoas.titularVer), nunca o rótulo cru do robô.
   O QUE FAZ (pedido do dono, 13/Nov/2026)
     · Para cada conta corrente com saldo vindo do robô (SaldoBanco): parte do saldo de hoje e soma, dia a dia, nos
       próximos 45 dias: as contas fixas a vencer (pela forma de pagamento e pela conta: débito automático e boletos
       dessa conta; o que é pago no cartão entra pela fatura), as faturas de cartão que essa conta paga (a fatura aberta
       que o robô mandou, no vencimento, e os parcelados dos meses seguintes), as rendas previstas e o que a pessoa
       informou como "já resgatei / já agendei".
       Conta do pagamento: com uma conta só, é ela; com mais, a que tem o nome do banco na conta, na forma ou no
       cadastro do cartão; senão, a de maior saldo.
     · Saldo previsto NEGATIVO num dia D → "Precisa da sua atenção" e 📥: "Sua conta <banco> fica negativa em DD/MM
       (−R$ X). Resgate R$ Y até DD/MM−1." Y = o pior buraco dos 45 dias + 5% de folga, arredondado para cima em R$ 100.
       De onde: o investimento mais líquido da carteira (dinheiro em conta; CDB/LCI/LCA de liquidez diária: cai no mesmo
       dia; Tesouro Selic e fundo DI: cai no dia seguinte — "peça até DD/MM−2"); um campo liquidez (dias) na posição manda.
     · Gráfico simples da linha (zero sempre à vista, a parte abaixo de zero em vermelho) no Painel e em Contas fixas.
     · "Já resgatei / já agendei": valor e data; a linha se refaz.
     · Visão da casa: nada (é a conta do chefe).
     · 1.1.0 (3.86): cada aviso diz DE QUEM é a conta ("Itaú do Fulano ···0000": o banco, a pessoa do app pelo dono que o
       robô manda — o apelido —, o final; sem repetir o banco) e DE QUANDO são os dados ("dados de 13/11 14:44", à direita,
       em letra menor; mais de 24 h → "pode estar desatualizado" em amarelo). "Já agendei" no aviso: valor e data; conta
       como entrada planejada até 2 dias depois da data; o lançamento real (entrada nesta conta, ±5%) o substitui sem contar
       duas vezes; sem o real até 2 dias depois, o aviso volta. As contas atrasadas do 📥 também dizem a conta e a data.
   API (window.SaldoPrevisto)
     contas() · eventos(conta) → [{data, valor, nome}] · linha(conta) → [{data, saldo}] · alerta(conta) → {dia, valor, resgate,
     pedirAte, de: {nome, dias, valor} | null} | null · resgate(buraco) · liquidez(p) · 1.1.0: nome(conta) · dono(conta) ·
     dados(conta) → {txt, velho} · contaDe(recorrente) · substituido(ajuste, conta)
   DADOS
     ST.saldo_ajustes = [{id, contaId, data, valor, nota, criadoEm (1.1.0)}]   (cofre reservado)
   PONTOS QUE USA
     budget.painel · custos.contas · budget.atencao · inbox.grupos ('saldo')
   ===================================================================== */
(function () {
  'use strict';
  var COL = 'saldo_ajustes', DIAS = 45;
  function pt() { return typeof I18n === 'undefined' || I18n.atual === 'pt'; }
  function tr(a, b, c) { return pt() ? a : (c != null && I18n.atual === 'es' ? c : b); }
  function n2(v) { return Math.round((Number(v) || 0) * 100) / 100; }
  function hoje() { return API._hoje || hojeISO(); }
  function mais(iso, d) { var x = new Date(iso + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + d); return x.toISOString().slice(0, 10); }
  /* 3.149 (📥 RN-14): "28/Nov" (EN "Nov/28"), com o ano quando não é o ano corrente; nunca "28/11" */
  function dm(iso) {
    if (typeof I18n === 'undefined' || !I18n.data) return iso.slice(8, 10) + '/' + iso.slice(5, 7);
    var ano = String(new Date(API._agora || Date.now()).getFullYear());
    return I18n.data(iso, { semAno: iso.slice(0, 4) === ano });
  }
  function N(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function casa() { return !!(window.Escopo && Escopo.soCasa && Escopo.soCasa()); }
  function ajustes() { return (ST[COL] = Array.isArray(ST[COL]) ? ST[COL] : []); }
  function bancoTxt(c) { return N(c.banco || c.conta); }
  function primeiraPalavra(t) { return (N(t).split(' ').filter(function (w) { return w.length >= 3; })[0]) || ''; }

  /* qual conta corrente paga: a que tem o banco no texto; senão a de maior saldo */
  function contaPara(texto) {
    var cs = API.contas(); if (cs.length <= 1) return cs[0] || null;
    var x = N(texto);
    var achou = cs.filter(function (c) { var w = primeiraPalavra(c.banco || c.conta); return w && x.indexOf(w) >= 0; })[0];
    return achou || cs.slice().sort(function (a, b) { return (Number(b.saldo) || 0) - (Number(a.saldo) || 0); })[0];
  }
  function pagoNoCartao(r) { return !!r.cartao || /cr[eé]dito|cart[aã]o/i.test(r.forma || ''); }
  /* 1.5.0 (3.151.1, RN-20/21): a conta pelo banco só é CERTA quando há uma conta só, ou uma só daquele banco no texto */
  function contaPorBanco(texto) {
    var cs = API.contas(); if (cs.length <= 1) return { c: cs[0] || null, ok: true };
    var x = N(texto), achou = cs.filter(function (c) { var w = primeiraPalavra(c.banco || c.conta); return w && x.indexOf(w) >= 0; });
    return { c: contaPara(texto), ok: achou.length === 1 };
  }
  /* 1.5.0 (RN-20): de qual conta corrente saiu este pagamento (o robô manda a conta; sem ela, só se o banco tem uma conta só) */
  function contaDoPagamento(g, cs) {
    if (!g || g.cartaoId || g.cartaoNome || g.finalCartao || !g.conta) return null;
    var b = N(g.conta), doBanco = cs.filter(function (c) { return N(c.banco) === b; });
    if (g.contaRobo) return doBanco.filter(function (c) { return N(g.contaRobo) === N(c.conta) || (c.contaId && g.contaRobo === c.contaId); })[0] || null;
    return doBanco.length === 1 ? doBanco[0] : null;
  }
  /* 1.5.0 (RN-20): a conta da conta fixa → {c, ok}. 1) a guardada (contaId); 2) a mais frequente entre os últimos 6
     pagamentos; 3) conta só uma; 4) a conta escrita no cadastro (conta/forma) que bate com UMA conta só; senão o palpite
     antigo, "a confirmar" (ok:false) */
  function pagamentosDe(r) { return typeof Gasto === 'undefined' || !r.id ? [] : Gasto.todos().filter(function (g) { return g.recorrenteId === r.id && g.data; }); }
  function contaDaFixa(r, pags) {
    var cs = API.contas(); if (!cs.length) return { c: null, ok: false };
    var g0 = r.contaId ? cs.filter(function (c) { return c.id === r.contaId; })[0] : null;
    /* revisão: a conta escolhida pela PESSOA manda; a gravada pela migração (contaIdFonte 'historico') não congela: o histórico vivo vem antes */
    if (g0 && r.contaIdFonte !== 'historico') return { c: g0, ok: true };
    var conta = {}, melhor = null;
    (pags || pagamentosDe(r)).slice().sort(function (a, b) { return a.data < b.data ? 1 : -1; }).slice(0, 6).forEach(function (g) {
      var c = contaDoPagamento(g, cs); if (!c) return; conta[c.id] = (conta[c.id] || 0) + 1; if (!melhor || conta[c.id] > conta[melhor.id]) melhor = c;
    });
    if (melhor) return { c: melhor, ok: true };
    if (g0) return { c: g0, ok: true };
    if (cs.length === 1) return { c: cs[0], ok: true };
    var escrito = [r.conta, r.forma].join(' ').trim();   /* o que a pessoa escreveu no cadastro */
    if (escrito) { var e = contaPorBanco(escrito); if (e.ok) return e; }
    return { c: contaPara([r.conta, r.forma, r.pagador, r.nome].join(' ')), ok: false };
  }
  /* 1.5.0 (dono, 29/Nov: "o app deduz, sem perguntar"): a conta que paga a fatura de um cartão → {c, ok}.
     0) a que a pessoa escolheu ("Sai de:"); a) a que pagou a fatura desse cartão nas últimas vezes: o débito "pagamento de fatura"
     dos últimos 6 meses, do mesmo banco, perto do dia do vencimento (±5 dias); b) a conta corrente do mesmo titular no banco (a mesma
     conexão da Pluggy: `itemId`, do conexao_id do robô ou do item_id antigo, ou o mesmo dono); c) o palpite antigo, "a confirmar" */
  var RX_FAT = /\bpag(to|amento)? ?(de )?fatura\b|\bfatura (do )?cart|\bpag(to|amento)? ?(de )?cartao\b|\bitau cartao\b|\bpag fat\b/;
  function diaDe(x) { return /^\d{4}-\d{2}-\d{2}$/.test(String(x || '')) ? Number(String(x).slice(8, 10)) : Number(x) || 0; }
  function contaDaFatura(k) {
    var cs = API.contas(); if (cs.length <= 1) return { c: cs[0] || null, ok: true };
    var esc = ((ST.config || {}).contaFatura || {})[k.id], c0 = esc ? cs.filter(function (c) { return c.id === esc; })[0] : null; if (c0) return { c: c0, ok: true };
    var bw = primeiraPalavra(k.banco), dia = diaDe(k.cartao && k.cartao.vence), desde = mais(hoje(), -186), conta = {}, melhor = null;
    (typeof Gasto !== 'undefined' ? Gasto.todos() : []).forEach(function (g) {
      if (!g.data || g.data < desde || g.cartaoId || !RX_FAT.test(N([g.desc, g.descRobo].join(' ')))) return;
      if (bw && N([g.desc, g.conta].join(' ')).indexOf(bw) < 0) return;
      if (dia) { var d = Number(g.data.slice(8, 10)), dd = Math.abs(d - dia); if (Math.min(dd, 31 - dd) > 5) return; }
      var c = contaDoPagamento(g, cs); if (!c) return; conta[c.id] = (conta[c.id] || 0) + 1; if (!melhor || conta[c.id] > conta[melhor.id]) melhor = c;
    });
    if (melhor) return { c: melhor, ok: true };
    var doBanco = cs.filter(function (c) { return primeiraPalavra(c.banco || c.conta) === bw; });
    var mesma = doBanco.filter(function (c) { return (k.itemId && c.itemId === k.itemId) || (N(k.dono) && N(c.dono) === N(k.dono)); });
    if (mesma.length === 1) return { c: mesma[0], ok: true };
    return contaPorBanco(k.banco + ' ' + (k.conta || ''));
  }
  /* 1.5.0 (RN-19): de onde veio a conta fixa — o robô (auto), a declaração ou a mão */
  function origemFixa(r) {
    if (r.auto) return 'auto';
    if (r.origem === 'dirpf' || (r.varia && /declara|on the return|en la declaraci/i.test(r.obs || ''))) return 'dec';
    return 'mao';
  }
  var GENERICAS = { ltda: 1, eireli: 1, servicos: 1, servico: 1, pagamento: 1, debito: 1, automatico: 1, conta: 1, boleto: 1, mensal: 1, mensalidade: 1, para: 1, com: 1,
    escola: 1, colegio: 1, faculdade: 1, curso: 1, ensino: 1, plano: 1, saude: 1, seguro: 1, clinica: 1, medico: 1, odonto: 1, condominio: 1, aluguel: 1 };   /* revisão: a palavra da categoria não diz que é a MESMA conta */
  function fortes(t) { return N(t).replace(/\b20\d\d\b/g, ' ').split(' ').filter(function (w) { return w.length >= 4 && !GENERICAS[w] && !/^\d+$/.test(w); }); }
  function dias(a, b) { return Math.abs(Date.parse(a + 'T12:00:00Z') - Date.parse(b + 'T12:00:00Z')) / 86400000; }
  /* duas saídas da mesma conta fixa: origens diferentes, a mesma categoria E uma palavra forte do nome em comum (não a palavra da
     categoria: "escola", "plano"…), valor a ±5%, dia a ±3, e não de pessoas diferentes (quem ou pagador).
     revisão: só a categoria em comum NÃO basta (sumia conta de verdade); esses casos o "Parece repetida: juntar?" de Contas fixas pergunta */
  function pessoa(r) { return N(r.quem || r.pagador || ''); }
  function mesmaFixa(a, b) {
    var ra = a._r, rb = b._r; if (!ra || !rb || ra.id === rb.id || origemFixa(ra) === origemFixa(rb)) return false;
    if (pessoa(ra) && pessoa(rb) && pessoa(ra) !== pessoa(rb)) return false;
    if (ra.grupo && rb.grupo && ra.grupo !== rb.grupo) return false;
    var va = Math.abs(a.valor), vb = Math.abs(b.valor); if (!(va > 0 && vb > 0) || Math.abs(va - vb) > Math.max(va, vb) * 0.05 || dias(a.data, b.data) > 3) return false;
    var fa = fortes(ra.nome), fb = ' ' + fortes(rb.nome).join(' ') + ' ';
    return fa.some(function (w) { return fb.indexOf(' ' + w + ' ') >= 0; });
  }
  /* fica a de quem tem pagamento no histórico; senão a feita à mão; senão a mais antiga */
  function peso(e) { return [e._pags ? 0 : 1, origemFixa(e._r) === 'mao' ? 0 : 1, String(e._r.criadoEm || '9999')]; }
  function melhorQue(a, b) { var x = peso(a), y = peso(b); return x[0] - y[0] || x[1] - y[1] || (x[2] < y[2] ? -1 : x[2] > y[2] ? 1 : 0); }
  /* revisão: par a par, um para um — cada saída junta com no máximo UMA outra, e a que saiu não derruba mais ninguém */
  function semRepetidas(ev) {
    var fora = {}, usado = {};
    ev.forEach(function (a, i) {
      if (!a._r || usado[i]) return;
      for (var j = i + 1; j < ev.length; j++) {
        if (usado[j] || !mesmaFixa(a, ev[j])) continue;
        usado[i] = usado[j] = 1; fora[melhorQue(ev[j], a) < 0 ? i : j] = 1; break;
      }
    });
    return ev.filter(function (e, i) { return !fora[i]; });
  }

  var API = {
    _hoje: null,
    contas: function () {
      if (casa()) return [];
      return (ST.saldos_banco || []).filter(function (r) { return r.tipo === 'conta' && r.saldo != null && !(window.PJ && PJ.ehContaPJ(r)); });   /* 1.0.2 (3.81): sem as contas da PJ */
    },
    eventos: function (conta) {
      var h = hoje(), fim = mais(h, DIAS), ev = [], id = conta.id;
      /* contas fixas e rendas (o que é pago no cartão entra pela fatura) */
      var fixas = [], pagsDe = {};
      if (typeof Gasto !== 'undefined') Gasto.todos().forEach(function (g) { if (g.recorrenteId && g.data) (pagsDe[g.recorrenteId] = pagsDe[g.recorrenteId] || []).push(g); });
      if (typeof Recorrente !== 'undefined') Recorrente.ocorrencias(mais(h, 1), fim).forEach(function (o) {
        var r = o.r; if (!(ESTADOS_PG[o.estado] || {}).conta) return;
        var entra = r.fluxo === 'entrada'; if (!entra && pagoNoCartao(r)) return;
        var cf = contaDaFixa(r, pagsDe[r.id] || []), c = cf.c; if (!c) return;
        /* 1.5.0: as saídas comuns passam pela tira de repetidas com TODAS as contas (a repetida pode ter caído noutra conta) */
        if (!entra && !r.empresaId) { fixas.push({ data: o.data, valor: n2(-o.valor), nome: r.nome, fixa: r.id, confirmada: cf.ok, _c: c.id, _r: r, _pags: (pagsDe[r.id] || []).length }); return; }
        if (c.id !== id) return;
        if (entra && !cf.ok) return;   /* revisão (RN-20): renda sem conta certa não entra no palpite (poderia esconder o negativo) */
        /* 1.0.2 (3.81): conta da PJ — o dono transfere da PF um dia antes */
        /* 1.0.3 (3.86): até o dia útil anterior (PJ.ateTransferir) */
        if (r.empresaId) { var at = window.PJ && PJ.ateTransferir ? PJ.ateTransferir(o.data) : mais(o.data, -1); if (at > h) ev.push({ data: at, valor: n2(-o.valor), nome: tr('Transferir para a PJ: ', 'Transfer to the company: ') + r.nome }); return; }
        ev.push({ data: o.data, valor: n2(o.valor), nome: r.nome });
      });
      /* 1.5.0 (RN-19): a mesma conta fixa vinda do robô e da declaração entra uma vez só */
      semRepetidas(fixas).forEach(function (e) { if (e._c !== id) return; ev.push({ data: e.data, valor: e.valor, nome: e.nome, fixa: e.fixa, confirmada: e.confirmada }); });
      /* faturas: a aberta que o robô mandou, no vencimento; depois, os parcelados de cada mês */
      (ST.saldos_banco || []).filter(function (x) { return x.tipo === 'cartao' && x.cartao; }).forEach(function (k) {
        var cb = contaDaFatura(k), c = cb.c; if (!c || c.id !== id) return;   /* 1.5.0: deduzida pelos pagamentos e pelo titular */
        /* 1.3.1 (3.131): só a FATURA a pagar (nunca o limite usado, que tem as parcelas futuras); o vencimento vem em data (ou dia) */
        var v = window.SaldoBanco && SaldoBanco.faturaAPagar ? SaldoBanco.faturaAPagar(k) || 0 : 0, iso = /^\d{4}-\d{2}-\d{2}$/.test(String(k.cartao.vence || '')) ? k.cartao.vence : '';
        var dia = iso ? 0 : Number(k.cartao.vence) || 0; if ((!dia && !iso) || !(v > 0)) return;
        var d = iso; if (!d) { d = h.slice(0, 8) + ('0' + dia).slice(-2); if (d <= h) d = mais(d.slice(0, 8) + '01', 32).slice(0, 8) + ('0' + dia).slice(-2); }
        if (d <= h) return;
        if (d <= fim) ev.push({ data: d, valor: n2(-v), nome: tr('Fatura ', 'Bill ', 'Factura ') + (k.conta || k.banco), confirmada: cb.ok, fatura: k.id });
      });
      /* 1.0.1 (3.80): as pré-autorizações do cartão (pendente e caução) saem no vencimento da fatura em que caem */
      if (window.PreAut) PreAut.ativos().forEach(function (p) {
        var ct = p.cartaoId && typeof Banco !== 'undefined' ? Banco.acharCartao(p.cartaoId) : null, f = ct ? Banco.faturaDe(p.cartaoId, p.data) : null;
        var bn = ct && ct.bancoId && Banco.achar(ct.bancoId) ? Banco.achar(ct.bancoId).nome : (ct ? ct.apelido : p.conta);
        var cb = contaPorBanco(bn), c = cb.c; if (!c || c.id !== id || !f) return;
        var d = f.vencimento > h ? f.vencimento : mais(h, 1);
        if (d <= fim) ev.push({ data: d, valor: n2(-p.valor), nome: (p.caucao ? '🔒 ' : '⏳ ') + PreAut.quem(p), confirmada: cb.ok });
      });
      /* 1.1.1 (3.87): o Pix/pagamento do print numa conta do robô, ainda não entregue */
      /* 1.2.0 (3.91): as transferências agendadas no banco, enquanto estão no prazo (modulos/transf-agendada.js) */
      if (window.TransfAgendada) TransfAgendada.eventos(conta, mais(h, 1), fim).forEach(function (e) { ev.push(e); });
      if (window.PrintColar) PrintColar.eventos(conta).forEach(function (e) { if (e.data <= fim) ev.push(e); });
      if (window.Parcelados) Parcelados.compras().forEach(function (pc) {
        var ct = pc.cartaoId && typeof Banco !== 'undefined' ? Banco.acharCartao(pc.cartaoId) : null;
        var bn = ct && ct.bancoId && Banco.achar(ct.bancoId) ? Banco.achar(ct.bancoId).nome : (ct ? ct.apelido : '');
        var cb = contaPorBanco(bn), c = cb.c; if (!c || c.id !== id) return;
        pc.futuras.forEach(function (f) { if (f.data > mais(h, 31) && f.data <= fim) ev.push({ data: f.data, valor: n2(-f.valor), nome: pc.desc + ' ' + f.k + '/' + pc.n, confirmada: cb.ok }); });
      });
      /* 1.1.0 (3.86): o "Já agendei" conta como entrada planejada até 2 dias depois da data; o real que chegar o substitui */
      ajustes().forEach(function (a) { if (a.contaId === id && mais(a.data, 2) >= h && a.data <= fim && !API.substituido(a, conta)) ev.push({ data: a.data > h ? a.data : mais(h, 1), valor: n2(a.valor), nome: a.nota || tr('Resgate / agendado', 'Redemption / scheduled'), planejado: true }); });
      return ev.sort(function (a, b) { return a.data < b.data ? -1 : 1; });
    },
    linha: function (conta) {
      var h = hoje(), saldo = Number(conta.saldo) || 0, ev = API.eventos(conta), out = [{ data: h, saldo: n2(saldo) }];
      for (var k = 1; k <= DIAS; k++) {
        var d = mais(h, k);
        ev.forEach(function (e) { if (e.data === d) saldo += e.valor; });
        out.push({ data: d, saldo: n2(saldo) });
      }
      return out;
    },
    /* o lançamento real (entrada nesta conta, valor parecido, entre o dia em que foi agendado e 2 dias depois da data) */
    substituido: function (a, conta) {
      var ls = window.SaldoBanco && SaldoBanco.lancamentos ? SaldoBanco.lancamentos(conta) : [], de = String(a.criadoEm || '').slice(0, 10) || mais(a.data, -7);
      return ls.some(function (g) { var v = Math.abs(Number(g.valor) || 0); return (g.fluxo === 'entrada' || g.grupo === 'RENDA' || g.grupo === 'INVESTIMENTO') && g.data >= de && g.data <= mais(a.data, 2) && Math.abs(v - a.valor) <= a.valor * 0.05; });
    },
    /* de quem é a conta (a pessoa do app, pelo dono que o robô manda) e de quando são os dados */
    dono: function (c) {
      var tv = window.Pessoas && Pessoas.titularVer ? Pessoas.titularVer(c.dono) : { nome: String(c.dono || '').trim(), p: null }, p = tv.p, n = tv.nome;   /* 1.3.2 (3.144): nunca o rótulo cru do robô */
      if (!p && /^[a-z]/.test(n)) n = n.charAt(0).toUpperCase() + n.slice(1);
      return { nome: n, id: p ? p.id : '', fem: p && p.genero ? p.genero === 'f' : /a$/i.test(N(n).split(' ')[0] || '') };
    },
    /* 1.3.0 (3.116): a agência e a conta INTEIRAS como o banco manda ("ag. 1234 · conta 63129-2"); sem o número inteiro, o final */
    conta: function (c) { return window.SaldoBanco && SaldoBanco.numero ? SaldoBanco.numero(c) : (c.final ? '···' + c.final : ''); },   /* 3.116: SaldoBanco.numero (inteira só para o dono) */
    nome: function (c) {
      var d = API.dono(c), b = String(c.banco || '').trim(), ct = String(c.conta || '').trim(), num = API.conta(c);
      var extra = d.nome ? (d.fem ? tr(' da ', ' — ') : tr(' do ', ' — ')) + d.nome : (ct && N(ct).indexOf(N(b)) < 0 && N(b).indexOf(N(ct)) < 0 ? ' ' + ct : '');
      return (b || ct) + extra + (num ? (c.numero ? ' (' + num + ')' : ' ' + num) : '');
    },
    dados: function (c) {
      var em = c.atualizadoEm && !isNaN(Date.parse(c.atualizadoEm)) ? new Date(Date.parse(c.atualizadoEm)) : null, agora = API._agora || Date.now();
      var dd = function (x) { return ('0' + x).slice(-2); };
      var txt = em ? tr('dados de ', 'data from ') + dm(em.getFullYear() + '-' + dd(em.getMonth() + 1) + '-' + dd(em.getDate())) + ' ' + dd(em.getHours()) + ':' + dd(em.getMinutes()) : (c.data ? tr('dados de ', 'data from ') + dm(c.data) : '');
      var t = em ? em.getTime() : (c.data ? Date.parse(c.data + 'T23:59:59') : 0);
      return { txt: txt, velho: !!t && agora - t > 24 * 3600 * 1000 };
    },
    /* a conta corrente que paga esta conta fixa (para os outros avisos que dependem do banco) */
    contaDe: function (r) { if (casa() || !r || pagoNoCartao(r)) return null; return contaDaFixa(r).c; },
    /* 1.5.0 (RN-20): {c, ok} — ok:false = "a confirmar" */
    contaDaFixa: function (r) { return casa() || !r || pagoNoCartao(r) ? { c: null, ok: false } : contaDaFixa(r); },
    /* 1.5.0 (RN-20): uma vez só, grava em cada conta fixa a conta do histórico (guarda a anterior em contaIdAntes31511) */
    migrarContas: function () {
      if (casa() || !ST.config || ST.config.contaFixa31511 || typeof Recorrente === 'undefined' || !API.contas().length) return 0;
      var n = 0, cs = API.contas();
      Recorrente.todos().forEach(function (r) {
        if (r.fluxo === 'entrada' || pagoNoCartao(r)) return;
        var conta = {}, melhor = null;
        pagamentosDe(r).sort(function (a, b) { return a.data < b.data ? 1 : -1; }).slice(0, 6).forEach(function (g) { var c = contaDoPagamento(g, cs); if (!c) return; conta[c.id] = (conta[c.id] || 0) + 1; if (!melhor || conta[c.id] > conta[melhor.id]) melhor = c; });
        if (!melhor || r.contaId === melhor.id) return;
        r.contaIdAntes31511 = r.contaId || ''; r.contaIdFonteAntes31511 = r.contaIdFonte || ''; r.contaId = melhor.id; r.contaIdFonte = 'historico'; n++;
      });
      ST.config.contaFixa31511 = hoje(); if (n && typeof Store !== 'undefined') Store.salvar();
      return n;
    },
    desfazerMigracao: function () {
      (typeof Recorrente !== 'undefined' ? Recorrente.todos() : []).forEach(function (r) {
        if (r.contaIdAntes31511 == null) return;
        if (r.contaIdAntes31511) r.contaId = r.contaIdAntes31511; else delete r.contaId;
        if (r.contaIdFonteAntes31511) r.contaIdFonte = r.contaIdFonteAntes31511; else delete r.contaIdFonte;
        delete r.contaIdAntes31511; delete r.contaIdFonteAntes31511;
      });
      /* revisão: a marca fica como 'desfeita' (não volta a migrar sozinho) */
      if (ST.config) ST.config.contaFixa31511 = 'desfeita';
      if (typeof Store !== 'undefined') Store.salvar();
    },
    resgate: function (buraco) { return Math.ceil(Math.abs(buraco) * 1.05 / 100) * 100; },
    /* dias até o dinheiro cair; null = não serve para resgate rápido */
    liquidez: function (p) {
      if (p.liquidez != null && p.liquidez !== '') return Number(String(p.liquidez).replace(/\D/g, '')) || 0;
      var t = N([p.ticker, p.nome, p.obs].join(' '));
      if (p.tipo === 'caixa') return 0;
      if (p.tipo === 'renda-fixa' && /\b(cdb|lci|lca)\b/.test(t) && /liquidez diaria|\bdi\b|diaria/.test(t)) return 0;
      if (p.tipo === 'renda-fixa' && /tesouro selic|\blft\b/.test(t)) return 1;
      if (p.tipo === 'fundo' && /\bdi\b|referenciado|selic|simples|liquidez/.test(t)) return 1;
      return null;
    },
    deOnde: function (valor) {
      var l = (ST.posicoes || []).map(function (p) { var d = API.liquidez(p); return d == null ? null : { nome: p.nome || p.ticker, dias: d, valor: typeof calc === 'function' ? n2(calc(p).valorBase) : n2(p.valorManual) }; })
        .filter(Boolean).filter(function (x) { return x.valor > 0; });
      var cabe = l.filter(function (x) { return x.valor >= valor; }).sort(function (a, b) { return a.dias - b.dias || b.valor - a.valor; });
      return cabe[0] || l.sort(function (a, b) { return a.dias - b.dias || b.valor - a.valor; })[0] || null;
    },
    alerta: function (conta) {
      var l = API.linha(conta), neg = l.filter(function (x) { return x.saldo < 0; })[0]; if (!neg) return null;
      var piorX = l.reduce(function (m, x) { return x.saldo < m.saldo ? x : m; }, { saldo: 0 }), pior = piorX.saldo;
      /* 1.5.0 (RN-21): resgate só com base — se alguma saída até o pior dia está com a conta "a confirmar", sem valor */
      var confirmar = API.eventos(conta).filter(function (e) { return e.valor < 0 && e.confirmada === false && e.data <= piorX.data; });
      if (confirmar.length) return { dia: neg.data, valor: neg.saldo, pior: pior, piorDia: piorX.data, resgate: null, ate: null, pedirAte: null, de: null, confirmar: confirmar };
      var y = API.resgate(pior), de = API.deOnde(y);
      return { dia: neg.data, valor: neg.saldo, pior: pior, piorDia: piorX.data, resgate: y, ate: mais(neg.data, -1), pedirAte: mais(neg.data, -1 - (de ? de.dias : 0)), de: de, confirmar: [] };
    },
    /* 1.3.0 (3.116): "ver por quê" — as maiores saídas até o pior dia (o resgate se explica sozinho) */
    porque: function (c, a) {
      return API.eventos(c).filter(function (e) { return e.valor < 0 && e.data <= a.piorDia; }).sort(function (x, y) { return x.valor - y.valor || (x.data < y.data ? -1 : 1); }).slice(0, 5);
    }
  };

  /* ---------- a tela ---------- */
  function nomeConta(c) { return API.nome(c); }
  /* 1.1.0 (3.86): à direita, em letra menor, "dados de 13/11 14:44"; passou de 24 h → "pode estar desatualizado" em amarelo */
  function selo(c) {
    var d = API.dados(c); if (!d.txt) return '';
    return '<span class="tiny sp-dados' + (d.velho ? ' sp-velho' : '') + '" style="margin-left:auto;white-space:nowrap' + (d.velho ? ';color:var(--warn)' : '') + '">' + esc(d.txt + (d.velho ? tr(' · pode estar desatualizado', ' · may be out of date') : '')) + '</span>';
  }
  function formAjuste(c) {
    return '<div class="row sp-form" style="gap:8px;flex-wrap:wrap;margin-top:6px"><input class="sp-valor" inputmode="decimal" placeholder="' + esc(tr('valor (R$)', 'amount (R$)')) + '">' +
      (typeof Cal !== 'undefined' ? Cal.campo('spData' + c.id, mais(hoje(), 1), {}) : '<input id="spData' + esc(c.id) + '" type="date">') +
      '<button class="btn sm primary" data-acao="sp-salvar" data-id="' + esc(c.id) + '">' + esc(tr('Guardar', 'Save')) + '</button></div>';
  }
  /* 1.3.0 (3.116): HTML. O primeiro dia negativo E o pior dia (o resgate cobre o pior + 5%); o nome da pessoa abre a ficha dela */
  /* 1.5.0 (3.151.1, RN-18): título curto "Conta Itaú da Ana ···1111" e uma linha para cada coisa; RN-21: sem base, sem valor */
  function linha(t) { return '<span class="sp-lin" style="display:block">' + t + '</span>'; }
  function comAno(iso) { return typeof I18n !== 'undefined' && I18n.data ? I18n.data(iso) : iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4); }
  function frase(c, a) {
    var d = API.dono(c), b = String(c.banco || '').trim() || String(c.conta || '').trim(), num = API.conta(c);
    var quem = d.nome ? (d.fem ? tr(' da ', ' — ', ' de ') : tr(' do ', ' — ', ' de ')) + (d.id ? '<button type="button" class="linkinho sp-pessoa" data-acao="ps-abrir" data-id="' + esc(d.id) + '" title="' + esc(tr('Mudar o nome que aparece', 'Change the name shown', 'Cambiar el nombre que aparece')) + '">' + esc(d.nome) + '</button>' : esc(d.nome)) : '';
    var s = '<span class="sp-tit" style="display:block">' + esc(tr('Conta ', 'Account ', 'Cuenta ') + b) + quem + (num ? esc(c.numero ? ' (' + num + ')' : ' ' + num) : '') + '</span>';
    var pior = esc(tr('Pior dia: ', 'Worst day: ', 'Peor día: ') + comAno(a.piorDia) + ': −' + fmt(Math.abs(a.pior)));
    if (a.confirmar && a.confirmar.length) {
      return s + linha(esc(tr('Pode ficar negativa se estes pagamentos saírem desta conta: confira', 'It may go negative if these payments come out of this account: please check', 'Puede quedar en negativo si estos pagos salen de esta cuenta: revísalo'))) +
        '<ul class="small sp-confirmar" style="margin:2px 0;padding-left:18px">' + a.confirmar.map(function (e) {
          return '<li>' + (e.fixa ? '<button type="button" class="linkinho" data-recedit="' + esc(e.fixa) + '">' + esc(e.nome) + '</button>' : esc(e.nome)) + esc(' · ' + dm(e.data) + ' · −' + fmt(Math.abs(e.valor))) +
            (e.fixa || e.fatura ? ' <label class="sp-sai-l">' + esc(tr('Sai de:', 'Comes out of:', 'Sale de:')) + ' ' + seletorConta('', 'sp-sai', e.fixa, '', e.fatura) + '</label>' : '') + '</li>';
        }).join('') + '</ul>' + linha(pior);
    }
    s += linha(esc(tr('Fica negativa em ', 'Goes negative on ', 'Queda en negativo el ') + dm(a.dia) + ': −' + fmt(Math.abs(a.valor))));
    s += linha(pior);
    var r = tr('Resgatar ', 'Redeem ', 'Rescatar ') + fmt(a.resgate) + tr(' até ', ' by ', ' hasta el ') + dm(a.ate);
    if (a.de) r += tr(' · origem: ', ' · from: ', ' · origen: ') + a.de.nome + ' (' + (a.de.dias === 0 ? tr('cai no mesmo dia', 'lands the same day', 'llega el mismo día') : tr('cai no dia seguinte: peça até ', 'lands the next day: ask by ', 'llega al día siguiente: pídelo hasta el ') + dm(a.pedirAte)) + ')';
    s += linha(esc(r));
    var cz = window.TransfAgendada ? TransfAgendada.causa(c) : ''; if (cz) s += linha(esc(cz));   /* 1.2.0 (3.91) */
    return s;
  }
  /* 1.5.0 (RN-22, P-S2): o seletor de conta (no aviso e no cadastro da conta fixa) */
  function seletorConta(sel, cls, fixa, id, fatura) {
    return '<select class="' + cls + '"' + (id ? ' id="' + id + '"' : '') + (fixa ? ' data-fixa="' + esc(fixa) + '"' : '') + (fatura ? ' data-fatura="' + esc(fatura) + '"' : '') + ' aria-label="' + esc(tr('De que conta sai', 'Which account it comes out of', 'De qué cuenta sale')) + '">' +
      '<option value="">' + esc(tr('— a confirmar —', '— to be confirmed —', '— por confirmar —')) + '</option>' +
      API.contas().map(function (c) { return '<option value="' + esc(c.id) + '"' + (c.id === sel ? ' selected' : '') + '>' + esc(API.nome(c)) + '</option>'; }).join('') + '</select>';
  }
  document.addEventListener('change', function (ev) {
    var el = ev.target; if (!el || !el.classList || !el.classList.contains('sp-sai')) return;
    if (el.dataset.fatura) { ST.config = ST.config || {}; var cf = ST.config.contaFatura = ST.config.contaFatura || {}; if (el.value) cf[el.dataset.fatura] = el.value; else delete cf[el.dataset.fatura]; }
    else { var r = typeof Recorrente !== 'undefined' ? Recorrente.achar(el.dataset.fixa) : null; if (!r) return;
      if (el.value) { r.contaId = el.value; r.contaIdFonte = 'pessoa'; } else { delete r.contaId; delete r.contaIdFonte; } }
    Store.salvar(); if (typeof render === 'function') render();
    if (document.getElementById('genModal') && !document.getElementById('genModal').classList.contains('hidden') && typeof abrirInbox === 'function') abrirInbox();
    toast(tr('Guardado: a linha do saldo foi refeita.', 'Saved: the balance line was redone.', 'Guardado: la línea del saldo se rehízo.'));
  });
  function porque(c, a) {
    var l = API.porque(c, a); if (!l.length) return '';
    return '<details class="sp-porque"><summary class="small">' + esc(tr('ver por quê', 'see why', 'ver por qué')) + '</summary><ul class="small" style="margin:4px 0 0;padding-left:18px">' +
      l.map(function (e) { return '<li>' + esc(e.nome + ' · ' + dm(e.data) + ' · −' + fmt(Math.abs(e.valor))) + '</li>'; }).join('') + '</ul></details>';
  }
  function grafico(l) {
    var W = 600, H = 120, P = 6, vs = l.map(function (x) { return x.saldo; }), mn = Math.min(0, Math.min.apply(null, vs)), mx = Math.max(0, Math.max.apply(null, vs));
    if (mx === mn) mx = mn + 1;
    var x = function (i) { return P + i * (W - 2 * P) / (l.length - 1); }, y = function (v) { return P + (mx - v) * (H - 2 * P) / (mx - mn); }, z = y(0);
    var pts = l.map(function (p, i) { return x(i).toFixed(1) + ',' + y(p.saldo).toFixed(1); }).join(' '), id = 'sp' + Math.random().toString(36).slice(2, 7);
    return '<svg class="sp-graf" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="' + esc(tr('Saldo previsto nos próximos 45 dias', 'Forecast balance for the next 45 days')) + '">' +
      '<defs><clipPath id="' + id + 'a"><rect x="0" y="0" width="' + W + '" height="' + z.toFixed(1) + '"/></clipPath><clipPath id="' + id + 'b"><rect x="0" y="' + z.toFixed(1) + '" width="' + W + '" height="' + (H - z).toFixed(1) + '"/></clipPath></defs>' +
      '<line class="sp-zero" x1="0" x2="' + W + '" y1="' + z.toFixed(1) + '" y2="' + z.toFixed(1) + '"/>' +
      '<polyline class="sp-pos" clip-path="url(#' + id + 'a)" points="' + pts + '"/><polyline class="sp-neg" clip-path="url(#' + id + 'b)" points="' + pts + '"/></svg>';
  }
  var aberto = null, aondeForm = 'card';
  function cartao() {
    migrar(); var cs = API.contas(); if (!cs.length) return '';
    return '<div class="card sp-card"><div class="card-head"><h3>📉 ' + esc(tr('Saldo previsto da conta', 'Forecast account balance')) + '</h3><span class="small muted">' + esc(tr('próximos 45 dias', 'next 45 days')) + '</span></div>' +
      cs.map(function (c) {
        var l = API.linha(c), a = API.alerta(c), fimS = l[l.length - 1].saldo;
        return '<div class="sp-conta"><div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><b>' + esc(nomeConta(c)) + '</b><span class="small">' +
          esc(tr('hoje ', 'today ') + fmt(c.saldo) + ' · ' + tr('em 45 dias ', 'in 45 days ') + fmt(fimS)) + '</span>' + selo(c) + '</div>' + grafico(l) +
          (a ? '<div class="aviso-box sp-alerta"><div class="sp-frase">⚠ ' + frase(c, a) + '</div>' + porque(c, a) + '</div>' : '') +
          '<p class="tiny muted" style="margin:4px 0 0"><button class="linkinho" data-acao="sp-ajustar" data-id="' + esc(c.id) + '">' + esc(tr('Já resgatei / já agendei', 'Already redeemed / scheduled')) + '</button></p>' +
          (aberto === c.id && aondeForm === 'card' ? formAjuste(c) : '') + '</div>';
      }).join('') + '</div>';
  }
  /* 1.6.0 (3.155, RN-34): Custos → Gestão: uma linha por conta; o gráfico, o aviso e o "já resgatei" abrem ao tocar */
  var abertasC = {};
  function M(v) { return window.ValorExibido && ValorExibido.moeda ? ValorExibido.moeda(v) : fmt(v); }   /* revisão do PR #113: "−R$" */
  function compacto() {
    migrar(); var cs = API.contas(); if (!cs.length) return '';
    return '<div class="card sp-card sp-compacto"><div class="card-head"><h3>📉 ' + esc(tr('Saldo previsto das contas', 'Forecast account balances', 'Saldo previsto de las cuentas')) + '</h3><span class="small muted">' + esc(tr('próximos 45 dias', 'next 45 days', 'próximos 45 días')) + '</span></div>' +
      cs.map(function (c) {
        var l = API.linha(c), a = API.alerta(c), fimS = l[l.length - 1].saldo, mn = l.reduce(function (m, p) { return p.saldo < m.saldo ? p : m; }, l[0]);
        return '<details class="sp-linha sp-conta" data-conta="' + esc(c.id) + '"' + (abertasC[c.id] ? ' open' : '') + '><summary><b>' + esc(nomeConta(c)) + '</b> <span class="small">' +
          esc(tr('hoje ', 'today ', 'hoy ') + M(c.saldo) + ' · ' + tr('em 45 dias ', 'in 45 days ', 'en 45 días ') + M(fimS) + ' · ' + tr('menor ', 'lowest ', 'mínimo ') + M(mn.saldo) + tr(' em ', ' on ', ' el ') + dm(mn.data)) + '</span>' +
          (a ? ' <span class="small down">⚠ ' + esc(tr('fica negativa', 'goes negative', 'queda en negativo')) + '</span>' : '') + '</summary>' + selo(c) + grafico(l) +
          (a ? '<div class="aviso-box sp-alerta"><div class="sp-frase">⚠ ' + frase(c, a) + '</div>' + porque(c, a) + '</div>' : '') +
          '<p class="tiny muted" style="margin:4px 0 0"><button class="linkinho" data-acao="sp-ajustar" data-id="' + esc(c.id) + '">' + esc(tr('Já resgatei / já agendei', 'Already redeemed / scheduled', 'Ya rescaté / ya programé')) + '</button></p>' +
          (aberto === c.id && aondeForm === 'card' ? formAjuste(c) : '') + '</details>';
      }).join('') + '</div>';
  }
  document.addEventListener('toggle', function (e) { var d = e.target; if (d && d.classList && d.classList.contains('sp-linha') && d.dataset.conta) { if (d.open) abertasC[d.dataset.conta] = 1; else delete abertasC[d.dataset.conta]; } }, true);
  function migrar() { if (ST.config && !ST.config.contaFixa31511) try { API.migrarContas(); } catch (e) { console.warn('saldo-previsto', e); } }
  function alertas() { migrar(); return API.contas().map(function (c) { var a = API.alerta(c); return a ? { c: c, a: a } : null; }).filter(Boolean); }

  MoneyModulos.registrar({
    id: 'saldo-previsto', versao: '1.6.0', colecoes: [COL],
    iniciar: function () { setTimeout(function () { try { API.migrarContas(); } catch (e) { console.warn('saldo-previsto', e); } }, 0); },
    pontos: {
      'budget.painel': cartao, 'custos.contas': compacto,   /* 1.6.0 (3.155): em Custos, uma linha por conta */
      /* RN-22: no cadastro da conta fixa (só quando há mais de uma conta corrente) */
      'compromisso.detalhes': function (ctx) {
        var r = ctx.r || {}; if (casa() || API.contas().length < 2 || r.fluxo === 'entrada' || pagoNoCartao(r)) return '';
        var cf = r.id ? contaDaFixa(r) : { c: null, ok: false };
        return '<div class="bloco-regra sp-fixa-conta"><label class="campo"><span>' + esc(tr('Sai da conta', 'Comes out of the account', 'Sale de la cuenta')) + '</span>' + seletorConta(cf.ok && cf.c ? cf.c.id : '', 'sp-fixa', '', 'spFixaConta') + '</label>' +
          '<p class="tiny muted" style="margin:4px 0 0">' + esc(tr('Para o saldo previsto. Sem a conta, o aviso pede para conferir em vez de sugerir resgate.', 'For the forecast balance. Without the account, the warning asks you to check instead of suggesting a redemption.', 'Para el saldo previsto. Sin la cuenta, el aviso pide revisar en lugar de sugerir un rescate.')) + '</p></div>';
      },
      'compromisso.salvo': function (d) {
        var el = document.getElementById('spFixaConta'), r = d && d.id && typeof Recorrente !== 'undefined' ? Recorrente.achar(d.id) : null; if (!el || !r) return;
        if (el.value) { if (el.value !== r.contaId || r.contaIdFonte !== 'historico') { r.contaId = el.value; r.contaIdFonte = 'pessoa'; } } else { delete r.contaId; delete r.contaIdFonte; }
      },
      'budget.atencao': function () {
        var l = alertas(); if (!l.length) return '';
        return '<div class="card sp-atencao"><div class="card-head"><h3>' + esc(tr('Precisa da sua atenção', 'Needs your attention')) + '</h3></div>' +
          l.map(function (x) { return '<div class="sp-aviso sp-conta" style="margin:0 0 8px"><div class="row" style="gap:8px;align-items:flex-start"><div class="small sp-frase" style="margin:0;flex:1">⚠ ' + frase(x.c, x.a) + '</div>' + selo(x.c) + '</div>' + porque(x.c, x.a) +
            '<button class="btn sm" data-acao="sp-ajustar" data-onde="atencao" data-id="' + esc(x.c.id) + '">' + esc(tr('Já agendei', 'Already scheduled')) + '</button>' +
            (aberto === x.c.id && aondeForm === 'atencao' ? formAjuste(x.c) : '') + '</div>'; }).join('') + '</div>';
      },
      'inbox.grupos': function () {
        var l = alertas(); if (!l.length) return [];
        return [{ id: 'saldo', n: l.length, html: l.map(function (x) {
          var d = API.dados(x.c);
          return '<li class="inb-item"><div><div class="sp-frase">' + frase(x.c, x.a) + '</div>' + porque(x.c, x.a) + (d.txt ? '<span class="t-sub' + (d.velho ? ' sp-velho' : '') + '"' + (d.velho ? ' style="color:var(--warn)"' : '') + '>' + esc(d.txt + (d.velho ? tr(' · pode estar desatualizado', ' · may be out of date') : '')) + '</span>' : '') + '</div><span class="inb-acoes"><button class="btn sm" data-acao="sp-ajustar" data-onde="atencao" data-id="' + esc(x.c.id) + '" data-close="genModal" data-irpara="b-painel">' +
            esc(tr('Já agendei', 'Already scheduled')) + '</button></span></li>';
        }).join('') }];
      }
    },
    acoes: {
      'sp-ajustar': function (el) { var onde = el.dataset.onde || 'card'; aberto = aberto === el.dataset.id && aondeForm === onde ? null : el.dataset.id; aondeForm = onde; render(); setTimeout(function () { var i = document.querySelector('.view:not(.hidden) .sp-valor'); if (i) i.focus(); }, 60); },
      'sp-salvar': function (el) {
        var box = el.closest('.sp-conta'), v = Number(String((box.querySelector('.sp-valor') || {}).value || '').replace(/\./g, '').replace(',', '.')), d = (box.querySelector('[id^="spData"]') || {}).value;
        if (!(v > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(d || '')) return toast(tr('Diga o valor e a data.', 'Enter the amount and the date.'), 'warn');
        ajustes().push({ id: 'sa' + Date.now().toString(36), contaId: el.dataset.id, data: d, valor: n2(v), nota: tr('Resgate / agendado', 'Redemption / scheduled'), criadoEm: hoje() });
        aberto = null; Store.salvar(); render(); toast(tr('Guardado: a linha do saldo foi refeita.', 'Saved: the balance line was redone.'));
      }
    }
  });
  window.SaldoPrevisto = API;
})();

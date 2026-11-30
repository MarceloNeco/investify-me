/* =====================================================================
   modulos/valor-exibido.js — o sinal e a cor do VALOR pelo sentido do dinheiro, e a movimentação ENTRE CONTAS (3.151.1)        1.1.0 · 30/Nov/2026
   ---------------------------------------------------------------------
   O QUE FAZ (dono, 29/Nov/2026; ficha docs/specs/lancamentos.md RN-22 e RN-23)
     · valorExibido(g) → {texto, classe, selo}: UMA função para todas as listas (Lançamentos, 📥, Fluxo, o dia do calendário…):
         gasto (saída de consumo) ........ −R$ · vermelho ('down')
         receita ......................... +R$ · verde ('up')
         aplicação em investimento ....... −R$ · neutra ('neutro')   (no livro: fluxo 'aplicacao', valor positivo)
         resgate de investimento ......... +R$ · neutra              (no livro: valor negativo — "volta do investimento", Gasto.arruma 3.65.2)
         entre contas da família / fatura  ± pelo lado da conta · neutra · selo "entre contas"
         estorno/reembolso recebido ...... +R$ · verde · selo "estorno"  (no livro: saída com valor negativo, g.estorno)
       O número guardado NÃO muda: o resgate e o estorno são negativos de propósito (abatem o "Foi investir" e o "Para onde foi").
       Os três casos que o dono mostrou eram só de exibição: a aplicação aparecia positiva (agora −R$ neutra), o resgate aparecia
       negativo (agora +R$ neutro) e uma saída com valor negativo aparecia vermelha (é estorno, ou resgate fora do grupo
       Investimento: agora +R$ verde com "estorno", ou neutro se é resgate).
     · Entre contas (RN-23): Pix/TED/DOC/transferência para ou de alguém da casa (pelo nome completo, "Como aparece no extrato/Pix"
       ou o nome do banco da pessoa) e o pagamento da fatura do cartão pela conta. Não é gasto nem receita: fluxo 'transferencia'
       (fora de Entrou/Saiu, Custo de viver, orçamento, categorias, médias e Projeção, que só olham 'entrada'/'saida'/'aplicacao');
       g.lado 'sai'|'entra' move o saldo da conta. A pessoa pode corrigir no lançamento ("Não é entre contas" / "É entre contas"):
       g.entreContasManual. Migração única ao abrir (config.entreContas31511), guardando fluxoAntes31511 para desfazer.
   API (window.ValorExibido): de(g) · entreContas(g) → bool · migrar() · desfazer()
     1.1.0 (3.155, revisão do PR #113): moeda(v) → "−R$ 9.845,00" (o sinal ANTES do R$, espaço que não quebra; nunca "R$ -");
     custo(v) → {texto, classe} para um total de custo: negativo (estorno maior que o gasto) é dinheiro que voltou, "+R$" em verde.
   PONTOS QUE USA
     lancamento.form (o botão de corrigir) · ações ve-*
   ===================================================================== */
(function () {
  'use strict';
  function pt() { return typeof I18n === 'undefined' || I18n.atual === 'pt'; }
  function tr(a, b, c) { return pt() ? a : (c != null && I18n.atual === 'es' ? c : b); }
  function N(t) { return String(t || '').toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function casa() { return !!(window.Escopo && Escopo.soCasa && Escopo.soCasa()); }
  var RX_MOV = /\b(PIX|TED|DOC|TEV|TRANSF|TRANSFERENCIA|TRANSFERENCIAS)\b/;
  var RX_FATURA = /\bPAG(TO|AMENTO)? ?(DE )?FATURA\b|\bFATURA (DO )?CART(AO)?\b|\bPAG(TO|AMENTO)? ?(DE )?CART(AO)?\b|\bITAU CARTAO\b|\bPAG FAT\b/;
  /* os nomes de quem é da casa como aparecem no banco (só com 2 palavras ou mais, ou os que a pessoa escreveu) */
  var cacheN = null, cacheK = '';
  function nomesDaCasa() {
    var ps = window.Pessoas && Pessoas.ativas ? Pessoas.ativas().filter(function (p) { return p.tipo === 'casa'; }) : [];
    var k = ps.map(function (p) { return p.id + (p.banco || []).join() + (p.sobrenome || '') + (p.completo || ''); }).join('|');
    if (cacheN && k === cacheK) return cacheN;
    var out = [];
    ps.forEach(function (p) {
      var add = function (x, livre) { x = N(x); if (x && (livre || x.split(' ').length >= 2) && out.indexOf(x) < 0) out.push(x); };
      add(Pessoas.nomeCompleto(p)); add([p.nome, p.sobrenome].join(' '));
      (p.banco || []).forEach(function (x) { add(x, true); });
      if (Pessoas.nomesDoBanco) Pessoas.nomesDoBanco(p).forEach(function (x) { add(x); });
    });
    cacheN = out; cacheK = k; return out;
  }
  var API = {
    /* 1.1.0 (3.155): um valor qualquer com o sinal antes do R$ */
    moeda: function (v) { v = Number(v) || 0; return v < 0 ? '−' + fmt(-v) : fmt(v); },
    custo: function (v) { v = Number(v) || 0; return v < 0 ? { texto: '+' + fmt(-v), classe: 'up' } : { texto: fmt(v), classe: '' }; },
    /* é movimentação entre contas da família? (o que a pessoa disse vale primeiro) */
    entreContas: function (g) {
      if (!g || g.fluxo === 'aplicacao' || GRUPO_INVEST(g)) return false;
      if (g.entreContasManual === true || g.entreContasManual === false) return g.entreContasManual;
      if (g.cartaoId || g.finalCartao || g.cartaoNome) return false;   /* compra no cartão nunca é */
      var d = N([g.desc, g.descRobo].join(' '));
      if (RX_FATURA.test(d)) return true;
      if (!RX_MOV.test(d)) return false;
      return nomesDaCasa().some(function (n) { return (' ' + d + ' ').indexOf(' ' + n + ' ') >= 0; });
    },
    /* o lado na conta: a receita (grupo de entrada) entra; o resto sai */
    lado: function (g) { var G = typeof GRUPOS !== 'undefined' ? GRUPOS[g.grupo] : null; return (g.lado || (G && G.fluxo === 'entrada' ? 'entra' : 'sai')); },
    de: function (g) {
      var v = Number(g && g.valor) || 0, a = Math.abs(v), f = typeof fmt === 'function' ? fmt(a) : 'R$ ' + a.toFixed(2);
      if (g.fluxo === 'transferencia') { var e = API.lado(g) === 'entra'; return { texto: (e ? '+' : '−') + f, classe: 'neutro', selo: tr('entre contas', 'between accounts', 'entre cuentas'), tipo: 'entre' }; }
      if (g.fluxo === 'aplicacao') return v >= 0 ? { texto: '−' + f, classe: 'neutro', selo: '', tipo: 'aplicacao' } : { texto: '+' + f, classe: 'neutro', selo: '', tipo: 'resgate' };
      if (g.fluxo === 'entrada') return { texto: '+' + f, classe: 'up', selo: g.estorno ? tr('estorno', 'refund', 'reembolso') : '', tipo: 'receita' };
      if (v < 0) return g.resgate ? { texto: '+' + f, classe: 'neutro', selo: '', tipo: 'resgate' } : { texto: '+' + f, classe: 'up', selo: tr('estorno', 'refund', 'reembolso'), tipo: 'estorno' };
      return { texto: '−' + f, classe: 'down', selo: '', tipo: 'gasto' };
    },
    /* a célula pronta: <td class="num down">−R$ 10,00</td> (com o selo pequeno embaixo) */
    celula: function (g, extra) {
      var x = API.de(g);
      return '<td class="num ve-' + x.tipo + ' ' + x.classe + '">' + esc(x.texto) + (extra || '') + (x.selo ? '<div class="t-sub ve-selo">' + esc(x.selo) + '</div>' : '') + '</td>';
    },
    /* migração única: marca os que são entre contas; guarda o fluxo antigo para desfazer */
    migrar: function () {
      if (casa() || typeof ST === 'undefined' || !ST || !Array.isArray(ST.gastos)) return 0;
      ST.config = ST.config || {}; if (ST.config.entreContas31511) return 0;
      var n = 0;
      ST.gastos.forEach(function (g) { if (g.fluxo === 'transferencia' || !API.entreContas(g)) return; aplicar(g); n++; });
      ST.config.entreContas31511 = hojeISO();
      return n;
    },
    desfazer: function () {
      (ST.gastos || []).forEach(function (g) { if (g.fluxoAntes31511 == null) return; g.fluxo = g.fluxoAntes31511; delete g.fluxoAntes31511; delete g.lado; delete g.entreContas; });
      ST.config.entreContas31511 = 'desfeita';
    },
    /* para o Gasto.arruma: o lançamento novo já nasce no lugar certo */
    ajustar: function (r) { if (API.entreContas(r)) aplicar(r); return r; }   /* o arruma acabou de pôr o fluxo do grupo */
  };
  function GRUPO_INVEST(g) { return g.grupo === 'INVESTIMENTO'; }
  function aplicar(g) { if (g.fluxoAntes31511 == null) g.fluxoAntes31511 = g.fluxo; g.lado = API.lado(g); g.entreContas = true; g.fluxo = 'transferencia'; }

  MoneyModulos.registrar({
    id: 'valor-exibido', versao: '1.1.0',
    iniciar: function () { setTimeout(function () { try { if (API.migrar() && typeof Store !== 'undefined') { Store.salvar(); if (typeof render === 'function') render(); } } catch (e) { console.warn('valor-exibido', e); } }, 0); },
    pontos: {
      'lancamento.form': function (ctx) {
        var g = ctx && ctx.g; if (!g || !g.id || g.fluxo === 'aplicacao') return '';
        var e = g.fluxo === 'transferencia';
        return '<p class="tiny muted ve-entre" style="margin:6px 0 0">' + (e ? esc(tr('↔ Entre contas da família: não conta como gasto nem receita.', '↔ Between family accounts: not counted as spending or income.', '↔ Entre cuentas de la familia: no cuenta como gasto ni ingreso.')) + ' ' : '') +
          '<button type="button" class="linkinho" data-acao="ve-trocar" data-id="' + esc(g.id) + '">' + esc(e ? tr('Não é entre contas', 'Not between accounts', 'No es entre cuentas') : tr('É entre contas da família', 'It is between family accounts', 'Es entre cuentas de la familia')) + '</button></p>';
      }
    },
    acoes: {
      've-trocar': function (el) {
        var g = (ST.gastos || []).filter(function (x) { return x.id === el.dataset.id; })[0]; if (!g) return;
        var era = g.fluxo === 'transferencia';
        g.entreContasManual = !era;
        if (era) { g.fluxo = g.fluxoAntes31511 || (GRUPOS[g.grupo] || {}).fluxo || 'saida'; delete g.lado; delete g.entreContas; } else aplicar(g);
        Store.salvar(); if (typeof fechar === 'function') fechar('assetModal'); render();
        toast(era ? tr('Certo: volta a contar como gasto ou receita.', 'OK: it counts as spending or income again.', 'De acuerdo: vuelve a contar como gasto o ingreso.') : tr('Certo: entre contas, fora dos gastos e das receitas.', 'OK: between accounts, out of spending and income.', 'De acuerdo: entre cuentas, fuera de gastos e ingresos.'));
      }
    }
  });
  window.ValorExibido = API;
})();

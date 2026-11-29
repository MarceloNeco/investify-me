/* =====================================================================
   modulos/carteira-partes.js — a Carteira em três partes (3.152)        1.0.0 · 29/Nov/2026
   ---------------------------------------------------------------------
   O QUE FAZ (dono, resposta #18; ficha docs/specs/carteira.md RN-1 a RN-5 e RN-8)
     · No topo da Carteira (InvestifyONE): "💼 Investimentos · 🏠 Bens · 💳 Dívidas", cada uma com o total. Abre em
       Investimentos; a última escolhida fica guardada NESTE aparelho (localStorage 'moneytrio.carteira.parte').
     · Investimentos = a Carteira de antes (filtros, tabela, cartões no celular, investimentos do banco, CSV, "+ Novo"),
       sem o cartão de bens. Bens = o cartão "Imóveis, carro e outros bens" (PatrimonioIliquido.cartao). Dívidas = o cartão
       "Dívidas e consórcios" (Dividas.cartao). Os Painéis continuam com os cartões como antes.
     · A linha do patrimônio, igual nas três partes: "Patrimônio bruto R$ X (investimentos + bens) · 💳 Dívidas R$ Z (à parte,
       não descontadas)". Nada é descontado sozinho.
     · Visão da casa: sem as partes (dívidas e bens são do cofre reservado); a Carteira fica como antes.
   API (window.CarteiraPartes)
     parte() → 'invest'|'bens'|'dividas' · ativa() → bool (há partes nesta visão) · cabecalho(totalInvest) → html
   PONTOS QUE USA
     ações cp-parte (chamado por viewCarteira no index.html)
   ===================================================================== */
(function () {
  'use strict';
  var CHAVE = 'moneytrio.carteira.parte', PARTES = ['invest', 'bens', 'dividas'];
  function tr(a, b, c) { return I18n.atual === 'pt' ? a : (c != null && I18n.atual === 'es' ? c : b); }
  function casa() { return !!(window.Escopo && Escopo.soCasa && Escopo.soCasa()); }
  function ler() { try { var v = localStorage.getItem(CHAVE); return PARTES.indexOf(v) >= 0 ? v : 'invest'; } catch (e) { return 'invest'; } }
  var API = {
    ativa: function () { return !casa(); },
    parte: function () { return API.ativa() ? ler() : 'invest'; },
    cabecalho: function (totalInvest) {
      if (!API.ativa()) return '';
      var bens = window.PatrimonioIliquido ? PatrimonioIliquido.total() : 0, div = window.Dividas ? Dividas.total() : 0, p = API.parte();
      var abas = [['invest', '💼', tr('Investimentos', 'Investments', 'Inversiones'), totalInvest],
        ['bens', '🏠', tr('Bens', 'Assets', 'Bienes'), bens], ['dividas', '💳', tr('Dívidas', 'Debts', 'Deudas'), div]];
      return '<div class="cp-partes" role="tablist" aria-label="' + esc(tr('Partes da carteira', 'Portfolio sections', 'Partes de la cartera')) + '">' +
        abas.map(function (a) {
          var on = a[0] === p;
          return '<button type="button" role="tab" class="cp-parte' + (on ? ' on' : '') + '" aria-selected="' + on + '" data-acao="cp-parte" data-parte="' + a[0] + '">' +
            '<span class="cp-nome"><span class="cp-ico" aria-hidden="true">' + a[1] + ' </span>' + esc(a[2]) + '</span><span class="cp-total num">' + (a[0] === 'dividas' && a[3] ? '−' : '') + fmt(a[3]) + '</span></button>';
        }).join('') + '</div>' +
        '<p class="small cp-linha"><b>' + esc(tr('Patrimônio bruto', 'Gross net worth', 'Patrimonio bruto')) + ' ' + fmt(totalInvest + bens) + '</b> ' +
        esc(tr('(investimentos + bens)', '(investments + assets)', '(inversiones + bienes)')) +
        (div ? ' · 💳 ' + esc(tr('Dívidas', 'Debts', 'Deudas')) + ' ' + fmt(div) + ' ' + esc(tr('(à parte, não descontadas)', '(separate, not subtracted)', '(aparte, no descontadas)')) : '') + '</p>';
    }
  };
  MoneyModulos.registrar({
    id: 'carteira-partes', versao: '1.0.0',
    acoes: {
      'cp-parte': function (el) { var v = el.dataset.parte; if (PARTES.indexOf(v) < 0) return; try { localStorage.setItem(CHAVE, v); } catch (e) {} render(); }
    }
  });
  window.CarteiraPartes = API;
})();

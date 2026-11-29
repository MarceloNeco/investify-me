/* =====================================================================
   modulos/juntar-fixas.js — "Parece repetida: juntar?" em Contas fixas (3.151.1)        1.0.0 · 29/Nov/2026
   ---------------------------------------------------------------------
   O QUE FAZ (dono, 29/Nov/2026, resposta P-S1; ficha saldo-previsto RN-19b)
     · Duas contas fixas que parecem a mesma (Recorrente.sobreposicoes: o nome igual, ou a mesma categoria, a mesma pessoa e o
       valor a ±10%, com períodos que se cruzam) NÃO se juntam sozinhas: a linha pergunta "Parece repetida: juntar?"
       [Juntar] [Não é a mesma]. (No saldo previsto elas já contam uma vez só: modulos/saldo-previsto.js RN-19.)
     · Juntar: fica a que tem pagamentos no histórico; senão a feita à mão; senão a mais antiga. Os pagamentos da outra passam
       para a que fica e a outra é DESLIGADA (não apagada: dá para religar em Contas fixas). Guarda juntadaCom.
     · "Não é a mesma": grava repetidoOk nas duas (a pergunta não volta).
   PONTOS QUE USA
     recorrente.linha · ações jf-*
   ===================================================================== */
(function () {
  'use strict';
  function pt() { return typeof I18n === 'undefined' || I18n.atual === 'pt'; }
  function tr(a, b, c) { return pt() ? a : (c != null && I18n.atual === 'es' ? c : b); }
  function casa() { return !!(window.Escopo && Escopo.soCasa && Escopo.soCasa()); }
  function pags(r) { return typeof Gasto === 'undefined' ? [] : Gasto.todos().filter(function (g) { return g.recorrenteId === r.id; }); }
  function origem(r) { return r.auto ? 'auto' : (r.origem === 'dirpf' || (r.varia && /declara|on the return|en la declaraci/i.test(r.obs || ''))) ? 'dec' : 'mao'; }
  /* a que fica: com pagamentos > feita à mão > a mais antiga */
  function fica(a, b) {
    var pa = pags(a).length, pb = pags(b).length; if (!!pa !== !!pb) return pa ? a : b;
    var ma = origem(a) === 'mao', mb = origem(b) === 'mao'; if (ma !== mb) return ma ? a : b;
    return String(a.criadoEm || '9999') <= String(b.criadoEm || '9999') ? a : b;
  }
  var API = {
    fica: fica,
    juntar: function (idA, idB) {
      var a = Recorrente.achar(idA), b = Recorrente.achar(idB); if (!a || !b) return null;
      var k = fica(a, b), x = k === a ? b : a;
      pags(x).forEach(function (g) { g.recorrenteId = k.id; });
      x.ativo = false; x.juntadaCom = k.id; x.juntadaEm = hojeISO();
      return k;
    },
    naoE: function (idA, idB) {
      var a = Recorrente.achar(idA), b = Recorrente.achar(idB); if (!a || !b) return;
      a.repetidoOk = (a.repetidoOk || []).concat([b.id]); b.repetidoOk = (b.repetidoOk || []).concat([a.id]);
    }
  };
  MoneyModulos.registrar({
    id: 'juntar-fixas', versao: '1.0.0',
    pontos: {
      'recorrente.linha': function (ctx) {
        var r = ctx.r; if (!r || casa() || r.ativo === false || typeof Recorrente === 'undefined') return '';
        var o = Recorrente.sobreposicoes(r)[0]; if (!o) return '';
        return '<div class="jf-pergunta small" style="margin-top:4px">⚠ ' + esc(tr('Parece repetida com ', 'Looks like a repeat of ', 'Parece repetida con ') + o.r.nome + tr(': juntar?', ': merge?', ': ¿juntar?')) +
          ' <button type="button" class="btn sm" data-acao="jf-juntar" data-a="' + esc(r.id) + '" data-b="' + esc(o.r.id) + '">' + esc(tr('Juntar', 'Merge', 'Juntar')) + '</button>' +
          ' <button type="button" class="btn sm ghost" data-acao="jf-nao" data-a="' + esc(r.id) + '" data-b="' + esc(o.r.id) + '">' + esc(tr('Não é a mesma', 'Not the same', 'No es la misma')) + '</button></div>';
      }
    },
    acoes: {
      'jf-juntar': function (el) {
        var k = API.juntar(el.dataset.a, el.dataset.b); if (!k) return;
        Store.salvar(); render();
        toast(tr('Juntei: ficou "', 'Merged: kept "', 'Juntado: quedó "') + k.nome + tr('". A outra foi desligada (dá para religar em Contas fixas).', '". The other one was turned off (you can turn it back on in Fixed bills).', '". La otra se desactivó (se puede reactivar en Pagos fijos).'));
      },
      'jf-nao': function (el) { API.naoE(el.dataset.a, el.dataset.b); Store.salvar(); render(); toast(tr('Certo: ficam as duas.', 'OK: both stay.', 'De acuerdo: quedan las dos.')); }
    }
  });
  window.JuntarFixas = API;
})();

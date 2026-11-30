/* =====================================================================
   modulos/importacoes.js — DESFAZER UMA IMPORTAÇÃO por 7 dias (Carteira → Importações) (3.147)        1.0.1 · 30/Nov/2026 (3.153: vínculos e benefícios entram no lote)
   ---------------------------------------------------------------------
   O QUE FAZ (aprovado pelo chat principal, 28/Nov/2026: "com 54 itens de uma vez, é a rede de segurança certa")
     · A importação da declaração do IR (salvarDeclaracaoTela, index.html; à mão ou pelo robô) vira um LOTE: antes de aplicar,
       uma cópia das coleções que ela mexe; depois, o que mudou:
         criados  = ids novos em posicoes, patrimonio_iliquido, recorrentes, pessoas, gastos e tax.declaracoes;
         alterados = itens que já existiam e mudaram (posições e patrimônio sem liquidez: o custo, a quantidade, a data…), com a
                     cópia de ANTES.
     · [Desfazer importação] desfaz só o que esse lote criou ou mudou: apaga os criados (se ainda existem) e volta os alterados
       para como estavam antes (o custo e a quantidade anteriores). O resto do app fica como está.
     · Fica disponível por 7 dias, no cartão "Importações" no topo da Carteira; depois disso o lote some (e a cópia é apagada).
     · ST.importacoes = [{id, em, rotulo, criados: {col: [id]}, alterados: {col: [item antes]}, desfeitoEm?}], coleção reservada
       (a cópia de antes é do cofre do chefe: quem vê "Só a casa" nem recebe).
   API (window.Importacoes)
     antes(rotulo: 'declaracao:<ano>' ou um texto) → foto · depois(foto) → lote | null · lista() (os de 7 dias) · desfazer(id) → {apagados, voltaram}
   PONTOS QUE USA
     investify.carteira.topo · ações imp-desfazer
   ===================================================================== */
(function () {
  'use strict';
  var COL = 'importacoes', DIAS = 7;
  /* as coleções que a importação da declaração mexe; em gastos e declarações só se olha o que é novo */
  var CHEIAS = ['posicoes', 'patrimonio_iliquido', 'recorrentes', 'pessoas', 'vinculos', 'beneficios']   /* 1.0.1 (3.153): o histórico de salários também */, SO_NOVOS = ['gastos', 'tax.declaracoes'];
  function pt() { return typeof I18n === 'undefined' || I18n.atual === 'pt'; }
  function tr(a, b, c) { return pt() ? a : (c != null && I18n.atual === 'es' ? c : b); }
  function lista0() { if (typeof ST === 'undefined' || !ST) return []; return (ST[COL] = Array.isArray(ST[COL]) ? ST[COL] : []); }
  function arr(col) {
    if (typeof ST === 'undefined' || !ST) return [];
    if (col === 'tax.declaracoes') { ST.tax = ST.tax || {}; return (ST.tax.declaracoes = Array.isArray(ST.tax.declaracoes) ? ST.tax.declaracoes : []); }
    return (ST[col] = Array.isArray(ST[col]) ? ST[col] : []);
  }
  function copia(x) { return JSON.parse(JSON.stringify(x)); }
  function vivo(l) { return !l.desfeitoEm && Date.now() - Date.parse(l.em) < DIAS * 86400000; }

  function antes(rotulo) {
    var f = { rotulo: String(rotulo || '').slice(0, 80), cheias: {}, ids: {} };
    CHEIAS.forEach(function (c) { var m = {}; arr(c).forEach(function (x) { if (x && x.id) m[x.id] = JSON.stringify(x); }); f.cheias[c] = m; });
    SO_NOVOS.forEach(function (c) { var m = {}; arr(c).forEach(function (x) { if (x && x.id) m[x.id] = 1; }); f.ids[c] = m; });
    return f;
  }
  function depois(f) {
    if (!f) return null;
    var criados = {}, alterados = {}, n = 0;
    CHEIAS.forEach(function (c) {
      var era = f.cheias[c];
      arr(c).forEach(function (x) {
        if (!x || !x.id) return;
        if (!(x.id in era)) { (criados[c] = criados[c] || []).push(x.id); n++; }
        else if (era[x.id] !== JSON.stringify(x)) { (alterados[c] = alterados[c] || []).push(JSON.parse(era[x.id])); n++; }
      });
    });
    SO_NOVOS.forEach(function (c) { arr(c).forEach(function (x) { if (x && x.id && !f.ids[c][x.id]) { (criados[c] = criados[c] || []).push(x.id); n++; } }); });
    /* os lotes velhos saem (a cópia de antes não fica guardada à toa) */
    ST[COL] = lista0().filter(vivo);
    if (!n) return null;
    var l = { id: 'imp' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), em: new Date().toISOString(), rotulo: f.rotulo, criados: criados, alterados: alterados };
    ST[COL].push(l);
    return l;
  }
  function conta(o) { return Object.keys(o || {}).reduce(function (s, k) { return s + o[k].length; }, 0); }
  function desfazer(id) {
    var l = lista0().find(function (x) { return x.id === id; }); if (!l || !vivo(l)) return null;
    var r = { apagados: 0, voltaram: 0 };
    Object.keys(l.criados).forEach(function (c) {
      var fora = {}; l.criados[c].forEach(function (i) { fora[i] = 1; });
      var a = arr(c), antesN = a.length, novo = a.filter(function (x) { return !(x && fora[x.id]); });
      r.apagados += antesN - novo.length;
      if (c === 'tax.declaracoes') ST.tax.declaracoes = novo; else ST[c] = novo;
    });
    Object.keys(l.alterados).forEach(function (c) {
      var a = arr(c);
      l.alterados[c].forEach(function (velho) {
        var k = a.findIndex(function (x) { return x && x.id === velho.id; });
        if (k >= 0) { a[k] = copia(velho); r.voltaram++; }
      });
    });
    l.desfeitoEm = new Date().toISOString(); l.criados = {}; l.alterados = {};   /* a cópia não precisa mais ficar */
    if (typeof Gasto !== 'undefined') Gasto._idx = null;
    return r;
  }
  function lista() { return lista0().filter(vivo).slice().reverse(); }
  /* o nome do lote no idioma de quem olha ("declaracao:2026" → "Declaração do IR 2026") */
  function nome(l) { var m = /^declaracao:(\d{4})$/.exec(l.rotulo || ''); return m ? tr('Declaração do IR ', 'Tax return ', 'Declaración de la renta ') + m[1] : String(l.rotulo || ''); }

  /* ---------- Carteira → Importações ---------- */
  function cartao() {
    var l = lista(); if (!l.length) return '';
    return '<div class="card imp-cartao"><div class="card-head"><h3>↩️ ' + esc(tr('Importações', 'Imports', 'Importaciones')) + '</h3></div>' +
      '<p class="small muted" style="margin:0 0 6px">' + esc(tr('O que entrou de uma vez pode ser desfeito por 7 dias: só o que a importação criou ou mudou volta atrás.',
        'What came in all at once can be undone for 7 days: only what the import created or changed goes back.',
        'Lo que entró de una vez se puede deshacer durante 7 días: solo vuelve atrás lo que la importación creó o cambió.')) + '</p>' +
      l.map(function (x) {
        var nc = conta(x.criados), na = conta(x.alterados), fim = new Date(Date.parse(x.em) + DIAS * 86400000).toISOString().slice(0, 10);
        return '<div class="mini-linha small imp-lote" data-id="' + esc(x.id) + '"><span><b>' + esc(nome(x)) + '</b> · ' + esc(I18n.data(x.em.slice(0, 10))) + '<br><span class="muted">' +
          esc(nc + (nc === 1 ? tr(' criado, ', ' created, ', ' creado, ') : tr(' criados, ', ' created, ', ' creados, ')) + na +
            (na === 1 ? tr(' atualizado', ' updated', ' actualizado') : tr(' atualizados', ' updated', ' actualizados')) + tr(' · dá para desfazer até ', ' · can be undone until ', ' · se puede deshacer hasta ') + I18n.data(fim)) +
          '</span></span><button type="button" class="btn sm" data-acao="imp-desfazer" data-id="' + esc(x.id) + '">' + esc(tr('Desfazer importação', 'Undo import', 'Deshacer importación')) + '</button></div>';
      }).join('') + '</div>';
  }

  MoneyModulos.registrar({
    id: 'importacoes', versao: '1.0.1', colecoes: [COL],
    pontos: { 'investify.carteira.topo': cartao },   /* no topo: aparece também com a carteira vazia (a importação pode ter mexido só no patrimônio sem liquidez) */
    acoes: {
      'imp-desfazer': function (el) {
        var x = lista0().find(function (l) { return l.id === el.dataset.id; }); if (!x) return;
        var nm = nome(x);
        if (!confirm(tr('Desfazer "' + nm + '"? Sai o que essa importação criou e volta como estava o que ela mudou. O resto fica como está.',
          'Undo "' + nm + '"? What this import created is removed and what it changed goes back. Everything else stays.',
          '¿Deshacer "' + nm + '"? Se quita lo que esta importación creó y vuelve como estaba lo que cambió. Lo demás queda igual.'))) return;
        var r = desfazer(x.id); if (!r) return;
        if (typeof Store !== 'undefined') Store.salvar(); if (typeof render === 'function') render();
        toast('↩️ ' + tr('Importação desfeita: ', 'Import undone: ', 'Importación deshecha: ') + r.apagados + tr(' itens saíram, ', ' items removed, ', ' elementos quitados, ') + r.voltaram +
          (r.voltaram === 1 ? tr(' voltou como era.', ' restored.', ' volvió a como era.') : tr(' voltaram como eram.', ' restored.', ' volvieron a como eran.')));
      }
    }
  });
  window.Importacoes = { antes: antes, depois: depois, lista: lista, desfazer: desfazer };
})();

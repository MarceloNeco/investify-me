/* =====================================================================
   modulos/sincronizar.js — "Sincronizar com o banco agora" (3.155; ficha docs/specs/sincronizar.md)   1.0.0 · 30/Nov/2026
   ---------------------------------------------------------------------
   O QUE FAZ (pedido do dono, 30/Nov/2026)
     Um botão que pede uma rodada do robô da família, sem esperar a próxima. O app chama a RPC money_sincronizar_agora
     (MoneyNuvem.sincronizar()), que só marca "dados pendentes" no despertador da plataforma; nenhum dado financeiro passa.
     Onde: Configurações → BudgetONE (cartão próprio, data-recurso="sincronizar-banco") e a tela final do "Limpar e
     recarregar" (limpar-recarregar.js chama Sincronizar.html()).
     Quem: só quem vê tudo, com a nuvem aberta (MoneyNuvem.podeSincronizar()). Sem internet: desligado, com o motivo.
     Respostas: ok · cedo (a hora da próxima) · limite-dia · sem-robo · erro 42501 (não vê tudo).
     Mostra "Última entrega do banco: dd/Mmm hh:mm" quando a sessão já recebeu uma entrega (MoneyNuvem.caixaUltima()).
   API (window.Sincronizar)
     pode()           → mostra o botão?
     html()           → o bloco do botão ('' quando não pode)
     mensagem(r, e)   → o texto para a resposta r (ou o erro e)
     pedir(el)        → chama a RPC e escreve a mensagem no bloco de el
   PONTOS QUE USA
     config.todos (cartão com data-sec="budget", data-recurso="sincronizar-banco") · ação sinc-agora
   ===================================================================== */
(function () {
  'use strict';
  function tr(a, b, c) { return (typeof I18n === 'undefined' || I18n.atual === 'pt') ? a : (I18n.atual === 'es' && c != null ? c : b); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var dois = function (n) { return String(n).padStart(2, '0'); };
  function hora(d) { return dois(d.getHours()) + ':' + dois(d.getMinutes()); }
  function mes3(d) { var L = typeof MESES_CURTOS !== 'undefined' ? (MESES_CURTOS[(typeof I18n !== 'undefined' && I18n.atual) || 'pt'] || MESES_CURTOS.pt) : null; return L ? L[d.getMonth()] : dois(d.getMonth() + 1); }
  function nuvem() { return window.MoneyNuvem || null; }

  var API = {
    pode: function () { var n = nuvem(); return !!(n && n.podeSincronizar && n.podeSincronizar()); },
    mensagem: function (r, e) {
      if (e) return (e.code === '42501' || e.status === 403)
        ? tr('Só quem vê tudo da família pode sincronizar', 'Only someone who sees everything in the family can sync', 'Solo quien ve todo de la familia puede sincronizar')
        : tr('Não deu para pedir agora: ', 'Could not ask right now: ', 'No se pudo pedir ahora: ') + ((e && e.message) || e);
      if (r && r.ok) return tr('Pedido enviado. Os dados do banco chegam em alguns minutos', 'Request sent. The bank data arrives in a few minutes', 'Pedido enviado. Los datos del banco llegan en unos minutos');
      var m = r && r.motivo;
      if (m === 'cedo') { var p = r.proxima ? new Date(r.proxima) : null; return tr('Já sincronizando. Tente de novo às ', 'Already syncing. Try again at ', 'Ya sincronizando. Inténtalo de nuevo a las ') + (p && !isNaN(p) ? hora(p) : '—'); }
      if (m === 'limite-dia') return tr('Limite de 10 por dia atingido. Amanhã libera', 'Limit of 10 a day reached. It frees up tomorrow', 'Límite de 10 al día alcanzado. Mañana se libera');
      if (m === 'sem-robo') return tr('Esta família ainda não tem o robô do banco ligado', 'This family does not have the bank robot turned on yet', 'Esta familia todavía no tiene el robot del banco activado');
      return tr('Não deu para pedir agora.', 'Could not ask right now.', 'No se pudo pedir ahora.');
    },
    entrega: function () {
      var n = nuvem(), u = n && n.caixaUltima ? n.caixaUltima() : null;
      if (!u || !u.quando) return '';
      var d = new Date(u.quando);
      return tr('Última entrega do banco: ', 'Last delivery from the bank: ', 'Última entrega del banco: ') + dois(d.getDate()) + '/' + mes3(d) + ' ' + hora(d);
    },
    html: function () {
      if (!API.pode()) return '';
      var on = navigator.onLine !== false, ent = API.entrega();
      return '<div class="sinc-bloco">' +
        '<button class="btn" data-acao="sinc-agora"' + (on ? '' : ' disabled') + '>🔄 ' + esc(tr('Sincronizar com o banco agora', 'Sync with the bank now', 'Sincronizar con el banco ahora')) + '</button>' +
        (on ? '' : '<p class="small muted sinc-off">' + esc(tr('Sem internet: ligue a internet para sincronizar', 'No internet: turn the internet on to sync', 'Sin internet: conecta internet para sincronizar')) + '</p>') +
        (ent ? '<p class="small muted sinc-entrega">' + esc(ent) + '</p>' : '') +
        '<p class="small sinc-msg" role="status"></p></div>';
    },
    pedir: function (el) {
      var bloco = el && el.closest ? el.closest('.sinc-bloco') : null, msg = bloco && bloco.querySelector('.sinc-msg');
      var escrever = function (t, cls) { if (msg) { msg.textContent = t; msg.className = 'small sinc-msg ' + (cls || ''); } if (el) el.disabled = navigator.onLine === false; };
      if (el) el.disabled = true; if (msg) msg.textContent = '';
      return nuvem().sincronizar().then(
        function (r) { escrever(API.mensagem(r), r && r.ok ? 'up' : ''); return r; },
        function (e) { escrever(API.mensagem(null, e), 'down'); return null; });
    }
  };

  function cartao() {
    if (!API.pode()) return '';
    return '<div class="card cfg-sec" data-sec="budget" data-recurso="sincronizar-banco"><div class="card-head"><h3>🔄 ' +
      esc(tr('Dados do banco', 'Bank data', 'Datos del banco')) + '</h3></div>' +
      '<p class="small muted">' + esc(tr('O robô da família busca o que há de novo no banco. Use quando quiser ver agora, sem esperar a próxima rodada.',
        'The family robot fetches what is new at the bank. Use it when you want to see it now, without waiting for the next run.',
        'El robot de la familia busca lo nuevo en el banco. Úsalo cuando quieras verlo ahora, sin esperar la próxima ronda.')) + '</p>' +
      API.html() + '</div>';
  }

  /* a internet caiu ou voltou: troca só o bloco do botão (sem redesenhar a tela) */
  function atualizar() { Array.prototype.forEach.call(document.querySelectorAll('.sinc-bloco'), function (b) { var t = document.createElement('div'); t.innerHTML = API.html(); if (t.firstChild) b.replaceWith(t.firstChild); }); }
  window.addEventListener('online', atualizar); window.addEventListener('offline', atualizar);

  MoneyModulos.registrar({
    id: 'sincronizar',
    versao: '1.0.0',
    colecoes: [],
    pontos: { 'config.todos': cartao },
    acoes: { 'sinc-agora': function (el) { API.pedir(el); } }
  });
  window.Sincronizar = API;
})();

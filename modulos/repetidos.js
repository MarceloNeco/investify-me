/* =====================================================================
   modulos/repetidos.js — O MESMO PAGAMENTO UMA VEZ SÓ (3.149)        1.0.0 · 29/Nov/2026
   ---------------------------------------------------------------------
   POR QUÊ (dono, 29/Nov/2026: Condomínio e IPTU em dobro no Fluxo → Por categoria)
     · O banco (Open Finance) troca a transação: a pendente, com texto genérico de boleto ("PAG TIT", "PAGAMENTO DE BOLETO"), some
       e volta "postada" com o recebedor e OUTRO id. O app ficava com as duas.
     · O app cria um lançamento ("Virar lançamento" de uma conta fixa, o "lançar o pago" do contrato) e depois o débito do banco
       chega: a conferência de repetido comparava também descrição e quem pagou, diferentes nos dois.
   O QUE FAZ (ficha docs/specs/lancamentos.md, RN-17 e RN-18)
     · Junta sozinho (e avisa no 📥 "juntei 2 iguais", com Desfazer):
         A) dois do robô da mesma conta, mesmo valor exato, data ±1 dia, um com texto genérico de boleto e sem recebedor e o outro
            com recebedor: fica o com recebedor;
         B) um criado pelo app a partir de conta fixa ou contrato × um do robô, mesma categoria, valor ±1%, data ±5 dias: fica o do
            banco, ligado à conta fixa.
       O que fica herda as correções da pessoa do que sai (categoria, quem, para quem, notas, IR, favorito, conta fixa). O id que
       saiu fica guardado: o robô mandando de novo não traz de volta.
     · Lançamentos → "Possíveis repetidos (N)": mesmo valor, mesmo sentido, data ±3 dias; [Juntar] (fica o mais completo) ou
       [Não são iguais] (não pergunta de novo).
     · O robô dizendo que o banco apagou um lançamento ({tipo: 'removido', id}): sem mexida da pessoa, sai; mexido, o 📥 pergunta
       "O banco apagou este lançamento. Tirar?". O id também fica guardado.
   API (window.Repetidos)
     rodar() → quantos juntou · pares() → [{a, b}] (os possíveis) · juntar(ficaId, saiId, auto?) · desfazer(i) · naoIguais(a, b)
     saiu(id) → true quando o id já saiu (nuvem.js não recria) · removido(l) → 'removido' | 'perguntar' | ''
   DADOS
     ST.config.repSaiu = {idQueSaiu: idQueFicou | 'removido'} · ST.config.repJuntados = [{em, fica, sai: {lançamento}, auto, visto}]
     ST.config.repNao = {'idA|idB': 1} · lançamento: bancoApagou = true (esperando a pessoa)
   PONTOS QUE USA
     iniciar · ouvir gasto.novo · inbox.grupos · lancamentos.topo · ações rp-*
   ===================================================================== */
(function () {
  'use strict';
  function pt() { return typeof I18n === 'undefined' || I18n.atual === 'pt'; }
  function tr(a, b, c) { return pt() ? a : (c != null && I18n.atual === 'es' ? c : b); }
  function cfg() { return (ST.config = ST.config || {}); }
  function mapa(k) { var c = cfg(); return (c[k] = c[k] && typeof c[k] === 'object' && !Array.isArray(c[k]) ? c[k] : {}); }
  function juntados() { var c = cfg(); return (c.repJuntados = Array.isArray(c.repJuntados) ? c.repJuntados : []); }
  function todos() { return typeof Gasto !== 'undefined' ? Gasto.todos() : []; }
  function dias(a, b) { return Math.abs(Math.round((Date.parse(a + 'T12:00:00Z') - Date.parse(b + 'T12:00:00Z')) / 86400000)); }
  function v(g) { return Math.abs(Number(g.valor) || 0); }
  function robo(g) { return g.origem === 'robo'; }
  function casa() { return !!(window.Escopo && Escopo.soCasa && Escopo.soCasa()); }
  var GENERICO = /\b(PAG(AMENTO)?\s*(DE\s*)?(BOLETO|TIT(ULO)?)|INT\s*PAG\s*TIT|PAG\s*TIT|PAGTO\s*(BOLETO|TIT))/i;
  function generico(g) { return GENERICO.test(String(g.descRobo || g.desc || '')) && !(g.contraparte && g.contraparte.nome); }
  function recebedor(g) { return !!(g.contraparte && (g.contraparte.nome || g.contraparte.cnpj)) || !GENERICO.test(String(g.descRobo || g.desc || '')); }
  function contaDe(g) { return String(g.contaRobo || g.conta || '').toLowerCase(); }
  function criadoPeloApp(g) { return !robo(g) && (g.origem === 'recorrente' || g.origem === 'contrato'); }
  function par(a, b) { return [a.id, b.id].sort().join('|'); }
  function mexido(g) { return !!(g.editadoPessoa || g.obs || g.notas || g.favorito || g.nota); }

  /* o que a pessoa corrigiu no que sai passa para o que fica */
  function herdar(fica, sai) {
    var d = {};
    if (sai.editadoPessoa || !robo(sai)) {
      ['grupo', 'sub', 'quem', 'quemId', 'paraQuem', 'paraQuemId'].forEach(function (k) { if (sai[k] != null && sai[k] !== '') d[k] = sai[k]; });
      if (sai.editadoPessoa) d.editadoPessoa = true;
    }
    ['obs', 'notas', 'nota'].forEach(function (k) { if (sai[k] && !fica[k]) d[k] = sai[k]; });
    if (sai.irpf && !fica.irpf) d.irpf = true;
    if (sai.favorito && !fica.favorito) d.favorito = true;
    if (sai.recorrenteId && !fica.recorrenteId) d.recorrenteId = sai.recorrenteId;
    return d;
  }

  var API = {
    saiu: function (id) { return !!(id && typeof ST !== 'undefined' && ST && mapa('repSaiu')[id]); },
    juntar: function (ficaId, saiId, auto) {
      var L = todos(), fica = L.find(function (g) { return g.id === ficaId; }), sai = L.find(function (g) { return g.id === saiId; });
      if (!fica || !sai || fica === sai) return false;
      var d = herdar(fica, sai); if (Object.keys(d).length) Gasto.atualizar(fica.id, d);
      /* a conta fixa paga com o que saiu passa a apontar para o que fica */
      (ST.pagamentos || []).forEach(function (p) { if (p.gastoId === sai.id) p.gastoId = fica.id; });
      Gasto.excluir(sai.id); Gasto._idx = null;
      mapa('repSaiu')[sai.id] = fica.id;
      var J = juntados(); J.push({ em: new Date().toISOString(), fica: fica.id, sai: JSON.parse(JSON.stringify(sai)), auto: !!auto });
      if (J.length > 60) J.splice(0, J.length - 60);
      return true;
    },
    desfazer: function (i) {
      var J = juntados(), j = J[i]; if (!j) return false;
      if (!todos().some(function (g) { return g.id === j.sai.id; })) ST.gastos.push(j.sai);
      Gasto._idx = null;
      delete mapa('repSaiu')[j.sai.id];
      mapa('repNao')[[j.fica, j.sai.id].sort().join('|')] = 1;
      J.splice(i, 1);
      return true;
    },
    naoIguais: function (a, b) { mapa('repNao')[[a, b].sort().join('|')] = 1; },
    /* as regras certas (A e B): junta sozinho */
    rodar: function () {
      if (typeof ST === 'undefined' || !ST || typeof Gasto === 'undefined' || casa()) return 0;
      var L = todos(), nao = mapa('repNao'), n = 0, fora = {};
      var porValor = {};
      L.forEach(function (g) { if (!g.data || !(v(g) > 0)) return; var k = Math.round(v(g)); (porValor[k] = porValor[k] || []).push(g); (porValor[k + 1] = porValor[k + 1] || []).push(g); });
      var feitos = {};
      Object.keys(porValor).forEach(function (k) {
        var l = porValor[k];
        for (var i = 0; i < l.length; i++) for (var j = i + 1; j < l.length; j++) {
          var a = l[i], b = l[j];
          if (a === b || fora[a.id] || fora[b.id] || feitos[par(a, b)] || nao[par(a, b)] || a.fluxo !== b.fluxo) continue;
          feitos[par(a, b)] = 1;
          var fica = null, sai = null;
          /* A) robô × robô: genérico de boleto × com recebedor, mesma conta, mesmo valor, ±1 dia */
          if (robo(a) && robo(b) && Math.abs(v(a) - v(b)) < 0.005 && dias(a.data, b.data) <= 1 && contaDe(a) && contaDe(a) === contaDe(b)) {
            if (generico(a) && recebedor(b) && !generico(b)) { fica = b; sai = a; }
            else if (generico(b) && recebedor(a) && !generico(a)) { fica = a; sai = b; }
          }
          /* B) criado pelo app (conta fixa, contrato) × banco: mesma categoria, ±1%, ±5 dias */
          if (!fica && a.grupo === b.grupo && a.sub === b.sub && Math.abs(v(a) - v(b)) <= Math.max(v(a), v(b)) * 0.01 + 0.005 && dias(a.data, b.data) <= 5) {
            if (criadoPeloApp(a) && robo(b)) { fica = b; sai = a; }
            else if (criadoPeloApp(b) && robo(a)) { fica = a; sai = b; }
          }
          if (fica && API.juntar(fica.id, sai.id, true)) { fora[sai.id] = 1; n++; }
        }
      });
      return n;
    },
    /* os possíveis (a pessoa decide): mesmo valor, mesmo sentido, ±3 dias */
    pares: function () {
      if (typeof ST === 'undefined' || !ST || casa()) return [];
      var nao = mapa('repNao'), porValor = {}, out = [];
      todos().forEach(function (g) { if (!g.data || !(v(g) > 0) || g.estorno) return; var k = v(g).toFixed(2) + '|' + g.fluxo; (porValor[k] = porValor[k] || []).push(g); });
      Object.keys(porValor).forEach(function (k) {
        var l = porValor[k].slice().sort(function (a, b) { return a.data < b.data ? -1 : 1; });
        for (var i = 0; i < l.length; i++) for (var j = i + 1; j < l.length && dias(l[i].data, l[j].data) <= 3; j++) {
          var a = l[i], b = l[j];
          if (nao[par(a, b)]) continue;
          if (a.parcela && b.parcela && a.parcela !== b.parcela) continue;   /* parcelas diferentes da mesma compra */
          if (a.idRobo && b.idRobo && a.idRobo === b.idRobo) continue;
          out.push({ a: a, b: b });
        }
      });
      return out.sort(function (x, y) { return x.a.data < y.a.data ? 1 : -1; });
    },
    /* o que fica numa junção à mão: o do banco com recebedor; senão o do banco; senão o mais antigo */
    melhor: function (a, b) {
      var nota = function (g) { return (robo(g) ? 4 : 0) + (recebedor(g) ? 2 : 0) + (g.editadoPessoa ? 1 : 0); };
      return nota(a) >= nota(b) ? [a, b] : [b, a];
    },
    /* o robô avisa que o banco apagou a transação */
    removido: function (l) {
      if (typeof ST === 'undefined' || !ST || !l || !l.id) return '';
      var id = 'rb_' + String(l.id).replace(/[^A-Za-z0-9_.:@-]/g, '_').slice(0, 70);
      mapa('repSaiu')[id] = 'removido';
      var g = todos().find(function (x) { return x.id === id || x.idRobo === String(l.id); });
      if (!g) return 'removido';
      if (!mexido(g)) { Gasto.excluir(g.id); Gasto._idx = null; return 'removido'; }
      Gasto.atualizar(g.id, { bancoApagou: true }); return 'perguntar';
    }
  };

  function linhaG(g) {
    return esc((g.data ? I18n.data(g.data) + ' · ' : '') + fmt(v(g)) + ' · ' + String((window.Apelido && Apelido.texto ? Apelido.texto(g) : g.desc) || '').slice(0, 70)) +
      ' <span class="small muted">(' + esc(robo(g) ? tr('do banco', 'from the bank', 'del banco') : g.origem === 'recorrente' ? tr('criado da conta fixa', 'created from the fixed bill', 'creado desde la cuenta fija') : g.origem === 'contrato' ? tr('do contrato', 'from the contract', 'del contrato') : tr('à mão', 'by hand', 'a mano')) + ')</span>';
  }
  function abrirLista() {
    var P = API.pares();
    $('#genTitle').textContent = tr('Possíveis repetidos', 'Possible duplicates', 'Posibles repetidos');
    $('#genBody').innerHTML = Verter.html('<p class="small muted" style="margin:0 0 8px">' + esc(tr('Mesmo valor, mesmo sentido e datas a até 3 dias. Junte quando for o mesmo pagamento (fica o do banco, com as suas correções); senão, diga que não são iguais.',
      'Same amount, same direction and dates up to 3 days apart. Merge when it is the same payment (the bank one stays, with your corrections); otherwise say they are not the same.',
      'Mismo importe, mismo sentido y fechas a hasta 3 días. Júntalos si es el mismo pago (queda el del banco, con tus correcciones); si no, di que no son iguales.')) + '</p>' +
      (P.length ? '<ul class="inb-lista" id="rpLista">' + P.map(function (x) {
        var m = API.melhor(x.a, x.b);
        return '<li class="inb-item"><div><b>' + linhaG(m[0]) + '</b><span class="t-sub">' + linhaG(m[1]) + '</span></div><span class="inb-acoes">' +
          '<button type="button" class="btn sm primary" data-acao="rp-juntar" data-fica="' + esc(m[0].id) + '" data-sai="' + esc(m[1].id) + '">' + esc(tr('Juntar', 'Merge', 'Juntar')) + '</button>' +
          '<button type="button" class="btn sm" data-acao="rp-nao" data-a="' + esc(m[0].id) + '" data-b="' + esc(m[1].id) + '">' + esc(tr('Não são iguais', 'Not the same', 'No son iguales')) + '</button></span></li>';
      }).join('') + '</ul>' : '<p class="small muted">' + esc(tr('Nenhum possível repetido.', 'No possible duplicates.', 'Ningún posible repetido.')) + '</p>'));
    abrir('genModal');
  }
  var espera = null;
  function depois() { Store.salvar(); if (typeof renderInboxN === 'function') renderInboxN(); if (document.getElementById('rpLista') || /Possíveis|Possible|Posibles/.test(($('#genTitle') || {}).textContent || '')) abrirLista(); else if (typeof render === 'function') render(); }

  MoneyModulos.registrar({
    id: 'repetidos', versao: '1.0.0',
    iniciar: function () { setTimeout(function () { if (API.rodar()) Store.salvar(); }, 0); },
    ouvir: { 'gasto.novo': function () { clearTimeout(espera); espera = setTimeout(function () { if (API.rodar()) { Store.salvar(); if (typeof render === 'function') render(); } }, 500); } },
    pontos: {
      'inbox.grupos': function () {
        if (typeof ST === 'undefined' || !ST || casa()) return [];
        var out = [], J = juntados();
        var h = J.map(function (j, i) {
          if (j.visto) return '';
          var f = todos().find(function (g) { return g.id === j.fica; });
          return '<li class="inb-item"><div><b>🔁 ' + esc(tr('Juntei 2 lançamentos iguais', 'Merged 2 identical entries', 'Junté 2 movimientos iguales')) + '</b><span class="t-sub">' +
            (f ? linhaG(f) + ' · ' : '') + esc(tr('saiu: ', 'removed: ', 'salió: ')) + linhaG(j.sai) + '</span></div><span class="inb-acoes">' +
            '<button type="button" class="btn sm" data-acao="rp-desfazer" data-i="' + i + '">' + esc(tr('Desfazer', 'Undo', 'Deshacer')) + '</button>' +
            '<button type="button" class="btn sm" data-acao="rp-visto" data-i="' + i + '">' + esc(tr('ok, entendi', 'ok, got it', 'vale, entendido')) + '</button></span></li>';
        }).filter(Boolean);
        if (h.length) out.push({ id: 'confirmar', n: h.length, html: h.join('') });
        var ap = todos().filter(function (g) { return g.bancoApagou; });
        if (ap.length) out.push({ id: 'confirmar', n: ap.length, html: ap.map(function (g) {
          return '<li class="inb-item"><div><b>🗑️ ' + esc(tr('O banco apagou este lançamento. Tirar?', 'The bank deleted this entry. Remove it?', 'El banco borró este movimiento. ¿Quitarlo?')) + '</b><span class="t-sub">' + linhaG(g) + '</span></div><span class="inb-acoes">' +
            '<button type="button" class="btn sm primary" data-acao="rp-tirar" data-id="' + esc(g.id) + '">' + esc(tr('Tirar', 'Remove', 'Quitar')) + '</button>' +
            '<button type="button" class="btn sm" data-acao="rp-manter" data-id="' + esc(g.id) + '">' + esc(tr('Manter', 'Keep', 'Mantener')) + '</button></span></li>';
        }).join('') });
        return out;
      },
      'lancamentos.topo': function () {
        var n = API.pares().length; if (!n) return '';
        return '<div class="row" style="margin:0 0 8px"><button type="button" class="btn sm" data-acao="rp-abrir">🔁 ' + esc(tr('Possíveis repetidos', 'Possible duplicates', 'Posibles repetidos')) + ' (' + n + ')</button></div>';
      }
    },
    acoes: {
      'rp-abrir': function () { abrirLista(); },
      'rp-juntar': function (el) { if (API.juntar(el.dataset.fica, el.dataset.sai, false)) { var J = juntados(); J[J.length - 1].visto = true; depois(); toast(tr('Juntados: ficou um só.', 'Merged: one entry left.', 'Juntados: queda uno solo.')); } },
      'rp-nao': function (el) { API.naoIguais(el.dataset.a, el.dataset.b); depois(); },
      'rp-desfazer': function (el) { if (API.desfazer(Number(el.dataset.i))) { depois(); toast(tr('Desfeito: os dois voltaram.', 'Undone: both are back.', 'Deshecho: los dos volvieron.')); } },
      'rp-visto': function (el) { var j = juntados()[Number(el.dataset.i)]; if (j) j.visto = true; depois(); },
      'rp-tirar': function (el) { Gasto.excluir(el.dataset.id); Gasto._idx = null; depois(); },
      'rp-manter': function (el) { var g = todos().find(function (x) { return x.id === el.dataset.id; }); if (g) Gasto.atualizar(g.id, { bancoApagou: false }); depois(); }
    }
  });
  window.Repetidos = API;
})();

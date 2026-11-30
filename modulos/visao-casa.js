/* =====================================================================
   modulos/visao-casa.js — "dois cofres": o que é da casa e o que é reservado (3.66)        1.6.3 · 30/Nov/2026
   ---------------------------------------------------------------------
     · 1.6.1 (3.147): ST.config.senhasArquivosN (só a quantidade cadastrada em "Dados para abrir arquivos com senha") é da casa.
     · 1.6.0 (3.144): toda a Família (tipo casa) entra na parte da casa, sem opção de tirar; as Pessoas próximas nunca entram (dono, 28/Nov/2026).
   O QUE FAZ (pedido do dono, 11/Nov/2026; desenho em DESENHO-visao-da-casa.md)
     Um membro da família com a visão "Só a casa" vê a parte da casa; o resto fica RESERVADO e nem chega ao aparelho dele
     (outra chave e outra regra no banco). Este módulo diz, no aparelho de quem vê tudo, o escopo de cada registro.
     A nuvem (nuvem.js 1.14.0) usa a resposta: o reservado sobe com o id "r.<id>" e a chave reservada.
   A REGRA (na dúvida: reservado)
     · Lançamentos (gastos): da casa quando são de uma pessoa da visão casa (quem ou para quem), do cartão que ela usa,
       ou pagam um compromisso da casa. PJ (contador, DAS, TFE, Contabilizei, pró-labore…) é sempre reservado.
     · Compromissos (recorrentes): da casa, menos os PJ e os marcados "Só eu vejo". Os pagamentos seguem o compromisso.
     · Cartões: os que ela usa e os que pagam compromissos da casa. Bancos (só o nome), pessoas, profissionais, saúde,
       agendamentos, assinaturas (menos PJ) e preços: da casa.
     · Todo o resto (investimentos, renda dele, extratos, IR, saldos, patrimônio, robô, espelho, ponte…): reservado.
     · O chefe muda um item na mão: campo `escopo` ('casa' | 'reservado') no lançamento ou no compromisso.
   TOTAIS DA FAMÍLIA
     Coleção `resumo` (da casa), um por mês ('AAAA-MM'): {grupos: {GRUPO: valor}, total, n, atualizadoEm} de TODOS os
     gastos da família (sem renda, investimento nem transferência). Quem calcula é o aparelho de quem vê tudo, logo antes
     de subir (Escopo.antesDeSubir).
     · 3.68 (1.0.2): o apelido da origem (modulos/apelido.js) é da casa quando algum lançamento dessa origem é da casa.
     · 3.75 (1.1.0): em "Quem é da casa" o chefe não aparece: o app pergunta uma vez "Qual destas fichas é você?" (vínculo
       guardado em ST.config.vcEu) e a outra ficha da conta, se houver, recebe
       "Juntar" as duas (Pessoas.juntar: nada se perde); nome de exibição com o apelido entre parênteses; quem é de fora
       (tipo 'outra') fica separado; sem PIN da conta, "Preparar" fica travado com o botão de criar o PIN; aviso no 📥
       com o que se pede e por quê, e o botão que abre o cartão sem trocar de app.
     · 3.142 (1.5.0, dono): "Quem é da casa" — o chefe aparece SEMPRE no topo ("Zeca (você · chefe)", caixa marcada e travada, "editar"
       para renomear); cada pessoa numa linha, e o aviso "Esta pessoa é da família? [Não, é de fora]" numa linha própria embaixo do
       nome (antes ia ao lado e quebrava no celular); quem parece de fora (Pessoas.pareceDeFora: inquilino, prestador…) NUNCA vem
       marcado e não conta na parte da casa (nem em preparar) até a pessoa marcar a caixa (p.familiaConfirmada); "Não, é de fora" tem
       "Desfazer"; frase curta, sem "ler mais".
   API (window.Escopo)
     de(colecao, item) → 'casa' | 'reservado'      deConfig(chave) → 'casa' | 'reservado'
     preparar(estado)  · ehPJ(item)  · pessoasDela()  · antesDeSubir(estado)
   DADOS
     Store.estado.visaoCasa = {pessoas: [ids das pessoas com a visão casa]}   (da casa: o app dela sabe quem ela é)
     Store.estado.resumo = [{id: 'AAAA-MM', grupos, total, n, atualizadoEm, orc?: {'GRUPO|sub': total do mês}}]
       (3.67: orc = só as categorias com limite no orçamento, para quem vê só a casa acompanhar o limite da família)
   ===================================================================== */
(function () {
  'use strict';
  var COL = 'resumo';
  /* PJ: siglas em maiúsculas (DAS e TFE também são palavras comuns), o resto sem diferença de caixa */
  var PJ_SIGLA = /\b(PJ|DAS|TFE|CNPJ|ISS|DARF PJ)\b/;
  var PJ_TEXTO = /\b(contador(a)?|contabilidade|cont[aá]bil|contabilizei|simples nacional|pr[oó][ -]?labore|alvar[aá]|junta comercial|certificado digital)\b/i;
  var CASA_COLS = { pessoas: 1, profissionais: 1, saude_planos: 1, agendamentos: 1, precos: 1, bancos: 1, resumo: 1, orcamentos: 1 };   /* 3.67: o orçamento por categoria vale para a família */
  var CASA_CONFIG = { visaoCasa: 1, categorias: 1, moedaBase: 1, senhasArquivosN: 1, recomecoEm: 1 };   /* 3.147: só a quantidade de dados para abrir arquivos com senha; 3.154: a hora do "Recomeçar" chega também a quem vê só a casa */

  var C = { dela: {}, cartoes: {}, rec: {}, origCasa: {} };
  function tem(o, k) { return !!(k && o[k]); }
  function ehPJ(x) {
    if (!x || typeof x !== 'object') return false;
    if (x.pj === true) return true;
    var t = [x.sub, x.desc, x.nome, x.categoria, x.grupoPluggy, x.catPluggy].filter(Boolean).join(' · ');
    return PJ_SIGLA.test(t) || PJ_TEXTO.test(t);
  }
  /* 1.5.0 (3.142): parece de fora (inquilino, prestador…) e ninguém confirmou que é da família */
  function suspeita(p) { return !!(p && !p.familiaConfirmada && window.Pessoas && Pessoas.pareceDeFora && Pessoas.pareceDeFora(p)); }
  function manual(x) { return x && (x.escopo === 'casa' || x.escopo === 'reservado') ? x.escopo : ''; }
  function recCasa(r) { if (manual(r)) return manual(r) === 'casa'; return !ehPJ(r); }

  var API = {
    ehPJ: ehPJ,
    pessoasDela: function () { return Object.keys(C.dela); },
    /* as listas que a regra consulta (pessoas da visão casa, cartões dela, compromissos da casa) */
    preparar: function (est) {
      var dela = {}, cartoes = {}, rec = {};
      /* 1.6.0 (3.144, dono: "Família = quem mora junto"): TODA a Família (tipo casa) conta na parte da casa, sem opção de tirar;
         as Pessoas próximas (tipo outra) nunca entram. Quem parece de fora continua fora até a pessoa confirmar (1.5.0) */
      /* o chefe (quem tem a chave reservada; preparar só roda no aparelho dele) nunca entra: ele vê tudo e o que é dele fica reservado.
         Sem saber quem é o chefe, vale só a lista marcada de antes — nada reservado vaza para a casa */
      var eu = window.MoneyNuvem && MoneyNuvem.escopos && MoneyNuvem.escopos.eu ? MoneyNuvem.escopos.eu() : '';
      var chefe = (est.config && est.config.vcEu && est.config.vcEu.pessoa) || (window.Pessoas && Pessoas.minhaFicha && typeof ST !== 'undefined' && est === ST ? (Pessoas.minhaFicha() || {}).id : '') || '';
      if (chefe && chefe !== 'nenhuma') (est.pessoas || []).forEach(function (p) { if (p && p.tipo === 'casa' && !p.arquivada && p.id !== chefe && !(eu && p.uid === eu) && !suspeita(p)) dela[p.id] = 1; });
      ((est.visaoCasa && est.visaoCasa.pessoas) || []).forEach(function (id) {
        var p = (est.pessoas || []).filter(function (x) { return x && x.id === id; })[0];
        if ((!p || p.tipo === 'casa') && id !== chefe && !suspeita(p)) dela[id] = 1;   /* como antes: o id marcado conta (mesmo sem a ficha aqui) */
      });
      (est.cartoes || []).forEach(function (c) {
        var quem = c.usaId || c.titularId;
        if (manual(c) === 'casa' || (quem && dela[quem]) || (c.finais || []).some(function (f) { return f.titularId && dela[f.titularId]; })) cartoes[c.id] = 1;
      });
      (est.recorrentes || []).forEach(function (r) { if (recCasa(r)) { rec[r.id] = 1; if (r.cartaoId) cartoes[r.cartaoId] = 1; } });
      C = { dela: dela, cartoes: cartoes, rec: rec, origCasa: {}, gCasa: {} };
      /* 3.68: o apelido é da casa quando algum lançamento da mesma origem é da casa (modulos/apelido.js);
         3.79: e os lançamentos da casa, para o valor a receber seguir o seu */
      (est.gastos || []).forEach(function (g) { if (API.de('gastos', g) === 'casa') { C.gCasa[g.id] = 1; if (window.Apelido) { var k = Apelido.origem(g); if (k) C.origCasa[k] = 1; } } });
    },
    de: function (col, x) {
      if (CASA_COLS[col]) return 'casa';
      if (!x || typeof x !== 'object') return 'reservado';
      switch (col) {
        case 'gastos':
          if (manual(x)) return manual(x);
          if (ehPJ(x)) return 'reservado';
          if (tem(C.dela, x.quemId) || tem(C.dela, x.paraQuemId) || tem(C.cartoes, x.cartaoId) || tem(C.rec, x.recorrenteId)) return 'casa';
          return 'reservado';
        case 'recorrentes': return C.rec[x.id] ? 'casa' : 'reservado';
        case 'pagamentos': return tem(C.rec, x.rid) ? 'casa' : 'reservado';
        case 'cartoes': return C.cartoes[x.id] ? 'casa' : 'reservado';
        case 'assinaturas': return manual(x) || (ehPJ(x) ? 'reservado' : 'casa');
        case 'apelidos': return C.origCasa && C.origCasa[x.origem] ? 'casa' : 'reservado';   /* 3.68 */
        case 'cartao_pendentes': return API.de('gastos', x);   /* 3.80 (1.1.3): a pré-autorização segue a regra do lançamento */
        case 'rachai_mesas': case 'rachai_viagens': return manual(x) || 'reservado';   /* 3.93 (1.1.4): de quem criou, a não ser "da casa" */
        case 'comprovantes': return manual(x) || 'reservado';   /* 3.95 (1.1.5): o escopo da caixa do robô de onde veio */
        case 'viagens': return manual(x) || 'reservado';
        case 'veiculos': return manual(x) || 'casa';
        case 'materiais': return manual(x) || 'casa';   /* 3.102 (1.1.8): o material escolar dos filhos é da casa (modulos/material-escolar.js) */   /* 3.99 (1.1.7): o carro é da casa, a não ser que o chefe reserve */
        case 'compras_parceladas': return manual(x) || ((x.gastoIds || []).length && C.gCasa && C.gCasa[x.gastoIds[0]] ? 'casa' : 'reservado');   /* 3.99: segue a 1ª parcela */   /* 3.98 (1.1.6): da casa quando quem foi é da casa (modulos/viagem.js marca) */
        case 'a_receber': {   /* 3.79 (1.1.2): o valor a receber segue o lançamento de origem; sem ele, o que o chefe marcou */
          if (manual(x)) return manual(x);
          return x.gastoId && C.gCasa && C.gCasa[x.gastoId] ? 'casa' : 'reservado';
        }
        default: return 'reservado';
      }
    },
    deConfig: function (k) { return CASA_CONFIG[k] ? 'casa' : 'reservado'; },
    /* os totais da família por mês; só muda o atualizadoEm do mês que mudou */
    antesDeSubir: function (est) {
      var meses = {}, comLimite = {};
      (est.orcamentos || []).forEach(function (o) { if (o && o.id) comLimite[o.id] = 1; });   /* 3.67: só o total das categorias com limite */
      (est.gastos || []).forEach(function (g) {
        if (!g || !g.data || !g.grupo || g.grupo === 'RENDA' || g.grupo === 'INVESTIMENTO') return;
        if (g.fluxo && g.fluxo !== 'saida') return;
        var m = String(g.data).slice(0, 7), v = Number(g.valor) || 0; if (!/^\d{4}-\d{2}$/.test(m)) return;
        var o = meses[m] || (meses[m] = { grupos: {}, total: 0, n: 0 });
        o.grupos[g.grupo] = Math.round(((o.grupos[g.grupo] || 0) + v) * 100) / 100;
        o.total = Math.round((o.total + v) * 100) / 100; o.n++;
        var k = g.grupo + '|' + g.sub; if (comLimite[k]) { o.orc = o.orc || {}; o.orc[k] = Math.round(((o.orc[k] || 0) + v) * 100) / 100; }
      });
      var antes = {}; (est[COL] || []).forEach(function (r) { antes[r.id] = r; });
      var agora = new Date().toISOString(), out = [];
      Object.keys(meses).sort().forEach(function (m) {
        var o = meses[m], a = antes[m];
        var igual = a && a.total === o.total && a.n === o.n && JSON.stringify(a.grupos) === JSON.stringify(o.grupos) && JSON.stringify(a.orc || null) === JSON.stringify(o.orc || null);
        var novo = { id: m, grupos: o.grupos, total: o.total, n: o.n, atualizadoEm: agora }; if (o.orc) novo.orc = o.orc;
        out.push(igual ? a : novo);
      });
      est[COL] = out;
    }
  };

  /* ---------------- telas ---------------- */
  function pt() { return typeof I18n === 'undefined' || I18n.atual === 'pt'; }
  function tr(a, b, c) { return pt() ? a : (c != null && I18n.atual === 'es' ? c : b); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function nv() { return window.MoneyNuvem && MoneyNuvem.escopos && MoneyNuvem.iniciado ? MoneyNuvem.escopos : null; }
  /* quem vê só a parte da casa (tem a chave da casa e não a reservada) */
  API.soCasa = function () { var n = nv(); if (!n) return false; var e = n.estado(); return e.mk && !e.tudo; };
  function dm(iso) { var d = new Date(iso); return isNaN(d) ? '' : ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2); }

  /* Painel de quem vê só a casa: os totais da família (do resumo que o aparelho do chefe calcula) */
  function gastosDaFamilia() {
    var l = (ST[COL] || []).slice().sort(function (a, b) { return a.id < b.id ? 1 : -1; }).slice(0, 6);
    if (!l.length) return '';
    var ult = l.reduce(function (m, r) { return r.atualizadoEm > m ? r.atualizadoEm : m; }, '');
    var grupos = {}; l.forEach(function (r) { Object.keys(r.grupos || {}).forEach(function (g) { grupos[g] = (grupos[g] || 0) + r.grupos[g]; }); });
    var ord = Object.keys(grupos).sort(function (a, b) { return grupos[b] - grupos[a]; });
    var nome = function (g) { return (typeof GRUPOS !== 'undefined' && GRUPOS[g] && GRUPOS[g].nome) || g; };
    return '<div class="card vc-familia"><div class="card-head"><h2>' + esc(tr('Gastos da família', 'Family spending')) + '</h2>' +
      '<span class="small muted">' + esc(tr('atualizado em ', 'updated on ') + dm(ult)) + '</span></div>' +
      '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + esc(tr('Mês', 'Month')) + '</th><th class="num">' + esc(tr('Total', 'Total')) + '</th>' +
      ord.slice(0, 4).map(function (g) { return '<th class="num">' + esc(nome(g)) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      l.map(function (r) {
        return '<tr><td>' + esc(r.id.slice(5) + '/' + r.id.slice(0, 4)) + '</td><td class="num"><b>' + esc(fmt(r.total)) + '</b></td>' +
          ord.slice(0, 4).map(function (g) { return '<td class="num">' + esc(fmt((r.grupos || {})[g] || 0)) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table></div></div>';
  }

  /* Configurações → "Família no MoneyTRIO" (só no aparelho do chefe) */
  var Tela = { lista: null, erro: '', pinConta: undefined };
  /* 1.1.0 (3.75): o chefe (dono da conta) nunca entra em "Quem é da casa". Sem adivinhar pelo nome: o app pergunta UMA vez
     "Qual destas fichas é você?" e guarda o vínculo (ST.config.vcEu = {uid, pessoa: id | 'nenhuma'}; a ficha ganha o uid).
     Daí em diante essa ficha é o chefe; a outra ficha da conta (uid da conta ou o nome da conta), se existir, recebe "Juntar".
     Quem é de fora (tipo 'outra') fica separado. */
  function Nn(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function nomeComp(p) { return window.Pessoas ? Pessoas.nomeCompleto(p) : (p.nome || ''); }
  function contaNome() { return window.MoneyNuvem && MoneyNuvem.nomePessoa ? String(MoneyNuvem.nomePessoa() || '') : ''; }
  function contaEmail() { try { return window.MoneyNuvem && MoneyNuvem.email ? String(MoneyNuvem.email() || '') : ''; } catch (e) { return ''; } }
  function ehDaConta(p, eu) { var c = Nn(contaNome()); return (eu && p.uid === eu) || (!!c && Nn(nomeComp(p)) === c); }
  function vinculo(eu) { var v = ST.config && ST.config.vcEu; return v && eu && v.uid === eu ? v.pessoa : null; }
  /* 1.2.0 (3.125, dono: acabar com "Qual destas fichas é você?"): o app liga SOZINHO a ficha do dono à conta logada (Pessoas.minhaFicha:
     o uid, o e-mail da conta, ou a única ficha com o nome da conta) e nunca cria outra. Só quando há duas fichas que parecem ser você,
     oferece "Juntar" (sem pergunta de escolher). */
  API.chefeEJuntar = function (pessoas, eu) {
    var v = vinculo(eu);
    if (!v && eu && window.Pessoas && Pessoas.minhaFicha) {
      var mf = Pessoas.minhaFicha();
      if (mf && pessoas.indexOf(mf) >= 0) { (ST.config = ST.config || {}).vcEu = { uid: eu, pessoa: mf.id }; mf.uid = eu; v = mf.id; setTimeout(function () { if (typeof Store !== 'undefined') Store.salvar(); }, 0); }
    }
    var euP = v && v !== 'nenhuma' ? pessoas.filter(function (p) { return p.id === v; })[0] || null : null;
    var em = contaEmail(), porEmail = function (p) { return !!em && !!p.email && Nn(p.email) === Nn(em); };
    var daConta = pessoas.filter(function (p) { return p !== euP && (ehDaConta(p, eu) || porEmail(p)); });
    var conta = daConta[0] || null, nao = (ST.config && ST.config.vcJuntarNao) || {};
    /* a ficha que a PESSOA fez (com o e-mail da conta) fica; a que o app criou para a conta (o uid) sai */
    var par = euP && conta ? (porEmail(conta) && !porEmail(euP) ? { fica: conta, sai: euP } : { fica: euP, sai: conta }) : (!euP && daConta.length >= 2 ? { fica: daConta[0], sai: daConta[1] } : null);
    return { eu: euP, conta: conta, perguntar: false, juntar: par && !nao[par.sai.id + '|' + par.fica.id] ? par : null };
  };
  API.nomeVer = function (p) { if (window.Pessoas && p && p.completo != null) return Pessoas.rotulo(p);   /* 1.6.0 (3.144): o Nome (o que aparece no app) */
    var n = nomeComp(p) || p.apelido || ''; return n + (p.apelido && Nn(p.apelido) !== Nn(p.nome) && Nn(p.apelido) !== Nn(n) ? ' (' + p.apelido + ')' : ''); };
  function cartaoChefe() {
    var n = nv(); if (!n) return '';
    var e = n.estado(); if (!e.tudo) return '';
    if (!Tela.lista && !Tela._pedindo) {
      Tela._pedindo = true;
      n.visoes().then(function (l) { Tela.lista = l || []; }).catch(function (er) { Tela.lista = []; Tela.erro = (er && er.status === 403) ? 'chefe' : String(er && er.message || er); })
        .then(function () { Tela._pedindo = false; if (typeof render === 'function') render(); });
    }
    var h = '<div class="card" id="vcFamilia"><div class="card-head"><h2>👪 ' + esc(tr('Família no MoneyTRIO', 'Family in MoneyTRIO', 'Familia en MoneyTRIO')) + '</h2></div>';
    if (Tela.erro === 'chefe') return h + '<p class="small muted">' + esc(tr('Só o chefe da família escolhe quem vê o quê.', 'Only the family head chooses who sees what.', 'Solo el jefe de la familia elige quién ve qué.')) + '</p></div>';
    var eu = n.eu ? n.eu() : '';
    if (Tela.pinConta === undefined && n.pinConta) { Tela.pinConta = null; n.pinConta().then(function (t) { Tela.pinConta = t; if (typeof render === 'function') render(); }); }
    var daCasa = (ST.pessoas || []).filter(function (p) { return p.tipo === 'casa' && !p.arquivada; });
    var cj = API.chefeEJuntar(daCasa, eu);
    var pessoas = daCasa.filter(function (p) { return p !== cj.conta && p !== cj.eu && !(eu && p.uid === eu); });
    var deFora = (ST.pessoas || []).filter(function (p) { return p.tipo === 'outra' && !p.arquivada; });
    var marcadas = daCasa.map(function (p) { return p.id; });   /* 1.6.0 (3.144): toda a Família */
    var membros = (Tela.lista || []).filter(function (m) { return m.papel !== 'chefe'; });
    if (!e.feito) {
      /* 1.5.0 (3.142): frase curta (sem "ler mais"); o chefe no topo, travado; cada pessoa numa linha, o aviso embaixo do nome */
      var chefe = cj.eu || (window.Pessoas && Pessoas.minhaFicha ? Pessoas.minhaFicha() : null);
      var nomeChefe = chefe ? API.nomeVer(chefe) : (contaNome() || tr('Você', 'You', 'Tú'));
      h += '<div class="vc-intro"><p class="small" style="margin:0 0 4px"><b>' + esc(tr('Quem é da casa', 'Who belongs to the household', 'Quién es de la casa')) + '</b></p>' +
        '<p class="small" style="margin:0 0 8px">' + esc(tr('Toda a sua Família (quem mora com você) entra na parte da casa, com os cartões. As Pessoas próximas não entram. Você (chefe) sempre vê tudo.',
          'All your Family (who lives with you) goes into the household part, with their cards. Close people do not. You (the head) always see everything.',
          'Toda tu Familia (quien vive contigo) entra en la parte de la casa, con sus tarjetas. Las personas cercanas no. Tú (jefe) siempre lo ves todo.')) + '</p></div>' +
        (cj.perguntar ? '<div class="aviso-box vc-quem-sou"><p class="small" style="margin:0 0 6px"><b>' + esc(tr('Qual destas fichas é você?', 'Which of these cards is you?', '¿Cuál de estas fichas eres tú?')) + '</b> ' +
          esc(tr('Você (o chefe) vê tudo e não entra na lista da casa. Pergunto uma vez só.', 'You (the head) see everything and are not on the household list. I ask only once.', 'Tú (el jefe) lo ves todo y no entras en la lista de la casa. Lo pregunto una sola vez.')) + '</p>' +
          daCasa.map(function (p) { return '<button class="btn sm" data-acao="vc-sou" data-id="' + esc(p.id) + '">' + esc(API.nomeVer(p)) + '</button> '; }).join('') +
          '<button class="btn sm" data-acao="vc-sou" data-id="nenhuma">' + esc(tr('Nenhuma', 'None', 'Ninguna')) + '</button></div>' : '') +
        (cj.juntar ? '<div class="aviso-box vc-juntar"><p class="small" style="margin:0 0 6px">' + esc(API.nomeVer(cj.juntar.fica) + tr(' e ', ' and ', ' y ') + API.nomeVer(cj.juntar.sai) +
          tr(' são a mesma pessoa (você)? Juntar: os lançamentos das duas ficam com uma só.', ' the same person (you)? Merge: the entries of both stay with one.', ' son la misma persona (tú)? Juntar: los movimientos de las dos quedan en una sola.')) + '</p>' +
          '<button class="btn sm primary" data-acao="vc-juntar" data-fica="' + esc(cj.juntar.fica.id) + '" data-sai="' + esc(cj.juntar.sai.id) + '">' + esc(tr('Juntar', 'Merge', 'Juntar')) + '</button> ' +
          '<button class="btn sm" data-acao="vc-juntar-nao" data-par="' + esc(cj.juntar.sai.id + '|' + cj.juntar.fica.id) + '">' + esc(tr('Não são', 'They are not', 'No lo son')) + '</button></div>' : '') +
        '<div class="vc-pessoas">' +
        '<div class="vc-pessoa vc-chefe"><div class="vc-pessoa-l"><label class="linha-check"><input type="checkbox" checked disabled aria-disabled="true"> ' + esc(nomeChefe) +
          ' <span class="small muted">(' + esc(tr('você · chefe', 'you · head', 'tú · jefe')) + ')</span></label>' +
          (chefe ? ' <button type="button" class="linkinho" data-acao="ps-abrir" data-id="' + esc(chefe.id) + '">' + esc(tr('editar', 'edit', 'editar')) + '</button>' : '') + '</div></div>' +
        pessoas.filter(function (p) { return p !== chefe; }).map(function (p) {
          var fora = suspeita(p), marcada = !fora;   /* 1.6.0 (3.144): sem opção de tirar quem é da Família */
          return '<div class="vc-pessoa" data-id="' + esc(p.id) + '"><div class="vc-pessoa-l"><label class="linha-check"><input type="checkbox" disabled aria-disabled="true"' + (marcada ? ' checked' : '') + '> ' + esc(API.nomeVer(p)) + '</label>' +
            ' <button type="button" class="linkinho" data-acao="ps-abrir" data-id="' + esc(p.id) + '">' + esc(tr('editar', 'edit', 'editar')) + '</button></div>' +
            (fora ? '<div class="aviso-box vc-de-fora small"><span>' + esc(tr('Esta pessoa é da família?', 'Is this person family?', '¿Esta persona es de la familia?')) + '</span>' +
              '<button type="button" class="btn sm" data-acao="vc-mora" data-id="' + esc(p.id) + '">' + esc(tr('Sim, mora comigo', 'Yes, lives with me', 'Sí, vive conmigo')) + '</button>' +   /* 1.6.0 (3.144): a caixa ficou travada */
              '<button type="button" class="btn sm" data-acao="vc-de-fora" data-id="' + esc(p.id) + '">' + esc(tr('Não, é de fora', 'No, not family', 'No, es de fuera')) + '</button></div>' : '') + '</div>';
        }).join('') +
        (pessoas.filter(function (p) { return p !== chefe; }).length ? '' : '<p class="small muted" style="margin:4px 0">' + esc(tr('Cadastre as pessoas da casa em ', 'Add the household people in ', 'Añade a las personas de la casa en ')) + '<button type="button" class="linkinho" data-acao="ps-lista">' + esc(tr('Pessoas da família', 'Family people', 'Personas de la familia')) + '</button>.</p>') + '</div>' +
        '<p style="margin:8px 0"><button type="button" class="btn sm" data-acao="ps-lista">👥 ' + esc(tr('Pessoas da família (renomear, e-mail, incluir alguém)', 'Family people (rename, e-mail, add someone)', 'Personas de la familia (renombrar, correo, añadir a alguien)')) + '</button></p>' +
        '<div class="vc-notas">' +
        (deFora.length ? '<p class="small muted vc-fora">' + esc(tr('Pessoas próximas (não moram com você, não entram): ', 'Close people (do not live with you, not included): ', 'Personas cercanas (no viven contigo, no entran): ') + deFora.map(API.nomeVer).join(', ')) + '</p>' : '') +
        '<p class="small muted">' + esc(tr('Compromissos de PJ (contador, DAS, TFE…) ficam sempre só seus. Você pode mudar um item depois.', 'Business commitments (accountant, taxes…) always stay yours only. You can change an item later.', 'Los compromisos de empresa (gestor, impuestos…) quedan siempre solo para ti. Puedes cambiar un elemento después.')) + '</p></div>' +
        '<button class="btn primary" data-acao="vc-preparar"' + (marcadas.some(function (id) { return !suspeita((ST.pessoas || []).filter(function (x) { return x.id === id; })[0]); }) && Tela.pinConta !== false ? '' : ' disabled') + '>' + esc(tr('Preparar a visão da família', 'Prepare the family view', 'Preparar la vista de la familia')) + '</button>' +
        (Tela.pinConta === false ? '<p class="small vc-sem-pin">🔢 ' + esc(tr('Crie o PIN da conta primeiro.', 'Create the account PIN first.', 'Crea primero el PIN de la cuenta.')) + ' <button class="btn sm" data-acao="vc-criar-pin">' + esc(tr('Criar o PIN da conta', 'Create the account PIN', 'Crear el PIN de la cuenta')) + '</button></p>'
          : (e.pin ? '' : '<p class="small muted">' + esc(tr('Desbloqueie com o PIN ou a digital antes de preparar.', 'Unlock with the PIN or fingerprint before preparing.', 'Desbloquea con el PIN o la huella antes de preparar.')) + '</p>'));
      return h + '</div>';
    }
    h += '<p class="small">' + esc(tr('Escolha o que cada pessoa vê. "Só a casa": compromissos, contas da casa, os lançamentos dela e os totais da família.', 'Choose what each person sees. "Household only": commitments, household bills, their own entries and the family totals.')) + '</p>';
    if (!Tela.lista) return h + '<p class="small muted">…</p></div>';
    if (!membros.length) return h + '<p class="small muted">' + esc(tr('Ainda não há outra pessoa na família. Convide pelo OmniLifeONE e volte aqui.', 'No one else in the family yet. Invite through OmniLifeONE and come back.')) + '</p></div>';
    h += '<div class="vc-membros">' + membros.map(function (m) {
      var p = pessoas.filter(function (x) { return x.uid === m.user_id; })[0];
      var nome = p ? (p.apelido || p.nome) : tr('Pessoa da família', 'Family member');
      return '<div class="vc-membro" style="display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;padding:10px 0;border-bottom:1px solid var(--line, rgba(127,127,127,.2))">' +
        '<div style="flex:1 1 160px;min-width:0"><b>' + esc(nome) + '</b> <span class="tiny muted">' + esc(m.papel === 'responsavel' ? tr('responsável', 'guardian') : tr('membro', 'member')) +
        (m.visao ? ' · ' + esc(m.visao === 'casa' ? tr('vê a casa', 'sees the household') : tr('vê tudo', 'sees everything')) : '') + '</span></div>' +
        '<select class="vc-visao" data-uid="' + esc(m.user_id) + '" aria-label="' + esc(tr('O que vê', 'What they see')) + '" style="flex:0 1 180px;min-width:140px;width:auto">' +
        '<option value="casa"' + (m.visao !== 'tudo' ? ' selected' : '') + '>' + esc(tr('Só a casa', 'Household only')) + '</option>' +
        '<option value="tudo"' + (m.visao === 'tudo' ? ' selected' : '') + '>' + esc(tr('Tudo', 'Everything')) + '</option></select>' +
        '<button class="btn sm" data-acao="vc-liberar" data-uid="' + esc(m.user_id) + '">' + esc(m.visao ? tr('Liberar de novo', 'Grant again') : tr('Liberar', 'Grant')) + '</button></div>';
    }).join('') + '</div>';
    return h + '</div>';
  }

  function pendente() { var n = nv(); if (!n) return false; var e = n.estado(); return !!(e.tudo && !e.feito); }
  function fraseAviso() {
    var m = (ST.pessoas || []).filter(function (p) { return p.tipo === 'casa' && !p.arquivada && p.papel === 'responsavel' && !ehDaConta(p, nv() && nv().eu ? nv().eu() : '') && p.id !== vinculo(nv() && nv().eu ? nv().eu() : ''); })[0];
    var quem = m ? API.nomeVer(m) : tr('quem é da família', 'family members');   /* 1.6.0 (3.144): ninguém escolhe mais — toda a Família entra */
    return tr('Prepare a parte da casa para ', 'Prepare the household part so ') + quem + tr(' poder ver só ela', ' can see only it') +
      (Tela.pinConta === false ? tr('. Antes, crie o PIN da sua conta.', '. First, create your account PIN.') : '.');
  }

  MoneyModulos.registrar({
    id: 'visao-casa', versao: '1.6.3', colecoes: [COL],
    pontos: {
      'budget.painel': function () { return API.soCasa() ? gastosDaFamilia() : ''; },
      /* 1.1.0 (3.75): no 📥, o que se pede e por quê, numa linha; o botão abre o cartão sem trocar de app */
      'inbox.itens': function () { return pendente() ? [{ tipo: 'atencao', ico: '👪', nome: tr('Visão da família', 'Family view'), valor: 0, data: hojeISO(), sub: fraseAviso() }] : []; },
      /* 1.1.1 (3.76): no 📥, os passos na ordem certa, um botão para cada */
      'inbox.grupos': function () {
        if (!pendente()) return [];
        var n = nv(); if (Tela.pinConta === undefined && n && n.pinConta) { Tela.pinConta = null; n.pinConta().then(function (t) { Tela.pinConta = t; if (typeof renderInboxN === 'function') renderInboxN(); }); }
        var semPin = Tela.pinConta === false, h = '';
        if (semPin) h += '<li class="inb-item"><div><b>1 · ' + esc(tr('Crie o PIN da sua conta', 'Create your account PIN')) + '</b><span class="t-sub">' + esc(tr('Ele protege tudo e vale em todos os seus aparelhos. Vem antes de separar a parte da casa.', 'It protects everything and works on all your devices. It comes before separating the household part.')) + '</span></div>' +
          '<span class="inb-acoes"><button class="btn sm primary" data-acao="vc-criar-pin" data-close="genModal">' + esc(tr('Criar o PIN', 'Create the PIN')) + '</button></span></li>';
        h += '<li class="inb-item"><div><b>' + (semPin ? '2 · ' : '') + esc(tr('Prepare a parte da casa', 'Prepare the household part')) + '</b><span class="t-sub">' + esc(fraseAviso()) + '</span></div>' +
          '<span class="inb-acoes"><button class="btn sm' + (semPin ? '' : ' primary') + '" data-irpara="config" data-rolar="vcFamilia" data-close="genModal">' + esc(tr('Abrir', 'Open')) + '</button></span></li>';
        return [{ id: 'familia', n: semPin ? 2 : 1, html: h }];
      },
      'inbox.rodape': function () { return pendente() ? '<button class="btn sm" data-irpara="config" data-rolar="vcFamilia" data-close="genModal">👪 ' + esc(tr('Visão da família', 'Family view')) + '</button>' : ''; },
      'config.todos': function () { return cartaoChefe(); }
    },
    acoes: {
      'vc-sou': function (el) {
        var n = nv(), eu = n && n.eu ? n.eu() : ''; if (!eu) return;
        var c = ST.config = ST.config || {}; c.vcEu = { uid: eu, pessoa: el.dataset.id };
        var p = el.dataset.id !== 'nenhuma' && window.Pessoas ? Pessoas.porId(el.dataset.id) : null; if (p) p.uid = eu;
        Store.salvar(); render();
      },
      'vc-juntar': function (el) {
        var n = window.Pessoas ? Pessoas.juntar(el.dataset.fica, el.dataset.sai) : 0;
        var c = ST.config || {}; if (c.vcEu && c.vcEu.pessoa === el.dataset.sai) c.vcEu.pessoa = el.dataset.fica;   /* 1.2.0 (3.125): o vínculo vai junto */
        Store.salvar(); render();
        toast(tr('Juntado: ', 'Merged: ') + n + tr(' registro(s) passaram para uma ficha só.', ' record(s) moved to a single card.'));
      },
      'vc-juntar-nao': function (el) { var c = ST.config = ST.config || {}; c.vcJuntarNao = c.vcJuntarNao || {}; c.vcJuntarNao[el.dataset.par] = 1; Store.salvar(); render(); },
      'vc-criar-pin': function () { var n = nv(); if (n && n.criarPinConta) { Tela.pinConta = undefined; n.criarPinConta(); } },
      'vc-mora': function (el) { var p = window.Pessoas ? Pessoas.porId(el.dataset.id) : null; if (!p) return; p.familiaConfirmada = true; Store.salvar(); render(); },   /* 1.6.0 (3.144) */
      'vc-de-fora': function (el) {   /* 1.3.0 (3.131): vira "Outras pessoas" e sai da lista da casa; 1.5.0 (3.142): com "Desfazer" */
        var p = (ST.pessoas || []).find(function (x) { return x.id === el.dataset.id; }); if (!p) return;
        var antes = { tipo: p.tipo, papel: p.papel, marcada: !!(ST.visaoCasa && (ST.visaoCasa.pessoas || []).indexOf(p.id) >= 0) };
        p.tipo = 'outra'; p.papel = '';
        if (ST.visaoCasa && Array.isArray(ST.visaoCasa.pessoas)) ST.visaoCasa.pessoas = ST.visaoCasa.pessoas.filter(function (id) { return id !== p.id; });
        Store.salvar(); render();
        var nome = API.nomeVer(p);
        toast(nome + tr(' agora está em Outras pessoas.', ' is now in Other people.', ' ahora está en Otras personas.'), { tempo: 8000, acao: { rotulo: tr('Desfazer', 'Undo', 'Deshacer'), fn: function () {
          p.tipo = antes.tipo; p.papel = antes.papel;
          if (antes.marcada) { var v = ST.visaoCasa = Object.assign({ pessoas: [] }, ST.visaoCasa); if (v.pessoas.indexOf(p.id) < 0) v.pessoas.push(p.id); }
          Store.salvar(); render(); } } });
      },
      'vc-pessoa': function (el) {
        var v = ST.visaoCasa = Object.assign({ pessoas: [] }, ST.visaoCasa), id = el.dataset.id;
        v.pessoas = v.pessoas.filter(function (x) { return x !== id; }); if (el.checked) v.pessoas.push(id);
        var p = el.checked && window.Pessoas ? Pessoas.porId(id) : null; if (p && suspeita(p)) p.familiaConfirmada = true;   /* 1.5.0 (3.142): marcar = "é da família" */
        Store.salvar(); render();
      },
      'vc-preparar': async function () {
        var n = nv(); if (!n || n.estado().rodando) return;
        Fundo.comecar({ id: 'vc-preparar', titulo: tr('Preparando a visão da família', 'Preparing the family view') });
        try {
          var c = await n.migrar(function (msg, f) { Fundo.passo('vc-preparar', msg, f); });   /* 1.6.2 (3.151.1): a pílula com a barra */
          Fundo.terminar('vc-preparar', c.ok && c.concluida
            ? tr('Pronto: a parte da casa e a reservada estão separadas (' + c.casa + ' + ' + c.reservado + '). Agora libere quem vai ver.', 'Done: household and private parts separated. Now grant access.')
            : tr('Quase: alguns registros não ficaram prontos. Toque em "Preparar" de novo para continuar.', 'Almost: some records were not ready. Tap "Prepare" again to continue.'));
        } catch (e) { Fundo.limpar('vc-preparar'); toast(e && e.message || String(e), 'warn'); }
        Tela.lista = null; render();
      },
      'vc-liberar': async function (el) {
        var n = nv(), uid = el.dataset.uid, sel = document.querySelector('select.vc-visao[data-uid="' + uid + '"]'), v = (sel && sel.value) || 'casa';
        try { await n.liberar(uid, v); toast(v === 'casa' ? tr('Liberado: essa pessoa vê a parte da casa.', 'Granted: this person sees the household part.') : tr('Liberado: essa pessoa vê tudo.', 'Granted: this person sees everything.')); }
        catch (e) { toast(e && e.message || String(e), 'warn'); }
        Tela.lista = null; render();
      }
    }
  });
  window.Escopo = API;
})();

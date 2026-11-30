/* =====================================================================
   modulos/limpar-recarregar.js — "Limpar e recarregar os dados financeiros" (3.154; ficha docs/specs/limpar-e-recarregar.md)   1.0.1 · 30/Nov/2026
   ---------------------------------------------------------------------
   O QUE FAZ (pedido do dono, 30/Nov/2026: R-1 o que veio do robô sai, porque volta, e o que a pessoa fez à mão fica; R-2 o
   robô recarrega ~12 meses; R-3 isto primeiro. Nome trocado pelo dono: era "Recomeçar")
     Configurações → BudgetONE → "Limpar e recarregar os dados financeiros" (só quem vê tudo). Quatro passos:
       1) explica, em duas listas, o que FICA e o que SAI;
       2) backup obrigatório (Store.exportar); se gerar o arquivo der erro, nada é apagado; a pessoa marca "Baixei";
       3) digita LIMPAR (EN CLEAR, ES LIMPIAR; sem acento e sem maiúscula obrigatórios);
       4) o Store fica só com o que fica (RN-5, RN-5a, RN-6), grava limparEm (RN-7) e, com a nuvem,
          MoneyNuvem.limparRecarregar(): sobe as exclusões sem a trava de 20 (só aqui) e esvazia a caixa velha do robô
          (money_entrada_limpar, que já existe). Roda no Fundo (pílula de andamento).
       A tela final diz o que acontece depois e mostra a última entrega da caixa do robô (atualiza sozinha).
       1.0.1 (3.155): com a nuvem, a tela final traz o botão "Sincronizar com o banco agora" (modulos/sincronizar.js; ficha sincronizar).
     Regra da origem (R-1; na dúvida, FICA):
       · lançamentos: saem os do robô e os importados (idRobo, rb_…, origem robo/ofx/planilha/print/importado/extrato) e as
         confirmações de conta fixa (origem recorrente); manual e rachai ficam sempre; os SEM marca nenhuma aparecem num grupo
         próprio na tela (5 mais antigos e 5 mais recentes) e só saem se a pessoa marcar "Apagar também" (P-R5, dono);
       · investimentos: saem as posições do robô (doBanco, doExtrato) e os movimentos delas e os importados de extrato;
       · contas fixas: saem as detectadas (auto) e as criadas pela declaração (origem dirpf).
     O espelho (app → robô) não manda exclusões: ele só é chamado quando a pessoa apaga um lançamento na tela.
   API (window.LimparRecarregar)
     SAI, SAI_CFG, FICA    → as listas da ficha · saiGasto(g), saiPosicao(p), saiRecorrente(r)
     pode()                → false para quem vê só a casa
     montar(estado)        → o estado novo (não mexe no recebido)
     backup()              → true se gerou o arquivo
     executar(palavra)     → {ok, nuvem?, limpou?, erro?}
     abrir()               → a tela
   PONTOS QUE USA
     config.todos (cartão com data-sec="budget", data-recurso="limpar-recarregar") · ações lr-*
   ===================================================================== */
(function () {
  'use strict';
  function tr(a, b, c) { return (typeof I18n === 'undefined' || I18n.atual === 'pt') ? a : (I18n.atual === 'es' && c != null ? c : b); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* RN-5: o que vem dos bancos e das confirmações (listas inteiras) */
  var SAI = ['pagamentos', 'transferencias', 'extratos', 'precos', 'agenda',
    'importacoes', 'comprovantes', 'saldos_banco', 'saldo_ajustes', 'cartao_pendentes', 'faturas_cartao', 'compras_parceladas',
    'transf_agendadas', 'a_receber', 'nf_status', 'patrimonio_mes', 'resumo', 'pistas_pdf', 'recibos_ext', 'boletos'];
  /* RN-5b: listas em que sai só o que veio do robô ou de importação (o feito à mão fica) */
  var PELA_ORIGEM = ['gastos', 'recorrentes', 'posicoes', 'movimentos'];
  var SAI_CFG = ['repSaiu', 'repNao', 'saltoBase', 'arRecusados', 'pjRecusadas', 'invUltima', 'inboxVistos', 'aluguelCriadas', 'salarioUnificado'];
  /* RN-6: o que foi cadastrado à mão (e o que não está em lista nenhuma também fica: na dúvida, não apaga) */
  var FICA = ['config', 'bancos', 'cartoes', 'pessoas', 'apelidos', 'empresas', 'pj_contas', 'pj_cpf', 'veiculos', 'seguros', 'saude_planos',
    'profissionais', 'terceiros', 'lugares', 'trajetos', 'metas', 'categorias', 'vistos', 'coachFeitos', 'tema', 'moedaBase',
    'vinculos', 'beneficios', 'dividas', 'viagens', 'viagens_longas', 'eventos', 'orcamentos', 'assinaturas', 'agendamentos',
    'patrimonio_iliquido', 'materiais', 'rachai_mesas', 'rachai_viagens', 'previsto_cfg', 'ponte_omnilife', 'arquivos',
    'caixa_robo', 'caixa_casa', 'escopos'];
  var PALAVRAS = ['LIMPAR', 'CLEAR', 'LIMPIAR'];
  var ORIGEM_FORA = { robo: 1, ofx: 1, planilha: 1, print: 1, importado: 1, importacao: 1, extrato: 1, recorrente: 1 };

  function vejoSoCasa() { return !!(window.Escopo && Escopo.soCasa && Escopo.soCasa()); }
  function comNuvem() { return !!(window.MoneyNuvem && MoneyNuvem.iniciado && !MoneyNuvem.local); }
  function normal(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toUpperCase(); }

  var API = {
    SAI: SAI, PELA_ORIGEM: PELA_ORIGEM, SAI_CFG: SAI_CFG, FICA: FICA, _backupEm: 0, _limpouEm: 0,
    pode: function () { return !vejoSoCasa(); },
    palavraOk: function (p) { return PALAVRAS.indexOf(normal(p)) >= 0; },
    saiGasto: function (g) { return !!(g && (g.idRobo || /^rb_/.test(String(g.id || '')) || ORIGEM_FORA[g.origem])); },
    /* P-R5 (decisão do dono, 30/Nov/2026): sem marca de origem nenhuma (pode ser digitado ou importado antes de o app marcar) */
    semMarca: function (g) { return !!(g && !API.saiGasto(g) && !g.origem); },
    semMarcaLista: function (estado) { return ((estado || Store.estado).gastos || []).filter(function (g) { return API.semMarca(g); }).sort(function (a, b) { return String(a.data || '').localeCompare(String(b.data || '')); }); },
    saiPosicao: function (p) { return !!(p && (p.doBanco || p.doExtrato)); },
    saiRecorrente: function (r) { return !!(r && (r.auto || r.origem === 'dirpf')); },
    /* RN-5, RN-5a, RN-5b, RN-6: parte do estado de hoje (o que não sai fica igual) */
    montar: function (estado, op) {
      op = op || {};
      var n = JSON.parse(JSON.stringify(estado || {}));
      SAI.forEach(function (c) { if (n[c] !== undefined) n[c] = []; });
      n.gastos = (n.gastos || []).filter(function (g) { return !API.saiGasto(g) && !(op.semMarca && API.semMarca(g)); });   /* manual e rachai ficam sempre */
      n.recorrentes = (n.recorrentes || []).filter(function (r) { return !API.saiRecorrente(r); });
      var foi = {};
      n.posicoes = (n.posicoes || []).filter(function (p) { if (API.saiPosicao(p)) { foi[p.id] = 1; return false; } return true; });
      n.movimentos = (n.movimentos || []).filter(function (m) { return !(m && (foi[m.ativoId] || m.origem === 'importado')); });
      if (n.tax && typeof n.tax === 'object') { n.tax.declaracoes = []; n.tax.processos = []; n.tax.docs = []; }
      n.config = n.config || {};
      SAI_CFG.forEach(function (k) { delete n.config[k]; });
      n.limparEm = new Date().toISOString();
      return n;
    },
    /* RN-3: o backup antes; se gerar o arquivo der erro, false (e executar recusa) */
    backup: function () {
      try { Store.exportar(); API._backupEm = Date.now(); return true; }
      catch (e) { API._backupEm = 0; console.warn('limpar-recarregar: backup', e); return false; }
    },
    executar: async function (palavra, andar, op) {
      andar = andar || function () {};
      if (!API.pode()) return { ok: false, erro: tr('Só quem vê tudo pode limpar e recarregar.', 'Only who sees everything can clear and reload.', 'Solo quien ve todo puede limpiar y volver a cargar.') };
      if (!API._backupEm) return { ok: false, erro: tr('Baixe o backup primeiro: sem ele, nada é apagado.', 'Download the backup first: without it, nothing is erased.', 'Descarga la copia primero: sin ella no se borra nada.') };
      if (!API.palavraOk(palavra)) return { ok: false, erro: tr('Digite LIMPAR para confirmar.', 'Type CLEAR to confirm.', 'Escribe LIMPIAR para confirmar.') };
      if (comNuvem() && !navigator.onLine) return { ok: false, erro: tr('Ligue a internet: a nuvem da família precisa saber.', 'Connect to the internet: the family cloud needs to know.', 'Conéctate a internet: la nube de la familia tiene que saberlo.') };
      andar(tr('Preparando…', 'Preparing…', 'Preparando…'), 0.1);
      API._limpouEm = Date.now();
      var novo = API.montar(Store.estado, op);
      Store.estado = novo; ST = Store.estado;   /* ST é o global do index.html (let): o app inteiro passa a ver o estado novo */
      if (typeof Gasto !== 'undefined') Gasto._idx = null;
      Store.salvar();
      var r = { ok: true, nuvem: false };
      if (comNuvem()) {
        try { var x = await MoneyNuvem.limparRecarregar(andar); r.nuvem = !!x.nuvem; r.limpou = x.limpou; r.faltam = x.faltam; }
        catch (e) { r.erroNuvem = String((e && e.message) || e); }
      }
      API._backupEm = 0;
      return r;
    },
    abrir: function () { mostrar(passo1()); },
    _telaFim: function (r) { return telaFim(r); }   /* para o teste */
  };

  function lista(itens) { return '<ul class="lr-lista">' + itens.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
  function titulo() { return tr('Limpar e recarregar os dados financeiros', 'Clear and reload financial data', 'Limpiar y volver a cargar los datos financieros'); }
  function passo1() {
    return '<p>' + esc(tr('Isto limpa o que veio dos bancos, do robô e das confirmações e deixa o robô trazer de novo os últimos ~12 meses, limpos. O que você fez à mão continua.',
      'This clears what came from the banks, the robot and confirmations and lets the robot bring back the last ~12 months, clean. What you did by hand stays.',
      'Esto borra lo que vino de los bancos, del robot y de las confirmaciones y deja que el robot traiga de nuevo los últimos ~12 meses, limpios. Lo que hiciste a mano se queda.')) + '</p>' +
      '<div class="lr-colunas"><div class="lr-col lr-fica"><h4>✅ ' + esc(tr('O que FICA', 'What STAYS', 'Lo que SE QUEDA')) + '</h4>' + lista([
        tr('Os lançamentos e os investimentos que você digitou à mão', 'The entries and investments you typed in by hand', 'Los movimientos y las inversiones que escribiste a mano'),
        tr('Pessoas da família, bancos e cartões cadastrados', 'Family members, registered banks and cards', 'Personas de la familia, bancos y tarjetas registrados'),
        tr('Salário e vínculos, benefícios, outras rendas e as contas fixas que você criou', 'Salary and jobs, benefits, other income and the fixed bills you created', 'Salario y empleos, beneficios, otros ingresos y las cuentas fijas que creaste'),
        tr('Consórcios e dívidas, viagens, orçamentos, assinaturas e agendamentos', 'Consortiums and debts, trips, budgets, subscriptions and appointments', 'Consorcios y deudas, viajes, presupuestos, suscripciones y citas'),
        tr('Empresas, veículos, seguros, planos de saúde, imóveis e outros bens', 'Companies, vehicles, insurance, health plans, real estate and other assets', 'Empresas, vehículos, seguros, planes de salud, inmuebles y otros bienes'),
        tr('Regras de categoria, arquivos guardados, configurações e chaves', 'Category rules, saved files, settings and keys', 'Reglas de categoría, archivos guardados, ajustes y claves')]) + '</div>' +
      '<div class="lr-col lr-sai"><h4>🧹 ' + esc(tr('O que SAI (volta pelo robô)', 'What GOES (comes back through the robot)', 'Lo que SALE (vuelve con el robot)')) + '</h4>' + lista([
        tr('Os lançamentos que vieram dos bancos, do robô ou de arquivos importados, e as transferências', 'Entries that came from the banks, the robot or imported files, and transfers', 'Los movimientos que vinieron de los bancos, del robot o de archivos importados, y las transferencias'),
        tr('As contas fixas que o app detectou sozinho ou criou pela declaração do IR', 'Fixed bills the app detected by itself or created from the tax return', 'Las cuentas fijas que la app detectó sola o creó con la declaración de la renta'),
        tr('Os pagamentos marcados e as confirmações', 'Marked payments and confirmations', 'Los pagos marcados y las confirmaciones'),
        tr('Extratos, saldos, faturas e parcelados do cartão', 'Statements, balances, card bills and installments', 'Extractos, saldos, facturas y cuotas de la tarjeta'),
        tr('Os investimentos que vieram do banco ou do robô, e os preços', 'Investments that came from the bank or the robot, and prices', 'Las inversiones que vinieron del banco o del robot, y los precios'),
        tr('Comprovantes lidos e a declaração do IR importada (reenvie por e-mail)', 'Read receipts and the imported tax return (send it again by e-mail)', 'Comprobantes leídos y la declaración de la renta importada (reenvíala por correo)'),
        tr('As marcas de "já visto" e de repetidos', 'The "already seen" and duplicate marks', 'Las marcas de "ya visto" y de repetidos')]) + '</div></div>' +
      blocoSemMarca() +
      '<h4>1. ' + esc(tr('Baixe o backup', 'Download the backup', 'Descarga la copia de seguridad')) + '</h4>' +
      '<p class="small muted">' + esc(tr('Obrigatório. Com ele dá para desfazer: Configurações → Restaurar de arquivo.', 'Required. With it you can undo: Settings → Restore from file.', 'Obligatorio. Con ella puedes deshacer: Ajustes → Restaurar desde archivo.')) + '</p>' +
      '<div class="row"><button class="btn" data-acao="lr-baixar">⬇ ' + esc(tr('Baixar o backup', 'Download the backup', 'Descargar la copia')) + '</button> <span id="lrBkMsg" class="small" role="status"></span></div>' +
      '<label class="lr-check"><input type="checkbox" id="lrBaixei" disabled> ' + esc(tr('Baixei o backup e sei onde ele está', 'I downloaded the backup and know where it is', 'Descargué la copia y sé dónde está')) + '</label>' +
      '<h4>2. ' + esc(tr('Confirme', 'Confirm', 'Confirma')) + '</h4>' +
      '<label class="small" for="lrPalavra">' + esc(tr('Digite LIMPAR', 'Type CLEAR', 'Escribe LIMPIAR')) + '</label>' +
      '<input id="lrPalavra" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" disabled>' +
      '<p id="lrErro" class="small down" role="alert"></p>' +
      '<div class="row"><button class="btn danger" data-acao="lr-ir" disabled>🧹 ' + esc(tr('Limpar e recarregar', 'Clear and reload', 'Limpiar y volver a cargar')) + '</button></div>';
  }
  /* a última entrega da caixa do robô (nuvem.js guarda na memória da sessão) */
  function entrega() {
    var u = window.MoneyNuvem && MoneyNuvem.caixaUltima ? MoneyNuvem.caixaUltima() : null;
    if (!u || !u.quando || u.quando < API._limpouEm) return tr('Ainda não chegou nada desde a limpeza.', 'Nothing has arrived since the clearing yet.', 'Todavía no llegó nada desde la limpieza.');
    var d = new Date(u.quando), h = String(d.getHours()).padStart(2, '0') + 'h' + String(d.getMinutes()).padStart(2, '0');
    return tr('Última entrega do robô: ', 'Last robot delivery: ', 'Última entrega del robot: ') + h + ' · ' + (u.novos || 0) + tr(' novos', ' new', ' nuevos');
  }
  /* P-R5: o grupo dos lançamentos sem origem conhecida, com a caixa desmarcada (na dúvida, fica) */
  function blocoSemMarca() {
    var l = API.semMarcaLista(), n = l.length; if (!n) return '';
    var linha = function (g) { return '<li>' + esc((typeof fmtData === 'function' ? fmtData(g.data) : g.data) + ' · ' + (g.desc || g.descricao || '—') + ' · ' + (typeof fmt === 'function' ? fmt(Math.abs(Number(g.valor) || 0)) : g.valor)) + '</li>'; };
    var mostra = n <= 10 ? l : l.slice(0, 5).concat(null).concat(l.slice(-5));
    return '<div class="lr-col lr-semmarca"><h4>❔ ' + esc(n + tr(' lançamentos sem origem conhecida', ' entries with no known origin', ' movimientos sin origen conocido')) + '</h4>' +
      '<p class="small">' + esc(tr('Podem ser digitados por você ou importados antes de o app marcar a origem. Os 5 mais antigos e os 5 mais recentes:', 'They may have been typed in by you or imported before the app marked the origin. The 5 oldest and the 5 newest:', 'Pueden haber sido escritos por ti o importados antes de que la app marcara el origen. Los 5 más antiguos y los 5 más recientes:')) + '</p>' +
      '<ul class="lr-lista">' + mostra.map(function (g) { return g ? linha(g) : '<li aria-hidden="true">…</li>'; }).join('') + '</ul>' +
      '<label class="lr-check"><input type="checkbox" id="lrSemMarca"> ' + esc(tr('Apagar também estes ', 'Also erase these ', 'Borrar también estos ') + n + tr(' lançamentos', ' entries', ' movimientos')) + '</label></div>';
  }
  function telaFim(r) {
    return '<p><b>' + esc(tr('Pronto.', 'Done.', 'Listo.')) + '</b> ' + esc(tr('O que você fez à mão continua aqui.', 'What you did by hand is still here.', 'Lo que hiciste a mano sigue aquí.')) + '</p>' +
      '<h4>' + esc(tr('O que acontece depois', 'What happens next', 'Qué pasa después')) + '</h4>' +
      (!r.nuvem ? '' : '<p>' + esc(tr('Os dados do banco voltam sozinhos na próxima rodada do robô (normalmente em minutos), com os últimos ~12 meses. Aqui você vê quando chegaram:',
        'The bank data comes back by itself on the robot\'s next run (usually within minutes), with the last ~12 months. Here you see when it arrived:',
        'Los datos del banco vuelven solos en la próxima ronda del robot (normalmente en minutos), con los últimos ~12 meses. Aquí ves cuándo llegaron:')) + '</p>' +
        '<p class="lr-entrega" id="lrEntrega" role="status">' + esc(entrega()) + '</p>' +
        (window.Sincronizar ? Sincronizar.html() : '')) +   /* 1.0.1 (3.155): o botão só para quem vê tudo */
      '<p>' + esc(tr('A declaração do IR precisa ser reenviada por e-mail.', 'The tax return needs to be sent again by e-mail.', 'La declaración de la renta tiene que reenviarse por correo.')) + '</p>' +
      '<p>' + esc(tr('Para desfazer: Configurações → Restaurar de arquivo, com o backup baixado.', 'To undo: Settings → Restore from file, with the downloaded backup.', 'Para deshacer: Ajustes → Restaurar desde archivo, con la copia descargada.')) + '</p>' +
      (r.erroNuvem ? '<p class="small down">' + esc(tr('A nuvem ainda não recebeu tudo: ', 'The cloud has not received everything yet: ', 'La nube aún no recibió todo: ') + r.erroNuvem) + '</p>' :
        r.nuvem ? '' : '<p class="small muted">' + esc(tr('Este aparelho usa o MoneyTRIO sem nuvem: não há robô nem caixa para recarregar.', 'This device uses MoneyTRIO without the cloud: there is no robot or inbox to reload.', 'Este dispositivo usa MoneyTRIO sin nube: no hay robot ni buzón para volver a cargar.')) + '</p>') +
      '<div class="row"><button class="btn primary" data-acao="lr-fechar">' + esc(tr('Fechar', 'Close', 'Cerrar')) + '</button></div>';
  }
  var relogio = null;
  function mostrar(html) {
    $('#genTitle').textContent = titulo();
    $('#genBody').innerHTML = '<div class="lr-tela">' + html + '</div>'; abrir('genModal'); $('#genModal').classList.add('larga');   /* as duas listas lado a lado no computador */
    var pal = document.getElementById('lrPalavra'); if (pal) pal.addEventListener('input', liberar);
    var ck = document.getElementById('lrBaixei'); if (ck) ck.addEventListener('change', liberar);
    clearInterval(relogio);
    if (document.getElementById('lrEntrega')) relogio = setInterval(function () { var el = document.getElementById('lrEntrega'); if (!el) { clearInterval(relogio); return; } el.textContent = entrega(); }, 15000);
  }
  function liberar() {
    var ck = document.getElementById('lrBaixei'), pal = document.getElementById('lrPalavra'), ir = document.querySelector('#genBody [data-acao="lr-ir"]');
    if (!ck || !pal || !ir) return;
    pal.disabled = !ck.checked;
    ir.disabled = !(ck.checked && API._backupEm && API.palavraOk(pal.value));
  }
  function cartao() {
    if (!API.pode()) return '';
    return '<div class="card cfg-sec" data-sec="budget" data-recurso="limpar-recarregar"><div class="card-head"><h3>🧹 ' + esc(titulo()) + '</h3>' +
      '<button class="btn sm" data-acao="lr-abrir">' + esc(tr('Abrir', 'Open', 'Abrir')) + '</button></div>' +
      '<p class="small muted">' + esc(tr('Limpa o que veio dos bancos, do robô e das confirmações; o robô traz de novo os últimos ~12 meses. O que você fez à mão fica. Pede o backup antes.',
        'Clears what came from the banks, the robot and confirmations; the robot brings back the last ~12 months. What you did by hand stays. Asks for a backup first.',
        'Borra lo que vino de los bancos, del robot y de las confirmaciones; el robot trae de nuevo los últimos ~12 meses. Lo que hiciste a mano se queda. Pide la copia antes.')) + '</p></div>';
  }

  MoneyModulos.registrar({
    id: 'limpar-recarregar',
    versao: '1.0.1',
    colecoes: [],
    pontos: { 'config.todos': cartao },
    acoes: {
      'lr-abrir': function () { API.abrir(); },
      'lr-baixar': function () {
        var ok = API.backup(), m = document.getElementById('lrBkMsg'), ck = document.getElementById('lrBaixei');
        if (m) { m.textContent = ok ? tr('Backup gerado. Confira se o arquivo foi salvo.', 'Backup created. Check that the file was saved.', 'Copia creada. Comprueba que el archivo se guardó.') : tr('Não deu para gerar o backup: nada será apagado.', 'Could not create the backup: nothing will be erased.', 'No se pudo crear la copia: no se borrará nada.'); m.className = 'small ' + (ok ? 'up' : 'down'); }
        if (ck) { ck.disabled = !ok; if (!ok) ck.checked = false; }
        liberar();
      },
      'lr-ir': function () {
        var pal = document.getElementById('lrPalavra'), err = document.getElementById('lrErro'), F = window.Fundo, id = 'limpar-recarregar';
        if (F && F.comecar) F.comecar({ id: id, titulo: tr('Limpando e recarregando os dados financeiros…', 'Clearing and reloading the financial data…', 'Limpiando y volviendo a cargar los datos financieros…') });
        var andar = function (msg, frac) { if (F && F.passo) F.passo(id, msg, frac); };
        var sm = document.getElementById('lrSemMarca');
        API.executar(pal ? pal.value : '', andar, { semMarca: !!(sm && sm.checked) }).then(function (r) {
          if (!r.ok) { if (F && F.limpar) F.limpar(id); if (err) err.textContent = r.erro || ''; return; }
          if (F && F.terminar) F.terminar(id, tr('Dados financeiros limpos', 'Financial data cleared', 'Datos financieros limpiados'));
          mostrar(telaFim(r)); if (typeof render === 'function') render();
        });
      },
      'lr-fechar': function () { clearInterval(relogio); fechar('genModal'); if (window.Fundo && Fundo.limpar) Fundo.limpar('limpar-recarregar'); }
    }
  });
  window.LimparRecarregar = API;
})();

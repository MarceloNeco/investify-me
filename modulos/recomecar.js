/* =====================================================================
   modulos/recomecar.js — "Recomeçar os dados financeiros" (3.154; ficha docs/specs/recomecar.md)        1.0.0 · 30/Nov/2026
   ---------------------------------------------------------------------
   O QUE FAZ (pedido do dono, 30/Nov/2026: R-1 o que foi cadastrado à mão fica, as confirmações saem; R-2 o robô recarrega
   ~12 meses; R-3 isto primeiro)
     Configurações → BudgetONE → "Recomeçar os dados financeiros" (só quem vê tudo). Quatro passos:
       1) explica, em duas listas, o que FICA e o que SAI;
       2) backup obrigatório (Store.exportar); se gerar o arquivo der erro, nada é apagado; a pessoa marca "Baixei";
       3) digita RECOMEÇAR (EN RESTART, ES REINICIAR; sem acento e sem maiúscula obrigatórios);
       4) o Store fica só com o que fica (RN-5, RN-5a, RN-6), grava recomecoEm (RN-7) e, com a nuvem,
          MoneyNuvem.recomecar(): sobe as exclusões sem a trava de 20 (só aqui) e esvazia a caixa velha do robô
          (money_entrada_limpar, que já existe). Roda no Fundo (pílula de andamento).
     O espelho (app → robô) não manda exclusões: ele só é chamado quando a pessoa apaga um lançamento na tela.
   API (window.Recomecar)
     SAI, SAI_CFG, FICA   → as listas da ficha
     pode()               → false para quem vê só a casa
     montar(estado)       → o estado novo (não mexe no recebido)
     backup()             → true se gerou o arquivo
     executar(palavra)    → {ok, nuvem?, limpou?, erro?}
     abrir()              → a tela
   PONTOS QUE USA
     config.todos (cartão com data-sec="budget", data-recurso="recomecar") · ações rc-*
   ===================================================================== */
(function () {
  'use strict';
  function tr(a, b, c) { return (typeof I18n === 'undefined' || I18n.atual === 'pt') ? a : (I18n.atual === 'es' && c != null ? c : b); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* RN-5: o que vem dos bancos e das confirmações */
  var SAI = ['gastos', 'pagamentos', 'transferencias', 'extratos', 'movimentos', 'posicoes', 'precos', 'agenda',
    'importacoes', 'comprovantes', 'saldos_banco', 'saldo_ajustes', 'cartao_pendentes', 'faturas_cartao', 'compras_parceladas',
    'transf_agendadas', 'a_receber', 'nf_status', 'patrimonio_mes', 'resumo', 'pistas_pdf', 'recibos_ext', 'boletos'];
  var SAI_CFG = ['repSaiu', 'repNao', 'saltoBase', 'arRecusados', 'pjRecusadas', 'invUltima', 'inboxVistos', 'aluguelCriadas', 'salarioUnificado'];
  /* RN-6: o que foi cadastrado à mão (e o que não está em nenhuma lista também fica: na dúvida, não apaga) */
  var FICA = ['config', 'bancos', 'cartoes', 'pessoas', 'apelidos', 'empresas', 'pj_contas', 'pj_cpf', 'veiculos', 'seguros', 'saude_planos',
    'profissionais', 'terceiros', 'lugares', 'trajetos', 'metas', 'categorias', 'vistos', 'coachFeitos', 'tema', 'moedaBase',
    'vinculos', 'beneficios', 'dividas', 'viagens', 'viagens_longas', 'eventos', 'orcamentos', 'assinaturas', 'agendamentos',
    'patrimonio_iliquido', 'materiais', 'rachai_mesas', 'rachai_viagens', 'previsto_cfg', 'ponte_omnilife', 'arquivos',
    'caixa_robo', 'caixa_casa', 'escopos'];
  var PALAVRAS = ['RECOMECAR', 'RESTART', 'REINICIAR'];

  function vejoSoCasa() { return !!(window.Escopo && Escopo.soCasa && Escopo.soCasa()); }
  function comNuvem() { return !!(window.MoneyNuvem && MoneyNuvem.iniciado && !MoneyNuvem.local); }
  function normal(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toUpperCase(); }

  var API = {
    SAI: SAI, SAI_CFG: SAI_CFG, FICA: FICA, _backupEm: 0,
    pode: function () { return !vejoSoCasa(); },
    palavraOk: function (p) { return PALAVRAS.indexOf(normal(p)) >= 0; },
    /* RN-5, RN-5a, RN-6: parte do estado de hoje (o que não sai fica igual) */
    montar: function (estado) {
      var n = JSON.parse(JSON.stringify(estado || {}));
      SAI.forEach(function (c) { if (n[c] !== undefined || c === 'gastos') n[c] = []; });
      n.recorrentes = (n.recorrentes || []).filter(function (r) { return !(r && r.auto); });   /* só a conta fixa que o detector criou */
      if (n.tax && typeof n.tax === 'object') { n.tax.declaracoes = []; n.tax.processos = []; n.tax.docs = []; }
      n.config = n.config || {};
      SAI_CFG.forEach(function (k) { delete n.config[k]; });
      n.recomecoEm = new Date().toISOString();
      return n;
    },
    /* RN-3: o backup antes; se gerar o arquivo der erro, false (e executar recusa) */
    backup: function () {
      try { Store.exportar(); API._backupEm = Date.now(); return true; }
      catch (e) { API._backupEm = 0; console.warn('recomecar: backup', e); return false; }
    },
    executar: async function (palavra, andar) {
      andar = andar || function () {};
      if (!API.pode()) return { ok: false, erro: tr('Só quem vê tudo pode recomeçar.', 'Only who sees everything can restart.', 'Solo quien ve todo puede reiniciar.') };
      if (!API._backupEm) return { ok: false, erro: tr('Baixe o backup primeiro: sem ele, nada é apagado.', 'Download the backup first: without it, nothing is erased.', 'Descarga la copia primero: sin ella no se borra nada.') };
      if (!API.palavraOk(palavra)) return { ok: false, erro: tr('Digite RECOMEÇAR para confirmar.', 'Type RESTART to confirm.', 'Escribe REINICIAR para confirmar.') };
      if (comNuvem() && !navigator.onLine) return { ok: false, erro: tr('Ligue a internet: a nuvem da família precisa saber.', 'Connect to the internet: the family cloud needs to know.', 'Conéctate a internet: la nube de la familia tiene que saberlo.') };
      andar(tr('Preparando…', 'Preparing…', 'Preparando…'), 0.1);
      var novo = API.montar(Store.estado);
      Store.estado = novo; ST = Store.estado;   /* ST é o global do index.html (let): o app inteiro passa a ver o estado novo */
      if (typeof Gasto !== 'undefined') Gasto._idx = null;
      Store.salvar();
      var r = { ok: true, nuvem: false };
      if (comNuvem()) {
        try { var x = await MoneyNuvem.recomecar(andar); r.nuvem = !!x.nuvem; r.limpou = x.limpou; r.faltam = x.faltam; }
        catch (e) { r.erroNuvem = String((e && e.message) || e); }
      }
      API._backupEm = 0;
      return r;
    },
    abrir: function () { mostrar(passo1()); }
  };

  function lista(itens) { return '<ul class="rc-lista">' + itens.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
  function passo1() {
    return '<p>' + esc(tr('Isto limpa o que veio dos bancos e das confirmações e deixa o robô trazer de novo os últimos ~12 meses, limpos. O que você cadastrou à mão continua.',
      'This clears what came from the banks and from confirmations and lets the robot bring back the last ~12 months, clean. What you entered by hand stays.',
      'Esto borra lo que vino de los bancos y de las confirmaciones y deja que el robot traiga de nuevo los últimos ~12 meses, limpios. Lo que registraste a mano se queda.')) + '</p>' +
      '<div class="rc-colunas"><div class="rc-col rc-fica"><h4>✅ ' + esc(tr('O que FICA', 'What STAYS', 'Lo que SE QUEDA')) + '</h4>' + lista([
        tr('Pessoas da família, bancos e cartões cadastrados', 'Family members, registered banks and cards', 'Personas de la familia, bancos y tarjetas registrados'),
        tr('Salário e vínculos, benefícios, outras rendas e as contas fixas que você criou', 'Salary and jobs, benefits, other income and the fixed bills you created', 'Salario y empleos, beneficios, otros ingresos y las cuentas fijas que creaste'),
        tr('Consórcios e dívidas, viagens, orçamentos, assinaturas e agendamentos', 'Consortiums and debts, trips, budgets, subscriptions and appointments', 'Consorcios y deudas, viajes, presupuestos, suscripciones y citas'),
        tr('Empresas, veículos, seguros, planos de saúde, imóveis e outros bens', 'Companies, vehicles, insurance, health plans, real estate and other assets', 'Empresas, vehículos, seguros, planes de salud, inmuebles y otros bienes'),
        tr('Regras de categoria, arquivos guardados, configurações e chaves', 'Category rules, saved files, settings and keys', 'Reglas de categoría, archivos guardados, ajustes y claves')]) + '</div>' +
      '<div class="rc-col rc-sai"><h4>🧹 ' + esc(tr('O que SAI', 'What GOES', 'Lo que SALE')) + '</h4>' + lista([
        tr('Todos os lançamentos e transferências', 'All entries and transfers', 'Todos los movimientos y transferencias'),
        tr('As contas fixas que o app detectou sozinho (voltam pela detecção)', 'The fixed bills the app detected by itself (they come back through detection)', 'Las cuentas fijas que la app detectó sola (vuelven con la detección)'),
        tr('Os pagamentos marcados e as confirmações', 'Marked payments and confirmations', 'Los pagos marcados y las confirmaciones'),
        tr('Extratos, saldos, faturas e parcelados do cartão', 'Statements, balances, card bills and installments', 'Extractos, saldos, facturas y cuotas de la tarjeta'),
        tr('A carteira de investimentos (posições e movimentos) e os preços', 'The investment portfolio (positions and movements) and prices', 'La cartera de inversiones (posiciones y movimientos) y los precios'),
        tr('Comprovantes lidos e a declaração do IR importada (reenvie por e-mail)', 'Read receipts and the imported tax return (send it again by e-mail)', 'Comprobantes leídos y la declaración de la renta importada (reenvíala por correo)'),
        tr('As marcas de "já visto" e de repetidos', 'The "already seen" and duplicate marks', 'Las marcas de "ya visto" y de repetidos')]) + '</div></div>' +
      '<h4>1. ' + esc(tr('Baixe o backup', 'Download the backup', 'Descarga la copia de seguridad')) + '</h4>' +
      '<p class="small muted">' + esc(tr('Obrigatório. Com ele dá para desfazer: Configurações → Restaurar de arquivo.', 'Required. With it you can undo: Settings → Restore from file.', 'Obligatorio. Con ella puedes deshacer: Ajustes → Restaurar desde archivo.')) + '</p>' +
      '<div class="row"><button class="btn" data-acao="rc-baixar">⬇ ' + esc(tr('Baixar o backup', 'Download the backup', 'Descargar la copia')) + '</button> <span id="rcBkMsg" class="small" role="status"></span></div>' +
      '<label class="rc-check"><input type="checkbox" id="rcBaixei" disabled> ' + esc(tr('Baixei o backup e sei onde ele está', 'I downloaded the backup and know where it is', 'Descargué la copia y sé dónde está')) + '</label>' +
      '<h4>2. ' + esc(tr('Confirme', 'Confirm', 'Confirma')) + '</h4>' +
      '<label class="small" for="rcPalavra">' + esc(tr('Digite RECOMEÇAR', 'Type RESTART', 'Escribe REINICIAR')) + '</label>' +
      '<input id="rcPalavra" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" disabled>' +
      '<p id="rcErro" class="small down" role="alert"></p>' +
      '<div class="row"><button class="btn danger" data-acao="rc-ir" disabled>🧹 ' + esc(tr('Recomeçar os dados financeiros', 'Restart the financial data', 'Reiniciar los datos financieros')) + '</button></div>';
  }
  function telaFim(r) {
    return '<p><b>' + esc(tr('Pronto.', 'Done.', 'Listo.')) + '</b> ' + esc(tr('O robô vai recarregar os últimos ~12 meses.', 'The robot will reload the last ~12 months.', 'El robot volverá a cargar los últimos ~12 meses.')) + '</p>' +
      '<p>' + esc(tr('Ele busca de novo na próxima rodada (o app não consegue acordá-lo daqui).', 'It fetches again on its next run (the app cannot wake it from here).', 'Vuelve a buscar en la próxima ronda (la app no puede despertarlo desde aquí).')) + '</p>' +
      '<p>' + esc(tr('A declaração do IR precisa ser reenviada por e-mail.', 'The tax return needs to be sent again by e-mail.', 'La declaración de la renta tiene que reenviarse por correo.')) + '</p>' +
      '<p>' + esc(tr('Para desfazer: Configurações → Restaurar de arquivo, com o backup baixado.', 'To undo: Settings → Restore from file, with the downloaded backup.', 'Para deshacer: Ajustes → Restaurar desde archivo, con la copia descargada.')) + '</p>' +
      (r.erroNuvem ? '<p class="small down">' + esc(tr('A nuvem ainda não recebeu tudo: ', 'The cloud has not received everything yet: ', 'La nube aún no recibió todo: ') + r.erroNuvem) + '</p>' :
        r.nuvem ? '' : '<p class="small muted">' + esc(tr('Este aparelho usa o MoneyTRIO sem nuvem: não há caixa do robô para esvaziar.', 'This device uses MoneyTRIO without the cloud: there is no robot inbox to empty.', 'Este dispositivo usa MoneyTRIO sin nube: no hay buzón del robot para vaciar.')) + '</p>') +
      '<div class="row"><button class="btn primary" data-acao="rc-fechar">' + esc(tr('Fechar', 'Close', 'Cerrar')) + '</button></div>';
  }
  function mostrar(html) {
    $('#genTitle').textContent = tr('Recomeçar os dados financeiros', 'Restart the financial data', 'Reiniciar los datos financieros');
    $('#genBody').innerHTML = '<div class="rc-tela">' + html + '</div>'; abrir('genModal'); $('#genModal').classList.add('larga');   /* as duas listas lado a lado no computador */
    var pal = document.getElementById('rcPalavra'); if (pal) pal.addEventListener('input', liberar);
    var ck = document.getElementById('rcBaixei'); if (ck) ck.addEventListener('change', liberar);
  }
  function liberar() {
    var ck = document.getElementById('rcBaixei'), pal = document.getElementById('rcPalavra'), ir = document.querySelector('#genBody [data-acao="rc-ir"]');
    if (!ck || !pal || !ir) return;
    pal.disabled = !ck.checked;
    ir.disabled = !(ck.checked && API._backupEm && API.palavraOk(pal.value));
  }
  function cartao() {
    if (!API.pode()) return '';
    return '<div class="card cfg-sec" data-sec="budget" data-recurso="recomecar"><div class="card-head"><h3>🧹 ' + esc(tr('Recomeçar os dados financeiros', 'Restart the financial data', 'Reiniciar los datos financieros')) + '</h3>' +
      '<button class="btn sm" data-acao="rc-abrir">' + esc(tr('Abrir', 'Open', 'Abrir')) + '</button></div>' +
      '<p class="small muted">' + esc(tr('Limpa o que veio dos bancos e das confirmações; o robô traz de novo os últimos ~12 meses. O que você cadastrou à mão fica. Pede o backup antes.',
        'Clears what came from the banks and confirmations; the robot brings back the last ~12 months. What you entered by hand stays. Asks for a backup first.',
        'Borra lo que vino de los bancos y de las confirmaciones; el robot trae de nuevo los últimos ~12 meses. Lo que registraste a mano se queda. Pide la copia antes.')) + '</p></div>';
  }

  MoneyModulos.registrar({
    id: 'recomecar',
    versao: '1.0.0',
    colecoes: [],
    pontos: { 'config.todos': cartao },
    acoes: {
      'rc-abrir': function () { API.abrir(); },
      'rc-baixar': function () {
        var ok = API.backup(), m = document.getElementById('rcBkMsg'), ck = document.getElementById('rcBaixei');
        if (m) { m.textContent = ok ? tr('Backup gerado. Confira se o arquivo foi salvo.', 'Backup created. Check that the file was saved.', 'Copia creada. Comprueba que el archivo se guardó.') : tr('Não deu para gerar o backup: nada será apagado.', 'Could not create the backup: nothing will be erased.', 'No se pudo crear la copia: no se borrará nada.'); m.className = 'small ' + (ok ? 'up' : 'down'); }
        if (ck) { ck.disabled = !ok; if (!ok) ck.checked = false; }
        liberar();
      },
      'rc-ir': function () {
        var pal = document.getElementById('rcPalavra'), err = document.getElementById('rcErro'), F = window.Fundo, id = 'recomecar';
        if (F && F.comecar) F.comecar({ id: id, titulo: tr('Recomeçando os dados financeiros…', 'Restarting the financial data…', 'Reiniciando los datos financieros…') });
        var andar = function (msg, frac) { if (F && F.passo) F.passo(id, msg, frac); };
        API.executar(pal ? pal.value : '', andar).then(function (r) {
          if (!r.ok) { if (F && F.limpar) F.limpar(id); if (err) err.textContent = r.erro || ''; return; }
          if (F && F.terminar) F.terminar(id, tr('Dados financeiros recomeçados', 'Financial data restarted', 'Datos financieros reiniciados'));
          mostrar(telaFim(r)); if (typeof render === 'function') render();
        });
      },
      'rc-fechar': function () { fechar('genModal'); if (window.Fundo && Fundo.limpar) Fundo.limpar('recomecar'); }
    }
  });
  window.Recomecar = API;
})();

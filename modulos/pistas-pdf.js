/* =====================================================================
   modulos/pistas-pdf.js — 🔑 DADOS PARA ABRIR ARQUIVOS COM SENHA (cartão em Configurações)             1.2.0 · 28/Nov/2026
   ---------------------------------------------------------------------
   1.2.0 (3.147, pedido do dono: "cadastrei 7 e o cartão só mostra a lista antiga"):
     · o cartão aberto mostra a lista NOVA, mascarada como na tela comum ("Empresa Exemplo · CNPJ ···00"), lida do servidor
       (intake_file_password_list pelo MoneyNuvem.intake); sem nada: "Nada cadastrado ainda". Lê de novo ao fechar a tela comum;
     · quando a lista nova tem itens, o bloco "Mudou de lugar" some: a lista antiga (pistas_pdf) é apagada e o robô recebe o
       pacote 'pistas' com apagar de todos os ids antigos (o robô já lê a lista nova do motor-intake);
     · quem vê "Só a casa" vê só a quantidade ("7 cadastrados pelo responsável"), sem a lista: o número vai em
       ST.config.senhasArquivosN, que é da casa (visao-casa.js), gravado pelo aparelho de quem lê a lista.
   1.1.0 (28/Nov/2026, pedido do dono): o cadastro MUDOU DE LUGAR para a tela comum da plataforma, senhas-arquivos.js
     (SolverSenhasArquivos, master no rootify-one; a mesma tela no MoneyTRIO, no OmniLifeONE…), sobre o motor-intake:
       · o cartão tem [Abrir] → SolverSenhasArquivos.abrir(); grupo = a família da nuvem, cliente = MoneyNuvem.intake
         (só intake_file_password_list/add/delete, com o login da pessoa; o número inteiro nunca volta para a tela);
       · quem cadastrou na 3.141 vê a lista antiga SÓ PARA LER (mascarada, 2 últimos dígitos), com "Mudou de lugar: cadastre aqui [Abrir]".
         Esses dados continuam com o robô (foram pelo pacote 'pistas' do espelho); nada novo vai mais por esse caminho;
       · quem pode cadastrar quem decide é o servidor (chefe ou responsável); a tela comum diz "Só o responsável da família cadastra."
       · o robô da família vira leitor do motor-intake em nuvem.js 1.19.0 (intake_reader_add/remove).
     Interruptor do RootifyONE: data-recurso="senhas-arquivos"; o antigo "pistas-pdf" continua valendo (desligar qualquer um esconde).
     Lugar no mapa do AssistONE: continua "pistas-pdf" (o texto novo do mapa é pedido à conversa ASSISTONE).
   1.0.0 (3.141): cadastro no próprio app, pacote fechado para o robô pelo espelho; o app guardava só {id, rotulo, tipo, final2}
     (coleção pistas_pdf, reservada — continua guardada, só para ler).
   PONTOS QUE USA
     config.todos · ação pp-abrir
   ===================================================================== */
(function () {
  'use strict';
  var COL = 'pistas_pdf';
  function pt() { return typeof I18n === 'undefined' || I18n.atual === 'pt'; }
  function tr(a, b, c) { return pt() ? a : (c != null && I18n.atual === 'es' ? c : b); }
  function lista() { if (!ST) return []; return (ST[COL] = Array.isArray(ST[COL]) ? ST[COL] : []); }
  function ligado() {
    var R = window.SolverRecursos; if (!R) return true;
    return R.ligado('senhas-arquivos', true) !== false && R.ligado('pistas-pdf', true) !== false;
  }
  function casaVisao() { return !!(window.Escopo && Escopo.soCasa && Escopo.soCasa()); }
  function nomeTipo(t) { return { cpf: 'CPF', cnpj: 'CNPJ', cep: 'CEP', nasc: tr('Nascimento', 'Date of birth', 'Nacimiento'), birthdate: tr('Nascimento', 'Date of birth', 'Nacimiento') }[t] || t; }
  /* o número mascarado: só os 2 últimos dígitos aparecem */
  function mascara(it) {
    var f = String(it.final2 || '').slice(-2), m = { cpf: '•••.•••.•••-', cnpj: '••.•••.•••/••••-', cep: '•••••-•', nasc: '••/••/••' }[it.tipo] || '•••';
    return m + f;
  }

  /* a tela comum: grupo e cliente lidos na hora de abrir (nuvem.js carrega depois deste arquivo) */
  if (window.SolverSenhasArquivos) SolverSenhasArquivos.configurar({
    grupo: function () { return window.MoneyNuvem && MoneyNuvem.intake ? MoneyNuvem.intake.grupo() : ''; },
    cliente: function () { return window.MoneyNuvem && MoneyNuvem.intake ? MoneyNuvem.intake : null; },
    idioma: function () { return typeof I18n !== 'undefined' && I18n.atual ? I18n.atual : 'pt'; }
  });
  /* 1.2.0: a lista nova, lida do servidor (só o rótulo, o tipo e os 2 últimos dígitos voltam) */
  var nova = null, lidaEm = 0, lendo = false, migrando = false;
  function cliente() { var c = window.MoneyNuvem && MoneyNuvem.intake; return c && c.grupo && c.grupo() ? c : null; }
  function ler() {
    var c = cliente(); if (!c || lendo) return; lendo = true;
    Promise.resolve().then(function () { return c.rpc('intake_file_password_list', { p_group: c.grupo() }); }).then(function (r) {
      lendo = false; lidaEm = Date.now(); nova = { itens: Array.isArray(r) ? r : [] }; contar(nova.itens.length); migrar(); pintar();
    }, function () { lendo = false; lidaEm = Date.now(); nova = { erro: true }; pintar(); });
  }
  /* a quantidade para quem vê "Só a casa" (config da casa) */
  function contar(n) { if (!ST || !ST.config || ST.config.senhasArquivosN === n) return; ST.config.senhasArquivosN = n; if (typeof Store !== 'undefined') Store.salvar(); }
  /* a lista nova já tem itens: a antiga sai do app e do robô (pacote 'pistas' só com apagar) */
  function migrar() {
    var ids = lista().map(function (it) { return it.id; }).filter(Boolean), e = window.MoneyNuvem && MoneyNuvem.espelho;
    if (migrando || !nova || !nova.itens || !nova.itens.length || !ids.length || !e) return;
    migrando = true;
    Promise.resolve().then(function () {
      return e.enfileirar({ v: 1, acao: 'pistas', id: 'pistas-' + Date.now(), em: new Date().toISOString(), quem_editou: 'app', versao_app: typeof VERSAO !== 'undefined' ? String(VERSAO) : '', adicionar: [], apagar: ids });
    }).then(function (r) {
      migrando = false; if (r !== true) return;
      ST[COL] = lista().filter(function (it) { return ids.indexOf(it.id) < 0; });
      if (typeof Store !== 'undefined') Store.salvar(); pintar();
    }, function (er) { migrando = false; console.warn('pistas-pdf: espelho', er); });
  }
  function rotuloNovo(it) { return (it.label ? it.label + ' · ' : '') + nomeTipo(it.kind) + ' ···' + String(it.hint || ''); }
  function blocoNovo() {
    if (!cliente()) return '';
    if (!nova) return '<p class="small muted">' + esc(tr('Carregando…', 'Loading…', 'Cargando…')) + '</p>';
    if (nova.erro) return '<p class="small muted">' + esc(tr('Não deu para carregar a lista agora. Tente de novo mais tarde.', "Couldn't load the list right now. Try again later.", 'No se pudo cargar la lista ahora. Inténtalo de nuevo más tarde.')) + '</p>';
    if (!nova.itens.length) return '<p class="small muted">' + esc(tr('Nada cadastrado ainda.', 'Nothing added yet.', 'Nada registrado todavía.')) + '</p>';
    return '<p class="small" style="margin:0 0 4px"><b>' + esc(tr('Cadastrados', 'Added', 'Registrados') + ' (' + nova.itens.length + ')') + '</b></p>' +
      '<ul class="pp-lista pp-lista-nova" style="margin:0;padding-left:16px">' + nova.itens.map(function (it) {
        return '<li class="small" data-id="' + esc(it.id) + '"><span class="pp-mask">' + esc(rotuloNovo(it)) + '</span></li>'; }).join('') + '</ul>';
  }
  function temNova() { return !!(nova && nova.itens && nova.itens.length); }
  /* redesenha só o pedaço da lista (o cartão fica aberto como está) */
  function pintar() {
    var c = document.querySelector('.pp-cfg'); if (!c) return;
    var b = c.querySelector('.pp-nova'); if (b) b.innerHTML = blocoNovo();
    var v = c.querySelector('.pp-antigos'); if (v && (temNova() || !lista().length)) v.remove();
  }
  function abrirTela() {
    if (!ligado() || casaVisao() || !window.SolverSenhasArquivos) return;
    SolverSenhasArquivos.abrir();
    /* ao fechar a tela comum, a lista do cartão é lida de novo */
    var t = setInterval(function () { if (SolverSenhasArquivos.aberta()) return; clearInterval(t); ler(); }, 400);
  }

  function botaoAbrir(cls) { return '<button type="button" class="btn sm' + (cls ? ' ' + cls : '') + '" data-recurso="senhas-arquivos" data-acao="pp-abrir">' + esc(tr('Abrir', 'Open', 'Abrir')) + '</button>'; }
  function titulo() { return '<div class="card-head"><h3>🔑 ' + esc(tr('Dados para abrir arquivos com senha', 'Details to open password-protected files', 'Datos para abrir archivos con contraseña')) + '</h3></div>'; }
  function explica() {
    return '<p class="small muted" style="margin:0 0 6px">' + esc(tr('Contas e extratos que chegam em PDF, Excel ou ZIP com senha feita de pedaços do CPF, CNPJ, CEP ou nascimento. Cadastre uma vez; o robô da família abre sozinho.',
      'Bills and statements that arrive as PDF, Excel or ZIP with a password made from parts of a CPF, CNPJ, postcode (CEP) or birth date. Add them once; the family robot opens them by itself.',
      'Facturas y extractos que llegan en PDF, Excel o ZIP con una contraseña hecha con partes del CPF, CNPJ, código postal (CEP) o fecha de nacimiento. Regístralos una vez; el robot de la familia los abre solo.')) + '</p>';
  }
  /* quem vê "Só a casa": só a quantidade, sem a lista nem o [Abrir] */
  function cartaoCasa() {
    var n = +((ST && ST.config && ST.config.senhasArquivosN) || 0);
    return '<div class="card cfg-sec pp-cfg pp-casa" data-sec="todos" data-recurso="senhas-arquivos" data-ajuda="pistas-pdf">' + titulo() + explica() +
      '<p class="small pp-qtd"><b>' + esc(!n ? tr('Nada cadastrado ainda pelo responsável.', 'Nothing added by the guardian yet.', 'El responsable aún no registró nada.')
        : n + (n === 1 ? tr(' cadastrado pelo responsável', ' added by the guardian', ' registrado por el responsable') : tr(' cadastrados pelo responsável', ' added by the guardian', ' registrados por el responsable'))) + '</b></p></div>';
  }
  function cartao() {
    if (!ligado()) return '';
    if (casaVisao()) return cartaoCasa();
    if (cliente() && !lendo && (!nova || Date.now() - lidaEm > 30000)) setTimeout(ler, 0);
    var l = temNova() ? [] : lista();
    return '<div class="card cfg-sec pp-cfg" data-sec="todos" data-recurso="senhas-arquivos" data-ajuda="pistas-pdf">' + titulo() + explica() +
      '<div class="row">' + botaoAbrir('primary') + '</div>' +
      (cliente() ? '<div class="pp-nova" style="margin-top:8px">' + blocoNovo() + '</div>' : '') +
      (l.length ? '<div class="pp-antigos" style="margin-top:10px"><p class="small"><b>' + esc(tr('Mudou de lugar:', 'Moved:', 'Cambió de lugar:')) + '</b> ' +
        esc(tr('estes você cadastrou antes e o robô continua usando. Para cadastrar ou mudar, use a tela nova.', 'you added these before and the robot still uses them. To add or change, use the new screen.', 'estos los registraste antes y el robot los sigue usando. Para registrar o cambiar, usa la pantalla nueva.')) + ' ' + botaoAbrir('') + '</p>' +
        '<ul class="pp-lista" style="margin:0;padding-left:16px">' + l.map(function (it) {
          return '<li class="small" data-id="' + esc(it.id) + '"><b>' + esc(it.rotulo) + '</b> · ' + esc(nomeTipo(it.tipo)) + ' <span class="mono pp-mask">' + esc(mascara(it)) + '</span></li>';
        }).join('') + '</ul></div>' : '') + '</div>';
  }

  MoneyModulos.registrar({
    id: 'pistas-pdf', versao: '1.2.0', colecoes: [COL],
    pontos: { 'config.todos': cartao },
    acoes: { 'pp-abrir': abrirTela }
  });
  window.PistasPdf = { lista: lista, mascara: mascara, abrir: abrirTela, ler: ler };
})();

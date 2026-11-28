/* =====================================================================
   modulos/pistas-pdf.js — 🔑 DADOS PARA ABRIR ARQUIVOS COM SENHA (cartão em Configurações)             1.1.0 · 28/Nov/2026
   ---------------------------------------------------------------------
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
  function nomeTipo(t) { return { cpf: 'CPF', cnpj: 'CNPJ', cep: 'CEP', nasc: tr('Nascimento', 'Date of birth', 'Nacimiento') }[t] || t; }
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
  function abrirTela() { if (ligado() && !casaVisao() && window.SolverSenhasArquivos) SolverSenhasArquivos.abrir(); }

  function botaoAbrir(cls) { return '<button type="button" class="btn sm' + (cls ? ' ' + cls : '') + '" data-recurso="senhas-arquivos" data-acao="pp-abrir">' + esc(tr('Abrir', 'Open', 'Abrir')) + '</button>'; }
  function cartao() {
    if (!ligado() || casaVisao()) return '';
    var l = lista();
    return '<div class="card cfg-sec pp-cfg" data-sec="todos" data-recurso="senhas-arquivos" data-ajuda="pistas-pdf"><div class="card-head"><h3>🔑 ' + esc(tr('Dados para abrir arquivos com senha', 'Details to open password-protected files', 'Datos para abrir archivos con contraseña')) + '</h3></div>' +
      '<p class="small muted" style="margin:0 0 6px">' + esc(tr('Contas e extratos que chegam em PDF, Excel ou ZIP com senha feita de pedaços do CPF, CNPJ, CEP ou nascimento. Cadastre uma vez; o robô da família abre sozinho.',
        'Bills and statements that arrive as PDF, Excel or ZIP with a password made from parts of a CPF, CNPJ, postcode (CEP) or birth date. Add them once; the family robot opens them by itself.',
        'Facturas y extractos que llegan en PDF, Excel o ZIP con una contraseña hecha con partes del CPF, CNPJ, código postal (CEP) o fecha de nacimiento. Regístralos una vez; el robot de la familia los abre solo.')) + '</p>' +
      '<div class="row">' + botaoAbrir('primary') + '</div>' +
      (l.length ? '<div class="pp-antigos" style="margin-top:10px"><p class="small"><b>' + esc(tr('Mudou de lugar:', 'Moved:', 'Cambió de lugar:')) + '</b> ' +
        esc(tr('estes você cadastrou antes e o robô continua usando. Para cadastrar ou mudar, use a tela nova.', 'you added these before and the robot still uses them. To add or change, use the new screen.', 'estos los registraste antes y el robot los sigue usando. Para registrar o cambiar, usa la pantalla nueva.')) + ' ' + botaoAbrir('') + '</p>' +
        '<ul class="pp-lista" style="margin:0;padding-left:16px">' + l.map(function (it) {
          return '<li class="small" data-id="' + esc(it.id) + '"><b>' + esc(it.rotulo) + '</b> · ' + esc(nomeTipo(it.tipo)) + ' <span class="mono pp-mask">' + esc(mascara(it)) + '</span></li>';
        }).join('') + '</ul></div>' : '') + '</div>';
  }

  MoneyModulos.registrar({
    id: 'pistas-pdf', versao: '1.1.0', colecoes: [COL],
    pontos: { 'config.todos': cartao },
    acoes: { 'pp-abrir': abrirTela }
  });
  window.PistasPdf = { lista: lista, mascara: mascara, abrir: abrirTela };
})();

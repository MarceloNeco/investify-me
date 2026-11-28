/* =====================================================================
   SENHAS DE ARQUIVOS  —  senhas-arquivos.js  (SolverSenhasArquivos 1.0.0, 28/Nov/2026)
   ---------------------------------------------------------------------
   POR QUE ESTE ARQUIVO EXISTE (pedido do dono, 28/Nov/2026)
   Contas e extratos chegam em PDF, Excel ou ZIP com senha feita de pedaços do CPF, do CNPJ, do CEP ou da data de
   nascimento. A família cadastra esses dados UMA vez, nesta tela comum, e o robô abre os arquivos sozinho.
   É a mesma tela em todos os apps (MoneyTRIO, OmniLifeONE…), com ou sem o módulo comum.

   O QUE A TELA FAZ
   - "Dados para abrir arquivos com senha": explicação curta, a lista mascarada ("Empresa Exemplo · CNPJ ···00"),
     "+ Adicionar" (rótulo, tipo em 1 toque, número) e Apagar com Desfazer (6 s; ao fechar a tela, apaga na hora).
   - Adicionar abre numa folha própria: [Cancelar] e [Salvar] fixos embaixo; Esc e o Voltar do celular = Cancelar;
     com algo digitado, pergunta antes de sair.
   - Só chefe ou responsável da família vê e cadastra; para os outros: "Só o responsável da família cadastra."
   - Nenhuma palavra técnica para a pessoa. O número inteiro nunca volta para a tela (o servidor só devolve os 2 últimos).

   O SERVIDOR (contrato do motor-intake, supabase/README.md): chamadas RPC com o login da própria pessoa
     intake_file_password_list(p_group) → [{id, label, kind, hint, created_at}]
     intake_file_password_add(p_group, p_label, p_kind, p_value) → {id, hint} (ou [{id, hint}])
     intake_file_password_delete(p_id) → true
     kind: cpf | cnpj | cep | birthdate. Erros com hint estável (intake.fp.invalid_cpf…), traduzidos aqui em PT, EN e ES.
     intake_file_password_values NUNCA é chamado por esta tela.

   USO
       SolverSenhasArquivos.configurar({
         grupo: function () { return idDaFamilia; },          // texto ou função
         cliente: { rpc: function (nome, args) { return Promise } },   // o erro leva .hint (ou o hint no texto)
         idioma: function () { return 'pt' | 'en' | 'es'; }    // opcional (senão: DGO.idioma, I18n.atual, <html lang>)
       });
       SolverSenhasArquivos.abrir();          // ou abrir({grupo, cliente}) para uma vez só
       DGO.senhasArquivos.abrir()             // o mesmo, quando a página tem o módulo comum

   ARQUIVO MASTER: mora no rootify-one e vai IGUAL para os apps (cópias: MoneyTRIO, OmniLifeONE). Não editar a cópia
   de um app; mudar aqui e copiar. Sem sintaxe moderna que quebre navegador velho.
   ===================================================================== */
(function (raiz) {
  'use strict';
  var VERSAO = '1.0.0', d = raiz.document, cfg = {}, atual = null;
  var TIPOS = ['cpf', 'cnpj', 'cep', 'birthdate'];

  function idioma() {
    try { if (cfg.idioma) { var x = cfg.idioma(); if (x) return x; } } catch (e) {}
    try { if (raiz.DGO && typeof raiz.DGO.idioma === 'function') return raiz.DGO.idioma(); } catch (e) {}
    if (raiz.I18n && raiz.I18n.atual) return raiz.I18n.atual;
    return (d.documentElement.getAttribute('lang') || 'pt').slice(0, 2).toLowerCase();
  }
  function tr(pt, en, es) { var l = idioma(); return l === 'en' ? en : l === 'es' ? (es || en) : pt; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function val(x) { return typeof x === 'function' ? x() : x; }
  function nomeTipo(k) { return { cpf: 'CPF', cnpj: 'CNPJ', cep: 'CEP', birthdate: tr('Data de nascimento', 'Date of birth', 'Fecha de nacimiento') }[k] || k; }
  function dica(k) {
    return { cpf: tr('123.456.789-09 ou só os números', '123.456.789-09 or digits only', '123.456.789-09 o solo los números'),
      cnpj: tr('11.222.333/0001-81 ou só os números', '11.222.333/0001-81 or digits only', '11.222.333/0001-81 o solo los números'),
      cep: '01000-000', birthdate: tr('15/03/1980', '15/03/1980 (day/month/year)', '15/03/1980 (día/mes/año)') }[k] || '';
  }
  var ERROS = {
    not_logged_in: ['Entre na sua conta para cadastrar.', 'Sign in to your account to add it.', 'Inicia sesión en tu cuenta para registrarlo.'],
    not_manager: ['Só o responsável da família cadastra.', 'Only the family guardian can add these.', 'Solo el responsable de la familia puede registrarlos.'],
    not_allowed: ['Você não tem permissão para isso nesta família.', 'You are not allowed to do this in this family.', 'No tienes permiso para esto en esta familia.'],
    not_found: ['Esse item não existe mais. A lista foi atualizada.', 'This item no longer exists. The list was refreshed.', 'Ese elemento ya no existe. La lista se actualizó.'],
    invalid_cpf: ['Esse CPF não confere. Veja se algum número ficou trocado.', 'This CPF does not check out. See if a digit is wrong.', 'Ese CPF no es válido. Revisa si algún número está cambiado.'],
    invalid_cnpj: ['Esse CNPJ não confere. Veja se algum número ficou trocado.', 'This CNPJ does not check out. See if a digit is wrong.', 'Ese CNPJ no es válido. Revisa si algún número está cambiado.'],
    invalid_cep: ['O CEP tem 8 números (ex.: 01000-000).', 'A CEP has 8 digits (e.g. 01000-000).', 'El CEP tiene 8 números (ej.: 01000-000).'],
    invalid_birthdate: ['Escreva a data como dia/mês/ano (ex.: 15/03/1980).', 'Write the date as day/month/year (e.g. 15/03/1980).', 'Escribe la fecha como día/mes/año (ej.: 15/03/1980).'],
    invalid_kind: ['Escolha o tipo: CPF, CNPJ, CEP ou data de nascimento.', 'Choose the type: CPF, CNPJ, CEP or date of birth.', 'Elige el tipo: CPF, CNPJ, CEP o fecha de nacimiento.'],
    duplicate: ['Esse dado já está na lista.', 'This one is already on the list.', 'Ese dato ya está en la lista.'],
    limit: ['A lista já tem 30 itens. Apague um para colocar outro.', 'The list already has 30 items. Delete one to add another.', 'La lista ya tiene 30 elementos. Borra uno para añadir otro.'],
    unavailable: ['Não deu agora. Confira a internet e tente de novo.', 'It did not work now. Check the internet and try again.', 'No se pudo ahora. Revisa la conexión e inténtalo de nuevo.']
  };
  function hintDe(e) { var h = (e && (e.hint || (e.details && e.details.hint))) || ''; if (!h) { var m = String(e && e.message || e || '').match(/intake\.fp\.([a-z_]+)/); h = m ? m[0] : ''; } return h; }
  function erroTxt(e) { var h = hintDe(e).replace(/^intake\.fp\./, ''); var t = ERROS[h] || ERROS.unavailable; return tr(t[0], t[1], t[2]); }

  function estilo() {
    if (d.getElementById('ssaCss')) return;
    var s = d.createElement('style'); s.id = 'ssaCss';
    s.textContent =
      'html.ssa-travada{overflow:hidden}' +
      '.ssa-fundo{position:fixed;inset:0;z-index:9992;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
      '.ssa{display:flex;flex-direction:column;background:#141b24;color:#e9eef3;width:min(640px,94vw);max-height:90vh;border-radius:16px;box-shadow:0 18px 50px rgba(0,0,0,.45);overflow:hidden}' +
      '.ssa-topo{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid rgba(255,255,255,.1)}' +
      '.ssa-topo h2{font-size:18px;margin:0;flex:1}.ssa-x{background:none;border:0;color:inherit;font-size:22px;min-width:44px;min-height:44px;cursor:pointer}' +
      '.ssa-editando .ssa-topo{background:#2f81f7;color:#fff;border:0}.ssa-selo{font-size:12px;font-weight:700;background:rgba(255,255,255,.3);border-radius:999px;padding:2px 10px}' +
      '.ssa-corpo{flex:1;overflow:auto;padding:16px;overscroll-behavior:contain}.ssa-corpo p{margin:0 0 12px;color:#b8c3ce}' +
      '.ssa-lista{list-style:none;margin:0 0 14px;padding:0}.ssa-lista li{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.08)}' +
      '.ssa-lista li span{flex:1;min-width:0;overflow-wrap:anywhere}.ssa-vazio{color:#8b98a5;font-style:italic}' +
      '.ssa-btn{min-height:44px;padding:0 16px;border-radius:10px;border:1px solid rgba(255,255,255,.2);background:#1f2935;color:inherit;font:inherit;font-weight:600;cursor:pointer}' +
      '.ssa-btn.pri{background:#2f81f7;border-color:#2f81f7;color:#fff}.ssa-btn:focus-visible,.ssa-chip:focus-visible,.ssa input:focus-visible{outline:3px solid #8cc4ff;outline-offset:2px}' +
      '.ssa label{display:block;margin:0 0 14px}.ssa label b{display:block;font-size:14px;margin-bottom:6px}' +
      '.ssa input{width:100%;box-sizing:border-box;min-height:44px;font-size:16px;padding:8px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:#0e141b;color:inherit}' +
      '.ssa-chips{display:flex;flex-wrap:wrap;gap:8px}.ssa-chip{min-height:44px;padding:0 14px;border-radius:999px;border:1px solid rgba(255,255,255,.25);background:#1f2935;color:inherit;font:inherit;cursor:pointer}' +
      '.ssa-chip[aria-pressed="true"]{background:#2f81f7;border-color:#2f81f7;color:#fff}' +
      '.ssa-erro{color:#ff9b8f;margin:0 0 12px;min-height:1.5em}.ssa-pe{display:flex;gap:10px;justify-content:flex-end;padding:12px 16px calc(12px + env(safe-area-inset-bottom,0px));border-top:1px solid rgba(255,255,255,.1)}' +
      '.ssa-pe .ssa-btn{min-width:120px}.ssa-aviso{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9993;background:#e9eef3;color:#141b24;border-radius:12px;padding:8px 8px 8px 16px;display:flex;gap:12px;align-items:center;box-shadow:0 8px 24px rgba(0,0,0,.35);max-width:94vw}' +
      '@media (max-width:700px){.ssa-fundo{align-items:stretch}.ssa{width:100vw;max-height:none;height:100%;border-radius:0}.ssa-pe .ssa-btn{flex:1;min-width:0}}';
    d.head.appendChild(s);
  }

  /* ---------- a tela ---------- */
  function abrir(op) {
    op = op || {};
    if (atual) fechar();
    estilo();
    var a = atual = { grupo: val(op.grupo || cfg.grupo), cliente: val(op.cliente || cfg.cliente), itens: [], apagando: null, folha: false,
      antes: d.activeElement, el: d.createElement('div') };
    a.el.className = 'ssa-fundo'; a.el.id = 'senhasArquivos';
    d.body.appendChild(a.el); d.documentElement.classList.add('ssa-travada');
    a.tecla = function (e) { if (e.key === 'Escape') { e.preventDefault(); voltar(); } };
    d.addEventListener('keydown', a.tecla, true);
    try { raiz.history.pushState({ ssa: 1 }, ''); a.empurrou = 1; } catch (e) {}
    a.pop = function () { if (atual !== a) return; a.empurrou = Math.max(0, (a.empurrou || 0) - 1); voltar(true); };
    raiz.addEventListener('popstate', a.pop);
    a.el.addEventListener('click', function (e) { if (e.target === a.el) voltar(); });
    carregar();
    return a.el;
  }
  function moldura(corpo, pe, editando, titulo) {
    var a = atual;
    a.el.innerHTML = '<div class="ssa' + (editando ? ' ssa-editando' : '') + '" role="dialog" aria-modal="true" aria-labelledby="ssaTit">' +
      '<div class="ssa-topo">' + (editando ? '<span class="ssa-selo">✏️ ' + esc(tr('Editando', 'Editing', 'Editando')) + '</span>' : '') +
      '<h2 id="ssaTit">' + esc(titulo) + '</h2>' + (editando ? '' : '<button type="button" class="ssa-x" data-ssa="fechar" aria-label="' + esc(tr('Fechar', 'Close', 'Cerrar')) + '">✕</button>') + '</div>' +
      '<div class="ssa-corpo">' + corpo + '</div>' + (pe ? '<div class="ssa-pe">' + pe + '</div>' : '') + '</div>';
    [].forEach.call(a.el.querySelectorAll('[data-ssa]'), function (b) { b.addEventListener('click', function () { acao(b.getAttribute('data-ssa'), b); }); });
  }
  var TITULO = function () { return tr('Dados para abrir arquivos com senha', 'Details to open password-protected files', 'Datos para abrir archivos con contraseña'); };
  var EXPLICA = function () { return tr('Algumas contas e extratos chegam em PDF, Excel ou ZIP com senha feita de pedaços do CPF, do CNPJ, do CEP ou da data de nascimento. Cadastre uma vez e o app abre sozinho.',
    'Some bills and statements arrive as PDF, Excel or ZIP files with a password made from parts of the CPF, CNPJ, CEP (postcode) or date of birth. Add them once and the app opens the files by itself.',
    'Algunas facturas y extractos llegan en PDF, Excel o ZIP con una contraseña hecha con partes del CPF, del CNPJ, del CEP (código postal) o de la fecha de nacimiento. Regístralos una vez y la app los abre sola.'); };

  function carregar() {
    var a = atual;
    moldura('<p>' + esc(EXPLICA()) + '</p><p class="ssa-vazio">' + esc(tr('Carregando…', 'Loading…', 'Cargando…')) + '</p>', '', false, TITULO());
    if (!a.cliente || !a.grupo) return semAcesso(tr('Entre na sua conta e na família para cadastrar.', 'Sign in to your account and family to add these.', 'Inicia sesión en tu cuenta y en la familia para registrarlos.'));
    Promise.resolve().then(function () { return a.cliente.rpc('intake_file_password_list', { p_group: a.grupo }); }).then(function (r) {
      if (atual !== a) return; a.itens = Array.isArray(r) ? r : []; lista();
    }, function (e) {
      if (atual !== a) return; var h = hintDe(e);
      semAcesso(/not_manager|not_allowed/.test(h) ? tr('Só o responsável da família cadastra.', 'Only the family guardian can add these.', 'Solo el responsable de la familia puede registrarlos.') : erroTxt(e));
    });
  }
  function semAcesso(txt) { moldura('<p>' + esc(EXPLICA()) + '</p><p class="ssa-msg"><b>' + esc(txt) + '</b></p>', '', false, TITULO()); }
  function rotulo(it) { return (it.label ? it.label + ' · ' : '') + nomeTipo(it.kind) + ' ···' + (it.hint || ''); }
  function lista() {
    var a = atual, vis = a.itens.filter(function (it) { return !a.apagando || it.id !== a.apagando.id; });
    moldura('<p>' + esc(EXPLICA()) + '</p>' +
      (vis.length ? '<ul class="ssa-lista">' + vis.map(function (it) {
        return '<li><span>' + esc(rotulo(it)) + '</span><button type="button" class="ssa-btn" data-ssa="apagar" data-id="' + esc(it.id) + '">' + esc(tr('Apagar', 'Delete', 'Borrar')) + '</button></li>'; }).join('') + '</ul>'
        : '<p class="ssa-vazio">' + esc(tr('Nada cadastrado ainda.', 'Nothing added yet.', 'Nada registrado todavía.')) + '</p>') +
      '<button type="button" class="ssa-btn pri" data-ssa="novo">+ ' + esc(tr('Adicionar', 'Add', 'Añadir')) + '</button>', '', false, TITULO());
  }

  /* ---------- adicionar (folha própria) ---------- */
  function novo() {
    var a = atual; a.folha = true; a.tipo = '';
    try { raiz.history.pushState({ ssa: 2 }, ''); a.empurrou = (a.empurrou || 0) + 1; } catch (e) {}
    moldura('<label><b>' + esc(tr('Nome para você reconhecer (opcional)', 'A name so you recognise it (optional)', 'Un nombre para reconocerlo (opcional)')) + '</b>' +
      '<input id="ssaRotulo" maxlength="60" autocomplete="off" placeholder="' + esc(tr('ex.: Empresa da conta de luz', 'e.g. Electricity bill company', 'ej.: Empresa de la factura de luz')) + '"></label>' +
      '<div style="margin:0 0 14px"><b style="display:block;font-size:14px;margin-bottom:6px">' + esc(tr('Tipo', 'Type', 'Tipo')) + '</b><div class="ssa-chips" role="group">' +
      TIPOS.map(function (k) { return '<button type="button" class="ssa-chip" aria-pressed="false" data-ssa="tipo" data-tipo="' + k + '">' + esc(nomeTipo(k)) + '</button>'; }).join('') + '</div></div>' +
      '<label><b>' + esc(tr('Número', 'Number', 'Número')) + '</b><input id="ssaValor" maxlength="20" autocomplete="off" inputmode="numeric"></label>' +
      '<p class="ssa-erro" id="ssaErro" role="alert"></p>',
      '<button type="button" class="ssa-btn" data-ssa="cancelar">' + esc(tr('Cancelar', 'Cancel', 'Cancelar')) + '</button>' +
      '<button type="button" class="ssa-btn pri" data-ssa="salvar">' + esc(tr('Salvar', 'Save', 'Guardar')) + '</button>', true, tr('Adicionar', 'Add', 'Añadir'));
    setTimeout(function () { var i = d.getElementById('ssaRotulo'); if (i) i.focus(); }, 30);
  }
  function digitou() { return !!((d.getElementById('ssaRotulo') || {}).value || (d.getElementById('ssaValor') || {}).value); }
  function sairDaFolha(doVoltar) {
    var a = atual; a.folha = false;
    if (!doVoltar && a.empurrou > 1) { a.ignora = 1; try { raiz.history.back(); } catch (e) {} }
    lista();
  }
  function salvar() {
    var a = atual, er = d.getElementById('ssaErro'), v = (d.getElementById('ssaValor') || {}).value || '', r = (d.getElementById('ssaRotulo') || {}).value || '';
    if (!a.tipo) { er.textContent = erroTxt({ hint: 'intake.fp.invalid_kind' }); return; }
    if (!String(v).trim()) { er.textContent = tr('Escreva o número.', 'Type the number.', 'Escribe el número.'); return; }
    er.textContent = tr('Guardando…', 'Saving…', 'Guardando…');
    Promise.resolve().then(function () { return a.cliente.rpc('intake_file_password_add', { p_group: a.grupo, p_label: r.trim().slice(0, 60), p_kind: a.tipo, p_value: String(v).trim() }); }).then(function (res) {
      if (atual !== a) return; var x = Array.isArray(res) ? res[0] : res;
      a.itens.push({ id: x && x.id, label: r.trim().slice(0, 60), kind: a.tipo, hint: x && x.hint, created_at: new Date().toISOString() });
      sairDaFolha(); avisar(tr('Guardado. O app passa a usar para abrir os arquivos.', 'Saved. The app will use it to open the files.', 'Guardado. La app lo usará para abrir los archivos.'));
    }, function (e) { if (atual === a && er.isConnected) er.textContent = erroTxt(e); });
  }

  /* ---------- apagar com Desfazer ---------- */
  function avisar(txt, desfazer) {
    var v = d.getElementById('ssaAviso'); if (v) v.remove();
    v = d.createElement('div'); v.className = 'ssa-aviso'; v.id = 'ssaAviso'; v.setAttribute('role', 'status');
    v.innerHTML = '<span>' + esc(txt) + '</span>' + (desfazer ? '<button type="button" class="ssa-btn pri" id="ssaDesfazer">' + esc(tr('Desfazer', 'Undo', 'Deshacer')) + '</button>' : '');
    d.body.appendChild(v);
    if (desfazer) d.getElementById('ssaDesfazer').onclick = function () { v.remove(); desfazer(); };
    clearTimeout(avisar.t); avisar.t = setTimeout(function () { if (v.isConnected) v.remove(); }, 6000);
  }
  function apagarDeVez(a) {
    var p = a.apagando; if (!p) return; a.apagando = null; clearTimeout(p.t);
    Promise.resolve().then(function () { return a.cliente.rpc('intake_file_password_delete', { p_id: p.id }); }).then(function () {
      a.itens = a.itens.filter(function (it) { return it.id !== p.id; });
    }, function (e) {
      if (/not_found/.test(hintDe(e))) { a.itens = a.itens.filter(function (it) { return it.id !== p.id; }); return; }
      avisar(erroTxt(e)); if (atual === a && !a.folha) lista();
    });
  }
  function apagar(id) {
    var a = atual; if (a.apagando) apagarDeVez(a);
    var it = a.itens.filter(function (x) { return x.id === id; })[0]; if (!it) return;
    a.apagando = { id: id, t: setTimeout(function () { apagarDeVez(a); if (atual === a && !a.folha) lista(); }, 6000) };
    lista();
    avisar(tr('Apagado: ', 'Deleted: ', 'Borrado: ') + rotulo(it), function () { if (a.apagando && a.apagando.id === id) { clearTimeout(a.apagando.t); a.apagando = null; } if (atual === a && !a.folha) lista(); });
  }

  /* ---------- saídas ---------- */
  function acao(q, b) {
    var a = atual; if (!a) return;
    if (q === 'fechar') return fechar();
    if (q === 'novo') return novo();
    if (q === 'apagar') return apagar(b.getAttribute('data-id'));
    if (q === 'cancelar') return voltar();
    if (q === 'salvar') return salvar();
    if (q === 'tipo') {
      a.tipo = b.getAttribute('data-tipo');
      [].forEach.call(a.el.querySelectorAll('.ssa-chip'), function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); });
      var i = d.getElementById('ssaValor'); i.placeholder = dica(a.tipo); i.inputMode = a.tipo === 'cnpj' ? 'text' : 'numeric'; i.focus();
    }
  }
  function voltar(doVoltar) {
    var a = atual; if (!a) return;
    if (a.ignora && doVoltar) { a.ignora = 0; return; }
    if (a.folha) {
      if (digitou() && !raiz.confirm(tr('Sair sem salvar? O que você digitou se perde.', 'Leave without saving? What you typed will be lost.', '¿Salir sin guardar? Lo que escribiste se pierde.'))) {
        if (doVoltar) { try { raiz.history.pushState({ ssa: 2 }, ''); a.empurrou++; } catch (e) {} }
        return;
      }
      return sairDaFolha(doVoltar);
    }
    fechar(doVoltar);
  }
  function fechar(doVoltar) {
    var a = atual; if (!a) return;
    apagarDeVez(a);
    atual = null;
    d.removeEventListener('keydown', a.tecla, true); raiz.removeEventListener('popstate', a.pop);
    a.el.remove(); d.documentElement.classList.remove('ssa-travada');
    var v = d.getElementById('ssaAviso'); if (v && !/Apagad|Deleted|Borrad/.test(v.textContent)) v.remove();
    if (!doVoltar && a.empurrou > 0) { try { raiz.history.go(-a.empurrou); } catch (e) {} }
    if (a.antes && a.antes.focus && a.antes.isConnected) try { a.antes.focus({ preventScroll: true }); } catch (e) {}
  }

  var API = {
    versao: VERSAO,
    configurar: function (o) { o = o || {}; for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) cfg[k] = o[k]; return API; },
    abrir: abrir, fechar: function () { fechar(); }, aberta: function () { return !!atual; },
    _erroTxt: erroTxt
  };
  raiz.SolverSenhasArquivos = API;
  if (raiz.DGO) raiz.DGO.senhasArquivos = API;
  /* o módulo comum pode carregar depois: liga o apelido quando o DGO aparecer */
  if (!raiz.DGO && d && d.addEventListener) d.addEventListener('DOMContentLoaded', function () { if (raiz.DGO && !raiz.DGO.senhasArquivos) raiz.DGO.senhasArquivos = API; });
})(typeof window !== 'undefined' ? window : this);

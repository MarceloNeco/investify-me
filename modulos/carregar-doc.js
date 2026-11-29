/* =====================================================================
   modulos/carregar-doc.js — "📎 Carregar arquivos e fotos": UM botão nos 3 apps (3.140; 3.151)        1.1.1 · 29/Nov/2026
   ---------------------------------------------------------------------
   O QUE FAZ (feedback do dono: 5 botões espalhados no topo — "Patrimônio sem liquidez", "Ler extrato do FGTS (PDF)", "Colar texto",
   "Foto ou print", "Importar posições (JSON)"; e "nenhum usuário normal tem JSON")
     · "📎 Carregar documento": numa janela só, arquivo (PDF, planilha, OFX, CSV, XML, ZIP), foto ou print, ou colar texto; o ⓘ diz o
       que o app entende (extrato de corretora, informe de rendimentos, declaração do IR, extrato do FGTS, extrato bancário, contrato
       ou escritura de imóvel). Depois, o "O que é isto?" de sempre (modulos/partilha.js), com o palpite pelo nome e pelo texto.
       O arquivo .json de posições ainda é aceito aqui (sem botão próprio).
     · "🏠 Imóveis, carro e outros bens": o cadastro guiado (modulos/bens.js).
     · Tudo no aparelho, sem IA.
     · 1.1.0 (3.151, pedido do dono: um botão só, igual nos 3 apps): "📎 Carregar arquivos e fotos" com o "?" curto ao lado; a
       janela aceita escolher arquivos (qualquer um), tirar foto, colar (imagem ou texto da área de transferência; Ctrl+V no
       computador, "Colar" no celular) e arrastar e soltar; tudo vai para o mesmo funil (modulos/partilha.js: "O que é isto?").
       Substitui, nas telas: Escanear / Importar arquivo / Foto de nota ou recibo / Colar print (Lançamentos), Carregar documento
       e Importar declaração do IR (Carteira), Importar PDF (Declarações), Ler comprovante / Ler documentos (Documentos do IR).
     · 1.1.1 (3.151): o "?" com fundo sólido (legível sobre o fundo animado); botao(extra, chave, chaveCaixa) — o segundo lugar do
       mapa do AssistONE (ex.: "importar-extrato", que agora mora no mesmo botão de Lançamentos) fica na caixa do botão.
   API (window.CarregarDoc)
     abrir() · receber(arquivos) · colar() · botao(classe?) → html do botão único · botoes() → o botão e "Imóveis, carro…" (Carteira) · ajuda()
   PONTOS QUE USA
     investify.carteira.topo · ações cd-*
   ===================================================================== */
(function () {
  'use strict';
  function pt() { return typeof I18n === 'undefined' || I18n.atual === 'pt'; }
  function tr(a, b, c) { return pt() ? a : (c != null && I18n.atual === 'es' ? c : b); }
  /* 1.1.0 (3.151, dono): UM botão só nos 3 apps; o "?" curto, sem lista de extensões */
  function ajuda() {
    return tr('Carregue aqui qualquer documento financeiro, em foto, PDF ou arquivo. Ex.: notas fiscais, canhotos de maquininha, boletos, faturas, extratos (conta e investimentos), declaração do IR, contratos, apólices, ordens de serviço, e-mails.',
      'Upload any financial document here, as a photo, PDF or file. E.g.: invoices, card machine slips, bank slips, card bills, statements (bank and investments), tax return, contracts, insurance policies, service orders, e-mails.',
      'Sube aquí cualquier documento financiero, en foto, PDF o archivo. P. ej.: facturas, tiques de datáfono, boletos, facturas de tarjeta, extractos (cuenta e inversiones), declaración de la renta, contratos, pólizas, órdenes de servicio, correos.');
  }
  function rotulo() { return tr('Carregar arquivos e fotos', 'Upload files and photos', 'Subir archivos y fotos'); }
  var aberto = false;

  var API = {
    ajuda: ajuda,
    /* o botão único (e o "?" ao lado), igual em todo lugar */
    botao: function (extra, ajudaChave, ajudaCaixa) {   /* ajudaChave: o lugar do mapa do AssistONE naquela tela (o mapa é da ASSISTONE); ajudaCaixa: um segundo lugar que agora mora no mesmo botão */
      return '<span class="cd-um"' + (ajudaCaixa ? ' data-ajuda="' + ajudaCaixa + '"' : '') + '><button type="button" class="btn sm' + (extra ? ' ' + extra : '') + '" data-acao="cd-abrir" data-ajuda="' + (ajudaChave || 'carregar-documento') + '">📎 ' + esc(rotulo()) + '</button>' +
        '<button type="button" class="info-dot cd-q" data-acao="cd-ajuda" aria-label="' + esc(tr('O que posso carregar?', 'What can I upload?', '¿Qué puedo subir?')) + '" aria-expanded="false">?</button>' +
        '<span class="cd-q-txt tiny muted" hidden>' + esc(ajuda()) + '</span></span>';
    },
    botoes: function () {
      return '<div class="row cd-acoes" style="gap:8px;margin:0 0 12px;justify-content:flex-end;flex-wrap:wrap;align-items:center">' + API.botao() +
        '<button class="btn sm" data-acao="bens-novo" data-ajuda="bens">🏠 ' + esc(tr('Imóveis, carro e outros bens', 'Property, car and other assets', 'Inmuebles, coche y otros bienes')) + '</button></div>';
    },
    abrir: function () {
      $('#genTitle').textContent = '📎 ' + rotulo();
      $('#genBody').innerHTML = Verter.html('<p class="small cd-ajuda-txt">' + esc(ajuda()) + '</p>' +
        '<div class="cd-solta" tabindex="0" aria-label="' + esc(tr('Área para soltar ou colar', 'Area to drop or paste', 'Zona para soltar o pegar')) + '">' +
          esc(tr('Arraste os arquivos para cá, ou cole (Ctrl+V) uma imagem ou um texto copiado.', 'Drag the files here, or paste (Ctrl+V) a copied image or text.', 'Arrastra los archivos aquí, o pega (Ctrl+V) una imagen o un texto copiado.')) + '</div>' +
        '<div class="cd-escolhas">' +
        '<button type="button" class="btn primary" data-acao="cd-arquivo">📁 ' + esc(tr('Escolher arquivos', 'Choose files', 'Elegir archivos')) + '</button>' +
        '<button type="button" class="btn" data-acao="cd-foto">📷 ' + esc(tr('Tirar foto', 'Take a photo', 'Hacer una foto')) + '</button>' +
        '<button type="button" class="btn" data-acao="cd-colar">📋 ' + esc(tr('Colar', 'Paste', 'Pegar')) + '</button></div>' +
        '<p class="tiny muted">' + esc(tr('Tudo é lido aqui no aparelho, sem IA. Depois de escolher, o app diz o que parece ser e leva ao lugar certo.', 'Everything is read here on the device, no AI. After you choose, the app says what it looks like and takes it to the right place.', 'Todo se lee aquí en el dispositivo, sin IA. Después de elegir, la app dice qué parece y lo lleva al lugar correcto.')) + '</p>');
      abrir('genModal'); aberto = true;
    },
    escolher: function (accept, captura) {
      var i = document.createElement('input'); i.type = 'file'; if (accept) i.accept = accept; i.multiple = true; i.style.display = 'none';
      if (captura) i.setAttribute('capture', 'environment');
      i.addEventListener('change', function () { var l = Array.from(i.files || []); if (i.parentNode) i.parentNode.removeChild(i); if (l.length) API.receber(l); });
      document.body.appendChild(i); i.click();
    },
    /* 1.1.0: a área de transferência — imagem copiada ou texto copiado (vira um arquivo de texto) */
    colar: async function () {
      var fs = [];
      try {
        if (navigator.clipboard && navigator.clipboard.read) {
          var its = await navigator.clipboard.read();
          for (var i = 0; i < its.length; i++) { var tp = its[i].types.find(function (x) { return /^image\//.test(x); }); if (tp) fs.push(new File([await its[i].getType(tp)], 'colado.png', { type: tp })); }
        }
        if (!fs.length && navigator.clipboard && navigator.clipboard.readText) { var t = await navigator.clipboard.readText(); if (t && t.trim()) fs.push(new File([t], 'colado.txt', { type: 'text/plain' })); }
      } catch (e) { /* o navegador não deixou ler a área de transferência */ }
      if (fs.length) return API.receber(fs);
      toast(tr('Não achei nada copiado. No computador, use Ctrl+V nesta janela; no celular, toque e segure na área acima e escolha "Colar".', 'Nothing copied found. On a computer, press Ctrl+V in this window; on a phone, tap and hold the area above and choose "Paste".', 'No encontré nada copiado. En el ordenador, pulsa Ctrl+V en esta ventana; en el móvil, mantén pulsada la zona de arriba y elige "Pegar".'), 'warn');
    },
    receber: function (arquivos) {
      arquivos = [].slice.call(arquivos || []); if (!arquivos.length) return;
      fechar('genModal'); aberto = false;
      var json = arquivos.filter(function (f) { return /\.json$/i.test(f.name || '') || f.type === 'application/json'; });
      if (json.length && json.length === arquivos.length && window.ImportarPosicoes && ImportarPosicoes.deArquivo) return ImportarPosicoes.deArquivo(json[0]);
      if (window.Partilha) return Partilha.perguntar(arquivos);
    }
  };
  /* com a janela aberta: Ctrl+V (imagem, arquivo ou texto) e arrastar e soltar */
  function aberta() { var m = document.getElementById('genModal'); return aberto && m && !m.classList.contains('hidden') && !!document.querySelector('#genBody .cd-solta'); }
  document.addEventListener('paste', function (ev) {
    if (!aberta()) return;
    var cd = ev.clipboardData, fs = [].slice.call((cd && cd.files) || []);
    if (!fs.length && cd) { var t = cd.getData('text/plain'); if (t && t.trim()) fs = [new File([t], 'colado.txt', { type: 'text/plain' })]; }
    if (!fs.length) return;
    ev.preventDefault(); ev.stopImmediatePropagation(); API.receber(fs);
  }, true);
  document.addEventListener('dragover', function (ev) { if (aberta() && ev.target.closest && ev.target.closest('.cd-solta')) { ev.preventDefault(); ev.target.closest('.cd-solta').classList.add('cd-sobre'); } });
  document.addEventListener('dragleave', function (ev) { var z = ev.target.closest && ev.target.closest('.cd-solta'); if (z) z.classList.remove('cd-sobre'); });
  document.addEventListener('drop', function (ev) { if (!aberta() || !(ev.target.closest && ev.target.closest('.cd-solta'))) return; ev.preventDefault(); var fs = [].slice.call((ev.dataTransfer && ev.dataTransfer.files) || []); if (fs.length) API.receber(fs); });

  MoneyModulos.registrar({
    id: 'carregar-doc',
    versao: '1.1.0',
    pontos: { 'investify.carteira.topo': function () { return API.botoes(); } },
    acoes: {
      'cd-abrir': function () { API.abrir(); },
      'cd-arquivo': function () { API.escolher('', false); },   /* 1.1.0: qualquer arquivo; o funil decide o que é */
      'cd-foto': function () { API.escolher('image/*', true); },
      'cd-colar': function () { API.colar(); },
      'cd-ajuda': function (el) { var t = el.parentNode && el.parentNode.querySelector('.cd-q-txt'); if (!t) return; t.hidden = !t.hidden; el.setAttribute('aria-expanded', String(!t.hidden)); }
    }
  });
  window.CarregarDoc = API;
})();

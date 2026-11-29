/* =====================================================================
   modulos/irpf-dec.js — o arquivo .DEC da declaração do IR, lido no app (3.146)        1.0.3 · 29/Nov/2026
   ---------------------------------------------------------------------
   O QUE FAZ (pedido do dono e do chat principal, 28/Nov/2026)
     · Porta para JS do leitor do robô (financas-robo, leitores/irpf.py): AS MESMAS posições e A MESMA saída
       declaracao{exercicio, ano, total_bens, soma_confere, bens[], pagamentos[], rendimentos[], dependentes[]}.
       O .DEC é texto de largura fixa (latin-1), uma linha por registro; os 2 primeiros caracteres dizem o tipo:
       27 bens e direitos · 26 pagamentos · 25 dependentes · 21 rendimentos de PJ · 84/86/88 isentos e exclusivos · 20 totais.
       NENHUM CPF sai daqui: o do declarante e o dos dependentes não são lidos; o de profissional fica só com os 2 últimos
       dígitos; número com cara de CPF dentro de texto livre vira "***".
     · paraApp(dec) → a declaração no formato do leitor de PDF (Tax.lerDeclaracao): itensBens {grupo, codigo, desc, antes,
       depois, local, cnpj, ticker, qtd, tipoBem, deDependente}, pagamentos, fontes, isentos, exclusivos, dependentesNomes.
       O .DEC não diz o código do bem dentro do grupo: ele é deduzido do grupo, do ticker e da descrição (só serve para a
       prévia de modulos/declaracao-escolhas.js saber o que é ação, ETF, fundo, conta ou renda fixa).
     · Os dois caminhos caem na MESMA prévia (abrirDeclaracao): o arquivo escolhido à mão em FiscalONE → "Importar
       declaração" (importarDeclaracao, index.html) e o comprovante do robô com ficha.declaracao (modulos/comprovantes.js
       guarda a ficha; aqui: o item do 📥 "Chegou a sua declaração do IR <exercício>").
     · 1.0.1 (3.148): o item do 📥 aparece enquanto a declaração do robô não foi salva (pelo robô ou pelo .DEC à mão do mesmo
       exercício), em qualquer estado: o pacote que chegou numa versão antiga e foi tocado lá ("Guardar só", "Não é meu") volta.
   API (window.IrpfDec)
     eh(texto) · ler(texto) → declaracao · paraApp(declaracao) → d · resumo(declaracao) · doRobo() → comprovantes com declaração
   PONTOS QUE USA
     inbox.grupos ('comprovantes') · ação ird-ver
   ===================================================================== */
(function () {
  'use strict';
  var CPF_TEXTO = /\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g;
  var GRUPOS = { '01': 'Imóveis', '02': 'Veículos', '03': 'Participações societárias', '04': 'Aplicações e investimentos',
    '05': 'Créditos', '06': 'Depósitos à vista e dinheiro', '07': 'Fundos', '08': 'Criptoativos', '99': 'Outros' };
  function pt() { return typeof I18n === 'undefined' || I18n.atual === 'pt'; }
  function tr(a, b, c) { return pt() ? a : (c != null && I18n.atual === 'es' ? c : b); }
  function dig(s) { return /^\d+$/.test(s); }

  /* _v: inteiro em centavos → reais (None se não for número) */
  function v(t) { return /^\s*[+-]?\d+\s*$/.test(t || '') ? parseInt(t, 10) / 100 : null; }
  function limpo(t) { return String(t || '').replace(/\s+/g, ' ').trim().replace(CPF_TEXTO, '***'); }
  function titulo(t) { return String(t || '').toLowerCase().replace(/(^|[^a-zà-ÿ])([a-zà-ÿ])/g, function (x, a, b) { return a + b.toUpperCase(); }); }
  function linhas(texto) { return String(texto || '').split(/\r\n|\r|\n/); }

  function eh(texto) {
    var t = String(texto || '');
    return t.slice(0, 4) === 'IRPF' && linhas(t).slice(0, 400).some(function (l) { return l.slice(0, 2) === '27'; });
  }
  function qtde(desc) {
    var m = /QTDE\.?\s*([\d.]*\d(?:,\d+)?)/i.exec(desc);
    return m ? parseFloat(m[1].replace(/\./g, '').replace(',', '.')) : null;
  }
  function bem(l) {
    var desc = l.slice(19, 531).trim();
    var vAnt = v(l.slice(531, 544)), vAtual = v(l.slice(544, 557));
    var titular = l.length > 1100 ? l.slice(1088, 1089) : '';
    var grupo = l.length > 1102 && dig(l.slice(1100, 1102)) ? l.slice(1100, 1102) : '';
    var tick = l.length > 1160 ? /^0{12}1([A-Z0-9.]{1,8})\s/.exec(l.slice(1131, 1160)) : null;
    var c14 = l.slice(1041, 1055), cnpj = l.length > 1055 && dig(c14) && c14.replace(/0/g, '') ? c14 : '';
    var b = { descricao: limpo(desc), valor_ano_anterior: vAnt, valor: vAtual, pais: l.slice(16, 19),
      exterior: l.slice(16, 19) !== '105', grupo: grupo, grupo_nome: GRUPOS[grupo] || '',
      de_dependente: titular === 'D', ticker: tick ? tick[1] : '', cnpj_instituicao: cnpj,
      quantidade: qtde(desc), encerrado: !vAtual };
    var banco = l.length > 1088 ? l.slice(1085, 1088) : '';
    if ((titular === 'T' || titular === 'D') && banco.replace(/0/g, '')) b.banco = banco;
    var fipe = /FIPE\s*(\d{6}-?\d)/i.exec(desc);
    if (fipe) b.fipe = fipe[1];
    if (/^(AP|APTO|APARTAMENTO|CASA|TERRENO|IM[OÓ]VEL|SALA|LOJA)\b/i.test(desc) || grupo === '01') {
      b.tipo_bem = 'imovel';
      var resto = l.slice(557);
      var end = /(RUA|AVENIDA|AV\.?|ALAMEDA|TRAVESSA|ESTRADA|RODOVIA|PRA[CÇ]A)\s+[A-Z0-9 .ÁÉÍÓÚÂÊÔÃÕÇ]{3,40}?\s{2,}(\d{1,6})/i.exec(resto);
      if (end) b.endereco = end[0].slice(0, end[0].length - end[2].length).replace(/\s+/g, ' ').trim() + ', ' + end[2];
      var uf = /\b(\d{8})\s([A-Z]{2})(\d{4})([A-Z][A-Z ]{2,39}?)\s{2,}/.exec(resto);
      if (uf) { b.cep = uf[1]; b.uf = uf[2]; b.cidade = titulo(uf[4].trim()); }
    } else if (fipe || grupo === '02') b.tipo_bem = 'veiculo';
    else if (['03', '04', '07', '08'].indexOf(grupo) >= 0 || tick) b.tipo_bem = 'investimento';
    else if (grupo === '06') b.tipo_bem = 'conta';
    else b.tipo_bem = 'outro';
    var m = /SALDO DEVEDOR[^0-9R]*(?:\d{4}\s*)?R\$\s*([\d.]+,\d{2})(?:(?:\s*\/\s*\d{4}\s*R\$\s*([\d.]+,\d{2}))*)/i.exec(desc);
    if (m) { var ult = m[0].match(/R\$\s*([\d.]+,\d{2})/g) || []; b.saldo_devedor_texto = ult.length ? ult[ult.length - 1].replace(/^R\$\s*/, '') : null; }
    return b;
  }

  /* {exercicio, ano, total_bens, bens[], pagamentos[], rendimentos[], dependentes[], soma_confere} sem nenhum CPF */
  function ler(texto) {
    var ls = linhas(texto), cab = ls[0] || '';
    var exercicio = cab.slice(0, 4) === 'IRPF' ? cab.slice(8, 12) : '';
    var out = { exercicio: exercicio, ano: dig(exercicio) ? String(Number(exercicio) - 1) : '', bens: [], pagamentos: [], rendimentos: [], dependentes: [] };
    ls.forEach(function (l) {
      var tipo = l.slice(0, 2);
      if (tipo === '27' && l.length > 557) out.bens.push(bem(l));
      else if (tipo === '26') {
        var doc = l.slice(20, 34).trim(), m = /^(.+?)\s{2,}(\d{13})/.exec(l.slice(34));
        if (!m) return;
        var resto = l.slice(34 + m[0].length), flag = /^\d{26}(\d)([TD])/.exec(resto);
        out.pagamentos.push({ codigo: l.slice(13, 15), nome: m[1].trim(), valor: v(m[2]),
          cnpj: doc.length === 14 ? doc : '', cpf_final: doc.length === 11 ? doc.slice(-2) : '',
          de_dependente: !!(flag && flag[2] === 'D'),
          descricao: limpo(resto.slice(flag ? flag[0].length : 0).slice(0, 500)) });
      } else if (tipo === '21') {
        out.rendimentos.push({ tipo: 'tributavel_pj', cnpj: l.slice(13, 27), fonte: l.slice(27, 87).trim(),
          valor: v(l.slice(87, 100)), previdencia_oficial: v(l.slice(100, 113)), ir_retido: v(l.slice(113, 126)) });
      } else if (tipo === '84' || tipo === '86' || tipo === '88') {
        out.rendimentos.push({ tipo: { '84': 'isento', '86': 'isento', '88': 'exclusivo_fonte' }[tipo],
          codigo: l.slice(25, 29), cnpj: l.slice(29, 43), fonte: l.slice(43, 103).trim(),
          valor: v(l.slice(103, 116)), de_dependente: l.slice(13, 14) === 'D' });
      } else if (tipo === '25') {
        var nasc = l.slice(80, 88);
        out.dependentes.push({ nome: titulo(l.slice(20, 80).trim()), relacao: l.slice(18, 20),
          nascimento: /^\d{8}$/.test(nasc) ? nasc.slice(4) + '-' + nasc.slice(2, 4) + '-' + nasc.slice(0, 2) : '' });
      }
    });
    var soma = Math.round(out.bens.reduce(function (s, b) { return s + (b.valor || 0); }, 0) * 100) / 100;
    out.total_bens = soma;
    var t20 = ls.find(function (l) { return l.slice(0, 2) === '20'; }) || '';
    var c13 = String(Math.round(soma * 100)); while (c13.length < 13) c13 = '0' + c13;
    out.soma_confere = t20 ? t20.indexOf(c13) >= 0 : null;
    return out;
  }
  function resumo(d) {
    var ativos = d.bens.filter(function (b) { return !b.encerrado; });
    return tr('declaração IRPF ', 'IRPF return ', 'declaración IRPF ') + d.exercicio + ': ' + d.bens.length + tr(' bens (', ' assets (', ' bienes (') + ativos.length +
      tr(' com valor), total ', ' with value), total ', ' con valor), total ') + (typeof fmt === 'function' ? fmt(d.total_bens) : d.total_bens);
  }

  /* ---------- a declaração no formato da prévia (o mesmo do leitor de PDF) ---------- */
  function fmtCnpj(c) { return /^\d{14}$/.test(c || '') ? c.slice(0, 2) + '.' + c.slice(2, 5) + '.' + c.slice(5, 8) + '/' + c.slice(8, 12) + '-' + c.slice(12) : ''; }
  /* o código do bem dentro do grupo, deduzido (o .DEC lido aqui não diz): só o que a prévia usa */
  function codigoDe(b) {
    var g = b.grupo, d = String(b.descricao || '');
    if (g === '03') return b.ticker ? '01' : '02';
    if (g === '07') return b.ticker ? '99' : '01';
    if (g === '04') return /POUPAN/i.test(d) ? '01' : '02';
    if (g === '99' || g === '05' || g === '08') return '99';
    return '01';
  }
  function grupoDe(b) {
    if (b.grupo) return b.grupo;
    return { imovel: '01', veiculo: '02', conta: '06', investimento: b.ticker ? '03' : '04' }[b.tipo_bem] || '99';
  }
  function paraApp(dec) {
    if (!dec) return null;
    var exe = Number(dec.exercicio) || null, d = { origem: 'dec', exercicio: exe, anoCalendario: Number(dec.ano) || (exe ? exe - 1 : null),
      bens: dec.total_bens, somaConfere: dec.soma_confere };
    d.itensBens = (dec.bens || []).map(function (b) {
      var x = { grupo: grupoDe(b), desc: String(b.descricao || '').slice(0, 200), antes: b.valor_ano_anterior || 0, depois: b.valor || 0,
        local: b.exterior ? 'Exterior' : 'Brasil', cnpj: fmtCnpj(b.cnpj_instituicao), tipoBem: b.tipo_bem || '' };
      x.codigo = codigoDe({ grupo: x.grupo, ticker: b.ticker, descricao: x.desc });
      if (b.ticker) x.ticker = b.ticker;
      if (b.quantidade > 0) x.qtd = b.quantidade;
      if (b.de_dependente) x.deDependente = true;
      return x;
    });
    d.bensAnterior = Math.round(d.itensBens.reduce(function (s, b) { return s + (b.antes || 0); }, 0) * 100) / 100;
    var classe = typeof Tax !== 'undefined' && Tax.classeCodigo ? function (c) { return Tax.classeCodigo(c); } : function () { return ''; };
    d.pagamentos = (dec.pagamentos || []).map(function (p) {
      return { codigo: p.codigo, nome: p.nome, doc: p.cnpj ? fmtCnpj(p.cnpj) : (p.cpf_final ? '***.***.***-' + p.cpf_final : ''), valor: p.valor || 0, naoDedutivel: 0,
        classe: classe(p.codigo), para: p.de_dependente ? 'dependente' : 'titular', desc: p.descricao || '' };
    });
    var rend = dec.rendimentos || [];
    d.fontes = rend.filter(function (r) { return r.tipo === 'tributavel_pj'; }).map(function (r) {
      return { nome: r.fonte, cnpj: fmtCnpj(r.cnpj), rendimentos: r.valor || 0, inss: r.previdencia_oficial || 0, irrf: r.ir_retido || 0 };
    });
    var quadro = function (tipo) {
      var out = [];
      rend.filter(function (r) { return r.tipo === tipo; }).forEach(function (r) {
        var q = out.find(function (x) { return x.codigo === r.codigo; });
        if (!q) { q = { codigo: r.codigo, rotulo: '', total: 0, fontes: [] }; out.push(q); }
        q.total = Math.round((q.total + (r.valor || 0)) * 100) / 100;
        q.fontes.push({ para: r.de_dependente ? 'dependente' : 'titular', doc: fmtCnpj(r.cnpj), nome: r.fonte, valor: r.valor || 0 });
      });
      return out;
    };
    d.isentos = quadro('isento'); d.exclusivos = quadro('exclusivo_fonte');
    d.dependentesNomes = (dec.dependentes || []).map(function (x) { return String(x.nome || '').split(' ')[0]; }).filter(Boolean);
    d.dependentesN = (dec.dependentes || []).length;
    d.dividas = [];
    d.achados = 0;
    return d;
  }

  /* ---------- o comprovante do robô (subtipo convertido para 'outro'; a ficha guarda a declaração) ---------- */
  function doRobo() {
    var l = window.Comprovantes ? Comprovantes.lista() : [];
    /* 1.0.1 (3.148): qualquer estado. Versões até a 3.145 não conheciam a declaração e mostravam o pacote no 📥 como um
       comprovante "Outro · Receita Federal" com [Guardar só] / [Não é meu]: um toque ali deixava 'ok' ou 'dispensado' e o item
       sumia para sempre. O que vale é a declaração ainda não ter sido salva (jaGuardada) */
    /* 1.0.2 (3.149): a declaração é sempre reservada. Quem vê só a casa não recebe nada; no aparelho do chefe, a que chegou como
       "casa" (o pacote do robô veio na caixa da casa) volta para reservada uma vez, e a cópia da casa sai da nuvem */
    if (window.Escopo && Escopo.soCasa && Escopo.soCasa()) return [];
    var d = l.filter(function (x) { return x.ficha && x.ficha.declaracao; }), mudou = false;
    d.forEach(function (x) { if (x.escopo === 'casa') { x.escopo = 'reservado'; mudou = true; } });
    if (mudou && typeof Store !== 'undefined' && Store.salvar) Store.salvar();
    return d;
  }
  function jaGuardada(x) {
    var exe = Number(x.ficha.declaracao.exercicio);
    return typeof ST !== 'undefined' && ST && ST.tax && (ST.tax.declaracoes || []).some(function (d) { return d.robo === x.id || (d.origem === 'dec' && Number(d.exercicio) === exe); });
  }
  function abertosDoRobo() { return doRobo().filter(function (x) { return !jaGuardada(x); }); }
  function ver(id) {
    var x = doRobo().find(function (c) { return c.id === id; }); if (!x) return;
    var d = paraApp(x.ficha.declaracao); d.robo = x.id;
    if (typeof abrirApp === 'function') abrirApp('tax');
    if (typeof irPara === 'function') irPara('t-declaracoes');
    if (typeof abrirDeclaracao === 'function') abrirDeclaracao(d, true);
  }

  var API = { eh: eh, ler: ler, paraApp: paraApp, resumo: resumo, doRobo: doRobo, abertosDoRobo: abertosDoRobo, ver: ver };
  MoneyModulos.registrar({
    id: 'irpf-dec', versao: '1.0.3',
    pontos: {
      /* no grupo "Comprovantes a conferir" do 📥 (o comprovantes.js deixa este de fora da lista dele) */
      'inbox.grupos': function () {
        var l = abertosDoRobo(); if (!l.length) return [];
        /* 1.0.2 (3.149): no TOPO do grupo; com mais de 50 comprovantes ela ficava escondida atrás do "Mostrar mais" */
        return [{ id: 'declaracao', n: l.length, html: l.map(function (x) {   /* 3.149: grupo próprio (o 📥 mostra como cartão no topo) */
          var dc = x.ficha.declaracao, n = (dc.bens || []).filter(function (b) { return !b.encerrado; }).length;
          return '<li class="inb-item ird-item"><div><b>📄 ' + esc(tr('Chegou a sua declaração do IR ', 'Your tax return arrived: ', 'Llegó tu declaración de la renta ') + dc.exercicio + ': ' + n +
            tr(' bens, ', ' assets, ', ' bienes, ') + fmt(dc.total_bens || 0)) + '</b><span class="t-sub">' +
            esc(tr('Nada entra sozinho: você confirma o que vai para o patrimônio.', 'Nothing goes in by itself: you confirm what goes into net worth.', 'Nada entra solo: tú confirmas lo que va al patrimonio.')) +
            '</span></div><span class="inb-acoes"><button type="button" class="btn sm primary" data-acao="ird-ver" data-id="' + esc(x.id) + '">' +
            esc(tr('Ver e confirmar', 'Review and confirm', 'Ver y confirmar')) + '</button></span></li>';
        }).join('') }];
      }
    },
    acoes: { 'ird-ver': function (el) { if (typeof fechar === 'function') try { fechar('inboxModal'); } catch (e) {} ver(el.dataset.id); } }
  });
  window.IrpfDec = API;
})();

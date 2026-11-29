/* =====================================================================
   modulos/comprovantes.js — COMPROVANTES DO E-MAIL que o robô manda (3.95)        1.11.0 · 29/Nov/2026
   ---------------------------------------------------------------------
   O QUE FAZ (pedido do dono, "adiante tudo do e-mail"; sem IA)
     · A caixa do robô (nuvem.js, money_entrada) traz um tipo novo de item, tipo "comprovante", tirado dos e-mails lidos
       sem IA. NUNCA vira lançamento sozinho: fica em "🧾 Comprovantes a conferir" (Lançamentos), no 📥 e liga ao que já
       existe no app.
     · compra (Kirvano, Cakto, Hotmart, Amazon…): casa com a compra do cartão pelo motor dos canhotos (3.92/3.90: o
       mesmo valor, data ±3 dias, final do cartão e loja/descritor da fatura só desempatam; parcelado: a 1ª parcela =
       valor_parcela). Casou: a ficha (produto, pedido, loja) vai para o lançamento e o app sugere a categoria (a regra
       da loja ou o que a pessoa já usou para ela).
     · reembolso (Amazon): vira um item em "Valores a receber" (modulos/a-receber.js, 3.79), com o cartão do final e a
       referência; sai sozinho quando o crédito cai (AReceber.vigiar).
     · nota_fiscal (NFS-e): liga à compra (mesmo produto ou loja, data ±30 dias; o valor pode ser outro) e, se for
       despesa médica (nf-ir 1.1.0), marca a nota como recebida, com o número, o CNPJ e o prestador para o IR.
     · recibo_exterior (USD): vai para o recibo × cartão da 3.91 (modulos/recibo-exterior.js: câmbio, IOF, negócio/casa).
     · boleto: conta a pagar com vencimento; 📥 a partir de 2 dias antes; "⛔ não pague" se a mesma conta está no débito
       automático (modulos/debito-auto.js); some quando o pagamento aparece (mesmo valor, até 5 dias depois do vencimento).
     · outro: a pessoa escolhe o que é (ou guarda só).
     · fotos_a_ler: "📷 foto a ler" — o robô ainda não lê foto; o botão abre o 📷 Foto de nota ou recibo (antes "Conferir canhotos") para a pessoa
       mandar a mesma foto.
     · Repetido (o mesmo id): atualiza, nunca duplica.
     · Visão da casa: segue o escopo da caixa do robô de onde veio (reservado por padrão; visao-casa 1.1.5).
     · 1.1.0 (3.96): compra com valor incerto (confianca 'baixa', ou valor null com opcoes) nunca casa sozinho: "⚠️ Valor incerto:
       confira olhando o comprovante" e, se o banco tem perto (mesmo cartão/final, data ±1, até R$ 1,00 ou os mesmos reais), "No banco
       tem R$ X nesse dia: é este?" [É este]; confirmado, o valor do banco vale.
     · 1.2.0 (3.104), o robô novo: o subtipo "fatura" (conta ou fatura genérica: telefone, cartão, condomínio, consórcio, com valor a
       pagar e vencimento, do e-mail ou do PDF) é conta a pagar como o boleto: "Já paguei", liga sozinha ao pagamento ou ao débito (o
       mesmo valor, até 5 dias depois do vencimento), "⛔ não pague" se a conta está no débito automático e ainda não venceu (3.100), e
       "pague" se o débito não caiu. "links" (o arquivo no Drive do robô): 📎 na linha do comprovante (só https do Google Drive/Docs).
       recibo_exterior em BRL: o recibo × cartão casa pelo valor em reais, sem câmbio nem IOF (modulos/recibo-exterior.js 1.0.1).
     · 1.2.1 (3.105): "Não é meu (conta de outra pessoa)" e a lista de terceiros (modulos/terceiros.js): o que bate com "ignorar" é
       dispensado sozinho (sai do 📥); "processar" ganha o "para quem".
     · 1.3.0 (3.123): NFS-e com a ficha — educação além de saúde (irpf_candidata), o beneficiário vira "para quem", o serviço e a data,
       a categoria sugerida (só se a pessoa ainda não classificou), "desconto já aplicado" e a despesa escolar extra (ampliado/alimentação)
       que liga mas NÃO deduz (o gasto sai do IR e a nota fica "não precisa").
     · 1.3.0 (3.120): guarda a `ficha` do robô (fichaLimpa: só dados simples e limitados) — consumo de luz/gás (modulos/consumo.js) e as
       próximas (consórcio, fatura, NFS-e); debito_automatico=false (ou ficha.sem_debito_automatico) nunca mostra "⛔ não pague".
     · 1.5.0 (3.136): o robô manda a ficha INTEIRA: o que vem fora dos campos de lançamento (no topo do item ou em "ficha") entra
       na ficha; limites maiores (listas até 400 — os lançamentos da fatura —, até 120 chaves, itens da compra até 100);
       cartao_final vale como final; pago_no_cartao (conta paga no cartão: Vivo no cartão, por exemplo) nunca pede "pague": liga à
       cobrança no cartão (mesmo valor e final, ±10 dias) e não entra no 📥. Os serviços da conta: modulos/conta-servicos.js.
     · 1.6.1 (3.143): desempenho — ligarTudo(forcar) só cruza de novo quando os dados mudam (Store.salvos, lançamentos, comprovantes,
       pagamentos, pendentes, pré-autorizações); os "já usados" uma vez por passada; um lote do robô (gasto.novo) cruza uma vez, no fim.
     · 1.7.0 (3.144): subtipo estorno (o robô: EBANX e outros; loja, valor, cartao_final, pedido, compra_id, id_unico) segue como o
       reembolso para "A receber" (modulos/a-receber.js 1.1.0), agora ligado à COMPRA: pelo compra_id (o comprovante da compra e o
       lançamento dele); sem compra_id, a única compra da mesma loja/descritor, valor (±1 %) e final, antes do estorno e sem outro estorno do robô.
       Se a pessoa já tinha pedido o estorno da compra ("↩ Pedi estorno"), usa o mesmo pedido. O reembolso da Amazon ganha a mesma ligação.
     · 1.7.1 (3.146): o comprovante da declaração do IR (ficha.declaracao, subtipo do robô declaracao_ir → 'outro') não entra nas
       pendências daqui: o item dele no 📥 é do modulos/irpf-dec.js ("Chegou a sua declaração do IR").
     · 1.6.0 (3.137): subtipo extrato_investimentos (o extrato mensal da corretora): só informação, "extrato de dd/mm/aaaa · total US$ X"
       (ficha.total_carteira); as posições chegam à parte, uma por papel (tipo investimento → modulos/invest-banco.js).
   API (window.Comprovantes)
     receber(l, escopo?) → true (guardado) | false · lista() · abertos() · ligarTudo() · casarCompra(x) · palpiteCat(loja)
   DADOS
     ST.comprovantes = [{id, subtipo, data, valor, moeda, loja, cnpj, produto, pedido, numero, parcelas, valor_parcela, final,
       descritor_fatura, vencimento, linha, referencia, remetente, assunto, arquivo, arquivos, fotos_a_ler, descricao,
       escopo, recebidoEm, estado: 'novo'|'ok'|'dispensado', gastoId, pendId, cands, sugestao, arId, reciboId, compraId,
       nfGastoId, pagoId, fotosLidas, links}]
     gasto.ficha = {cid, produto, pedido, loja, nf}   (a ficha da compra no lançamento do banco)
   PONTOS QUE USA
     lancamentos.topo · lancamento.form · inbox.grupos ('comprovantes') · ações cp-*
   ===================================================================== */
(function () {
  'use strict';
  var COL = 'comprovantes', SUBS = ['compra', 'reembolso', 'estorno', 'nota_fiscal', 'recibo_exterior', 'boleto', 'fatura', 'extrato_investimentos', 'outro'];   /* 1.6.0 (3.137): o extrato da corretora */
  function pt() { return typeof I18n === 'undefined' || I18n.atual === 'pt'; }
  function tr(a, b, c) { return pt() ? a : (c != null && I18n.atual === 'es' ? c : b); }
  function n2(v) { return Math.round((Number(v) || 0) * 100) / 100; }
  function num(v) { var n = Number(v); return isFinite(n) ? n : null; }
  function txt(v, m) { return v == null ? '' : String(v).trim().slice(0, m || 120); }
  function dataOk(d) { return /^\d{4}-\d{2}-\d{2}$/.test(String(d || '')) ? d : ''; }
  /* 1.3.0 (3.120): a ficha que o robô manda junto (consumo de luz/gás, consórcio, fatura, NFS-e…): só dados simples, limitados
     (texto até 200, listas até 400 itens, até 120 chaves, 5 níveis; 1.5.0); nada de função nem objeto estranho */
  /* 1.8.0 (3.149): a declaração do IR guarda a discriminação inteira de cada bem (até 600 letras; o resto, 200) */
  function fichaLimpa(o, nivel, lim) {
    nivel = nivel || 0; lim = lim || 200; if (o == null || nivel > 5) return null;
    if (typeof o === 'number') return isFinite(o) ? o : null;
    if (typeof o === 'boolean') return o;
    if (typeof o === 'string') return o.trim().slice(0, lim);
    if (Array.isArray(o)) return o.slice(0, 400).map(function (v) { return fichaLimpa(v, nivel + 1, lim); }).filter(function (v) { return v != null; });
    if (typeof o !== 'object') return null;
    var r = {}; Object.keys(o).slice(0, 120).forEach(function (k) { if (!/^[a-z0-9_]{1,40}$/i.test(k)) return; var v = fichaLimpa(o[k], nivel + 1, lim); if (v != null) r[k] = v; });
    return r;
  }
  /* 3.143 (desempenho): a data vira número uma vez só (antes era lida de novo a cada comparação: milhões de vezes com muitos lançamentos) */
  var _dn = {}; function dn(s) { var v = _dn[s]; if (v === undefined) { v = Date.parse(s + 'T12:00:00Z') / 86400000; _dn[s] = v; } return v; }
  function dias(a, b) { return Math.round(dn(a) - dn(b)); }
  function hoje() { return API._hoje || hojeISO(); }
  function br(d) { return d ? d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4) : ''; }
  function lista() { if (!ST) return []; return (ST[COL] = Array.isArray(ST[COL]) ? ST[COL] : []); }
  function visivel(x) { return !(window.Escopo && Escopo.soCasa && Escopo.soCasa()) || Escopo.de(COL, x) === 'casa'; }
  function gasto(id) { return id ? Gasto.todos().find(function (g) { return g.id === id; }) || null : null; }
  function parecida(a, b) { return !!(a && b && window.PrintColar && PrintColar.lojaParecida(a, b)); }
  function N(t) { return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  function nomeG(g) { return ((g.contraparte && g.contraparte.nome) || g.descRobo || g.desc || '') + ' · ' + I18n.data(g.data); }
  function rotSub(s) {
    return ({ compra: tr('Compra', 'Purchase', 'Compra'), reembolso: tr('Reembolso', 'Refund', 'Reembolso'), estorno: tr('Estorno', 'Card refund', 'Reembolso en la tarjeta'), nota_fiscal: tr('Nota fiscal', 'Invoice', 'Factura'),
      recibo_exterior: tr('Recibo do exterior', 'Foreign receipt', 'Recibo del exterior'), boleto: tr('Boleto', 'Bank slip', 'Boleto'), fatura: tr('Fatura ou conta', 'Bill', 'Factura o recibo'), extrato_investimentos: tr('Extrato de investimentos', 'Investment statement', 'Extracto de inversiones'), outro: tr('Outro', 'Other', 'Otro') })[s] || s;
  }
  /* 1.8.0 (3.149): e-mail de pessoa nunca é o nome da loja ("Fulano <fulano@gmail.com>" encaminhando um boleto) */
  var LIVRE = /@(gmail|googlemail|hotmail|outlook|live|msn|yahoo|ymail|icloud|me|mac|uol|bol|terra|ig|globo|protonmail|proton)\./i;
  function semEmail(t) { return String(t || '').replace(/<[^>]*>/g, ' ').replace(/\S+@\S+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function quem(x) { return semEmail(x.loja) || semEmail(x.descritor_fatura) || (LIVRE.test(String(x.remetente || '')) ? '' : semEmail(x.remetente)) || ''; }
  /* 1.8.0 (3.149): o que o robô não conseguiu ler direito (valor acima de R$ 1 milhão, ou sem loja e sem valor) não vira "Já paguei" */
  function ilegivel(x) {
    var f = x.ficha || {}, v = Number(x.valor);
    if (f.declaracao || f.consorcio || f.aluguel != null || f.investimento_exterior || x.subtipo === 'extrato_investimentos') return false;
    return v > 1000000 || (!quem(x) && !(v > 0));
  }
  /* 1.9.0 (3.149, dono): e-mail SEM INFORMAÇÃO (sem valor, sem loja, sem produto e sem nenhum dado útil na ficha) não aparece:
     sai sozinho ("dispensado automático") e fica só como contagem discreta no fim da lista */
  var TRIVIAL = ['v', 'observacao', 'descricao', 'assunto', 'origem_evidencia', 'arquivo', 'arquivos', 'remetente', 'loja', 'data', 'corpo', 'resumo', 'links',
    'fotos_a_ler', 'tipo', 'subtipo', 'id', 'confianca', 'opcoes', 'moeda', 'valor'];
  function semInfo(x) {
    if (!x || (Number(x.valor) > 0) || quem(x) || x.produto || (x.itens && x.itens.length) || (x.fotos_a_ler && x.fotos_a_ler.length && !x.fotosLidas) || x.gastoId || x.vencimento) return false;
    var f = x.ficha || {};
    return !Object.keys(f).some(function (k) { var v = f[k]; return TRIVIAL.indexOf(k) < 0 && v != null && v !== '' && !(Array.isArray(v) && !v.length); });
  }
  function deDeclaracao(x) { return !!(x.ficha && x.ficha.declaracao); }
  function chegou(x) { return (x.recebidoEm ? tr('chegou em ', 'arrived on ', 'llegó el ') + I18n.data(String(x.recebidoEm).slice(0, 10)) : '') +
    (x.vezes > 1 ? ' · ' + tr('chegou ' + x.vezes + ' vezes', 'arrived ' + x.vezes + ' times', 'llegó ' + x.vezes + ' veces') : ''); }   /* 1.10.0 (3.151) */
  /* 1.10.0 (3.151, ficha inbox RN-11): o mesmo documento é um item só — a mesma linha digitável (boleto), o mesmo número + CNPJ (nota) ou o
     mesmo arquivo (nome + valor + data). O que chega de novo fica guardado como "repetido de" e a decisão do primeiro vale para ele. */
  function chaveDoc(x) {
    var ld = String(x.linha || '').replace(/\D/g, '');
    if (ld.length >= 40) return 'L:' + ld;
    var cn = String(x.cnpj || '').replace(/\D/g, ''), nu = String(x.numero || '').replace(/\s+/g, '');
    if (cn && nu) return 'N:' + cn + '|' + nu;
    if (x.arquivo && x.valor != null) return 'A:' + String(x.arquivo).toLowerCase() + '|' + x.valor + '|' + (x.data || x.vencimento || '');
    return '';
  }
  function valorTxt(x) { return x.valor == null ? '' : (x.moeda === 'USD' ? 'US$ ' + I18n.num(x.valor, 2) : fmt(x.valor)); }

  /* a categoria: a regra da loja (modulos/loja-nova.js) ou o que a pessoa já usou para a mesma loja */
  function palpiteCat(loja) {
    if (!loja) return null;
    var k = window.Origem ? 'd:' + Origem.chaveDesc(loja) : '', r = k && window.LojaNova && LojaNova.regra(k);
    if (r && r.grupo) return { grupo: r.grupo, sub: r.sub || '' };
    var g = Gasto.todos().slice().reverse().find(function (y) { return y.grupo && y.grupo !== 'OUTROS' && parecida(loja, y.descRobo || y.desc); });
    return g ? { grupo: g.grupo, sub: g.sub || '' } : null;
  }

  /* ---------- compra: o motor dos canhotos (3.92) ---------- */
  function casarCompra(x) {
    if (x.subtipo !== 'compra' || x.estado === 'dispensado') return;
    var g0 = gasto(x.gastoId); if (g0) return;
    x.gastoId = ''; x.pendId = ''; x.cands = []; x.perto = [];
    var incerto = incertoDe(x);   /* 1.1.0 (3.96): valor incerto nunca casa sozinho */
    if (!window.Canhotos || (!(x.valor > 0) && !incerto) || !x.data) return;
    var v = x.parcelas > 1 && x.valor_parcela > 0 ? x.valor_parcela : x.valor;
    var it = { valor: v != null ? n2(v) : null, opcoes: x.opcoes || [], data: br(x.data), final: x.final || '', loja: x.descritor_fatura || x.loja || '', confianca: { valor: incerto ? 'baixa' : 'alta' }, arquivo: x.id, papel: 0 };
    var r = Canhotos.classificar([it]), tomado = function (g) { return g && ((g.ficha && g.ficha.cid && g.ficha.cid !== x.id) || (x.naoE || []).indexOf(g.id) >= 0); };
    if (r.duvida.length) x.perto = (r.duvida[0].perto || []).filter(function (c) { return !tomado(c) && gasto(c.id); }).map(function (c) { return c.id; });
    else if (r.casou.length && !tomado(r.casou[0].g)) {
      var g = r.casou[0].g;
      if (gasto(g.id)) ligarCompra(x, g); else x.pendId = g.id;   /* a pendente do robô: liga quando o definitivo chegar */
    } else if (r.parecido.length) x.cands = r.parecido[0].cs.filter(function (c) { return !tomado(c) && gasto(c.id); }).map(function (c) { return c.id; });
  }
  /* 1.3.0 (3.128): ficha.categoria_sugerida = {grupo, categoria, confianca: 'palpite', motivo: 'pelo item: friso'} */
  function catDoRobo(x) {
    var c = x.ficha && x.ficha.categoria_sugerida;
    if (!c && x.itens && x.itens.length && window.CompraItens) { var u = CompraItens.grupoUnico(x.itens); if (u) return { grupo: u.grupo, sub: u.sub, motivo: tr('pelos itens', 'by the items', 'por los artículos'), robo: true }; }   /* 1.4.0 (3.135): itens todos da mesma categoria */
    if (!c || typeof c !== 'object' || typeof GRUPOS === 'undefined') return null;
    var ng = N(c.grupo), gk = Object.keys(GRUPOS).find(function (k) { return N(k) === ng || N(GRUPOS[k].nome) === ng; }); if (!gk) return null;
    return { grupo: gk, sub: String(c.categoria || c.sub || '').slice(0, 80), motivo: String(c.motivo || '').slice(0, 80), robo: true };
  }
  function incertoDe(x) { return x.confianca === 'baixa' || (x.valor == null && (x.opcoes || []).length > 0); }
  function ligarCompra(x, g) {
    x.gastoId = g.id; x.pendId = ''; x.cands = []; x.perto = [];
    /* 1.1.0 (3.96): a pessoa confirmou um valor incerto: o valor do banco vale */
    if (incertoDe(x)) { if (x.parcelas > 1) x.valor_parcela = n2(g.valor); else x.valor = n2(g.valor); x.confianca = 'conferido'; }
    g.ficha = { cid: x.id, produto: x.produto || '', pedido: x.pedido || '', loja: x.loja || '', nf: (g.ficha && g.ficha.nf) || '' };
    if (x.itens && x.itens.length) g.ficha.itens = x.itens.map(function (it) { return { produto: it.produto, quantidade: it.quantidade, valor: it.valor }; });   /* 1.4.0 (3.135): "ver itens" */
    var s = catDoRobo(x) || palpiteCat(x.descritor_fatura) || palpiteCat(x.loja);   /* 1.3.0 (3.128): a categoria que o robô sugere pelo item vem primeiro */
    x.sugestao = s && (s.grupo !== g.grupo || (s.sub || '') !== (g.sub || '')) ? s : null;
  }

  /* ---------- reembolso → Valores a receber (3.79) ---------- */
  function ligarReembolso(x) {
    if (!window.AReceber || !(x.valor > 0)) return;
    var ar = x.arId ? AReceber.achar(x.arId) : null;
    if (x.arId && (!ar || ar.gastoId)) return;
    var gc = compraDoEstorno(x);
    /* 1.7.0 (3.144): a pessoa já tinha pedido o estorno desta compra ("↩ Pedi estorno"): o mesmo pedido, sem repetir */
    var ja = gc && AReceber.lista().find(function (a) { return a.gastoId === gc.id && a !== ar; });
    if (ja) { if (ar) AReceber.lista().splice(AReceber.lista().indexOf(ar), 1); x.arId = ja.id; x.estado = 'ok'; return; }
    if (ar) { if (gc) { ar.gastoId = gc.id; ar.origem = window.Origem ? Origem.origemDe(gc) : ''; } return; }
    var c = x.final && typeof Banco !== 'undefined' ? (Banco.cartoes() || []).find(function (k) { return String(k.fim) === String(x.final); }) : null;
    ar = AReceber.salvar({ quem: quem(x), cnpj: String(x.cnpj || '').replace(/\D/g, ''), tipo: 'estorno', total: n2(x.valor), ondeCartaoId: c ? c.id : (gc && gc.cartaoId) || '',
      protocolo: x.referencia || x.pedido || '', pedidoEm: x.data || hoje(), escopo: x.escopo, comprovanteId: x.id,
      gastoId: gc ? gc.id : '', origem: gc && window.Origem ? Origem.origemDe(gc) : '' });
    x.arId = ar.id; x.estado = 'ok';
  }
  /* 1.7.0 (3.144): a compra que o estorno devolve — pelo compra_id do robô (o comprovante da compra e o lançamento ligado a ele);
     senão a única compra com a mesma loja/descritor, o mesmo valor (±1 %) e o mesmo final, antes do estorno e ainda sem outro estorno do robô */
  function compraDoEstorno(x) {
    var cid = x.ficha && x.ficha.compra_id ? String(x.ficha.compra_id) : '';
    if (cid) {
      var y = lista().find(function (z) { return z.subtipo === 'compra' && (z.id === cid || (z.ficha && (z.ficha.id_unico === cid || z.ficha.compra_id === cid))); });
      var g = y && (gasto(y.gastoId) || Gasto.todos().find(function (h) { return h.ficha && h.ficha.cid === y.id; }));
      if (g) return g;
    }
    var pedidos = {}; AReceber.lista().forEach(function (a) { if (a.gastoId && a.comprovanteId && a.comprovanteId !== x.id) pedidos[a.gastoId] = 1; });   /* já é de outro estorno do robô */
    var fim = function (g) { var k = g.cartaoId && typeof Banco !== 'undefined' ? (Banco.cartoes() || []).find(function (c) { return c.id === g.cartaoId; }) : null; return k ? String(k.fim) : ''; };
    var cs = Gasto.todos().filter(function (g) {
      var v = Number(g.valor) || 0;
      return v > 0 && g.fluxo !== 'entrada' && !pedidos[g.id] && (!x.data || !g.data || g.data <= x.data) && Math.abs(v - x.valor) <= x.valor * 0.01 + 0.01 &&
        (!x.final || fim(g) === String(x.final)) && (parecida(quem(x), g.descRobo || g.desc) || parecida(x.descritor_fatura, g.descRobo || g.desc));
    });
    return cs.length === 1 ? cs[0] : null;
  }

  /* ---------- nota fiscal → a compra e a despesa médica (nf-ir 1.1.0) ---------- */
  function ligarNota(x) {
    if (!x.data) return;
    if (!x.compraId) {
      var c = lista().find(function (y) {
        return y.subtipo === 'compra' && y.data && Math.abs(dias(y.data, x.data)) <= 30 &&
          ((x.produto && y.produto && N(x.produto) === N(y.produto)) || parecida(x.loja, y.loja));
      });
      if (c) { x.compraId = c.id; var gc = gasto(c.gastoId); if (gc && gc.ficha) gc.ficha.nf = x.numero || '✓'; }
    }
    var nf = notaDe(x);
    if (!x.nfGastoId && window.NfIr) {
      var cn = String(x.cnpj || '').replace(/\D/g, '');
      var gs = Gasto.todos().filter(function (g) {
        /* 1.3.0 (3.123): a nota de EDUCAÇÃO (irpf_candidata 'educacao' ou a escola) liga ao gasto da escola; a de saúde, à despesa médica */
        var tipoOk = nf.educacao ? educacao(g) : NfIr.medica(g);
        if (!g.data || g.fluxo === 'entrada' || !tipoOk || Math.abs(dias(g.data, nf.data || x.data)) > 30 || (nfUsados()[g.id] && nfUsados()[g.id] !== x)) return false;   /* 3.143: o conjunto, uma vez por passada */
        var gc2 = String((g.contraparte && g.contraparte.cnpj) || '').replace(/\D/g, '');
        return (cn && gc2 === cn) || parecida(x.loja, (g.contraparte && g.contraparte.nome) || g.descRobo || g.desc) || (x.valor > 0 && Math.abs(Number(g.valor) - x.valor) < 0.005);
      }).sort(function (a, b) {   /* 1.3.0 (3.123): o mesmo valor primeiro (a mensalidade e o ampliado da mesma escola), depois a data mais perto */
        var va = x.valor > 0 && Math.abs(Number(a.valor) - x.valor) < 0.005 ? 0 : 1, vb = x.valor > 0 && Math.abs(Number(b.valor) - x.valor) < 0.005 ? 0 : 1;
        return va - vb || Math.abs(dias(a.data, x.data)) - Math.abs(dias(b.data, x.data));
      });
      if (gs[0]) {
        x.nfGastoId = gs[0].id;
        NfIr.marcar(gs[0].id, nf.extra ? 'dispensada' : 'recebida');
        NfIr.guardarDados(gs[0].id, { prof: NfIr.dados(gs[0]).prof || x.loja || '', doc: NfIr.dados(gs[0]).doc || x.cnpj || '', nf: x.numero || '',
          pessoa: nf.beneficiario || NfIr.dados(gs[0]).pessoa || '', tipo: nf.servico || NfIr.dados(gs[0]).tipo || '' });
        aplicarNota(gs[0], nf);
      }
    }
    if (x.compraId || x.nfGastoId) x.estado = 'ok';
  }

  /* 1.3.0 (3.123): o que a NFS-e traz na ficha: para quem (beneficiario: o aluno ou o paciente), o serviço e a data dele, a categoria
     sugerida ("Saúde > Terapias (TO/Fono/Psicopedagogia)"), se a nota é de educação ou de saúde (irpf_candidata), se o desconto já
     veio aplicado (o valor da nota é o que foi pago) e se é despesa escolar extra (ampliado, alimentação: NÃO deduz no IR) */
  function notaDe(x) {
    var f = x.ficha || {}, cand = N(f.irpf_candidata || '');
    var cat = f.categoria_sugerida, gr = '', sb = '';
    if (cat && typeof cat === 'object') { gr = String(cat.grupo || ''); sb = String(cat.categoria || cat.sub || ''); }
    else if (cat) { var pp = String(cat).split(/\s*[>›]\s*/); gr = pp[0] || ''; sb = pp.slice(1).join(' › '); }
    var gk = '';
    if (gr && typeof GRUPOS !== 'undefined') { var ng = N(gr); gk = Object.keys(GRUPOS).find(function (k) { return N(k) === ng || N(GRUPOS[k].nome) === ng; }) || ''; }
    var extra = f.despesa_escolar_extra === true || /ampliado|alimenta/.test(N(f.despesa_escolar_extra || ''));
    return { educacao: cand === 'educacao' || extra, saude: cand === 'saude', beneficiario: String(f.beneficiario || '').slice(0, 80), servico: String(f.servico || '').slice(0, 120),
      data: dataOk(f.data_servico) || '', grupo: gk, sub: sb.slice(0, 80), desconto: f.desconto_ja_aplicado === true, extra: extra };
  }
  function educacao(g) { return !!g && g.fluxo !== 'entrada' && (g.grupo === 'DEPENDENTES' || /escola|col[eé]gio|educa|faculdade|ensino|creche/i.test([g.sub, g.desc, g.descRobo].join(' '))); }
  /* a nota completa o lançamento do banco: para quem, a categoria sugerida (só se a pessoa ainda não classificou), o IR */
  function aplicarNota(g, nf) {
    var muda = {};
    if (nf.beneficiario && !g.paraQuem) { muda.paraQuem = nf.beneficiario; if (window.Pessoas && Pessoas.ligar) Pessoas.ligar(muda, 'paraQuem', 'paraQuemId'); }
    if (nf.grupo && nf.sub && !g.editadoPessoa && !g.confirmadoEm && (g.grupo === 'OUTROS' || !g.sub || g.confianca)) { muda.grupo = nf.grupo; muda.sub = nf.sub; }
    if (nf.extra) muda.irpf = false; else if (nf.educacao || nf.saude) muda.irpf = true;
    if (Object.keys(muda).length) Gasto.atualizar(g.id, muda);
  }

  /* ---------- recibo do exterior → recibo × cartão (3.91) ---------- */
  var ligando = {};   /* 1.2.0 (3.104): receber() redesenha o 📥, que religa tudo: sem a trava, laço sem fim (recibo em R$, sem a espera da PTAX) */
  function ligarRecibo(x) {
    if (x.reciboId || ligando[x.id] || !window.ReciboExterior || !(x.valor > 0)) return;
    /* 1.11.0 (3.151.1, ficha inbox RN-20/RN-21): nunca sem nome (a loja, o remetente, a descrição ou o arquivo) e de onde veio */
    var r = { servico: quem(x) || String(x.descricao || '').trim() || String(x.arquivo || '').replace(/\.[a-z0-9]{2,4}$/i, ''), moeda: x.moeda || 'USD', valorMoeda: n2(x.valor), data: x.data, numero: x.numero || '',
      origem: 'email', arquivo: x.arquivo || '', links: (x.links || []).slice(0, 3), comprovanteId: x.id };
    ligando[x.id] = 1;
    try { ReciboExterior.receber([r], false); } finally { delete ligando[x.id]; }
    var y = ReciboExterior.lista().find(function (z) { return (r.numero && z.numero === r.numero) || (z.servico === r.servico && z.valorMoeda === r.valorMoeda && z.data === r.data); });
    if (y) { x.reciboId = y.id; x.estado = 'ok'; }
  }

  /* ---------- boleto: conta a pagar ---------- */
  function pagoDe(x) {
    if (!(x.valor > 0)) return null;
    var ate = x.vencimento || x.data, pu = pagoUsados(), usados = {}; Object.keys(pu).forEach(function (k) { if (pu[k] !== x) usados[k] = 1; });
    return Gasto.todos().find(function (g) {
      return g.fluxo !== 'entrada' && !usados[g.id] && g.data && Math.abs(Number(g.valor) - x.valor) < 0.005 &&
        (!x.data || g.data >= x.data) && (!ate || dias(g.data, ate) <= 5);
    }) || null;
  }
  function ligarBoleto(x) { if (x.pagoId && gasto(x.pagoId)) return; var g = x.noCartao ? cobrancaNoCartao(x) : pagoDe(x); if (g) { x.pagoId = g.id; x.estado = 'ok'; } }
  /* 1.5.0 (3.136): a conta paga no cartão: a cobrança do mesmo valor no cartão do final (±10 dias da data ou do vencimento) */
  function finalDe(g) { var c = g.cartaoId && (ST.cartoes || []).find(function (k) { return k.id === g.cartaoId; }); return String(g.finalCartao || (c && c.fim) || '').slice(-4); }
  function cobrancaNoCartao(x) {
    if (!(x.valor > 0)) return null;
    var ref = x.vencimento || x.data, usados = {}; lista().forEach(function (y) { if (y !== x && y.pagoId) usados[y.pagoId] = 1; });
    return Gasto.todos().find(function (g) {
      return g.fluxo !== 'entrada' && !usados[g.id] && g.data && Math.abs(Number(g.valor) - x.valor) < 0.005 && (!x.final || finalDe(g) === x.final) &&
        (!ref || Math.abs(dias(g.data, ref)) <= 10);
    }) || null;
  }
  /* 1.3.0 (3.120): a conta que o robô diz que NÃO está no débito automático (debito_automatico=false / ficha.sem_debito_automatico)
     nunca mostra "⛔ não pague" */
  function semDebito(x) { return !!(x.semDebito || (x.ficha && (x.ficha.sem_debito_automatico === true || x.ficha.debito_automatico === false))); }
  function debito(x) { if (semDebito(x) || x.noCartao) return null; return window.DebitoAuto ? DebitoAuto.conflito({ nome: quem(x), cnpj: x.cnpj || '', texto: [x.descricao, x.assunto].join(' ') }) : null; }

  /* 3.143 (desempenho): os "já usados" de cada passada (antes, refeitos para cada comprovante e para cada lançamento) */
  var passada = null;
  function nfUsados() { if (passada && passada.nf) return passada.nf; var o = {}; lista().forEach(function (y) { if (y.nfGastoId) o[y.nfGastoId] = y; }); if (passada) passada.nf = o; return o; }
  function pagoUsados() { if (passada && passada.pg) return passada.pg; var o = {}; lista().forEach(function (y) { if (y.pagoId) o[y.pagoId] = y; }); if (passada) passada.pg = o; return o; }
  function processar(x) {
    if (x.estado === 'novo' && semInfo(x)) { x.estado = 'dispensado'; x.semInfo = true; return; }   /* 1.9.0 (3.149) */
    if (x.estado === 'dispensado') return;
    if (x.avisoEnvio || x.subtipo === 'extrato_investimentos') { x.estado = 'ok'; return; }   /* 1.6.0 (3.137): o extrato da corretora é informação; as posições vêm à parte (modulos/invest-banco.js) */   /* 1.4.0 (3.135): "Enviado/Entregue" é a mesma compra: não concilia, não pede nada */
    if (x.ficha && x.ficha.aluguel != null && x.ficha.valor == null && x.valor != null) x.ficha.valor = x.valor;   /* 1.8.0 (3.149): os que já chegaram sem o líquido na ficha */
    if (x.ficha && (x.ficha.consorcio || x.ficha.investimento_exterior || (x.ficha.aluguel != null && x.ficha.valor != null))) {   /* 3.127: o demonstrativo do aluguel também */
      x.estado = 'ok'; if (x.ficha.aluguel != null && window.Aluguel) Aluguel.garantirRenda(); return;
    }   /* 3.126: o evento da corretora no exterior também (modulos/invest-exterior.js) */   /* 1.3.0 (3.121): o extrato do consórcio é informação (modulos/consorcio.js), não pede nada */
    if (x.subtipo === 'nota_fiscal' && window.PJNotas && PJNotas.daEmpresa(x)) { x.estado = 'ok'; return; }   /* 1.3.1 (3.130): nota EMITIDA pela PJ: vai para FiscalONE › PJ (modulos/pj-notas.js), não é compra */
    if (window.Terceiros && Terceiros.aplicar(x)) return;   /* 1.2.1 (3.105): conta de outra pessoa a ignorar */
    if (x.subtipo === 'compra') casarCompra(x);
    else if (x.subtipo === 'reembolso' || x.subtipo === 'estorno') ligarReembolso(x);   /* 1.7.0 (3.144): o estorno (EBANX e outros) como o reembolso */
    else if (x.subtipo === 'nota_fiscal') ligarNota(x);
    else if (x.subtipo === 'recibo_exterior') ligarRecibo(x);
    else if (x.subtipo === 'boleto' || x.subtipo === 'fatura') ligarBoleto(x);
  }

  var CAMPOS = ['loja', 'cnpj', 'produto', 'pedido', 'numero', 'descritor_fatura', 'linha', 'referencia', 'remetente', 'assunto', 'arquivo', 'descricao'];
  /* 1.5.0 (3.136): os campos de lançamento; o resto do item do robô é ficha */
  var BASE = CAMPOS.concat(['id', 'tipo', 'subtipo', 'data', 'vencimento', 'valor', 'moeda', 'parcelas', 'valor_parcela', 'final', 'cartao_final', 'confianca', 'opcoes',
    'arquivos', 'fotos_a_ler', 'links', 'itens', 'dividir_por_categoria', 'aviso_envio', 'ficha', 'escopo']);
  function fichaDe(l) {
    var f = {}; Object.keys(l).forEach(function (k) { if (BASE.indexOf(k) < 0) f[k] = l[k]; });
    if (l.ficha && typeof l.ficha === 'object' && !Array.isArray(l.ficha)) Object.assign(f, l.ficha);
    if (f.aluguel != null && f.valor == null && l.valor != null) f.valor = l.valor;   /* 1.8.0 (3.149): o robô manda o líquido do aluguel em "valor", fora da ficha */
    return Object.keys(f).length ? fichaLimpa(f, 0, f.declaracao ? 600 : 200) : null;
  }
  var API = {
    _hoje: null, SUBS: SUBS, lista: lista, palpiteCat: palpiteCat, casarCompra: casarCompra,
    /* o item do robô (tipo "comprovante"); o mesmo id de novo atualiza, nunca duplica */
    receber: function (l, escopo) {
      if (!l || typeof l !== 'object' || !l.id || typeof ST === 'undefined' || !ST) return false;
      var id = String(l.id).slice(0, 120), d = {
        subtipo: SUBS.indexOf(String(l.subtipo || '').toLowerCase()) >= 0 ? String(l.subtipo).toLowerCase() : 'outro',
        data: dataOk(l.data), vencimento: dataOk(l.vencimento), valor: num(l.valor) != null ? n2(Math.abs(num(l.valor))) : null,
        moeda: /^usd$/i.test(l.moeda || '') ? 'USD' : 'BRL', parcelas: Math.max(0, Math.round(num(l.parcelas) || 0)),
        valor_parcela: num(l.valor_parcela) != null ? n2(Math.abs(num(l.valor_parcela))) : null,
        final: String(l.final || l.cartao_final || '').replace(/\D/g, '').slice(-4),   /* 1.5.0: cartao_final também */
        confianca: /^(baixa|media|alta)$/.test(String(l.confianca || '')) ? String(l.confianca) : '',
        opcoes: Array.isArray(l.opcoes) ? l.opcoes.map(Number).filter(function (v) { return v > 0; }).slice(0, 5) : [],
        arquivos: Array.isArray(l.arquivos) ? l.arquivos.slice(0, 20).map(function (a) { return txt(a); }) : [],
        fotos_a_ler: Array.isArray(l.fotos_a_ler) ? l.fotos_a_ler.slice(0, 20).map(function (a) { return txt(a); }) : [],
        /* 1.2.0: o arquivo no Drive do robô (só https do Google Drive/Docs) */
        links: (Array.isArray(l.links) ? l.links : l.links ? [l.links] : []).map(function (a) { return txt(a, 300); }).filter(function (u) { return /^https:\/\/(drive|docs)\.google\.com\//.test(u); }).slice(0, 10)
      };
      CAMPOS.forEach(function (k) { d[k] = txt(l[k], k === 'descricao' || k === 'linha' ? 300 : 120); });
      var fc = fichaDe(l); if (fc) d.ficha = fc;   /* 1.3.0 (3.120); 1.5.0 (3.136): a ficha inteira */
      if (l.debito_automatico === false || (fc && fc.debito_automatico === false)) d.semDebito = true;
      if (l.pago_no_cartao === true || (fc && fc.pago_no_cartao === true)) d.noCartao = true;   /* 1.5.0: paga no cartão: nunca "pague" */
      var its = Array.isArray(l.itens) ? l.itens : fc && Array.isArray(fc.itens) ? fc.itens : null;
      /* 1.4.0 (3.135): os itens da compra (modulos/compra-itens.js) e o aviso de "Enviado/Entregue" (não é outra compra) */
      if (its) d.itens = its.slice(0, 100).map(function (it) {
        var c = it && it.categoria_sugerida && typeof it.categoria_sugerida === 'object' ? catDoRobo({ ficha: { categoria_sugerida: it.categoria_sugerida } }) : null;
        return { produto: txt(it && it.produto, 120), quantidade: Math.max(1, Math.round(num(it && it.quantidade) || 1)), valor: num(it && it.valor) != null ? n2(Math.abs(num(it.valor))) : 0, cat: c };
      }).filter(function (it) { return it.produto; });
      if (l.dividir_por_categoria === true) d.dividir = true;
      if (l.aviso_envio === true) d.avisoEnvio = true;
      var x = lista().find(function (y) { return y.id === id; });
      if (x) Object.assign(x, d);
      /* 1.7.2 (3.149): a declaração do IR é sempre reservada (só o chefe vê), venha da caixa que vier */
      var dec = !!(l.declaracao || String(l.subtipo || '').toLowerCase() === 'declaracao_ir');
      if (x && dec) x.escopo = 'reservado';
      else if (!x) {
        x = Object.assign({ id: id, escopo: dec || escopo !== 'casa' ? 'reservado' : 'casa', recebidoEm: new Date().toISOString(), estado: 'novo' }, d);
        var k = !dec && chaveDoc(x), igual = k ? lista().find(function (y) { return y.id !== id && !y.duplicadoDe && chaveDoc(y) === k; }) : null;
        if (igual) { x.duplicadoDe = igual.id; x.estado = 'dispensado'; igual.vezes = (igual.vezes || 1) + 1; lista().push(x); return true; }   /* 1.10.0 (3.151) */
        lista().push(x);
      }
      if (x.duplicadoDe) return true;
      processar(x);
      return true;
    },
    /* 3.143 (desempenho): só cruza de novo quando os dados mudaram (antes rodava a cada desenho de tela, pelo contador do 📥) */
    _dias: dias,   /* para o teste (3.143) */
    ligarTudo: function (forcar) {
      /* 1.10.0 (3.151): os repetidos que já estavam guardados, uma vez (fica o mais antigo; a decisão dele vale) */
      if (typeof ST !== 'undefined' && ST && ST.config && !ST.config.comprovantesDup3151) {
        ST.config.comprovantesDup3151 = true; var vistos = {};
        lista().slice().sort(function (a, b) { return String(a.recebidoEm || '').localeCompare(String(b.recebidoEm || '')); }).forEach(function (y) {
          if (y.duplicadoDe || (y.ficha && y.ficha.declaracao)) return; var k = chaveDoc(y); if (!k) return;
          if (!vistos[k]) { vistos[k] = y; return; }
          y.duplicadoDe = vistos[k].id; if (y.estado === 'novo') y.estado = 'dispensado'; vistos[k].vezes = (vistos[k].vezes || 1) + 1;
        });
      }
      var k = [Gasto.todos().length, Store.salvos || 0, lista().length, (ST.pagamentos || []).length, (ST.cartao_pendentes || []).length, window.PreAut ? PreAut.lista().length : 0].join('|');
      if (!forcar && k === API._chave && lista() === API._lista) return;
      passada = {};
      try { lista().forEach(processar); } finally { passada = null; }
      API._chave = k; API._lista = lista();
    },
    abertos: function () { return lista().filter(function (x) { return x.estado !== 'dispensado' && visivel(x); }); },
    /* o que pede a pessoa (📥) */
    pendencias: function () {
      var h = hoje();
      return API.abertos().filter(function (x) {
        if (x.fotos_a_ler && x.fotos_a_ler.length && !x.fotosLidas) return true;
        if (x.estado !== 'novo') return false;
        if (ilegivel(x)) return false;   /* 1.8.0: vai para "Não consegui ler" na lista, sem "Já paguei" */
        if (x.subtipo === 'compra') return !!(x.gastoId || (x.cands && x.cands.length) || (x.perto && x.perto.length));
        if (x.subtipo === 'boleto' || x.subtipo === 'fatura') return !x.noCartao && !!(x.vencimento || x.data) && dias(x.vencimento || x.data, h) <= 2;
        if (x.ficha && x.ficha.declaracao) return false;   /* 1.7.1 (3.146): a declaração do IR tem o item dela (modulos/irpf-dec.js) */
        return x.subtipo === 'outro' || x.subtipo === 'nota_fiscal';
      });
    },
    frase: function (x) {
      var s = rotSub(x.subtipo) + ' · ' + [quem(x), x.produto].filter(Boolean).join(' — ') + (x.valor != null ? ' · ' + valorTxt(x) : '') + (x.data ? ' · ' + I18n.data(x.data) : '');
      if (x.parcelas > 1) s += ' · ' + x.parcelas + 'x' + (x.valor_parcela ? ' ' + fmt(x.valor_parcela) : '');
      return s;
    },
    situacao: function (x) {
      var g = gasto(x.gastoId), h = hoje();
      if (x.estado === 'dispensado') return tr('dispensado', 'dismissed', 'descartado');
      switch (x.subtipo) {
        case 'compra':
          if (g) return '= ' + nomeG(g) + (x.estado === 'ok' ? ' ✓' : '');
          if (x.pendId) return '⏳ ' + tr('pendente no banco; liga quando o lançamento chegar', 'pending at the bank; links when the entry arrives', 'pendiente en el banco; se vincula cuando llegue el movimiento');
          if (x.cands && x.cands.length) return tr('Mais de um lançamento parecido: escolha qual é', 'More than one similar entry: pick the right one', 'Más de un movimiento parecido: elige cuál es');
          if (incertoDe(x)) return '⚠️ ' + tr('Valor incerto: confira olhando o comprovante', 'Unsure amount: check against the receipt', 'Importe dudoso: compruébalo mirando el comprobante') + ((x.opcoes || []).length ? ' (' + tr('pode ser ', 'could be ', 'puede ser ') + x.opcoes.map(fmt).join(' / ') + ')' : '');
          return tr('O cartão ainda não mostrou esta compra', 'Not on the card yet', 'Aún no aparece en la tarjeta');
        case 'reembolso': return x.arId ? tr('Em Valores a receber; sai quando o crédito cair', 'In Money to receive; goes away when the credit lands', 'En Valores a cobrar; sale cuando llegue el crédito') : '';
        case 'nota_fiscal': {
          var nf = notaDe(x);   /* 1.3.0 (3.123) */
          return [nf.servico ? nf.servico + (nf.data ? ' (' + I18n.data(nf.data) + ')' : '') : '', nf.beneficiario ? '👤 ' + tr('para ', 'for ', 'para ') + nf.beneficiario : '',
            nf.grupo && nf.sub ? tr('categoria: ', 'category: ', 'categoría: ') + ((GRUPOS[nf.grupo] || {}).nome || nf.grupo) + ' › ' + nf.sub : '',
            nf.desconto ? tr('desconto já aplicado (o valor da nota é o que foi pago)', 'discount already applied (the invoice amount is what was paid)', 'descuento ya aplicado (el importe de la factura es lo pagado)') : '',
            nf.extra ? tr('despesa escolar extra (ampliado/alimentação): não deduz no IR', 'extra school expense (extended day/meals): not tax-deductible', 'gasto escolar extra (horario ampliado/comida): no deduce en la renta') : '',
            x.compraId ? tr('ligada à compra', 'linked to the purchase', 'vinculada a la compra') : '',
            x.nfGastoId && !nf.extra ? (nf.educacao ? tr('educação: nota recebida (entra no IR)', 'education: invoice received (tax-deductible)', 'educación: factura recibida (deduce en la renta)') : tr('despesa médica: nota recebida', 'medical expense: invoice received', 'gasto médico: factura recibida')) : '',
            !x.compraId && !x.nfGastoId ? tr('guardada para o IR (nº, CNPJ e prestador)', 'kept for taxes (number, tax ID and provider)', 'guardada para la renta (nº, CIF y proveedor)') : ''].filter(Boolean).join(' · ');
        }
        case 'extrato_investimentos': { var tc = x.ficha && Number(x.ficha.total_carteira); return tr('extrato de ', 'statement of ', 'extracto del ') + br(x.data) + (isFinite(tc) && tc > 0 ? ' · ' + tr('total ', 'total ', 'total ') + fmt(tc, x.moeda) : ''); }
        case 'recibo_exterior': return x.reciboId ? (x.moeda === 'BRL' ? tr('Em Recibo × cartão (em reais: sem câmbio nem IOF)', 'In Receipt × card (in reais: no exchange rate or IOF)', 'En Recibo × tarjeta (en reales: sin cambio ni IOF)') : tr('Em Recibo × cartão (câmbio e IOF)', 'In Receipt × card (exchange rate and IOF)', 'En Recibo × tarjeta (cambio e IOF)')) : '';
        case 'boleto': case 'fatura': {
          if (x.pagoId) return tr('Pago: ', 'Paid: ', 'Pagado: ') + nomeG(gasto(x.pagoId) || {});
          if (x.noCartao) return '💳 ' + tr('Paga no cartão', 'Paid by card', 'Pagada con tarjeta') + (x.final ? tr(' final ', ' ending ', ' acabada en ') + x.final : '') + ': ' + tr('liga sozinha quando a cobrança aparecer', 'links on its own when the charge shows up', 'se vincula sola cuando aparezca el cargo');   /* 1.5.0 (3.136) */
          var v = x.vencimento || x.data, dd = v ? dias(v, h) : null, c = debito(x);
          var nc = !c && window.DebitoNaoCaiu ? DebitoNaoCaiu.paraTexto([quem(x), x.assunto, x.descricao].join(' ')) : null;   /* 1.1.1 (3.100) */
          return (c ? '⛔ ' + DebitoAuto.frase(c) + ' · ' : nc ? '⚠️ ' + tr('O débito automático não caiu: pague este boleto', 'The auto-debit did not go through: pay this slip', 'El débito automático no se hizo: paga este boleto') + ' · ' : '') +
            (dd == null ? '' : dd < 0 ? tr('venceu em ', 'was due on ', 'venció el ') + I18n.data(v) : dd === 0 ? tr('vence hoje', 'due today', 'vence hoy') : tr('vence em ', 'due on ', 'vence el ') + I18n.data(v));
        }
        default: return tr('Diga o que é', 'Say what it is', 'Di qué es');
      }
    }
  };

  /* ---------- telas ---------- */
  function botoes(x) {
    var b = function (acao, rot, extra) { return '<button type="button" class="btn sm" data-acao="' + acao + '" data-id="' + esc(x.id) + '"' + (extra || '') + '>' + esc(rot) + '</button>'; }, h = '';
    if (x.fotos_a_ler && x.fotos_a_ler.length && !x.fotosLidas)
      h += '<button type="button" class="btn sm" data-acao="cn-abrir">📷 ' + esc(tr('Foto a ler: abrir a leitura da foto', 'Photo to read: open the photo reader', 'Foto por leer: abrir la lectura de la foto')) + '</button>' + b('cp-foto-ok', tr('Já li a foto', 'Photo read', 'Foto leída'));
    if (x.estado === 'novo') {
      if (x.subtipo === 'compra' && x.gastoId) {
        var ci = window.CompraItens ? CompraItens.html(x, gasto(x.gastoId)) : '';   /* 1.4.0 (3.135): itens de categorias diferentes → dividir */
        if (ci) h += ci;
        else if (x.sugestao && x.sugestao.robo) h += '<span class="small cp-eisso">' + esc(tr('É isso? ', 'Is it this? ', '¿Es esto? ') + ((GRUPOS[x.sugestao.grupo] || {}).nome || x.sugestao.grupo) + (x.sugestao.sub ? ' › ' + x.sugestao.sub : '') +
          (x.sugestao.motivo ? ' (' + x.sugestao.motivo + ')' : '') + (x.produto ? ' — ' + tr('item: ', 'item: ', 'artículo: ') + x.produto : '')) + '</span> ' + b('cp-cat', '✓ ' + tr('É isso', 'Yes, that', 'Es eso'));   /* 1.3.0 (3.128) */
        else if (x.sugestao) h += b('cp-cat', tr('Usar ', 'Use ', 'Usar ') + ((GRUPOS[x.sugestao.grupo] || {}).nome || x.sugestao.grupo) + (x.sugestao.sub ? ' · ' + x.sugestao.sub : ''));
        h += b('cp-ok', tr('Está certo', 'Correct', 'Es correcto')) + b('cp-naoe', tr('Não é este lançamento', 'Not this entry', 'No es este movimiento'));
      }
      if (x.subtipo === 'compra' && !x.gastoId && x.perto && x.perto.length)
        h += x.perto.map(function (gid) { var g = gasto(gid); return g ? '<span class="small">' + esc(tr('No banco tem ', 'The bank has ', 'En el banco hay ') + fmt(g.valor) + tr(' nesse dia: é este?', ' on that day: is it this one?', ' ese día: ¿es este?')) + '</span>' + b('cp-esse', tr('É este', 'This one', 'Es este'), ' data-g="' + esc(gid) + '"') : ''; }).join('');
      if (x.subtipo === 'compra' && !x.gastoId && x.cands && x.cands.length)
        h += x.cands.map(function (gid) { var g = gasto(gid); return g ? b('cp-esse', '= ' + nomeG(g), ' data-g="' + esc(gid) + '"') : ''; }).join('');
      if ((x.subtipo === 'boleto' || x.subtipo === 'fatura') && !ilegivel(x)) h += b('cp-ok', tr('Já paguei', 'Already paid', 'Ya pagué'));   /* 1.8.0: o ilegível não tem "Já paguei" */
      if (x.subtipo === 'nota_fiscal') h += b('cp-ok', tr('Guardar', 'Keep', 'Guardar'));
      /* 1.8.0 (3.149): para "outro", opções de ENTENDER o que é (não o nome técnico do tipo) */
      if (x.subtipo === 'outro' && !ilegivel(x)) h += b('cp-tipo', tr('É renda (aluguel, reembolso que entra)', 'It is income (rent, a refund coming in)', 'Es un ingreso (alquiler, reembolso que entra)'), ' data-v="reembolso"') +
        b('cp-tipo', tr('É conta a pagar', 'It is a bill to pay', 'Es una factura a pagar'), ' data-v="boleto"') + b('cp-tipo', tr('É compra', 'It is a purchase', 'Es una compra'), ' data-v="compra"') +
        b('cp-ok', tr('Só informação (guardar)', 'Just information (keep)', 'Solo información (guardar)'));
    }
    /* 1.8.0 (3.149): extrato de cota de consórcio e demonstrativo de aluguel são informação: nada de "Dispensar" (sumia a cota) */
    if (x.ficha && x.ficha.consorcio) h += '<button type="button" class="btn sm" data-acao="cs-todos">' + esc(tr('Ver em Todos os consórcios', 'See in All consortia', 'Ver en Todos los consorcios')) + '</button>';
    else if (x.ficha && x.ficha.aluguel != null) h += '<button type="button" class="btn sm" data-acao="cp-renda">' + esc(tr('Ver em Renda', 'See in Income', 'Ver en Ingresos')) + '</button>';
    else if (x.estado !== 'dispensado') h += (window.Terceiros ? Terceiros.botao(x) : '') + b('cp-tirar', tr('Dispensar', 'Dismiss', 'Descartar'));
    return '<span class="inb-acoes" style="flex-wrap:wrap;gap:4px">' + h + '</span>';
  }
  function linha(x, tag) {
    /* 1.8.0 (3.149): o aluguel diz quando entra; o ilegível diz que não leu; todo item diz quando chegou */
    var f = x.ficha || {}, frase = f.aluguel != null && f.valor != null
      ? tr('Aluguel', 'Rent', 'Alquiler') + (/^\d{4}-\d{2}/.test(String(f.competencia || '')) ? ' ' + tr('de ', 'for ', 'de ') + I18n.data(String(f.competencia).slice(0, 7) + '-01').replace(/^\d{2}\//, '').replace(/\/\d{2}$/, '') : '') + ': ' + fmt(Number(f.valor) || 0) + (x.data ? tr(' entra em ', ' comes in on ', ' entra el ') + I18n.data(x.data) : '')
      : ilegivel(x) ? tr('Não consegui ler', 'Could not read it', 'No pude leerlo') + (quem(x) ? ' · ' + quem(x) : '') + (x.arquivo ? ' · ' + x.arquivo : '') : API.frase(x);
    return '<' + tag + ' class="inb-item cp-item" data-cp="' + esc(x.id) + '"><div><b>🧾 ' + esc(frase) + '</b><span class="t-sub">' +
      esc([ilegivel(x) ? tr('Abra o arquivo e diga o que é, ou dispense', 'Open the file and say what it is, or dismiss it', 'Abre el archivo y di qué es, o descártalo') : f.aluguel != null ? tr('renda prevista em Renda', 'expected income in Income', 'ingreso previsto en Ingresos') : API.situacao(x), chegou(x), x.pedido ? tr('pedido ', 'order ', 'pedido ') + x.pedido : '', x.numero ? 'nº ' + x.numero : '', x.cnpj ? 'CNPJ ' + x.cnpj : '', x.paraQuem ? '👤 ' + tr('para ', 'for ', 'para ') + x.paraQuem : ''].filter(Boolean).join(' · ')) + '</span>' +
      (window.FaturaConf ? FaturaConf.bloco(x) : '') +   /* 1.3.0 (3.122): a conferência da fatura do cartão */
      (x.links || []).map(function (u, i) { return ' <a class="small cp-link" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">📎 ' + esc(tr('arquivo', 'file', 'archivo') + ((x.links.length > 1) ? ' ' + (i + 1) : '')) + ' ↗</a>'; }).join('') + '</div>' + botoes(x) + '</' + tag + '>';
  }
  /* 1.8.0 (3.149): a lista em grupos — a declaração, o que precisa de você, o que não deu para ler e o que é só informação —,
     dos que chegaram por último para os mais antigos */
  function abrirLista() {
    API.ligarTudo();
    var porChegada = function (a, b) { return String(b.recebidoEm || b.data || '').localeCompare(String(a.recebidoEm || a.data || '')); };
    var todos = API.abertos().slice().sort(porChegada), pend = API.pendencias(), ehPend = {};
    pend.forEach(function (x) { ehPend[x.id] = 1; });
    var dec = todos.filter(deDeclaracao), acao = todos.filter(function (x) { return ehPend[x.id]; }),
      ruim = todos.filter(function (x) { return !ehPend[x.id] && !deDeclaracao(x) && ilegivel(x) && x.estado === 'novo'; }),
      info = todos.filter(function (x) { return !ehPend[x.id] && !deDeclaracao(x) && !(ilegivel(x) && x.estado === 'novo'); });
    var bloco = function (tit, l, aberto) { return l.length ? '<details class="inb-grupo cp-grupo"' + (aberto ? ' open' : '') + '><summary><b>' + esc(tit) + '</b> <span class="inb-n">' + l.length + '</span></summary><ul class="inb-lista">' + l.map(function (x) { return linha(x, 'li'); }).join('') + '</ul></details>' : ''; };
    var decH = dec.length ? '<ul class="inb-lista">' + dec.map(function (x) {
      var dc = x.ficha.declaracao;
      return '<li class="inb-item"><div><b>📄 ' + esc(tr('Declaração do IR ', 'Tax return ', 'Declaración de la renta ') + (dc.exercicio || '')) + '</b><span class="t-sub">' + esc(chegou(x)) + '</span></div><span class="inb-acoes">' +
        '<button type="button" class="btn sm primary" data-acao="ird-ver" data-id="' + esc(x.id) + '">' + esc(tr('Ver e confirmar', 'Review and confirm', 'Ver y confirmar')) + '</button></span></li>';
    }).join('') + '</ul>' : '';
    $('#genTitle').textContent = tr('Comprovantes a conferir', 'Receipts to check', 'Comprobantes por revisar');
    $('#genBody').innerHTML = Verter.html('<p class="small muted" style="margin:0 0 8px">' + esc(tr('Vieram dos e-mails, lidos pelo robô sem IA. Nenhum vira lançamento sozinho: cada um liga ao que o banco mandou.',
      'They came from e-mails read by the robot with no AI. None becomes an entry on its own: each links to what the bank sent.', 'Vienen de los correos que el robot leyó sin IA. Ninguno se convierte en movimiento solo: cada uno se vincula a lo que mandó el banco.')) + '</p>' +
      (todos.length ? '<div id="cpLista">' + decH +
        bloco(tr('Precisa de você', 'Needs you', 'Te necesita'), acao, true) +
        bloco(tr('Não consegui ler', 'Could not read', 'No pude leer'), ruim, true) +
        bloco(tr('Só informação', 'Just information', 'Solo información'), info, false) +
        (function () { var si = lista().filter(function (x) { return x.semInfo && x.estado === 'dispensado'; }).sort(porChegada); return si.length ? '<details class="cp-seminfo small muted"><summary>' + esc(si.length + tr(' e-mails sem informação (ver)', ' e-mails with no information (see)', ' correos sin información (ver)')) + '</summary><ul class="inb-lista">' + si.map(function (x) { return '<li class="small">' + esc([I18n.data(String(x.recebidoEm || x.data || '').slice(0, 10)), x.assunto || x.descricao || x.arquivo || x.id].filter(Boolean).join(' · ')) + '</li>'; }).join('') + '</ul></details>' : ''; })() + '</div>'
        : '<p class="small muted">' + esc(tr('Nenhum comprovante.', 'No receipts.', 'Ningún comprobante.')) + '</p>'));
    abrir('genModal');
  }
  function depois() { Store.salvar(); if (typeof renderInboxN === 'function') renderInboxN(); var b = document.getElementById('cpLista'); if (b) abrirLista(); else if (typeof render === 'function') render(); }
  function achar(el) { return lista().find(function (y) { return y.id === el.dataset.id; }); }

  MoneyModulos.registrar({
    id: 'comprovantes', versao: '1.11.0', colecoes: [COL],
    pontos: {
      'lancamentos.topo': function () {
        var n = API.abertos().length; if (!n) return '';
        var p = API.pendencias().length;
        return '<div class="row" style="margin:0 0 8px"><button type="button" class="btn sm" data-acao="cp-abrir">🧾 ' + esc(tr('Comprovantes a conferir', 'Receipts to check', 'Comprobantes por revisar')) + ' (' + (p || n) + ')</button></div>';
      },
      'lancamento.form': function (ctx) {
        var g = ctx && ctx.g, f = g && g.ficha; if (!f || !f.cid) return '';
        return '<div class="bloco-regra cp-ficha"><span class="bf-tit">🧾 ' + esc(tr('Comprovante do e-mail', 'E-mail receipt', 'Comprobante del correo')) + '</span><p class="small" style="margin:2px 0">' +
          esc([f.loja, f.produto, f.pedido ? tr('pedido ', 'order ', 'pedido ') + f.pedido : '', f.nf ? tr('nota ', 'invoice ', 'factura ') + f.nf : ''].filter(Boolean).join(' · ')) + '</p></div>';
      },
      'inbox.grupos': function () {
        API.ligarTudo();
        var l = API.pendencias().slice().sort(function (a, b) { return String(b.recebidoEm || b.data || '').localeCompare(String(a.recebidoEm || a.data || '')); }); if (!l.length) return [];   /* 1.9.0: mais novos primeiro */
        return [{ id: 'comprovantes', n: l.length, html: l.map(function (x) { return linha(x, 'li'); }).join('') }];
      }
    },
    acoes: {
      'cp-abrir': function () { abrirLista(); },
      'cp-renda': function () { fechar('genModal'); if (typeof abrirApp === 'function') abrirApp('budget'); if (typeof irPara === 'function') irPara('b-renda'); if (typeof render === 'function') render(); },
      'cp-ok': function (el) { var x = achar(el); if (!x) return; x.estado = 'ok'; x.sugestao = null; depois(); },
      'cp-cat': function (el) {
        var x = achar(el), g = x && gasto(x.gastoId); if (!g || !x.sugestao) return;
        var antes = Object.assign({}, g);
        Gasto.atualizar(g.id, { grupo: x.sugestao.grupo, sub: x.sugestao.sub, revisar: false, confirmadoEm: new Date().toISOString() });
        /* 1.3.0 (3.128): a resposta vira regra — a planilha e o robô aprendem (Espelho) e os da mesma origem acompanham (Origem) */
        var novo = gasto(g.id); if (novo) { delete novo.confianca; if (window.Espelho) Espelho.registrar(novo, antes); if (window.Origem && Origem.depoisDe) Origem.depoisDe(novo, antes); }
        x.estado = 'ok'; x.sugestao = null; depois();
      },
      'cp-naoe': function (el) {
        var x = achar(el), g = x && gasto(x.gastoId); if (!x) return;
        if (g && g.ficha && g.ficha.cid === x.id) delete g.ficha;
        x.naoE = (x.naoE || []).concat(x.gastoId); x.gastoId = ''; x.sugestao = null; x.cands = []; x.estado = 'novo';
        depois();
      },
      'cp-esse': function (el) { var x = achar(el), g = x && gasto(el.dataset.g); if (!g) return; ligarCompra(x, g); depois(); },
      'cp-tipo': function (el) { var x = achar(el); if (!x) return; x.subtipo = el.dataset.v; x.estado = 'novo'; processar(x); depois(); },
      'cp-foto-ok': function (el) { var x = achar(el); if (!x) return; x.fotosLidas = true; depois(); },
      'cp-tirar': function (el) { var x = achar(el); if (!x) return; x.estado = 'dispensado'; var g = gasto(x.gastoId); if (g && g.ficha && g.ficha.cid === x.id) delete g.ficha; depois(); }
    },
    /* 3.143 (desempenho): um lote do robô (centenas de lançamentos de uma vez) cruza uma vez só, no fim do lote, e não a cada um */
    ouvir: { 'gasto.novo': function () { if (!lista().length || API._lote) return; API._lote = 1; Promise.resolve().then(function () { API._lote = 0; API.ligarTudo(); }); } }
  });
  window.Comprovantes = API;
})();

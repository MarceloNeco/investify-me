/* =====================================================================
   modulos/declaracao-escolhas.js — importar a declaração do IR COM ESCOLHAS (3.65)        1.5.1 · 29/Nov/2026
   ---------------------------------------------------------------------
   O QUE FAZ (leitura por texto, como já era; nada de IA)
     Ao importar a declaração (FiscalONE → Declarações), antes de salvar, uma lista de escolhas, cada uma com uma frase:
     [x] Patrimônio com os Bens e Direitos de 31/12: imóveis, veículos, consórcio e previdência entram como patrimônio
         SEM LIQUIDEZ (modulos/patrimonio-iliquido.js), com "de quem é" e a dívida do financiamento ao lado (se a
         declaração trouxer). Os que já existem são atualizados; os novos vêm marcados (desde a 1.2.0; a decisão de cada item fica lembrada).
         Contas e investimentos aparecem para conferir no InvestifyONE (não viram posição sozinhos).
     [ ] Restituição como renda prevista (DESMARCADO: pode cair na malha, atrasar ou vir errada). Marcando, vira um
         compromisso de renda numa data só (a do lote), "a confirmar" quando cair.
     [ ] Imposto a pagar → compromissos (cota única ou até 8 quotas, no último dia útil de cada mês, a partir de maio).
     [x] Conferir as deduções (saúde e educação) da declaração com os lançamentos marcados para IR no app: o que falta
         de um lado ou do outro.
     1.1.0 (3.70, pedido do dono): a declaração preenche também o InvestifyONE e o BudgetONE, sempre como ESCOLHA:
     [x] InvestifyONE: "Montar ou atualizar a carteira com os investimentos de 31/12/<ano>": os bens líquidos viram
         posições no formato do modulos/importar-posicoes.js (ImportarPosicoes.preparar/importar): 03.01 com ticker e
         QTDE → ação (no exterior: USD); 07.99 ETF → ETF; 04.02 → bond ou renda fixa (conta de investimento → caixa);
         07.01 → fundo; 04.01 → poupança; 06.xx → caixa. Bem com 31/12 = 0 (vendido) não entra. O que já existe (o
         mesmo bem da declaração, o mesmo ticker, o nome ou o CNPJ) vem desmarcado. Preço médio de ativo em dólar: o
         R$ declarado ÷ qtd ÷ o dólar de 31/12 do campo "Dólar de 31/12/<ano> (PTAX)" (vem com o dólar de hoje; a carteira
         guarda o preço médio na moeda do ativo); o valor em R$ da declaração fica na nota. Sem dólar (sem internet), o
         campo vem vazio e o que é em moeda estrangeira fica desmarcado com "falta o dólar" (nunca pm = 0).
         Sem liquidez: grupo 01 sempre imóvel; 02 (veículo) e 99.05 (consórcio) = outro; 99.xx com VGBL/PGBL/PREVID =
         previdência; 03.99 (SCP) = participação. O nome curto (nomeCurto) corta em " - ", "R$", "VALOR" ou vírgula com
         espaço, nunca no ponto de um número ("RENEGADE 1.8"), até 50 caracteres na palavra inteira.
     "De quem é": a descrição com "CONJUGE" ou o nome de alguém do cadastro já vem com essa pessoa escolhida. Pessoa do
     cadastro = pelo nome, pelo apelido ou pelo primeiro nome, sem acento (achaPessoa): nunca uma segunda pessoa igual.
     [x] Dependentes → Pessoas (só os que faltam; da casa; "dependente no IR").
     [x] Fontes pagadoras → Rendas (desmarcada se já existir).
     [ ] Pagamentos que parecem conta fixa (escola, plano de saúde) → compromisso em Custos, com o valor anual ÷ 12.
     A linha "A declaração de <ano+1> já começa com N bens, N dependentes e N fontes desta" (Tax: baseProxima).
     Tudo o que nasce daqui fica no cofre RESERVADO (escopo 'reservado'); a visão da casa não vê nada disso.
     1.2.0 (3.146, pedido do dono: "confirmar o que entra no patrimônio, e aprender com isso"):
     · A declaração também vem do arquivo .DEC (modulos/irpf-dec.js: o escolhido à mão e o do robô): o ticker e a quantidade
       vêm prontos (b.ticker, b.qtd) e valem antes do palpite pela descrição.
     · Quem vem marcado: o NOVO vem marcado; o que já existe fica como era (patrimônio sem liquidez: "atualizar" marcado; carteira:
       "já existe — atualizar?" desmarcado = Pular); vem DESMARCADO a conta pequena (grupo 06 até R$ 1.000: o banco já traz) e o que a pessoa já recusou.
     · A decisão de cada item fica guardada (ST.tax.decisoesBens, no cofre reservado como o resto do FiscalONE), pela chave
       ticker ou grupo + descrição normalizada: marcado = "entra"; desmarcado quando vinha marcado (ou já tinha decisão) = "não
       quero no patrimônio". No ano seguinte a decisão guardada manda; os recusados aparecem juntos em "Você não quis no
       patrimônio" (fechado, dá para marcar de novo).
     1.2.1 (3.147): a tela inteira em espanhol (antes só PT/EN; ES rascunho, revisar).
     1.3.0 (3.150, ficha docs/specs/declaracao.md, "pode" do dono): a conferência nova. Seções pelo código da Receita (01 Imóveis, 02
       Veículos, Consórcios, 03…99), cada uma com a quantidade, o total "em 31/12/AAAA" e marcar/desmarcar tudo; cada item com o selo
       novo / atualiza / pula (recusado antes, ou o app tem um valor mais novo: data depois de 31/12, ou o carro pela FIPE de hoje) e,
       nos bens sem liquidez, [editar] nome e tipo (lembrados); veículo vira o tipo "Carro ou moto" e liga ao carro que já existe; chaves
       fortes (matrícula, IPTU, RENAVAM); bens reservados; Dívidas (o registro 28 e o "saldo devedor" escrito no bem) com o saldo que a
       pessoa confirma e "seguro que quita no falecimento"; fontes pagadoras desmarcadas; R$ com ponto de milhar; tabela no computador.
     1.3.1 (3.150.2): declaração de ano mais velho que uma já salva entra só no histórico (soHistorico); o saldo devedor e o grupo/cota
       tirados também do texto (o PDF não tem esses campos); as chaves fortes comparadas sem pontos, traços nem zeros à esquerda.
   API (window.DeclEscolhas)
     html(d) · ler() · aplicar(d, escolhas) → resumo · conferir(d) → {saude:{dec, app, so*}, educacao:{…}}
     posicoes(d) → {lista (a do ImportarPosicoes, com bem e dono), conferir: [bens sem tipo]} · budget(d) · baseProxima(d)
   PONTOS QUE USA
     declaracao.escolhas (abrirDeclaracao, só quando é nova) · salvarDeclaracaoTela chama ler() e aplicar()
   ===================================================================== */
(function () {
  'use strict';
  function pt() { return typeof I18n === 'undefined' || I18n.atual === 'pt'; }
  function tr(a, b, c) { return pt() ? a : (c != null && I18n.atual === 'es' ? c : b); }
  function N(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  var SEM_LIQUIDEZ = { '01': 'imovel', '02': 'outro', '99': 'outro' };
  /* 3.70 (dados reais): imóvel é sempre imóvel ("QUITADO VIA CONSORCIO" na descrição não muda isso); consórcio só no 99.05;
     previdência só com VGBL/PGBL/PREVID na descrição; 03.99 (SCP) = participação; veículo = 'outro' (não há tipo veículo) */
  function tipoIliq(b) {
    var cod = b.grupo + '.' + b.codigo, desc = String(b.desc || '');
    if (b.grupo === '01') return 'imovel';
    if (b.grupo === '02') return 'carro';   /* 1.3.0 (3.150, RN-20): veículo é o tipo "Carro ou moto" de verdade (antes 'outro') */
    if (cod === '03.99') return 'empresa';
    if (b.grupo === '99') return /\b(VGBL|PGBL)\b|PREVID/i.test(desc) ? 'previdencia' : 'outro';
    return SEM_LIQUIDEZ[b.grupo] || '';
  }
  function fora(b) { return /estados unidos|exterior|united states/i.test(b.local || '') || /\b(AVENUE|NOMAD|INTERACTIVE|SCHWAB|INTER US|WISE)\b/i.test(b.desc || ''); }
  function num(t) { return Number(String(t).replace(/\./g, '').replace(',', '.')); }
  function qtdDe(desc) { var m = /QTDE?\s*E?\s*:?\s*(\d+(?:\.\d{3})*(?:,\d+)?)/i.exec(String(desc).replace(/QTD\s+E\b/i, 'QTDE')); return m ? num(m[1]) : 0; }
  /* o campo "Dólar de 31/12/<ano> (PTAX)"; sem o campo na tela, o dólar de hoje */
  function lerDolar() { var f = document.getElementById('deDolar'); if (!f) return dolar(); return Number(String(f.value || '').replace(',', '.')) || 0; }
  function dolar() { return typeof Mercado !== 'undefined' && Mercado.cambio && Mercado.cambio.USD ? Number(Mercado.cambio.USD.p) || 0 : 0; }
  function decRef(b) { return b.grupo + '.' + b.codigo + '|' + N(b.desc).slice(0, 40); }
  /* 1.2.0 (3.146): a decisão de cada item ("entra" | "nao"), pela chave ticker ou grupo + descrição normalizada */
  function chaveDec(b) { return b.ticker ? 'T:' + N(b.ticker) : b.grupo + '|' + N(b.desc).slice(0, 60); }
  function decisoes() { if (typeof ST === 'undefined' || !ST) return {}; ST.tax = ST.tax || {}; return (ST.tax.decisoesBens = ST.tax.decisoesBens || {}); }
  function decisao(b) { return decisoes()[chaveDec(b)] || ''; }
  function pequena(b) { return b.grupo === '06' && (b.depois || 0) <= 1000; }
  /* ---------- 1.3.0 (3.150): a conferência nova (ficha docs/specs/declaracao.md, RN-14 a RN-26) ---------- */
  function anoDe(d) { return d.anoCalendario || ((d.exercicio || new Date().getFullYear()) - 1); }
  function fimAno(d) { return anoDe(d) + '-12-31'; }
  /* RN-14: "em 31/12/AAAA" escrito sempre (EN no formato de lá) */
  function data3112(d) { return I18n && I18n.atual === 'en' ? '12/31/' + anoDe(d) : '31/12/' + anoDe(d); }
  function em3112(d) { return tr('em ', 'on ', 'a ') + data3112(d); }
  function dataBr(iso) { var s = String(iso || ''); return /^\d{4}-\d{2}-\d{2}/.test(s) ? (I18n && I18n.atual === 'en' ? s.slice(5, 7) + '/' + s.slice(8, 10) + '/' + s.slice(0, 4) : s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4)) : s; }
  /* RN-25: R$ com ponto de milhar, também ao digitar (o campo formata ao sair) */
  function rsCampo(v) { var n = Number(v) || 0; return n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function rsLer(t) { var x = String(t == null ? '' : t).replace(/R\$|\s/g, ''); if (/,/.test(x)) x = x.replace(/\./g, '').replace(',', '.'); var n = Number(x); return isFinite(n) ? Math.round(n * 100) / 100 : 0; }
  /* RN-20: o nome e o tipo escolhidos ficam lembrados pela mesma chave da decisão */
  function nomesGuardados() { if (typeof ST === 'undefined' || !ST) return {}; ST.tax = ST.tax || {}; return (ST.tax.nomesBens = ST.tax.nomesBens || {}); }
  function lembrado(b) { return nomesGuardados()[chaveDec(b)] || {}; }
  /* RN-15: o consórcio tem seção própria, logo depois de Veículos */
  function consorcioDe(b) { return b.grupo + '.' + b.codigo === '99.05' || (b.grupo !== '01' && /CONS[OÓ]RCIO/i.test(b.desc || '') && (!!b.grupoConsorcio || /\bGRUPO\b/i.test(b.desc || ''))); }
  var ORDEM = ['01', '02', 'CONS', '03', '04', '05', '06', '07', '08', '99'];
  /* 1.4.0 (3.151.1, dono; ficha declaracao RN-27): as seções de investimento vêm DESMARCADAS sempre — a declaração traz o CUSTO em 31/12 e
     o valor de hoje vem dos extratos. Marcar uma vez fica lembrado ("entra") no ano seguinte. Exterior também. */
  var INVEST = ['03', '04', '07', '08'];
  function investimento(b) { return INVEST.indexOf(secaoDe(b)) >= 0 || fora(b); }
  function secaoDe(b) { if (consorcioDe(b)) return 'CONS'; return ORDEM.indexOf(b.grupo) >= 0 ? b.grupo : '99'; }
  function nomeSecao(k) {
    if (k === 'CONS') return tr('Consórcios', 'Consortiums', 'Consorcios');
    var g = (typeof Tax !== 'undefined' && Tax.GRUPOS_BENS && Tax.GRUPOS_BENS[k]) || {};
    return g[pt() ? 'pt' : (I18n.atual === 'es' ? 'es' : 'en')] || k;
  }
  function icoSecao(k) { return k === 'CONS' ? '🤝' : (((typeof Tax !== 'undefined' && Tax.GRUPOS_BENS && Tax.GRUPOS_BENS[k]) || {}).ico || '📦'); }
  var TIPOS_IL = ['imovel', 'carro', 'outro', 'previdencia', 'empresa'];
  function rotTipo(t) { var x = window.PatrimonioIliquido && PatrimonioIliquido.TIPOS[t]; var r = { imovel: tr('Imóvel', 'Property', 'Inmueble'), carro: tr('Veículo', 'Vehicle', 'Vehículo'), outro: tr('Outro (consórcio…)', 'Other (consortium…)', 'Otro (consorcio…)'), previdencia: tr('Previdência', 'Pension', 'Previsión'), empresa: tr('Participação', 'Company stake', 'Participación') }; return r[t] || (x ? x[pt() ? 'pt' : 'en'] : t); }
  function selo(k) { var r = { novo: tr('novo', 'new', 'nuevo'), atualiza: tr('atualiza', 'updates', 'actualiza'), pula: tr('pula', 'skips', 'omite'), mao: tr('à mão', 'by hand', 'a mano') }; return '<span class="dec-selo dec-selo-' + k + '">' + esc(r[k] || k) + '</span>'; }
  /* 1.3.1 (3.150.2): o que o leitor do .DEC já tira da discriminação, tirado também do texto (o PDF não tem esses campos) */
  function completar(b) {
    var t = String(b.desc || '');
    if (!(b.saldoDevedor > 0)) {
      var m = /SALDO DEVEDOR[^0-9R]*(?:\d{4}\s*)?R\$\s*([\d.]+,\d{2})(?:(?:\s*\/\s*\d{4}\s*R\$\s*([\d.]+,\d{2}))*)/i.exec(t), v = '';
      if (m) { var ult = m[0].match(/R\$\s*([\d.]+,\d{2})/g) || []; v = ult.length ? ult[ult.length - 1].replace(/^R\$\s*/, '') : ''; }
      else { var m2 = /SALDO DEVEDOR\b.{0,60}?R\$\s*([\d.]+,\d{2})/i.exec(t); if (m2) v = m2[1]; }
      if (v) b.saldoDevedor = rsLer(v);
    }
    if (!b.grupoConsorcio && /CONS[OÓ]RC/i.test(t)) { var gc = /GRUPO\W*([A-Z0-9]{2,8})\b[\s\S]{0,40}?COTA\W*(\d{1,5})/i.exec(t); if (gc) { b.grupoConsorcio = gc[1]; b.cota = gc[2]; } }
    return b;
  }
  /* a mesma chave escrita de jeitos diferentes (pontos, traço, zeros à esquerda) */
  function chave(x) { return String(x || '').replace(/\W/g, '').replace(/^0+/, '').toUpperCase(); }
  /* RN-19: o mesmo bem por chave forte (matrícula, IPTU, RENAVAM), depois a referência da declaração, depois o nome */
  function acharBem(b, nome, d) {
    if (!window.PatrimonioIliquido) return null;
    var l = PatrimonioIliquido.lista(), ref = decRef(b);
    var f = l.find(function (x) { return (b.matricula && chave(x.matricula) === chave(b.matricula)) || (b.iptu && chave(x.iptu) === chave(b.iptu)) || (b.renavam && chave(x.renavam) === chave(b.renavam)); }) ||
      l.find(function (x) { return x.decRef && x.decRef === ref; }) || l.find(function (x) { return N(x.nome) === N(nome) || N(x.nome) === N(nomeBem(b)); });
    /* #6 do dono: o veículo da declaração liga ao carro que já está no app (com FIPE), sem criar outro: um carro só de cada lado */
    if (!f && b.grupo === '02' && d) {
      var carros = l.filter(function (x) { return x.tipo === 'carro'; }), veics = (d.itensBens || []).filter(function (y) { return y.grupo === '02' && y.depois > 0; });
      if (carros.length === 1 && veics.length === 1) f = carros[0];
    }
    return f || null;
  }
  /* RN-17: o app já tem um valor mais novo que 31/12 (data depois do fim do ano, ou o carro que vale pela FIPE de hoje) */
  function maisNovo(ja, d) {
    if (!ja) return '';
    if (ja.tipo === 'carro' && ja.carro && ja.carro.fipe && !ja.valorManual) return ja.carro.fipe.data || ja.data || 'FIPE';
    return ja.data && ja.data > fimAno(d) ? ja.data : '';
  }
  /* marcado de saída: a decisão guardada manda; senão o novo vem marcado e a conta pequena não */
  function marcaInicial(b, padrao) { var dc = decisao(b); return dc ? dc === 'entra' : (padrao && !pequena(b)); }
  function guardar(b, marcado, padrao) {
    var k = chaveDec(b), o = decisoes();
    if (marcado) o[k] = 'entra'; else if (padrao || o[k]) o[k] = 'nao';
  }
  /* o bem líquido da declaração no formato do importar-posicoes (null = não sabe o tipo: fica para conferir) */
  function posicaoDe(b, d, usd) {
    var desc = String(b.desc || '').replace(/\s+/g, ' ').trim(), ex = fora(b), cod = b.grupo + '.' + b.codigo, v = b.depois;
    var exe = d.exercicio || (d.anoCalendario + 1), data = (d.anoCalendario || exe - 1) + '-12-31';
    var nota = tr('da declaração ', 'from the return ', 'de la declaración ') + exe, emUsd = function (x) { return usd ? Math.round(x / usd * 100) / 100 : 0; };
    var notaUsd = nota + tr(' · custo em R$ da declaração: ', ' · cost in R$ on the return: ', ' · coste en R$ en la declaración: ') + fmt(v) + (usd ? tr(' (dólar de 31/12: ', ' (dollar on 31/12: ', ' (dólar del 31/12: ') + String(usd).replace('.', ',') + ')' : '');
    var primeira = desc.split(' ')[0] || '', q = b.qtd > 0 ? b.qtd : qtdDe(desc);
    if (cod === '03.01' || cod === '07.99') {
      var m = b.ticker ? [b.ticker, b.ticker] : cod === '07.99' ? (/\(ETF\s+([A-Z0-9.]{1,8})\)/i.exec(desc) || /\bETF\s+([A-Z][A-Z0-9.]{1,7})\b/.exec(desc)) : /^\S+\s+([A-Z][A-Z0-9.]{0,7})\s+-\s+/.exec(desc);
      if (!m || !(q > 0)) return null;
      var nome = desc.replace(/^\S+\s+/, '').replace(/\s*-?\s*QTDE?\s*E?\s*:?\s*[\d.,]+.*$/i, '').replace(/^[A-Z0-9.]+\s+-\s+/, '').replace(/^ETF\s*\([^)]*\)\s*-?\s*/i, '').trim();
      if (ex) return { ticker: m[1], nome: nome, tipo: cod === '07.99' ? 'etf-us' : 'acao-us', inst: primeira, qtd: q, pm: emUsd(v / q), moeda: 'USD', data: data, notas: notaUsd };
      return { ticker: m[1], nome: nome, tipo: cod === '07.99' ? 'etf-br' : 'acao-br', inst: primeira, qtd: q, pm: Math.round(v / q * 100) / 100, data: data, notas: nota };
    }
    var nomeLivre = nomeCurto(desc);
    if (b.grupo === '06' || (cod === '04.02' && /CONTA DE INVEST/i.test(desc)))
      return ex ? { tipo: 'caixa', nome: nomeLivre, inst: primeira, moeda: 'USD', qtd: emUsd(v), pm: usd ? Math.round(usd * 10000) / 10000 : 0, data: data, notas: notaUsd }
                : { tipo: 'caixa', nome: nomeLivre, inst: primeira, moeda: 'BRL', qtd: v, pm: 1, data: data, notas: nota };
    if (cod === '04.02') return ex ? { tipo: 'bond-us', ticker: nomeLivre, nome: nomeLivre, inst: primeira, pm: emUsd(v), valorAtual: emUsd(v), data: data, notas: notaUsd }
                                   : { tipo: 'renda-fixa', ticker: nomeLivre, nome: nomeLivre, inst: primeira, pm: v, ix: 'CDI', data: data, notas: nota };
    if (cod === '04.01') return { tipo: 'renda-fixa', ticker: nomeLivre, nome: nomeLivre, inst: primeira, pm: v, ix: 'POUP', taxa: 0, data: data, notas: nota };
    if (cod === '07.01') return { tipo: 'fundo', ticker: nomeLivre, nome: nomeLivre, inst: primeira, pm: v, valorAtual: v, data: data, notas: nota };
    return null;
  }
  /* 3.70: alguém do cadastro pelo nome, pelo apelido ou pelo primeiro nome (sem acento, sem maiúscula): a declaração traz o nome
     completo; o cadastro pode ter "Beta" com o apelido, ou só o primeiro nome. Nunca cria uma segunda pessoa igual */
  function nomesDe(p) {
    var l = [Pessoas.nomeCompleto(p), p.nome, p.apelido, Pessoas.rotulo(p)].concat(p.aliases || []).map(N).filter(Boolean);
    l.slice().forEach(function (x) { var w = x.split(' ')[0]; if (w.length >= 3 && l.indexOf(w) < 0) l.push(w); });
    return l;
  }
  function achaPessoa(nome) {
    if (!window.Pessoas || !N(nome)) return null;
    var p = Pessoas.achar(nome); if (p) return p;
    var k = N(nome), w = k.split(' ')[0];
    return Pessoas.ativas().find(function (x) { var l = nomesDe(x); return l.indexOf(k) >= 0 || (w.length >= 3 && l.indexOf(w) >= 0); }) || null;
  }
  /* 1.5.0 (3.151.1, ficha declaracao RN-35): quem é o declarante, em qualquer família (nada fixo de ninguém): (1) o primeiro nome do
     declarante que veio na declaração (d.titular; do robô, titular_primeiro_nome), casado com as pessoas da casa pelo primeiro nome;
     (2) senão, a pessoa logada, se for da casa; (3) senão, o chefe (o primeiro responsável da casa) */
  function casaDe() { return window.Pessoas ? Pessoas.ativas().filter(function (p) { return p.tipo === 'casa'; }) : []; }
  function declarante(d) {
    var casa = casaDe(); if (!casa.length) return null;
    var t = N((d && d.titular) || '').split(' ')[0];
    if (t) { var p1 = casa.find(function (p) { return N(p.nome).split(' ')[0] === t || nomesDe(p).indexOf(t) >= 0; }); if (p1) return p1; }
    var eu = Pessoas.minhaFicha && Pessoas.minhaFicha(); if (eu && casa.indexOf(eu) >= 0) return eu;
    return casa.find(function (p) { return p.papel === 'responsavel'; }) || casa[0];
  }
  /* de quem é: o nome de alguém do cadastro na descrição; "CONJUGE" = a outra pessoa responsável; bem de dependente = o dependente
     (pelo nome; com um dependente só, ele); senão, o declarante. Nunca "titular" (RN-35). '' só no bem de dependente sem como saber (P-D1) */
  function donoDe(desc, d, deDep) {
    if (!window.Pessoas) return '';
    var t = ' ' + N(desc) + ' ', casa = casaDe(), dec = declarante(d);
    var achou = casa.find(function (p) { return nomesDe(p).concat((p.banco || []).map(N)).some(function (n) { return n.length >= 3 && t.indexOf(' ' + n + ' ') >= 0; }); });
    if (achou) return achou.id;
    if (/CONJUGE|CONJUGUE|ESPOSA|MARIDO/i.test(N(desc).toUpperCase())) {
      var resp = casa.filter(function (p) { return p.papel === 'responsavel' && p !== dec; });
      if (resp.length === 1) return resp[0].id;
    }
    if (deDep) { var deps = casa.filter(function (p) { return p.papel === 'dependente'; }); return deps.length === 1 ? deps[0].id : ''; }
    return dec ? dec.id : '';
  }
  function jaNaCarteira(it, b) {
    var ref = decRef(b);
    return (ST.posicoes || []).find(function (p) {
      if (p.decRef && p.decRef === ref) return true;
      if (b.cnpj && p.cnpj && p.cnpj === b.cnpj) return true;
      if (it.tipo !== 'caixa' && it.ticker && N(p.ticker) === N(it.ticker) && p.tipo === it.tipo) return true;
      return !!it.nome && N(p.nome) === N(it.nome) && N(p.inst) === N(it.inst);
    }) || null;
  }
  /* 3.70: o nome curto do bem — corta em " - ", em "R$", em "VALOR" ou numa vírgula/ponto e vírgula seguido de espaço (nunca
     no ponto ou na vírgula de um número: "RENEGADE 1.8"), e no máximo 50 caracteres, na palavra inteira */
  function nomeCurto(t) {
    var x = String(t || '').replace(/\s+/g, ' ').trim();
    x = x.split(/\s+-\s+|\s*R\$|\s+VALOR\b|[,;]\s|\.\s(?=[A-Za-zÀ-ú])/i)[0].trim();
    if (x.length > 50) { x = x.slice(0, 51); x = x.slice(0, x.lastIndexOf(' ') > 20 ? x.lastIndexOf(' ') : 50); }
    return x.replace(/[\s,;.:/-]+$/, '');
  }
  function nomeBem(b) { return nomeCurto(b.desc) || (tr('Bem ', 'Asset ', 'Bien ') + b.grupo + '.' + b.codigo); }
  /* pagamentos da declaração: códigos de saúde (09–26) e educação (01–02) */
  function classe(cod) { var c = Number(cod); return c >= 1 && c <= 2 ? 'educacao' : (c >= 9 && c <= 26 ? 'saude' : ''); }
  function casaOpcoes() { return window.Pessoas ? Pessoas.ativas().filter(function (p) { return p.tipo === 'casa'; }) : []; }

  var API = {
    rsLer: rsLer, rsCampo: rsCampo,
    bens: function (d) {
      (d.itensBens || []).forEach(completar);
      return (d.itensBens || []).map(function (b, i) {
        var lem = lembrado(b), tp = lem.tipo || tipoIliq(b); if (!tipoIliq(b) || !(b.depois > 0)) return null;
        var nome = lem.nome || nomeBem(b), ja = acharBem(b, nome, d), dc = decisao(b), novo = maisNovo(ja, d);
        /* 1.3.0 (RN-16, RN-17): o selo — novo, atualiza ou pula (recusado antes, ou o app tem um valor mais novo) */
        var sl = dc === 'nao' ? 'pula' : !ja ? 'novo' : novo ? 'pula' : 'atualiza';
        var motivo = dc === 'nao' ? tr('você não quis antes', 'you declined it before', 'no lo quisiste antes') : novo ? (novo === 'FIPE' ? tr('o app usa o valor de hoje (FIPE)', 'the app uses today\'s value (FIPE)', 'la app usa el valor de hoy (FIPE)') : tr('o app tem um valor mais novo (', 'the app has a newer value (', 'la app tiene un valor más nuevo (') + dataBr(novo) + ')') : '';
        return { i: i, b: b, tipo: tp, nome: nome, ja: ja, selo: sl, motivo: motivo, padrao: !pequena(b), marcado: sl === 'pula' ? false : ja ? true : marcaInicial(b, true) };
      }).filter(Boolean);
    },
    /* 1.3.0 (RN-15, RN-16, RN-24): as seções pelo código da Receita, cada item com o selo; no computador, uma tabela */
    secoes: function (d, ps) {
      ps = ps || API.posicoes(d, lerDolar()); var casa = casaOpcoes(), bens = API.bens(d), linhas = {};
      var add = function (k, valor, html) { (linhas[k] = linhas[k] || { n: 0, total: 0, h: [] }); linhas[k].n++; linhas[k].total += valor || 0; linhas[k].h.push(html); };
      /* 1.5.0 (RN-35): só as pessoas, o rótulo fora da caixa; sem "titular" */
      var donoSel = function (cls, attr, atual) { return '<label class="small dec-dono-l">' + esc(tr('De quem é', 'Whose', 'De quién es')) + ' <select class="' + cls + '" ' + attr + '>' +
        (atual ? '' : '<option value="" selected>' + esc(tr('— escolha —', '— choose —', '— elige —')) + '</option>') +
        casa.map(function (p) { return '<option value="' + esc(p.id) + '"' + (atual === p.id ? ' selected' : '') + '>' + esc(Pessoas.rotulo(p)) + '</option>'; }).join('') + '</select></label>'; };
      var linha = function (ck, nome, sub, tipo, dono, valor, sl, edit, desc) {
        /* 1.4.0 (RN-30): a discriminação inteira da declaração, que abre ao tocar no nome (Enter/Espaço também) */
        return '<li class="dec-item" data-v="' + (Number(valor) || 0) + '">' + '<label class="dec-c-ck">' + ck + '</label> <span class="dec-c-nome' + (desc ? ' dec-abre" tabindex="0" role="button" aria-expanded="false" title="' + esc(tr('Toque para ver tudo', 'Tap to see everything', 'Toca para ver todo')) : '') + '">' + esc(nome) + (sub ? ' <span class="tiny muted dec-c-sub">' + esc(sub) + '</span>' : '') +
          (desc ? '<span class="tiny muted dec-mais">' + esc(desc) + '</span>' : '') + '</span> ' +
          '<span class="dec-c-tipo small muted">' + esc(tipo) + '</span> <span class="dec-c-dono">' + dono + '</span> <span class="dec-c-valor num"><b>' + fmt(valor) + '</b></span> <span class="dec-c-selo">' + selo(sl) + '</span> ' + (edit || '') + '</li>';
      };
      bens.forEach(function (x) {
        var b = x.b, cod = b.grupo + '.' + (b.codigoReceita || b.codigo);
        var edit = '<details class="dec-c-edit"><summary class="small">' + esc(tr('editar', 'edit', 'editar')) + '</summary><label class="small">' + esc(tr('Nome', 'Name', 'Nombre')) + ' <input type="text" class="de-nome" data-i="' + x.i + '" maxlength="60" value="' + esc(x.nome) + '"></label>' +
          '<label class="small">' + esc(tr('Tipo', 'Type', 'Tipo')) + ' <select class="de-tipo" data-i="' + x.i + '">' + TIPOS_IL.map(function (t) { return '<option value="' + t + '"' + (t === x.tipo ? ' selected' : '') + '>' + esc(rotTipo(t)) + '</option>'; }).join('') + '</select></label></details>';
        add(secaoDe(b), b.depois, linha('<input type="checkbox" class="de-bem" data-i="' + x.i + '"' + (x.marcado ? ' checked' : '') + ' aria-label="' + esc(x.nome) + '">', x.nome,
          [cod, x.motivo].filter(Boolean).join(' · '), rotTipo(x.tipo), donoSel('de-dono', 'data-i="' + x.i + '"', donoDe(b.desc, d, b.deDependente)), b.depois, x.selo, edit, b.desc));
      });
      ps.lista.forEach(function (x, k) {
        var it = x.item || {}, b = x.bem, nome = it.tipo !== 'caixa' && it.ticker && it.nome && it.ticker !== it.nome ? it.ticker + ' · ' + it.nome : (it.nome || it.ticker || nomeBem(b));
        var qt = it.qtd && it.tipo !== 'caixa' && it.qtd !== 1 ? String(it.qtd).replace('.', ',') + tr(' un.', ' units', ' uds.') : '';
        var recusou = decisao(b) === 'nao', sl = x.problema ? 'mao' : (x.jaExiste || recusou) ? 'pula' : 'novo';
        var sub = [b.grupo + '.' + (b.codigoReceita || b.codigo), qt, x.problema || (x.jaExiste ? tr('já está na carteira: ', 'already in the portfolio: ', 'ya está en la cartera: ') + x.jaExiste + tr(' (o app tem o valor de hoje)', ' (the app has today\'s value)', ' (la app tiene el valor de hoy)') : ''), recusou && !x.jaExiste ? tr('você não quis antes', 'you declined it before', 'no lo quisiste antes') : ''].filter(Boolean).join(' · ');
        add(secaoDe(b), b.depois, linha('<input type="checkbox" class="de-pos" data-k="' + k + '"' + (x.marcado ? ' checked' : '') + (x.problema ? ' disabled' : '') + ' aria-label="' + esc(nome) + '">', nome, sub,
          ((TIPOS[it.tipo] || {}).curto || it.tipo || '') + tr(' · carteira', ' · portfolio', ' · cartera'), donoSel('de-pos-dono', 'data-k="' + k + '"', x.dono), b.depois, sl, '', b.desc));
      });
      ps.conferir.forEach(function (b) {
        add(secaoDe(b), b.depois, linha('<span class="muted" aria-hidden="true">—</span>', nomeBem(b), b.grupo + '.' + (b.codigoReceita || b.codigo) + ' · ' + tr('o app não sabe o tipo: cadastre à mão se quiser', 'the app does not know the type: add it by hand if you like', 'la app no sabe el tipo: regístralo a mano si quieres'), '', '', b.depois, 'mao', '', b.desc));
      });
      return ORDEM.filter(function (k) { return linhas[k]; }).map(function (k) {
        var L = linhas[k], rot = (k === 'CONS' ? '' : k + ' · ') + nomeSecao(k);
        /* 1.4.0 (RN-27): cada seção abre FECHADA; o título tem a quantidade, o total e marcar/desmarcar tudo */
        return '<details class="dec-sec" data-sec="' + k + '" id="decSec-' + k + '"><summary class="dec-sec-cab"><b>' + icoSecao(k) + ' ' + esc(rot) + '</b> <span class="small muted">' +
          esc(L.n + (L.n === 1 ? tr(' item · ', ' item · ', ' elemento · ') : tr(' itens · ', ' items · ', ' elementos · ')) + fmt(L.total) + ' ' + em3112(d)) + '</span> ' +
          '<span class="dec-sec-acoes"><button type="button" class="btn sm" data-desec="' + k + '" data-v="1">' + esc(tr('marcar tudo', 'tick all', 'marcar todo')) + '</button> ' +
          '<button type="button" class="btn sm" data-desec="' + k + '" data-v="0">' + esc(tr('desmarcar tudo', 'untick all', 'desmarcar todo')) + '</button></span></summary>' +
          (INVEST.indexOf(k) >= 0 ? '<p class="tiny muted dec-inv">' + esc(tr('Investimentos: a declaração traz o custo; o valor de hoje vem dos extratos. Marque só se não acompanha este investimento por outro lugar.',
            'Investments: the return shows the cost; today\'s value comes from your statements. Tick only if you do not track this investment anywhere else.',
            'Inversiones: la declaración trae el coste; el valor de hoy viene de los extractos. Marca solo si no sigues esta inversión en otro sitio.')) + '</p>' : '') +
          '<ul class="dec-bens dec-tab">' + L.h.join('') + '</ul></details>';
      }).join('');
    },
    /* 1.3.0 (RN-26, RN-18): as dívidas propostas — o registro 28 e o "saldo devedor" escrito no bem (o caso real) */
    dividas: function (d) {
      (d.itensBens || []).forEach(completar);
      var bens = d.itensBens || [], out = [], fim = fimAno(d), existentes = window.Dividas ? Dividas.lista() : [];
      var tipoDv = function (t) { return /CONS[OÓ]RC/i.test(t) ? 'consorcio' : /FINANC|HABITAC|CAIXA|SFH/i.test(t) ? 'financiamento' : 'outro'; };
      (d.dividas || []).forEach(function (v, k) {
        if (!(v.depois > 0)) return;
        var bi = bens.findIndex(function (b) { return b.saldoDevedor > 0 && Math.abs(b.saldoDevedor - v.depois) <= Math.max(1, v.depois * 0.01); });
        /* como era (3.70): o financiamento da casa liga ao imóvel que fala de financiamento, quando só há um */
        /* o financiamento do veículo liga ao veículo, quando só há um */
        if (bi < 0 && /VEIC|AUTOM|CARRO|MOTO/i.test(v.desc)) { var vc = bens.map(function (b, i) { return i; }).filter(function (i) { return bens[i].grupo === '02' && bens[i].depois > 0; }); if (vc.length === 1) bi = vc[0]; }
        if (bi < 0 && /financ|caixa|habita/i.test(v.desc)) { var im = bens.map(function (b, i) { return i; }).filter(function (i) { return bens[i].grupo === '01' && bens[i].depois > 0 && /financ|caixa|habita|minha casa/i.test(bens[i].desc); }); if (im.length === 1) bi = im[0]; }
        out.push({ fonte: 'r28', k: k, nome: nomeCurto(v.desc) || tr('Dívida', 'Debt', 'Deuda'), tipo: tipoDv(v.desc), valor: v.depois, bemI: bi >= 0 ? bi : null });
      });
      bens.forEach(function (b, i) {
        if (!(b.saldoDevedor > 0) || out.some(function (x) { return x.bemI === i; })) return;
        var cons = consorcioDe(b), gc = b.grupoConsorcio && b.cota ? b.grupoConsorcio + '/' + b.cota : '';
        out.push({ fonte: 'bem', i: i, nome: cons ? tr('Consórcio ', 'Consortium ', 'Consorcio ') + (gc || nomeBem(b)) : tr('Financiamento · ', 'Financing · ', 'Financiación · ') + (lembrado(b).nome || nomeBem(b)),
          tipo: cons ? 'consorcio' : 'financiamento', valor: b.saldoDevedor, bemI: i, grupo: b.grupoConsorcio || '', cota: b.cota || '' });
      });
      return out.map(function (x, n) {
        var ja = (x.grupo && x.cota && window.Dividas && Dividas.porCota ? Dividas.porCota(x.grupo, x.cota) : null) || existentes.find(function (e) { return (x.grupo && x.cota && e.grupo === x.grupo && e.cota === x.cota) || N(e.nome) === N(x.nome); }) || null;   /* 1.5.1: a mesma chave do extrato */
        x.n = n; x.ja = ja; x.selo = !ja ? 'novo' : ja.atualizadoEm && ja.atualizadoEm > fim ? 'pula' : 'atualiza';
        x.motivo = x.selo === 'pula' ? tr('o app tem um valor mais novo (', 'the app has a newer value (', 'la app tiene un valor más nuevo (') + dataBr(ja.atualizadoEm) + ')' : '';
        x.marcado = x.selo !== 'pula'; x.seguro = ja && ja.seguro || '';
        return x;
      });
    },
    liquidos: function (d) { return (d.itensBens || []).filter(function (b) { return !tipoIliq(b) && b.depois > 0; }); },
    /* 3.70: os bens líquidos → posições (prévia do ImportarPosicoes), com o bem e o dono ao lado */
    /* usd: o dólar de 31/12 (o campo da tela); sem ele, o que está em moeda estrangeira fica com problema e desmarcado */
    posicoes: function (d, usd) {
      if (usd === undefined) usd = lerDolar();
      var liq = API.liquidos(d), itens = [], bensDe = [], conferir = [];
      liq.forEach(function (b) { var it = posicaoDe(b, d, usd); if (it) { itens.push(it); bensDe.push(b); } else conferir.push(b); });
      if (!window.ImportarPosicoes || !itens.length) return { lista: [], conferir: conferir };
      var r = ImportarPosicoes.preparar({ tipo: 'moneytrio-posicoes', versao: 1, itens: itens });
      var lista = (r.lista || []).map(function (x, k) {
        var b = bensDe[k];
        if (fora(b) && !(usd > 0)) x.problema = tr('falta o dólar de ' + data3112(d) + ' (o campo acima)', 'the ' + data3112(d) + ' dollar rate is missing (field above)', 'falta el dólar del ' + data3112(d) + ' (el campo de arriba)');
        var ja = x.item && !x.problema ? jaNaCarteira(x.item, b) : null;
        if (ja && !x.jaExiste) x.jaExiste = (ja.ticker || ja.nome) + (ja.inst ? ' · ' + ja.inst : '');
        x.padrao = !x.problema && !x.jaExiste && !investimento(b);   /* 1.2.0: o que viria marcado sem decisão guardada; 1.4.0: investimento nunca */
        x.marcado = !x.problema && !x.jaExiste && marcaInicial(b, x.padrao);   /* já na carteira: "atualizar?" desmarcado (Pular), como era */
        if (x.item && !x.problema) { x.item.decRef = decRef(b); if (b.cnpj) x.item.cnpj = b.cnpj; x.item.escopo = 'reservado'; }
        x.bem = b; x.dono = donoDe(b.desc, d, b.deDependente);
        return x;
      });
      return { lista: lista, conferir: conferir };
    },
    /* 3.70: o BudgetONE — dependentes, fontes pagadoras e pagamentos que parecem conta fixa */
    budget: function (d) {
      var deps = (d.dependentesNomes || []).map(function (n) { return { nome: n, ja: !!achaPessoa(n) }; });
      var rendas = typeof Recorrente !== 'undefined' ? Recorrente.todos().filter(function (r) { return r.grupo === 'RENDA'; }) : [];
      var parecido = function (a, b) { var x = N(a).split(' ').filter(function (w) { return w.length > 2; }); var y = ' ' + N(b) + ' '; return x.length && x.filter(function (w) { return y.indexOf(' ' + w + ' ') >= 0; }).length >= Math.min(2, x.length); };
      var fontes = (d.fontes || []).map(function (f) { return { nome: String(f.nome || '').trim(), valor: f.rendimentos || 0, ja: rendas.some(function (r) { return parecido(f.nome, r.nome) || parecido(f.nome, (r.sal || {}).fonte || ''); }) }; });
      var porNome = {};
      (d.pagamentos || []).forEach(function (p) {
        var k = classe(p.codigo), plano = Number(p.codigo) === 26;
        if (k !== 'educacao' && !plano) return;
        var c = N(p.nome); porNome[c] = porNome[c] || { nome: p.nome, valor: 0, educacao: k === 'educacao', para: p.para };
        porNome[c].valor += Number(p.valor) || 0;
      });
      var compromissos = Object.keys(porNome).map(function (c) { var x = porNome[c]; x.mes = Math.round(x.valor / 12 * 100) / 100;
        x.ja = typeof Recorrente !== 'undefined' && Recorrente.todos().some(function (r) { return parecido(x.nome, r.nome); }); return x; });
      return { deps: deps, fontes: fontes, compromissos: compromissos };
    },
    /* 3.70: a declaração salva é a base da próxima (bens pela situação de 31/12, dependentes e fontes) */
    baseProxima: function (d) {
      return { ano: (d.exercicio || (d.anoCalendario + 1)) + 1, bens: (d.itensBens || []).filter(function (b) { return b.depois > 0; }).length,
        dependentes: (d.dependentesNomes || []).length || d.dependentesN || 0, fontes: (d.fontes || []).length };
    },
    /* 1.3.1 (3.150.2): já existe uma declaração salva de ano mais novo → esta entra só no histórico (nada vira bem, carteira,
       dívida, renda nem conta fixa). Devolve o ano mais novo, ou 0. */
    soHistorico: function (d) {
      var ano = anoDe(d), decs = (typeof ST !== 'undefined' && ST && ST.tax && ST.tax.declaracoes) || [];
      return decs.reduce(function (mx, x) { var a = x.anoCalendario || (x.exercicio ? x.exercicio - 1 : 0); return a > ano && a > mx ? a : mx; }, 0);
    },
    html: function (d) {
      if (!d) return '';
      var novo = API.soHistorico(d);
      if (novo) return '<div class="card dec-esc" data-historico="1"><div class="card-head"><h3>' + esc(tr('O que fazer com esta declaração', 'What to do with this return', 'Qué hacer con esta declaración')) + '</h3></div>' +
        '<p class="small dec-intro">' + esc(tr('Já existe a declaração de ' + novo + ', mais nova. Esta, de ' + anoDe(d) + ', entra só no histórico (FiscalONE → Declarações e a evolução do patrimônio): ela não cria nem muda bens, carteira, dívidas, rendas ou contas fixas.',
          'The ' + novo + ' return, which is newer, is already here. This one, for ' + anoDe(d) + ', only goes into the history (FiscalONE → Returns and the net worth history): it does not create or change assets, portfolio, debts, income or fixed bills.',
          'Ya existe la declaración de ' + novo + ', más nueva. Esta, de ' + anoDe(d) + ', solo entra en el historial (FiscalONE → Declaraciones y la evolución del patrimonio): no crea ni cambia bienes, cartera, deudas, ingresos ni cuentas fijas.')) + '</p></div>';
      var exe = d.exercicio || (d.anoCalendario ? d.anoCalendario + 1 : new Date().getFullYear()), ano = anoDe(d);
      var h = '<div class="card dec-esc"><div class="card-head"><h3>' + esc(tr('O que fazer com esta declaração', 'What to do with this return', 'Qué hacer con esta declaración')) + '</h3></div>';
      /* 1.3.0 (3.150): uma frase só, e as seções pelo código da Receita (RN-15) */
      h += '<p class="small muted dec-intro">' + esc(tr('Tudo aqui é a posição ' + em3112(d) + '. Cada item diz o que acontece: "novo" entra, "atualiza" troca o valor ' + em3112(d) + ' e "pula" fica como está. Desmarque o que não quer: o app lembra no ano que vem.',
        'Everything here is the position ' + em3112(d) + '. Each item says what happens: "new" is added, "updates" changes the value ' + em3112(d) + ', "skips" stays as it is. Untick what you do not want: the app remembers next year.',
        'Todo aquí es la posición ' + em3112(d) + '. Cada elemento dice qué pasa: "nuevo" entra, "actualiza" cambia el valor ' + em3112(d) + ' y "omite" queda como está. Desmarca lo que no quieras: la app lo recuerda el año que viene.')) + '</p>';
      var ps = API.posicoes(d, dolar());
      var temFora = ps.lista.some(function (x) { return fora(x.bem); }), hoje = dolar();
      if (temFora) h += '<div class="dec-sub"><label class="small"><b>' + esc(tr('Dólar de ' + data3112(d) + ' (PTAX)', 'Dollar on ' + data3112(d) + ' (PTAX)', 'Dólar del ' + data3112(d) + ' (PTAX)')) + '</b> ' +
        '<input id="deDolar" type="text" inputmode="decimal" required style="max-width:120px" value="' + (hoje ? String(Math.round(hoje * 10000) / 10000).replace('.', ',') : '') + '"></label>' +
        '<span class="tiny muted">' + esc(tr('Use a PTAX de ' + data3112(d) + '; o custo em R$ da declaração fica na nota.' + (hoje ? ' Veio preenchido com o dólar de hoje.' : ' Sem internet o app não sabe o dólar: preencha para liberar as posições em moeda estrangeira.'),
          'Use the PTAX rate of ' + data3112(d) + '; the R$ cost on the return stays in the note.', 'Usa la PTAX del ' + data3112(d) + '; el coste en R$ de la declaración queda en la nota.' + (hoje ? ' Viene rellenado con el dólar de hoy.' : ' Sin internet la app no sabe el dólar: rellénalo para liberar las posiciones en moneda extranjera.'))) + '</span></div>';
      /* 1.5.0 (RN-34): o controle geral, o índice com a caixinha de cada seção e o resumo vivo */
      h += '<div class="dec-geral"><button type="button" class="btn sm" data-detudo="0">' + esc(tr('Desmarcar tudo', 'Untick all', 'Desmarcar todo')) + '</button> <button type="button" class="btn sm" data-detudo="1">' + esc(tr('Marcar tudo', 'Tick all', 'Marcar todo')) + '</button></div>';
      h += '<nav class="dec-indice" id="decIndice" aria-label="' + esc(tr('Seções da declaração', 'Return sections', 'Secciones de la declaración')) + '"></nav>';   /* 1.4.0 (RN-27): o índice, como no 📥 */
      h += '<p class="small dec-vai" id="decVai" aria-live="polite"></p>';
      h += '<p class="tiny muted dec-dono-aviso">' + esc(tr('Já vem como está na declaração; mude só se estiver errado.', 'It comes as it is in the return; change it only if it is wrong.', 'Ya viene como está en la declaración; cámbialo solo si está mal.')) + '</p>';
      h += '<div id="decSecoes">' + API.secoes(d, ps) + '</div>';
      /* RN-26: as dívidas (o saldo em 31/12/AAAA que a pessoa confirma, e o seguro) */
      var dvs = API.dividas(d);
      if (dvs.length) h += '<details class="dec-sec dec-sec-div" data-sec="DIV" id="decSec-DIV"><summary class="dec-sec-cab"><b>💳 ' + esc(tr('Dívidas', 'Debts', 'Deudas')) + '</b> <span class="small muted">' + esc(dvs.length + (dvs.length === 1 ? tr(' item · confira o saldo ', ' item · check the balance ', ' elemento · revisa el saldo ') : tr(' itens · confira o saldo ', ' items · check the balance ', ' elementos · revisa el saldo ')) + em3112(d)) + '</span></summary>' +
        '<ul class="dec-bens dec-tab">' + dvs.map(function (x) {
          return '<li class="dec-item"><label class="dec-c-ck"><input type="checkbox" class="de-dv" data-n="' + x.n + '"' + (x.marcado ? ' checked' : '') + ' aria-label="' + esc(x.nome) + '"></label>' +
            '<span class="dec-c-nome">' + esc(x.nome) + (x.motivo ? '<span class="tiny muted"> · ' + esc(x.motivo) + '</span>' : '') + '</span>' +
            '<span class="dec-c-tipo small muted">' + esc(x.tipo === 'consorcio' ? tr('Consórcio', 'Consortium', 'Consorcio') : x.tipo === 'financiamento' ? tr('Financiamento', 'Financing', 'Financiación') : tr('Outra dívida', 'Other debt', 'Otra deuda')) + '</span>' +
            '<label class="dec-c-dono small">' + esc(tr('Seguro que quita no falecimento', 'Insurance that pays it off on death', 'Seguro que la cancela por fallecimiento')) + ' <select class="de-dv-seg" data-n="' + x.n + '"><option value="">' + esc(tr('não sei', 'not sure', 'no sé')) + '</option><option value="sim"' + (x.seguro === 'sim' ? ' selected' : '') + '>' + esc(tr('sim', 'yes', 'sí')) + '</option><option value="nao"' + (x.seguro === 'nao' ? ' selected' : '') + '>' + esc(tr('não', 'no', 'no')) + '</option></select></label>' +
            '<span class="dec-c-valor num"><input type="text" inputmode="decimal" class="rs-campo de-dv-valor" data-n="' + x.n + '" value="' + rsCampo(x.valor) + '" aria-label="' + esc(tr('Saldo ', 'Balance ', 'Saldo ') + em3112(d)) + '"></span>' +
            '<span class="dec-c-selo">' + selo(x.selo) + '</span></li>';
        }).join('') + '</ul><p class="tiny muted">' + esc(tr('A dívida entra em Dívidas, ligada ao bem quando der. O seguro é só informação.', 'The debt goes to Debts, linked to the asset when possible. The insurance is information only.', 'La deuda entra en Deudas, ligada al bien cuando se puede. El seguro es solo información.')) + '</p></details>';
      /* 3.70: BudgetONE — dependentes, fontes e contas fixas */
      var bg = API.budget(d), dNovos = bg.deps.filter(function (x) { return !x.ja; });
      if (bg.deps.length) h += '<label class="linha-check"><input type="checkbox" id="deDeps"' + (dNovos.length ? ' checked' : ' disabled') + '> <span><b>' + esc(tr('Dependentes → Pessoas', 'Dependants → People', 'Dependientes → Personas')) + '</b> <span class="small muted">' +
        esc(dNovos.length ? tr('cadastrar ' + dNovos.map(function (x) { return x.nome; }).join(', ') + ' (da casa, dependente no IR)', 'add ' + dNovos.map(function (x) { return x.nome; }).join(', '), 'registrar ' + dNovos.map(function (x) { return x.nome; }).join(', ') + ' (de la casa, dependiente en la renta)') : tr('todos já estão no cadastro', 'all already registered', 'todos ya están registrados')) + '</span></span></label>';
      if (bg.fontes.length) h += '<div class="dec-sub"><b class="small">' + esc(tr('Fontes pagadoras → Rendas', 'Paying sources → Income', 'Fuentes pagadoras → Ingresos')) + '</b> <span class="tiny muted">' + esc(tr('desmarcadas: o salário que cai no banco já cria a renda', 'unticked: the salary that lands in the bank already creates the income', 'desmarcadas: el salario que llega al banco ya crea el ingreso')) + '</span>' + bg.fontes.map(function (f, k) {
        return '<label class="linha-check small"><input type="checkbox" class="de-fonte" data-k="' + k + '"> ' + esc(f.nome) + ' · ' + fmt(f.valor) + tr(' no ano', ' in the year', ' en el año') +   /* 1.3.0 (RN-21): desmarcadas, o salário que cai no banco já cria a renda */
          (f.ja ? ' <span class="muted">' + esc(tr('(já existe)', '(already there)', '(ya existe)')) + '</span>' : '') + '</label>'; }).join('') + '</div>';
      if (bg.compromissos.length) h += '<div class="dec-sub"><b class="small">' + esc(tr('Contas fixas → Custos (sugestão)', 'Fixed bills → Costs (suggestion)', 'Cuentas fijas → Gastos (sugerencia)')) + '</b>' + bg.compromissos.map(function (c, k) {
        return '<label class="linha-check small"><input type="checkbox" class="de-comp" data-k="' + k + '"> ' + esc(c.nome) + ' · ' + fmt(c.mes) + tr('/mês (o ano ÷ 12)', '/month (year ÷ 12)', '/mes (el año ÷ 12)') +
          (c.ja ? ' <span class="muted">' + esc(tr('(parece já existir)', '(seems to exist)', '(parece que ya existe)')) + '</span>' : '') + '</label>'; }).join('') + '</div>';
      var bp = API.baseProxima(d);
      h += '<p class="tiny muted dec-base">' + esc(tr('A declaração de ' + bp.ano + ' já começa com ' + bp.bens + ' bens, ' + bp.dependentes + ' dependentes e ' + bp.fontes + ' fontes desta.',
        'The ' + bp.ano + ' return already starts with ' + bp.bens + ' assets, ' + bp.dependentes + ' dependants and ' + bp.fontes + ' sources from this one.',
        'La declaración de ' + bp.ano + ' ya empieza con ' + bp.bens + ' bienes, ' + bp.dependentes + ' dependientes y ' + bp.fontes + ' fuentes de esta.')) + '</p>';
      h += '<label class="linha-check"><input type="checkbox" id="deRest"' + (d.restituir > 0 ? '' : ' disabled') + '> <span><b>' + esc(tr('Lançar a restituição como renda prevista', 'Add the refund as expected income', 'Añadir la devolución como ingreso previsto')) + (d.restituir > 0 ? ' · ' + fmt(d.restituir) : '') + '</b><br><span class="small muted">' +
        esc(tr('Desmarcado de propósito: pode cair na malha, atrasar ou vir diferente. Marcando, entra na data do lote, a confirmar quando cair.', 'Off on purpose: it may be held, delayed or differ. If ticked, it goes in on the batch date, to confirm when it lands.', 'Desmarcado a propósito: puede quedar retenida, retrasarse o venir distinta. Si lo marcas, entra en la fecha del lote, a confirmar cuando llegue.')) + '</span>' +
        ' <input type="date" id="deRestData" value="' + exe + '-07-31" aria-label="' + esc(tr('data do lote', 'batch date', 'fecha del lote')) + '"></span></label>';
      h += '<label class="linha-check"><input type="checkbox" id="dePagar"' + (d.pagar > 0 ? '' : ' disabled') + '> <span><b>' + esc(tr('Imposto a pagar / quotas → compromissos', 'Tax due / instalments → commitments', 'Impuesto a pagar / cuotas → compromisos')) + (d.pagar > 0 ? ' · ' + fmt(d.pagar) : '') + '</b><br><span class="small muted">' +
        esc(tr('No último dia útil de cada mês, a partir de maio.', 'On the last business day of each month, from May.', 'El último día hábil de cada mes, desde mayo.')) + '</span> <select id="deQuotas">' +
        [1, 2, 3, 4, 5, 6, 7, 8].map(function (n) { return '<option value="' + n + '">' + (n === 1 ? tr('cota única', 'single payment', 'pago único') : n + tr(' quotas', ' instalments', ' cuotas')) + '</option>'; }).join('') + '</select></span></label>';
      h += '<label class="linha-check"><input type="checkbox" id="deConf" checked> <span><b>' + esc(tr('Conferir as deduções com o app', 'Check deductions against the app', 'Comparar las deducciones con la app')) + '</b><br><span class="small muted">' +
        esc(tr('Saúde e educação da declaração × os lançamentos marcados para IR: o que falta de um lado ou do outro.', 'Health and education in the return × entries marked for tax: what is missing on either side.', 'Salud y educación de la declaración × los movimientos marcados para la renta: lo que falta de un lado o del otro.')) + '</span></span></label>';
      return h + '</div>';
    },
    ler: function () {
      var q = function (s) { return document.querySelector(s); };
      if (!q('.dec-esc')) return null;
      if (q('.dec-esc[data-historico]')) return { historico: true, todosBens: [], bens: [], dividas: [], pos: null, deps: false, fontes: [], comps: [], rest: false, pagar: false, conf: false };
      var bens = [];
      document.querySelectorAll('.de-bem').forEach(function (c) {
        if (!c.checked) return;
        var i = c.dataset.i, dn = q('.de-dono[data-i="' + i + '"]'), nm = q('.de-nome[data-i="' + i + '"]'), tp = q('.de-tipo[data-i="' + i + '"]');
        bens.push({ i: Number(i), dono: dn ? dn.value : '', nome: nm ? nm.value.trim() : '', tipo: tp ? tp.value : '' });
      });
      /* 1.3.0: sem a caixa geral (as seções têm "marcar tudo"), cada item manda */
      var ligado = function (id) { var el = q('#' + id); return !el || el.checked; };
      /* 1.2.0: o estado de cada bem (marcado ou não), para guardar a decisão */
      var todosBens = ligado('deBens') ? Array.prototype.map.call(document.querySelectorAll('.de-bem'), function (c) { return { i: Number(c.dataset.i), ok: c.checked }; }) : [];
      return { todosBens: todosBens, bens: ligado('deBens') ? bens : [],
        dividas: Array.prototype.map.call(document.querySelectorAll('.de-dv'), function (c) { var n = c.dataset.n, vl = q('.de-dv-valor[data-n="' + n + '"]'), sg = q('.de-dv-seg[data-n="' + n + '"]');
          return { n: Number(n), ok: c.checked, valor: vl ? rsLer(vl.value) : null, seguro: sg ? sg.value : '' }; }), rest: !!(q('#deRest') && q('#deRest').checked), restData: (q('#deRestData') || {}).value || '',
        pagar: !!(q('#dePagar') && q('#dePagar').checked), quotas: Number((q('#deQuotas') || {}).value) || 1, conf: !!(q('#deConf') && q('#deConf').checked),
        /* 3.70 */
        usd: lerDolar(),
        pos: ligado('dePos') ? Array.prototype.map.call(document.querySelectorAll('.de-pos'), function (c) { var dn = q('.de-pos-dono[data-k="' + c.dataset.k + '"]'); return { k: Number(c.dataset.k), ok: c.checked, dono: dn ? dn.value : '' }; }) : null,
        deps: !!(q('#deDeps') && q('#deDeps').checked),
        fontes: Array.prototype.filter.call(document.querySelectorAll('.de-fonte'), function (c) { return c.checked; }).map(function (c) { return Number(c.dataset.k); }),
        comps: Array.prototype.filter.call(document.querySelectorAll('.de-comp'), function (c) { return c.checked; }).map(function (c) { return Number(c.dataset.k); }) };
    },
    aplicar: function (d, e) {
      if (!e) return null;
      if (e.historico || API.soHistorico(d)) return { bens: 0, novos: 0, rest: false, quotas: 0, conf: null, historico: true };
      var r = { bens: 0, novos: 0, rest: false, quotas: 0, conf: null }, todos = API.bens(d), idBem = {};
      /* 1.2.0 (3.146): guarda a decisão de cada bem mostrado (o app lembra no ano que vem) */
      (e.todosBens || []).forEach(function (s0) { var x = todos.find(function (t) { return t.i === s0.i; }); if (!x) return;
        if (x.selo === 'pula' && decisao(x.b) !== 'nao' && !s0.ok) return;   /* 1.3.0: pulado porque o app tem valor mais novo não é recusa */
        guardar(x.b, s0.ok, x.ja ? true : !pequena(x.b)); });
      e.bens.forEach(function (sel) {
        var x = todos.find(function (t) { return t.i === sel.i; }); if (!x || !window.PatrimonioIliquido) return;
        var p = sel.dono && window.Pessoas ? Pessoas.porId(sel.dono) : null;
        var obs = p ? tr('De ', 'Owner: ', 'De ') + Pessoas.rotulo(p) : '';
        /* 1.3.0 (RN-20): o nome e o tipo editados valem agora e ficam lembrados para os anos seguintes */
        var nome = sel.nome || x.nome, tipo = TIPOS_IL.indexOf(sel.tipo) >= 0 ? sel.tipo : x.tipo;
        if (nome !== nomeBem(x.b) || tipo !== tipoIliq(x.b)) nomesGuardados()[chaveDec(x.b)] = { nome: nome, tipo: tipo };
        var data = fimAno(d), o = x.ja, editou = !!(sel.nome && sel.nome !== x.nome) || !!(sel.tipo && sel.tipo !== x.tipo);
        if (o) { o.valor = Math.round(x.b.depois * 100) / 100; o.data = data; if (obs) o.obs = obs; if (editou) { o.nome = nome; o.tipo = tipo; } r.bens++; }
        else { o = PatrimonioIliquido.adicionar({ nome: nome, tipo: tipo, inst: '', valor: x.b.depois, data: data, obs: obs }); r.novos++; }
        o.escopo = 'reservado';   /* #8 do dono: os bens da declaração entram reservados, como a carteira */
        ['matricula', 'iptu', 'renavam'].forEach(function (k) { if (x.b[k]) o[k] = x.b[k]; });   /* RN-19: as chaves fortes para a próxima vez */
        idBem[x.i] = o.id;
        o.decRef = x.b.grupo + '.' + x.b.codigo + '|' + N(x.b.desc).slice(0, 40); if (d.exercicio) o.decAno = d.exercicio;   /* 1.1.1 (3.140): "veio da declaração de <ano>" */
        if (p) { o.dono = Pessoas.rotulo(p); o.donoId = p.id; }
      });
      /* os bens que já existiam e não foram mexidos também servem para ligar a dívida */
      todos.forEach(function (x) { if (idBem[x.i] == null && x.ja) idBem[x.i] = x.ja.id; });
      /* 1.3.0 (RN-26): as dívidas confirmadas vão para Dívidas, com o saldo em 31/12/AAAA e o seguro (só informação) */
      r.dividas = 0;
      if (window.Dividas && (e.dividas || []).length) {
        var dvs = API.dividas(d);
        e.dividas.forEach(function (s0) { var x = dvs[s0.n]; if (!x || !s0.ok) return; var v = s0.valor > 0 ? s0.valor : x.valor;
          var dados = { nome: x.nome, tipo: x.tipo, grupo: x.grupo || '', cota: x.cota || '', saldo: v, atualizadoEm: fimAno(d), seguro: s0.seguro, bemRef: x.bemI != null && idBem[x.bemI] ? idBem[x.bemI] : (x.ja && x.ja.bemRef) || '' };
          if (x.ja) ['parcela', 'diaVenc', 'pctPago', 'instituicao', 'contrato', 'formaPgto'].forEach(function (k) { if (x.ja[k] != null) dados[k] = x.ja[k]; });
          var dv = Dividas.salvar(dados, x.ja && x.ja.id, 'declaracao'); dv.escopo = 'reservado'; r.dividas++; });
      }
      var exe = d.exercicio || (d.anoCalendario + 1);
      if (e.rest && d.restituir > 0 && typeof Recorrente !== 'undefined') {
        var dt = /^\d{4}-\d{2}-\d{2}$/.test(e.restData) ? e.restData : exe + '-07-31';
        Recorrente.add({ nome: tr('Restituição do IR ', 'Tax refund ', 'Devolución de la renta ') + exe, valor: d.restituir, grupo: 'RENDA', sub: tr('Restituição IR', 'Tax refund', 'Devolución de la renta'), regra: 'dia', dia: Number(dt.slice(8, 10)),
          desde: dt.slice(0, 8) + '01', ate: dt, estadoPadrao: 'pendente', obs: tr('a confirmar quando cair (malha, atraso)', 'to confirm when it lands', 'a confirmar cuando llegue') });
        r.rest = true;
      }
      if (e.pagar && d.pagar > 0 && typeof Recorrente !== 'undefined') {
        var n = Math.max(1, Math.min(8, e.quotas)), ate = new Date(Date.UTC(exe, 4 + n - 1, 28)).toISOString().slice(0, 10);
        Recorrente.add({ nome: tr('IR ', 'Income tax ', 'Renta ') + exe + (n > 1 ? tr(' — quotas', ' — instalments', ' — cuotas') : tr(' — cota única', ' — single payment', ' — pago único')), valor: Math.round(d.pagar / n * 100) / 100, grupo: 'BANCARIOS', sub: tr('Imposto de renda', 'Income tax', 'Impuesto sobre la renta'),
          regra: 'dia', dia: -1, desde: exe + '-05-01', ate: ate, estadoPadrao: 'pendente' });
        r.quotas = n;
      }
      if (e.conf) r.conf = API.conferir(d);
      /* 3.70: a carteira, as pessoas, as rendas e os compromissos (tudo reservado) */
      r.pos = 0; r.deps = 0; r.fontes = 0; r.comps = 0;
      if (e.pos && window.ImportarPosicoes) {
        var ps = API.posicoes(d, e.usd).lista;
        e.pos.forEach(function (s) { var x = ps[s.k]; if (!x) return; if (!x.problema) guardar(x.bem, s.ok, x.padrao && !pequena(x.bem)); x.marcado = s.ok && !x.problema; if (x.marcado && x.item) {
          var p = s.dono && window.Pessoas ? Pessoas.porId(s.dono) : null; if (p) { x.item.dono = Pessoas.rotulo(p); x.item.donoId = p.id; } } });
        /* "já existe: atualizar?" marcado: atualiza a posição que existe (valor de 31/12), não cria outra */
        ps.forEach(function (x) { if (!x.marcado || !x.jaExiste || !x.item) return; var ja = jaNaCarteira(x.item, x.bem); if (!ja) return;
          ['qtd', 'pm', 'data', 'notas', 'decRef', 'cnpj', 'dono', 'donoId'].forEach(function (k) { if (x.item[k] != null) ja[k] = x.item[k]; });
          if (x.item.valorManual) { ja.valorManual = x.item.valorManual; ja.valorManualData = x.item.valorManualData; }
          x.marcado = false; r.pos++; });
        r.pos += ImportarPosicoes.importar(ps).liquidas;
      }
      var bg = API.budget(d), ano = d.anoCalendario || (exe - 1);
      if (e.deps && window.Pessoas) bg.deps.forEach(function (x) { if (x.ja || achaPessoa(x.nome)) return; Pessoas.salvar({ tipo: 'casa', papel: 'dependente', nome: x.nome }).irDependente = true; r.deps++; });
      if (typeof Recorrente !== 'undefined') {
        (e.fontes || []).forEach(function (k) { var f = bg.fontes[k]; if (!f || !(f.valor > 0)) return;
          Recorrente.add({ nome: f.nome, valor: Math.round(f.valor / 12 * 100) / 100, grupo: 'RENDA', sub: tr('Renda', 'Income', 'Ingreso'), regra: 'dia', dia: 5, desde: exe + '-01-01',
            renda: { tipo: 'outro' }, escopo: 'reservado', obs: tr('da declaração ', 'from the return ', 'de la declaración ') + exe + tr(': ', ': ', ': ') + fmt(f.valor) + tr(' em ', ' in ', ' en ') + ano });
          r.fontes++; });
        /* 1.5.1 (3.151.1, saldo-previsto RN-19): não cria a conta fixa quando já existe uma parecida (mesma categoria ou uma palavra
           forte do nome em comum, e valor a ±10%) — a do robô (pelos pagamentos) costuma ter outro nome */
        var forte = function (t) { return N(t).replace(/\b20\d\d\b/g, ' ').split(' ').filter(function (w) { return w.length >= 4 && !/^(ltda|eireli|servicos|pagamento|debito|automatico|mensalidade|escola|colegio|faculdade|curso|ensino|plano|saude|seguro|clinica|medico|odonto)$/.test(w); }); };
        /* revisão: compara só com as contas fixas de ANTES desta importação (duas escolas da mesma declaração nunca se juntam — RN-19a),
           por uma palavra forte do nome em comum (escola, colégio, plano, saúde… não contam), e valor a ±10% */
        var antes = Recorrente.todos().slice();
        var jaTem = function (c) { var fc = forte(c.nome); return antes.some(function (x) {
          if (x.fluxo === 'entrada' || x.ativo === false) return false; var v = Number(x.valor) || 0; if (!(v > 0) || Math.abs(v - c.mes) > Math.max(v, c.mes) * 0.10) return false;
          var y = ' ' + forte(x.nome).join(' ') + ' '; return fc.some(function (w) { return y.indexOf(' ' + w + ' ') >= 0; }); }); };
        r.compsJa = 0;
        (e.comps || []).forEach(function (k) { var c = bg.compromissos[k]; if (!c) return;
          var grupo = c.educacao ? 'DEPENDENTES' : 'SAUDE', sub = c.educacao ? tr('Escola', 'School', 'Colegio') : tr('Plano de saúde', 'Health plan', 'Seguro de salud');
          if (jaTem(c)) { r.compsJa++; (r.compsJaNomes = r.compsJaNomes || []).push(c.nome); return; }
          Recorrente.add({ nome: c.nome, valor: c.mes, grupo: grupo, sub: sub, regra: 'dia', dia: 10, origem: 'dirpf',
            desde: exe + '-01-01', irpf: true, varia: true, escopo: 'reservado', obs: tr('valor de referência: o ano de ', 'reference: ', 'valor de referencia: el año ') + ano + tr(' na declaração ÷ 12', ' on the return ÷ 12', ' en la declaración ÷ 12') });
          r.comps++; });
      }
      return r;
    },
    /* 1.5.0 (RN-38, RN-39): quantos meses daquele ano têm algum lançamento no app (menos de 10 = o app não tem o ano) */
    mesesComDados: function (ano) { var m = {}; (typeof Gasto !== 'undefined' ? Gasto.todos() : []).forEach(function (g) { var x = String(g.data || ''); if (x.slice(0, 4) === String(ano)) m[x.slice(5, 7)] = 1; }); return Object.keys(m).length; },
    semDadosDoAno: function (ano) { return API.mesesComDados(ano) < 10; },
    conferir: function (d) {
      var ano = String(d.anoCalendario || (d.exercicio - 1)), out = { ano: ano, semDados: API.semDadosDoAno(ano) };
      ['saude', 'educacao'].forEach(function (k) {
        var dec = (d.pagamentos || []).filter(function (p) { return classe(p.codigo) === k; }).map(function (p) { return { nome: p.nome, valor: (p.valor || 0) - (p.naoDedutivel || 0) }; });
        var app = (typeof Gasto !== 'undefined' ? Gasto.todos() : []).filter(function (g) {
          return g.irpf && String(g.data || '').slice(0, 4) === ano && (k === 'saude' ? g.grupo === 'SAUDE' : (g.grupo === 'DEPENDENTES' && /escola|col[eé]gio|faculd|educa|curso/i.test(g.sub)));
        });
        var parecido = function (a, b) { return window.Profissionais ? Profissionais.parecido(Profissionais.norm(a), Profissionais.norm(b)) >= 0.5 : N(a) === N(b); };
        var soDec = dec.filter(function (x) { return !app.some(function (g) { return parecido(x.nome, g.desc) || parecido(x.nome, g.sub); }); });
        var soApp = app.filter(function (g) { return !dec.some(function (x) { return parecido(x.nome, g.desc) || parecido(x.nome, g.sub); }); });
        out[k] = { dec: dec.reduce(function (s, x) { return s + x.valor; }, 0), app: app.reduce(function (s, g) { return s + (Number(g.valor) || 0); }, 0),
          soDec: soDec, soApp: soApp.map(function (g) { return { desc: g.desc, valor: g.valor, data: g.data }; }) };
      });
      return out;
    },
    /* o resultado da conferência, numa janela depois de salvar */
    mostrarConferencia: function (c) {
      if (!c) return;
      if (c.semDados) {   /* 1.5.0 (RN-39): sem os lançamentos do ano, não há diferença a mostrar */
        document.getElementById('genTitle').textContent = tr('Deduções: declaração × app', 'Deductions: return × app', 'Deducciones: declaración × app');
        var a = Number(c.ano);
        document.getElementById('genBody').innerHTML = Verter.html('<p class="small">' + esc(tr('O app não tem os lançamentos de ' + a + ' para comparar. Esta conferência serve a partir da declaração de ' + (a + 2) + ' (ano ' + (a + 1) + ').',
          'The app does not have your ' + a + ' entries to compare. This check works from the ' + (a + 2) + ' return (year ' + (a + 1) + ') on.',
          'La app no tiene los movimientos de ' + a + ' para comparar. Esta comprobación sirve a partir de la declaración de ' + (a + 2) + ' (año ' + (a + 1) + ').')) + '</p>' +
          '<div class="f-actions"><button class="btn primary" data-close="genModal">' + esc(tr('Fechar', 'Close', 'Cerrar')) + '</button></div>');
        abrir('genModal'); return;
      }
      var bloco = function (k, rot) {
        var x = c[k], dif = Math.round((x.dec - x.app) * 100) / 100;
        return '<h4 class="bl-sub">' + esc(rot) + '</h4><p class="small">' + esc(tr('Declaração ', 'Return ', 'Declaración ') + fmt(x.dec) + tr(' · app (marcados IR) ', ' · app (marked for tax) ', ' · app (marcados para la renta) ') + fmt(x.app)) +
          (Math.abs(dif) > 1 ? ' · <b class="down">' + esc(tr('diferença ', 'difference ', 'diferencia ') + fmt(dif)) + '</b>' : ' · <b class="up">✓</b>') + '</p>' +
          (x.soDec.length ? '<p class="tiny muted" style="margin:0">' + esc(tr('Só na declaração: ', 'Only in the return: ', 'Solo en la declaración: ') + x.soDec.slice(0, 8).map(function (y) { return y.nome + ' ' + fmt(y.valor); }).join(' · ')) + '</p>' : '') +
          (x.soApp.length ? '<p class="tiny muted" style="margin:0">' + esc(tr('Só no app: ', 'Only in the app: ', 'Solo en la app: ') + x.soApp.slice(0, 8).map(function (y) { return y.desc + ' ' + fmt(y.valor); }).join(' · ')) + '</p>' : '');
      };
      document.getElementById('genTitle').textContent = tr('Deduções: declaração × app', 'Deductions: return × app', 'Deducciones: declaración × app');
      document.getElementById('genBody').innerHTML = Verter.html(bloco('saude', tr('Saúde', 'Health', 'Salud')) + bloco('educacao', tr('Educação', 'Education', 'Educación')) +
        '<div class="f-actions"><button class="btn primary" data-close="genModal">' + esc(tr('Fechar', 'Close', 'Cerrar')) + '</button></div>');
      abrir('genModal');
    }
  };

  /* o dólar de 31/12 mudou: refaz a lista das posições (o que estava sem dólar fica liberado) */
  document.addEventListener('input', function (ev) {
    if (!ev.target || ev.target.id !== 'deDolar' || typeof txDec === 'undefined' || !txDec) return;
    var box = document.getElementById('decSecoes'); if (!box) return;
    box.innerHTML = Verter.html(API.secoes(txDec, API.posicoes(txDec, lerDolar()))); indice();
  });
  /* 1.3.0: "marcar tudo / desmarcar tudo" de cada seção (o travado continua travado) */
  document.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest && ev.target.closest('[data-desec]'); if (!b) return;
    ev.preventDefault();   /* 1.4.0: o botão fica no título da seção fechada; tocar nele não abre nem fecha a seção */
    var sec = document.querySelector('.dec-sec[data-sec="' + b.dataset.desec + '"]'); if (!sec) return;
    sec.querySelectorAll('.de-bem, .de-pos, .de-dv').forEach(function (c) { if (!c.disabled) c.checked = b.dataset.v === '1'; });
    indice();
  });
  /* 1.4.0 (RN-27): o índice das seções — um chip por seção com a quantidade e ✓ quando tudo está marcado; tocar abre e rola até ela */
  function indice() {
    var nav = document.getElementById('decIndice'); if (!nav) return;
    var estados = [];
    nav.innerHTML = Array.prototype.map.call(document.querySelectorAll('.dec-esc details.dec-sec'), function (sec) {
      var cks = Array.prototype.filter.call(sec.querySelectorAll('.de-bem, .de-pos, .de-dv'), function (c) { return !c.disabled; }), on = cks.filter(function (c) { return c.checked; }).length;
      var t = sec.querySelector('summary b'), nome = t ? t.textContent.replace(/^\S+\s/, '').replace(/^\d{2} · /, '') : '';
      estados.push(on && on < cks.length);
      /* 1.5.0 (RN-34): a caixinha marca/desmarca a seção sem abrir; o nome abre e rola */
      return '<span class="chip dec-ir' + (cks.length && on === cks.length ? ' on' : '') + '"><input type="checkbox" class="dec-ir-ck" data-decsec="' + sec.dataset.sec + '"' + (cks.length && on === cks.length ? ' checked' : '') + (cks.length ? '' : ' disabled') +
        ' aria-label="' + esc(tr('Marcar a seção ', 'Tick the section ', 'Marcar la sección ') + nome) + '"><button type="button" class="dec-ir-nome" data-decir="' + sec.dataset.sec + '">' + esc((t ? t.textContent.split(' ')[0] : '') + ' ' + nome) + ' <b>(' + cks.length + ')</b></button></span>';
    }).join('');
    Array.prototype.forEach.call(nav.querySelectorAll('.dec-ir-ck'), function (c, i) { c.indeterminate = !!estados[i]; });
    resumoVivo();
  }
  /* 1.5.0 (RN-34): "Vai entrar: N itens · R$ X" (os bens e investimentos marcados; as dívidas à parte) */
  function resumoVivo() {
    var el = document.getElementById('decVai'); if (!el) return;
    var n = 0, v = 0, dv = 0;
    document.querySelectorAll('.dec-esc .de-bem:checked, .dec-esc .de-pos:checked').forEach(function (c) { n++; var li = c.closest('li'); v += Number(li && li.dataset.v) || 0; });
    document.querySelectorAll('.dec-esc .de-dv:checked').forEach(function () { dv++; });
    el.textContent = tr('Vai entrar: ', 'Going in: ', 'Va a entrar: ') + n + ' ' + (n === 1 ? tr('item', 'item', 'elemento') : tr('itens', 'items', 'elementos')) + ' · ' + fmt(v) +
      (dv ? ' · ' + dv + ' ' + (dv === 1 ? tr('dívida', 'debt', 'deuda') : tr('dívidas', 'debts', 'deudas')) : '');
  }
  document.addEventListener('change', function (ev) {
    var c = ev.target; if (!c || !c.classList || !c.classList.contains('dec-ir-ck')) return;
    var sec = document.querySelector('.dec-esc details.dec-sec[data-sec="' + c.dataset.decsec + '"]'); if (!sec) return;
    sec.querySelectorAll('.de-bem, .de-pos, .de-dv').forEach(function (x) { if (!x.disabled) x.checked = c.checked; });
    indice();
  });
  document.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest && ev.target.closest('[data-detudo]'); if (!b) return;
    document.querySelectorAll('.dec-esc .de-bem, .dec-esc .de-pos, .dec-esc .de-dv').forEach(function (x) { if (!x.disabled) x.checked = b.dataset.detudo === '1'; });
    indice();
  });
  API.indice = indice;
  document.addEventListener('change', function (ev) { if (ev.target && ev.target.closest && ev.target.closest('.dec-esc .dec-sec') && !ev.target.classList.contains('dec-ir-ck')) indice(); });
  document.addEventListener('click', function (ev) {
    var c = ev.target && ev.target.closest && ev.target.closest('[data-decir]'); if (!c) return;
    var sec = document.getElementById('decSec-' + c.dataset.decir); if (!sec) return;
    sec.open = true; sec.scrollIntoView({ block: 'start', behavior: 'smooth' });
  });

  /* 1.3.0 (RN-25): o campo de R$ ganha o ponto de milhar ao sair dele */
  document.addEventListener('focusout', function (ev) {
    var t = ev.target; if (!t || !t.classList || !t.classList.contains('rs-campo') || t.value.trim() === '') return;
    t.value = rsCampo(rsLer(t.value));
  });

  /* 1.3.2 (3.151): o "Importar declaração do IR" da Carteira virou o único "Carregar arquivos e fotos" (Partilha → declaração) */
  /* 1.5.0 (RN-36): os bens e posições já guardados da declaração com "titular" (dono vazio) passam a ter o declarante; uma vez só,
     e o antigo fica em donoAntes31511 (para desfazer) */
  API.migrarTitular = function () {
    if (typeof ST === 'undefined' || !ST || !window.Pessoas) return 0;
    ST.config = ST.config || {}; if (ST.config.donoTitular31511) return 0;
    var decs = ((ST.tax || {}).declaracoes || []).slice().sort(function (a, b) { return (Number(b.exercicio) || 0) - (Number(a.exercicio) || 0); });
    /* 1.5.1 (revisão): o declarante da declaração DAQUELE bem (decAno); sem saber qual, só quando todas têm o mesmo declarante */
    var ps = decs.map(function (d) { return declarante(d); }), n = 0, unico = ps.length && ps.every(function (x) { return x && x === ps[0]; }) ? ps[0] : null;
    if (!ps.some(Boolean)) return 0;
    (ST.patrimonio_iliquido || []).concat(ST.posicoes || []).forEach(function (x) {
      if (!x || !x.decRef || x.donoId) return;
      var k = decs.findIndex(function (d) { return x.decAno && Number(d.exercicio) === Number(x.decAno); }), p = k >= 0 ? ps[k] : unico;
      if (!p) return;
      x.donoAntes31511 = x.dono || ''; x.donoId = p.id; x.dono = Pessoas.rotulo(p); n++;
    });
    ST.config.donoTitular31511 = true;
    return n;
  };
  /* RN-36: desfazer (volta o dono de antes; a marca fica, para não migrar de novo) */
  API.desfazerTitular = function () {
    (ST.patrimonio_iliquido || []).concat(ST.posicoes || []).forEach(function (x) { if (!x || x.donoAntes31511 == null) return; x.dono = x.donoAntes31511; delete x.donoId; delete x.donoAntes31511; });
    ST.config.donoTitular31511 = 'desfeita';
  };
  MoneyModulos.registrar({ id: 'declaracao-escolhas', versao: '1.5.1', pontos: { 'declaracao.escolhas': function (ctx) { return API.html(ctx.d); } },
    iniciar: function () { setTimeout(function () { try { if (API.migrarTitular() && typeof Store !== 'undefined') Store.salvar(); } catch (e) { console.warn('declaracao-escolhas', e); } }, 0); } });
  window.DeclEscolhas = API;
})();

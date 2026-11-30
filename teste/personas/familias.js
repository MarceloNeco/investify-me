/* =====================================================================
   teste/personas/familias.js — as duas famílias de teste (dados INVENTADOS: nada é de alguém)
   ---------------------------------------------------------------------
   Regra (dono, 29/Nov/2026): todo defeito novo que o dono achar vira um caso numa persona ANTES da correção.
   Cada caso tem o defeito de origem ao lado. As datas são relativas a "hoje" (o dia em que o teste roda).

   Família Exemplo — chefe Carlos Exemplo; Ana (responsável); Bia e Clara (dependentes)
     · o mesmo banco duas vezes: Itaú da Ana ···1111 (primeira da lista) e Itaú do Carlos ···2222        (saldo: conta errada)
     · o cartão Itaú do Carlos: a fatura é sempre paga pela ···2222 (pagamentos de fatura perto do dia 12)   (saldo: fatura "a confirmar")
     · contas fixas com histórico: a escola sai sempre da ···2222; o plano de saúde da ···1111           (saldo: conta errada)
     · a mesma conta no mesmo dia vinda de duas origens: a escola do robô (auto) e a da declaração        (saldo: duplicada)
     · débito automático ("Débito automático Itaú") e lançamento futuro (transferência agendada)          (saldo)
     · pedido de estorno em aberto + um crédito que parece estorno                                        (📥: Valores a receber)
     · recibos: um com o nome do serviço, outro sem (só o arquivo)                                        (📥: recibos sem nome)
     · a declaração do IR no formato do robô, com titular_primeiro_nome "CARLOS" e um bem de Bia          (declaração: "titular")
     · TEM os lançamentos do ano passado (12 meses)                                                       (declaração: Levar/Deduções)
     · uma segunda escola de verdade (Colégio Beta, da Clara, à mão, R$ 1.980 dia 11)                     (revisão: sumia como "repetida")
     · dois extratos de consórcio da Porto: imóvel CONTEMPLADO 001234/056 e auto NÃO contemplado 7788/9;
       a declaração traz a mesma cota imobiliária (grupo 1234, cota 56) com o saldo de 31/12                (dívidas: o extrato não virava dívida)
     · (3.152.1) o grupo das parcelas: financiamento do carro ligado ao bem "Carro Fictício" e um empréstimo ("outra") sem
       pagamento visto; o teste os cadastra (dividasGrupo) junto dos 2 consórcios           (Fluxo → Por categoria: "Parcelas de dívidas" em "Sem grupo")
     · (salário, 3.153) Carlos é CLT na Empresa Exemplo (desde Mar/AAAA-2); Ana tem pró-labore da Consultoria Fictícia; o crédito
       do salário caiu R$ 7.900,00 por meses e R$ 7.650,00 nos 2 últimos; o 13º em dezembro; uma entrada fora do normal (bônus)   (salario: CA-1, CA-4, RN-22)
   Família Smith — chefe John Doe Smith; Mary (responsável); Tom (dependente)
     · (salário, 3.153) John é PJ: a Smith Consulting Fictícia fatura em "US$" (as notas sobre tudo), paga pró-labore FIXO de
       R$ 3.115,00 todo mês e lucros variáveis nos 3 últimos meses; parte fica na conta em dólar; uma transferência nova, de
       valor que não é o pró-labore, espera a resposta do 📥; Mary é CLT e o salário dela cai todo mês             (salario: CA-9, CA-10; PR #111: 1 a 5)
     · bancos diferentes: Banco Alfa do John ···3333 e Banco Beta da Mary ···4444
     · conta fixa SEM histórico que leva a conta a negativo (academia)                                    (saldo: resgate sem base)
     · contas fixas COM histórico na conta do John que a levam a negativo (luz, internet)                 (saldo: resgate com base)
     · pedido de reembolso em aberto; recibo sem nome do serviço
     · declaração do IR no formato do robô, titular_primeiro_nome "JOHN", um bem de Tom
     · NÃO tem os lançamentos do ano passado                                                              (declaração: Levar/Deduções)
     · um extrato de consórcio NÃO contemplado (imóvel 5555/10)                                           (dívidas)
   ===================================================================== */
'use strict';
function mais(h, k) { const x = new Date(h + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + k); return x.toISOString().slice(0, 10); }
function diaDoMes(h, dia, k) { const x = new Date(h.slice(0, 8) + '01T12:00:00Z'); x.setUTCMonth(x.getUTCMonth() + k); return x.toISOString().slice(0, 8) + ('0' + dia).slice(-2); }
function proximo(h, dia) { const d = diaDoMes(h, dia, 0); return d > h ? d : diaDoMes(h, dia, 1); }

/* a declaração no leiaute oficial (.DEC), só com o que o teste usa */
function pad(s, n) { s = String(s); while (s.length < n) s += ' '; return s.slice(0, n); }
function n13(v) { return String(Math.round(v)).padStart(13, '0'); }
function b27(o) { let l = '27' + '00000000000' + (o.cod || '01') + '0105' + pad(o.desc, 512) + n13(o.v1 || 0) + n13(o.v2 || 0); l = pad(l, 1085) + '000' + 'T' + '00000000000' + o.grupo; return pad(l, 1251); }
function p26(nome, v) { return pad('26' + '00000000000' + '10' + '00000' + '11222333000181' + nome + '   ' + n13(v) + '0'.repeat(26) + '0' + 'T' + 'CONSULTAS FICTICIAS', 700); }
function dec(exe, bens, pags) { return [pad('IRPF    ' + exe + (exe - 1) + '3300' + '0', 220)].concat(bens.map(b27), (pags || []).map((x) => p26(x[0], x[1]))).join('\r\n'); }

/* o extrato do consórcio como o robô manda (uma ficha por cota) */
function consorcio(h, o) {
  const parcelas = []; for (let k = 1; k <= 3; k++) { const d = diaDoMes(h, 15, -k); parcelas.push({ parcela: o.pagas - k + 1, data_pagamento: d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4), valor: o.parcela }); }
  return { id: 'consorcio-' + o.grupo + '-' + o.cota, subtipo: 'outro', loja: 'Porto Seguro Consórcio', data: diaDoMes(h, 15, -1), ficha: { consorcio: { grupo: o.grupo, cota: o.cota, bem: o.bem, tipo: o.tipo,
    valor_credito: o.credito, prazo_meses: o.prazo, parcelas_pagas: o.pagas, parcelas_a_pagar: o.prazo - o.pagas, parcela_atual: o.parcela, total_pago: o.pagas * o.parcela, total_a_pagar: o.falta,
    percentual_pago: Math.round(o.pagas / o.prazo * 1000) / 10, situacao: o.contemplada ? 'Contemplada' : 'Não contemplada', parcelas } } };
}
function pagamentos(h, id, valor, dia, conta, contaRobo, desc, meses) {
  const out = []; for (let k = 1; k <= (meses || 6); k++) { const d = diaDoMes(h, dia, -k); out.push({ id: id + '-p' + k, data: d, valor, grupo: 'OUTROS', sub: 'Outros', desc, fluxo: 'saida', origem: 'robo', conta, contaRobo, recorrenteId: id }); }
  return out;
}
const fixa = (o) => Object.assign({ regra: 'dia', fluxo: 'saida', estadoPadrao: 'pendente', grupo: 'HABITACAO', sub: 'Outros', desde: '2020-01-01', criadoEm: '2025-01-01' }, o);

/* ---------- salário (3.153; ficha docs/specs/salario.md): o que o teste e as fotos cadastram por cima da família ----------
   Fica fora do "local" para não mudar os totais dos outros testes. Tudo inventado. */
function salarioExemplo(h) {
  const ano = Number(h.slice(0, 4)), gastos = [];
  for (let k = 1; k <= 12; k++) {
    const d = diaDoMes(h, 5, -k), liq = k <= 2 ? 7650 : 7900;
    gastos.push({ id: 'salC' + k, data: d, valor: liq, grupo: 'RENDA', sub: 'Salário', desc: 'SALARIO EMPRESA EXEMPLO', fluxo: 'entrada', origem: 'robo', conta: 'Itaú', contaRobo: 'itau-2222', quem: 'Carlos' });
    gastos.push({ id: 'salA' + k, data: diaDoMes(h, 6, -k), valor: 3115, grupo: 'RENDA', sub: 'Pró-labore', desc: 'PRO LABORE CONSULTORIA FICTICIA', fluxo: 'entrada', origem: 'robo', conta: 'Itaú', contaRobo: 'itau-1111', quem: 'Ana' });
  }
  /* o 13º (dezembro passado) e uma entrada bem acima do salário (o bônus) */
  gastos.push({ id: 'sal13', data: (ano - 1) + '-12-18', valor: 5200, grupo: 'RENDA', sub: 'Salário', desc: '13 SALARIO EMPRESA EXEMPLO', fluxo: 'entrada', origem: 'robo', conta: 'Itaú', contaRobo: 'itau-2222', quem: 'Carlos' });
  gastos.push({ id: 'salBonus', data: diaDoMes(h, 28, -5), valor: 18400, grupo: 'RENDA', sub: 'Salário', desc: 'SALARIO EMPRESA EXEMPLO', fluxo: 'entrada', origem: 'robo', conta: 'Itaú', contaRobo: 'itau-2222', quem: 'Carlos' });
  return {
    cadastros: [
      { quem: 'Carlos', fonte: 'Empresa Exemplo', tipo: 'clt', base: 'bruto', valor: 10500, calcular: true, dependentes: 2, desde: (ano - 2) + '-03-01', dia: 5, regra: 'diaUtil' },
      { quem: 'Ana', fonte: 'Consultoria Fictícia', tipo: 'prolabore', base: 'bruto', valor: 3500, calcular: true, desde: (ano - 1) + '-01-01', dia: 6, regra: 'dia' }],
    beneficio: { tipo: 'va', quem: 'Carlos', valor: 900, modo: 'renda' },
    aluguel: { grupo: 'RENDA', sub: 'Aluguel recebido', nome: 'Aluguel recebido · Apto Fictício', valor: 1500, regra: 'dia', dia: 10, desde: (ano - 1) + '-01-01', ativo: true, renda: { tipo: 'aluguel', fonte: 'Apto Fictício' } },
    gastos, transferencias: [], empresas: []
  };
}
function salarioSmith(h) {
  const gastos = [], transferencias = [], lucros = [5000, 6000, 4000];
  for (let k = 1; k <= 12; k++) {
    const m = diaDoMes(h, 1, -k).slice(0, 7);
    gastos.push({ id: 'jFat' + k, data: m + '-05', valor: 20000, grupo: 'RENDA', sub: 'Faturamento PJ (Cliente Fictício)', desc: 'WIRE CLIENTE FICTICIO (US$ 4,000.00)', fluxo: 'entrada', origem: 'robo', conta: 'Alfa Internacional', irTexto: 'PJ' });
    transferencias.push({ id: 'tf_jPl' + k, data: m + '-06', valor: 3115, banco: 'Alfa PJ', desc: 'Débito PIX - JOHN DOE SMITH', forma: 'Debito', origem: 'robo', idRobo: 'jPl' + k, sub: 'Pró-labore PJ → PF', irTexto: 'PJ' });
    transferencias.push({ id: 'tf_jDf' + k, data: m + '-20', valor: 385, banco: 'Alfa PJ', desc: 'RECEITA FED-DARF', forma: 'Debito', origem: 'robo', idRobo: 'jDf' + k, sub: 'IRPF / DARF', irTexto: 'PJ' });
    /* revisão do PR #111 (defeito 5): a Mary é CLT e o salário dela cai todo mês */
    gastos.push({ id: 'mSal' + k, data: m + '-05', valor: 4973.39, grupo: 'RENDA', sub: 'Salário', desc: 'SALARIO EMPRESA BETA FICTICIA', fluxo: 'entrada', origem: 'robo', conta: 'Banco Beta', contaRobo: 'beta-4444', quem: 'Mary' });
    if (k <= 3) transferencias.push({ id: 'tf_jLu' + k, data: m + '-12', valor: lucros[k - 1], banco: 'Alfa PJ', desc: 'Débito PIX - JOHN DOE SMITH [lucros]', forma: 'Debito', origem: 'robo', idRobo: 'jLu' + k, sub: 'Distribuição de lucros PJ → PF', irTexto: 'PJ' });
  }
  /* CA-10: uma transferência da PJ para o John de valor novo, que não é a recorrente */
  transferencias.push({ id: 'tf_jNova', data: diaDoMes(h, 2, 0) <= h ? diaDoMes(h, 2, 0) : diaDoMes(h, 2, -1), valor: 2700, banco: 'Alfa PJ', desc: 'Débito PIX - JOHN DOE SMITH', forma: 'Debito', origem: 'robo', idRobo: 'jNova', sub: '', irTexto: 'PJ' });
  return {
    cadastros: [{ quem: 'Mary', fonte: 'Empresa Beta Fictícia', tipo: 'clt', base: 'bruto', valor: 6000, calcular: true, desde: '2022-02-01', dia: 5, regra: 'diaUtil' }],
    gastos, transferencias,
    empresas: [{ id: 'emSmith', cnpj: '12345678000195', razao: 'SMITH CONSULTING FICTICIA LTDA', regime: 'simples', socio: 'JOHN DOE SMITH', socios: [{ nome: 'John', pct: 100 }],
      contasRobo: ['Alfa PJ', 'Alfa Internacional'], contas: [], pix: [], docs: [], contador: { nome: '', contato: '' }, prolabore: { bruto: 3500, irrf: 0, liquido: 3115 }, quem: 'John' }],
    saldos: [{ id: 'sb_alfa-intl', tipo: 'conta', banco: 'Banco Alfa', conta: 'Alfa Internacional', saldo: 10500, moeda: 'USD', data: h, hist: [] },
      { id: 'sb_alfa-pj', tipo: 'conta', banco: 'Banco Alfa', conta: 'Alfa PJ', saldo: 4200, data: h, hist: [] }],
    pjPessoa: 'John', proLabore: 3115, lucros
  };
}

function exemplo(h) {
  const ano = Number(h.slice(0, 4)), exe = ano, passado = ano - 1;
  const gastos = []
    .concat(pagamentos(h, 'escAuto', 2000, 10, 'Itaú', 'itau-2222', 'PAGAMENTO COLEGIO EXEMPLO'))
    .concat(pagamentos(h, 'plano', 600, 15, 'Itaú', 'itau-1111', 'DEBITO PLANO SAUDE EXEMPLO'));
  for (let m = 1; m <= 12; m++) gastos.push({ id: 'pad' + m, data: passado + '-' + ('0' + m).slice(-2) + '-05', valor: 30, grupo: 'ALIMENTACAO', sub: 'Padaria', desc: 'PADARIA EXEMPLO', fluxo: 'saida' });
  /* o valor pelo sentido e o entre contas (os TIPOS dos casos do dono; nomes e valores inventados) */
  gastos.push({ id: 'vApl', data: mais(h, -8), valor: 2345, grupo: 'INVESTIMENTO', sub: 'Aplicação', desc: 'APLICACAO FUNDO FICTICIO', fluxo: 'aplicacao', origem: 'robo', conta: 'Itaú', contaRobo: 'itau-2222' });
  gastos.push({ id: 'vResg', data: mais(h, -7), valor: -6789.1, resgate: true, grupo: 'INVESTIMENTO', sub: 'Resgate', desc: 'RESGATE FUNDO FICTICIO', fluxo: 'aplicacao', origem: 'robo', conta: 'Itaú', contaRobo: 'itau-2222' });
  gastos.push({ id: 'vEst', data: mais(h, -6), valor: -120.5, estorno: true, grupo: 'PESSOAL', sub: 'Roupas', desc: 'ESTORNO LOJA FICTICIA', fluxo: 'saida', origem: 'robo', conta: 'Itaú', contaRobo: 'itau-2222' });
  gastos.push({ id: 'vPixSai', data: mais(h, -5), valor: 700, grupo: 'OUTROS', sub: 'Outros', desc: 'PIX ENVIADO ANA EXEMPLO', fluxo: 'saida', origem: 'robo', conta: 'Itaú', contaRobo: 'itau-2222' });
  gastos.push({ id: 'vPixEntra', data: mais(h, -5), valor: 700, grupo: 'RENDA', sub: 'Outras rendas', desc: 'PIX RECEBIDO CARLOS EXEMPLO', fluxo: 'entrada', origem: 'robo', conta: 'Itaú', contaRobo: 'itau-1111' });
  gastos.push({ id: 'vTed', data: mais(h, -4), valor: 1000, grupo: 'OUTROS', sub: 'Outros', desc: 'TED CARLOS EXEMPLO CORRETORA FICTICIA', fluxo: 'saida', origem: 'robo', conta: 'Itaú', contaRobo: 'itau-2222' });
  gastos.push({ id: 'vFat', data: mais(h, -3), valor: 2300, grupo: 'OUTROS', sub: 'Outros', desc: 'PAG FATURA ITAU CARTAO', fluxo: 'saida', origem: 'robo', conta: 'Itaú', contaRobo: 'itau-2222' });
  gastos.push({ id: 'vGasto', data: mais(h, -2), valor: 89.9, grupo: 'HABITACAO', sub: 'Luz', desc: 'CONTA DE LUZ FICTICIA', fluxo: 'saida', origem: 'robo', conta: 'Itaú', contaRobo: 'itau-2222' });
  /* a fatura do cartão Itaú do Carlos é sempre paga pela conta do Carlos (···2222), perto do dia 12 (dono, 29/Nov) */
  for (let k = 1; k <= 3; k++) gastos.push({ id: 'pfat' + k, data: diaDoMes(h, 12, -k), valor: 1400 + k * 10, grupo: 'OUTROS', sub: 'Outros', desc: 'PAG FATURA ITAU CARTAO', fluxo: 'saida', origem: 'robo', conta: 'Itaú', contaRobo: 'itau-2222' });
  gastos.push({ id: 'cred1', data: mais(h, -3), valor: 59.9, grupo: 'OUTROS', sub: 'Outros', desc: 'CREDITO LOJA EXEMPLO ESTORNO', fluxo: 'entrada', origem: 'robo', conta: 'Itaú', contaRobo: 'itau-2222' });
  return {
    nome: 'Família Exemplo', chefe: 'pC', declarante: 'CARLOS', temAnoPassado: true, anoPassado: passado, exercicio: exe,
    contas: { esposa: 'sb_itau-1111', chefe: 'sb_itau-2222' },
    valores: { vApl: ['−R$ 2.345,00', 'neutro'], vResg: ['+R$ 6.789,10', 'neutro'], vEst: ['+R$ 120,50', 'up'], vPixSai: ['−R$ 700,00', 'neutro'], vPixEntra: ['+R$ 700,00', 'neutro'], vTed: ['−R$ 1.000,00', 'neutro'], vFat: ['−R$ 2.300,00', 'neutro'], vGasto: ['−R$ 89,90', 'down'] },
    entre: ['vPixSai', 'vPixEntra', 'vTed', 'vFat'],
    local: {
      v: 1, config: {}, posicoes: [{ id: 'cdb1', ticker: 'CDB LIQUIDEZ DIARIA', nome: 'CDB Exemplo liquidez diária', tipo: 'renda-fixa', qtd: 1, pm: 20000, valorManual: 20000, moeda: 'BRL' }],
      pessoas: [{ id: 'pC', tipo: 'casa', papel: 'responsavel', nome: 'Carlos', sobrenome: 'Exemplo', genero: 'm' }, { id: 'pA', tipo: 'casa', papel: 'responsavel', nome: 'Ana', sobrenome: 'Exemplo', genero: 'f' },
        { id: 'pB', tipo: 'casa', papel: 'dependente', nome: 'Bia', sobrenome: 'Exemplo', genero: 'f' }, { id: 'pL', tipo: 'casa', papel: 'dependente', nome: 'Clara', sobrenome: 'Exemplo', genero: 'f' }],
      saldos_banco: [
        { id: 'sb_itau-1111', contaId: 'itau-1111', tipo: 'conta', banco: 'Itaú', conta: 'Conta corrente', final: '1111', saldo: 900, data: h, dono: 'Ana', hist: [] },
        { id: 'sb_itau-2222', contaId: 'itau-2222', tipo: 'conta', banco: 'Itaú', conta: 'Conta corrente 2', final: '2222', saldo: 12000, data: h, dono: 'Carlos', hist: [] },
        { id: 'sb_itau-cartao', contaId: 'itau-cartao-9', tipo: 'cartao', banco: 'Itaú', conta: 'Itaú Cartão Fictício', final: '9999', saldo: -1500, data: h, dono: 'Carlos', hist: [],
          cartao: { fatura: 1500, limiteUsado: 1500, fechada: true, vence: proximo(h, 12), fecha: '', limite: 10000, disponivel: 8500, bandeira: '' } }],
      recorrentes: [
        fixa({ id: 'escAuto', nome: 'COLEGIO EXEMPLO', valor: 2000, dia: 10, grupo: 'DEPENDENTES', sub: 'Escola', auto: true, forma: 'Débito automático Itaú', criadoEm: '2025-03-01' }),
        fixa({ id: 'escDec', nome: 'Colégio Exemplo Ensino', valor: 1990, dia: 10, grupo: 'DEPENDENTES', sub: 'Escola', irpf: true, varia: true, origem: 'dirpf', forma: 'Débito automático Itaú', desde: exe + '-01-01', obs: 'valor de referência: o ano de ' + passado + ' na declaração ÷ 12', criadoEm: h }),
        fixa({ id: 'plano', nome: 'Plano de Saúde Exemplo', valor: 600, dia: 15, grupo: 'SAUDE', sub: 'Plano de saúde', forma: 'Débito automático Itaú' }),
        /* revisão: outra escola de verdade, feita à mão, para a Clara, quase o mesmo valor e um dia depois — não pode sumir */
        fixa({ id: 'escBeta', nome: 'Colégio Beta', valor: 1980, dia: 11, grupo: 'DEPENDENTES', sub: 'Escola', quem: 'Clara', criadoEm: '2025-06-01' })],
      transf_agendadas: [{ id: 'tg1', valor: 700, de: 'sb_itau-2222', deNome: 'Itaú do Carlos', para: 'sb_itau-1111', paraNome: 'Itaú da Ana', dia: 20, inicio: mais(h, -60), meses: 12 }],
      a_receber: [{ id: 'ar1', quem: 'Loja Exemplo', tipo: 'estorno', total: 59.9, estado: 'aguardando', pedidoEm: mais(h, -10), prometido: mais(h, 20), recebidos: [] }],
      gastos
    },
    recibos: [
      { id: 'evid-ex-r1', tipo: 'comprovante', subtipo: 'recibo_exterior', loja: 'Serviço Exemplo de Música', remetente: 'recibos@exemplo.invalid', valor: 9.99, moeda: 'USD', data: mais(h, -4) },
      { id: 'evid-ex-r2', tipo: 'comprovante', subtipo: 'recibo_exterior', loja: '', remetente: 'alguem.exemplo@gmail.com', arquivo: 'recibo-ficticio-exemplo.pdf', valor: 41.5, moeda: 'BRL', data: mais(h, -6) }],
    consorcios: [consorcio(h, { grupo: '001234', cota: '056', bem: 'Imóvel', tipo: 'imovel', credito: 300000, prazo: 200, pagas: 45, parcela: 1500, falta: 232500, contemplada: true }),
      consorcio(h, { grupo: '7788', cota: '9', bem: 'Automóvel', tipo: 'auto', credito: 80000, prazo: 80, pagas: 20, parcela: 1100, falta: 66000, contemplada: false })],
    dividaTotal: 232500 + 66000,
    /* 3.152.1: cada parcela no grupo da própria dívida (o teste cadastra; fora do local para não mudar os totais dos outros testes) */
    dividasGrupo: {
      bens: [{ id: 'bemCarroFic', nome: 'Carro Fictício', tipo: 'carro', valor: 48000, data: h }],
      dividas: [{ nome: 'Financiamento Carro Fictício', tipo: 'financiamento', instituicao: 'Banco Fictício', bemRef: 'bemCarroFic', saldo: 21600, pctPago: 40, parcela: 900, diaVenc: 15 },
        { nome: 'Empréstimo Fictício', tipo: 'outro', instituicao: 'Banco Fictício', saldo: 4800, pctPago: 20, parcela: 400, diaVenc: 20 }],
      esperado: { '001234/056': 'HABITACAO', '7788/9': 'VEICULO', 'Financiamento Carro Fictício': 'VEICULO', 'Empréstimo Fictício': 'BANCARIOS' }
    },
    dec: dec(exe, [
      { cod: '11', desc: 'APARTAMENTO EXEMPLO RUA FICTICIA 100', v1: 20000000, v2: 21000000, grupo: '01' },
      { cod: '12', desc: 'TERRENO EXEMPLO EM NOME DE BIA', v1: 5000000, v2: 5000000, grupo: '01' }], [['CLINICA EXEMPLO', 450000]]),
    donos: { APARTAMENTO: 'pC', BIA: 'pB' }
  };
}

function smith(h) {
  const ano = Number(h.slice(0, 4)), exe = ano;
  const dAcad = Number(mais(h, 5).slice(8)), dLuz = Number(mais(h, 3).slice(8)), dNet = Number(mais(h, 7).slice(8));
  const gastos = []
    .concat(pagamentos(h, 'luz', 150, dLuz, 'Banco Alfa', 'alfa-3333', 'DEBITO AUTOMATICO LUZ FICTICIA'))
    .concat(pagamentos(h, 'net', 600, dNet, 'Banco Alfa', 'alfa-3333', 'DEBITO INTERNET FICTICIA'));
  /* entre contas: um Pix do John para a Mary e um TED para a corretora (não mudam Entrou/Saiu) */
  gastos.push({ id: 'vPixSai', data: mais(h, -5), valor: 450, grupo: 'OUTROS', sub: 'Outros', desc: 'PIX TRANSF MARY SMITH', fluxo: 'saida', origem: 'robo', conta: 'Banco Alfa', contaRobo: 'alfa-3333' });
  gastos.push({ id: 'vTed', data: mais(h, -4), valor: 800, grupo: 'OUTROS', sub: 'Outros', desc: 'TED JOHN DOE SMITH CORRETORA FICTICIA', fluxo: 'saida', origem: 'robo', conta: 'Banco Alfa', contaRobo: 'alfa-3333' });
  gastos.push({ id: 'vGasto', data: mais(h, -2), valor: 35.5, grupo: 'HABITACAO', sub: 'Luz', desc: 'PADARIA FICTICIA', fluxo: 'saida', origem: 'robo', conta: 'Banco Alfa', contaRobo: 'alfa-3333' });
  return {
    nome: 'Família Smith', chefe: 'pJ', declarante: 'JOHN', temAnoPassado: false, anoPassado: ano - 1, exercicio: exe,
    contas: { esposa: 'sb_beta-4444', chefe: 'sb_alfa-3333' },
    valores: { vPixSai: ['−R$ 450,00', 'neutro'], vTed: ['−R$ 800,00', 'neutro'], vGasto: ['−R$ 35,50', 'down'] },
    entre: ['vPixSai', 'vTed'],
    local: {
      v: 1, config: {}, posicoes: [{ id: 'sel1', ticker: 'TESOURO SELIC 2029', nome: 'Tesouro Selic', tipo: 'renda-fixa', qtd: 1, pm: 10000, valorManual: 10000, moeda: 'BRL' }],
      pessoas: [{ id: 'pJ', tipo: 'casa', papel: 'responsavel', nome: 'John', sobrenome: 'Doe Smith', genero: 'm' }, { id: 'pM', tipo: 'casa', papel: 'responsavel', nome: 'Mary', sobrenome: 'Smith', genero: 'f' },
        { id: 'pT', tipo: 'casa', papel: 'dependente', nome: 'Tom', sobrenome: 'Smith', genero: 'm' }],
      saldos_banco: [
        { id: 'sb_alfa-3333', contaId: 'alfa-3333', tipo: 'conta', banco: 'Banco Alfa', conta: 'Conta corrente', final: '3333', saldo: 400, data: h, dono: 'John', abertura: { data: h, saldo: 400 }, hist: [] },
        { id: 'sb_beta-4444', contaId: 'beta-4444', tipo: 'conta', banco: 'Banco Beta', conta: 'Conta corrente', final: '4444', saldo: 3000, data: h, dono: 'Mary', hist: [] }],
      recorrentes: [
        fixa({ id: 'acad', nome: 'Academia Ficticia', valor: 3500, dia: dAcad, grupo: 'PESSOAL', sub: 'Academia', desde: mais(h, 5), ate: mais(h, 5) }),
        fixa({ id: 'luz', nome: 'Luz Ficticia', valor: 150, dia: dLuz, sub: 'Luz', forma: 'Débito automático', desde: mais(h, 3), ate: mais(h, 3) }),
        fixa({ id: 'net', nome: 'Internet Ficticia', valor: 600, dia: dNet, sub: 'Internet', desde: mais(h, 7), ate: mais(h, 7) })],
      a_receber: [{ id: 'ar1', quem: 'Plano Ficticio', tipo: 'reembolso', total: 120, estado: 'aguardando', pedidoEm: mais(h, -5), prometido: mais(h, 25), recebidos: [] }],
      gastos
    },
    recibos: [{ id: 'evid-sm-r1', tipo: 'comprovante', subtipo: 'recibo_exterior', loja: '', remetente: '', arquivo: 'invoice-ficticio.pdf', valor: 12, moeda: 'USD', data: mais(h, -2) }],
    consorcios: [consorcio(h, { grupo: '5555', cota: '10', bem: 'Imóvel', tipo: 'imovel', credito: 200000, prazo: 150, pagas: 10, parcela: 1400, falta: 196000, contemplada: false })],
    dividaTotal: 196000,
    /* 3.151.2 (robô financas-robo #45): itens de saldo com conexao_id (12 caracteres do sha256 do item da Pluggy, inventados aqui).
       Duas contas no Banco Alfa (John e Mary) e o cartão do Banco Alfa sem titular escrito e sem pagamento de fatura no histórico:
       só a mesma conexão diz que a fatura sai da conta do John */
    conexao: {
      contas: [
        { tipo: 'saldo', id: 'saldo-alfa-3333', banco: 'Banco Alfa', conta: 'Conta corrente', conta_id: 'alfa-3333', categoria_conta: 'conta', final_conta: '3333', dono: 'John', saldo: 400, data: h, conexao_id: 'a1b2c3d4e5f6' },
        { tipo: 'saldo', id: 'saldo-alfa-5555', banco: 'Banco Alfa', conta: 'Conta corrente 2', conta_id: 'alfa-5555', categoria_conta: 'conta', final_conta: '5555', dono: 'Mary', saldo: 5000, data: h, conexao_id: 'f6e5d4c3b2a1' }],
      cartao: { tipo: 'saldo', id: 'saldo-alfa-cartao', banco: 'Banco Alfa', conta: 'Alfa Cartão Fictício', conta_id: 'alfa-cartao-7', categoria_conta: 'cartao', final_conta: '7777', dono: '', saldo: -300, data: h,
        fatura_aberta: 300, fatura_fechada: true, limite_usado: 300, vence: proximo(h, 15), conexao_id: 'a1b2c3d4e5f6' },
      contaCerta: 'sb_alfa-3333'
    },
    dec: dec(exe, [
      { cod: '11', desc: 'CASA FICTICIA AVENIDA EXEMPLO 200', v1: 30000000, v2: 30000000, grupo: '01' },
      { cod: '01', desc: 'CARRO FICTICIO EM NOME DE TOM', v1: 4000000, v2: 3800000, grupo: '02' }], [['CLINICA FICTICIA', 120000]]),
    donos: { CASA: 'pJ', TOM: 'pT' }
  };
}

module.exports = { exemplo, smith, mais, proximo, salarioExemplo, salarioSmith };

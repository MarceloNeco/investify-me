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
     · (Custos, 3.155) custosExemplo/comCustos: 12 meses de Veículo e Habitação, a revisão de 40 mil km num mês só, o IPTU de 2 imóveis
       (um alugado, com o demonstrativo do aluguel), o IPVA em 3 parcelas, uma viagem com hora, a "Nova viagem" do teste e um lanche
       "a confirmar" para CADA filha                                                          (Custos: "Dependentes só mostrava 1 a confirmar")
     · (Custos, revisão do PR #113) a renda (salário e pró-labore), o IPVA em duas contas (cota e parcela detectada) e o material escolar de
       janeiro (o previsto do ano que vem)                                         (IPVA duas vezes; Material sem previsto; Sobrou negativo)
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

/* ---------- Custos 3.155 (ficha custos-e-categorias, seção 10; CA-20 a CA-30): o que o teste e as fotos cadastram por cima da Família Exemplo.
   Fica fora do "local" para não mudar os totais dos outros testes. Tudo inventado (nomes, lojas, valores).
   · CA-22 (defeito do dono: "Dependentes só mostrava 1 item a confirmar"): um lanche "a confirmar" para CADA filha
   · CA-25: IPTU de 2 imóveis (um alugado, com o demonstrativo do aluguel trazendo o IPTU) e o IPVA do carro
   · CA-26/27: 12 meses de Veículo (combustível, seguro, consórcio, estacionamento) com a revisão de 40 mil km num mês só; o consórcio do
     apartamento e o condomínio; uma viagem com hora (Serra Fictícia) com combustível dentro do período
   · CA-28: os gastos de uma viagem que o teste cria pela "Nova viagem" (posto e restaurante no período; escola paga no período; padaria antes da saída)
   · CA-29: trajetos, lugares, viagens longas e o veículo da calculadora de km (não podem ser apagados nem aparecer)
   · RN-42: uma viagem antiga sem hora e sem nome, um evento antigo "de carro" e uma campanha de material escolar ---------- */
function custosExemplo(h) {
  const ano = Number(h.slice(0, 4)), gastos = [], G = (o) => Object.assign({ fluxo: 'saida', origem: 'robo', conta: 'Itaú', contaRobo: 'itau-2222' }, o);
  for (let k = 1; k <= 12; k++) {
    gastos.push(G({ id: 'cuComb' + k, data: diaDoMes(h, 5, -k), valor: 300, grupo: 'VEICULO', sub: 'Combustível', desc: 'POSTO FICTICIO' }));
    gastos.push(G({ id: 'cuSeg' + k, data: diaDoMes(h, 10, -k), valor: 240, grupo: 'VEICULO', sub: 'Seguro Auto', desc: 'SEGURADORA FICTICIA' }));
    gastos.push(G({ id: 'cuConsA' + k, data: diaDoMes(h, 15, -k), valor: 620, grupo: 'VEICULO', sub: 'Consórcio automotivo', desc: 'CONSORCIO AUTO FICTICIO' }));
    gastos.push(G({ id: 'cuEst' + k, data: diaDoMes(h, 20, -k), valor: 30, grupo: 'VEICULO', sub: 'Estacionamento', desc: 'ESTACIONAMENTO FICTICIO' }));
    gastos.push(G({ id: 'cuConsI' + k, data: diaDoMes(h, 15, -k), valor: 1500, grupo: 'HABITACAO', sub: 'Consórcio imobiliário', desc: 'CONSORCIO IMOVEL FICTICIO' }));
    gastos.push(G({ id: 'cuCond' + k, data: diaDoMes(h, 8, -k), valor: 1000, grupo: 'HABITACAO', sub: 'Condomínio', desc: 'CONDOMINIO FICTICIO' }));
    gastos.push(G({ id: 'cuLancheB' + k, data: diaDoMes(h, 6, -k), valor: 400, grupo: 'DEPENDENTES', sub: 'Lanche', desc: 'CANTINA FICTICIA', paraQuemId: 'pB', paraQuem: 'Bia' }));
    gastos.push(G({ id: 'cuLancheC' + k, data: diaDoMes(h, 6, -k), valor: 380, grupo: 'DEPENDENTES', sub: 'Lanche', desc: 'CANTINA FICTICIA', paraQuemId: 'pL', paraQuem: 'Clara' }));
  }
  /* o IPVA em 3 parcelas (CA-27) e o IPTU dos 2 imóveis, pagos nos últimos meses (CA-27: Habitação) */
  for (let k = 8; k <= 10; k++) gastos.push(G({ id: 'cuIpvaPago' + k, data: diaDoMes(h, 15, -k), valor: 300, grupo: 'VEICULO', sub: 'IPVA e licenciamento', desc: 'IPVA CARRO FICTICIO PARCELA' }));
  for (let k = 1; k <= 6; k++) {
    gastos.push(G({ id: 'cuIptuPagoM' + k, data: diaDoMes(h, 10, -k), valor: 380, grupo: 'HABITACAO', sub: 'IPTU', desc: 'IPTU APARTAMENTO FICTICIO', recorrenteId: 'cuIptuMora' }));
    gastos.push(G({ id: 'cuIptuPagoA' + k, data: diaDoMes(h, 10, -k), valor: 210, grupo: 'HABITACAO', sub: 'IPTU', desc: 'IPTU APTO FICTICIO', recorrenteId: 'cuIptuAlug' }));
  }
  /* revisão do PR #113 (defeito 6): o material escolar do começo do ano, para o previsto do ano que vem */
  gastos.push(G({ id: 'cuMatBia', data: ano + '-01-20', valor: 450, grupo: 'DEPENDENTES', sub: 'Material escolar', desc: 'PAPELARIA FICTICIA', paraQuemId: 'pB', paraQuem: 'Bia' }));
  gastos.push(G({ id: 'cuMatClara', data: ano + '-01-21', valor: 380, grupo: 'DEPENDENTES', sub: 'Material escolar', desc: 'PAPELARIA FICTICIA', paraQuemId: 'pL', paraQuem: 'Clara' }));
  /* o mês fora da média: a revisão de 40 mil km (CA-26) */
  gastos.push(G({ id: 'cuRevisao', data: diaDoMes(h, 22, -5), valor: 640, grupo: 'VEICULO', sub: 'Mecânica e revisão', desc: 'OFICINA FICTICIA REVISAO 40 MIL KM' }));
  /* a viagem com hora (Serra Fictícia): o combustível dela fica fora do "combustível fora das viagens" (CA-27) */
  const sIni = mais(h, -25), sFim = mais(h, -23);
  gastos.push(G({ id: 'cuSerraPosto', data: sIni, hora: '10:15', valor: 210, grupo: 'VEICULO', sub: 'Combustível', desc: 'POSTO SERRA FICTICIO' }));
  gastos.push(G({ id: 'cuSerraRest', data: mais(h, -24), hora: '13:00', valor: 150, grupo: 'LAZER', sub: 'Restaurante', desc: 'RESTAURANTE SERRA FICTICIO' }));
  /* CA-28: a viagem que o teste cria pela "Nova viagem" (Praia Fictícia, de h−40 às 08:00 a h−38 às 20:00) */
  gastos.push(G({ id: 'cuPraiaPadaria', data: mais(h, -40), hora: '07:10', valor: 25, grupo: 'ALIMENTACAO', sub: 'Padaria', desc: 'PADARIA DE CASA FICTICIA' }));
  gastos.push(G({ id: 'cuPraiaPosto', data: mais(h, -40), hora: '09:40', valor: 260, grupo: 'VEICULO', sub: 'Combustível', desc: 'POSTO PRAIA FICTICIO' }));
  gastos.push(G({ id: 'cuPraiaRest', data: mais(h, -39), hora: '12:30', valor: 190, grupo: 'LAZER', sub: 'Restaurante', desc: 'RESTAURANTE PRAIA FICTICIO' }));
  gastos.push(G({ id: 'cuPraiaEscola', data: mais(h, -39), hora: '08:00', valor: 1980, grupo: 'DEPENDENTES', sub: 'Escola', desc: 'PAGAMENTO COLEGIO BETA', recorrenteId: 'escBeta' }));
  gastos.push(G({ id: 'cuPraiaFatura', data: mais(h, -39), hora: '09:00', valor: 900, grupo: 'OUTROS', sub: 'Outros', desc: 'PAG FATURA ITAU CARTAO' }));
  gastos.push(G({ id: 'cuPraiaVolta', data: mais(h, -38), hora: '21:30', valor: 40, grupo: 'ALIMENTACAO', sub: 'Padaria', desc: 'PADARIA DEPOIS FICTICIA' }));
  const comp = (k) => { const m = diaDoMes(h, 1, -k).slice(0, 7); return { id: 'cuAlug' + k, tipo: 'comprovante', subtipo: 'outro', loja: 'Imobiliária Fictícia', data: m + '-05', estado: 'novo',
    ficha: { aluguel: 1800, iptu: 210, taxa_administracao: 180, valor: 1830, competencia: m, previsto_ate: (ano + 1) + '-12-31', imovel: 'Apto Fictício' } }; };
  return {
    gastos,
    recorrentes: [
      fixa({ id: 'cuIptuMora', nome: 'IPTU Apartamento Fictício Rua Exemplo', valor: 380, dia: 10, grupo: 'HABITACAO', sub: 'IPTU', desde: ano + '-02-01', ate: ano + '-11-30' }),
      fixa({ id: 'cuIptuAlug', nome: 'IPTU Apto Fictício', valor: 210, dia: 10, grupo: 'HABITACAO', sub: 'IPTU', desde: ano + '-02-01', ate: ano + '-11-30' }),
      fixa({ id: 'cuIpva', nome: 'IPVA Carro Fictício', valor: 900, dia: 15, regra: 'anual', mes: 1, grupo: 'VEICULO', sub: 'IPVA e licenciamento' }),
      /* revisão do PR #113 (defeito 5): a parcela do mesmo IPVA virou outra conta (detectada) — o mesmo imposto do mesmo carro, uma linha só */
      fixa({ id: 'cuIpvaParc', nome: 'IPVA CARRO FICTICIO PARCELA', valor: 300, dia: 15, grupo: 'VEICULO', sub: 'IPVA e licenciamento', auto: true }),
      /* revisão do PR #113 (defeito 4): a família tem renda (salário do Carlos e pró-labore da Ana, como na Família Exemplo) */
      fixa({ id: 'cuSalC', nome: 'Salário Empresa Exemplo', valor: 9500, dia: 5, grupo: 'RENDA', sub: 'Salário', fluxo: 'entrada', quem: 'Carlos' }),
      fixa({ id: 'cuSalA', nome: 'Pró-labore Consultoria Fictícia', valor: 3115, dia: 6, grupo: 'RENDA', sub: 'Pró-labore', fluxo: 'entrada', quem: 'Ana' }),
      fixa({ id: 'cuCondo', nome: 'Condomínio Fictício', valor: 1000, dia: 8, grupo: 'HABITACAO', sub: 'Condomínio' }),
      fixa({ id: 'cuLancheBia', nome: 'Lanche da escola (Bia)', valor: 400, dia: 6, grupo: 'DEPENDENTES', sub: 'Lanche', quem: 'Bia', aConfirmar: true, origem: 'contrato' }),
      fixa({ id: 'cuLancheClara', nome: 'Lanche da escola (Clara)', valor: 380, dia: 6, grupo: 'DEPENDENTES', sub: 'Lanche', quem: 'Clara', aConfirmar: true, origem: 'contrato' })],
    patrimonio_iliquido: [{ id: 'cuImMora', nome: 'Apartamento Fictício Rua Exemplo', tipo: 'imovel', valor: 500000, data: h }, { id: 'cuImAlug', nome: 'Apto Fictício', tipo: 'imovel', valor: 300000, data: h }],
    comprovantes: [comp(1), comp(2)],
    veiculos: [{ id: 'cuCarro', apelido: 'Carro Fictício', ativo: true, criadoEm: '2025-01-01' }],
    viagens: [
      { id: 'cuSerra', nome: 'Serra Fictícia', destinos: ['Serra Ficticia'], inicio: sIni, fim: sFim, horaInicio: '08:00', horaFim: '20:00', orcamento: 1200, pessoas: [], cartoes: [], contas: [], decisoes: {}, criadoEm: sIni },
      { id: 'cuVelha', nome: '', destinos: ['Cidade Antiga Ficticia'], inicio: mais(h, -200), fim: mais(h, -197), antes: 1, depois: 1, pessoas: [], cartoes: [], contas: [], decisoes: {}, criadoEm: mais(h, -210) }],
    eventos: [{ id: 'cuEvento', tipo: 'viagem', destino: 'Evento Fictício', de: mais(h, 30), ate: mais(h, 32), carro: true, km: 200 }],
    materiais: [{ id: 'cuMat', nome: 'Material escolar ' + (ano + 1), ano: ano + 1, de: ano + '-11-01', ate: (ano + 1) + '-02-28', filhos: ['pB', 'pL'], decisoes: {}, quem: {}, criadoEm: h }],
    lugares: [{ id: 'cuLuCasa', nome: 'Casa Fictícia', tipo: 'casa' }, { id: 'cuLuEsc', nome: 'Escola Fictícia', tipo: 'outro' }],
    trajetos: [{ id: 'cuTj', plano: 'rotina', origemId: 'cuLuCasa', destinoId: 'cuLuEsc', modo: 'carro', freq: 'semana', vezes: 5, dias: [1, 2, 3, 4, 5], idaVolta: true, km: 6, ativo: true }],
    viagens_longas: [{ id: 'cuVl', destino: 'Interior Fictício', km: 300, vezesAno: 2, pedagio: 40 }],
    veiculo: { consumo: 12, precoLitro: 6.1, tanque: 50, tarifaPublico: 5 },
    /* CA-28: o que tem de entrar e o que fica fora da "Praia Fictícia" */
    praia: { nome: 'Praia Fictícia', sai: mais(h, -40), saiHora: '08:00', volta: mais(h, -38), voltaHora: '20:00', orcamento: 800,
      entra: ['cuPraiaPosto', 'cuPraiaRest'], fora: ['cuPraiaEscola', 'cuPraiaFatura', 'cuPraiaPadaria', 'cuPraiaVolta'] }
  };
}
/* junta o de Custos por cima do local (listas somadas; o veículo da calculadora no config) */
function comCustos(local, h) {
  const c = custosExemplo(h), out = JSON.parse(JSON.stringify(local));
  ['gastos', 'recorrentes', 'patrimonio_iliquido', 'comprovantes', 'veiculos', 'viagens', 'eventos', 'materiais', 'lugares', 'trajetos', 'viagens_longas'].forEach((k) => { out[k] = (out[k] || []).concat(c[k]); });
  out.config = Object.assign({}, out.config, { veiculo: c.veiculo });
  return out;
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

module.exports = { exemplo, smith, mais, proximo, salarioExemplo, salarioSmith, custosExemplo, comCustos };

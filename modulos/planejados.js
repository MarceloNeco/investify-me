/* =====================================================================
   modulos/planejados.js — Contas fixas → "Gastos planejados" (3.76)        1.1.0 · 30/Nov/2026
   ---------------------------------------------------------------------
   1.1.0 (3.155, ficha custos-e-categorias RN-40, C-3 do dono): SAIU a calculadora de km ("Carro e deslocamentos") e a parte
     "Manutenção do carro". O combustível previsto passa a ser a média do histórico. O que já estava cadastrado (ST.lugares,
     ST.trajetos, ST.config.veiculo, ST.viagens_longas) NÃO é apagado: só deixa de aparecer. Ficam a API (para quem ainda lê os
     dados) e a coleção registrada. Gastos planejados agora é uma aba de Custos (modulos/custos.js). Abaixo, como era até a 3.154.
   O QUE FAZ (pedido do dono, 13/Nov/2026; o pai dele vai usar: sem IA, passo a passo)
     · Uma parte da tela Contas fixas com os gastos que dá para prever, em subpartes:
       🚗 Carro e deslocamentos · 🧳 Viagens e eventos (saiu do Futuro) · 💳 Parcelados no cartão · 🔧 Manutenção do carro
       (só o lugar, por enquanto). O id antigo b-desloc leva para cá.
     · Carro e deslocamentos, guiado:
       1) "Rotina de todo dia": de onde → para onde, dias da semana (seg–sex), ida e volta, quantas vezes por dia. O km sai
          dos lugares (linha reta × 1,3, como Deslocamentos já fazia) ou é digitado.
       2) "Fim de semana": km médio por fim de semana e quantos fins de semana por mês.
       3) "Viagens longas": destino, km de ida e quantas vezes por ANO, sem mês certo. O custo do ano (combustível +
          pedágio) vira PROVISÃO mensal (÷ 12) no previsto do combustível (modulos/previsao.js). A viagem com data
          registrada em "Viagens e eventos" entra no mês dela e a provisão se ajusta (conta só as que faltam).
       4) Ajustes do carro numa linha: consumo, preço do litro, tanque, tarifa do ônibus.
       Vazio: só o passo 1 com "Começar". Com dados: combustível/mês previsto × o real (média dos últimos 3 meses),
       pedágios, app/táxi, ônibus.
     · Os dados são os de Deslocamentos (ST.lugares, ST.trajetos, ST.config.veiculo): nada se perde; as rotinas são
       trajetos com plano 'rotina' ou 'fds'. As viagens longas ficam em ST.viagens_longas.
   API (window.Planejados)
     viagens() · custoViagem(v) · provisaoMes('AAAA-MM') · kmMesRotina(t) · resumo() → {estimado, real3m, pedagio, app, publico}
   PONTOS QUE USA
     nenhum (1.1.0)
   ===================================================================== */
(function () {
  'use strict';
  var COL = 'viagens_longas';
  function n2(v) { return Math.round((Number(v) || 0) * 100) / 100; }
  function hoje() { return API._hoje || hojeISO(); }
  function N(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim(); }
  function V() { return typeof Desloc !== 'undefined' ? Desloc.veiculo() : { consumo: 11, precoLitro: 6.2, tanque: 45, tarifaPublico: 5.2 }; }
  function lista() { return (ST[COL] = Array.isArray(ST[COL]) ? ST[COL] : []); }
  function somaMes(mes, k) { var y = +mes.slice(0, 4), m = +mes.slice(5, 7) + k; while (m < 1) { m += 12; y--; } while (m > 12) { m -= 12; y++; } return y + '-' + ('0' + m).slice(-2); }
  function ehComb(g) { return g.grupo === 'VEICULO' && /combust|gasolin|etanol|diesel|posto|abastec/i.test((g.sub || '') + ' ' + (g.desc || '')); }

  var API = {
    _hoje: null,
    viagens: lista,
    /* uma viagem longa: ida e volta de combustível + o pedágio que a pessoa disse (ida e volta) */
    custoViagem: function (v) { var c = V(); return n2((Number(v.km) || 0) * 2 / (c.consumo || 11) * c.precoLitro + (Number(v.pedagio) || 0)); },
    /* quantas vezes daquela viagem já têm data no ano (em "Viagens e eventos") */
    datadas: function (v, ano) {
      if (!window.Previsao || !Previsao.eventos) return 0;
      return Previsao.eventos().filter(function (e) { return !e.detectado && N(e.destino) === N(v.destino) && String(e.de || '').slice(0, 4) === ano; }).length;
    },
    provisaoMes: function (mes) {
      var ano = String(mes || hoje()).slice(0, 4);
      return n2(lista().reduce(function (s, v) { return s + API.custoViagem(v) * Math.max(0, (Number(v.vezesAno) || 0) - API.datadas(v, ano)) / 12; }, 0));
    },
    kmMesRotina: function (t) { return typeof Desloc !== 'undefined' ? n2(Desloc.custo(t, hoje()).km) : 0; },
    resumo: function () {
      var r = typeof Desloc !== 'undefined' ? Desloc.resumo(hoje()) : { combustivel: 0, pedagio: 0, app: 0, publico: 0 };
      var h = hoje().slice(0, 7), real = 0;
      (typeof Gasto !== 'undefined' ? Gasto.todos() : []).forEach(function (g) {
        var m = String(g.data || '').slice(0, 7);
        if (g.fluxo === 'saida' && ehComb(g) && m >= somaMes(h, -3) && m < h) real += Number(g.valor) || 0;
      });
      return { estimado: n2(r.combustivel + API.provisaoMes(h)), real3m: n2(real / 3), pedagio: n2(r.pedagio), app: n2(r.app), publico: n2(r.publico) };
    }
  };

  /* 1.1.0 (3.155, RN-40): sem tela; a coleção continua registrada para a nuvem, o backup e o "Limpar e recarregar" (os dados ficam) */
  MoneyModulos.registrar({ id: 'planejados', versao: '1.1.0', colecoes: [COL], pontos: {}, acoes: {} });
  window.Planejados = API;
})();

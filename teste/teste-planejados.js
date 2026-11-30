/* =====================================================================
   teste/teste-planejados.js — menu do BudgetONE e "Gastos planejados" (3.76; refeito na 3.155, ficha custos-e-categorias
   RN-29, RN-36, RN-40, RN-42: modulos/planejados.js 1.1.0, previsao.js 1.4.0). Dados FICTÍCIOS.
   Confere: a ordem do menu (Custos; sem Viagens, Carro e Material escolar; Futuro → Projeção); o link antigo b-desloc leva a
   Custos → Gastos planejados; a calculadora de km SAIU da tela e os dados dela (lugares, trajetos, viagens longas, veículo) ficam
   iguais; as viagens longas não entram mais como provisão no combustível; o evento "de carro" já guardado não soma nada (revisão
   do PR #113, defeito 12); Viagens e eventos e Parcelados moram em Gastos planejados e não na Projeção.
   Uso: node teste/teste-planejados.js
   ===================================================================== */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) { oks++; console.log('  ✓ ' + m); } else { falhas++; console.log('  ✗ FALHOU: ' + m); } };
const gastos = [];
['08', '09', '10'].forEach((m) => { gastos.push({ id: 'c' + m, data: '2026-' + m + '-10', valor: 400, grupo: 'VEICULO', sub: 'Combustível', desc: 'POSTO EXEMPLO', fluxo: 'saida' }); });
const LOCAL = { v: 1, config: { fitaLigada: false, veiculo: { consumo: 10, precoLitro: 6, tanque: 50, tarifaPublico: 5 } }, posicoes: [], gastos, recorrentes: [],
  /* o que a calculadora de km guardou até a 3.154 (RN-40: fica, sem aparecer) */
  lugares: [{ id: 'l1', nome: 'Casa Exemplo', tipo: 'casa' }, { id: 'l2', nome: 'Escola Exemplo', tipo: 'outro' }],
  trajetos: [{ id: 't1', plano: 'rotina', origemId: 'l1', destinoId: 'l2', modo: 'carro', freq: 'semana', vezes: 5, dias: [1, 2, 3, 4, 5], idaVolta: true, km: 10, ativo: true }],
  viagens_longas: [{ id: 'vl1', destino: 'Cidade Exemplo', km: 300, vezesAno: 2, pedagio: 40 }] };

(async () => {
  const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const BASE = 'http://127.0.0.1:' + srv.address().port, b = await chromium.launch();
  try {
    for (const vp of [{ width: 1366, height: 900 }, { width: 390, height: 800 }]) {
      console.log('tela ' + vp.width);
      const ctx = await b.newContext({ viewport: vp, serviceWorkers: 'block' });
      await ctx.route('**/*', (r) => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
      await ctx.addInitScript((t) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('investifyme.dados.v1', t); localStorage.setItem('moneytrio.soNesteAparelho', '1'); localStorage.setItem('moneytrio.tutorial.v1', 'visto'); sessionStorage.setItem('s', '1'); } }, JSON.stringify(LOCAL));
      const p = await ctx.newPage(); p.erros = []; p.on('pageerror', (e) => p.erros.push(String(e))); p.on('dialog', (x) => x.accept());
      await p.goto(BASE + '/'); await p.waitForFunction(() => typeof Store !== 'undefined' && Store.estado && typeof Planejados !== 'undefined');
      await p.evaluate(() => { I18n.atual = 'pt'; ST.config.assistOne = false; AssistOne.aplicar(); Planejados._hoje = '2026-11-15'; Previsao._hoje = '2026-11-15'; abrirApp('budget'); irPara('b-painel'); render(); });

      if (vp.width > 800) {
        console.log('1) o menu');
        const menu = await p.evaluate(() => [...document.querySelectorAll('#navLista .nav-item[data-view]')].map((b) => b.dataset.view).join(','));   /* 3.106.1: o "📲 Instalar o app" fica no fim do menu e não é tela (sem data-view) */
        ok(menu === 'b-painel,b-lanc,b-custos,b-renda,b-fluxo,b-futuro,b-precos,b-rachai,config', 'a ordem: Painel · Lançamentos · Custos · Renda · Fluxo · Projeção · Preços · RachAI · Configurações (3.155: Viagens, Carro e Material escolar moram em Custos): ' + menu);
        ok(await p.evaluate(() => /Projeção/.test(document.querySelector('#navLista [data-view="b-futuro"]').textContent)), '"Futuro" agora se chama "Projeção" (o id b-futuro continua)');
      }
      console.log('2) o link antigo e a calculadora que saiu (RN-40)');
      const antes = await p.evaluate(() => JSON.stringify([ST.lugares, ST.trajetos, ST.viagens_longas, ST.config.veiculo]));
      await p.evaluate(() => { irPara('b-desloc'); render(); });
      const v = await p.evaluate(() => ({ view: viewAtual, aba: Custos.aba(), t: document.querySelector('#view-b-custos').innerText }));
      ok(v.view === 'b-custos' && v.aba === 'planejados', 'b-desloc → Custos → Gastos planejados');
      ok(!/Carro e deslocamentos|Rotina de todo dia|Viagens longas|Começar/.test(v.t) && !(await p.$('[data-acao="pl-comecar"]')), 'sem a calculadora de km (nem "Começar")');
      ok(await p.evaluate(() => JSON.stringify([ST.lugares, ST.trajetos, ST.viagens_longas, ST.config.veiculo])) === antes, 'os dados da calculadora continuam iguais');
      console.log('3) o combustível previsto sem a provisão das viagens longas; o evento "de carro" de antes não soma');
      const pv = await p.evaluate(() => Previsao.previstoMes('VEICULO', 'Combustível', '2026-12').evento);
      ok(pv === 0, 'a viagem longa 2×/ano não entra mais como provisão (' + pv + ')');
      await p.evaluate(() => { Previsao.salvarEvento({ destino: 'Cidade Exemplo', de: '2026-12-20', ate: '2026-12-27', carro: true }); });
      const dez = await p.evaluate(() => Previsao.previstoMes('VEICULO', 'Combustível', '2026-12').evento);
      ok(dez === 0, 'o evento "de carro" guardado não soma gasolina em dezembro (o previsto é a média do histórico) (' + dez + ')');
      console.log('4) as outras partes');
      await p.evaluate(() => render());
      ok(await p.evaluate(() => /Viagens e eventos/.test(document.querySelector('#view-b-custos .cu-viagens').textContent) && /Cidade Exemplo/.test(document.querySelector('#view-b-custos .cu-viagens').textContent)), '"Viagens e eventos" mora em Gastos planejados, com o evento');
      await p.evaluate(() => { irPara('b-futuro'); render(); });
      ok(await p.evaluate(() => !document.querySelector('#view-b-futuro .cu-viagens') && !document.querySelector('#view-b-futuro .pc-card')), 'e não está na Projeção (antes Futuro), nem os parcelados');
      await p.evaluate(() => { Custos.irAba('gestao'); irPara('b-custos'); render(); });
      ok(await p.evaluate(() => !!document.querySelector('#view-b-custos .cu-cats') && !document.querySelector('#view-b-custos .cu-viagens')), 'Gestão de gastos não mostra a parte dos planejados');
      ok(p.erros.length === 0, 'sem erro de página' + (p.erros.length ? ': ' + p.erros[0] : ''));
      await ctx.close();
    }
  } catch (e) { falhas++; console.log('  ✗ ERRO: ' + (e && e.stack || e)); }
  await b.close(); srv.close();
  console.log('\n' + oks + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})();

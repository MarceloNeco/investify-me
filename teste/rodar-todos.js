/* =====================================================================
   teste/rodar-todos.js — a suíte inteira, um arquivo por processo (trava de testes, dono 29/Nov/2026)
   ---------------------------------------------------------------------
   Roda TODOS os teste/teste-*.js (as personas inclusive: teste-personas.js) e o teste/assistone-indice.js, cada um num processo
   separado, com tempo máximo por arquivo. No fim: "N arquivos ok, M falharam: …" e código 1 se algum falhar.
   Uso:
     node teste/rodar-todos.js                 tudo
     node teste/rodar-todos.js --parte 2/5     só a 2ª de 5 partes (divididas pelo tempo de cada arquivo, para equilibrar)
     node teste/rodar-todos.js --rede          só os que precisam de internet de verdade (não bloqueiam a trava)
     node teste/rodar-todos.js --listar        mostra os arquivos e a parte de cada um
   Precisa de rede: a lista REDE abaixo (hoje vazia: cotação, PTAX, FIPE e nuvem usam respostas falsas no próprio teste).
   Fora da suíte padrão: teste-fumaca-telas.js (as fotos de todas as telas; roda à parte, demora).
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const DIR = __dirname;
const REDE = [];                                  /* testes que dependem de internet de verdade: rodam só com --rede */
const FORA = ['teste-fumaca-telas.js'];           /* não entram na suíte padrão */
const LIMITE = Number(process.env.LIMITE_S || 600) * 1000;
/* peso aproximado (os mais demorados), para dividir as partes por tempo e não por quantidade */
const PESO = { 'teste-3148-fundo.js': 8, 'teste-31511-celular.js': 8, 'teste-31511-filtros.js': 4, 'teste-tour.js': 4, 'teste-nuvem.js': 5, 'teste-aparelhos.js': 4, 'teste-personas.js': 3 };

const args = process.argv.slice(2), arg = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const todos = fs.readdirSync(DIR).filter((f) => /^teste-.*\.js$/.test(f) && FORA.indexOf(f) < 0).concat(['assistone-indice.js']).sort();
const padrao = todos.filter((f) => REDE.indexOf(f) < 0);

function partes(lista, m) {
  const p = Array.from({ length: m }, () => ({ arqs: [], peso: 0 }));
  lista.slice().sort((a, b) => (PESO[b] || 1) - (PESO[a] || 1) || (a < b ? -1 : 1)).forEach((f) => { const alvo = p.reduce((x, y) => (y.peso < x.peso ? y : x)); alvo.arqs.push(f); alvo.peso += PESO[f] || 1; });
  return p.map((x) => x.arqs.sort());
}
let lista = args.indexOf('--rede') >= 0 ? REDE.slice() : padrao;
const pt = arg('--parte');
if (pt) { const m = /^(\d+)\/(\d+)$/.exec(pt); if (!m || +m[1] < 1 || +m[1] > +m[2]) { console.error('use --parte N/M'); process.exit(2); } lista = partes(lista, +m[2])[+m[1] - 1]; }
if (args.indexOf('--listar') >= 0) { const m = 5; partes(padrao, m).forEach((l, i) => console.log('parte ' + (i + 1) + '/' + m + ': ' + l.join(' '))); console.log('precisa de rede: ' + (REDE.join(' ') || '(nenhum)')); process.exit(0); }

function rodar(f) {
  return new Promise((ok) => {
    const t0 = Date.now(), out = [];
    const c = spawn(process.execPath, [path.join(DIR, f)], { cwd: path.join(DIR, '..'), env: process.env });
    c.stdout.on('data', (d) => out.push(d)); c.stderr.on('data', (d) => out.push(d));
    const tempo = setTimeout(() => { out.push(Buffer.from('\n⏱ passou de ' + LIMITE / 1000 + ' s: interrompido\n')); c.kill('SIGKILL'); }, LIMITE);
    c.on('close', (code) => {
      clearTimeout(tempo);
      const txt = Buffer.concat(out).toString(), linhas = txt.split('\n');
      const resumo = (linhas.filter((l) => /\d+ ok, \d+ falha|nenhum nome|verificações/.test(l)).pop() || '').trim();
      ok({ f, code, s: Math.round((Date.now() - t0) / 1000), resumo, falhas: linhas.filter((l) => /✗|FALHOU|Error|⏱/.test(l)).slice(0, 8), fim: linhas.slice(-15).join('\n') });
    });
  });
}
(async () => {
  console.log('Rodando ' + lista.length + ' arquivo(s)' + (pt ? ' (parte ' + pt + ')' : '') + '…');
  const res = [];
  for (const f of lista) {
    const r = await rodar(f); res.push(r);
    console.log((r.code === 0 ? '✓ ' : '✗ ') + f + ' (' + r.s + ' s) ' + r.resumo);
    if (r.code !== 0) console.log('    ' + (r.falhas.length ? r.falhas.join('\n    ') : r.fim.replace(/\n/g, '\n    ')));
  }
  const ruins = res.filter((r) => r.code !== 0);
  console.log('\n' + (res.length - ruins.length) + ' arquivos ok, ' + ruins.length + ' falharam' + (ruins.length ? ': ' + ruins.map((r) => r.f).join(', ') : '') + '.');
  if (REDE.length && args.indexOf('--rede') < 0) console.log('Precisam de rede (rodam à parte com --rede, não bloqueiam): ' + REDE.join(', '));
  process.exit(ruins.length ? 1 : 0);
})();

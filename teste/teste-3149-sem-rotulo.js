/* =====================================================================
   teste/teste-3149-sem-rotulo.js — 3.149 (dono: "não quero ver os apelidos internos do robô em lugar nenhum"): o rótulo interno do robô (apelido/código
   antigo de quem é da casa) nunca aparece na tela — contas fixas ("Vivo <rótulo>"), conta do banco, descrição do lançamento, fita do
   topo, Painel, Lançamentos, Custos, Renda, Fluxo, Projeção, InvestifyONE, Configurações e 📥 — e vira o nome do cadastro.
   Dados inventados (rótulos "Zeca" e "Gama"). Uso: node teste/teste-3149-sem-rotulo.js
   ===================================================================== */
'use strict';
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');const RAIZ=path.join(__dirname,'..');let falhas=0,oks=0;const ok=(c,m)=>{if(c){oks++;console.log('  ✓ '+m);}else{falhas++;console.log('  ✗ FALHOU: '+m);}};
const hoje=new Date(),m=(k,d)=>{const x=new Date(hoje.getFullYear(),hoje.getMonth()-k,d);return x.toISOString().slice(0,10);};
const R=(o)=>Object.assign({origem:'robo',fluxo:'saida',per:'Pontual',conta:'Itau',forma:'Debito'},o);
const LOCAL={v:1,posicoes:[],config:{contasAuto:true,fitaLigada:true},
 pessoas:[{id:'pA',tipo:'casa',papel:'responsavel',nome:'Ana Ficticia',aliases:['Zeca'],codigo:'Zeca'},{id:'pB',tipo:'casa',papel:'responsavel',nome:'Bia Ficticia',aliases:['Gama'],codigo:'Gama'}],
 recorrentes:[{id:'r1',nome:'Vivo Zeca',valor:120,grupo:'HABITACAO',sub:'Internet',regra:'dia',dia:10,pagador:'Zeca',quem:'Gama',ativo:true,desde:m(6,1)}],
 gastos:[1,2,3].map(k=>R({id:'g'+k,idRobo:'g'+k,data:m(k,10),valor:120,grupo:'HABITACAO',sub:'Internet',desc:'VIVO ZECA',descRobo:'VIVO ZECA',quem:'Zeca'})).concat([R({id:'g9',idRobo:'g9',data:m(0,2),valor:50,grupo:'LAZER',sub:'Bar',desc:'BAR X',quem:'Gama',paraQuem:'Zeca'})]),
 saldos_banco:[{id:'sb1',tipo:'conta',banco:'Itau',conta:'Conta Zeca',dono:'Zeca',final:'1234',moeda:'BRL',saldo:100,abertura:{data:m(0,1),saldo:100},hist:[],atualizadoEm:new Date().toISOString()}]};
(async()=>{const srv=http.createServer((q,s)=>{const p=path.join(RAIZ,decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/,'')||'index.html');if(!fs.existsSync(p)||fs.statSync(p).isDirectory()){s.writeHead(404);return s.end();}s.writeHead(200,{'Content-Type':p.endsWith('.html')?'text/html; charset=utf-8':p.endsWith('.js')?'text/javascript':p.endsWith('.css')?'text/css':'application/octet-stream'});fs.createReadStream(p).pipe(s);});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));const B='http://127.0.0.1:'+srv.address().port;const b=await chromium.launch();
const c=await b.newContext({viewport:{width:1366,height:900},serviceWorkers:'block'});await c.route('**/*',r=>r.request().url().startsWith(B)?r.continue():r.abort());
await c.addInitScript(t=>{if(!sessionStorage.getItem('s')){localStorage.setItem('investifyme.dados.v1',t);localStorage.setItem('moneytrio.soNesteAparelho','1');localStorage.setItem('moneytrio.tutorial.v1','visto');sessionStorage.setItem('s','1');}},JSON.stringify(LOCAL));
const p=await c.newPage();await p.goto(B+'/');await p.waitForFunction(()=>typeof irPara==='function'&&Store.estado);await p.waitForTimeout(800);
const telas=[['budget','b-painel'],['budget','b-lanc'],['budget','b-custos'],['budget','b-renda'],['budget','b-fluxo'],['budget','b-futuro'],['investify','painel'],['investify','carteira'],['budget','config']];
for(const [app,v] of telas){const r=await p.evaluate(async([a,vv])=>{abrirApp(a);irPara(vv);if(vv==='config'){cfgSecao='todos';}render();await new Promise(r=>setTimeout(r,500));
 document.querySelectorAll('details').forEach(d=>d.open=true);document.querySelectorAll('.cfg-acc').forEach(d=>d.classList.add('aberta'));
 const t=document.body.innerText;const out=[];['ZECA','GAMA'].forEach(w=>{let i=-1;const T=t.toUpperCase();while((i=T.indexOf(w,i+1))>=0)out.push(t.slice(Math.max(0,i-50),i+20).replace(/\s+/g,' '));});return out;},[app,v]);
 ok(r.length===0,v+': nenhum rótulo interno do robô na tela'+(r.length?' ('+r.slice(0,3).join(' | ')+')':''));}
const ib=await p.evaluate(async()=>{abrirApp('budget');(abrirInbox(), document.querySelectorAll('#genBody details.inb-grupo').forEach((d) => { d.open = true; }));await new Promise(r=>setTimeout(r,300));const t=document.getElementById('genBody').innerText;return ['ZECA','GAMA'].flatMap(w=>{const o=[];let i=-1;const T=t.toUpperCase();while((i=T.indexOf(w,i+1))>=0)o.push(t.slice(Math.max(0,i-50),i+20).replace(/\s+/g,' '));return o;});});
ok(ib.length===0,'📥: nenhum rótulo interno');
const fita=await p.evaluate(()=>{const f=document.querySelector('.fita,#fita,.ticker');return f?f.innerText.match(/.{0,40}(Zeca|Gama).{0,10}/g):null;});ok(!fita,'fita do topo: nenhum rótulo interno');
const nomes=await p.evaluate(()=>({r:ST.recorrentes[0].nome,lanc:Apelido.texto(Gasto.todos().find(g=>g.id==='g9')),conta:SaldoBanco.rotulo(ST.saldos_banco[0]),sem:Pessoas.semRotulo('Zecabraz · GAMA · Gama2 · Ana Ficticia')}));
ok(nomes.r==='Vivo Ana Ficticia','a conta fixa "Vivo Zeca" passa a "Vivo Ana Ficticia" ('+nomes.r+')');
ok(/Conta Ana Ficticia/.test(nomes.conta),'a conta do banco mostra o nome do cadastro ('+nomes.conta+')');
ok(nomes.sem==='Zecabraz · Bia Ficticia · Gama2 · Ana Ficticia','só palavra inteira, sem mexer no nome nem em palavras que só começam igual ('+nomes.sem+')');
const erros=[];
await b.close();srv.close();console.log(oks+' ok, '+falhas+' falha(s)');process.exit(falhas?1:0);})();

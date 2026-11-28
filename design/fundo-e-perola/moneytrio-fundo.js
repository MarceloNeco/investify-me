/* MoneyTRIO · fundo animado: encaixa a cena na tela (cobre tudo) e pausa quando a aba esta escondida. Sem dependencias. */
(function(){
  var root=document.documentElement;
  function fit(){
    var vw=window.innerWidth,vh=window.innerHeight,mob=vw<=700;
    var w=mob?390:1366,h=mob?780:720;
    var s=Math.max(vw/w,vh/h);
    // desktop: ancora a direita (setas e brilho ficam visiveis); celular: centraliza
    var x=mob?(vw-w*s)/2:(vw-w*s);
    var y=0;
    root.style.setProperty('--mt-s',s.toFixed(4));
    root.style.setProperty('--mt-x',x.toFixed(1)+'px');
    root.style.setProperty('--mt-y',y+'px');
  }
  function vis(){root.setAttribute('data-hidden',document.hidden?'1':'0');}
  window.addEventListener('resize',fit);
  document.addEventListener('visibilitychange',vis);
  fit();vis();
})();

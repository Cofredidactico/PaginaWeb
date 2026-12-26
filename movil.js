/* Cofre Didáctico · celular: el encabezado se esconde al bajar y vuelve al subir */
(function(){
  var h=document.documentElement, y0=0, acum=0, tic=0, mq=matchMedia('(max-width:760px),(max-height:500px) and (max-width:960px)');
  function ver(){ tic=0; var y=Math.max(0,window.scrollY), d=y-y0; y0=y;
    if(!mq.matches||y<90||document.body.classList.contains('bq-abierto')){ acum=0; h.classList.remove('mv-baja'); return; }
    if(y+innerHeight>h.scrollHeight-40) return;              // el rebote del final no cuenta
    acum=(d>0)===(acum>0)?acum+d:d;                          // recorrido seguido en la misma dirección
    if(acum>28) h.classList.add('mv-baja'); else if(acum<-22) h.classList.remove('mv-baja'); }
  addEventListener('scroll',function(){ if(!tic) tic=requestAnimationFrame(ver); },{passive:true});
  addEventListener('hashchange',function(){ acum=0; h.classList.remove('mv-baja'); });
  document.addEventListener('focusin',function(e){ if(e.target.closest&&e.target.closest('.hdr')) h.classList.remove('mv-baja'); });
  // Aula: al girar la ruleta o armar los grupos, el resultado queda a la vista
  document.addEventListener('click',function(e){ if(!mq.matches||!e.target.closest) return; var b=e.target.closest('[onclick^="girarRuleta"],[onclick^="armarGrupos"],[data-tool]'); if(!b) return;
    var r=b.dataset.tool?document.querySelector('.switcher'):document.getElementById(/^gir/.test(b.getAttribute('onclick'))?'tool-ruleta':'grupos-out'); if(!r) return;
    setTimeout(function(){ var t=r.getBoundingClientRect().top; if(b.dataset.tool){ if(t<70&&scrollY>260) scrollTo({top:Math.max(0,document.querySelector('.tool.on').getBoundingClientRect().top+scrollY-84),behavior:'smooth'}); return; }
      if(t<0||t>innerHeight*.55) scrollTo({top:Math.max(0,t+scrollY-90),behavior:'smooth'}); },60); });
})();

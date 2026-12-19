(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var d=document,root=d.documentElement,$=function(s){return d.querySelector(s)};
  var art=$('.hero-art'),reel=$('.reel'),track=$('.reel-track'),stack=$('.stack'),svcs=[].slice.call(d.querySelectorAll('.svc')),
      proof=$('.proof'),words=$('#words'),hud=$('.hud'),hudT=$('#hud-t'),scenes=[].slice.call(d.querySelectorAll('[data-scene]'));
  if(!reel||!stack||!proof)return;
  root.classList.add('fx');
  var HEAD=72,clamp=function(v,a,b){return Math.min(b,Math.max(a,v))},dist=0,px=0,py=0,last=scrollY,vel=0,cur='';
  words.innerHTML=words.textContent.trim().split(/\s+/).map(function(w){return '<span>'+w+'</span>'}).join(' ');
  var ws=[].slice.call(words.children);
  function size(){dist=Math.max(0,track.scrollWidth-innerWidth);reel.style.height=(dist+innerHeight-HEAD)+'px'}
  function prog(el){var r=el.getBoundingClientRect(),t=r.height-(innerHeight-HEAD);return t>0?clamp((HEAD-r.top)/t,0,1):0}
  addEventListener('pointermove',function(e){px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5},{passive:true});
  addEventListener('resize',size);addEventListener('load',size);
  new MutationObserver(size).observe($('#work-grid'),{childList:true});
  size();
  function tick(){
    var y=scrollY;vel+=((y-last)-vel)*.18;last=y;
    art.style.setProperty('--hp',clamp(y/(innerHeight*.9),0,1).toFixed(3));art.style.setProperty('--px',px.toFixed(3));art.style.setProperty('--py',py.toFixed(3));
    var p=prog(reel);track.style.transform='translate3d('+(-p*dist).toFixed(1)+'px,0,0)';reel.style.setProperty('--v',clamp(vel*.3,-14,14).toFixed(2)+'deg');
    var t=prog(stack)*svcs.length;
    svcs.forEach(function(s,i){s.style.setProperty('--a',(i?clamp((t-i+.55)/.55,0,1):1).toFixed(3))});
    var n=ws.length,q=prog(proof)/.8;
    ws.forEach(function(w,i){w.style.setProperty('--w',clamp((q*(n+4)-i)/4,0,1).toFixed(3))});
    proof.style.setProperty('--done',clamp((q-.97)*30,0,1).toFixed(2));
    var mid=innerHeight*.55,name=cur;
    scenes.forEach(function(s){var r=s.getBoundingClientRect();if(r.top<=mid&&r.bottom>mid)name=s.dataset.scene});
    if(name!==cur){cur=name;hudT.textContent=name}
    hud.style.setProperty('--r',(y*.12).toFixed(1));
    requestAnimationFrame(tick)}
  tick();
})();

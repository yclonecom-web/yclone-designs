(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var d=document,root=d.documentElement,$=function(s,r){return(r||d).querySelector(s)},$$=function(s,r){return[].slice.call((r||d).querySelectorAll(s))};
  var page=(location.pathname.split('/').pop()||'').replace('.html','');
  var clamp=function(v,a,b){return Math.min(b,Math.max(a,v))};
  root.classList.add('fx');
  var map={about:[['.page-hero','Intro'],['.about-content','Story']],services:[['.page-hero','Intro'],['.services-section','Services']],portfolio:[['.page-top','Intro'],['.portfolio-grid','Work']],contact:[['.contact-hero','Intro'],['.contact-section','Brief']],blog:[['.page-hero','Intro'],['.blog-section','Journal'],['.news-band','Newsletter']],'blog-post':[['.post','Article']]};
  var sc=(map[page]||[]).concat([['.site-footer','Say hello']]).map(function(a){return[$(a[0]),a[1]]}).filter(function(a){return a[0]});
  var hud=d.createElement('div');hud.className='hud';hud.setAttribute('aria-hidden','true');hud.innerHTML='<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="11"/><path d="M20 2v36M2 20h36"/></svg><span></span>';d.body.appendChild(hud);var hudT=$('span',hud),cur='';
  // words that start out of register and lock in as the text rises into view
  var snaps=[];function snap(el){if(!el||el.querySelector('span'))return;var w=el.textContent.trim().split(/\s+/);el.setAttribute('aria-label',el.textContent.trim());el.classList.add('snap');el.innerHTML=w.map(function(x){return'<span aria-hidden="true">'+x+'</span>'}).join(' ');snaps.push([el,[].slice.call(el.children)])}
  var sel={about:['.about-text h2','.about-text .lead'],services:['.hero-subtitle'],portfolio:['.page-top p'],contact:['.hero-subtitle'],blog:['.hero-subtitle']}[page]||[];
  sel.forEach(function(s){snap($(s))});
  // sliding "reg" items
  var regs=$$({about:'.bio-section h3,.skills-section h3,.skill-item',contact:'.form-group,.contact-method,.hour-item'}[page]||'.none');
  regs.forEach(function(e){e.classList.add('reg');if(page==='contact'&&e.closest('.contact-info-sidebar'))e.style.setProperty('--rx','50px')});
  var px=0,py=0,last=scrollY,vel=0;
  addEventListener('pointermove',function(e){px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5},{passive:true});
  // about: two-plate portrait that comes into register as you read
  var frame=$('.image-frame'),img=$('#about-profile');
  if(page==='about'&&frame&&img){var c=img.cloneNode();c.removeAttribute('id');c.alt='';frame.innerHTML='<div class="plate clone"></div><div class="plate ink"></div>';$('.clone',frame).appendChild(c);$('.ink',frame).appendChild(img)}
  // contact: progress plate
  var form=$('#contact-form'),fill;
  if(form){fill=d.createElement('div');fill.className='fill';fill.setAttribute('aria-live','polite');fill.innerHTML='<span></span><i></i>';form.insertBefore(fill,form.firstChild);
    var req=$$('[required]',form),upd=function(){var n=req.filter(function(f){return f.type==='email'?/\S+@\S+\.\S+/.test(f.value):f.value.trim()}).length;fill.style.setProperty('--f',n/req.length);$('span',fill).textContent=n===req.length?'Ready to send':n+' of '+req.length+' required fields done'};
    form.addEventListener('input',upd);form.addEventListener('change',upd);upd();
    var btn=$('.submit-btn',form);if(btn)btn.addEventListener('pointermove',function(e){var r=btn.getBoundingClientRect();btn.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5)*14+'px');btn.style.setProperty('--my',((e.clientY-r.top)/r.height-.5)*10+'px')});if(btn)btn.addEventListener('pointerleave',function(){btn.style.setProperty('--mx','0px');btn.style.setProperty('--my','0px')})}
  function tick(){
    var vh=innerHeight,y=scrollY;vel+=((y-last)-vel)*.18;last=y;
    root.style.setProperty('--hp',clamp(y/(vh*.7),0,1).toFixed(3));
    snaps.forEach(function(s){var q=clamp((vh*.92-s[0].getBoundingClientRect().top)/(vh*.5),0,1),n=s[1].length;s[1].forEach(function(w,i){w.style.setProperty('--w',clamp((q*(n+4)-i)/4,0,1).toFixed(3))})});
    regs.forEach(function(e){e.style.setProperty('--w',clamp((vh*.95-e.getBoundingClientRect().top)/(vh*.22),0,1).toFixed(3))});
    if(frame){var g=$('.about-grid'),r=g.getBoundingClientRect();frame.style.setProperty('--ro',(1-clamp((vh*.6-r.top)/(r.height*.7),0,1)).toFixed(3));frame.style.setProperty('--px',px.toFixed(3));frame.style.setProperty('--py',py.toFixed(3))}
    if(page==='services'){var cs=$$('.service-card').filter(function(c){return c.offsetParent}),k=['c0','c1','c2'];
      cs.forEach(function(c,i){c.classList.remove('c0','c1','c2');c.classList.add(k[i%3]);c.style.setProperty('--i',i);var nx=cs[i+1];if(nx){var p=clamp(1-(nx.getBoundingClientRect().top-c.getBoundingClientRect().top)/c.offsetHeight,0,1);c.style.setProperty('--s',(1-p*.05).toFixed(3));c.style.setProperty('--b',(1-p*.25).toFixed(3))}})}
    if(page==='portfolio'){var sp=[-36,24,-14];$$('.portfolio-grid>.card').forEach(function(c,i){var r=c.getBoundingClientRect(),m=(r.top+r.height/2)/vh;c.style.setProperty('--d',(1-clamp(Math.abs(m-.5)*1.7,0,1)).toFixed(3));c.style.setProperty('--ty',((m-.5)*sp[i%3]).toFixed(1)+'px');c.style.setProperty('--v',clamp(vel*.3,-8,8).toFixed(2))})}
    if(page==='blog'){$$('.blog-card').forEach(function(c,i){c.classList.toggle('r',i%2===1);c.style.setProperty('--dir',i%2?1:-1);c.style.setProperty('--t',clamp((vh*.95-c.getBoundingClientRect().top)/(vh*.55),0,1).toFixed(3))})}
    var m=vh*.55,n=cur;sc.forEach(function(a){var r=a[0].getBoundingClientRect();if(r.top<=m&&r.bottom>m)n=a[1]});if(n!==cur){cur=n;hudT.textContent=n}
    hud.style.setProperty('--r',(y*.12).toFixed(1));
    requestAnimationFrame(tick)}
  tick();
})();

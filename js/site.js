(function(){
  var nav=document.getElementById('site-nav'),btn=document.getElementById('menu-btn');
  function set(o){nav.classList.toggle('open',o);btn.setAttribute('aria-expanded',o);btn.textContent=o?'Close':'Menu';document.body.style.overflow=o?'hidden':''}
  if(btn&&nav){btn.addEventListener('click',function(){set(!nav.classList.contains('open'))});
    nav.addEventListener('click',function(e){if(e.target.closest('a'))set(false)});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){set(false);btn.focus()}});
    matchMedia('(min-width:60.01rem)').addEventListener('change',function(){set(false)})}
  var y=document.getElementById('year');if(y)y.textContent=new Date().getFullYear();
  var art=document.querySelector('.hero-art');if(art)requestAnimationFrame(function(){setTimeout(function(){art.classList.add('ready')},250)});
  window.observeReveals=function(root){var els=(root||document).querySelectorAll('.reveal:not(.in)');
    if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in')});return}
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -40px 0px'});els.forEach(function(e){io.observe(e)})};
  observeReveals();
})();

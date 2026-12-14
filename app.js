(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const header = $('header');
  function menu(open){
    header.classList.toggle('open', open);
    $('#toggle').setAttribute('aria-expanded',open);
  }
  $('#toggle').onclick = () => {
    menu(!header.classList.contains('open'));
    if(header.classList.contains('open')) $('#menu a').focus({preventScroll:true});
  };
  matchMedia('(max-width:960px)').addEventListener('change',()=>menu(false));
  document.addEventListener('click', e => {
    if (!e.target.closest('#toggle')) menu(false);
  });
  document.addEventListener('keydown', e => {
    if(e.key==='Escape' && header.classList.contains('open')){
      menu(false);
      $('#toggle').focus();
    }
  });
  header.onfocusout = e => { if(e.relatedTarget && !header.contains(e.relatedTarget)) menu(false); };
  const highlight = () => {
    header.classList.toggle('solid',scrollY>24);
    const links=all('nav a');
    const current=links.filter(a=>$(a.hash).getBoundingClientRect().top<=110).at(-1);
    links.forEach(a=>a.classList.toggle('active',a===current));
  };
  addEventListener('scroll',highlight,{passive:true});
  highlight();

  function catalog(hash){
    document.dispatchEvent(new Event('catalog-reset'));
    const panels=all('.catalog');
    const active=panels.find(p=>hash && (p.id===hash || p.querySelector('[id="'+CSS.escape(hash)+'"]'))) || panels[0];
    panels.forEach(p=>p.hidden=p!==active);
    all('.filters a').forEach(a=>{
      if(a.hash==='#'+active.id) a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current');
    });
  }
  function restore(){
    const id=location.hash.slice(1);
    if(!id || id==='tours' || document.getElementById(id)?.closest('.catalog')) catalog(id);
  }
  catalog(location.hash.slice(1));
  window.addEventListener('hashchange',restore);
  all('.filters a').forEach(a=>a.onclick=e=>{
    e.preventDefault();
    catalog(a.hash.slice(1));
    history.pushState(null,'',a.hash);
  });
  all('a[href="#tours"]').forEach(a=>a.onclick=()=>catalog(''));
  $('nav a[href="#parques"]').onclick=()=>catalog('parques');
  function carousel(selector,count,render){
    let index=0;
    all(selector+' button').forEach((btn,i)=>btn.onclick=()=>{
      index=(index+(i?1:-1)+count)%count;
      render(index);
    });
  }
  const scenes=[['cocora','Valle de Cocora'],['Termales','Termales de Santa Rosa'],['filandia-recua','Filandia']];
  carousel('#gallery',scenes.length,i=>{
    const [file,name]=scenes[i];
    $('#scene').srcset='assets/'+file+'.webp 800w, assets/'+file+'-wide.webp 1600w';
    $('.panorama b').textContent=name;
    $('.counter').firstChild.textContent='0'+(i+1)+' ';
    $('.counter').style.setProperty('--progress',(i+1)*100/3+'%');
  });
  const opinions=all('.testi');
  function review(i){opinions.forEach((item,n)=>item.hidden=n!==i);}
  review(0);
  carousel('#opinions',opinions.length,review);
  const season={2:'San Valentín',10:'Halloween',12:'Navidad'}[new Date().getMonth()+1];
  if(season) $('#season').textContent=season+' · Consulta las promociones de temporada por WhatsApp.';

  function near(node,action){
    if(!window.IntersectionObserver) return action();
    const obs=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)){obs.disconnect();action();}
    },{rootMargin:'250px'});
    obs.observe(node);
  }
  all('.reveal').forEach(el=>near(el,()=>el.classList.add('visible')));
  function recurso(url, css = false){
    return new Promise((resolve, reject) => {
      const el = document.createElement(css ? 'link' : 'script');
      el.onload = resolve;
      el.onerror = reject;
      if (css) {
        el.rel = 'stylesheet';
        el.href = url;
      } else el.src = url;
      document.head.append(el);
    });
  }

  document.addEventListener('load-atlas', () => {
    const leaflet = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.';
    near($('#map'), () => Promise.all([recurso(leaflet+'css',true),recurso(leaflet+'js')])
      .then(() => document.dispatchEvent(new Event('atlas-ready')))
      .catch(() => document.dispatchEvent(new Event('atlas-offline'))));
  },{once:true});

  const qr = document.getElementById('qr-unico');
  const direccion = location.href.split('#')[0];
  near(qr, () => recurso('https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js')
    .then(() => new QRCode(qr, {text: direccion, width: 160, height: 160}))
    .catch(() => {
      const enlace = document.createElement('a');
      enlace.href = direccion;
      enlace.className = 'btn secondary';
      enlace.textContent = 'Abrir página web';
      qr.replaceChildren(enlace);
    }));

  document.getElementById('reviews').addEventListener('click', event => {
    const frame = document.createElement('iframe');
    frame.title = 'Reseñas del Hotel Campestre Montecarlo';
    frame.width = Math.min(500, document.getElementById('reviews-panel').clientWidth);
    frame.height = 500;
    frame.style.maxWidth = '100%';
    frame.src = 'https://www.facebook.com/plugins/page.php?tabs=reviews&height=500&width=' +
      frame.width + '&href=' + encodeURIComponent('https://www.facebook.com/hotelcampestremontecarlo');
    document.getElementById('reviews-panel').append(frame);
    event.currentTarget.hidden = true;
    event.currentTarget.style.display = 'none';
  });
})();

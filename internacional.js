(() => {
  'use strict';
  const el = id=>document.getElementById(id);
  const t = window.jtText;
  const config = window.JuandiConfig;
  const locale = ()=>document.documentElement.lang;
  const all = selector=>[...document.querySelectorAll(selector)];
  const emit = (name,detail)=>document.dispatchEvent(new CustomEvent(name,{detail}));

  // Retain only original display text. Never translate customer input or recreate the form.
  const bindings=[];
  const walker=document.createTreeWalker(document.documentElement,NodeFilter.SHOW_TEXT);
  for(let node=walker.nextNode();node;node=walker.nextNode()){
    const original=node.nodeValue, key=original.trim();
    if(!key || node.parentElement.closest('script,style,textarea,output,#message,#map,#trip option')) continue;
    if(Object.values(window.JuandiLanguages).some(dict=>Object.hasOwn(dict,key))){
      const target=node;
      bindings.push(()=>{target.nodeValue=original.replace(key,()=>t(key));});
    }
  }
  for(const attr of ['aria-label','alt','placeholder','title','content']){
    for(const node of all('['+attr+']')){
      const original=node.getAttribute(attr);
      if(original && !node.closest('#map')) bindings.push(()=>node.setAttribute(attr,t(original)));
    }
  }
  function refreshExternal(){
    const frame=el('reviews-panel').querySelector('iframe');
    if(frame) frame.title=t('Reseñas del Hotel Campestre Montecarlo');
    const qrLink=el('qr-unico').querySelector('a');
    if(qrLink) qrLink.textContent=t('Abrir página web');
  }

  // Only public catalogue IDs may appear in a shared itinerary.
  const names=new Map([...el('destination').options].filter(o=>o.value).map(o=>[o.value,o.textContent]));
  const allowed=ids=>ids.length>0 && ids.length<=names.size &&
    new Set(ids).size===ids.length && ids.every(id=>names.has(id));
  function publicURL(hash=''){
    const url=new URL(location.href);
    url.search='';
    if(locale()!=='es') url.searchParams.set('lang',locale());
    url.hash=hash;
    return url.href;
  }
  const share=el('sharing');
  const status=share.querySelector('[role=status]');
  function shareLink(ids=[],kind=''){
    if(kind && !allowed(ids)) return;
    const link=publicURL(kind ? kind+'='+ids.join(',') : '');
    const title=ids.length ? ids.map(id=>t(names.get(id))).join(' → ') : document.title;
    el('anonymous').hidden=!ids.length;
    el('share-name').textContent=title;
    el('public-link').value=link;
    el('share-wa').href='https://api.whatsapp.com/send?'+new URLSearchParams({text:'JUANDI TOUR · '+title+'\n'+link});
    status.textContent='';
    share.showModal();
  }
  el('copy').onclick=async()=>{
    const input=el('public-link');
    try{
      await navigator.clipboard.writeText(input.value);
      status.textContent=t('Enlace copiado');
    }catch{
      input.select();
      status.textContent=t('Copia el enlace para compartirlo.');
    }
  };
  el('dismiss').onclick=()=>share.close();
  el('share-page').onclick=()=>shareLink();
  el('share-trip').hidden=false;
  document.addEventListener('share-stops',e=>shareLink(e.detail,'ruta'));
  for(const card of all('article.card')){
    const button=document.createElement('button');
    button.className='share-card';
    button.type='button';
    button.onclick=()=>shareLink([card.id],'destino');
    card.querySelector('.info').append(button);
    bindings.push(()=>{
      button.textContent=t('Compartir destino');
      button.setAttribute('aria-label',t('Compartir destino')+' · '+t(names.get(card.id)));
    });
  }
  function openShared(){
    const match=/^#(destino|ruta)=([a-z0-9,-]+)$/.exec(location.hash);
    if(!match) return;
    const ids=match[2].split(',');
    if(!allowed(ids)) return;
    if(match[1]==='destino' && ids.length===1){
      const card=el(ids[0]);
      if(!card?.matches('article.card')) return;
      const panel=card.closest('.catalog');
      if(panel){
        const saved=location.href;
        document.querySelector('.filters a[href="#'+panel.id+'"]').click();
        history.replaceState(null,'',saved);
      }
      card.scrollIntoView();
    }else if(match[1]==='ruta'){
      const mapIDs=new Set([...el('place').options].map(o=>o.value));
      emit(ids.every(id=>mapIDs.has(id))?'open-route':'trip-route',ids);
    }
  }
  window.addEventListener('hashchange',openShared);

  // Only approved campaigns with valid Colombian calendar dates and both texts.
  function campaign(){
    const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Bogota'}).format(new Date());
    const dateOK=value=>/^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) &&
      new Date(value).toISOString().slice(0,10)===value;
    const active=config.campaigns.find(c=>c.enabled===true && dateOK(c.start) && dateOK(c.end) &&
      c.start<=today && today<=c.end && c.text.es?.trim() && c.text.en?.trim());
    el('campaign').hidden=!active;
    el('campaign').querySelector('p').textContent=active?.text[locale()]||'';
  }
  const film=config.film, video=el('video-publicitario');
  if(film.src && film.poster){
    el('film').hidden=false;
    el('slogan').hidden=true;
    video.poster=el('play').querySelector('img').src=film.poster;
    video.parentElement.classList.toggle('portrait',film.orientation==='9:16');
    el('play').onclick=async()=>{
      if(!video.hasAttribute('src')){
        for(const [lang,path] of Object.entries(film.subtitles)){
          if(!path) continue;
          const track=document.createElement('track');
          track.kind='subtitles';
          track.srclang=lang;
          track.label=lang==='es'?'Español':'English';
          track.default=lang===locale();
          track.src=path;
          video.append(track);
        }
        video.src=film.src;
      }
      video.hidden=false;
      el('play').hidden=true;
      const error=el('film').querySelector('[role=status]');
      error.hidden=true;
      try{await video.play();}
      catch{error.hidden=false;el('play').hidden=false;video.hidden=true;}
    };
  }
  function language(code){
    document.documentElement.lang=Object.hasOwn(window.JuandiLanguages,code)?code:'es';
    for(const button of all('#languages button')) button.setAttribute('aria-pressed',button.lang===locale());
    bindings.forEach(apply=>apply());
    refreshExternal();
    emit('jt-language');
    campaign();
    for(const track of video.textTracks) track.mode=track.language===locale()?'showing':'disabled';
    el('share-fb').href='https://www.facebook.com/sharer/sharer.php?'+new URLSearchParams({u:publicURL()});
    el('share-x').href='https://twitter.com/intent/tweet?'+new URLSearchParams({url:publicURL(),text:document.title});
  }
  for(const button of all('#languages button')) button.onclick=()=>{
    const url=new URL(location.href);
    if(button.lang==='es') url.searchParams.delete('lang');
    else url.searchParams.set('lang',button.lang);
    if(location.protocol!=='file:') history.replaceState(null,'',url);
    language(button.lang);
  };
  el('languages').hidden=false;
  const loadLanguage=()=>language(new URL(location.href).searchParams.get('lang')||'es');
  window.addEventListener('popstate',loadLanguage);
  loadLanguage();
  openShared();
})();

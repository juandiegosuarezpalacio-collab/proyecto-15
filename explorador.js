(() => {
  'use strict';
  const t = window.jtText || (key=>key);
  const el = id => document.getElementById(id);
  const emit = (event,detail) => document.dispatchEvent(new CustomEvent(event,{detail}));
  const cards = [...document.querySelectorAll('article.card')];
  const themes = ['Naturaleza y paisajes','Pueblos mágicos','Cultura cafetera','Parques temáticos','Aventura','Descanso y bienestar','Traslados aeroportuarios'];
  const matches = [
    ['tour-cocora-salento','tour-ukumari','aves','jardin','express'],
    ['tour-cocora-salento','tour-filandia-recua','express','quindio'],
    ['tour-filandia-recua','tour-recuca-casa','premium','cafe','arrieros'],
    ['cafe','panaca','arrieros','agua','tour-ukumari'],
    ['tour-balsaje','agua'],['tour-termas'],['aeropuerto']
  ];
  const panels = [...document.querySelectorAll('.catalog')];
  const theme = el('theme');
  themes.forEach((value,i)=>theme.add(new Option(value,i)));
  el('themes').hidden=false;
  function reset(){
    theme.value='';
    el('collection').classList.remove('mixed');
    cards.forEach(c=>c.hidden=false);
  }
  document.addEventListener('catalog-reset',reset);
  theme.onchange=()=>{
    if(!theme.value) return document.querySelector('.filters a').click();
    if(theme.value==='6'){
      document.querySelector('.filters a').click();
      selectPlace('aeropuerto');
      location.hash='traslados';
      return;
    }
    document.querySelectorAll('.filters a').forEach(a=>a.removeAttribute('aria-current'));
    el('collection').classList.add('mixed');
    panels.forEach(p=>p.hidden=false);
    for(const card of cards) if(card.closest('.catalog')) card.hidden=!matches[theme.value].includes(card.id);
  };

  // Las fotos provienen de las mismas fichas que el catálogo.
  const originals = {'Termales':'Termales.jpg','RECUCA-1':'RECUCA-1.webp',ukumari:'ukumari.jpeg'};
  const photos = new Map();
  const viewer=el('viewer'), canvas=el('canvas'), large=el('large');
  let current=0, scale=1, touch;
  function zoom(amount){
    scale=Math.min(5,Math.max(1,amount));
    large.style.width=large.style.height=scale*100+'%';
    el('zoom-in').disabled=scale===5;
    el('zoom-out').disabled=scale===1;
    canvas.scrollLeft=(canvas.scrollWidth-canvas.clientWidth)/2;
    canvas.scrollTop=(canvas.scrollHeight-canvas.clientHeight)/2;
  }
  function display(index){
    const list=[...photos.values()];
    current=(index+list.length)%list.length;
    const photo=list[current];
    large.src=photo.src;
    large.alt=t(photo.alt);
    el('caption').textContent=(current+1)+' / '+list.length+' · '+t(photo.alt);
    if(!viewer.open) viewer.showModal();
    zoom(1);
  }
  function addPhoto(src,alt,thumb){
    if(photos.has(src)) return;
    const index=photos.size;
    photos.set(src,{src,alt});
    if(!thumb) return;
    const button=document.createElement('button');
    const img=new Image();
    img.alt=alt;
    img.loading='lazy';
    img.src=thumb;
    button.append(img);
    button.onclick=()=>display(index);
    el('photos').append(button);
  }
  for(const card of cards){
    const img=card.querySelector('img');
    const key=img.getAttribute('src').split('/').pop().split('.')[0];
    addPhoto(originals[key] || key+'.jpg',img.alt,img.src);
  }
  addPhoto('mapa_turistico.jpg','Mapa turístico ilustrado del Quindío');
  el('expand-map').hidden=el('galeria').hidden=false;
  el('expand-map').onclick=()=>display(-1);
  el('close').onclick=()=>viewer.close();
  el('previous').onclick=()=>display(current-1);
  el('next').onclick=()=>display(current+1);
  el('zoom-in').onclick=()=>zoom(scale+1);
  el('zoom-out').onclick=()=>zoom(scale-1);
  viewer.onkeydown=e=>{
    if(scale!==1) return;
    if(e.key==='ArrowLeft') display(current-1);
    if(e.key==='ArrowRight') display(current+1);
  };
  canvas.ontouchstart=e=>{touch=e.touches.length===1 ? e.touches[0] : null;};
  canvas.ontouchend=e=>{
    if(!touch || scale!==1) return;
    const dx=e.changedTouches[0].clientX-touch.clientX;
    const dy=e.changedTouches[0].clientY-touch.clientY;
    if(Math.abs(dx)>Math.max(45,Math.abs(dy))) display(current+(dx<0?1:-1));
    touch=null;
  };

  // Referencias de área, no accesos. Fuentes en docs/etapa-4/ubicaciones.md.
  const places = new Map();
  function place(id,name,category,card,coords,summary,photo){
    const ref=el(card);
    places.set(id,{id,name,category:themes[category]||category,card,coords,
      summary:summary||ref.querySelector('p').textContent,
      photo:photo||ref?.querySelector('img')?.getAttribute('src'),
      alt:ref?.querySelector('img')?.alt||name});
  }
  place('valle','Valle de Cocora',0,'tour-cocora-salento',[4.6375,-75.4875]);
  place('salento','Salento',1,'tour-cocora-salento',[4.63758,-75.56996],'Combina el pueblo de Salento con el Valle de Cocora. La foto muestra el valle.');
  place('filandia','Filandia',1,'tour-filandia-recua',[4.67434,-75.65819]);
  place('quimbaya','Quimbaya',1,'tour-filandia-recua',[4.62406,-75.7627],'Parada opcional en el recorrido por Filandia y La Recua. Foto del recorrido.');
  place('montenegro','Montenegro',1,'cafe',[4.56594,-75.7499],'Municipio del Parque del Café, que aparece en la fotografía.');
  place('armenia','Armenia','Ciudad','terminal',[4.53656,-75.67263],'Punto de referencia urbano. La fotografía corresponde a la terminal, no al centro.');
  place('cafe','Parque Nacional del Café',3,'cafe',[4.5405,-75.769]);
  place('panaca','PANACA',3,'panaca',[4.6071,-75.8189]);
  place('jardin','Jardín Botánico y Mariposario',0,'jardin',[4.511,-75.6512]);
  place('tour-balsaje','Balsaje por el río La Vieja',4,'tour-balsaje',[4.6236,-75.8511],'Sector de Puerto Alejandría. Confirma el embarcadero y la recogida con JUANDI TOUR.');
  place('aeropuerto','Aeropuerto Internacional El Edén',6,'aeropuerto',[4.45278,-75.7664]);
  place('matecana','Aeropuerto Internacional Matecaña',6,null,[4.81267,-75.7395],'Pereira · PEI. Indica tu vuelo en las observaciones para coordinar el traslado.');
  place('hotel','Hotel Campestre Montecarlo','Aliado estratégico','nosotros',null,'Punto de salida de los recorridos de JUANDI TOUR.','logo_hotel_montecarlo.png');
  place('recuca','Recuca',2,'tour-recuca-casa',null,'Finca del recorrido con Casa al Revés. Es distinta de La Recua.');
  place('recua','La Recua',2,'tour-filandia-recua',null,'Finca del recorrido de Filandia. Es distinta de Recuca. Foto del recorrido.');
  place('casa','Casa al Revés',4,'tour-recuca-casa',null,'Parada del recorrido de Recuca. La foto corresponde a la finca.');
  for(const [id,cat] of [['tour-termas',5],['tour-ukumari',0],['arrieros',3],['agua',3],['aves',0],['terminal','Traslados']]){
    place(id,el(id).querySelector('h3').textContent,cat,id);
  }
  emit('trip-places',[...places.values()]);
  el('pei').hidden=false;
  el('pei').onclick=()=>selectPlace('matecana',true);
  const picker=el('place'), markers=new Map(), route=[];
  let active, map, line;
  for(const p of places.values()) picker.add(new Option(p.name+(p.coords?'':' · Pendiente'),p.id));
  function google(type,params){
    return 'https://www.google.com/maps/'+type+'/?'+new URLSearchParams({api:1,...params});
  }
  function selectPlace(id,focus=false){
    active=places.get(id);
    picker.value=id;
    const p=active;
    el('spot-title').textContent=t(p.name);
    el('kind').textContent=t(p.category);
    el('description').textContent=t(p.summary);
    el('spot-img').hidden=!p.photo;
    if(p.photo){
      el('spot-img').src=p.photo;
      el('spot-img').alt=t(p.alt);
    }
    el('location-status').textContent=t(p.coords?'Referencia de zona · Confirma el punto de encuentro.':'Ubicación pendiente de verificación. Sin marcador.');
    el('google').hidden=!p.coords;
    if(p.coords) el('google').href=google('search',{query:p.coords.join(',')});
    else el('google').removeAttribute('href');
    el('explore').href='#'+(p.card||'traslados');
    el('explore').textContent=t(p.card?'Explorar destino':'Ver traslados');
    if(map) markers.forEach(m=>m.closeTooltip());
    if(map && p.coords){
      if(focus) map.setView(p.coords,13,{animate:false});
      markers.get(id).openTooltip();
    }
    paint();
  }
  el('explore').onclick=()=>{
    if(active.card && el(active.card).closest('.catalog')){
      document.querySelector('.filters a[href="#'+el(active.card).closest('.catalog').id+'"]').click();
    }
  };
  picker.onchange=()=>selectPlace(picker.value,true);
  function paint(){
    el('append').disabled=route.includes(active);
    el('append').textContent=t(route.includes(active)?'Parada añadida':'Añadir a mi recorrido');
    for(const [id,m] of markers){
      const index=route.indexOf(places.get(id));
      m.setZIndexOffset(id===active.id?1000:0);
      const dot=m.getElement();
      if(!dot) continue;
      dot.classList.toggle('chosen',id===active.id);
      dot.textContent=index<0?'':index+1;
    }
  }
  function fit(){
    if(!map) return;
    const points=route.filter(p=>p.coords);
    const bounds=(points.length?points:[...places.values()].filter(p=>p.coords)).map(p=>p.coords);
    map.fitBounds(bounds,{padding:[30,34],maxZoom:13,animate:false});
  }
  function render(refit=true){
    const list=el('itinerary');
    list.replaceChildren();
    route.forEach((p,i)=>{
      const item=document.createElement('li');
      const remove=document.createElement('button');
      remove.textContent=t('Quitar');
      remove.setAttribute('aria-label',t('Quitar')+' '+t(p.name));
      remove.onclick=()=>{
        route.splice(i,1);
        render();
        (list.children[Math.min(i,route.length-1)]?.firstElementChild||picker).focus();
      };
      item.append(t(p.name)+(p.coords?'':' · '+t('Ubicación pendiente')),remove);
      list.append(item);
    });
    const missing=route.some(p=>!p.coords);
    el('route-status').textContent=route.length ? t('Paradas en orden de selección')+' · '+route.length :
      t('Añade destinos para organizar tu traslado.');
    el('share-route').hidden=!route.length;
    el('send-route').disabled=!route.length;
    const external=el('directions');
    external.hidden=missing || route.length<2 || route.length>5;
    if(!external.hidden){
      const pts=route.map(p=>p.coords.join(','));
      const args={origin:pts[0],destination:pts.at(-1),travelmode:'driving'};
      if(pts.length>2) args.waypoints=pts.slice(1,-1).join('|');
      external.href=google('dir',args);
    } else external.removeAttribute('href');
    if(route.length>5 || missing) el('route-status').textContent+=' · '+t('Navegación externa disponible para 2 a 5 zonas verificadas.');
    if(map){
      line.setLatLngs(route.slice(1).flatMap((p,i)=>p.coords&&route[i].coords?[[route[i].coords,p.coords]]:[]));
      if(refit) fit();
    }
    paint();
  }
  el('share-place').hidden=false;
  el('share-place').onclick=()=>emit('share-stops',[active.id]);
  el('share-route').onclick=()=>emit('share-stops',route.map(p=>p.id));
  document.addEventListener('open-route',({detail})=>{
    if(!detail.every(id=>places.has(id))) return;
    route.splice(0,route.length,...detail.map(id=>places.get(id)));
    selectPlace(route[0].id);
    render();
    el('mapa').scrollIntoView();
  });
  let mapNotice='';
  function notice(text){
    mapNotice=text;
    document.querySelector('.map-legend').textContent=t(text);
  }
  function languageMap(){
    if(mapNotice) notice(mapNotice);
    for(const [id,marker] of markers){
      const name=t(places.get(id).name);
      marker.setTooltipContent(name);
      const node=marker.getElement();
      node.title=name;
      node.setAttribute('aria-label',name);
    }
    for(const [sign,label] of [['in','Acercar'],['out','Alejar']]){
      const control=el('map').querySelector('.leaflet-control-zoom-'+sign);
      if(control){
        control.title=t(label);
        control.setAttribute('aria-label',t(label));
      }
    }
  }
  document.addEventListener('jt-language',()=>{
    for(const option of picker.options){
      const p=places.get(option.value);
      option.textContent=t(p.name)+(p.coords?'':' · '+t('Pendiente'));
    }
    themes.forEach((name,i)=>theme.options[i+1].textContent=t(name));
    languageMap();
    selectPlace(active.id);
    render(false);
    if(viewer.open) display(current);
  });
  el('append').onclick=()=>{if(!route.includes(active)) route.push(active);render();};
  el('single').onclick=()=>emit('trip-route',[active.id]);
  el('send-route').onclick=()=>emit('trip-route',route.map(p=>p.id));
  el('overview').onclick=()=>{
    if(map) map.fitBounds([...markers.values()].map(m=>m.getLatLng()),{padding:[28,28],animate:false});
  };
  el('example').onchange=e=>{
    if(!e.target.value) return;
    route.splice(0,route.length,...e.target.value.split(',').map(id=>places.get(id)));
    e.target.value='';
    selectPlace(route[0].id);
    render();
  };
  function offline(){
    el('map').hidden=el('overview').hidden=true;
    notice('Mapa no disponible. Puedes usar la lista, cotizar o abrir el mapa ilustrado.');
    markers.clear();
    map=null;
  }
  document.addEventListener('atlas-offline',offline);
  document.addEventListener('atlas-ready',()=>{
    try{
      map=L.map('map',{zoomSnap:0.25,scrollWheelZoom:false,zoomAnimation:false,fadeAnimation:false});
      line=L.polyline([],{color:'#123D2C',dashArray:'6 9',weight:3,interactive:false}).addTo(map);
      fit();
      const layer=L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{
        maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      });
      layer.on('tileerror',()=>{notice('Cartografía incompleta. Usa el selector. Las líneas son ilustrativas.');});
      layer.addTo(map);
      for(const p of places.values()){
        if(!p.coords) continue;
        const marker=L.marker(p.coords,{icon:L.divIcon({className:'stop-pin',iconSize:[28,28]}),title:p.name,alt:p.name});
        marker.bindTooltip(p.name).addTo(map);
        marker.getElement().setAttribute('aria-label',p.name);
        marker.getElement().onkeydown=e=>{
          if(e.key==='Enter'||e.key===' '){
            e.preventDefault();
            marker.fire('click');
          }
        };
        marker.on('click',()=>{
          selectPlace(p.id);
          if(matchMedia('(max-width:850px)').matches) el('spot-title').scrollIntoView({block:'center'});
        });
        markers.set(p.id,marker);
      }
      languageMap();
      render();
      new ResizeObserver(()=>{map?.invalidateSize();fit();}).observe(el('map'));
    }catch{offline();}
  });
  document.querySelector('.atlas').hidden=document.querySelector('.plan').hidden=false;
  selectPlace('valle');
  render();
  emit('load-atlas');
})();

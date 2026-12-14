(() => {
  'use strict';
  const t = window.jtText || (key=>key);
  const byId = id => document.getElementById(id);
  const form = byId('trip');
  const review = byId('review');
  const destination = byId('destination');
  const stops = byId('stops');
  const transfer = byId('transfer');
  const add = byId('add-stop');
  const clock = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/Bogota', year:'numeric', month:'2-digit', day:'2-digit',
    hour:'2-digit', minute:'2-digit', hourCycle:'h23'
  });
  const cards = [...document.querySelectorAll('article.card')];
  for (const card of cards) {
    destination.add(new Option(card.querySelector('h3').textContent.trim(),card.id));
  }
  // Values remain stable even when visible option labels change language.
  for(const option of form.querySelectorAll('option')) {
    option.value=option.value;
    option.dataset.label=option.textContent;
  }
  const selectors = () => [...stops.querySelectorAll('select')];
  function updateStops(){
    const custom = transfer.value === 'Recorrido personalizado';
    const fields = selectors();
    fields.slice(1).forEach((field,i) => {
      field.disabled = !custom;
      field.parentElement.parentElement.hidden = !custom;
      field.parentElement.firstChild.textContent = t('Destino')+' ' + (i+2);
      field.parentElement.nextElementSibling.setAttribute('aria-label',t('Quitar destino')+' '+(i+2));
    });
    add.hidden = !custom || fields.length >= destination.options.length - 1;
    for(const field of fields){
      for(const option of field.options){
        option.disabled = !!option.value && fields.some(other =>
          other !== field && !other.disabled && other.value === option.value);
      }
    }
  }
  transfer.onchange = stops.onchange = updateStops;
  add.onclick = () => {
    const row = document.createElement('div');
    const label = document.createElement('label');
    const field = destination.cloneNode(true);
    field.removeAttribute('id');
    field.value = '';
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = t('Quitar');
    remove.onclick = () => { row.remove(); updateStops(); validate(); add.focus(); };
    label.append('Destino',field);
    row.append(label,remove);
    stops.append(row);
    updateStops();
    validate();
    field.focus();
  };

  const adults = byId('adults'), kids = byId('kids'), bags = byId('bags');
  const day = byId('day'), hour = byId('hour');
  const clean = id => byId(id).value.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').trim();
  function validate(){
    const [today,now] = clock.format(new Date()).split(' ');
    day.min = today;
    for(const input of form.querySelectorAll('input,select,textarea')) input.setCustomValidity('');
    hour.setCustomValidity(day.value === today && hour.value && hour.value < now ?
      t('Elige una hora de recogida que no haya pasado en Colombia.') : '');
    for(const id of ['client','pickup']){
      byId(id).setCustomValidity(clean(id) ? '' : t('Completa este campo sin dejarlo en blanco.'));
    }
    for(const field of [adults,kids,bags]){
      field.setCustomValidity(!field.value || (/^\d+$/.test(field.value) && Number.isSafeInteger(field.valueAsNumber))
        ? '' : t('Escribe una cantidad entera de cero o más.'));
    }
    const total = adults.valueAsNumber + kids.valueAsNumber;
    const valid = adults.validity.valid && kids.validity.valid && Number.isSafeInteger(total);
    byId('total').value = valid ? total : '—';
    if(valid && total === 0) adults.setCustomValidity(t('Indica al menos un pasajero.'));
    if(!valid && adults.validity.valid && kids.validity.valid) adults.setCustomValidity(t('Revisa el total de pasajeros.'));
    for(const input of form.querySelectorAll('input,select,textarea')){
      if(input.disabled || input.validity.customError) continue;
      if(input.validity.valueMissing) input.setCustomValidity(t('Completa este campo sin dejarlo en blanco.'));
      else if(input===day && input.validity.rangeUnderflow) input.setCustomValidity(t('Elige hoy o una fecha posterior.'));
      else if(!input.validity.valid) input.setCustomValidity(t('Revisa este campo.'));
    }
    byId('share-trip').disabled=!selectors().some(field=>!field.disabled && field.value);
  }
  form.oninput = form.onchange = validate;
  day.onfocus = validate;
  function compose(){
    const route = selectors().filter(el=>!el.disabled).map(el=>el.selectedOptions[0].textContent);
    if(document.documentElement.lang==='en') return [
      'Hello JUANDI TOUR, my name is '+clean('client')+'. I’d like a transport quote.',
      'Preferred language: English',
      '', 'Transfer: '+t(transfer.value),
      'Destinations: '+route.join(' → '),
      'Travel date: '+day.value,
      'Pickup: '+hour.value+' (Colombia time)',
      'Location: '+clean('pickup'),
      '', 'Group: '+t(byId('party').value),
      'Passengers: '+byId('total').value+' (adults: '+adults.value+', children: '+kids.value+')',
      'Pieces of luggage: '+(bags.value || 'Not specified'),
      'Notes: '+(clean('notes') || 'None'),
      '', 'Could you confirm the fare and availability?'
    ].join('\n');
    return [
      'Hola JUANDI TOUR, soy '+clean('client')+'. Quisiera cotizar transporte turístico.',
      'Idioma preferido: español',
      '', 'Traslado: '+transfer.value,
      'Destino(s): '+route.join(' → '),
      'Fecha: '+day.value.split('-').reverse().join('/'),
      'Recogida: '+hour.value+' (hora de Colombia)',
      'Lugar: '+clean('pickup'),
      '', 'Grupo: '+byId('party').value,
      'Pasajeros: '+byId('total').value+' (adultos: '+adults.value+', niños: '+kids.value+')',
      'Equipaje: '+(bags.value ? bags.value+' piezas' : 'Sin indicar'),
      'Observaciones: '+(clean('notes') || 'Ninguna'),
      '', '¿Me confirman la tarifa y la disponibilidad?'
    ].join('\n');
  }
  function show(editing){
    review.hidden = editing;
    form.hidden = !editing;
    byId('warning').textContent = '';
    if(editing) byId('message').textContent = '';
    const heading = (editing ? form : review).querySelector('h3');
    heading.focus({preventScroll:true});
    (editing ? byId('cotizar') : review).scrollIntoView({block:'start'});
  }
  form.onsubmit = event => {
    event.preventDefault();
    validate();
    if(!form.reportValidity()) return;
    byId('message').textContent = compose();
    show(false);
  };
  byId('edit').onclick = () => show(true);
  byId('continue').onclick = () => {
    validate();
    if(!form.checkValidity() || compose() !== byId('message').textContent){
      show(true);
      form.reportValidity();
      return;
    }
    const url = new URL('https://wa.me/573154137032');
    url.searchParams.set('text',byId('message').textContent);
    window.open(url.href,'_blank','noopener,noreferrer');
  };
  byId('clear-trip').onclick = () => {
    form.reset();
    stops.querySelectorAll('div').forEach(row=>row.remove());
    updateStops();
    validate();
    show(true);
  };

  // El explorador comparte solo identificadores de destinos, nunca datos del viajero.
  document.addEventListener('trip-places', ({detail}) => {
    for(const {id,name} of detail) {
      if(![...destination.options].some(o=>o.value===id)) {
        const option=new Option(t(name),id);
        option.dataset.label=name;
        destination.add(option);
      }
    }
  });
  document.addEventListener('trip-route', ({detail}) => {
    if(!detail.length || detail.some(id=>![...destination.options].some(o=>o.value===id))) return;
    stops.querySelectorAll('div').forEach(row=>row.remove());
    transfer.value = detail.length > 1 ? 'Recorrido personalizado' : 'Ida';
    destination.value=detail[0];
    updateStops();
    for(const id of detail.slice(1)){
      add.click();
      selectors().at(-1).value=id;
      updateStops();
    }
    validate();
    if(location.hash!=='#cotizar') history.pushState(null,'','#cotizar');
    show(true);
  });

  document.addEventListener('jt-language',()=>{
    for(const option of form.querySelectorAll('option[data-label]')) option.textContent=t(option.dataset.label);
    for(const button of stops.querySelectorAll('button')) button.textContent=t('Quitar');
    updateStops();
    validate();
    if(!review.hidden) byId('message').textContent=compose();
  });
  byId('share-trip').onclick=()=>{
    const fields=selectors().filter(field=>!field.disabled);
    if(fields.some(field=>!field.value)){
      fields.find(field=>!field.value).reportValidity();
      return;
    }
    document.dispatchEvent(new CustomEvent('share-stops',{detail:fields.map(field=>field.value)}));
  };
  // Conserva los enlaces de respaldo del HTML si JavaScript no está disponible.
  for(const link of document.querySelectorAll('[data-reserva]')){
    link.href = '#cotizar';
    link.removeAttribute('target');
    link.addEventListener('click',event=>{
      event.preventDefault();
      const card = link.closest('article');
      if(card){
        const previous = destination.value;
        const duplicate = selectors().slice(1).find(el=>el.value===card.id);
        if(duplicate) duplicate.value=previous;
        destination.value = card.id;
      }
      updateStops();
      validate();
      if(location.hash !== '#cotizar') history.pushState(null,'','#cotizar');
      show(true);
    });
  }
  updateStops();
  validate();
  byId('cotizar').hidden = false;
  if(location.hash==='#cotizar') show(true);
})();

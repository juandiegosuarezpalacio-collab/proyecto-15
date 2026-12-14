// Fechas inclusivas en Colombia (AAAA-MM-DD). Activar solo con textos aprobados.
window.JuandiConfig = {
  campaigns: [
    {name:'Navidad', enabled:false, start:'', end:'', text:{es:'', en:''}},
    {name:'Año Nuevo', enabled:false, start:'', end:'', text:{es:'', en:''}},
    {name:'Semana Santa', enabled:false, start:'', end:'', text:{es:'', en:''}},
    {name:'Vacaciones', enabled:false, start:'', end:'', text:{es:'', en:''}},
    {name:'Mitad de año', enabled:false, start:'', end:'', text:{es:'', en:''}},
    {name:'Amor y Amistad', enabled:false, start:'', end:'', text:{es:'', en:''}},
    {name:'Eventos deportivos', enabled:false, start:'', end:'', text:{es:'', en:''}},
    {name:'Fechas especiales', enabled:false, start:'', end:'', text:{es:'', en:''}}
  ],
  // Rutas locales. El reproductor solo se muestra si src y poster están definidos.
  film: {
    src:'', poster:'assets/cocora-wide.webp', orientation:'16:9',
    subtitles:{es:'', en:''}
  }
};

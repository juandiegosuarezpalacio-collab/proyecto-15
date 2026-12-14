# JUANDI TOUR · Etapa 5

## Demostración

En la misma página, elegir ES o EN en el encabezado. La solicitud de ejemplo conserva el nombre, las paradas, el grupo, la hora y el equipaje. El idioma de las notas del viajero no cambia. Los controles nativos de fecha, hora y reproducción dependen del dispositivo.

| Español | English |
|---|---|
| [Inicio](es-1440.jpg) | [Home](en-1440.jpg) |
| [Celular](es-390.jpg) | [Mobile](en-390.jpg) |
| [Solicitud antes del cambio](solicitud-es.jpg) | [Same request after switching](solicitud-en.jpg) |

## Configuración

- El idioma predeterminado es español. Para entrar directamente en inglés se admite `?lang=en`. El glosario está en `idiomas.js`. Para incorporar otra lengua, ampliar el diccionario, el selector, los mensajes del cotizador, las campañas y las pistas de subtítulos.
- En `campanas.js`, completar las fechas `start` y `end` en formato AAAA-MM-DD y ambos textos antes de activar `enabled`. Se muestra la primera campaña válida según el calendario de Colombia. Las ocho se entregan apagadas.
- El objeto `film` acepta rutas locales para el video oficial, la portada y los subtítulos WebVTT. Usar `orientation` con valor `16:9` o `9:16`. Sin `src` el reproductor permanece oculto. Al activarlo el eslogan se muestra en la sección audiovisual una sola vez.
- Para anuncios en Google, Facebook, Instagram, TikTok o QR usar parámetros UTM en la dirección de llegada. Por ejemplo, `?utm_source=instagram&utm_medium=paid_social&utm_campaign=identificador`. No incluir nombres, teléfonos ni otras referencias personales. Los parámetros permanecen en la dirección de la visita al navegar, sin persistencia ni medición. No se añaden a las solicitudes, enlaces compartidos o códigos QR permanentes.
- Las tarjetas de redes sociales usan metadatos estáticos preliminares. Confirmar la URL pública de la imagen de Cocora al validar la implementación alojada. El contenido específico de un recorrido se abre en el navegador mediante identificadores públicos después de cargar la página.

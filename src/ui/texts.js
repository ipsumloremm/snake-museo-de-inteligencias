/* Textos e iconos de la interfaz */
(function (window) {
  'use strict';



  var SHORT_NAMES = ['Observación', 'Visualización', 'Perspectiva', 'Diseño', 'Vida diaria', 'Guardián'];
  var ROOM_DESCS = [
    'Formas, tamaños y orden',
    'Rutas y memoria visual',
    'Perspectiva y proporción',
    'Planos, luz y estructura',
    'Mapas, oficios y rutas',
    'Cuatro mitos · jefe final'
  ];
  var MAP_ICONS = [
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><circle cx="12" cy="12" r="7"/><path d="M12 5v3M12 16v3M5 12h3M16 12h3"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 14 9l6 3-6 3-2 6-2-6-6-3 6-3Z"/><circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11 12 4l9 7v9H3Z"/><path d="M9 20v-6h6v6"/><path d="M3 11h18"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="9" r="2.2"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4.5 6v5.5c0 4.8 7.5 8.5 7.5 8.5s7.5-3.7 7.5-8.5V6Z"/><path d="M9.5 10a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7"/><circle cx="12" cy="17" r=".8" fill="currentColor" stroke="none"/></svg>'
  ];
  var ROOM_TIPS = {
    0: 'Los números sobre las manzanas indican el orden. El color y el tamaño también forman parte del reto.',
    1: 'La ruta completa se ilumina durante 3 segundos. Después solo quedarán los marcadores y tu memoria.',
    2: 'Las piezas se recogen en orden. Recoge 3 cuadernos para desbloquear el Avión: responde una pregunta y la serpiente completará el recorrido.',
    3: 'El pasillo central solo es seguro cuando la luz de la ventana está encendida. Mira el indicador.',
    4: 'Cada fase se abre al completar la anterior: mapa, compuertas y profesiones.',
    5: 'Lee el mito, busca la burbuja con la respuesta correcta y esquiva las respuestas falsas.'
  };

  window.MuseoUIData = {
    SHORT_NAMES: SHORT_NAMES,
    ROOM_DESCS: ROOM_DESCS,
    MAP_ICONS: MAP_ICONS,
    ROOM_TIPS: ROOM_TIPS
  };
})(window);

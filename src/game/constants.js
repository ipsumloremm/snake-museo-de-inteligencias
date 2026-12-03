/* Datos fijos del juego: power-ups, pregunta y motivos ASCII */
(function (window) {
  'use strict';



  var POWER_META = {
    lens: {
      name: 'Lente de observación', icon: '◉', color: '#f2b544', duration: 8000,
      desc: 'El tiempo se ralentiza y la siguiente pieza brilla.'
    },
    map: {
      name: 'Mapa mental', icon: '⌁', color: '#78dcff', duration: 8000,
      desc: 'La ruta de la sala vuelve a aparecer.'
    },
    gear: {
      name: 'Compás de Leonardo', icon: '⚙', color: '#e8b45a', duration: 8000,
      desc: 'Los engranajes se detienen.'
    },
    light: {
      name: 'Luz de Wright', icon: '☼', color: '#9ed9a6', duration: 8000,
      desc: 'La ventana queda encendida y el pasillo es seguro.'
    },
    compass: {
      name: 'Brújula del museo', icon: '✧', color: '#63dcc2', duration: 8000,
      desc: 'Marca el siguiente destino y ralentiza el paso.'
    },
    shield: {
      name: 'Sello de Gardner', icon: '◇', color: '#b3a8ff', duration: 15000,
      desc: 'Absorbe un error del Guardián.'
    },
    avion: {
      name: 'Avión', icon: '✈', color: '#8fd3ff', duration: 30000,
      desc: 'Ruta automática por el cuaderno de Leonardo.'
    }
  };

  var AVION_QUIZ = {
    question: '¿Por qué Leonardo da Vinci representa la inteligencia espacial?',
    options: [
      'Porque imaginaba y dibujaba máquinas, cuerpos y espacios con perspectiva, formas y proporciones.',
      'Porque solo escribía textos sobre música y no dibujaba espacios.',
      'Porque únicamente copiaba obras de otros artistas sin imaginar nada nuevo.'
    ],
    correct: 0,
    explanation: 'Leonardo representó la inteligencia espacial al imaginar y dibujar máquinas, cuerpos y espacios con gran detalle, perspectiva, formas y proporciones.'
  };

  var ASCII_MOTIFS = [
    {
      lines: [
        '         .-"""""-.',
        "       .'  .---.  '.",
        '      /   /     \\   \\',
        '     |   |  (@)  |   |',
        '     |   |       |   |',
        '     |___|_______|___|',
        '    /|   |       |   |\\',
        "   '----'-------'----'",
        '    MUSEO / ARCHIVO 06'
      ]
    },
    {
      lines: [
        '        .-~~~~~~~-.',
        "      .'           '.",
        '     /    .----.     \\',
        '    |    /  ()  \\     |',
        '    |    \\  __  /     |',
        "     \\    '----'     /",
        "      '.           .'",
        "        '-._____.-'",
        '    OBSERVAR / IMAGINAR'
      ]
    },
    {
      lines: [
        '           .--.',
        '          /    \\__',
        '     ____/______  \\____',
        '    |  __|      |__    |',
        '    | /  \\______/  \\   |',
        '    |/___/______\\___\\  |',
        '        \\__/    \\__/',
        '     MAQUINA VOLADORA',
        '        LEONARDO'
      ]
    },
    {
      lines: [
        '        _____________',
        '    ___/  _________  \\___',
        '   /__/__/         \\__\\__\\',
        '      |_____________|',
        '        \\__/   \\__/',
        '         \\/     \\/',
        '       FLYER / 1903',
        '          HERMANOS WRIGHT'
      ]
    },
    {
      lines: [
        '           /\\',
        '          /  \\',
        '         /____\\',
        '        /|    |\\',
        '       / | [] | \\',
        '      /__|____|__\\',
        '     |___________|',
        '    HOGAR / ESPACIO',
        '       VIDA DIARIA'
      ]
    },
    {
      lines: [
        '       .-"""""""-.',
        "     .'  .----- .  '.",
        '    /   /  o o  \\   \\',
        '   |   |    ^    |   |',
        '   |   |  \\___/  |   |',
        '    \\   \\_______/   /',
        "     '.           .'",
        "       '-.......-'",
        '    GUARDIAN / 4 MITOS'
      ]
    }
  ];

  window.MuseoData = { POWER_META: POWER_META, AVION_QUIZ: AVION_QUIZ, ASCII_MOTIFS: ASCII_MOTIFS };
})(window);

/* Textos, paletas y mapas de las seis salas */
(function (window) {
  'use strict';



  /* ==========================================================
     Contenido de las salas
     ========================================================== */

  var DEFINITIONS = [
    {
      id: 1,
      kicker: 'SALA 1',
      navTitle: 'Observación',
      title: '¿Qué es la inteligencia espacial?',
      shortTitle: '¿Qué es la inteligencia espacial?',
      plaque: 'La inteligencia espacial es la capacidad de imaginar, observar y comprender formas, colores, tamaños, distancias y posiciones. Permite «ver con la mente» objetos, lugares y espacios.',
      factsTitle: 'Se pone en juego cuando podemos…',
      facts: [
        'Imaginar objetos y lugares.',
        'Reconocer formas, colores y detalles.',
        'Leer mapas, planos y gráficos.',
        'Orientarse en espacios nuevos.',
        'Resolver rompecabezas.',
        'Dibujar, diseñar y construir.'
      ],
      objective: 'Observa las manzanas y recógelas en el orden indicado por sus números. Cada una tiene un color y un tamaño diferente. Cuando estén las nueve, aparecerá la Manzana Dorada en el centro.',
      completion: '¡Muy bien! La inteligencia espacial te ayuda a observar colores, tamaños, distancias y posiciones.',
      stamp: 'Observación espacial',
      palette: {
        floor: '#07130f', floor2: '#0a1914', grid: 'rgba(139, 192, 169, .075)',
        wall: '#142b24', wallTop: '#285242', wallDark: '#081611', wallInk: '#020a07',
        ink: '#e9f2ec', soft: '#87a396', accent: '#f2b544', accent2: '#5fd9c0',
        door: '#10241d', doorLight: '#f2b544',
        snakeBody: '#35bfa0', snakeLight: '#a8f4df', snakeDark: '#0b5748', snakeOutline: '#03100b', snakeAccent: '#f2b544'
      },
      start: { x: 11, y: 13, dir: 'up', length: 3 },
      door: { x: 22, y: 12 },
      walls: [
        [9, 8, 14, 8],
        [6, 6, 6, 6], [17, 6, 17, 6], [6, 17, 6, 17], [17, 17, 17, 17]
      ]
    },
    {
      id: 2,
      kicker: 'SALA 2',
      navTitle: 'Imaginar',
      title: 'Imaginar objetos y lugares',
      shortTitle: 'Imaginar objetos y lugares',
      plaque: 'La inteligencia espacial permite «ver con la mente» objetos, lugares y espacios. También ayuda a imaginar cómo se verá algo antes de crearlo o moverlo.',
      factsTitle: 'La sala te propone…',
      facts: [
        'Mirar la ruta completa durante 3 segundos.',
        'Guardarla en la mente y recorrerla.',
        'Imaginar dónde está la manzana aunque solo veas su silueta.'
      ],
      objective: 'Memoriza la ruta iluminada durante 3 segundos. Recoge los marcadores 1, 2 y 3 en orden. Después llega al lugar donde imaginas la manzana, arriba a la derecha.',
      completion: '¡Excelente! Imaginar un espacio es el primer paso para crearlo.',
      stamp: 'Visualización mental',
      palette: {
        floor: '#060e1a', floor2: '#091526', grid: 'rgba(135, 192, 222, .075)',
        wall: '#142947', wallTop: '#27466e', wallDark: '#07111f', wallInk: '#01060d',
        ink: '#eaf2f7', soft: '#8aa5bf', accent: '#78dcff', accent2: '#f2b544',
        door: '#0e2035', doorLight: '#78dcff',
        snakeBody: '#3fbfe2', snakeLight: '#b6efff', snakeDark: '#0e5b73', snakeOutline: '#020b12', snakeAccent: '#78dcff'
      },
      start: { x: 3, y: 3, dir: 'right', length: 3 },
      door: { x: 12, y: 22 },
      walls: [
        [4, 5, 8, 6], [11, 3, 14, 4], [6, 10, 8, 12], [11, 10, 13, 12],
        [17, 11, 19, 13], [11, 17, 14, 18], [3, 15, 5, 17], [17, 2, 19, 3]
      ]
    },
    {
      id: 3,
      kicker: 'SALA 3',
      navTitle: 'Leonardo',
      title: 'Leonardo da Vinci',
      shortTitle: 'Leonardo da Vinci',
      plaque: 'Leonardo da Vinci fue artista, inventor y científico italiano. Representa la inteligencia espacial porque imaginaba y dibujaba máquinas, cuerpos y espacios con gran detalle. Sus obras muestran dominio de la perspectiva, las formas y las proporciones.',
      quote: '«Imaginar un espacio es el primer paso para crearlo.»',
      factsTitle: 'En su cuaderno encontramos…',
      facts: [
        'Máquinas y artefactos imaginados.',
        'Cuerpos y espacios dibujados con detalle.',
        'Perspectiva, formas y proporciones.'
      ],
      objective: 'Recoge las 5 piezas numeradas del cuaderno de Leonardo en orden. Al completarlas se dibujará una máquina voladora. Después llega a la manzana enmarcada siguiendo el pasillo en perspectiva. Evita los engranajes que giran. Si reúnes 3 cuadernos, podrás activar el Avión respondiendo una pregunta de validación.',
      completion: 'Leonardo da Vinci usó la perspectiva, las formas y las proporciones para imaginar y crear.',
      stamp: 'Perspectiva y proporciones',
      palette: {
        floor: '#100d08', floor2: '#17130c', grid: 'rgba(224, 193, 137, .07)',
        wall: '#332816', wallTop: '#5b4728', wallDark: '#1a140b', wallInk: '#070502',
        ink: '#f1e7d3', soft: '#b9a782', accent: '#e8b45a', accent2: '#7fc6b0',
        door: '#221b10', doorLight: '#e8b45a',
        snakeBody: '#43c2a3', snakeLight: '#b6f3e1', snakeDark: '#0d5a49', snakeOutline: '#050f0a', snakeAccent: '#e8b45a'
      },
      start: { x: 12, y: 20, dir: 'up', length: 3 },
      door: { x: 22, y: 12 },
      walls: [
        [8, 2, 10, 4], [14, 2, 16, 4],
        [4, 5, 6, 7], [15, 5, 17, 7],
        [3, 12, 5, 14], [18, 11, 20, 14],
        [7, 16, 9, 18], [14, 16, 16, 18]
      ]
    },
    {
      id: 4,
      kicker: 'SALA 4',
      navTitle: 'Wright',
      title: 'Frank Lloyd Wright',
      shortTitle: 'Frank Lloyd Wright',
      plaque: 'Frank Lloyd Wright fue un arquitecto estadounidense famoso por diseñar edificios integrados con la naturaleza. Representa esta inteligencia porque imaginaba cómo serían los espacios antes de construirlos: habitaciones, medidas, luz y estructuras.',
      factsTitle: 'La casa del museo tiene…',
      facts: [
        'Habitaciones y un pasillo central.',
        'Medidas, muebles y estructuras.',
        'Una ventana que ilumina el pasillo.'
      ],
      objective: 'Recoge las 4 llaves en el orden del plano: sala, cocina, dormitorio y jardín. Cruza el pasillo central solo cuando la luz de la ventana esté encendida. Después busca la manzana dorada en el centro de la casa.',
      completion: 'Frank Lloyd Wright imaginaba los espacios antes de construirlos.',
      stamp: 'Diseño y estructura',
      palette: {
        floor: '#07120d', floor2: '#0b1a12', grid: 'rgba(151, 194, 157, .07)',
        wall: '#1a3021', wallTop: '#35563a', wallDark: '#0a170e', wallInk: '#020805',
        ink: '#edf3e8', soft: '#a3b59f', accent: '#d9b96e', accent2: '#7fd4b4',
        door: '#13251a', doorLight: '#d9b96e',
        snakeBody: '#3cc3a1', snakeLight: '#b2f2df', snakeDark: '#0c5b49', snakeOutline: '#03100b', snakeAccent: '#d9b96e'
      },
      start: { x: 13, y: 22, dir: 'left', length: 3 },
      door: { x: 22, y: 12 },
      walls: [
        [3, 3, 20, 3], [3, 20, 10, 20], [13, 20, 20, 20],
        [3, 3, 3, 20], [20, 3, 20, 20],
        [10, 4, 10, 7], [10, 10, 10, 14], [10, 17, 10, 19],
        [13, 4, 13, 5], [13, 8, 13, 16], [13, 19, 13, 19],
        [4, 11, 9, 11], [14, 11, 19, 11], [14, 16, 19, 16],
        [5, 5, 7, 5], [7, 13, 8, 13], [4, 17, 5, 17],
        [16, 5, 19, 5], [15, 8, 16, 8], [15, 14, 16, 14], [18, 18, 18, 18]
      ]
    },
    {
      id: 5,
      kicker: 'SALA 5',
      navTitle: 'Vida diaria',
      title: 'La inteligencia en la vida diaria',
      shortTitle: 'La inteligencia en la vida diaria',
      plaque: 'La inteligencia espacial aparece cuando encontramos un camino, leemos un mapa, armamos un rompecabezas, organizamos una habitación, estacionamos un vehículo o imaginamos cómo quedará un mueble.',
      factsTitle: 'Muchas profesiones la utilizan',
      facts: [
        'Arquitecto o arquitecta',
        'Ingeniero o ingeniera',
        'Diseñador o diseñadora gráfica',
        'Piloto o pilota',
        'Cirujano o cirujana',
        'Fotógrafo o fotógrafa',
        'Cartógrafo o cartógrafa',
        'Artista visual'
      ],
      objective: 'Supera tres fases: sigue los 4 destinos del mapa en orden, cruza las compuertas de círculo, triángulo y cuadrado, y recoge los iconos de las profesiones en la secuencia indicada.',
      completion: 'La inteligencia espacial se usa todos los días al encontrar caminos, leer mapas, armar rompecabezas y organizar espacios.',
      stamp: 'Inteligencia espacial en la vida diaria',
      palette: {
        floor: '#061016', floor2: '#0a1b23', grid: 'rgba(118, 198, 205, .08)',
        wall: '#12343a', wallTop: '#235a60', wallDark: '#07181c', wallInk: '#010708',
        ink: '#eaf5f3', soft: '#8fb3b0', accent: '#f3c65e', accent2: '#62e0d1',
        door: '#0d2328', doorLight: '#62e0d1',
        snakeBody: '#35c7ba', snakeLight: '#aff6ea', snakeDark: '#0a5e58', snakeOutline: '#020c0b', snakeAccent: '#f3c65e'
      },
      start: { x: 12, y: 20, dir: 'up', length: 3 },
      door: { x: 22, y: 12 },
      walls: [
        [4, 4, 6, 6], [17, 4, 19, 6], [4, 17, 6, 19], [17, 17, 19, 19],
        [9, 7, 10, 7], [13, 16, 14, 16],
        [7, 8, 7, 8], [9, 8, 9, 8],
        [15, 8, 15, 8], [17, 8, 17, 8],
        [11, 13, 11, 13], [13, 13, 13, 13]
      ]
    },
    {
      id: 6,
      kicker: 'SALA FINAL',
      navTitle: 'El Guardián',
      title: 'El Guardián de los Mitos',
      shortTitle: 'El Guardián de los Mitos',
      plaque: 'Algunas personas creen ideas falsas sobre la inteligencia espacial. La serpiente debe demostrar que estos mitos no son ciertos y recuperar la Manzana Dorada de la Inteligencia Espacial.',
      factsTitle: 'El Guardián protege cuatro mitos',
      facts: [
        'Mito 1: «Una persona solo puede tener una inteligencia.»',
        'Mito 2: «La inteligencia espacial consiste únicamente en dibujar bien.»',
        'Mito 3: «Solo los artistas y arquitectos tienen inteligencia espacial.»',
        'Mito 4: «Una persona con inteligencia espacial aprende únicamente mediante imágenes.»'
      ],
      objective: 'Derrota los 4 mitos recogiendo las burbujas con las respuestas correctas y esquivando las incorrectas. Cada acierto rompe una parte del Guardián. Después, recupera la Manzana Dorada.',
      completion: '¡Has recuperado la Manzana Dorada de la Inteligencia Espacial!',
      stamp: 'Guardián de los Mitos vencido',
      palette: {
        floor: '#0b0912', floor2: '#110d1b', grid: 'rgba(191, 175, 230, .065)',
        wall: '#251d38', wallTop: '#453563', wallDark: '#100b1b', wallInk: '#030106',
        ink: '#f2edf8', soft: '#b3a8c8', accent: '#f3c65e', accent2: '#8ee5d3',
        door: '#1b1429', doorLight: '#f3c65e',
        snakeBody: '#3cc6a8', snakeLight: '#b6f4e4', snakeDark: '#0c5a49', snakeOutline: '#030a08', snakeAccent: '#f3c65e'
      },
      start: { x: 12, y: 20, dir: 'up', length: 3 },
      door: null,
      walls: [[5, 4, 5, 4], [18, 4, 18, 4], [5, 19, 5, 19], [18, 19, 18, 19]]
    }
  ];

  var MYTHS = [
    {
      number: 1,
      myth: '«Una persona solo puede tener una inteligencia.»',
      answer: 'Todas las personas poseen diferentes tipos de inteligencia.',
      justification: 'Según la teoría de Howard Gardner, todas las personas poseen diferentes tipos de inteligencia, aunque algunas pueden estar más desarrolladas que otras. Esto significa que podemos destacar en varias áreas y no solamente en una.',
      hint: 'Recoge la burbuja que dice que todas las personas tenemos varias inteligencias.',
      options: [
        'Todas las personas poseen diferentes tipos de inteligencia.',
        'Una persona solo puede tener una inteligencia.',
        'Solo se puede tener una inteligencia para toda la vida.'
      ]
    },
    {
      number: 2,
      myth: '«La inteligencia espacial consiste únicamente en dibujar bien.»',
      answer: 'La inteligencia espacial es comprender, imaginar y representar mentalmente el espacio, las formas y sus relaciones.',
      justification: 'La inteligencia espacial también se manifiesta al interpretar mapas, orientarse o imaginar cómo se verá un objeto desde otra perspectiva.',
      hint: 'Esquiva los muros dibujados y busca la burbuja escondida tras la ilusión. Se revela cuando te acercas.',
      options: [
        'Comprender, imaginar y representar el espacio, las formas y sus relaciones.',
        'Consiste únicamente en dibujar bien.',
        'Solo sirve para dibujar mapas.'
      ]
    },
    {
      number: 3,
      myth: '«Solo los artistas y arquitectos tienen inteligencia espacial.»',
      answer: 'La inteligencia espacial puede manifestarse en muchas actividades y profesiones.',
      justification: 'Esta inteligencia puede manifestarse en muchas actividades y profesiones, como la navegación, la ingeniería, la cirugía, el diseño, los deportes y la resolución de rompecabezas. No pertenece exclusivamente a una profesión.',
      hint: 'Recoge 4 iconos de profesiones que no sean solo arte o arquitectura. Demuestra que la inteligencia espacial es de muchas personas.',
      options: [
        'La inteligencia espacial puede manifestarse en muchas actividades y profesiones.',
        'Solo los artistas y arquitectos la tienen.',
        'Solo se encuentra en los museos de arte.'
      ]
    },
    {
      number: 4,
      myth: '«Una persona con inteligencia espacial aprende únicamente mediante imágenes.»',
      answer: 'Tener habilidades espaciales no significa que una persona solo pueda aprender viendo imágenes.',
      justification: 'La inteligencia espacial se relaciona con la capacidad de pensar y trabajar con representaciones del espacio, pero no determina por sí sola una única forma de aprender.',
      hint: 'Recoge 3 burbujas de aprendizaje mixto: imágenes + texto, explicaciones, ejemplos y experiencias.',
      options: [
        'Imágenes + texto',
        'Explicaciones',
        'Ejemplos y experiencias',
        'Solo imágenes',
        'Solo dibujos',
        'Solo fotos'
      ]
    }
  ];

  DEFINITIONS[5].myths = MYTHS;

  window.MuseoLevelData = { defs: DEFINITIONS, myths: MYTHS };
})(window);

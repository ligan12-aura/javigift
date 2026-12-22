// ✏️ Todo lo que se lee en la página se edita aquí.
export const nombre = 'Javi';
export const firma = 'Benji';            // escribe tu nombre entre las comillas y aparecerá al final de la carta

export const canciones = [
  { flor: 'rosa',    img: 'rosa-1',    titulo: 'Un amor violento',            artista: 'Los Tres',        video: 'q_NTTy02Og8', nota: 'Una rosa, para cantarla fuerte aunque desafinemos.' },
  { flor: 'girasol', img: 'girasol-1', titulo: 'The Way You Make Me Feel',    artista: 'Michael Jackson', video: 'HzZ_urpj4As', nota: 'Un girasol, porque así camino cuando voy a verte: bailando.' },
  { flor: 'tulipan', img: 'tulipan-1', titulo: 'I Don’t Want to Miss a Thing', artista: 'Aerosmith',       video: 'JkK8g6FMEXE', nota: 'Un tulipán, para quedarme otro rato mirándote.' }
];

// w/h: tamaño de la imagen. flor: la que se abre en su esquina.
export const fotos = [
  { src: 'ramo',     w: 1100, h: 1467, flor: 'girasol-1', texto: 'Girasoles y rosas rojas. De ese ramo salió la idea de este.' },
  { src: 'mate',     w: 1100, h: 1467, flor: 'rosa-1',    texto: 'Mate, sol y tu hombro. No pido más.' },
  { src: 'cumbre',   w: 1100, h: 1408, flor: 'tulipan-1', texto: 'El mundo entero abajo, y lo mejor estaba en la misma roca.' },
  { src: 'laguna',   w: 1100, h: 1467, flor: 'girasol-2', texto: 'Mi vista favorita sale a la izquierda.' },
  { src: 'montana',  w: 1900, h: 1240, grande: true,      texto: 'Contigo, hasta donde alcance la vista.' },
  { src: 'pizza',    w: 1100, h: 1467, flor: 'rosa-2',    texto: 'Pizza, luces y tú al otro lado de la mesa.' },
  { src: 'madera',   w: 1100, h: 733,  flor: 'tulipan-3', texto: 'Abrigados hasta el cuello, y aun así prefiero el abrazo.' },
  { src: 'ventana',  w: 1100, h: 1467, flor: 'girasol-1', texto: 'Un día cualquiera. Contigo ninguno lo es.' },
  { src: 'auto',     w: 1100, h: 825,  flor: 'rosa-3',    texto: 'El viaje se hace corto cuando te apoyas en mí.' },
  { src: 'cena',     w: 1100, h: 825,  flor: 'tulipan-2', texto: 'Esa noche también había flores en la mesa.' },
  { src: 'medallas', w: 1100, h: 1467, flor: 'girasol-2', texto: 'Primer lugar: tú.' },
  { src: 'titulo',   w: 1100, h: 1467, flor: 'rosa-1',    texto: 'Mi psicóloga favorita, con título y todo.' }
];

export const carta = [
  'Quería regalarte flores que no se marchitaran, así que te las planté aquí.',
  'Girasoles, porque contigo siempre sé hacia dónde mirar. Rosas, porque hay cosas que solo se dicen en rojo. Tulipanes, porque llegan después del invierno, y tú también.',
  'Gracias por las cumbres y los mates, por las pizzas y los viajes de vuelta. Por el día en que te vi con tu título en las manos y el orgullo no me cabía en el pecho.',
  'Este jardín va a estar aquí cada vez que quieras volver. Yo también.',
  'Te amo.'
];

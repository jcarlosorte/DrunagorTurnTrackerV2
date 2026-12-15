const base = {
  expansionId: 'apocalypse_awakenings',
  posicion: 'arriba',
  tipo: 'incursion',
  accion: 'Manifiesta',
  numRunas: 1,
};

const counts = {
  A: [1, 2, 3],
  B: [1, 2, 3],
};

export const INCURSION_DESPERTAR = [
  {
    ...base,
    id: 'incursion_despertar_incansable',
    cara: 'A',
    nombre: 'Incursión Incansable',
    descripcionKey: 'incursion_despertar_incansable_A',
    descripcion: 'Manifiesta 1 runa. Luego, invoca el siguiente número de esbirros adyacente a una Pila de Runas, a elección del líder del grupo, que contenga 1 Runa que coincida con el color de la ficha revelada: 1-2 Héroes: 1 esbirro; 3-4 Héroes: 2 esbirros; 5 Héroes: 3 esbirros. Por último, voltea esta carta.',
    incursion: { counts: { A: [1, 2, 3], B: [0, 1, 2] }, spawnSource: 'pile' },
  },
  {
    ...base,
    id: 'incursion_despertar_incansable',
    cara: 'B',
    nombre: 'Incursión Incansable',
    descripcionKey: 'incursion_despertar_incansable_B',
    descripcion: 'Manifiesta 1 runa. Luego, invoca el siguiente número de esbirros adyacente a una Pila de Runas, a elección del líder del grupo, que contenga 1 Runa que coincida con el color de la ficha revelada: 1-2 Héroes: 0 esbirros; 3-4 Héroes: 1 esbirro; 5 Héroes: 2 esbirros. Por último, voltea esta carta.',
    incursion: { counts: { A: [1, 2, 3], B: [0, 1, 2] }, spawnSource: 'pile' },
  },
  {
    ...base,
    id: 'incursion_despertar_atroz',
    cara: 'A',
    nombre: 'Incursión Atroz',
    descripcionKey: 'incursion_despertar_atroz_A',
    descripcion: 'Chequeo Previo: Si hay Monstruos en el tablero, esta carta no tiene efecto durante este turno. Voltéala. Si lo anterior no se cumple: Manifiesta 1 runa. Luego, invoca un Grupo de Esbirros Incursores adyacente a una Pila de Runas en el tablero, a elección del líder del grupo, que contenga 1 Runa que coincida con el color de la ficha revelada: 1-2 Héroes: 1 esbirro; 3-4 Héroes: 2 esbirros; 5 Héroes: 3 esbirros. Por último, voltea esta carta.',
    incursion: { counts, requiresNoMonsters: true, spawnSource: 'pile' },
  },
  {
    ...base,
    id: 'incursion_despertar_atroz',
    cara: 'B',
    nombre: 'Incursión Atroz',
    descripcionKey: 'incursion_despertar_atroz_B',
    descripcion: 'Manifiesta 1 runa. Luego, invoca un Grupo de Esbirros Incursores adyacente a una Pila de Runas en el tablero, a elección del líder del grupo, que contenga 1 Runa que coincida con el color de la ficha revelada: 1-2 Héroes: 1 esbirro; 3-4 Héroes: 2 esbirros; 5 Héroes: 3 esbirros. Por último, voltea esta carta.',
    incursion: { counts, spawnSource: 'pile' },
  },
  {
    ...base,
    id: 'incursion_despertar_naval',
    cara: 'A',
    nombre: 'Incursión Naval',
    descripcionKey: 'incursion_despertar_naval_A',
    descripcion: 'Manifiesta 1 runa. Luego, invoca un Grupo de Esbirros Cazamareas adyacente al Cañón del Buque Cisne que coincida con el color de la Runa revelada: 1-2 Héroes: 1 Cazamareas; 3-4 Héroes: 2 Cazamareas; 5 Héroes: 3 Cazamareas. (Si se ha manifestado una Runa Azul, el Líder del grupo escoge el Cañón que será el Punto de Generación). Por último, voltea esta carta.',
    incursion: { counts, fixedMonsterId: 'tide_hunter', spawnSource: 'cannon' },
  },
  {
    ...base,
    id: 'incursion_despertar_naval',
    cara: 'B',
    nombre: 'Incursión Naval',
    descripcionKey: 'incursion_despertar_naval_B',
    descripcion: 'Manifiesta 1 runa. Luego, invoca un Grupo de Esbirros Contramaestres adyacente a la Ficha de Generación que coincida con el color de la Runa revelada: 1-2 Héroes: 1 Contramaestre; 3-4 Héroes: 2 Contramaestres; 5 Héroes: 3 Contramaestres. (Si se ha manifestado una Runa Azul, el Líder del grupo escoge la Ficha de Generación que será el Punto de Generación). Por último, voltea esta carta.',
    incursion: { counts, fixedMonsterId: 'boatswain', spawnSource: 'generation' },
  },
];

export const ACLARACIONES_INCURSION_DESPERTAR = {
  incursion_despertar_incansable: 'Selecciona previamente el monstruo de escenario. Comprueba las pilas de runas activas y coloca los esbirros adyacentes a una pila con el color manifestado.',
  incursion_despertar_atroz: 'Chequeo previo: si hay Monstruos en el tablero, la carta no tiene efecto este turno y se voltea. Si no, resuelve la invocación.',
  incursion_despertar_naval: 'Cara A: Cazamareas (tide_hunter) junto al Cañón del Buque Cisne del color manifestado. Cara B: Contramaestres (boatswain) junto a la Ficha de Generación del color manifestado; con runa azul se elige la ficha. Máximo 4 copias o 12 enemigos; pregunta por cada colocación.',
};

const PASOS = {
  incursion_despertar_incansable_A: [
    'Manifiesta 1 runa.',
    'Invoca 1 esbirro con 1-2 Héroes, 2 con 3-4 Héroes o 3 con 5 Héroes, adyacente a una Pila de Runas que contenga la runa revelada.',
    'Voltea esta carta.',
  ],
  incursion_despertar_incansable_B: [
    'Manifiesta 1 runa.',
    'Invoca 0 esbirros con 1-2 Héroes, 1 con 3-4 Héroes o 2 con 5 Héroes, adyacente a una Pila de Runas que contenga la runa revelada.',
    'Voltea esta carta.',
  ],
  incursion_despertar_atroz_A: [
    'Primero, si hay Monstruos en el tablero, esta carta no tiene efecto este turno.',
    'Voltea la carta.',
    'Si no hay Monstruos: Manifiesta 1 runa.',
    'Invoca 1/2/3 esbirros (1-2/3-4/5 Héroes) adyacentes a una Pila de Runas con la runa revelada.',
    'Voltea esta carta.',
  ],
  incursion_despertar_atroz_B: [
    'Manifiesta 1 runa.',
    'Invoca 1/2/3 esbirros (1-2/3-4/5 Héroes) adyacentes a una Pila de Runas con la runa revelada.',
    'Voltea esta carta.',
  ],
  incursion_despertar_naval_A: [
    'Manifiesta 1 runa.',
    'Invoca 1/2/3 Cazamareas (1-2/3-4/5 Héroes) adyacentes al Cañón del Buque Cisne del color revelado.',
    'Si la runa es Azul, el líder elige el Cañón que será el Punto de Generación.',
    'Voltea esta carta.',
  ],
  incursion_despertar_naval_B: [
    'Manifiesta 1 runa.',
    'Invoca 1/2/3 Contramaestres (1-2/3-4/5 Héroes) adyacentes a la Ficha de Generación del color revelado.',
    'Si la runa es Azul, el líder elige la Ficha de Generación que será el Punto de Generación.',
    'Voltea esta carta.',
  ],
};

INCURSION_DESPERTAR.forEach((card) => {
  card.pasos = (PASOS[`${card.id}_${card.cara}`] || []).map((step) => (
    step
      .replace(/^(Acción|Descripción|Chequeo previo|Primero):\s*/i, '')
      .replace(/^Voltea (esta|la) carta\.$/i, 'Luego, voltea esta carta.')
      .replace(/^./, (char) => char.toUpperCase())
  ));
});

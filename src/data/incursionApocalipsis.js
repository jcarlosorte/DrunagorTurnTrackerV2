const base = {
  expansionId: 'apocalypse_adventures',
  posicion: 'arriba',
  tipo: 'incursion',
  accion: 'Manifiesta',
  numRunas: 1,
};

const counts = {
  A: [1, 2, 3],
  B: [0, 1, 2],
};

export const INCURSION_APOCALIPSIS = [
  {
    ...base,
    id: 'incursion_apocalipsis_final',
    cara: 'A',
    nombre: 'Incursión Final',
    descripcionKey: 'incursion_apocalipsis_final_A',
    descripcion: 'Manifiesta 1 runa. Luego, invoca 1/2/3 esbirros (1-2/3-4/5 héroes) adyacentes a la ficha de generación del color manifestado. Si manifiestas una runa azul, el líder elige la ficha de generación. Por último, voltea esta carta.',
    incursion: {
      counts,
      spawnSource: 'generation',
    },
  },
  {
    ...base,
    id: 'incursion_apocalipsis_final',
    cara: 'B',
    nombre: 'Incursión Final',
    descripcionKey: 'incursion_apocalipsis_final_B',
    descripcion: 'Manifiesta 1 runa. Luego, invoca 0/1/2 esbirros (1/2-3/4-5 héroes) adyacentes a la ficha de generación del color manifestado. Si manifiestas una runa azul, el líder elige la ficha de generación. Por último, voltea esta carta.',
    incursion: {
      counts,
      spawnSource: 'generation',
    },
  },
  {
    ...base,
    id: 'incursion_apocalipsis_empirea',
    cara: 'A',
    nombre: 'Incursión de Empírea',
    descripcionKey: 'incursion_apocalipsis_empirea_A',
    descripcion: 'Si hay una pila de runas en el tablero, invoca 1/2/3 esbirros (1-2/3-4/5 héroes) junto a una pila elegida por el líder. El esbirro es un Monstruo Blanco de categoría Bisoño elegido al azar. Por último, voltea esta carta.',
    incursion: {
      counts,
      spawnSource: 'pile',
      pileChoice: true,
      randomMonsterFilter: {
        color: 'blanco',
        categoria: 'bisoño',
        comportamiento: 'estandar',
      },
    },
  },
  {
    ...base,
    id: 'incursion_apocalipsis_empirea',
    cara: 'B',
    nombre: 'Incursión de Empírea',
    descripcionKey: 'incursion_apocalipsis_empirea_B',
    descripcion: 'Si hay una pila de runas en el tablero, invoca 0/1/2 esbirros (1/2-3/4-5 héroes) junto a una pila elegida por el líder. Por último, voltea esta carta.',
    incursion: {
      counts,
      spawnSource: 'pile',
      pileChoice: true,
    },
  },
];

export const ACLARACIONES_INCURSION_APOCALIPSIS = {
  incursion_apocalipsis_final: 'Manifiesta una runa e invoca junto a la ficha de generación correspondiente. Si la runa es azul, elige la ficha de generación.',
  incursion_apocalipsis_empirea: 'Requiere al menos una pila de runas activa. Elige la pila y coloca los esbirros junto a ella.',
};

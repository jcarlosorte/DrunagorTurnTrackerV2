const base = {
  campaign: 'apocalypse',
  expansionId: 'apocalypse_adventures',
  posicion: 'abajo',
  tipo: 'runa',
  accion: 'Roba',
};

const CAIDA_A = 'Roba 2 runas. Las runas que robes con esta carta de runa no generan losetas de oscuridad. Luego, voltea esta carta.';
const CAIDA_B = 'Roba 4 runas. Las runas que robes con esta carta de runa no generan losetas de oscuridad. Luego, voltea esta carta.';

const HAMBRE_A = 'Subtítulo: Reunión (Anverso). Roba 1 runa. Luego, forma o completa 1 pila de runas debajo de la ficha de generación correspondiente cogiendo 1 runa de cada color del medidor de iniciativa. Si robas una runa azul, el líder del grupo escoge la ficha de generación. Por último, voltea esta carta.';
const HAMBRE_B = 'Subtítulo: Acumulando Poder (Reverso). Roba 2 runas. Luego, comprueba las formas de las runas robadas: por cada forma que coincida con una loseta de oscuridad en el tablero, retira esa loseta y coloca 1 ficha de daño +1 en cada una de las cartas de ataque del Jinete del Hambre (excepto en Matar de hambre). A partir de ahora, suma esta bonificación a cada ataque según los resuelvas. Por último, voltea esta carta.';

const GUERRERA_A = 'Roba 1 runa. Luego, invoca los siguientes Espectros de Garoth adyacentes a la ficha de generación que coincida con el color de la runa robada: 1-2 héroes: 1 esbirro; 3-4 héroes: 2 esbirros; 5 héroes: 3 esbirros. Por último, voltea esta carta.';
const GUERRERA_B = 'Roba 2 runas. Invoca 1 Surcadora Avernal adyacente a la ficha de generación que coincida con el color de la primera runa robada. Invoca 1 Condotiero Umbraliano adyacente a la ficha de generación que coincida con el color de la segunda runa robada. Luego, voltea esta carta.';

const OLA_A = 'Subtítulo: ¡La Ola Avanza! La ola reemplaza la siguiente loseta en el camino. Retira del tablero todos los elementos en la posición anterior de la loseta.';
const OLA_B = 'Subtítulo: ¡La Ola Avanza! La ola reemplaza la siguiente loseta en el camino. Retira del tablero todos los elementos en la posición anterior de la loseta.';

const CORRIENTE_A = 'Subtítulo: Manivela Bloqueada. Ambientación: La pesada manivela evita que el agua se cuele por el canal. ¿Qué secretos se esconden en el fondo de este embalse? Solo hay una forma de averiguarlo... Con la manivela bloqueada, la corriente se corta y no ocurre nada especial por ahora (no retires ninguna ficha de tiempo de esta carta).';
const CORRIENTE_B = 'Subtítulo: Manivela Desbloqueada. Coloca 1 ficha de tiempo encima de esta carta y lee la escena que coincida con el número de fichas aquí colocadas: 1. Invitados no deseados, p. 24; 2. Por el agujero, p. 24; 3. Lo que hay debajo, p. 24.';

export const RUNAS_APOCALIPSIS = [
  {
    ...base,
    id: 'runa_apocalipsis_caida_dominio',
    cara: 'A',
    nombre: 'Caída del Dominio',
    nameEn: 'Fall of the Dominion',
    numRunas: 2,
    flipAtTurnEnd: true,
    descripcionKey: 'runa_apocalipsis_caida_dominio_A',
    descripcion: CAIDA_A,
  },
  {
    ...base,
    id: 'runa_apocalipsis_caida_dominio',
    cara: 'B',
    nombre: 'Caída del Dominio',
    nameEn: 'Fall of the Dominion',
    numRunas: 4,
    flipAtTurnEnd: true,
    descripcionKey: 'runa_apocalipsis_caida_dominio_B',
    descripcion: CAIDA_B,
  },
  {
    ...base,
    id: 'runa_apocalipsis_guarida_hambre',
    cara: 'A',
    nombre: 'Guarida del Hambre',
    nameEn: 'Den of Hunger',
    subtitulo: 'Reunión',
    subtituloEn: 'Gathering',
    numRunas: 1,
    flipAtTurnEnd: true,
    descripcionKey: 'runa_apocalipsis_guarida_hambre_A',
    descripcion: HAMBRE_A,
  },
  {
    ...base,
    id: 'runa_apocalipsis_guarida_hambre',
    cara: 'B',
    nombre: 'Guarida del Hambre',
    nameEn: 'Den of Hunger',
    subtitulo: 'Acumulando Poder',
    subtituloEn: 'Gathering Power',
    numRunas: 2,
    flipAtTurnEnd: true,
    descripcionKey: 'runa_apocalipsis_guarida_hambre_B',
    descripcion: HAMBRE_B,
  },
  {
    ...base,
    id: 'runa_apocalipsis_guarida_guerrera',
    cara: 'A',
    nombre: 'Guarida de la Guerrera',
    nameEn: 'Den of the Warrior',
    numRunas: 1,
    flipAtTurnEnd: true,
    descripcionKey: 'runa_apocalipsis_guarida_guerrera_A',
    descripcion: GUERRERA_A,
  },
  {
    ...base,
    id: 'runa_apocalipsis_guarida_guerrera',
    cara: 'B',
    nombre: 'Guarida de la Guerrera',
    nameEn: 'Den of the Warrior',
    numRunas: 2,
    flipAtTurnEnd: true,
    descripcionKey: 'runa_apocalipsis_guarida_guerrera_B',
    descripcion: GUERRERA_B,
  },
  {
    ...base,
    id: 'runa_apocalipsis_ola_devoradora',
    cara: 'A',
    nombre: 'Ola Devoradora',
    nameEn: 'Devouring Wave',
    subtitulo: '¡La Ola Avanza!',
    subtituloEn: 'The Wave Advances!',
    numRunas: 0,
    accion: 'Avanza',
    descripcionKey: 'runa_apocalipsis_ola_devoradora_A',
    descripcion: OLA_A,
  },
  {
    ...base,
    id: 'runa_apocalipsis_ola_devoradora',
    cara: 'B',
    nombre: 'Ola Devoradora',
    nameEn: 'Devouring Wave',
    subtitulo: '¡La Ola Avanza!',
    subtituloEn: 'The Wave Advances!',
    numRunas: 0,
    accion: 'Avanza',
    descripcionKey: 'runa_apocalipsis_ola_devoradora_B',
    descripcion: OLA_B,
  },
  {
    ...base,
    id: 'runa_apocalipsis_corriente',
    cara: 'A',
    nombre: 'Corriente',
    nameEn: 'Current',
    subtitulo: 'Manivela Bloqueada',
    subtituloEn: 'Locked Crank',
    numRunas: 0,
    accion: '',
    descripcionKey: 'runa_apocalipsis_corriente_A',
    descripcion: CORRIENTE_A,
  },
  {
    ...base,
    id: 'runa_apocalipsis_corriente',
    cara: 'B',
    nombre: 'Corriente',
    nameEn: 'Current',
    subtitulo: 'Manivela Desbloqueada',
    subtituloEn: 'Unlocked Crank',
    numRunas: 0,
    accion: '',
    timeStartsOnTurn: true,
    skipTurnOnTimeZero: false,
    descripcionKey: 'runa_apocalipsis_corriente_B',
    descripcion: CORRIENTE_B,
  },
];

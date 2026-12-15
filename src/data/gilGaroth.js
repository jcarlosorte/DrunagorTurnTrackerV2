import battleArtwork from '@/assets/events/battle-gil-garoth.webp';
import surcadoraIcon from '@/assets/assets_logo/surcadora_h.webp';
import condotieroIcon from '@/assets/assets_logo/condotiero_h.webp';

export const GIL_GAROTH_ARTWORK = battleArtwork;
export const GIL_GAROTH_CARD_COUNT = 9;

export const GIL_GAROTH_TITLE = {
  es: 'Batalla por Gil Garoth',
  en: 'Battle for Gil Garoth',
};

export const GIL_GAROTH_SCENARIO_ENEMY_IDS = [
  'garothian_marksman',
  'garothian_revenant',
];

export const GIL_GAROTH_PNJS = [
  {
    id: 'surcadora',
    followerId: 'surcadora',
    consequenceId: 'aliada_avernal',
    icon: surcadoraIcon,
    name: {
      es: 'Surcadora de dunas herida',
      en: 'Wounded Dunedancer',
    },
    rescue: {
      es: 'Rescatar Surcadora de dunas herida',
      en: 'Rescue Wounded Dunedancer',
    },
    consequenceName: {
      es: 'Aliada Avernal',
      en: 'Hellscarian Ally',
    },
  },
  {
    id: 'condotiero',
    followerId: 'condotierro',
    consequenceId: 'aliado_umbraliano',
    icon: condotieroIcon,
    name: {
      es: 'Condotiero herido',
      en: 'Wounded Condottieri',
    },
    rescue: {
      es: 'Rescatar Condotiero herido',
      en: 'Rescue Wounded Condottieri',
    },
    consequenceName: {
      es: 'Aliado Umbraliano',
      en: 'Umbralian Ally',
    },
  },
];

const LLAMAGUERRA = {
  id: 'shadow_witch',
  comportamiento: 'alternativo',
  categoria: 'campeon',
  color: 'blanco',
};

const AZOTE = {
  id: 'hellish_flayer',
  comportamiento: 'estandar',
  categoria: 'campeon',
  color: 'gris',
};

const RANDOM_MG = { randomColor: 'gris' };
const RANDOM_MB = { randomColor: 'blanco' };

export const GIL_GAROTH_BATTALIONS = {
  3: [LLAMAGUERRA, RANDOM_MG, LLAMAGUERRA, RANDOM_MG, LLAMAGUERRA],
  5: [AZOTE, RANDOM_MB, AZOTE, RANDOM_MB, AZOTE],
  7: [RANDOM_MG, LLAMAGUERRA, RANDOM_MG, LLAMAGUERRA, RANDOM_MG],
};

export const getGilGarothBattalion = (cardNumber, heroCount) => {
  const sequence = GIL_GAROTH_BATTALIONS[cardNumber] || [];
  return sequence.slice(0, Math.max(0, Math.min(5, heroCount)));
};

export const getGilGarothMinionGroupSize = (heroCount) => {
  if (heroCount <= 2) return 1;
  if (heroCount <= 4) return 2;
  return 3;
};

const woundedWarriors = {
  es: 'Primero, coloca 1 Surcadora de dunas herida (ficha de PNJ) adyacente a la ficha de generación que coincida con la primera runa que robes. Luego, coloca 1 Condotiero herido (ficha de PNJ) adyacente a la ficha de generación que coincida con la segunda runa que robes.\n(Si robas una runa azul, el líder del grupo escoge la ficha de generación donde aparecerá el PNJ).',
  en: 'First, place 1 Wounded Dunedancer (NPC token) adjacent to the generation token matching the first rune you draw. Then, place 1 Wounded Condottieri (NPC token) adjacent to the generation token matching the second rune you draw.\n(If you draw a blue rune, the party leader chooses the generation token where the NPC will appear.)',
};

export const GIL_GAROTH_CARDS = [
  {
    number: 1,
    title: { es: 'Batalla por Gil Garoth 1', en: 'Battle for Gil Garoth 1' },
    subtitle: { es: 'Así que ha comenzado...', en: 'So it has begun...' },
    flavor: {
      es: 'Gritos de rabia, sufrimiento y dolor se unen al triste cielo en una sinfonía desconcertante. Aunque ni los ruidos ensordecedores de tan maravillosa orquesta son capaces de silenciar el inquieto repique de los tambores...',
      en: 'Cries of rage, suffering, and pain join the sad sky in a bewildering symphony. Yet even the deafening sounds of such a wonderful orchestra cannot silence the restless beating of the drums...',
    },
    effect: {
      es: 'Todos los héroes sufren INTIMIDAR 4. Este efecto ignora cualquier tipo de inmunidad.',
      en: 'All heroes suffer INTIMIDATE 4. This effect ignores any kind of immunity.',
    },
  },
  {
    number: 2,
    title: { es: 'Batalla por Gil Garoth 2', en: 'Battle for Gil Garoth 2' },
    subtitle: { es: 'Guerreros heridos', en: 'Wounded Warriors' },
    effect: woundedWarriors,
  },
  {
    number: 3,
    title: { es: 'Batalla por Gil Garoth 3', en: 'Battle for Gil Garoth 3' },
    subtitle: { es: 'Batallón de asalto', en: 'Assault Battalion' },
    effect: {
      es: 'Junto a la ficha de generación que coincida con el color de la runa que robes, invoca al siguiente batallón de asalto:\n• 1 Héroe: MB: Llamaguerra Caído - Campeón\n• 2 Héroes: +MG (Aleatorio) - Campeón\n• 3 Héroes: +MB: Llamaguerra Caído - Campeón\n• 4 Héroes: +MG (Aleatorio) - Campeón\n• 5 Héroes: +MB: Llamaguerra Caído - Campeón\n(Si robas una runa azul, el líder del grupo escoge la ficha de generación donde aparecerá el batallón).',
      en: 'Adjacent to the generation token matching the color of the rune you draw, summon the following assault battalion:\n• 1 Hero: MB: Fell Warcaller - Champion\n• 2 Heroes: +MG (Random) - Champion\n• 3 Heroes: +MB: Fell Warcaller - Champion\n• 4 Heroes: +MG (Random) - Champion\n• 5 Heroes: +MB: Fell Warcaller - Champion\n(If you draw a blue rune, the party leader chooses the generation token where the battalion will appear.)',
    },
  },
  {
    number: 4,
    title: { es: 'Batalla por Gil Garoth 4', en: 'Battle for Gil Garoth 4' },
    subtitle: { es: 'Guerreros heridos', en: 'Wounded Warriors' },
    effect: woundedWarriors,
  },
  {
    number: 5,
    title: { es: 'Batalla por Gil Garoth 5', en: 'Battle for Gil Garoth 5' },
    subtitle: { es: 'Batallón de asalto', en: 'Assault Battalion' },
    effect: {
      es: 'Junto a la ficha de generación que coincida con el color de la runa que robes, invoca al siguiente batallón de asalto:\n• 1 Héroe: MG: Azote Bélico - Campeón\n• 2 Héroes: +MB (Aleatorio) - Campeón\n• 3 Héroes: +MG: Azote Bélico - Campeón\n• 4 Héroes: +MB (Aleatorio) - Campeón\n• 5 Héroes: +MG: Azote Bélico - Campeón\n(Si robas una runa azul, el líder del grupo escoge la ficha de generación donde aparecerá el batallón).',
      en: 'Adjacent to the generation token matching the color of the rune you draw, summon the following assault battalion:\n• 1 Hero: MG: Hellish Flayer - Champion\n• 2 Heroes: +MB (Random) - Champion\n• 3 Heroes: +MG: Hellish Flayer - Champion\n• 4 Heroes: +MB (Random) - Champion\n• 5 Heroes: +MG: Hellish Flayer - Champion\n(If you draw a blue rune, the party leader chooses the generation token where the battalion will appear.)',
    },
  },
  {
    number: 6,
    title: { es: 'Batalla por Gil Garoth 6', en: 'Battle for Gil Garoth 6' },
    subtitle: { es: 'Guerreros heridos', en: 'Wounded Warriors' },
    effect: woundedWarriors,
  },
  {
    number: 7,
    title: { es: 'Batalla por Gil Garoth 7', en: 'Battle for Gil Garoth 7' },
    subtitle: { es: 'Batallón de asalto', en: 'Assault Battalion' },
    effect: {
      es: 'Junto a la ficha de generación que coincida con el color de la runa que robes, invoca al siguiente batallón de asalto:\n• 1 Héroe: MG (Aleatorio) - Campeón\n• 2 Héroes: +MB: Llamaguerra Caído - Campeón\n• 3 Héroes: +MG (Aleatorio) - Campeón\n• 4 Héroes: +MB: Llamaguerra Caído - Campeón\n• 5 Héroes: +MG (Aleatorio) - Campeón\n(Si robas una runa azul, el líder del grupo escoge la ficha de generación donde aparecerá el batallón).',
      en: 'Adjacent to the generation token matching the color of the rune you draw, summon the following assault battalion:\n• 1 Hero: MG (Random) - Champion\n• 2 Heroes: +MB: Fell Warcaller - Champion\n• 3 Heroes: +MG (Random) - Champion\n• 4 Heroes: +MB: Fell Warcaller - Champion\n• 5 Heroes: +MG (Random) - Champion\n(If you draw a blue rune, the party leader chooses the generation token where the battalion will appear.)',
    },
  },
  {
    number: 8,
    title: { es: 'Batalla por Gil Garoth 8', en: 'Battle for Gil Garoth 8' },
    subtitle: { es: 'Guerreros heridos', en: 'Wounded Warriors' },
    effect: woundedWarriors,
  },
  {
    number: 9,
    title: { es: 'Batalla por Gil Garoth 9', en: 'Battle for Gil Garoth 9' },
    subtitle: { es: 'La guerra continúa...', en: 'The war continues...' },
    effect: {
      es: 'Tras resolver esta carta, no la descartes. A partir de ahora y hasta el final de la aventura, activa sus efectos cada vez que resuelvas la carta de runa. Tienes más detalles sobre los grupos de esbirros incursores en la página 12 del libro de reglas e interacciones.',
      en: 'After resolving this card, do not discard it. From now on, and until the end of the adventure, trigger its effects each time you resolve the rune card. You can find more details about incursion minion groups on page 12 of the rules and interactions book.',
    },
    effect2: {
      es: 'Invoca 1 grupo de esbirros incursores de Tiradores de Garoth adyacentes a la ficha de generación que coincida con el color de la runa que robes. Luego, si robas una segunda runa esta ronda, invoca 1 grupo de esbirros incursores de Espectros de Garoth adyacente a la ficha de generación que coincida en color.\n(Si robas una runa azul, el líder del grupo escoge la ficha de generación donde aparecerá el batallón).',
      en: 'Summon 1 group of Garothian Marksman incursion minions adjacent to the generation token matching the color of the rune you draw. Then, if you draw a second rune this round, summon 1 group of Garothian Revenant incursion minions adjacent to the generation token matching that color.\n(If you draw a blue rune, the party leader chooses the generation token where the battalion will appear.)',
    },
  },
];

export const getGilGarothCard = (number) => (
  GIL_GAROTH_CARDS.find((card) => card.number === Number(number)) || null
);

export const getGilGarothPnj = (id) => (
  GIL_GAROTH_PNJS.find((pnj) => pnj.id === id) || null
);

export const getGilGarothCardLabel = (number, labels = {}) => {
  if (number === null || number === undefined) return labels.gilGarothNoCard || 'Sin carta';
  return (labels.gilGarothCard || 'Carta {n}').replace('{n}', String(number));
};

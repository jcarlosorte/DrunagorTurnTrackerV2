const CARD_BLUEPRINTS = [
  { suffix: 1, kind: 'forward', fury: false },
  { suffix: 2, kind: 'forward', fury: true },
  { suffix: 3, kind: 'rest', fury: false },
  { suffix: 4, kind: 'rest', fury: true },
  { suffix: 5, kind: 'west', fury: false },
  { suffix: 6, kind: 'west', fury: false },
  { suffix: 7, kind: 'east', fury: false },
  { suffix: 8, kind: 'east', fury: false },
];

const TITLE_KEYS = {
  forward: 'polymorphMonsterForward',
  rest: 'polymorphMonsterRest',
  west: 'polymorphMonsterWest',
  east: 'polymorphMonsterEast',
};

export const POLYMORPH_MONSTER_CARDS = CARD_BLUEPRINTS.map(({ suffix, kind, fury }) => ({
  id: `polymorph_monster_${kind}_${suffix}`,
  number: suffix,
  kind,
  fury,
  titleKey: TITLE_KEYS[kind],
  textKey: `polymorphMonster${kind.charAt(0).toUpperCase()}${kind.slice(1)}Text`,
}));

export const POLYMORPH_MONSTER_CARD_IDS = POLYMORPH_MONSTER_CARDS.map((card) => card.id);

export default POLYMORPH_MONSTER_CARDS;

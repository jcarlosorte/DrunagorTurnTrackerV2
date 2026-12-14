import { CARTAS_COMANDANTE, CARTAS_OVERLORD, CARTAS_JEFE, CARTAS_HEROE_CAIDO } from '@/data/cartasEspeciales';
import { getEnemyStatusCatalog } from '@/data/estadosAlterados';
import { createId } from '@/utils/id';

export const COMMANDER_COLORS = ['naranja', 'verde', 'azul', 'rojo', 'gris'];
export const COMMANDER_POSITIONS = ['arriba', 'abajo'];
export const COMMANDER_RUNE_POSITION = {
  naranja: 1,
  verde: 3,
  azul: 5,
  rojo: 7,
  gris: 9,
};

const ATTACK_CARD_POOLS = [
  CARTAS_COMANDANTE,
  CARTAS_OVERLORD,
  CARTAS_JEFE,
  CARTAS_HEROE_CAIDO,
];

export const getAttackCardById = (id) => (
  ATTACK_CARD_POOLS.flat().find((card) => card.id === id)
);

export const getCommanderDeckForExpansion = (expansionId) => CARTAS_COMANDANTE.filter((card) => (
  expansionId === 'apocalypse_awakenings'
    ? card.expansionId === 'apocalypse_awakenings'
    : card.expansionId === 'base'
));

export const getCommanderSlotCards = (color, position) => CARTAS_COMANDANTE.filter(
  (card) => card.rune === color && card.runePosition === position,
);

export function isCommanderDeckValid(deck) {
  if (!Array.isArray(deck) || deck.length !== 10) return false;
  const slots = new Set(deck.map((card) => `${card.rune}_${card.runePosition}`));
  return slots.size === 10
    && COMMANDER_COLORS.every((color) => (
      COMMANDER_POSITIONS.every((position) => slots.has(`${color}_${position}`))
    ));
}

export function generateRandomCommanderDeck(random = Math.random) {
  return COMMANDER_COLORS.flatMap((color) => COMMANDER_POSITIONS.map((position) => {
    const options = getCommanderSlotCards(color, position);
    return options[Math.floor(random() * options.length)];
  })).filter(Boolean);
}

export function buildCommanderDeckFromSelection(selection = {}) {
  return COMMANDER_COLORS.flatMap((color) => COMMANDER_POSITIONS.map((position) => (
    CARTAS_COMANDANTE.find((card) => card.id === selection[`${color}_${position}`])
  ))).filter(Boolean);
}

export function shuffleCards(cards, random = Math.random) {
  const shuffled = [...cards];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swap]] = [shuffled[swap], shuffled[index]];
  }
  return shuffled;
}

/**
 * Construye la entrada de una carta de ataque del mazo de un comandante,
 * señor supremo o jefe. El mazo se guarda en el enemigo que lo invoca.
 */
export function buildCommanderAttackEntry(card, commander, uuid = createId()) {
  if (!card) return null;
  const initialStates = getEnemyStatusCatalog().map((estado) => ({
    id: estado.id,
    count: estado.id === 'TIEMPO' && card.tiempoInicial ? card.tiempoInicial : 0,
  }));
  return {
    enemy: {
      uuid,
      id: card.id,
      nombre: card.nombre,
      cara: card.cara,
      idJefe: card.idJefe,
      expansionId: card.expansionId,
      capacidades: card.capacidades,
      lista_capacidad: card.lista_capacidad,
      maxHeal: card.maxHeal,
      shieldOverMax: card.shieldOverMax,
      invoca: card.invoca,
      tiempoInicial: card.tiempoInicial,
      rune: card.rune,
      runePosition: card.runePosition,
      categoria: commander?.categoria,
      position: COMMANDER_RUNE_POSITION[card.rune] ?? COMMANDER_RUNE_POSITION.gris,
      tipo: commander?.deckEntryType || 'especial',
      sourceEnemyUUID: commander?.uuid,
      nombreEnemy: commander?.displayName || commander?.name || commander?.nombre,
      highlight: true,
      estadosAlterados: initialStates,
    },
  };
}

const getCommanderEntry = (placedEnemies, commanderUUID) => placedEnemies.find(
  (entry) => entry.enemy.uuid === commanderUUID,
);

const getDeckCards = (ids = []) => ids
  .map((id) => getAttackCardById(id))
  .filter(Boolean);

/** Roba una carta del mazo restante y la coloca como ataque del enemigo. */
export function drawCommanderCard(placedEnemies, commanderUUID, random = Math.random) {
  const commander = getCommanderEntry(placedEnemies, commanderUUID)?.enemy;
  const deck = commander?.commanderDeck;
  if (!commander || !Array.isArray(deck) || deck.length === 0) return placedEnemies;
  const index = Math.floor(random() * deck.length);
  const card = getAttackCardById(deck[index]);
  const nextEntry = buildCommanderAttackEntry(card, commander);
  if (!nextEntry) return placedEnemies;
  const nextDeck = deck.filter((_, deckIndex) => deckIndex !== index);
  return placedEnemies
    .map((entry) => (
      entry.enemy.uuid === commanderUUID
        ? { ...entry, enemy: { ...entry.enemy, commanderDeck: nextDeck } }
        : entry
    ))
    .concat(nextEntry);
}

/**
 * Devuelve al mazo las cartas de ataque del comandante que están en el track,
 * las mezcla con el mazo original y roba de nuevo según el número de héroes.
 */
export function reshuffleCommanderDeck(
  placedEnemies,
  commanderUUID,
  drawCount,
  random = Math.random,
) {
  const commander = getCommanderEntry(placedEnemies, commanderUUID)?.enemy;
  if (!commander) return placedEnemies;
  const origin = Array.isArray(commander.commanderDeckOrigin)
    ? commander.commanderDeckOrigin
    : commander.commanderDeck;
  const cards = getDeckCards(origin);
  if (cards.length === 0) return placedEnemies;

  const shuffled = shuffleCards(cards, random);
  const count = Math.max(0, Math.min(Number(drawCount) || 0, shuffled.length));
  const drawn = shuffled.slice(0, count);
  const remaining = shuffled.slice(count).map((card) => card.id);
  const withoutAttacks = placedEnemies.filter((entry) => !(
    entry.enemy.sourceEnemyUUID === commanderUUID && entry.enemy.uuid !== commanderUUID
  ));
  const withDeck = withoutAttacks.map((entry) => (
    entry.enemy.uuid === commanderUUID
      ? {
        ...entry,
        enemy: {
          ...entry.enemy,
          commanderDeck: remaining,
          commanderDiscard: [],
        },
      }
      : entry
  ));
  return withDeck.concat(drawn.map((card) => buildCommanderAttackEntry(card, commander)));
}

/** Marca como descartada una carta de ataque que se retira del track. */
export function discardCommanderCard(placedEnemies, attackUUID) {
  const attack = placedEnemies.find((entry) => entry.enemy.uuid === attackUUID)?.enemy;
  const commanderUUID = attack?.sourceEnemyUUID;
  if (!commanderUUID || attack?.uuid === commanderUUID) return placedEnemies;
  return placedEnemies.map((entry) => {
    if (entry.enemy.uuid !== commanderUUID) return entry;
    const discard = entry.enemy.commanderDiscard || [];
    return {
      ...entry,
      enemy: {
        ...entry.enemy,
        commanderDiscard: discard.includes(attack.id) ? discard : [...discard, attack.id],
      },
    };
  });
}

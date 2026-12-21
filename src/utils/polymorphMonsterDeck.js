import { POLYMORPH_MONSTER_CARD_IDS } from '@/data/polymorphMonsterDeck';

function shuffled(ids, random = Math.random) {
  const deck = [...ids];
  for (let index = deck.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [deck[index], deck[swap]] = [deck[swap], deck[index]];
  }
  return deck;
}

export function createPolymorphMonsterDeck(random = Math.random) {
  return {
    deck: shuffled(POLYMORPH_MONSTER_CARD_IDS, random),
    discarded: [],
    current: null,
    cycles: 0,
  };
}

export function emptyPolymorphMonsterDeck() {
  return { deck: [], discarded: [], current: null, cycles: 0 };
}

export function normalizePolymorphMonsterDeck(value, random = Math.random) {
  if (!value || typeof value !== 'object') return createPolymorphMonsterDeck(random);
  const valid = new Set(POLYMORPH_MONSTER_CARD_IDS);
  const deck = (Array.isArray(value.deck) ? value.deck : []).filter((id) => valid.has(id));
  const discarded = (Array.isArray(value.discarded) ? value.discarded : []).filter((id) => valid.has(id));
  if (deck.length === 0 && discarded.length === 0) return createPolymorphMonsterDeck(random);
  return {
    deck,
    discarded,
    current: valid.has(value.current) ? value.current : null,
    cycles: Number.isInteger(value.cycles) && value.cycles >= 0 ? value.cycles : 0,
  };
}

export function shufflePolymorphMonsterDeck(state, random = Math.random) {
  if (!state) return createPolymorphMonsterDeck(random);
  return { ...state, deck: shuffled(state.deck || [], random) };
}

export function resetPolymorphMonsterDeckState(_state, random = Math.random) {
  return createPolymorphMonsterDeck(random);
}

/**
 * Roba una carta. Si el mazo está agotado, baraja de nuevo todas las cartas
 * antes de robar. La última carta del mazo deja el mazo barajado de nuevo y
 * pasa a descartadas.
 */
export function drawPolymorphMonsterCard(state, random = Math.random) {
  if (!state) return createPolymorphMonsterDeck(random);

  let deck = [...(state.deck || [])];
  let discarded = [...(state.discarded || [])];
  let cycles = state.cycles || 0;

  if (deck.length === 0) {
    deck = shuffled(POLYMORPH_MONSTER_CARD_IDS, random);
    discarded = [];
    cycles += 1;
  }
  if (deck.length === 0) return state;

  const [current, ...rest] = deck;
  const exhausted = rest.length === 0;
  return {
    ...state,
    deck: exhausted ? shuffled(POLYMORPH_MONSTER_CARD_IDS, random) : rest,
    discarded: exhausted ? [] : [...discarded, current],
    current,
    cycles: exhausted ? cycles + 1 : cycles,
  };
}

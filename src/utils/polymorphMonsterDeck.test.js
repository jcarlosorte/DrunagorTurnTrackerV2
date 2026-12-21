import { describe, expect, it } from 'vitest';
import {
  createPolymorphMonsterDeck,
  drawPolymorphMonsterCard,
  emptyPolymorphMonsterDeck,
  normalizePolymorphMonsterDeck,
  resetPolymorphMonsterDeckState,
  shufflePolymorphMonsterDeck,
} from '@/utils/polymorphMonsterDeck';
import {
  POLYMORPH_MONSTER_CARD_IDS,
  POLYMORPH_MONSTER_CARDS,
} from '@/data/polymorphMonsterDeck';

describe('baraja Comportamiento de Monstruos Polimorfos', () => {
  it('se inicializa barajada con las 8 cartas', () => {
    const deck = createPolymorphMonsterDeck();
    expect(deck.deck).toHaveLength(8);
    expect(new Set(deck.deck)).toEqual(new Set(POLYMORPH_MONSTER_CARD_IDS));
    expect(deck.discarded).toEqual([]);
    expect(deck.current).toBeNull();
    expect(deck.cycles).toBe(0);
  });

  it('roba cartas y las descarta hasta agotar y recargar el mazo', () => {
    let deck = createPolymorphMonsterDeck();
    for (let index = 0; index < 8; index += 1) {
      deck = drawPolymorphMonsterCard(deck);
      expect(deck.current).toBeTruthy();
    }
    expect(deck.deck).toHaveLength(8);
    expect(deck.discarded).toHaveLength(0);
    expect(deck.cycles).toBe(1);
  });

  it('vuelve a barajar las 8 cartas al querer robar con el mazo vacío', () => {
    let deck = createPolymorphMonsterDeck();
    for (let index = 0; index < 8; index += 1) deck = drawPolymorphMonsterCard(deck);
    deck = drawPolymorphMonsterCard(deck);
    expect(deck.deck).toHaveLength(7);
    expect(deck.discarded).toHaveLength(1);
    expect(deck.cycles).toBe(1);
  });

  it('solo las cartas 2 y 4 tienen FURIA', () => {
    expect(POLYMORPH_MONSTER_CARDS.filter((card) => card.fury).map((card) => card.number))
      .toEqual([2, 4]);
  });

  it('los textos no nombran al Jabalí Parpadeante', () => {
    for (const card of POLYMORPH_MONSTER_CARDS) {
      expect(`${card.titleKey} ${card.textKey}`).toMatch(/^polymorphMonster/);
    }
  });

  it('baraja el mazo restante sin perder cartas', () => {
    let deck = createPolymorphMonsterDeck();
    deck = drawPolymorphMonsterCard(deck);
    const shuffled = shufflePolymorphMonsterDeck(deck, () => 0);
    expect(shuffled.deck).toHaveLength(7);
    expect(new Set(shuffled.deck)).toEqual(new Set(deck.deck));
    expect(shuffled.discarded).toEqual(deck.discarded);
  });

  it('reinicia el mazo completo', () => {
    let deck = createPolymorphMonsterDeck();
    for (let index = 0; index < 3; index += 1) deck = drawPolymorphMonsterCard(deck);
    const reset = resetPolymorphMonsterDeckState(deck);
    expect(reset).toMatchObject({
      discarded: [],
      current: null,
      cycles: 0,
    });
    expect(reset.deck).toHaveLength(8);
    expect(new Set(reset.deck)).toEqual(new Set(POLYMORPH_MONSTER_CARD_IDS));
  });

  it('normaliza un estado inválido a un mazo nuevo', () => {
    expect(normalizePolymorphMonsterDeck(null)).toMatchObject({ discarded: [], current: null });
    expect(normalizePolymorphMonsterDeck({ deck: ['invalida'], discarded: [] }).deck).toHaveLength(8);
    const normalized = normalizePolymorphMonsterDeck({
      deck: ['polymorph_monster_forward_1'],
      discarded: ['polymorph_monster_forward_2', 'invalida'],
      current: 'polymorph_monster_forward_1',
      cycles: 2,
    });
    expect(normalized).toMatchObject({
      deck: ['polymorph_monster_forward_1'],
      discarded: ['polymorph_monster_forward_2'],
      current: 'polymorph_monster_forward_1',
      cycles: 2,
    });
  });

  it('el estado vacío no contiene cartas', () => {
    expect(emptyPolymorphMonsterDeck()).toEqual({
      deck: [],
      discarded: [],
      current: null,
      cycles: 0,
    });
  });
});

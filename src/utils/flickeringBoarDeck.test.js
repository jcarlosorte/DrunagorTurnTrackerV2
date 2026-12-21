import { describe, expect, it } from 'vitest';
import {
  createFlickeringBoarDeck,
  drawFlickeringBoarCard,
  emptyFlickeringBoarDeck,
  resetFlickeringBoarDeckState,
  shuffleFlickeringBoarDeck,
} from '@/utils/flickeringBoarDeck';
import { FLICKERING_BOAR_CARD_IDS, FLICKERING_BOAR_CARDS } from '@/data/flickeringBoarDeck';

describe('baraja Comportamiento Jabalí Parpadeante', () => {
  it('se inicializa barajada con las 8 cartas', () => {
    const deck = createFlickeringBoarDeck('boar-1');
    expect(deck.active).toBe(true);
    expect(deck.enemyUuid).toBe('boar-1');
    expect(deck.deck).toHaveLength(8);
    expect(new Set(deck.deck)).toEqual(new Set(FLICKERING_BOAR_CARD_IDS));
  });

  it('roba y recarga automáticamente al agotar el mazo', () => {
    let deck = createFlickeringBoarDeck('boar-1');
    for (let index = 0; index < 8; index += 1) {
      deck = drawFlickeringBoarCard(deck);
      expect(deck.current).toBeTruthy();
    }
    expect(deck.deck).toHaveLength(8);
    expect(deck.discarded).toHaveLength(0);
    expect(deck.cycles).toBe(1);
  });

  it('solo las cartas 2 y 4 tienen FURIA', () => {
    expect(FLICKERING_BOAR_CARDS.filter((card) => card.fury).map((card) => card.number))
      .toEqual([2, 4]);
  });

  it('al volver a robar recarga y baraja las 8 cartas', () => {
    let deck = createFlickeringBoarDeck('boar-1');
    for (let index = 0; index < 8; index += 1) deck = drawFlickeringBoarCard(deck);
    deck = drawFlickeringBoarCard(deck);
    expect(deck.cycles).toBe(1);
    expect(deck.deck).toHaveLength(7);
    expect(deck.discarded).toHaveLength(1);
  });

  it('el estado vacío no está activo', () => {
    expect(emptyFlickeringBoarDeck()).toMatchObject({ active: false, deck: [], discarded: [] });
  });

  it('baraja el mazo restante sin perder cartas', () => {
    let deck = createFlickeringBoarDeck('boar-1');
    deck = drawFlickeringBoarCard(deck);
    const shuffled = shuffleFlickeringBoarDeck(deck, () => 0);
    expect(shuffled.deck).toHaveLength(7);
    expect(new Set(shuffled.deck)).toEqual(new Set(deck.deck));
    expect(shuffled.discarded).toEqual(deck.discarded);
  });

  it('reinicia el mazo completo conservando el enemigo asociado', () => {
    let deck = createFlickeringBoarDeck('boar-1');
    for (let index = 0; index < 3; index += 1) deck = drawFlickeringBoarCard(deck);
    const reset = resetFlickeringBoarDeckState(deck);
    expect(reset).toMatchObject({
      active: true,
      enemyUuid: 'boar-1',
      discarded: [],
      current: null,
      cycles: 0,
    });
    expect(reset.deck).toHaveLength(8);
    expect(new Set(reset.deck)).toEqual(new Set(FLICKERING_BOAR_CARD_IDS));
  });
});

import { describe, expect, it } from 'vitest';
import {
  PALE_DEATH_CARDS,
  PALE_DEATH_CARD_COUNT,
  PALE_DEATH_DEATH_CARD_COUNT,
  countPaleDeathDeathCards,
  getPaleDeathCard,
  getPaleDeathCardLabel,
} from './paleDeath';

describe('La Muerte se Acerca', () => {
  it('contiene las seis cartas en orden', () => {
    expect(PALE_DEATH_CARD_COUNT).toBe(6);
    expect(PALE_DEATH_CARDS.map((card) => card.number)).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it('excluye la carta de evento del recuento de muerte', () => {
    expect(PALE_DEATH_DEATH_CARD_COUNT).toBe(5);
    expect(countPaleDeathDeathCards([0, 1, 2, 3, 4, 5])).toBe(5);
    expect(countPaleDeathDeathCards([1, 2, 3, 4, 5])).toBe(5);
    expect(countPaleDeathDeathCards([2, 3, 4, 5])).toBe(4);
  });

  it('nombra el evento y numera las cartas de Muerte Pálida', () => {
    expect(getPaleDeathCardLabel(0, { paleDeathEvent: 'Evento', paleDeathDeck: 'Muerte Pálida' })).toBe('Evento');
    expect(getPaleDeathCardLabel(1, { paleDeathEvent: 'Evento', paleDeathDeck: 'Muerte Pálida' })).toBe('Muerte Pálida - 1');
    expect(getPaleDeathCardLabel(0, { paleDeathEvent: 'Event', paleDeathDeck: 'Pale Death' })).toBe('Event');
    expect(getPaleDeathCardLabel(2, { paleDeathEvent: 'Event', paleDeathDeck: 'Pale Death' })).toBe('Pale Death - 2');
  });

  it('tiene texto completo en español e inglés', () => {
    PALE_DEATH_CARDS.forEach((card) => {
      expect(card.text.es.trim().length).toBeGreaterThan(40);
      expect(card.text.en.trim().length).toBeGreaterThan(40);
    });
    expect(getPaleDeathCard(5).text.es).toContain('PUERTA 01');
    expect(getPaleDeathCard(0).text.en).toContain('APOC1-F');
  });
});

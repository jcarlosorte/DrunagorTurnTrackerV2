import { describe, expect, it } from 'vitest';
import { PALE_DEATH_CARDS, PALE_DEATH_CARD_COUNT, getPaleDeathCard } from './paleDeath';

describe('La Muerte se Acerca', () => {
  it('contiene las seis cartas en orden', () => {
    expect(PALE_DEATH_CARD_COUNT).toBe(6);
    expect(PALE_DEATH_CARDS.map((card) => card.number)).toEqual([0, 1, 2, 3, 4, 5]);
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

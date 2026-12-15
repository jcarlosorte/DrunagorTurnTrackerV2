import { describe, expect, it } from 'vitest';
import {
  GIL_GAROTH_BATTALIONS,
  GIL_GAROTH_CARD_COUNT,
  GIL_GAROTH_CARDS,
  GIL_GAROTH_PNJS,
  GIL_GAROTH_SCENARIO_ENEMY_IDS,
  getGilGarothBattalion,
  getGilGarothCard,
  getGilGarothCardLabel,
  getGilGarothMinionGroupSize,
  getGilGarothPnj,
} from './gilGaroth';

describe('Batalla por Gil Garoth', () => {
  it('define nueve cartas numeradas con textos en español e inglés', () => {
    expect(GIL_GAROTH_CARD_COUNT).toBe(9);
    expect(GIL_GAROTH_CARDS).toHaveLength(9);
    expect(GIL_GAROTH_CARDS.map((card) => card.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    for (const card of GIL_GAROTH_CARDS) {
      expect(card.title.es).toContain(String(card.number));
      expect(card.title.en).toBeTruthy();
      expect(card.effect.es).toBeTruthy();
      expect(card.effect.en).toBeTruthy();
    }
    expect(getGilGarothCard(9).effect2.es).toContain('Espectros de Garoth');
    expect(getGilGarothCardLabel(1, { gilGarothCard: 'Carta {n}' })).toBe('Carta 1');
  });

  it('mapea los PNJ heridos a sus seguidores y consecuencias', () => {
    const surcadora = getGilGarothPnj('surcadora');
    const condotiero = getGilGarothPnj('condotiero');
    expect(surcadora.followerId).toBe('surcadora');
    expect(surcadora.consequenceId).toBe('aliada_avernal');
    expect(condotiero.followerId).toBe('condotierro');
    expect(condotiero.consequenceId).toBe('aliado_umbraliano');
    expect(GIL_GAROTH_PNJS).toHaveLength(2);
    expect(GIL_GAROTH_SCENARIO_ENEMY_IDS).toEqual(['garothian_marksman', 'garothian_revenant']);
  });

  it('compone los batallones según el número de héroes', () => {
    expect(getGilGarothBattalion(3, 1)).toEqual([GIL_GAROTH_BATTALIONS[3][0]]);
    expect(getGilGarothBattalion(3, 5)).toHaveLength(5);
    expect(getGilGarothBattalion(5, 3).map((member) => member.id || member.randomColor)).toEqual([
      'hellish_flayer',
      'blanco',
      'hellish_flayer',
    ]);
    expect(getGilGarothBattalion(7, 2).map((member) => member.id || member.randomColor)).toEqual([
      'gris',
      'shadow_witch',
    ]);
    expect(getGilGarothBattalion(3, 6)).toHaveLength(5);
  });

  it('calcula el tamaño de los grupos de esbirros por héroes', () => {
    expect(getGilGarothMinionGroupSize(1)).toBe(1);
    expect(getGilGarothMinionGroupSize(2)).toBe(1);
    expect(getGilGarothMinionGroupSize(3)).toBe(2);
    expect(getGilGarothMinionGroupSize(4)).toBe(2);
    expect(getGilGarothMinionGroupSize(5)).toBe(3);
  });
});

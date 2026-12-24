import { describe, expect, it } from 'vitest';
import { FIXED_ENEMY_IDS, getFixedEnemyVisual } from './fixedEnemyVisuals';

describe('fixedEnemyVisuals', () => {
  it('asigna un color distinto a cada tipo de enemigo fijo', () => {
    const hues = FIXED_ENEMY_IDS.map((enemyId) => getFixedEnemyVisual(enemyId).hue);
    expect(new Set(hues).size).toBe(FIXED_ENEMY_IDS.length);
  });

  it('usa un icono genérico y un color estable para tipos desconocidos', () => {
    const first = getFixedEnemyVisual('unknown_fixed_enemy');
    const second = getFixedEnemyVisual('unknown_fixed_enemy');
    const other = getFixedEnemyVisual('another_unknown_fixed_enemy');

    expect(first.Icon).toBeDefined();
    expect(first.Icon).toBe(second.Icon);
    expect(first.Icon).toBe(other.Icon);
    expect(first.hue).toBe(second.hue);
    expect(first.hue).toBeGreaterThanOrEqual(0);
    expect(first.hue).toBeLessThan(360);
  });
});

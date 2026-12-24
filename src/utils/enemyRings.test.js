import { describe, expect, it } from 'vitest';
import { ENEMY_RING_COLORS } from '@/data/enemyRings';
import { ENEMY_RING_COLORS_BIG } from '@/data/enemyRingsBig';
import { findEnemyRingColor, getEnemyRingChipClass, getEnemyRingClass } from './enemyRings';

describe('enemyRings', () => {
  it('resuelve anillos de ambos catálogos y tolera valores desconocidos', () => {
    expect(findEnemyRingColor('amarillo')).toMatchObject({ id: 'amarillo', name: 'Amarillo' });
    ENEMY_RING_COLORS_BIG.forEach((ring) => {
      expect(findEnemyRingColor(ring.id)?.className).toBe(ring.className);
    });
    expect(findEnemyRingColor('no-existe')).toBeNull();
    expect(findEnemyRingColor(null)).toBeNull();
  });

  it('define un fondo legible para cada color de anillo', () => {
    ENEMY_RING_COLORS.forEach((ring) => {
      const classes = getEnemyRingChipClass(ring.id);
      expect(classes, ring.id).toMatch(/\bbg-/);
      expect(classes, ring.id).toMatch(/\btext-/);
    });
    expect(getEnemyRingChipClass('no-existe')).toBe('');
  });

  it('mantiene las clases de anillo del tablero', () => {
    expect(getEnemyRingClass('amarillo')).toBe('ring-4 ring-yellow-400');
    expect(getEnemyRingClass(null)).toBe('');
  });
});

import { describe, expect, it } from 'vitest';
import { INCURSION_APOCALIPSIS } from './incursionApocalipsis';

const byFace = (id, cara) => INCURSION_APOCALIPSIS.find((card) => card.id === id && card.cara === cara);

describe('incursiones de Apocalipsis', () => {
  it('define los dos pares A/B con sus límites', () => {
    expect(INCURSION_APOCALIPSIS).toHaveLength(4);
    for (const card of INCURSION_APOCALIPSIS) {
      expect(card.expansionId).toBe('apocalypse_adventures');
      expect(card.tipo).toBe('incursion');
      expect(card.posicion).toBe('arriba');
      expect(card.incursion?.counts?.A).toEqual([1, 2, 3]);
    }
    expect(byFace('incursion_apocalipsis_final', 'B').incursion.counts.B).toEqual([0, 1, 2]);
    expect(byFace('incursion_apocalipsis_empirea', 'B').incursion.counts.B).toEqual([0, 1, 2]);
  });

  it('usa generación en Final y pilas/aleatorio en Empírea', () => {
    const final = byFace('incursion_apocalipsis_final', 'A');
    const empirea = byFace('incursion_apocalipsis_empirea', 'A');
    expect(final.incursion.spawnSource).toBe('generation');
    expect(empirea.incursion.spawnSource).toBe('pile');
    expect(empirea.incursion.pileChoice).toBe(true);
    expect(empirea.incursion.randomMonsterFilter).toMatchObject({
      color: 'blanco',
      categoria: 'bisoño',
      comportamiento: 'estandar',
    });
  });
});

import { describe, expect, it } from 'vitest';
import {
  AURA_IMPONENTE_ID,
  enemyHasAura,
  getStrongestMinionCandidates,
  hasActiveEnemyAura,
} from '@/utils/enemyAuras';

const enemy = (overrides) => ({
  enemy: {
    uuid: overrides.uuid || 'enemy',
    id: overrides.id || 'skeleton_archer',
    categoria: overrides.categoria || 'esbirro',
    tipo: 'enemigo',
    vida: overrides.vida ?? 10,
    auras: overrides.auras,
    color: 'blanco',
    nombre: overrides.nombre,
  },
});

describe('auras de enemigos', () => {
  it('detecta el aura imponente en los jefes del Jinete de la Guerra', () => {
    expect(enemyHasAura({ id: 'war_horsemen', categoria: 'jefe' }, AURA_IMPONENTE_ID)).toBe(true);
    expect(enemyHasAura({ id: 'war_horsemen_final', categoria: 'jefe' }, AURA_IMPONENTE_ID)).toBe(true);
    expect(enemyHasAura({ id: 'plague_horsemen', categoria: 'jefe' }, AURA_IMPONENTE_ID)).toBe(false);
    expect(hasActiveEnemyAura([enemy({ id: 'war_horsemen', categoria: 'jefe' })], AURA_IMPONENTE_ID)).toBe(true);
  });

  it('elige al Esbirro con más salud y devuelve todos los empatados', () => {
    const strong = enemy({ uuid: 'a', id: 'garothian_revenant', vida: 12 });
    const weak = enemy({ uuid: 'b', id: 'skeleton_archer', vida: 5 });
    const tie = enemy({ uuid: 'c', id: 'garothian_revenant', vida: 12 });
    const hero = enemy({ uuid: 'd', categoria: 'defensor', id: 'vorn', vida: 20 });

    expect(getStrongestMinionCandidates([weak, strong, hero])).toEqual([strong]);
    expect(getStrongestMinionCandidates([strong, weak, tie])).toEqual([strong, tie]);
    expect(getStrongestMinionCandidates([weak])).toEqual([weak]);
  });

  it('ignora Esbirros derrotados y devuelve vacío si no hay Esbirros', () => {
    expect(getStrongestMinionCandidates([enemy({ vida: 0 })])).toEqual([]);
    expect(getStrongestMinionCandidates([])).toEqual([]);
  });
});

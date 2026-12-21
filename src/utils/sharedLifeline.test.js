import { describe, expect, it } from 'vitest';
import {
  areAllMarkedSharedLifelineEnemiesAtZero,
  getMarkedSharedLifelineEntries,
  getSharedLifelineUuids,
  hasOtherLivingSharedLifelineEnemy,
  isSharedLifelineMarked,
  isSharedLifelineMonster,
} from '@/utils/sharedLifeline';

const entry = (uuid, vida) => ({ uuid, enemy: { uuid, vida } });
const special = { uuid: 's', enemy: { uuid: 's', tipo: 'especial' } };
const fallen = { uuid: 'f', enemy: { uuid: 'f', tipo: 'fallenHero' } };
const placed = [
  entry('a', 0),
  entry('b', 3),
  entry('c', 0),
];
const shared = { active: true, enemyUuids: ['a', 'b'] };

describe('Hilo de Vida Compartido', () => {
  it('expone los UUID marcados y solo con la mecánica activa', () => {
    expect(getSharedLifelineUuids(shared)).toEqual(['a', 'b']);
    expect(getSharedLifelineUuids(null)).toEqual([]);
    expect(isSharedLifelineMarked('a', shared)).toBe(true);
    expect(isSharedLifelineMarked('a', { ...shared, active: false })).toBe(false);
    expect(isSharedLifelineMarked('c', shared)).toBe(false);
  });

  it('solo considera los marcados presentes en el track', () => {
    expect(getMarkedSharedLifelineEntries(placed, shared).map((e) => e.enemy.uuid))
      .toEqual(['a', 'b']);
    expect(getMarkedSharedLifelineEntries(placed, { ...shared, active: false })).toEqual([]);
    expect(getMarkedSharedLifelineEntries(null, shared)).toEqual([]);
  });

  it('detecta si otro monstruo marcado sigue con vida', () => {
    expect(hasOtherLivingSharedLifelineEnemy('a', placed, shared)).toBe(true);
    expect(hasOtherLivingSharedLifelineEnemy('b', placed, shared)).toBe(false);
    expect(hasOtherLivingSharedLifelineEnemy('b', placed, {
      ...shared,
      enemyUuids: ['a', 'b', 'c'],
    })).toBe(false);
  });

  it('detecta cuándo todos los marcados presentes están a 0', () => {
    expect(areAllMarkedSharedLifelineEnemiesAtZero(placed, shared)).toBe(false);
    expect(areAllMarkedSharedLifelineEnemiesAtZero(placed, { ...shared, enemyUuids: ['a', 'c'] }))
      .toBe(true);
    expect(areAllMarkedSharedLifelineEnemiesAtZero(placed, { ...shared, enemyUuids: [] }))
      .toBe(false);
    expect(areAllMarkedSharedLifelineEnemiesAtZero(placed, { ...shared, active: false }))
      .toBe(false);
  });

  it('ignora a los enemigos no marcados y a los que ya no están en el track', () => {
    expect(areAllMarkedSharedLifelineEnemiesAtZero(placed, { ...shared, enemyUuids: ['x'] }))
      .toBe(false);
    expect(getMarkedSharedLifelineEntries([entry('x', 0)], shared)).toEqual([]);
  });

  it('solo considera monstruos con Vida real', () => {
    expect(isSharedLifelineMonster({ uuid: 'monster', vida: 2 })).toBe(true);
    expect(isSharedLifelineMonster({ uuid: 'monster', vida: 0 })).toBe(true);
    expect(isSharedLifelineMonster({ uuid: 'special', tipo: 'especial', vida: 2 })).toBe(false);
    expect(isSharedLifelineMonster({ uuid: 'fallen', tipo: 'fallenHero' })).toBe(false);
    expect(isSharedLifelineMonster({ uuid: 'no-health' })).toBe(false);
    expect(isSharedLifelineMonster(null)).toBe(false);
  });

  it('ignora cartas especiales y héroes caídos aunque estén marcados', () => {
    const mixed = [...placed, special, fallen];
    const mixedShared = { ...shared, enemyUuids: ['a', 'b', 's', 'f'] };

    expect(getMarkedSharedLifelineEntries(mixed, mixedShared).map((e) => e.enemy.uuid))
      .toEqual(['a', 'b']);
    expect(areAllMarkedSharedLifelineEnemiesAtZero(mixed, {
      ...shared,
      enemyUuids: ['a', 's', 'f'],
    })).toBe(true);
    expect(hasOtherLivingSharedLifelineEnemy('a', mixed, {
      ...shared,
      enemyUuids: ['a', 's', 'f'],
    })).toBe(false);
  });
});

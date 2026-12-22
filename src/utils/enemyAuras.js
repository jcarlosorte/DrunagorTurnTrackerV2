import { getEnemyAuraIds } from '@/data/enemies';

export const AURA_IMPONENTE_ID = 'aura_imponente';
export const AURA_DEBILITADA_ID = 'aura_debilitada';

/** Comprueba si un jefe colocado tiene un aura concreta. */
export function enemyHasAura(enemy, auraId) {
  if (!enemy || enemy.categoria !== 'jefe' || enemy.tipo === 'especial') return false;
  const auraIds = new Set([
    ...(enemy.auras || []),
    ...(getEnemyAuraIds(enemy.id) || []),
  ]);
  return auraIds.has(auraId);
}

export function hasActiveEnemyAura(placedEnemies = [], auraId) {
  return (placedEnemies || []).some((entry) => enemyHasAura(entry?.enemy, auraId));
}

/**
 * Devuelve los Esbirros en juego con más salud actual.
 * Si hay empate, devuelve todos los candidatos para que decida el Líder.
 */
export function getStrongestMinionCandidates(placedEnemies = []) {
  const minions = (placedEnemies || []).filter((entry) => {
    const enemy = entry?.enemy;
    return enemy?.categoria === 'esbirro' && Number(enemy.vida) > 0;
  });
  if (minions.length === 0) return [];
  const maxHealth = Math.max(...minions.map((entry) => Number(entry.enemy.vida) || 0));
  return minions.filter((entry) => (Number(entry.enemy.vida) || 0) === maxHealth);
}

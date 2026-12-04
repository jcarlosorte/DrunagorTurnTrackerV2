import { ENEMIES } from '@/data/enemies';
import { getScenarioExpansionIds } from '@/data/boxes';

/** Las cartas de escenario base (Oscuridad de Caza, Incursión, Defensa) son de Core. */
export function canUseBaseScenarioCards(boxId) {
  return boxId === 'core';
}

/** Monstruos de escenario que pertenecen a la campaña activa. */
export function getScenarioMonstersForCampaign(boxId) {
  const expansionIds = new Set(getScenarioExpansionIds(boxId));
  const seen = new Set();
  return ENEMIES.filter((enemy) => {
    if (enemy.scenario !== 'escenario' || !expansionIds.has(enemy.expansionId)) return false;
    // Las cartas de dos caras comparten id; el selector muestra una sola ficha (cara A).
    if (seen.has(enemy.id)) return false;
    seen.add(enemy.id);
    return true;
  });
}

/** Nombre traducido de un monstruo de escenario, resuelto siempre por su id. */
export function getScenarioMonsterName(monster, translations) {
  if (!monster?.id) return '';
  return translations?.enemies?.escenario?.[monster.id]
    || translations?.enemies?.[monster.id]
    || monster.nombre
    || monster.id;
}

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

/** Monstruo base que queda sustituido por cada monstruo de escenario. */
export const SCENARIO_BASE_ENEMY_IDS = {
  executioner_scenario2: 'executioner',
  shadow_cultist_scenario: 'shadow_cultist',
  dark_vampire: 'dark_vampire',
  fallen_woodcutter: 'hellspawn_brute',
  nightmare: 'night_stalker',
  boatswain: 'executioner',
  tide_hunter: 'nagian_hunter',
  infamous_striker: 'fell_asteris',
  infamous_monster: 'hellspawn_brute',
  tangled_witch: 'gorgoness_witch',
  violent_bully: 'abomination',
  skeleton_guard: 'skeleton_archer',
  plague_carrier: 'rotten_flesh',
  garothian_revenant: 'skeleton_knight',
  garothian_marksman: 'skeleton_archer',
  ravenous_stalker: 'dark_vampire',
  mindless_reaver: 'dark_vampire',
  ravenous_abomination: 'abomination',
};

export function getScenarioBaseEnemyId(scenarioId) {
  return SCENARIO_BASE_ENEMY_IDS[scenarioId] || null;
}

export function getScenarioBaseEnemy(scenarioId) {
  const baseId = getScenarioBaseEnemyId(scenarioId);
  if (!baseId) return null;
  return ENEMIES.find((enemy) => enemy.id === baseId && !enemy.scenario) || null;
}

/** Nombre traducido de un monstruo de escenario, resuelto siempre por su id. */
export function getScenarioMonsterName(monster, translations) {
  if (!monster?.id) return '';
  return translations?.enemies?.escenario?.[monster.id]
    || translations?.enemies?.[monster.id]
    || monster.nombre
    || monster.id;
}

/** Nombre traducido del monstruo base asociado a un escenario. */
export function getScenarioBaseEnemyName(scenarioId, translations) {
  const base = getScenarioBaseEnemy(scenarioId);
  if (!base) return '';
  return translations?.enemies?.[base.id] || base.nombre || base.id;
}

import { isPlainObject, readJsonStorage, writeJsonStorage } from '@/utils/storage';

export const RANDOM_ENEMY_FILTERS_KEY = 'randomEnemyFilters';
export const RANDOM_ENEMY_BEHAVIORS = ['estandar', 'alternativo', 'complejo'];

const normalizeList = (value) => {
  if (!Array.isArray(value)) return null;
  return [...new Set(value.filter((item) => typeof item === 'string'))];
};

/**
 * Lee la selección guardada de los filtros del menú de enemigos aleatorios.
 * `null` significa que no hay una selección previa (y se usarán todos los
 * valores permitidos por la configuración actual); `[]` es una selección
 * explícita vacía y se respeta.
 */
export function readStoredRandomEnemyFilters() {
  const stored = readJsonStorage(RANDOM_ENEMY_FILTERS_KEY, null, isPlainObject);
  if (!isPlainObject(stored)) return { expansionIds: null, behaviors: null };
  return {
    expansionIds: normalizeList(stored.expansionIds),
    behaviors: normalizeList(stored.behaviors),
  };
}

export function writeStoredRandomEnemyFilters({ expansionIds, behaviors }) {
  return writeJsonStorage(RANDOM_ENEMY_FILTERS_KEY, {
    expansionIds: normalizeList(expansionIds) || [],
    behaviors: normalizeList(behaviors) || [],
  });
}

/**
 * Cruza una selección con los valores permitidos por la configuración de la
 * partida. Si la selección guardada ya no tiene ningún valor permitido se
 * vuelve a «todos»; una selección explícita vacía se conserva.
 */
export function resolveRandomEnemyFilterSelection(selection, allowed) {
  const allowedList = [...new Set((Array.isArray(allowed) ? allowed : [])
    .filter((item) => typeof item === 'string'))];
  if (!Array.isArray(selection)) return allowedList;
  const selected = normalizeList(selection);
  if (selected.length === 0) return [];
  const matching = selected.filter((item) => allowedList.includes(item));
  return matching.length > 0 ? matching : allowedList;
}

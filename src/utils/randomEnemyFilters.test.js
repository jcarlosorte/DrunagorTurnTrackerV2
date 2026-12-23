import { afterEach, describe, expect, it } from 'vitest';
import {
  RANDOM_ENEMY_FILTERS_KEY,
  readStoredRandomEnemyFilters,
  resolveRandomEnemyFilterSelection,
  writeStoredRandomEnemyFilters,
} from '@/utils/randomEnemyFilters';

const createStorage = () => {
  const data = new Map();
  const storage = {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key),
    dispatchEvent: () => true,
  };
  globalThis.window = { localStorage: storage };
  return storage;
};

afterEach(() => {
  delete globalThis.window;
});

describe('resolveRandomEnemyFilterSelection', () => {
  const allowed = ['base', 'apocalypse_awakenings'];

  it('usa todos los valores permitidos cuando no hay selección previa', () => {
    expect(resolveRandomEnemyFilterSelection(null, allowed)).toEqual(allowed);
  });

  it('conserva solo los valores permitidos y quita duplicados', () => {
    expect(resolveRandomEnemyFilterSelection(
      ['apocalypse_awakenings', 'apocalypse_awakenings', 'base', 'otra'],
      allowed,
    )).toEqual(['apocalypse_awakenings', 'base']);
  });

  it('respeta una selección explícita vacía', () => {
    expect(resolveRandomEnemyFilterSelection([], allowed)).toEqual([]);
  });

  it('vuelve a todos los valores permitidos si ya no queda ninguno', () => {
    expect(resolveRandomEnemyFilterSelection(['otra'], allowed)).toEqual(allowed);
  });
});

describe('persistencia de filtros aleatorios', () => {
  it('devuelve selecciones nulas si no hay datos guardados', () => {
    createStorage();
    expect(readStoredRandomEnemyFilters()).toEqual({ expansionIds: null, behaviors: null });
  });

  it('guarda y recupera expansiones y versiones', () => {
    const storage = createStorage();
    writeStoredRandomEnemyFilters({
      expansionIds: ['awakenings', 'base'],
      behaviors: ['estandar', 'complejo'],
    });

    expect(JSON.parse(storage.getItem(RANDOM_ENEMY_FILTERS_KEY))).toEqual({
      expansionIds: ['awakenings', 'base'],
      behaviors: ['estandar', 'complejo'],
    });
    expect(readStoredRandomEnemyFilters()).toEqual({
      expansionIds: ['awakenings', 'base'],
      behaviors: ['estandar', 'complejo'],
    });
  });

  it('conserva una selección vacía explícita', () => {
    createStorage();
    writeStoredRandomEnemyFilters({ expansionIds: [], behaviors: [] });

    expect(readStoredRandomEnemyFilters()).toEqual({ expansionIds: [], behaviors: [] });
  });

  it('descarta datos corruptos', () => {
    const storage = createStorage();
    storage.setItem(RANDOM_ENEMY_FILTERS_KEY, '{esto no es json');

    expect(readStoredRandomEnemyFilters()).toEqual({ expansionIds: null, behaviors: null });
    expect(storage.getItem(RANDOM_ENEMY_FILTERS_KEY)).toBeNull();
  });
});

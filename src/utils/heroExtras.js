import { FLUSH_EVENT, isPlainObject, readJsonStorage, writeJsonStorage } from '@/utils/storage';
import { HEROES } from '@/data/heroes';
import { ALL_HERO_EFFECTS, AURAS, CONSECUENCIAS } from '@/data/heroes/index';
import { ESTADOS_ALTERADOS } from '@/data/estadosAlterados';
import { CHAOS_SEED_DAMAGE, isChaosSeedBurst } from '@/utils/chaosSeed';

export const HERO_EXTRAS_KEY = 'heroExtras';
/** Sube cuando cambian los cubos oficiales de los héroes para refrescar los guardados. */
export const HERO_CUBES_VERSION = 2;
export const MAX_TRAUMA = 2;
export const MAX_MALDICION = 5;
export const MAX_CUBOS = 6;
export const MAX_HERO_VIDA = 17;
/** Retardo del volcado a localStorage (agrupa pulsaciones rápidas de +/-). */
const WRITE_DELAY = 250;

const EQUIPMENT_SLOTS = ['arma', 'manoTorpe', 'armadura', 'amuleto', 'bolsa1', 'bolsa2'];
const CUBE_KEYS = ['amarillo', 'rojo', 'verde', 'azul'];
/** Ranuras de equipo que llevan modificador de estadística asociado. */
const MOD_SLOTS = ['arma', 'amuleto'];
export const MOD_STATS = ['movimiento', 'ataque', 'vida'];
/** Estadística que modifica cada ranura por defecto. */
const DEFAULT_MOD_STAT = { arma: 'ataque', amuleto: 'movimiento' };

export const CUBE_META = [
  { key: 'trauma', color: '#7c3aed', max: MAX_TRAUMA, label: { es: 'Trauma', en: 'Trauma' } },
  { key: 'maldicion', color: '#111827', max: MAX_MALDICION, label: { es: 'Maldición', en: 'Curse' } },
  { key: 'amarillo', color: '#f5c400', max: MAX_CUBOS, label: { es: 'Amarillo · cuerpo a cuerpo', en: 'Yellow · melee' } },
  { key: 'rojo', color: '#cc1f1f', max: MAX_CUBOS, label: { es: 'Rojo · a distancia', en: 'Red · ranged' } },
  { key: 'verde', color: '#1f9d55', max: MAX_CUBOS, label: { es: 'Verde · agilidad', en: 'Green · agility' } },
  { key: 'azul', color: '#2563eb', max: MAX_CUBOS, label: { es: 'Azul · sabiduría/magia', en: 'Blue · wisdom/magic' } },
];

/** Habilidades que añaden un cubo de acción por nivel elegido. */
export const SKILLS = [
  { key: 'melee', color: 'amarillo', label: { es: 'Cuerpo a cuerpo', en: 'Melee' } },
  { key: 'agility', color: 'verde', label: { es: 'Agilidad', en: 'Agility' } },
  { key: 'ranged', color: 'rojo', label: { es: 'A distancia', en: 'Ranged' } },
  { key: 'wisdom', color: 'azul', label: { es: 'Sabiduría', en: 'Wisdom' } },
];

export const DUNGEON_SKILL_COLORS = ['amarillo', 'rojo', 'verde', 'azul'];
export const MAX_SKILL_LEVEL = 2;
export const MAX_ALMACEN_ITEMS = 20;

export const emptyHeroExtras = (heroId) => {
  const hero = HEROES.find((item) => item.id === heroId);
  const baseLife = hero?.baseLife ?? 10;
  // Cubos base del héroe: 5 (1 de cada color + 1 del color de su clase).
  const baseCubos = hero?.cubos || { amarillo: 1, rojo: 1, verde: 1, azul: 2 };
  return {
    vida: baseLife,
    vidaMax: baseLife,
    trauma: 0,
    maldicion: 0,
    /** Modificador al impactar (se suma al dado de ataque). */
    impactoMod: 0,
    /** Segundos acumulados jugados con este héroe. */
    tiempoTotal: 0,
    auras: [],
    consecuencias: [],
    estados: [],
    /** Iconos de estado alterado (quemadura, veneno, escudo…) con contador. */
    estadosAlterados: [],
    /** Habilidades por categoría: 0-2 niveles. La de mazmorra elige color. */
    habilidades: {
      melee: 0,
      agility: 0,
      ranged: 0,
      wisdom: 0,
      dungeon: { nivel: 0, color: 'amarillo', colors: ['amarillo', 'amarillo'] },
    },
    /** Tres capacidades de clase con nombre libre y tres niveles. */
    capacidadesClase: [
      { nombre: '', niveles: [false, false, false] },
      { nombre: '', niveles: [false, false, false] },
      { nombre: '', niveles: [false, false, false] },
    ],
    /** Objetos guardados en el campamento. */
    almacen: [],
    equipo: Object.fromEntries(EQUIPMENT_SLOTS.map((slot) => [slot, ''])),
    equipoMods: Object.fromEntries(
      MOD_SLOTS.map((slot) => [slot, { value: 0, stat: DEFAULT_MOD_STAT[slot] }]),
    ),
    // Cubos disponibles y su máximo (el máximo puede alterarse como la vida).
    cubos: Object.fromEntries(CUBE_KEYS.map((key) => [key, baseCubos[key] ?? 1])),
    cubosMax: Object.fromEntries(CUBE_KEYS.map((key) => [key, baseCubos[key] ?? 1])),
  };
};

const normalizeEstado = (item) => (
  isPlainObject(item)
    ? { ...item, count: Number(item.count) || 1 }
    : { id: item, count: 1 }
);

const clampSkillLevel = (value) => Math.max(0, Math.min(MAX_SKILL_LEVEL, Number(value) || 0));

function normalizeHabilidades(raw, base) {
  const source = isPlainObject(raw) ? raw : {};
  const dungeon = isPlainObject(source.dungeon) ? source.dungeon : {};
  const fallbackColor = DUNGEON_SKILL_COLORS.includes(dungeon.color) ? dungeon.color : base.dungeon.color;
  const rawColors = Array.isArray(dungeon.colors) ? dungeon.colors : [];
  const colors = [0, 1].map((index) => (
    DUNGEON_SKILL_COLORS.includes(rawColors[index]) ? rawColors[index] : fallbackColor
  ));
  return {
    melee: clampSkillLevel(source.melee),
    agility: clampSkillLevel(source.agility),
    ranged: clampSkillLevel(source.ranged),
    wisdom: clampSkillLevel(source.wisdom),
    dungeon: {
      nivel: clampSkillLevel(dungeon.nivel),
      color: colors[0],
      colors,
    },
  };
}

function normalizeCapacidades(raw, base) {
  return base.map((fallback, index) => {
    const entry = Array.isArray(raw) ? raw[index] : null;
    const nombre = isPlainObject(entry) && typeof entry.nombre === 'string'
      ? entry.nombre.slice(0, 40)
      : '';
    const legacyNivel = isPlainObject(entry) ? Math.max(0, Math.min(2, Number(entry.nivel) || 0)) : 0;
    const niveles = Array.isArray(entry?.niveles)
      ? [0, 1, 2].map((level) => Boolean(entry.niveles[level]))
      : [legacyNivel >= 1, legacyNivel >= 2, false];
    // Los rombos 2 y 3 exigen el 1.
    if (!niveles[0]) return { nombre, niveles: [false, false, false] };
    return { nombre, niveles };
  });
}

function normalizeAlmacen(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item) => typeof item === 'string' && item.trim())
    .slice(0, MAX_ALMACEN_ITEMS)
    .map((item) => item.slice(0, 60));
}

const normalizeMods = (raw, base) => {
  const result = { ...base };
  if (!isPlainObject(raw)) return result;
  MOD_SLOTS.forEach((slot) => {
    const entry = raw[slot];
    if (!isPlainObject(entry) && !Number.isFinite(entry)) return;
    const value = Number(isPlainObject(entry) ? entry.value : entry) || 0;
    const stat = isPlainObject(entry) && MOD_STATS.includes(entry.stat)
      ? entry.stat
      : base[slot].stat;
    result[slot] = { value, stat };
  });
  return result;
};

export function readHeroExtras() {
  return readJsonStorage(HERO_EXTRAS_KEY, {}, isPlainObject);
}

// Caché por héroe: evita leer y normalizar localStorage en cada render de carta.
// Se invalida en cada escritura (y al importar o cargar una partida).
const cache = new Map();

/** Invalida la caché de extras (tras escribir, importar o cargar partida). */
export function invalidateHeroExtrasCache() {
  cache.clear();
}

// ------------------------------------------------------------------
// Escrituras diferidas: pulsar +/− repetidamente hacía un JSON.stringify
// y una escritura síncrona por clic. Se agrupan en un único volcado.
// ------------------------------------------------------------------
let pendingStore = null;
let writeTimer = null;

/** Vuelca ya las escrituras pendientes (se llama al guardar o al salir). */
export function flushHeroExtras() {
  if (writeTimer !== null) {
    clearTimeout(writeTimer);
    writeTimer = null;
  }
  if (!pendingStore) return;
  writeJsonStorage(HERO_EXTRAS_KEY, pendingStore);
  pendingStore = null;
}

function scheduleHeroExtrasWrite(store) {
  pendingStore = store;
  if (writeTimer !== null) clearTimeout(writeTimer);
  writeTimer = setTimeout(flushHeroExtras, WRITE_DELAY);
}

if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  // Otra pestaña puede haber cargado una partida: mantenemos la caché al día.
  window.addEventListener('storage', (event) => {
    if (!event.key || event.key === HERO_EXTRAS_KEY) invalidateHeroExtrasCache();
  });
  // Antes de leer para un guardado, y al ocultar/cerrar la pestaña.
  window.addEventListener(FLUSH_EVENT, flushHeroExtras);
  window.addEventListener('pagehide', flushHeroExtras);
  document?.addEventListener?.('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushHeroExtras();
  });
}

export function getHeroExtras(heroId) {
  const cached = cache.get(heroId);
  if (cached) return cached;

  const stored = pendingStore || readHeroExtras();
  const entry = stored[heroId];
  const base = emptyHeroExtras(heroId);

  if (!isPlainObject(entry)) {
    cache.set(heroId, base);
    return base;
  }

  const equipoMods = normalizeMods(entry.equipoMods, base.equipoMods);
  // Si cambian los cubos oficiales de un héroe, se refrescan los guardados.
  const cubosVigentes = Number(entry.cubosVersion) === HERO_CUBES_VERSION;
  const cubos = cubosVigentes
    ? { ...base.cubos, ...(isPlainObject(entry.cubos) ? entry.cubos : {}) }
    : { ...base.cubos };
  const cubosMax = cubosVigentes
    ? { ...base.cubosMax, ...(isPlainObject(entry.cubosMax) ? entry.cubosMax : {}) }
    : { ...base.cubosMax };
  // El valor nunca puede superar el máximo vigente.
  CUBE_KEYS.forEach((key) => {
    const max = Math.max(0, Number(cubosMax[key]) || 0);
    cubosMax[key] = max;
    cubos[key] = Math.max(0, Math.min(Number(cubos[key]) || 0, max));
  });

  const knownEffects = new Set(ALL_HERO_EFFECTS.map((item) => item.id));
  const keepKnownEffects = (list) => (Array.isArray(list) ? list.filter((item) => {
    const id = typeof item === 'string' ? item : item?.id;
    return item?.manual === true || knownEffects.has(id);
  }) : []);
  const normalizeAuras = (list) => {
    if (!Array.isArray(list)) return [];
    const aura = list.find((item) => {
      const id = typeof item === 'string' ? item : item?.id;
      return knownEffects.has(id) && AURAS.some((entryAura) => entryAura.id === id);
    });
    return aura ? [typeof aura === 'string' ? aura : aura.id] : [];
  };
  const trauma = Number(entry.trauma) || 0;

  const value = {
    ...base,
    ...entry,
    // Un héroe solo puede tener un aura; se pierde al recibir un cubo de trauma.
    auras: normalizeAuras(entry.auras),
    consecuencias: keepKnownEffects(entry.consecuencias),
    estados: keepKnownEffects(entry.estados).map(normalizeEstado),
    estadosAlterados: Array.isArray(entry.estadosAlterados)
      ? entry.estadosAlterados.map(normalizeEstado)
      : [],
    equipo: { ...base.equipo, ...(isPlainObject(entry.equipo) ? entry.equipo : {}) },
    equipoMods,
    cubos,
    cubosMax,
    habilidades: normalizeHabilidades(entry.habilidades, base.habilidades),
    capacidadesClase: normalizeCapacidades(entry.capacidadesClase, base.capacidadesClase),
    almacen: normalizeAlmacen(entry.almacen),
    trauma,
    maldicion: Number(entry.maldicion) || 0,
    impactoMod: Number(entry.impactoMod) || 0,
    tiempoTotal: Math.max(0, Number(entry.tiempoTotal) || 0),
    vida: Math.min(MAX_HERO_VIDA, Number.isFinite(entry.vida) ? entry.vida : base.vida),
    vidaMax: Math.min(MAX_HERO_VIDA, Number(entry.vidaMax) || base.vidaMax),
  };

  cache.set(heroId, value);
  return value;
}

export function setHeroExtras(heroId, extras) {
  const stored = pendingStore || readHeroExtras();
  const actualizado = {
    ...getHeroExtras(heroId),
    ...extras,
    cubosVersion: HERO_CUBES_VERSION,
  };
  stored[heroId] = actualizado;
  // La caché se actualiza al momento; el volcado a disco va agrupado.
  cache.set(heroId, actualizado);
  scheduleHeroExtrasWrite(stored);
  return actualizado;
}

export const patchHeroExtras = (heroId, patch) => setHeroExtras(heroId, patch);

/** Suma de modificadores de equipo que afectan a una estadística. */
export function getEquipmentBonus(extras, stat) {
  return MOD_SLOTS.reduce((total, slot) => {
    const mod = extras.equipoMods?.[slot];
    if (!mod || mod.stat !== stat) return total;
    return total + (Number(mod.value) || 0);
  }, 0);
}

export function toggleHeroExtra(heroId, group, id) {
  const current = getHeroExtras(heroId);
  if (group === 'auras') {
    // Nunca se acumulan auras: elegir una sustituye a la anterior.
    const hasAura = (current.auras || []).includes(id);
    return patchHeroExtras(heroId, { auras: hasAura ? [] : [id] });
  }
  const list = current[group] || [];
  const exists = list.some((item) => (typeof item === 'string' ? item === id : item.id === id));
  const next = exists
    ? list.filter((item) => (typeof item === 'string' ? item !== id : item.id !== id))
    : [...list, id];
  return patchHeroExtras(heroId, { [group]: next });
}

/** Sustituye el aura del héroe por otra (o la quita con `null`). */
export function setHeroAura(heroId, auraId) {
  const valid = AURAS.some((aura) => aura.id === auraId);
  return patchHeroExtras(heroId, { auras: valid ? [auraId] : [] });
}

/** Guarda las consecuencias individuales del héroe. */
export function setHeroConsecuencias(heroId, consecuencias) {
  const valid = new Set(CONSECUENCIAS.map((consecuencia) => consecuencia.id));
  const list = Array.isArray(consecuencias) ? consecuencias : [];
  return patchHeroExtras(heroId, {
    consecuencias: [...new Set(list.filter((id) => valid.has(id)))],
  });
}

/**
 * Sustituye la lista de estados del héroe.
 * Sin límite y permitiendo repetir el mismo estado: las repeticiones se
 * agrupan en una sola entrada con `count`.
 */
export function setHeroEstados(heroId, estados) {
  const list = Array.isArray(estados) ? estados : [];
  const byId = new Map();
  list.forEach((entry) => {
    const id = typeof entry === 'string' ? entry : entry?.id;
    if (typeof id !== 'string' || !id) return;
    const count = Math.max(1, Number(entry?.count) || 1);
    const current = byId.get(id);
    if (current) {
      current.count += count;
    } else {
      byId.set(id, {
        ...(typeof entry === 'object' && entry ? entry : {}),
        id,
        count,
      });
    }
  });
  return patchHeroExtras(heroId, { estados: [...byId.values()] });
}

/** Identificador estable de una entrada de héroe, sea catálogo o manual. */
export const getHeroExtraId = (entry) => (
  typeof entry === 'string' ? entry : entry?.id || ''
);

/** Añade una consecuencia o estado escrito manualmente. */
export function addManualHeroExtra(heroId, group, text) {
  const label = String(text || '').trim().slice(0, 60);
  if (!label) return getHeroExtras(heroId);
  const current = getHeroExtras(heroId);
  const list = current[group] || [];
  const entry = {
    id: `manual_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    manual: true,
    name: { es: label, en: label },
  };
  return patchHeroExtras(heroId, { [group]: [...list, entry] });
}

/** Quita una entrada de héroe por id o por objeto. */
export function removeHeroExtra(heroId, group, entryOrId) {
  const id = getHeroExtraId(entryOrId);
  const current = getHeroExtras(heroId);
  const list = (current[group] || []).filter((item) => (
    getHeroExtraId(item) !== id
  ));
  return patchHeroExtras(heroId, { [group]: list });
}

export function stepHeroEstado(heroId, estadoId, delta) {
  const current = getHeroExtras(heroId);
  const list = [...current.estados];
  const index = list.findIndex((item) => item.id === estadoId);

  if (index === -1) {
    if (delta > 0) list.push({ id: estadoId, count: 1 });
  } else {
    const nextCount = list[index].count + delta;
    if (nextCount <= 0) list.splice(index, 1);
    else list[index] = { ...list[index], count: nextCount };
  }

  return patchHeroExtras(heroId, { estados: list });
}

/** Iconos de estado alterado (quemadura, veneno, escudo…): contador +/−. */
export function stepHeroEstadoAlterado(heroId, estadoId, delta, rulesVersion = '1.5') {
  const current = getHeroExtras(heroId);
  const list = [...(current.estadosAlterados || [])];
  const index = list.findIndex((item) => item.id === estadoId);
  // Límite de fichas por estado, igual que en los enemigos.
  const maxFichas = ESTADOS_ALTERADOS.find((item) => item.id === estadoId)?.max || 4;
  let burst = false;

  if (index === -1) {
    // Si aún no tiene el estado, se añade con la cantidad completa indicada
    // (p. ej. el dado de trampa aplica veneno 2 de golpe).
    if (delta > 0) {
      const count = Math.min(delta, maxFichas);
      if (isChaosSeedBurst(estadoId, count, rulesVersion)) burst = true;
      else list.push({ id: estadoId, count });
    }
  } else {
    const nextCount = Math.min(list[index].count + delta, maxFichas);
    if (isChaosSeedBurst(estadoId, nextCount, rulesVersion)) {
      burst = true;
    } else if (nextCount <= 0) {
      list.splice(index, 1);
    } else {
      list[index] = { ...list[index], count: nextCount };
    }
  }

  if (burst) {
    return patchHeroExtras(heroId, {
      estadosAlterados: list.filter((item) => item.id !== estadoId),
      vida: Math.max(0, current.vida - CHAOS_SEED_DAMAGE),
    });
  }

  return patchHeroExtras(heroId, { estadosAlterados: list });
}

/** Vida actual: curar nunca supera el máximo; el daño no baja de 0. */
export function changeHeroVida(heroId, delta, maxTotal = null) {
  const current = getHeroExtras(heroId);
  const cap = Math.min(MAX_HERO_VIDA, maxTotal ?? current.vidaMax);
  const next = Math.max(0, Math.min(current.vida + delta, cap));
  return patchHeroExtras(heroId, { vida: next });
}

/** Vida máxima: editable, con el límite global de 17. */
export function changeHeroVidaMax(heroId, delta) {
  const current = getHeroExtras(heroId);
  const next = Math.min(MAX_HERO_VIDA, Math.max(1, current.vidaMax + delta));
  const vida = Math.min(current.vida, next, MAX_HERO_VIDA);
  return patchHeroExtras(heroId, { vidaMax: next, vida });
}

export function changeHeroCubes(heroId, type, delta) {
  const current = getHeroExtras(heroId);
  const max = type === 'trauma' ? MAX_TRAUMA : MAX_MALDICION;
  const previous = current[type] || 0;
  const next = Math.max(0, Math.min(previous + delta, max));
  const receivedTrauma = type === 'trauma' && next > previous;
  return patchHeroExtras(heroId, {
    [type]: next,
    ...(receivedTrauma ? { auras: [] } : {}),
  });
}

export function changeHeroActionCube(heroId, color, delta) {
  const current = getHeroExtras(heroId);
  const max = current.cubosMax?.[color] ?? MAX_CUBOS;
  const next = Math.max(0, Math.min((current.cubos?.[color] || 0) + delta, max));
  return patchHeroExtras(heroId, { cubos: { ...current.cubos, [color]: next } });
}

/** Máximo de un color: puede subir o bajar; el valor se recorta al nuevo tope. */
export function changeHeroActionCubeMax(heroId, color, delta) {
  const current = getHeroExtras(heroId);
  const max = Math.max(0, Math.min((current.cubosMax?.[color] ?? 0) + delta, 10));
  const value = Math.min(current.cubos?.[color] || 0, max);
  return patchHeroExtras(heroId, {
    cubosMax: { ...current.cubosMax, [color]: max },
    cubos: { ...current.cubos, [color]: value },
  });
}

/** Recobrar: todos los cubos de acción vuelven a su máximo. */
export function recobrarCubos(heroId) {
  const current = getHeroExtras(heroId);
  const cubos = Object.fromEntries(
    CUBE_KEYS.map((key) => [key, current.cubosMax?.[key] ?? 0]),
  );
  return patchHeroExtras(heroId, { cubos });
}

/**
 * Reinicio de ficha: vida al máximo, sin estados ni estados alterados y cubos
 * recobrados. No toca habilidades, capacidades, almacén ni equipo.
 * `resetEffects` permite conservar auras y estados al reiniciar la partida.
 */
export function resetHero(heroId, { resetEffects = true } = {}) {
  const current = getHeroExtras(heroId);
  const cubos = Object.fromEntries(
    CUBE_KEYS.map((key) => [key, current.cubosMax?.[key] ?? 0]),
  );
  const patch = {
    vida: current.vidaMax,
    estadosAlterados: [],
    cubos,
    trauma: 0,
    maldicion: 0,
  };
  if (resetEffects) {
    patch.auras = [];
    patch.consecuencias = [];
    patch.estados = [];
  }
  return patchHeroExtras(heroId, patch);
}

/** Reinicio de partida: mismo comportamiento que `resetHero`. */
export function resetHeroForNewGame(heroId, options) {
  return resetHero(heroId, options);
}

/**
 * Cambia el nivel (0-2) de una habilidad y ajusta los cubos de acción: cada
 * nivel elegido añade un cubo del color de la categoría (o del elegido en la
 * habilidad de mazmorra).
 */
export function setHeroSkill(heroId, key, level) {
  const current = getHeroExtras(heroId);
  const known = key === 'dungeon' || SKILLS.some((skill) => skill.key === key);
  if (!known) return current;

  const habilidades = {
    ...current.habilidades,
    dungeon: { ...current.habilidades.dungeon },
  };
  const nextLevel = Math.max(0, Math.min(MAX_SKILL_LEVEL, Number(level) || 0));
  const prevLevel = key === 'dungeon' ? habilidades.dungeon.nivel : habilidades[key];
  const delta = nextLevel - prevLevel;
  if (delta === 0) return current;

  if (key === 'dungeon') habilidades.dungeon.nivel = nextLevel;
  else habilidades[key] = nextLevel;

  const cubosMax = { ...current.cubosMax };
  const cubos = { ...current.cubos };
  const addCube = (cubeColor, amount) => {
    cubosMax[cubeColor] = Math.max(0, (cubosMax[cubeColor] || 0) + amount);
    cubos[cubeColor] = Math.max(0, Math.min((cubos[cubeColor] || 0) + amount, cubosMax[cubeColor]));
  };

  if (key === 'dungeon') {
    const fallback = habilidades.dungeon.color || 'amarillo';
    const colors = Array.isArray(habilidades.dungeon.colors)
      ? habilidades.dungeon.colors
      : [fallback, fallback];
    for (let skillLevel = 1; skillLevel <= MAX_SKILL_LEVEL; skillLevel += 1) {
      const cubeColor = colors[skillLevel - 1] || fallback;
      const wasActive = prevLevel >= skillLevel;
      const isActive = nextLevel >= skillLevel;
      if (isActive && !wasActive) addCube(cubeColor, 1);
      if (!isActive && wasActive) addCube(cubeColor, -1);
    }
  } else {
    const color = SKILLS.find((skill) => skill.key === key).color;
    addCube(color, delta);
  }

  return patchHeroExtras(heroId, { habilidades, cubosMax, cubos });
}

/** Cambia el color de un nivel de la habilidad de mazmorra y mueve su cubo. */
export function setDungeonSkillColor(heroId, color, level = 1) {
  const current = getHeroExtras(heroId);
  if (!DUNGEON_SKILL_COLORS.includes(color)) return current;

  const targetLevel = Math.max(1, Math.min(MAX_SKILL_LEVEL, Number(level) || 1));
  const dungeon = current.habilidades.dungeon;
  const fallback = dungeon.color || 'amarillo';
  const colors = Array.isArray(dungeon.colors) && dungeon.colors.length >= MAX_SKILL_LEVEL
    ? [...dungeon.colors]
    : [fallback, fallback];
  const previous = colors[targetLevel - 1];
  if (previous === color) return current;
  colors[targetLevel - 1] = color;

  const cubosMax = { ...current.cubosMax };
  const cubos = { ...current.cubos };
  // Cada nivel activo aporta un cubo: al cambiar su color se mueve ese cubo.
  if (dungeon.nivel >= targetLevel) {
    cubosMax[previous] = Math.max(0, (cubosMax[previous] || 0) - 1);
    cubos[previous] = Math.min(cubos[previous] || 0, cubosMax[previous]);
    cubosMax[color] = (cubosMax[color] || 0) + 1;
    cubos[color] = Math.min((cubos[color] || 0) + 1, cubosMax[color]);
  }

  return patchHeroExtras(heroId, {
    habilidades: {
      ...current.habilidades,
      dungeon: { ...dungeon, color: colors[0], colors },
    },
    cubosMax,
    cubos,
  });
}

export function setCapacidadNombre(heroId, index, nombre) {
  const current = getHeroExtras(heroId);
  if (index < 0 || index > 2) return current;
  const capacidadesClase = current.capacidadesClase.map((capacidad, i) => (
    i === index ? { ...capacidad, nombre: String(nombre || '').slice(0, 40) } : capacidad
  ));
  return patchHeroExtras(heroId, { capacidadesClase });
}

/** Alterna un rombo (1-3) de una capacidad; el 2 y el 3 exigen el 1. */
export function toggleCapacidadNivel(heroId, index, level) {
  const current = getHeroExtras(heroId);
  const target = Number(level) - 1;
  if (index < 0 || index > 2 || target < 0 || target > 2) return current;
  const capacidadesClase = current.capacidadesClase.map((capacidad, i) => {
    if (i !== index) return capacidad;
    const niveles = [...capacidad.niveles];
    if (target > 0 && !niveles[0]) return capacidad;
    niveles[target] = !niveles[target];
    if (!niveles[0]) return { ...capacidad, niveles: [false, false, false] };
    return { ...capacidad, niveles };
  });
  return patchHeroExtras(heroId, { capacidadesClase });
}

export function addAlmacenItem(heroId, text) {
  const value = String(text || '').trim().slice(0, 60);
  if (!value) return getHeroExtras(heroId);
  const current = getHeroExtras(heroId);
  if (current.almacen.length >= MAX_ALMACEN_ITEMS) return current;
  return patchHeroExtras(heroId, { almacen: [...current.almacen, value] });
}

export function removeAlmacenItem(heroId, index) {
  const current = getHeroExtras(heroId);
  return patchHeroExtras(heroId, {
    almacen: current.almacen.filter((_, i) => i !== index),
  });
}

export function setHeroEquipment(heroId, slot, value) {
  const current = getHeroExtras(heroId);
  return patchHeroExtras(heroId, { equipo: { ...current.equipo, [slot]: value } });
}

export function setEquipmentMod(heroId, slot, patch) {
  const current = getHeroExtras(heroId);
  const mod = current.equipoMods?.[slot] || { value: 0, stat: DEFAULT_MOD_STAT[slot] };
  // El arma solo puede modificar el ataque; el amuleto permite elegir estadística.
  const stat = slot === 'arma' ? 'ataque' : (patch.stat || mod.stat);
  return patchHeroExtras(heroId, {
    equipoMods: { ...current.equipoMods, [slot]: { ...mod, ...patch, stat } },
  });
}

/**
 * Cambia un valor numérico simple del héroe (p. ej. `impactoMod`).
 * Se acota para que un valor absurdo no rompa la ficha.
 */
/** Suma segundos jugados al total del héroe y devuelve el nuevo total. */
export function addHeroTurnTime(heroId, seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return getHeroExtras(heroId).tiempoTotal || 0;
  const current = getHeroExtras(heroId);
  const total = Math.max(0, Math.round((current.tiempoTotal || 0) + seconds));
  patchHeroExtras(heroId, { tiempoTotal: total });
  return total;
}
export function setHeroStat(heroId, field, value) {
  const permitidos = ['impactoMod', 'movimientoExtra', 'ataqueArma'];
  if (!permitidos.includes(field)) return getHeroExtras(heroId);
  const numeric = Number(value) || 0;
  const acotado = Math.max(-20, Math.min(20, Math.round(numeric)));
  return patchHeroExtras(heroId, { [field]: acotado });
}

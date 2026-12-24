import { ENEMY_RING_COLORS } from '@/data/enemyRings';
import { ENEMY_RING_COLORS_BIG } from '@/data/enemyRingsBig';

/**
 * Devuelve la configuración visual de un anillo.
 *
 * El tablero acepta los dos catálogos: los enemigos grandes usan el suyo, pero
 * una partida guardada puede conservar un color del catálogo pequeño. La ficha
 * ampliada debe resolverlo igual que el tablero para no mostrar un color
 * distinto (o inexistente).
 */
export function findEnemyRingColor(ringColor) {
  if (!ringColor) return null;

  return ENEMY_RING_COLORS.find((ring) => ring.id === ringColor)
    || ENEMY_RING_COLORS_BIG.find((ring) => ring.id === ringColor)
    || null;
}

export function getEnemyRingClass(ringColor) {
  return findEnemyRingColor(ringColor)?.className || '';
}

const ENEMY_RING_CHIP_CLASSES = {
  amarillo: 'border-yellow-200 bg-yellow-400 text-slate-950',
  azul_marino: 'border-indigo-300 bg-indigo-700 text-white',
  rosa: 'border-pink-200 bg-pink-400 text-slate-950',
  verde: 'border-green-200 bg-green-400 text-slate-950',
  burdeos: 'border-rose-300 bg-rose-700 text-white',
  negro: 'border-slate-500 bg-black text-white',
  naranja: 'border-orange-200 bg-orange-400 text-slate-950',
  blanco: 'border-white bg-white text-slate-900',
  verde_claro: 'border-lime-200 bg-lime-400 text-slate-950',
  azul: 'border-blue-200 bg-blue-400 text-slate-950',
  rojo: 'border-red-200 bg-red-400 text-slate-950',
  marron: 'border-amber-600 bg-amber-800 text-white',
};

/** Clases para usar el color de un anillo como fondo de un chip de texto. */
export function getEnemyRingChipClass(ringColor) {
  return ENEMY_RING_CHIP_CLASSES[ringColor] || '';
}

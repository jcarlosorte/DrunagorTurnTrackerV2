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

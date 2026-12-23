import { RUNAS, RUNAS_F } from '@/data/runas';
import { RUNAS_DESPERTAR } from '@/data/runasDespertar';
import { RUNAS_APOCALIPSIS } from '@/data/runasApocalipsis';
import { SCENES } from '@/data/scenes';

/**
 * Parejas de ids que representan las dos caras de una misma carta de runa.
 * «Oscuridad de Caza» se define inline en los capítulos con su cara A y usa
 * `runa2` para la cara B, pero ambas son la misma carta a efectos de volteo.
 */
export const RUNE_CARD_ALIASES = {
  runa_base_oscuridad_caza: 'runa2',
  runa2: 'runa_base_oscuridad_caza',
};

const TURN_FLIP_RUNE_CARD_SOURCES = [
  ...SCENES.map((scene) => scene.runeCard).filter(Boolean),
  ...RUNAS,
  ...RUNAS_F,
  ...RUNAS_DESPERTAR,
].filter((card) => card?.tipo === 'runa');

const RUNE_CARD_SOURCES = [
  ...TURN_FLIP_RUNE_CARD_SOURCES,
  ...RUNAS_APOCALIPSIS,
].filter((card) => card?.tipo === 'runa');

function findInSources(sources, runeCard, face) {
  if (!runeCard?.id || !face) return null;
  const direct = sources.find((card) => card.id === runeCard.id && card.cara === face);
  if (direct) return direct;
  const aliasId = RUNE_CARD_ALIASES[runeCard.id];
  if (!aliasId) return null;
  return sources.find((card) => card.id === aliasId && card.cara === face) || null;
}

/**
 * Devuelve la cara indicada de una carta de runa, buscando por id y, si es
 * necesario, por el id alias de la otra cara.
 *
 * @param {{ id?: string, cara?: string }} runeCard carta actual
 * @param {'A'|'B'} face cara deseada
 * @returns {object|null} definición completa de la cara solicitada
 */
export function findRuneCardFace(runeCard, face) {
  return findInSources(RUNE_CARD_SOURCES, runeCard, face);
}

/**
 * Cara opuesta para el volteo automático al terminar el turno. Las runas de
 * Apocalipsis no entran aquí: las que deben girar llevan `flipAtTurnEnd` y se
 * gestionan aparte; las demás (como Corriente u Ola Devoradora) no giran.
 */
export function findTurnRuneCardFace(runeCard, face) {
  return findInSources(TURN_FLIP_RUNE_CARD_SOURCES, runeCard, face);
}

/**
 * Cara opuesta de la carta actual, usada por los volteos manuales y
 * automáticos. Devuelve null si no hay definición para esa cara.
 */
export function findOppositeRuneCardFace(runeCard) {
  const nextFace = runeCard?.cara === 'A' ? 'B' : 'A';
  return findRuneCardFace(runeCard, nextFace);
}

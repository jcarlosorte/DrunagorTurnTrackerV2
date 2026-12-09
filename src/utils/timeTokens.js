export const TIME_TOKEN_ACTION = {
  reduce: 'reduce',
  skip: 'skip',
};

/**
 * Las fichas de Tiempo reducen el contador y muestran el aviso. Solo las
 * incursiones del juego base se saltan su mecánica; en Despertar y Apocalipsis
 * se resuelven con normalidad.
 */
export function resolveTimeTokenAction(type, mainBox) {
  if (type === 'incursion' && mainBox === 'core') return TIME_TOKEN_ACTION.skip;
  return TIME_TOKEN_ACTION.reduce;
}

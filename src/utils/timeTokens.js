/**
 * Solo se salta el turno cuando la ficha llega a 0 y la carta tiene activada
 * la opción. El valor por defecto es no saltar.
 */
export function shouldSkipTimeTurn({ reachedZero, skipTurnOnTimeZero }) {
  return Boolean(reachedZero && skipTurnOnTimeZero);
}

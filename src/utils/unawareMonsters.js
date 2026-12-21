export const ATROZ_INCURSION_ID = 'incursion_despertar_atroz';

/** Carta de ataque que pertenece a un comandante, no a un jefe ni a otro tipo. */
export function isCommanderAttackCard(card) {
  return card?.tipo === 'especial'
    && card?.categoria === 'comandante';
}

/** En Distraído las cartas de ataque de comandantes se muestran ocultas. */
export function isCommanderAttackCardHidden(card, unawareMonsters) {
  return Boolean(unawareMonsters?.active)
    && unawareMonsters?.face !== 'aware'
    && isCommanderAttackCard(card);
}

/** La Incursión Atroz no se activa mientras el modo sea Distraído. */
export function shouldSkipAtrozTurn(card, unawareMonsters) {
  return Boolean(unawareMonsters?.active)
    && unawareMonsters?.face !== 'aware'
    && card?.tipo === 'incursion'
    && card?.id === ATROZ_INCURSION_ID;
}

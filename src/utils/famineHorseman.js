export const FAMINE_HORSEMAN_IDS = [
  'famine_horsemen',
  'famine_horsemen_final',
  'famine_horsemen_rematch',
];

export const VENTAJA_ESTADO_ID = 'ventaja';
export const HAMBRE_BONUS_RUNE_ID = 'runa_apocalipsis_guarida_hambre';
export const FAMINE_HUNGER_BONUS_EXEMPT_CARD_ID = 'boss_45';

export function isFamineHorsemanEnemy(enemy) {
  return Boolean(enemy && FAMINE_HORSEMAN_IDS.includes(enemy.id));
}

export function hasFamineHorseman(placedEnemies = []) {
  return (placedEnemies || []).some((entry) => isFamineHorsemanEnemy(entry?.enemy));
}

export function isInjuredFamineHorseman(enemy) {
  return enemy?.id === 'famine_horsemen';
}

export function hasInjuredFamineHorseman(placedEnemies = []) {
  return (placedEnemies || []).some((entry) => isInjuredFamineHorseman(entry?.enemy));
}

export function getFamineHorsemanDeckId(enemyId) {
  return FAMINE_HORSEMAN_IDS.includes(enemyId) ? 'famine_horsemen' : enemyId;
}

export function hasVentajaStatus(campRecord) {
  return Boolean(campRecord?.estadosCompartidos?.includes(VENTAJA_ESTADO_ID));
}

export function getFamineHungerDamageBonus(placedRunes = []) {
  return (placedRunes || []).reduce((total, entry) => {
    const rune = entry?.rune;
    if (rune?.id !== HAMBRE_BONUS_RUNE_ID) return total;
    return total + Math.max(0, Number(rune.hungerDamageBonus) || 0);
  }, 0);
}

export function appliesFamineHungerDamageBonus(card) {
  return Boolean(
    card
    && card.idJefe === 'famine_horsemen'
    && card.id !== FAMINE_HUNGER_BONUS_EXEMPT_CARD_ID,
  );
}

export function getFamineHungerDamageBonusForCard(card, placedRunes = []) {
  if (!appliesFamineHungerDamageBonus(card)) return 0;
  return getFamineHungerDamageBonus(placedRunes);
}

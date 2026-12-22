export const FAMINE_HORSEMAN_IDS = [
  'famine_horsemen',
  'famine_horsemen_final',
  'famine_horsemen_rematch',
];

export const VENTAJA_ESTADO_ID = 'ventaja';

export function isFamineHorsemanEnemy(enemy) {
  return Boolean(enemy && FAMINE_HORSEMAN_IDS.includes(enemy.id));
}

export function hasFamineHorseman(placedEnemies = []) {
  return (placedEnemies || []).some((entry) => isFamineHorsemanEnemy(entry?.enemy));
}

export function getFamineHorsemanDeckId(enemyId) {
  return FAMINE_HORSEMAN_IDS.includes(enemyId) ? 'famine_horsemen' : enemyId;
}

export function hasVentajaStatus(campRecord) {
  return Boolean(campRecord?.estadosCompartidos?.includes(VENTAJA_ESTADO_ID));
}

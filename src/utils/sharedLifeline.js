export function getSharedLifelineUuids(sharedLifeline) {
  return Array.isArray(sharedLifeline?.enemyUuids) ? sharedLifeline.enemyUuids : [];
}

export function isSharedLifelineMarked(uuid, sharedLifeline) {
  if (!sharedLifeline?.active || !uuid) return false;
  return getSharedLifelineUuids(sharedLifeline).includes(uuid);
}

export function getMarkedSharedLifelineEntries(placedEnemies, sharedLifeline) {
  if (!sharedLifeline?.active || !Array.isArray(placedEnemies)) return [];
  const marked = new Set(getSharedLifelineUuids(sharedLifeline));
  return placedEnemies.filter((entry) => marked.has(entry?.enemy?.uuid));
}

/** True while at least one other marked enemy on the track still has Health. */
export function hasOtherLivingSharedLifelineEnemy(enemyUuid, placedEnemies, sharedLifeline) {
  return getMarkedSharedLifelineEntries(placedEnemies, sharedLifeline).some(
    (entry) => entry.enemy.uuid !== enemyUuid && Number(entry.enemy.vida) > 0,
  );
}

/** True when there are marked enemies on the track and every one of them is at 0 Health. */
export function areAllMarkedSharedLifelineEnemiesAtZero(placedEnemies, sharedLifeline) {
  const marked = getMarkedSharedLifelineEntries(placedEnemies, sharedLifeline);
  return marked.length > 0 && marked.every((entry) => Number(entry.enemy.vida) <= 0);
}

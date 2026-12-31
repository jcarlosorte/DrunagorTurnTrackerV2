import { expect, test } from '@playwright/test';
import {
  buildEnemyState,
  buildSeed,
  openTracker,
  readStorage,
  seedStorage,
} from './helpers';

const MANUAL_MODAL = 'Seleccionar enemigo manualmente';
const PAIR_IDS = ['hero_lorennor', 'hero_uldannor'];

const baseSeed = buildSeed({
  mainBox: JSON.stringify('apocalypse'),
  expansions: JSON.stringify(['base', 'apocalypse_adventures']),
});

async function addLorennorAndConfirmPc(page) {
  await page.getByRole('button', { name: 'Enemigos', exact: true }).first().click();
  await page.locator('#track-menu-enemies button', { hasText: 'Escenario' }).last().click();
  const dialog = page.getByRole('dialog', { name: MANUAL_MODAL });
  await dialog.locator('#manual-enemy-search').fill('Lorennor');
  await expect(dialog.getByText('Héroe Lorennor', { exact: true })).toBeVisible();
  await dialog.getByRole('button', { name: 'Añadir · Comandante' }).click();
  const pc = page.getByRole('dialog', { name: 'PC' });
  await expect(pc).toBeVisible();
  await pc.getByLabel('PC', { exact: true }).fill('1');
  await pc.getByRole('button', { name: 'Confirmar' }).click();
  await expect(pc).toHaveCount(0);
  const closeMenu = page.getByTestId('close-menu');
  if (await closeMenu.isVisible()) await closeMenu.click();
  await expect.poll(async () => page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('initEnemiesState') || '{}');
    const ids = (state.placedEnemies || []).map((entry) => entry.enemy.id);
    return ids.filter((id) => id === 'hero_lorennor').length === 1
      && ids.filter((id) => id === 'hero_uldannor').length === 1;
  })).toBe(true);
}

async function readPlacedEnemies(page) {
  const state = await readStorage(page, 'initEnemiesState');
  return state?.placedEnemies || [];
}

function expectAttackOwnerByPosition(attacks, placed) {
  const ownerById = Object.fromEntries(
    placed.filter((entry) => PAIR_IDS.includes(entry.enemy.id))
      .map((entry) => [entry.enemy.id, entry.enemy.uuid]),
  );
  for (const attack of attacks) {
    const ownerId = attack.enemy.runePosition === 'arriba' ? 'hero_lorennor' : 'hero_uldannor';
    expect(attack.enemy.sourceEnemyUUID).toBe(ownerById[ownerId]);
  }
}

test.describe('Hermanos Lorennor y Uldannor', () => {
  test('se invocan juntos, comparten baraja y activan el Hilo de Vida Compartido', async ({ page }) => {
    await seedStorage(page, baseSeed);
    await openTracker(page);
    await addLorennorAndConfirmPc(page);

    const placed = await readPlacedEnemies(page);
    const lorennor = placed.find((entry) => entry.enemy.id === 'hero_lorennor');
    const uldannor = placed.find((entry) => entry.enemy.id === 'hero_uldannor');
    expect(lorennor).toBeTruthy();
    expect(uldannor).toBeTruthy();
    expect(lorennor.enemy.vidaMax).toBe(20);
    expect(uldannor.enemy.vidaMax).toBe(20);
    expect(lorennor.enemy.commanderDeckOrigin).toHaveLength(10);
    expect(lorennor.enemy.commanderDeck).toHaveLength(9);
    expect(lorennor.enemy.commanderDeck).toEqual(uldannor.enemy.commanderDeck);
    expect(lorennor.enemy.commanderDeckOrigin).toEqual(uldannor.enemy.commanderDeckOrigin);

    const attacks = placed.filter((entry) => (
      entry.enemy.tipo === 'especial'
      && [lorennor.enemy.uuid, uldannor.enemy.uuid].includes(entry.enemy.sourceEnemyUUID)
    ));
    expect(attacks).toHaveLength(1);
    expectAttackOwnerByPosition(attacks, placed);

    await expect.poll(async () => {
      const gameState = await readStorage(page, 'gameState');
      return Boolean(gameState?.sharedLifeline?.active);
    }).toBe(true);
    const gameState = await readStorage(page, 'gameState');
    expect(gameState.sharedLifeline.enemyUuids).toEqual(expect.arrayContaining([
      lorennor.enemy.uuid,
      uldannor.enemy.uuid,
    ]));
  });

  test('la baraja compartida se actualiza en los dos Hermanos al robar', async ({ page }) => {
    await seedStorage(page, baseSeed);
    await openTracker(page);
    await addLorennorAndConfirmPc(page);

    const placed = await readPlacedEnemies(page);
    const lorennor = placed.find((entry) => entry.enemy.id === 'hero_lorennor');
    await page.locator(`[data-enemy-card="${lorennor.enemy.uuid}"]`).click();
    await expect(page.getByTestId('commander-deck-panel')).toBeVisible();
    await expect(page.getByTestId('commander-deck-remaining')).toHaveText('9');
    await page.getByTestId('commander-deck-draw').click();
    await expect(page.getByTestId('commander-deck-remaining')).toHaveText('8');

    const after = await readPlacedEnemies(page);
    const lorennorAfter = after.find((entry) => entry.enemy.id === 'hero_lorennor');
    const uldannorAfter = after.find((entry) => entry.enemy.id === 'hero_uldannor');
    expect(lorennorAfter.enemy.commanderDeck).toHaveLength(8);
    expect(uldannorAfter.enemy.commanderDeck).toHaveLength(8);
    expect(lorennorAfter.enemy.commanderDeck).toEqual(uldannorAfter.enemy.commanderDeck);

    const attacks = after.filter((entry) => (
      entry.enemy.tipo === 'especial'
      && [lorennorAfter.enemy.uuid, uldannorAfter.enemy.uuid].includes(entry.enemy.sourceEnemyUUID)
    ));
    expect(attacks).toHaveLength(2);
    expectAttackOwnerByPosition(attacks, after);
  });

  test('los Hermanos se integran en un Hilo de Vida Compartido ya activo', async ({ page }) => {
    const enemyState = buildEnemyState();
    const existingUuid = JSON.parse(enemyState).placedEnemies[0].enemy.uuid;
    await seedStorage(page, {
      ...baseSeed,
      initEnemiesState: enemyState,
      gameState: JSON.stringify({
        sharedLifeline: {
          active: true,
          enemyUuids: [existingUuid],
        },
      }),
    }, { keepGameState: true });
    await openTracker(page);
    await addLorennorAndConfirmPc(page);

    await expect.poll(async () => {
      const gameState = await readStorage(page, 'gameState');
      const placed = await readPlacedEnemies(page);
      const pairUuids = placed
        .filter((entry) => PAIR_IDS.includes(entry.enemy.id))
        .map((entry) => entry.enemy.uuid);
      const marked = gameState?.sharedLifeline?.enemyUuids || [];
      return pairUuids.length === 2
        && pairUuids.every((uuid) => marked.includes(uuid))
        && marked.includes(existingUuid);
    }).toBe(true);
  });
});

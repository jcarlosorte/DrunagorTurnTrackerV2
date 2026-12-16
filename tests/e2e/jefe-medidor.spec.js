import { expect, test } from '@playwright/test';
import { answerBossTrackPrompt, buildEnemyState, buildSeed, openTracker, seedStorage } from './helpers';

async function openBossSelector(page, search) {
  const menu = page.locator('#track-menu-enemies');
  if (!(await menu.isVisible())) {
    await page.getByRole('button', { name: 'Enemigos', exact: true }).first().click();
  }
  await menu.getByRole('button', { name: 'Jefe', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Seleccionar enemigo manualmente' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('searchbox').fill(search);
  return dialog;
}

test('añadir un Jefe manualmente permite conservar o limpiar el medidor de enemigos', async ({ page }) => {
  await seedStorage(page, buildSeed({
    expansions: JSON.stringify(['base', 'apocalypse_adventures']),
    initEnemiesState: buildEnemyState(),
  }));
  await openTracker(page);

  const dialog = await openBossSelector(page, 'Jinete de la Peste - Encuentro Inicial');
  await dialog.locator('.state-chip').filter({ hasText: 'Jinete de la Peste - Encuentro Inicial' })
    .getByRole('button', { name: /^Añadir$|^Add$/ }).click();

  const trackPrompt = page.getByRole('dialog').filter({ hasText: 'Medidor de Iniciativa de Enemigos' });
  await expect(trackPrompt).toBeVisible();
  await expect(trackPrompt.getByRole('button', { name: 'Limpiar', exact: true })).toBeVisible();
  await answerBossTrackPrompt(page, 'keep');

  await expect.poll(async () => {
    const state = await page.evaluate(() => JSON.parse(localStorage.getItem('initEnemiesState')));
    const placed = state.placedEnemies || [];
    return {
      previousEnemy: placed.some((entry) => entry.enemy.id === 'skeleton_archer'),
      boss: placed.some((entry) => entry.enemy.id === 'plague_horsemen'),
    };
  }).toEqual({ previousEnemy: true, boss: true });

  const rematchDialog = await openBossSelector(page, 'La Revancha');
  await rematchDialog.locator('.state-chip').filter({ hasText: 'La Revancha' })
    .getByRole('button', { name: /^Añadir$|^Add$/ }).click();
  const clearPrompt = page.getByRole('dialog').filter({ hasText: 'Medidor de Iniciativa de Enemigos' });
  await expect(clearPrompt).toBeVisible();
  await answerBossTrackPrompt(page, 'clear');

  await expect.poll(async () => {
    const state = await page.evaluate(() => JSON.parse(localStorage.getItem('initEnemiesState')));
    return (state.placedEnemies || [])
      .map((entry) => entry.enemy.id)
      .filter((id) => !/^boss_\d+$/.test(id));
  }).toEqual(['famine_horsemen_rematch']);
});

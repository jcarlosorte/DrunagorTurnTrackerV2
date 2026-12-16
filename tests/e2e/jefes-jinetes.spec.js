import { expect, test } from '@playwright/test';
import { answerBossTrackPrompt, buildSeed, openTracker, seedStorage } from './helpers';

const HORSEMEN_BOSSES = [
  'Jinete de la Guerra - Encuentro Inicial',
  'Jinete de la Guerra - Encuentro Final',
  'Jinete de la Muerte - Encuentro Final',
  'Jinete de la Peste - Encuentro Inicial',
  'Jinete de la Peste - Encuentro Final',
  'Jinete del Hambre - Encuentro Inicial',
  'Jinete del Hambre - Encuentro Final',
  'Jinete del Hambre - La Revancha',
];

async function openBossDialog(page) {
  await seedStorage(page, buildSeed({
    expansions: JSON.stringify(['base', 'apocalypse_adventures']),
  }));
  await openTracker(page);

  await page.getByRole('button', { name: 'Enemigos', exact: true }).first().click();
  await page.locator('#track-menu-enemies').getByRole('button', { name: 'Jefe', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Seleccionar enemigo manualmente' });
  await expect(dialog).toBeVisible();
  return dialog;
}

test('el selector de Jefe muestra todos los jinetes actualizados', async ({ page }) => {
  const dialog = await openBossDialog(page);
  await dialog.getByRole('searchbox').fill('Jinete');

  for (const name of HORSEMEN_BOSSES) {
    await expect(
      dialog.locator('.state-chip').filter({ hasText: name }),
      name,
    ).toBeVisible();
  }
  await expect(dialog.locator('.state-chip')).toHaveCount(HORSEMEN_BOSSES.length);
});

test('el Jinete de la Muerte del Encuentro Final pide trauma y maldición', async ({ page }) => {
  const dialog = await openBossDialog(page);
  await dialog.getByRole('searchbox').fill('Jinete de la Muerte');
  const finalCard = dialog.locator('.state-chip').filter({
    hasText: 'Jinete de la Muerte - Encuentro Final',
  });
  await finalCard.getByRole('button', { name: /^Añadir$|^Add$/ }).click();
  await answerBossTrackPrompt(page, 'keep');

  for (const label of ['Cubos de trauma', 'Cubos de maldición']) {
    const prompt = page.getByRole('dialog').filter({ hasText: label });
    await expect(prompt).toBeVisible();
    await prompt.locator('input').fill('0');
    await prompt.getByRole('button', { name: /Aceptar|Accept/ }).click();
  }

  await expect.poll(async () => {
    const state = await page.evaluate(() => JSON.parse(localStorage.getItem('initEnemiesState')));
    const boss = (state.placedEnemies || []).find((entry) => entry.enemy.id === 'death_horsemen_final');
    return { vida: boss?.enemy.vida, vidaMax: boss?.enemy.vidaMax };
  }).toEqual({ vida: 100, vidaMax: 100 });
});

test('la Revancha del Hambre no pide cubos de trauma o maldición', async ({ page }) => {
  const dialog = await openBossDialog(page);
  await dialog.getByRole('searchbox').fill('La Revancha');
  const rematchCard = dialog.locator('.state-chip').filter({
    hasText: 'Jinete del Hambre - La Revancha',
  });
  await rematchCard.getByRole('button', { name: /^Añadir$|^Add$/ }).click();
  await answerBossTrackPrompt(page, 'keep');

  await expect.poll(async () => {
    const state = await page.evaluate(() => JSON.parse(localStorage.getItem('initEnemiesState')));
    const boss = (state.placedEnemies || []).find((entry) => entry.enemy.id === 'famine_horsemen_rematch');
    return { vida: boss?.enemy.vida, vidaMax: boss?.enemy.vidaMax };
  }).toEqual({ vida: 45, vidaMax: 45 });
  await expect(page.getByRole('dialog').filter({ hasText: 'Cubos de trauma' })).toHaveCount(0);
});

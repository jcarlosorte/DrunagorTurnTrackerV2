import { expect, test } from '@playwright/test';
import { answerBossTrackPrompt, buildSeed, openTracker, seedStorage } from './helpers';

test('la ficha de jefe permite ajustar la vida con ±10', async ({ page }) => {
  await seedStorage(page, buildSeed({
    expansions: JSON.stringify(['base', 'infernal_desert']),
  }));
  await openTracker(page);

  await page.getByRole('button', { name: 'Enemigos', exact: true }).first().click();
  await page.locator('#track-menu-enemies button', { hasText: 'Jefe' }).last().click();
  const dialog = page.getByRole('dialog', { name: 'Seleccionar enemigo manualmente' });
  await dialog.getByRole('searchbox').fill('Wermunggdir');
  await dialog.getByRole('button', { name: /^Añadir$|^Add$/ }).first().click();
  await answerBossTrackPrompt(page, 'keep');

  for (const [label, value] of [['Cubos de trauma', '0'], ['Cubos de maldición', '0']]) {
    const prompt = page.getByRole('dialog').filter({ hasText: label });
    await prompt.locator('input').fill(value);
    await prompt.getByRole('button', { name: 'Aceptar' }).click();
  }

  await page.getByRole('button', { name: 'Cerrar', exact: true }).last().click();
  await page.locator('button.boss-banner__card').click();

  const modal = page.getByRole('dialog').filter({ hasText: 'Wermunggdir' });
  await expect(modal.getByRole('button', { name: 'Vida −10' })).toBeVisible();
  await expect(modal.getByRole('button', { name: 'Vida +10' })).toBeVisible();

  await modal.getByRole('button', { name: 'Vida −10' }).click();
  await expect(modal).toContainText('20 / 30');
  await modal.getByRole('button', { name: 'Vida +10' }).click();
  await expect(modal).toContainText('30 / 30');
});

import { expect, test } from '@playwright/test';
import { buildSeed, openTracker, seedStorage } from './helpers';

async function openEnemyMenu(page) {
  await page.getByRole('button', { name: 'Enemigos', exact: true }).first().click();
}

test.describe('Puerta con Rejas', () => {
  test('se añade, gestiona su vida, persiste y se elimina', async ({ page }) => {
    await seedStorage(page, buildSeed({
      mainBox: JSON.stringify('awakenings'),
      expansions: JSON.stringify(['base', 'apocalypse_awakenings']),
    }));
    await openTracker(page);
    await openEnemyMenu(page);

    await expect(page.getByTestId('special-enemies')).toBeVisible();
    await page.getByTestId('add-barred-door').click();
    const panel = page.getByTestId('barred-door-panel');
    await expect(panel).toBeVisible();
    await expect(panel.getByTestId('barred-door-health')).toHaveText('6 / 6');
    await expect(panel.getByText('Inmune a todos los estados alterados')).toBeVisible();

    await panel.getByRole('button', { name: '-5', exact: true }).click();
    await expect(panel.getByTestId('barred-door-health')).toHaveText('1 / 6');
    await panel.getByRole('button', { name: '+5', exact: true }).click();
    await expect(panel.getByTestId('barred-door-health')).toHaveText('6 / 6');
    await panel.getByRole('button', { name: '-1', exact: true }).click();
    await expect(panel.getByTestId('barred-door-health')).toHaveText('5 / 6');

    await page.reload();
    await expect(page.getByTestId('barred-door-health')).toHaveText('5 / 6');
    await page.getByRole('button', { name: 'Eliminar puerta' }).click();
    await expect(page.getByTestId('barred-door-panel')).toHaveCount(0);
  });

  test('solo aparece en Despertar con su expansión', async ({ page }) => {
    await seedStorage(page, buildSeed());
    await openTracker(page);
    await openEnemyMenu(page);
    await expect(page.getByTestId('add-barred-door')).toHaveCount(0);
  });
});

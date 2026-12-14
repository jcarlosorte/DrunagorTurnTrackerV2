import { expect, test } from '@playwright/test';
import { buildSeed, openTracker, seedStorage } from './helpers';

test.describe('Jinete de la Plaga', () => {
  test('invoca su mazo y gestiona los Nodos de Oscuridad', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    const seed = buildSeed({
      expansions: JSON.stringify(['base', 'apocalypse_adventures']),
    });
    seed.gameState = JSON.stringify({
      usedTiles: ['naranja', 'verde', 'azul', 'rojo', 'gris'].flatMap((runa, colorIndex) => (
        [0, 1].map((index) => ({ uuid: `node-${colorIndex}-${index}`, runa }))
      )),
      runes: { naranja: 2, verde: 2, azul: 2, rojo: 2, gris: 2 },
    });
    await seedStorage(page, seed, { keepGameState: true });
    await openTracker(page);

    await page.getByRole('button', { name: 'Enemigos', exact: true }).first().click();
    await page.locator('#track-menu-enemies').getByRole('button', { name: 'Jefe', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Seleccionar enemigo manualmente' });
    await dialog.getByRole('searchbox').fill('Jinete');
    const addButton = dialog.locator('.state-chip').filter({ hasText: 'Jinetes de la Plaga' })
      .getByRole('button', { name: /^Añadir$|^Add$/ })
      .first();
    await expect(addButton).toBeVisible();
    await addButton.click();

    const prompts = page.getByRole('dialog').filter({ hasText: /Cubos de trauma|Trauma cubes/ });
    for (const prompt of await prompts.all()) {
      await prompt.locator('input').fill('0');
      await prompt.getByRole('button', { name: /Aceptar|Accept/ }).click();
    }
    await page.getByRole('button', { name: 'Cerrar', exact: true }).last().click();
    await page.locator('button.boss-banner__card').first().click();

    await expect(page.getByTestId('commander-deck-panel')).toBeVisible();
    await expect(page.getByTestId('plague-node-actions')).toBeVisible();
    await page.getByTestId('plague-link-node').click();
    await expect(page.getByTestId('plague-node-select')).toBeVisible();
    await page.getByTestId('plague-absorb-node').click();
    await expect(page.getByTestId('plague-node-select')).toHaveCount(0);
  });
});

import { test, expect } from '@playwright/test';
import { buildEnemyState, buildSeed, openTracker, seedStorage } from './helpers';

const seed = buildSeed({
  mainBox: JSON.stringify('apocalypse'),
  expansions: JSON.stringify(['base', 'apocalypse_adventures']),
  initEnemiesState: buildEnemyState({ inmunidad: ['VENENO_I'] }),
});

async function openEnemy(page) {
  await page.getByRole('button', { name: /Arquero Esqueleto/ }).first().click();
  return page.getByRole('dialog').first();
}

test.describe('Nube Letal', () => {
  test('activa el aviso, anula la inmunidad al veneno y persiste', async ({ page }) => {
    await seedStorage(page, seed);
    await openTracker(page);

    let modal = await openEnemy(page);
    await expect(modal.getByTestId('enemy-immunity-VENENO_I')).toBeVisible();
    await modal.getByRole('button', { name: 'Cerrar' }).last().click();

    await page.getByRole('button', { name: 'Eventos' }).click();
    const event = page.getByTestId('death-cloud-event');
    await expect(event).toBeVisible();
    await event.getByRole('button', { name: 'Activar Nube Letal' }).click();
    await expect(page.getByTestId('death-cloud-notice')).toBeVisible();

    await page.getByRole('button', { name: 'Eventos' }).click();
    modal = await openEnemy(page);
    await expect(modal.getByTestId('enemy-immunity-VENENO_I')).toHaveCount(0);
    await modal.getByRole('button', { name: 'Cerrar' }).last().click();

    await page.reload();
    await expect(page.getByTestId('death-cloud-notice')).toBeVisible();

    modal = await openEnemy(page);
    await expect(modal.getByTestId('enemy-immunity-VENENO_I')).toHaveCount(0);
  });
});

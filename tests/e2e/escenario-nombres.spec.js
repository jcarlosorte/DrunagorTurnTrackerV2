import { expect, test } from '@playwright/test';
import { buildSeed, openTracker, seedStorage } from './helpers';

test.describe('Nombres de las variantes Executioner', () => {
  test('usa la traducción por id en el selector manual de escenario', async ({ page }) => {
    await seedStorage(page, buildSeed());
    await openTracker(page);
    await page.getByRole('button', { name: 'Enemigos', exact: true }).first().click();
    await page.locator('#track-menu-enemies button', { hasText: 'Escenario' }).last().click();

    const dialog = page.getByRole('dialog', { name: 'Seleccionar enemigo manualmente' });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('searchbox').fill('executioner');

    await expect(dialog.getByText('Aparición Errante', { exact: true })).toBeVisible();
    await expect(dialog.getByText('Verdugo Funesto', { exact: true })).toBeVisible();
    await expect(dialog.getByText('executioner_scenario1', { exact: true })).toHaveCount(0);
    await expect(dialog.getByText('executioner_scenario2', { exact: true })).toHaveCount(0);
  });

  test('muestra el monstruo base y lo excluye del enemigo aleatorio', async ({ page }) => {
    await seedStorage(page, buildSeed());
    await openTracker(page);

    await page.getByRole('button', { name: 'Escenario', exact: true }).click();
    await page.getByTestId('scenario-monster-executioner_scenario2').click();
    const base = page.getByTestId('scenario-base-monster');
    await expect(base).toBeVisible();
    await expect(base).toContainText('Verdugo');
    await expect(base).toContainText('no se invocará');

    await page.getByRole('button', { name: 'Enemigos', exact: true }).first().click();
    const random = page.getByTestId('random-enemies');
    await random.getByText('Ver enemigos incluidos').click();
    const ids = await random.getByTestId('random-pool-list').getAttribute('data-enemy-ids');
    expect(ids.split(' ')).not.toContain('executioner');
  });
});

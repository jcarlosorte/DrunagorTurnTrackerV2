import { expect, test } from '@playwright/test';
import { buildSeed, openTracker, seedStorage } from './helpers';

const seed = buildSeed({
  mainBox: JSON.stringify('apocalypse'),
  expansions: JSON.stringify(['base', 'apocalypse_adventures']),
});

const SCENARIO_IDS = [
  'hellscar_dunedancer', 'umbral_condottieri', 'mindless_reaver',
  'garothian_marksman', 'garothian_revenant', 'plague_carrier',
  'ravenous_stalker',
];

test.describe('Nuevos enemigos de Apocalipsis', () => {
  test.beforeEach(async ({ page }) => {
    await seedStorage(page, seed);
    await openTracker(page);
  });

  test('los monstruos de escenario aparecen con su nombre traducido', async ({ page }) => {
    await page.getByRole('button', { name: 'Escenario', exact: true }).first().click();
    const panel = page.locator('#track-menu-scenario');
    await expect(panel.getByTestId('scenario-monster-hellscar_dunedancer')).toBeVisible();
    await expect(panel.getByTestId('scenario-monster-hellscar_dunedancer')).toHaveAttribute('aria-label', 'Surcadora Avernal');
    await expect(panel.getByTestId('scenario-monster-ravenous_stalker')).toHaveAttribute('aria-label', 'Acechador Voraz');
    const cards = panel.locator('[data-testid^="scenario-monster-"]');
    await expect(cards).toHaveCount(7);
    for (const id of SCENARIO_IDS) {
      await expect(panel.getByTestId(`scenario-monster-${id}`)).toBeVisible();
    }
  });

  test('los comandantes nuevos se pueden buscar en el selector manual', async ({ page }) => {
    await page.getByRole('button', { name: 'Enemigos', exact: true }).first().click();
    await page.locator('#track-menu-enemies button', { hasText: 'Escenario' }).last().click();
    const dialog = page.getByRole('dialog', { name: 'Seleccionar enemigo manualmente' });
    await dialog.locator('#manual-enemy-search').fill('Lorennor');
    await expect(dialog.getByText('Héroe Lorennor', { exact: true })).toBeVisible();
    await dialog.getByRole('button', { name: 'Añadir · Comandante' }).click();
    const pcDialog = page.getByRole('dialog', { name: 'Introduce el valor de PC' });
    await pcDialog.getByLabel('PC', { exact: true }).fill('1');
    await pcDialog.getByRole('button', { name: 'Confirmar' }).click();
    await expect(page.getByRole('dialog', { name: 'Seleccionar enemigo manualmente' })).toHaveCount(0);
    await expect.poll(async () => page.evaluate(() => {
      const state = JSON.parse(localStorage.getItem('initEnemiesState') || '{}');
      const ids = (state.placedEnemies || []).map((entry) => entry.enemy.id);
      return ids.filter((id) => id === 'hero_lorennor').length === 1
        && ids.filter((id) => id === 'hero_uldannor').length === 1;
    })).toBe(true);
  });

  test('avisa de que la Abominación Voraz es la evolución del Devorador Inestable', async ({ page }) => {
    await page.getByRole('button', { name: 'Enemigos', exact: true }).first().click();
    await page.locator('#track-menu-enemies button', { hasText: 'Escenario' }).last().click();
    const dialog = page.getByRole('dialog', { name: 'Seleccionar enemigo manualmente' });
    const search = dialog.locator('#manual-enemy-search');

    await search.fill('Abominación');
    await expect(dialog.getByTestId('manual-ravenous-abomination-hint')).toBeVisible();
    await expect(dialog.getByTestId('manual-ravenous-abomination-hint')).toContainText('Devorador Inestable');
    await expect(dialog.getByTestId('manual-ravenous-abomination-hint')).toContainText('Cambiar fase');

    await search.fill('Devorador Inestable');
    await expect(dialog.getByTestId('manual-ravenous-abomination-hint')).toHaveCount(0);
  });
});

import { expect, test } from '@playwright/test';
import { buildSeed, openTracker, seedStorage } from './helpers';

const expansionSeed = buildSeed({
  expansions: JSON.stringify(['base', 'dark_world', 'undead_dragon', 'luccanor']),
});

test.describe('Auras y estados de expansión', () => {
  test('agrupa y permite elegir las auras y estados de las expansiones activas', async ({ page }) => {
    await seedStorage(page, expansionSeed);
    await openTracker(page);
    await page.locator('[role="button"][aria-label*="Vorn"]').first().click({ force: true });
    const dialog = page.locator('[role="dialog"]');

    const aura = dialog.getByTestId('hero-aura-section');
    await aura.getByTestId('hero-aura-add').click();
    await expect(aura.getByText('El Mundo Sombrío', { exact: true })).toBeVisible();
    await expect(aura.getByTestId('hero-aura-option-determinacion')).toHaveCount(1);
    await aura.getByTestId('hero-aura-option-determinacion').click();
    await expect(aura.getByTestId('hero-aura-current-determinacion')).toContainText('Determinación');

    const status = dialog.getByTestId('hero-status-section');
    await status.getByTestId('hero-status-add').click();
    await expect(status.getByText('El Mundo Sombrío', { exact: true })).toBeVisible();
    await expect(status.getByText('El Ascenso del Dragón No Muerto', { exact: true })).toBeVisible();
    await expect(status.getByText('La Ruina de Luccanor', { exact: true })).toBeVisible();
    for (const id of ['llamas_azules', 'proteccion_de_la_ciudadela', 'ruido']) {
      await expect(status.getByTestId(`hero-status-option-${id}`)).toHaveCount(1);
    }
    await status.getByTestId('hero-status-option-llamas_azules').click();
    await expect(status.getByTestId('hero-status-current-llamas_azules')).toContainText('Llamas azules');

    await expect.poll(async () => page.evaluate(() => {
      const extras = JSON.parse(localStorage.getItem('heroExtras') || '{}');
      return {
        auras: extras.vorn?.auras,
        estados: extras.vorn?.estados?.map((entry) => entry?.id || entry),
      };
    })).toEqual({
      auras: ['determinacion'],
      estados: ['llamas_azules'],
    });
  });

  test('mantiene oculto el contenido de expansiones no activas', async ({ page }) => {
    await seedStorage(page, buildSeed());
    await openTracker(page);
    await page.locator('[role="button"][aria-label*="Vorn"]').first().click({ force: true });
    const dialog = page.locator('[role="dialog"]');

    const aura = dialog.getByTestId('hero-aura-section');
    await aura.getByTestId('hero-aura-add').click();
    await expect(aura.getByTestId('hero-aura-option-determinacion')).toHaveCount(0);
    await expect(aura.getByText('El Mundo Sombrío', { exact: true })).toHaveCount(0);

    const status = dialog.getByTestId('hero-status-section');
    await status.getByTestId('hero-status-add').click();
    await expect(status.getByTestId('hero-status-option-llamas_azules')).toHaveCount(0);
    await expect(status.getByTestId('hero-status-option-proteccion_de_la_ciudadela')).toHaveCount(0);
    await expect(status.getByTestId('hero-status-option-ruido')).toHaveCount(0);
  });
});

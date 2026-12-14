import { test, expect } from '@playwright/test';
import { buildSeed, openTracker, seedStorage } from './helpers';

test.describe('Bloqueo (Body Block)', () => {
  test.beforeEach(async ({ page }) => {
    await seedStorage(page, buildSeed({
      mainBox: JSON.stringify('awakenings'),
      expansions: JSON.stringify(['base', 'apocalypse_awakenings']),
    }));
    await openTracker(page);
  });

  test('activa Guardia Esqueleto, permite otro escenario y bloquea Arqueros', async ({ page }) => {
    await page.getByRole('button', { name: 'Eventos', exact: true }).click();
    const event = page.getByTestId('body-block-event');
    await expect(event).toBeVisible();
    await event.getByRole('button', { name: 'Activar Bloqueo' }).click();
    await expect(event.getByRole('button', { name: 'Desactivar Bloqueo' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('body-block-notice')).toBeVisible();
    await expect(page.getByTestId('body-block-notice')).toContainText('Bloqueo');

    await page.getByRole('button', { name: 'Escenario', exact: true }).click();
    const guard = page.getByTestId('scenario-monster-skeleton_guard');
    await expect(guard).toHaveAttribute('aria-pressed', 'true');
    await page.getByTestId('scenario-monster-violent_bully').click();
    await expect(page.getByTestId('scenario-monster-violent_bully')).toHaveAttribute('aria-pressed', 'true');
    await expect(guard).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('body-block-guard-selected')).toContainText('Guardia Esqueleto');

    await page.getByRole('button', { name: 'Enemigos', exact: true }).first().click();
    await page.locator('#track-menu-enemies button', { hasText: 'Manual' }).last().click();
    const dialog = page.getByRole('dialog', { name: 'Seleccionar enemigo manualmente' });
    await dialog.locator('#manual-enemy-search').fill('Arquero');
    await expect(dialog.getByText('Sin resultados con los filtros actuales.')).toBeVisible();
  });

  test('al desactivar deja de forzar Guardia Esqueleto', async ({ page }) => {
    await page.getByRole('button', { name: 'Eventos', exact: true }).click();
    const event = page.getByTestId('body-block-event');
    await event.getByRole('button', { name: 'Activar Bloqueo' }).click();
    await event.getByRole('button', { name: 'Desactivar Bloqueo' }).click();

    await page.getByRole('button', { name: 'Escenario', exact: true }).click();
    await expect(page.getByTestId('scenario-monster-skeleton_guard')).toHaveAttribute('aria-pressed', 'false');
  });
});

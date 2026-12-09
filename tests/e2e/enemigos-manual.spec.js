import { expect, test } from '@playwright/test';
import { buildSeed, openTracker, seedStorage } from './helpers';

const MODAL = 'Seleccionar enemigo manualmente';

async function openManualSelector(page, label) {
  await page.getByRole('button', { name: 'Enemigos', exact: true }).first().click();
  await page.locator('#track-menu-enemies button', { hasText: label }).last().click();
  const dialog = page.getByRole('dialog', { name: MODAL });
  await expect(dialog).toBeVisible();
  return dialog;
}

test.describe('Selector manual de enemigos', () => {
  test.beforeEach(async ({ page }) => {
    await seedStorage(page, buildSeed());
    await openTracker(page);
  });

  test('el menú agrupa aleatorios en una fila, manuales en dos filas y reset centrado', async ({ page }) => {
    await page.getByRole('button', { name: 'Enemigos', exact: true }).first().click();
    const panel = page.locator('#track-menu-enemies');

    const randomBoxes = await panel.locator('[data-testid="random-enemies"] .grid.grid-cols-4 > button').evaluateAll((els) => els.map((el) => {
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y) };
    }));
    expect(randomBoxes).toHaveLength(4);
    expect(new Set(randomBoxes.map((box) => box.x)).size).toBe(4);
    expect(new Set(randomBoxes.map((box) => box.y)).size).toBe(1);

    const manualBoxes = await panel.locator('[data-testid="manual-enemies"] .grid > button').evaluateAll((els) => els.map((el) => {
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y) };
    }));
    expect(manualBoxes).toHaveLength(10);
    const rows = [...new Set(manualBoxes.map((box) => box.y))];
    expect(rows).toHaveLength(2);
    expect(manualBoxes.filter((box) => box.y === rows[0])).toHaveLength(5);
    expect(manualBoxes.filter((box) => box.y === rows[1])).toHaveLength(5);

    const centered = await panel.evaluate((el) => {
      const button = el.querySelector('[data-testid="reset-enemies"]').getBoundingClientRect();
      const rect = el.getBoundingClientRect();
      return Math.abs((button.x + button.width / 2) - (rect.x + rect.width / 2));
    });
    expect(centered).toBeLessThan(2);
  });

  test('el botón genérico abre el selector con solo búsqueda y campaña', async ({ page }) => {
    await page.getByRole('button', { name: 'Enemigos', exact: true }).first().click();
    await page.getByRole('button', { name: 'Añadir enemigo manual' }).click();

    const dialog = page.getByRole('dialog', { name: 'Seleccionar enemigo manualmente' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('group', { name: 'Color' })).toHaveCount(0);
    await expect(dialog.getByRole('group', { name: 'Categoría' })).toHaveCount(0);
    await expect(dialog.getByRole('group', { name: 'Campaña' }).getByRole('button', { name: 'Todas', exact: true }))
      .toHaveAttribute('aria-pressed', 'true');
  });

  test('abre el selector filtrado por el botón de acceso, sin facetas', async ({ page }) => {
    const dialog = await openManualSelector(page, 'Jefe');

    await expect(dialog.getByText('El Rey Redivivo: Primer Encuentro')).toBeVisible();
    await expect(dialog.getByText('Arquero Esqueleto', { exact: true })).toHaveCount(0);
    await expect(dialog.getByRole('group', { name: 'Color' })).toHaveCount(0);
    await expect(dialog.getByRole('group', { name: 'Categoría' })).toHaveCount(0);
  });

  test('combina búsqueda y campaña con contador', async ({ page }) => {
    const dialog = await openManualSelector(page, 'Blanco');
    const campaigns = dialog.getByRole('group', { name: 'Campaña' });
    const counter = dialog.locator('[role="status"]');

    await expect(counter).toHaveText(/^\d+ de \d+$/);
    await dialog.getByRole('searchbox').fill('esqueleto');
    await expect(dialog.getByText('Arquero Esqueleto', { exact: true }).first()).toBeVisible();

    await campaigns.getByRole('button', { name: /Juego Base|Core/ }).click();
    await expect(dialog.getByText('Arquero Esqueleto', { exact: true }).first()).toBeVisible();
    await expect(counter).toHaveText(/^[1-9]\d* de \d+$/);

    await dialog.getByRole('searchbox').fill('zzz');
    await expect(dialog.getByText('Sin resultados con los filtros actuales.')).toBeVisible();
    await expect(counter).toHaveText(/^0 de \d+$/);
  });

  test('muestra la categoría de comportamiento en cada fila', async ({ page }) => {
    await page.getByRole('button', { name: 'Enemigos', exact: true }).first().click();
    await page.getByRole('button', { name: 'Añadir enemigo manual' }).click();
    const dialog = page.getByRole('dialog', { name: MODAL });
    await expect(dialog).toBeVisible();

    await dialog.getByRole('searchbox').fill('encuentro final');
    const minionCard = dialog.locator('.state-chip').filter({ hasText: 'Arquero Esqueleto Encuentro Final' }).first();
    await expect(minionCard).toContainText('Esbirro');

    await dialog.getByRole('searchbox').fill('vampiro');
    const championCard = dialog.locator('.state-chip').filter({ hasText: 'Vampiro Sombrío' }).first();
    await expect(championCard).toBeVisible();
    const championCategory = championCard
      .getByTestId('manual-enemy-category')
      .filter({ hasText: 'Campeón' });
    await expect(championCategory).toHaveText('Campeón');
    await expect(championCategory).toHaveClass(/text-red-400/);
  });

  test('añade el enemigo filtrado y cierra el modal', async ({ page }) => {
    const dialog = await openManualSelector(page, 'Blanco');
    await dialog.getByRole('searchbox').fill('skeleton');
    await expect(dialog.getByText('Arquero Esqueleto', { exact: true }).first()).toBeVisible();

    const behaviorSelect = dialog.getByRole('combobox', { name: 'Comportamiento' }).first();
    await behaviorSelect.selectOption('estandar');
    await dialog.getByRole('button', { name: 'Añadir', exact: true }).first().click();
    await expect(page.getByRole('dialog', { name: MODAL })).toHaveCount(0);

    await expect.poll(async () => page.evaluate(() => {
      const state = JSON.parse(localStorage.getItem('initEnemiesState') || '{}');
      return (state.placedEnemies || []).some(
        (entry) => entry.enemy.id === 'skeleton_archer' && entry.enemy.comportamiento === 'estandar',
      );
    })).toBe(true);
  });

  test('añade un comportamiento aleatorio', async ({ page }) => {
    const dialog = await openManualSelector(page, 'Blanco');
    await dialog.getByRole('searchbox').fill('skeleton');
    await expect(dialog.getByText('Arquero Esqueleto', { exact: true }).first()).toBeVisible();

    const card = dialog.locator('.state-chip').filter({ hasText: 'Arquero Esqueleto' }).first();
    await card.getByRole('button', { name: 'Aleatorio' }).first().click();
    await expect(page.getByRole('dialog', { name: MODAL })).toHaveCount(0);

    await expect.poll(async () => page.evaluate(() => {
      const state = JSON.parse(localStorage.getItem('initEnemiesState') || '{}');
      return (state.placedEnemies || []).some((entry) => entry.enemy.id === 'skeleton_archer');
    })).toBe(true);
  });

  test('filtra los monstruos de escenario por tipo y colorea la categoría', async ({ page }) => {
    const dialog = await openManualSelector(page, 'Escenario');
    const types = dialog.getByRole('group', { name: 'Tipo' });

    await expect(types.getByRole('button', { name: 'Todos', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await types.getByRole('button', { name: 'Comandante', exact: true }).click();
    await expect(types.getByRole('button', { name: 'Comandante', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(dialog.locator('[data-category="comandante"]').first()).toHaveClass(/text-amber-200/);
    await expect(dialog.getByText('Manifestación de la Ira', { exact: true })).toHaveCount(0);

    await types.getByRole('button', { name: 'Escenario', exact: true }).click();
    await expect(dialog.getByText('Manifestación de la Ira', { exact: true })).toBeVisible();
    await expect(dialog.locator('[data-category="escenario"]').first()).toHaveClass(/text-red-200/);

    await types.getByRole('button', { name: 'Todos', exact: true }).click();
    await expect(types.getByRole('button', { name: 'Todos', exact: true })).toHaveAttribute('aria-pressed', 'true');
  });

  test('filtra por campaña y vuelve a todas', async ({ page }) => {
    const dialog = await openManualSelector(page, 'Blanco');
    const campaigns = dialog.getByRole('group', { name: 'Campaña' });

    await expect(campaigns.getByRole('button', { name: 'Todas' })).toHaveAttribute('aria-pressed', 'true');
    const coreCampaign = campaigns.getByRole('button', { name: /Juego Base|Core/ });
    await coreCampaign.click();
    await expect(coreCampaign).toHaveAttribute('aria-pressed', 'true');
    await expect(dialog.getByText('Arquero Esqueleto', { exact: true })).toBeVisible();

    await campaigns.getByRole('button', { name: 'Todas' }).click();
    await expect(campaigns.getByRole('button', { name: 'Todas' })).toHaveAttribute('aria-pressed', 'true');
  });
});

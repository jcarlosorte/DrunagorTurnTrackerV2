import { expect, test } from '@playwright/test';
import { ENEMY_RING_COLORS } from '../../src/data/enemyRings';
import { ENEMY_RING_COLORS_BIG } from '../../src/data/enemyRingsBig';
import { buildSeed, expandAllSceneGroups, openTracker, readStorage, seedStorage } from './helpers';

test('un enemigo grande conserva su tamaño y muestra la gestión de anillos grandes', async ({ page }) => {
  await seedStorage(page, buildSeed());
  await openTracker(page);

  await page.getByRole('button', { name: 'Enemigos', exact: true }).first().click();
  await page.getByTestId('manual-enemies').getByRole('button', { name: 'MN (Negro)' }).click();
  const dialog = page.getByRole('dialog', { name: 'Seleccionar enemigo manualmente' });
  await dialog.getByRole('searchbox').fill('caballero');
  await dialog.getByRole('combobox', { name: 'Comportamiento' }).first().selectOption('estandar');
  await dialog.getByRole('button', { name: 'Añadir', exact: true }).first().click();

  await expect.poll(async () => page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('initEnemiesState') || '{}');
    return (state.placedEnemies || []).find((entry) => entry.enemy.id === 'shadow_knight')?.enemy.size;
  })).toBe('grande');

  await page.getByTestId('manual-enemies').getByRole('button', { name: 'MB (Blanco)' }).click();
  const smallDialog = page.getByRole('dialog', { name: 'Seleccionar enemigo manualmente' });
  await smallDialog.getByRole('searchbox').fill('skeleton');
  await smallDialog.getByRole('combobox', { name: 'Comportamiento' }).first().selectOption('estandar');
  await smallDialog.getByRole('button', { name: 'Añadir', exact: true }).first().click();

  await page.getByTestId('close-menu').click();
  await page.locator('[data-enemy-card]').filter({ hasText: /Caballero|Shadow/ }).first().click();

  const ringPanel = page.getByRole('region', { name: 'Anillo del enemigo' });
  await expect(ringPanel).toBeVisible();
  await expect(ringPanel).toContainText('Grande');
  const toggle = ringPanel.getByTestId('enemy-ring-toggle');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(ringPanel.getByRole('button', { name: /^Cambiar a/ })).toHaveCount(0);

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(ringPanel.getByRole('button', { name: /^Cambiar a/ })).toHaveCount(3);
  await expect(ringPanel.getByRole('button', { name: /Cambiar a Naranja/ })).toHaveCount(0);
  await expect(ringPanel.getByRole('button', { name: 'Intercambiar anillo' })).toBeDisabled();
});

test('un enemigo de capítulo y otro del menú muestran el mismo anillo en el track y en la ficha', async ({ page }) => {
  await seedStorage(page, buildSeed({
    mainBox: JSON.stringify('core'),
    expansions: JSON.stringify(['base']),
  }));
  await openTracker(page);

  await page.getByRole('button', { name: 'Capítulos', exact: true }).click();
  await expandAllSceneGroups(page);
  await page.getByTestId('scene-base_chapter1').getByRole('button', { name: /Activar (capítulo|escena)/ }).click();
  await expect.poll(async () => {
    const state = await readStorage(page, 'initEnemiesState', {});
    return (state.placedEnemies || []).length;
  }).toBe(1);

  await page.getByRole('button', { name: 'Enemigos', exact: true }).click();
  const random = page.getByTestId('random-enemies');
  await random.getByRole('button', { name: 'MB (Blanco)' }).click();
  const categoryDialog = page.getByRole('dialog', { name: 'Selecciona una categoría' });
  await categoryDialog.getByRole('button', { name: 'Bisoño', exact: true }).click();
  await expect.poll(async () => {
    const state = await readStorage(page, 'initEnemiesState', {});
    return (state.placedEnemies || []).length;
  }).toBe(2);
  await page.getByTestId('close-menu').click();

  const state = await readStorage(page, 'initEnemiesState', {});
  const enemies = (state.placedEnemies || []).map((entry) => entry.enemy);
  for (const enemy of enemies) {
    const ringConfig = ENEMY_RING_COLORS.find((ring) => ring.id === enemy.ringColor)
      || ENEMY_RING_COLORS_BIG.find((ring) => ring.id === enemy.ringColor);
    expect(ringConfig, `Anillo desconocido: ${enemy.ringColor}`).toBeTruthy();

    const trackPortrait = page.locator(`[data-enemy-card="${enemy.uuid}"] .rounded-xl.border-2`).first();
    expect(await trackPortrait.getAttribute('class')).toContain(ringConfig.className);

    await page.locator(`[data-enemy-card="${enemy.uuid}"]`).click();
    const modalPortrait = page.getByTestId('enemy-main-grid').locator('.rounded-lg.border-2').first();
    expect(await modalPortrait.getAttribute('class')).toContain(ringConfig.className);

    const toggle = page.getByTestId('enemy-ring-toggle');
    const swatch = toggle.locator('span.rounded-full').first();
    expect(await swatch.getAttribute('class')).toContain(ringConfig.className);
    await expect(toggle).toContainText(ringConfig.name);
    await page.keyboard.press('Escape');
  }
});

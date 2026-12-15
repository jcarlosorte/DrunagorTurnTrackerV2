import { expect, test } from '@playwright/test';
import { buildHeroExtras, buildSeed, openTracker, readStorage, seedStorage } from './helpers';

test.describe('Aventura Secuencial en Apocalipsis', () => {
  test('conserva Inspiración y Fragmento de Alma al limpiar los estados', async ({ page }) => {
    const seed = buildSeed({
      mainBox: JSON.stringify('apocalypse'),
      expansions: JSON.stringify(['base', 'apocalypse_adventures']),
    });
    await seedStorage(page, {
      ...seed,
      heroExtras: buildHeroExtras({
        estadosAlterados: [
          { id: 'ESCUDO', count: 2 },
          { id: 'INSPIRACION', count: 1 },
          { id: 'FRAGMENTO_DE_ALMA', count: 1 },
          { id: 'VENENO_I', count: 1 },
        ],
      }),
    });
    await openTracker(page);
    await page.getByTestId('next-turn').click();
    await page.waitForTimeout(300);

    await page.getByRole('button', { name: 'Menú de juego' }).click();
    await page.getByRole('menuitem', { name: 'Aventura Secuencial' }).click();
    const dialog = page.getByRole('dialog', { name: 'Aventura Secuencial' });
    await expect(dialog).toContainText('Quitar todos los estados excepto Inspiración y Fragmento de Alma.');
    await dialog.getByRole('button', { name: 'Iniciar Aventura Secuencial' }).click();
    await page.getByRole('button', { name: 'Misma distribución' }).click();

    await expect.poll(async () => (await readStorage(page, 'heroExtras', {})).vorn?.estadosAlterados)
      .toEqual([
        { id: 'INSPIRACION', count: 1 },
        { id: 'FRAGMENTO_DE_ALMA', count: 1 },
      ]);
  });
});

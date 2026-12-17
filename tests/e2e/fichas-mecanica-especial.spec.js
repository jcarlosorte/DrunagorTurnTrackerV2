import { expect, test } from '@playwright/test';
import { buildSeed, openTracker, readStorage, seedStorage } from './helpers';

const RUNE_ID = 'runa_apocalipsis_corriente';

const runeState = (estadosAlterados = []) => JSON.stringify({
  placedRunes: [{
    rune: {
      uuid: 'rune-special-token',
      id: RUNE_ID,
      nombre: RUNE_ID,
      cara: 'A',
      tipo: 'runa',
      colorIndex: 10,
      posicion: 'abajo',
      estadosAlterados,
    },
  }],
});

async function openWithRune(page, mainBox = 'apocalypse') {
  await seedStorage(page, buildSeed({
    mainBox: JSON.stringify(mainBox),
    expansions: JSON.stringify(['base', 'apocalypse_adventures']),
  }));
  await openTracker(page);
  await page.evaluate((state) => localStorage.setItem('initRunesState', state), runeState());
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.track-slot');
}

async function specialCount(page) {
  const state = await readStorage(page, 'initRunesState', {});
  return state.placedRunes?.[0]?.rune?.estadosAlterados
    ?.find((estado) => estado.id === 'MECANICA_ESPECIAL')?.count || 0;
}

async function advanceUntilSpecialCount(page, target) {
  for (let turn = 0; turn < 6; turn += 1) {
    if (await specialCount(page) === target) return;
    await page.getByTestId('next-turn').click();
    await page.waitForTimeout(300);
  }
}

test('las cartas de Apocalipsis gestionan fichas de mecánica especial sin saltar turno', async ({ page }) => {
  await openWithRune(page, 'apocalypse');
  await page.getByRole('button', { name: /Corriente/ }).first().click();

  const control = page.getByTestId('rune-special-mechanic-control');
  await expect(control).toBeVisible();
  await expect(control.locator('input[type="checkbox"]')).toHaveCount(0);
  await expect(page.getByTestId('rune-special-mechanic-value')).toHaveText('0');

  await control.getByRole('button', { name: 'Añadir ficha de mecánica especial' }).click();
  await control.getByRole('button', { name: 'Añadir ficha de mecánica especial' }).click();
  await expect(page.getByTestId('rune-special-mechanic-value')).toHaveText('2');
  await expect(page.getByTestId('rune-special-mechanic-badge')).toHaveText('2');

  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.track-slot');
  await page.getByRole('button', { name: /Corriente/ }).first().click();
  const modal = page.getByRole('dialog').filter({ hasText: 'Fichas de Mecánica Especial' });
  await expect(modal.getByTestId('rune-special-mechanic-value')).toHaveText('2');
  await modal.getByRole('button', { name: 'Cerrar', exact: true }).click();

  await advanceUntilSpecialCount(page, 1);
  await page.getByRole('button', { name: /Corriente/ }).first().click();
  const updatedModal = page.getByRole('dialog').filter({ hasText: 'Fichas de Mecánica Especial' });
  await expect(updatedModal.getByTestId('rune-special-mechanic-value')).toHaveText('1');
  await updatedModal.getByRole('button', { name: 'Cerrar', exact: true }).click();

  await advanceUntilSpecialCount(page, 0);
  await expect(page.getByText(/Ficha de Mecánica Especial de la carta .* se ha agotado/)).toBeVisible();
});

test('solo las cartas de Apocalipsis muestran el panel de mecánica especial', async ({ page }) => {
  await openWithRune(page, 'core');
  await page.getByRole('button', { name: /Corriente/ }).first().click();
  await expect(page.getByTestId('rune-special-mechanic-control')).toHaveCount(0);
});

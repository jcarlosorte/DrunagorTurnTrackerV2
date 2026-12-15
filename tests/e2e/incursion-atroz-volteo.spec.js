import { expect, test } from '@playwright/test';
import { buildSeed, openTracker, seedStorage } from './helpers';

async function addAtroz(page) {
  await page.getByRole('button', { name: 'Escenario', exact: true }).click();
  await page.getByRole('button', { name: 'Artillero Infame' }).click();
  const card = page.locator('[data-testid="despertar-incursion-incursion_despertar_atroz"]');
  await card.getByRole('button', { name: 'Añadir (A)' }).click();
  await page.getByTestId('close-menu').click();
}

function readRune(page) {
  return page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('initRunesState') || '{}');
    return (state.placedRunes || []).find((entry) => entry.rune.id === 'incursion_despertar_atroz')?.rune || null;
  });
}

test('Incursión Atroz puede evitar el volteo automático al llegar su turno', async ({ page }) => {
  await seedStorage(page, {
    ...buildSeed(),
    mainBox: JSON.stringify('awakenings'),
    expansions: JSON.stringify(['base', 'apocalypse_awakenings']),
  });
  await openTracker(page);
  await addAtroz(page);

  await page.getByRole('button', { name: /Incursión Atroz · Cara A/ }).click();
  const dialog = page.getByRole('dialog');
  const actions = dialog.getByTestId('rune-card-actions');
  await expect(actions).toBeVisible();
  await expect(actions.getByRole('button', { name: /Voltear/ })).toBeVisible();
  await expect(actions.getByRole('button', { name: /Aplicar efecto/ })).toBeVisible();
  await expect(actions.getByRole('button', { name: /Eliminar runa/ })).toBeVisible();
  await expect(actions.getByRole('button', { name: 'Cerrar' })).toBeVisible();

  const skipFlip = actions.getByRole('checkbox', { name: 'No voltear al llegar su turno' });
  await expect(skipFlip).not.toBeChecked();
  await skipFlip.check();
  await actions.getByRole('button', { name: /Aplicar efecto/ }).click();
  await actions.getByRole('button', { name: 'Cerrar' }).click();

  await expect.poll(() => readRune(page)).toMatchObject({ cara: 'A', preventTurnFlip: true, applyEffect: false });

  const panel = page.getByTestId('turn-control-panel');
  await page.getByTestId('next-turn').click();
  await expect(panel).toContainText('Vorn');
  await page.getByTestId('next-turn').click();
  await expect(panel).toContainText('Incursión Atroz');
  await expect.poll(async () => (await readRune(page))?.cara).toBe('A');

  await page.reload();
  await openTracker(page);
  await page.getByRole('button', { name: /Incursión Atroz · Cara A/ }).click();
  const reopened = page.getByRole('dialog');
  await expect(reopened.getByRole('checkbox', { name: 'No voltear al llegar su turno' })).toBeChecked();
  await reopened.getByRole('button', { name: /Voltear/ }).click();
  await expect.poll(async () => (await readRune(page))?.cara).toBe('B');
});

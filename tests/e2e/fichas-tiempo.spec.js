import { expect, test } from '@playwright/test';
import { buildSeed, expandAllSceneGroups, openTracker, seedStorage } from './helpers';

async function activateScene(page, id) {
  await page.getByRole('button', { name: 'Capítulos', exact: true }).click();
  await expandAllSceneGroups(page);
  await page.getByTestId(`scene-${id}`).getByRole('button', { name: /Activar capítulo/ }).click();
}

test('las fichas de tiempo de una runa se gestionan y persisten', async ({ page }) => {
  await seedStorage(page, buildSeed({
    mainBox: JSON.stringify('core'),
    expansions: JSON.stringify(['base']),
  }));
  await openTracker(page);
  await activateScene(page, 'base_chapter2');

  const runeCard = page.getByRole('button').filter({ hasText: 'Oscuridad de Caza' }).first();
  const cardBox = await runeCard.boundingBox();
  const titleBox = await runeCard.getByTestId('rune-card-title').boundingBox();
  const footerBox = await runeCard.getByTestId('rune-card-footer').boundingBox();
  expect(cardBox && titleBox && footerBox).toBeTruthy();
  expect(titleBox.y).toBeGreaterThan(cardBox.y + cardBox.height * 0.03);
  expect(titleBox.y + titleBox.height).toBeLessThan(cardBox.y + cardBox.height * 0.2);
  expect(titleBox.width).toBeLessThanOrEqual(cardBox.width * 0.86);
  expect(titleBox.height).toBeLessThan(cardBox.height * 0.25);
  expect(footerBox.y).toBeGreaterThan(cardBox.y + cardBox.height * 0.72);
  expect(footerBox.y + footerBox.height).toBeLessThan(cardBox.y + cardBox.height * 0.95);
  await runeCard.click();
  const control = page.getByTestId('rune-time-control');
  await expect(control).toBeVisible();
  await expect(page.getByTestId('rune-time-value')).toHaveText('0');
  const skipAtZero = control.getByRole('checkbox', { name: 'Saltar turno al llegar a 0' });
  await expect(skipAtZero).not.toBeChecked();
  await skipAtZero.check();

  await control.getByRole('button', { name: 'Añadir ficha de tiempo' }).click();
  await control.getByRole('button', { name: 'Añadir ficha de tiempo' }).click();
  await expect(page.getByTestId('rune-time-value')).toHaveText('2');

  await page.reload();
  await openTracker(page);
  await page.getByRole('button').filter({ hasText: 'Oscuridad de Caza' }).first().click();
  await expect(page.getByTestId('rune-time-value')).toHaveText('2');
  await expect(page.getByTestId('rune-time-control').getByRole('checkbox', { name: 'Saltar turno al llegar a 0' })).toBeChecked();

  await control.getByRole('button', { name: 'Reiniciar fichas de tiempo' }).click();
  await expect(page.getByTestId('rune-time-value')).toHaveText('0');
});

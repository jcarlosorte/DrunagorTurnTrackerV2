import { test, expect } from '@playwright/test';
import { buildSeed, openTracker, seedStorage } from './helpers';

const apocalypseSeed = () => buildSeed({
  mainBox: JSON.stringify('apocalypse'),
  expansions: JSON.stringify(['base', 'apocalypse_adventures']),
});

async function addPaleDeath(page) {
  await page.getByRole('button', { name: 'Eventos' }).click();
  await page.getByRole('button', { name: /Añadir La Muerte se Acerca/ }).click();
  await page.getByRole('button', { name: 'Eventos' }).click();
  await expect(page.getByTestId('pale-death-bar')).toBeVisible();
}

async function advanceUntilCard(page, label) {
  const modal = page.getByTestId('pale-death-card-modal');
  for (let i = 0; i < 8; i += 1) {
    if (await modal.isVisible().catch(() => false)) break;
    await page.getByTestId('next-turn').click({ force: true });
    await page.waitForTimeout(180);
  }
  await expect(modal).toBeVisible();
  await expect(modal).toContainText(label);
}

test.describe('La Muerte se Acerca', () => {
  test('añade el mazo, revela la carta 0 y la conserva al recargar', async ({ page }) => {
    await seedStorage(page, apocalypseSeed());
    await openTracker(page);
    await addPaleDeath(page);
    const trackCard = page.getByTestId('pale-death-track-card');
    await expect(trackCard).toBeVisible();
    await expect(trackCard).toContainText('Muerte Pálida');
    await expect(trackCard).not.toContainText('6/6');
    await expect(trackCard).not.toHaveAttribute('data-current-turn', 'true');
    const paleDeathBar = page.getByTestId('pale-death-bar');
    await expect(paleDeathBar).toContainText('Cartas restantes: 5/5');
    const backgroundImage = await paleDeathBar.evaluate((element) => element.style.backgroundImage);
    expect(backgroundImage).toContain('url(');
    expect(backgroundImage).toContain('pale-death');

    await advanceUntilCard(page, 'Evento');
    await expect(trackCard).toHaveAttribute('data-current-turn', 'true');
    const modal = page.getByTestId('pale-death-card-modal');
    await expect(modal).toContainText('Evento');
    await expect(modal).toContainText('APOC1-F');
    await expect(modal).toContainText('FICHA DE DERRUMBE');
    await modal.getByRole('button', { name: 'Cerrar' }).click();
    await expect(page.getByTestId('pale-death-bar')).toContainText('Carta actual: Evento');

    await page.getByTestId('next-turn').click({ force: true });
    await expect(trackCard).not.toHaveAttribute('data-current-turn', 'true');

    await page.reload();
    await page.waitForSelector('.track-slot');
    await expect(page.getByTestId('pale-death-bar')).toContainText('Cartas restantes: 5/5');
    await expect(page.getByTestId('pale-death-bar')).toContainText('Carta actual: Evento');
  });

  test('continúa el orden por la carta 1 y permite quitar el mazo', async ({ page }) => {
    await seedStorage(page, apocalypseSeed());
    await openTracker(page);
    await addPaleDeath(page);
    await advanceUntilCard(page, 'Evento');
    await page.getByTestId('pale-death-card-modal').getByRole('button', { name: 'Cerrar' }).click();

    await advanceUntilCard(page, 'Muerte Pálida - 1');
    const modal = page.getByTestId('pale-death-card-modal');
    await expect(modal).toContainText('Muerte Pálida - 1');
    await expect(modal).toContainText('B3-B');
    await expect(modal).toContainText('E4-B');
    await modal.getByRole('button', { name: 'Cerrar' }).click();
    await expect(page.getByTestId('pale-death-bar')).toContainText('Carta actual: Muerte Pálida - 1');
    await expect(page.getByTestId('pale-death-bar')).toContainText('Cartas restantes: 4/5');

    await page.getByRole('button', { name: 'Eventos' }).click();
    await page.getByRole('button', { name: 'Quitar' }).click();
    await expect(page.getByTestId('pale-death-bar')).toHaveCount(0);
    await expect(page.getByTestId('pale-death-track-card')).toHaveCount(0);
  });
});

import { expect, test } from '@playwright/test';
import { buildSeed, openTracker, seedStorage } from './helpers';

test.describe('Fuentes e iconos de daño', () => {
  test('usa Drunagor como fuente normal y muestra los iconos en el compendio', async ({ page }) => {
    await seedStorage(page, buildSeed({ lang: JSON.stringify('es') }));
    await openTracker(page);

    const fontFamily = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
    expect(fontFamily.toLowerCase()).toContain('drunagor');
    const loadedFonts = await page.evaluate(async () => (await document.fonts.load('16px Drunagor')).length);
    expect(loadedFonts).toBeGreaterThan(0);

    await page.getByRole('button', { name: 'Compendio' }).click();
    await page.getByTestId('compendium-search').fill('idolo de tormenta');
    await page.getByTestId('compendium-result-idolo-de-tormenta').click();
    const detail = page.getByTestId('compendium-detail');
    await expect(detail).toContainText('daño con hechizo');
    await expect(detail.getByTestId('spell-damage-icon')).toBeVisible();

    await page.getByTestId('compendium-search').fill('ki');
    await page.getByTestId('compendium-result-ki').click();
    await expect(detail).toContainText('Ataque con Arma');
    await expect(detail.getByTestId('attack-damage-icon').first()).toBeVisible();
    await expect(detail).not.toContainText('( )');
  });
});

import { expect, test } from '@playwright/test';
import { buildSeed, seedStorage } from './helpers';

const MOBILE_WIDTHS = [320, 360, 390];

test.describe('Menú superior en móvil', () => {
  for (const width of MOBILE_WIDTHS) {
    test(`permite acceder a todos los menús a ${width}px sin tapar el botón de juego`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await seedStorage(page, buildSeed({
        mainBox: JSON.stringify('apocalypse'),
        expansions: JSON.stringify(['base', 'apocalypse_adventures']),
      }));
      await page.goto('./init');

      const group = page.getByRole('group', { name: 'Menús del tablero' });
      await expect(group).toBeVisible();
      await expect(group.getByRole('button')).toHaveCount(9);

      const gameMenu = page.getByRole('button', { name: 'Menú de juego', exact: true });
      await expect(gameMenu).toBeVisible();

      const groupMetrics = await group.evaluate((element) => ({
        overflowX: getComputedStyle(element).overflowX,
        clientWidth: element.clientWidth,
        scrollWidth: element.scrollWidth,
      }));
      expect(groupMetrics.overflowX).toBe('auto');
      expect(groupMetrics.scrollWidth).toBeGreaterThan(groupMetrics.clientWidth);

      const groupBox = await group.boundingBox();
      const gameMenuBox = await gameMenu.boundingBox();
      expect(groupBox.x + groupBox.width).toBeLessThanOrEqual(gameMenuBox.x + 0.5);

      const compendium = group.getByRole('button', { name: 'Compendio', exact: true });
      await compendium.scrollIntoViewIfNeeded();
      const compendiumBox = await compendium.boundingBox();
      expect(compendiumBox.x).toBeGreaterThanOrEqual(groupBox.x - 0.5);
      expect(compendiumBox.x + compendiumBox.width).toBeLessThanOrEqual(groupBox.x + groupBox.width + 0.5);

      await compendium.click();
      await expect(page.locator('#track-menu-compendium')).toBeVisible();
    });
  }
});

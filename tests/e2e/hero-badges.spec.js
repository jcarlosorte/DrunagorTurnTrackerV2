import { test, expect } from '@playwright/test';
import { buildHeroExtras, buildSeed, openTracker, seedStorage } from './helpers';

const withExtras = (overrides = {}) => {
  const seed = buildSeed();
  const trackerData = JSON.parse(seed.trackerData);
  return {
    ...seed,
    trackerData: JSON.stringify({
      ...trackerData,
      campRecord: { consecuencias: ['humillacion', 'inquebrantable'] },
    }),
    heroExtras: buildHeroExtras({
      trauma: 0,
      auras: ['corazon_bravo'],
      estados: [{
        id: 'manual_herido',
        manual: true,
        name: { es: 'Herido', en: 'Wounded' },
        count: 1,
      }],
      ...overrides,
    }),
  };
};

test.describe('Avisos flotantes de la carta de héroe', () => {
  test('muestra los nombres de aura, consecuencias y estados', async ({ page }) => {
    await seedStorage(page, withExtras());
    await openTracker(page);
    const card = page.locator('[data-hero-id="vorn"]');
    await expect(card.getByTestId('hero-status-badges')).toBeVisible();
    await expect(card.getByTestId('hero-status-aura')).toHaveAttribute('aria-label', 'Aura: Corazón bravo');
    await expect(card.getByTestId('hero-status-consequences')).toHaveAttribute(
      'aria-label',
      'Consecuencias: Humillación, Inquebrantable',
    );
    await expect(card.getByTestId('hero-status-states')).toHaveAttribute('aria-label', 'Estados: Herido');
    await card.getByTestId('hero-status-aura').hover();
    await expect(card.getByTestId('hero-status-names')).toContainText('Corazón bravo');
    await expect(card.getByTestId('hero-status-names')).toContainText('Humillación');
    await expect(card.getByTestId('hero-status-names')).toContainText('Herido');
    await expect(card.getByTestId('hero-status-names')).toHaveAttribute('data-tooltip-side', 'right');
    const tooltip = await card.getByTestId('hero-status-names').boundingBox();
    expect(tooltip.x).toBeGreaterThanOrEqual(0);
    expect(tooltip.x + tooltip.width).toBeLessThanOrEqual(page.viewportSize().width);
  });

  test('no muestra avisos si no hay nada que contar', async ({ page }) => {
    await seedStorage(page, buildSeed());
    await openTracker(page);
    await expect(page.locator('[data-hero-id="vorn"]').getByTestId('hero-status-badges')).toHaveCount(0);
  });

  test('oculta aura y consecuencias fuera del juego base, pero mantiene estados', async ({ page }) => {
    const seed = withExtras();
    seed.mainBox = JSON.stringify('awakenings');
    seed.expansions = JSON.stringify(['base', 'apocalypse_awakenings']);
    await seedStorage(page, seed);
    await openTracker(page);
    const card = page.locator('[data-hero-id="vorn"]');
    await expect(card.getByTestId('hero-status-aura')).toHaveCount(0);
    await expect(card.getByTestId('hero-status-consequences')).toHaveCount(0);
    await expect(card.getByTestId('hero-status-states')).toHaveAttribute('aria-label', 'Estados: Herido');
  });
});

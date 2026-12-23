import { expect, test } from '@playwright/test';
import { buildEnemyState, buildSeed, openTracker, seedStorage } from './helpers';

function parseRgb(value) {
  const match = value.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  return match ? match.slice(1, 4).map(Number) : [0, 0, 0];
}

function luminance([r, g, b]) {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

test('la tarjeta del track muestra el comportamiento y una vida más legible', async ({ page }) => {
  const enemyState = JSON.parse(buildEnemyState());
  enemyState.placedEnemies[0].enemy.comportamiento = 'alternativo';
  await seedStorage(page, {
    ...buildSeed(),
    initEnemiesState: JSON.stringify(enemyState),
  });
  await openTracker(page);

  const card = page.locator('[data-enemy-card="e2e-enemy"]');
  const behavior = card.getByTestId('enemy-behavior-label');
  await expect(behavior).toHaveText('Alternativo');
  await expect(card.getByTestId('enemy-behavior-icon')).toHaveCount(0);

  const cardInfo = await card.evaluate((element) => {
    const wrapper = element.querySelector('.enemy-text-wrapper');
    const style = getComputedStyle(wrapper);
    const name = wrapper.querySelector('.enemy-text');
    const behaviorLabel = wrapper.querySelector('[data-testid="enemy-behavior-label"]');
    const healthNumber = wrapper.querySelector('.tabular-nums');
    const healthBar = wrapper.querySelector('span.relative.mt-1\\.5');
    return {
      backgroundColor: style.backgroundColor,
      color: style.color,
      nameColor: name ? getComputedStyle(name).color : '',
      nameFontSize: name ? parseFloat(getComputedStyle(name).fontSize) : 0,
      behaviorFontSize: behaviorLabel ? parseFloat(getComputedStyle(behaviorLabel).fontSize) : 0,
      behaviorFontStyle: behaviorLabel ? getComputedStyle(behaviorLabel).fontStyle : '',
      healthFontSize: healthNumber ? parseFloat(getComputedStyle(healthNumber).fontSize) : 0,
      healthBarHeight: healthBar ? healthBar.getBoundingClientRect().height : 0,
      text: wrapper.textContent,
    };
  });
  expect(cardInfo.text).toContain('12 / 12');
  expect(cardInfo.text).toContain('Alternativo');
  // La barra mide 16 px antes del zoom de la vista (76 % por defecto).
  expect(cardInfo.healthBarHeight).toBeGreaterThanOrEqual(10);
  expect(luminance(parseRgb(cardInfo.backgroundColor))).toBeGreaterThan(0.8);
  expect(luminance(parseRgb(cardInfo.color))).toBeLessThan(0.25);
  expect(cardInfo.nameColor).toBe('rgb(255, 255, 255)');
  expect(cardInfo.behaviorFontStyle).toBe('normal');
  expect(cardInfo.behaviorFontSize).toBeLessThan(cardInfo.nameFontSize);
  expect(cardInfo.healthFontSize).toBeGreaterThan(11);
});

test('la ficha ampliada del enemigo usa fondo oscuro y textos claros', async ({ page }) => {
  await seedStorage(page, buildSeed({ initEnemiesState: buildEnemyState() }));
  await openTracker(page);
  await page.locator('[data-enemy-card="e2e-enemy"]').click();

  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const colors = await dialog.evaluate((element) => {
    const stats = element.querySelector('[data-testid="enemy-stats-panel"]');
    const states = element.querySelector('[data-testid="enemy-states-panel"]');
    return [element, stats, states].filter(Boolean).map((node) => ({
      backgroundColor: getComputedStyle(node).backgroundColor,
      color: getComputedStyle(node).color,
    }));
  });
  expect(colors[0].backgroundColor).toBe('rgb(2, 6, 23)');
  expect(luminance(parseRgb(colors[0].color))).toBeGreaterThan(0.6);
  for (const panel of colors.slice(1)) {
    expect(luminance(parseRgb(panel.backgroundColor))).toBeLessThan(0.3);
    expect(luminance(parseRgb(panel.color))).toBeGreaterThan(0.6);
  }
});

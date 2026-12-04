import { expect, test } from '@playwright/test';
import { buildSeed, openTracker, seedStorage } from './helpers';

const stackedSeed = buildSeed({
  trackerData: JSON.stringify({
    heroes: ['vorn', 'maya', 'lorelai'],
    roles: { vorn: 'defensor', maya: 'defensor', lorelai: 'defensor' },
    enemies: ['skeleton_archer'],
    behaviors: ['estandar'],
    placedHeroes: [
      { id: 'vorn', role: 'defensor', position: 0, image: '' },
      { id: 'maya', role: 'defensor', position: 0, image: '' },
      { id: 'lorelai', role: 'defensor', position: 0, image: '' },
    ],
  }),
});

const wrapperFor = (page, heroId) => (
  page.locator('[data-stack-card]').filter({ has: page.locator(`[data-hero-id="${heroId}"]`) })
);

test.describe('Cartas apiladas del track', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await seedStorage(page, stackedSeed);
    await openTracker(page);
    await page.waitForTimeout(400);
  });

  test('la carta bajo el ratón pasa al frente y recupera su sitio al salir', async ({ page }) => {
    const maya = wrapperFor(page, 'maya');
    const lorelai = wrapperFor(page, 'lorelai');
    await expect(maya).toHaveCount(1);

    const before = await page.evaluate(() => {
      const mayaCard = document.querySelector('[data-hero-id="maya"]');
      const box = mayaCard.getBoundingClientRect();
      const probe = { x: box.x + box.width / 2, y: box.y + box.height - 10 };
      const top = document.elementsFromPoint(probe.x, probe.y)
        .map((element) => element.closest('[data-stack-card]')?.dataset.stackKey)
        .find(Boolean);
      return { top, probe };
    });
    expect(before.top).toBe('hero-lorelai');

    const mayaBox = await page.locator('[data-hero-id="maya"]').boundingBox();
    await page.mouse.move(mayaBox.x + mayaBox.width / 2, mayaBox.y + 12);
    await expect(maya).toHaveAttribute('data-stack-hovered', 'true');

    const after = await page.evaluate(() => {
      const mayaCard = document.querySelector('[data-hero-id="maya"]');
      const box = mayaCard.getBoundingClientRect();
      const top = document.elementsFromPoint(box.x + box.width / 2, box.y + box.height - 10)
        .map((element) => element.closest('[data-stack-card]')?.dataset.stackKey)
        .find(Boolean);
      return top;
    });
    expect(after).toBe('hero-maya');

    const z = await page.evaluate(() => ({
      maya: Number(getComputedStyle(document.querySelector('[data-stack-key="hero-maya"]')).zIndex),
      lorelai: Number(getComputedStyle(document.querySelector('[data-stack-key="hero-lorelai"]')).zIndex),
    }));
    expect(z.maya).toBeGreaterThan(z.lorelai);

    await page.mouse.move(1000, 700);
    await expect(maya).not.toHaveAttribute('data-stack-hovered', 'true');
    await expect(lorelai).not.toHaveAttribute('data-stack-hovered', 'true');
  });

  test('pasar a otra carta devuelve la anterior a su posición', async ({ page }) => {
    const maya = wrapperFor(page, 'maya');
    const lorelai = wrapperFor(page, 'lorelai');

    const mayaBox = await page.locator('[data-hero-id="maya"]').boundingBox();
    await page.mouse.move(mayaBox.x + mayaBox.width / 2, mayaBox.y + 12);
    await expect(maya).toHaveAttribute('data-stack-hovered', 'true');

    const loreBox = await page.locator('[data-hero-id="lorelai"]').boundingBox();
    await page.mouse.move(loreBox.x + loreBox.width / 2, loreBox.y + loreBox.height - 12);
    await expect(lorelai).toHaveAttribute('data-stack-hovered', 'true');
    await expect(maya).not.toHaveAttribute('data-stack-hovered', 'true');
  });
});

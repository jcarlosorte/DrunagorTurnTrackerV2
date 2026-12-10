import { expect, test } from '@playwright/test';
import { buildSeed, openTracker, seedStorage } from './helpers';

const seed = buildSeed({
  mainBox: JSON.stringify('apocalypse'),
  expansions: JSON.stringify(['base', 'apocalypse_adventures']),
  trackerData: JSON.stringify({
    heroes: ['vorn', 'maya'],
    roles: { vorn: 'defensor', maya: 'lider' },
    enemies: ['skeleton_archer'],
    behaviors: ['estandar'],
    placedHeroes: [
      { id: 'vorn', role: 'defensor', position: 0, image: '' },
      { id: 'maya', role: 'lider', position: 4, image: '' },
    ],
  }),
});

async function openHistory(page) {
  await page.getByRole('button', { name: 'Menú de juego' }).click();
  await page.getByRole('menuitem', { name: 'Historia', exact: true }).click();
  return page.getByRole('dialog', { name: 'Seguimiento de Historia' });
}

test('separa las consecuencias compartidas de las individuales de Apocalipsis', async ({ page }) => {
  await seedStorage(page, seed);
  await openTracker(page);

  const camp = await openHistory(page);
  await camp.getByTestId('camp-consequences-add').click();
  await expect(camp.getByTestId('camp-consequences-option-suenos_rotos')).toBeVisible();
  await expect(camp.getByTestId('camp-consequences-option-herida_profunda')).toHaveCount(0);
  await camp.getByTestId('camp-consequences-option-suenos_rotos').click();
  await expect(camp.getByTestId('camp-consequences-item-suenos_rotos')).toBeVisible();
  await camp.getByRole('button', { name: 'Cerrar', exact: true }).last().click();

  await page.locator('[role="button"][aria-label*="Maya"]').first().click();
  const hero = page.getByRole('dialog');
  await hero.getByTestId('hero-local-consequences-add').click();
  await hero.getByTestId('hero-local-consequences-option-herida_profunda').click();
  await expect(hero.getByTestId('hero-local-consequences-item-herida_profunda')).toBeVisible();

  await page.reload();
  await openTracker(page);
  await page.locator('[role="button"][aria-label*="Maya"]').first().click();
  await expect(page.getByTestId('hero-local-consequences-item-herida_profunda')).toBeVisible();
});

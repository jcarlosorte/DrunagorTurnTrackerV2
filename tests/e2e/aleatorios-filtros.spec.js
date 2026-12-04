import { expect, test } from '@playwright/test';
import { buildSeed, openTracker, readStorage, seedStorage } from './helpers';

test('los enemigos aleatorios respetan expansiones y versiones incluidas', async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0;
  });

  await seedStorage(page, buildSeed({
    expansions: JSON.stringify(['base', 'apocalypse_awakenings']),
    trackerData: JSON.stringify({
      heroes: ['vorn'],
      roles: { vorn: 'defensor' },
      enemies: ['skeleton_archer', 'gorgoness_witch'],
      behaviors: ['estandar', 'alternativo'],
      placedHeroes: [{ id: 'vorn', role: 'defensor', position: 0, image: '' }],
    }),
  }));

  await openTracker(page);
  await page.getByRole('button', { name: 'Enemigos' }).click();
  const random = page.getByTestId('random-enemies');

  await random.getByRole('button', { name: 'Crónicas de Drunagor (Juego Base)' }).click();
  await random.getByRole('button', { name: 'Alternativo', exact: true }).click();
  await random.getByRole('button', { name: 'Complejo', exact: true }).click();

  await random.getByRole('button', { name: 'MB (Blanco)' }).click();
  const categoryDialog = page.getByRole('dialog', { name: 'Selecciona una categoría' });
  await categoryDialog.getByRole('button', { name: 'Soldado', exact: true }).click();

  const state = await readStorage(page, 'initEnemiesState', {});
  const enemy = state.placedEnemies?.[0]?.enemy;
  expect(enemy).toBeTruthy();
  expect({ id: enemy.id, comportamiento: enemy.comportamiento }).toEqual({
    id: 'gorgoness_witch',
    comportamiento: 'estandar',
  });
});

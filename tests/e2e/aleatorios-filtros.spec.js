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

test('el listado aleatorio excluye las apariciones de escenario', async ({ page }) => {
  await seedStorage(page, buildSeed({
    expansions: JSON.stringify(['base', 'apocalypse_awakenings']),
    trackerData: JSON.stringify({
      heroes: ['vorn'],
      roles: { vorn: 'defensor' },
      enemies: ['skeleton_archer', 'dark_vampire'],
      behaviors: ['estandar', 'alternativo', 'complejo'],
      placedHeroes: [{ id: 'vorn', role: 'defensor', position: 0, image: '' }],
    }),
  }));

  await openTracker(page);
  await page.getByRole('button', { name: 'Enemigos' }).click();
  const random = page.getByTestId('random-enemies');
  await random.getByText('Ver enemigos incluidos').click();

  const ids = await random.getByTestId('random-pool-list').getAttribute('data-enemy-ids');
  expect(ids.split(' ')).toContain('dark_vampire');
  for (const scenarioId of [
    'dark_vampire_scenario',
    'dark_vampire_scenario_com',
    'shadow_cultist_scenario',
    'shadow_cultist_com',
    'executioner_scenario1',
    'executioner_scenario2',
    'fallen_woodcutter',
    'nightmare',
    'boatswain',
    'tide_hunter',
    'infamous_striker',
  ]) {
    expect(ids.split(' ')).not.toContain(scenarioId);
  }
});

test('calcula la vida de los comandantes aleatorios', async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0;
  });

  await seedStorage(page, buildSeed({
    trackerData: JSON.stringify({
      heroes: ['vorn'],
      roles: { vorn: 'defensor' },
      enemies: ['dark_vampire_com'],
      behaviors: ['estandar'],
      placedHeroes: [{ id: 'vorn', role: 'defensor', position: 0, image: '' }],
    }),
  }));

  await openTracker(page);
  await page.getByRole('button', { name: 'Enemigos' }).click();
  const random = page.getByTestId('random-enemies');
  await random.getByRole('button', { name: /Comandante/ }).click();

  const pc = page.getByRole('dialog', { name: 'PC' });
  await expect(pc).toBeVisible();
  await pc.getByLabel('PC', { exact: true }).fill('2');
  await pc.getByRole('button', { name: 'Confirmar' }).click();
  await expect(pc).not.toBeVisible();

  await expect.poll(async () => {
    const state = await readStorage(page, 'initEnemiesState', {});
    const commander = (state.placedEnemies || [])
      .map((entry) => entry.enemy)
      .find((enemy) => enemy.categoria === 'comandante');
    return commander ? { vida: commander.vida, vidaMax: commander.vidaMax } : null;
  }).toEqual({ vida: 21, vidaMax: 21 });
});

test('el panel de expansiones incluidas respeta los enemigos configurados y guarda la selección', async ({ page }) => {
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
  await page.getByRole('button', { name: 'Enemigos', exact: true }).click();
  const random = page.getByTestId('random-enemies');
  const baseExpansion = random.getByRole('button', { name: 'Crónicas de Drunagor (Juego Base)', exact: true });
  const awakeningsExpansion = random.getByRole('button', { name: 'Crónicas de Drunagor - Despertar', exact: true });

  await expect(baseExpansion).toHaveAttribute('aria-pressed', 'true');
  await expect(awakeningsExpansion).toHaveAttribute('aria-pressed', 'true');
  await expect(random.getByRole('button', { name: 'Complejo', exact: true })).toHaveCount(0);

  await random.getByText('Ver enemigos incluidos').click();
  const pool = (await random.getByTestId('random-pool-list').getAttribute('data-enemy-ids')).split(' ');
  expect(pool).toContain('skeleton_archer');
  expect(pool).toContain('gorgoness_witch');
  expect(pool).not.toContain('dark_vampire');

  await baseExpansion.click();
  await expect(baseExpansion).toHaveAttribute('aria-pressed', 'false');

  await page.reload();
  await openTracker(page);
  await page.getByRole('button', { name: 'Enemigos', exact: true }).click();
  const randomAfterReload = page.getByTestId('random-enemies');
  await expect(randomAfterReload.getByRole('button', { name: 'Crónicas de Drunagor (Juego Base)', exact: true }))
    .toHaveAttribute('aria-pressed', 'false');
  await expect(randomAfterReload.getByRole('button', { name: 'Crónicas de Drunagor - Despertar', exact: true }))
    .toHaveAttribute('aria-pressed', 'true');
});

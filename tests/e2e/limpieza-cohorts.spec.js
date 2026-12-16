import { expect, test } from '@playwright/test';
import { buildSeed, expandAllSceneGroups, openTracker, readStorage, seedStorage } from './helpers';

const followersSeed = () => {
  const seed = {
    ...buildSeed(),
    expansions: JSON.stringify(['base', 'apocalypse_adventures']),
  };
  const tracker = JSON.parse(seed.trackerData);
  tracker.followers = [
    { id: 'surcadora', uid: 'cohort-1', cohort: true, role: 'controlador', vida: 5, vidaMax: 5 },
    { id: 'khadija', uid: 'follower-1', role: 'agresor', vida: 6, vidaMax: 6 },
  ];
  seed.trackerData = JSON.stringify(tracker);
  return seed;
};

async function activateScene(page, id) {
  await page.getByRole('button', { name: 'Capítulos', exact: true }).click();
  await expandAllSceneGroups(page);
  await page.getByTestId(`scene-${id}`).getByRole('button', { name: /Activar capítulo/ }).click();
}

test('un capítulo que retira mascotas también retira los Acompañantes', async ({ page }) => {
  await seedStorage(page, followersSeed());
  await openTracker(page);
  await activateScene(page, 'base_chapter10');

  await expect.poll(async () => {
    const data = await readStorage(page, 'trackerData', {});
    return data.followers?.map((entry) => entry.id);
  }).toEqual(['khadija']);
});

test('la Aventura Secuencial retira Cohort y todas las mecánicas especiales', async ({ page }) => {
  const seed = followersSeed();
  seed.gameState = JSON.stringify({
    paleDeathEvent: { active: true, deck: [0, 1, 2], current: null },
    eternalDarknessActive: true,
    deathCloudActive: true,
  });
  await seedStorage(page, seed, { keepGameState: true });
  await openTracker(page);

  await page.getByRole('button', { name: 'Menú de juego' }).click();
  await page.getByRole('menuitem', { name: 'Aventura Secuencial' }).click();
  const confirm = page.getByRole('dialog', { name: 'Aventura Secuencial' });
  await confirm.getByRole('button', { name: 'Iniciar Aventura Secuencial' }).click();

  const runeChoice = page.getByRole('dialog').filter({ hasText: '¿Cómo quieres colocar las runas contadas?' });
  await runeChoice.getByRole('button', { name: 'Misma distribución' }).click();

  await expect.poll(async () => {
    const data = await readStorage(page, 'trackerData', {});
    return data.followers?.map((entry) => entry.id);
  }).toEqual(['khadija']);

  await expect.poll(async () => {
    const game = await readStorage(page, 'gameState', {});
    return {
      paleDeath: game.paleDeathEvent,
      eternalDarknessActive: game.eternalDarknessActive,
      deathCloudActive: game.deathCloudActive,
    };
  }).toEqual({
    paleDeath: { active: false, deck: [], current: null },
    eternalDarknessActive: false,
    deathCloudActive: false,
  });
});

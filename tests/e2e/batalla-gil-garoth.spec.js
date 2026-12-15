import { expect, test } from '@playwright/test';
import { buildSeed, openTracker, readStorage, seedStorage } from './helpers';

const runeState = JSON.stringify({
  placedRunes: [{
    rune: {
      uuid: 'gil-rune',
      id: 'gil_test_rune',
      nombre: 'Runa de prueba',
      cara: 'B',
      tipo: 'runa',
      accion: 'Roba',
      numRunas: 2,
      colorIndex: 10,
      posicion: 'abajo',
      estadosAlterados: [],
      applyEffect: true,
    },
  }],
});

const apocalypseSeed = (overrides = {}) => buildSeed({
  mainBox: JSON.stringify('apocalypse'),
  expansions: JSON.stringify(['base', 'apocalypse_adventures']),
  ...overrides,
});

async function openWithGilRune(page, { trackerData, gameState } = {}) {
  await seedStorage(
    page,
    apocalypseSeed({
      ...(trackerData ? { trackerData: JSON.stringify(trackerData) } : {}),
      ...(gameState ? { gameState: JSON.stringify(gameState) } : {}),
    }),
    { keepGameState: true },
  );
  await page.addInitScript((state) => {
    try {
      if (localStorage.getItem('__gil_rune_seeded')) return;
      localStorage.setItem('initRunesState', state);
      localStorage.setItem('__gil_rune_seeded', '1');
    } catch {
      // sin almacenamiento
    }
  }, runeState);
  await openTracker(page);
  await page.evaluate(() => {
    Math.random = () => 0;
  });
}

async function addGilGaroth(page) {
  await page.getByRole('button', { name: 'Eventos', exact: true }).click();
  const add = page.getByTestId('gil-garoth-add');
  await expect(add).toBeEnabled();
  await add.click();
  await page.getByRole('button', { name: 'Eventos', exact: true }).click();
  await expect(page.getByTestId('gil-garoth-bar')).toBeVisible();
}

async function revealNextGilGarothCard(page, expectedNumber) {
  const modal = page.getByTestId('gil-garoth-card-modal');
  for (let i = 0; i < 14; i += 1) {
    if (await modal.count() > 0) break;
    await page.getByTestId('next-turn').click();
    await page.waitForSelector('[data-testid="gil-garoth-card-modal"]', { state: 'visible', timeout: 500 }).catch(() => {});
  }
  await expect(modal).toBeVisible();
  await expect(modal).toContainText(`Batalla por Gil Garoth ${expectedNumber}`);
  const state = await readStorage(page, 'gameState', {});
  expect(state.gilGaroth?.current).toBe(expectedNumber);
  return modal;
}

async function closeGilGarothModal(page) {
  const modal = page.getByTestId('gil-garoth-card-modal');
  await modal.getByRole('button', { name: 'Cerrar' }).click();
  await expect(modal).toHaveCount(0);
}

test.describe('Batalla por Gil Garoth', () => {
  test('deshabilita la mecánica si no hay una carta de runa activa', async ({ page }) => {
    await seedStorage(page, apocalypseSeed());
    await openTracker(page);
    await page.getByRole('button', { name: 'Eventos', exact: true }).click();
    await expect(page.getByTestId('gil-garoth-add')).toBeDisabled();
    await expect(page.getByTestId('gil-garoth-bar')).toHaveCount(0);
  });

  test('revela la carta 1 al resolver una runa y conserva la barra lateral', async ({ page }) => {
    await openWithGilRune(page);
    await addGilGaroth(page);
    await expect(page.getByTestId('gil-garoth-bar')).toContainText('Cartas restantes: 9/9');
    await expect(page.getByTestId('gil-garoth-current')).toContainText('Sin cartas reveladas');

    await revealNextGilGarothCard(page, 1);
    await expect(page.getByTestId('gil-garoth-card-modal')).toContainText('INTIMIDAR 4');
    await closeGilGarothModal(page);

    await expect(page.getByTestId('gil-garoth-bar')).toContainText('Cartas restantes: 8/9');
    await expect(page.getByTestId('gil-garoth-current')).toContainText('Batalla por Gil Garoth 1');
    await page.getByTestId('gil-garoth-view').click();
    await expect(page.getByTestId('gil-garoth-card-modal')).toBeVisible();
    await closeGilGarothModal(page);

    const game = await readStorage(page, 'gameState', {});
    expect(game.gilGaroth.pnjs).toEqual([]);
  });

  test('revela PNJ en su color de generación y resuelve Rescatar con las consecuencias', async ({ page }) => {
    await openWithGilRune(page, {
      gameState: { generationPoints: [{ id: 'gp-gris', color: 'gris' }] },
    });
    await addGilGaroth(page);
    await revealNextGilGarothCard(page, 1);
    await closeGilGarothModal(page);

    await revealNextGilGarothCard(page, 2);
    await expect.poll(async () => {
      const game = await readStorage(page, 'gameState', {});
      return (game.gilGaroth?.pnjs || []).map((pnj) => pnj.kind);
    }).toEqual(['surcadora', 'condotiero']);
    await closeGilGarothModal(page);

    const group = page.getByTestId('generation-group-gris');
    await expect(group.getByTestId('gil-garoth-pnj')).toHaveCount(2);
    await group.getByRole('button', { name: 'Rescatar Surcadora de dunas herida' }).click();

    const firstPrompt = page.getByRole('dialog').filter({ hasText: 'Aliada Avernal' });
    await expect(firstPrompt).toBeVisible();
    await firstPrompt.getByRole('button', { name: 'Aceptar' }).click();

    await expect.poll(async () => {
      const game = await readStorage(page, 'gameState', {});
      const tracker = await readStorage(page, 'trackerData', {});
      return {
        pnjs: (game.gilGaroth?.pnjs || []).map((pnj) => pnj.kind),
        consecuencias: tracker.campRecord?.consecuencias || [],
        followers: (tracker.followers || []).map((entry) => ({ id: entry.id, cohort: entry.cohort })),
      };
    }).toEqual({
      pnjs: ['condotiero'],
      consecuencias: ['aliada_avernal'],
      followers: [{ id: 'surcadora', cohort: true }],
    });

    await group.getByRole('button', { name: 'Rescatar Condotiero herido' }).click();
    const secondPrompt = page.getByRole('dialog').filter({ hasText: 'Aliado Umbraliano' });
    await expect(secondPrompt).toBeVisible();
    await secondPrompt.getByRole('button', { name: 'Cancelar' }).click();

    await expect.poll(async () => {
      const game = await readStorage(page, 'gameState', {});
      const tracker = await readStorage(page, 'trackerData', {});
      return {
        pnjs: (game.gilGaroth?.pnjs || []).map((pnj) => pnj.kind),
        consecuencias: tracker.campRecord?.consecuencias || [],
        followers: (tracker.followers || []).map((entry) => entry.id),
      };
    }).toEqual({
      pnjs: [],
      consecuencias: ['aliada_avernal'],
      followers: ['surcadora'],
    });
  });

  test('la carta 3 invoca el batallón de asalto con cinco héroes', async ({ page }) => {
    const heroes = ['vorn', 'maya', 'lorelai', 'elros', 'jaheen'];
    const roles = ['defensor', 'apoyo', 'lider', 'agresor', 'controlador'];
    await openWithGilRune(page, {
      gameState: { generationPoints: [{ id: 'gp-gris', color: 'gris' }] },
      trackerData: {
        heroes,
        roles: Object.fromEntries(heroes.map((id, index) => [id, roles[index]])),
        enemies: [],
        behaviors: ['estandar'],
        placedHeroes: heroes.map((id, index) => ({ id, role: roles[index], position: index * 2, image: '' })),
      },
    });
    await addGilGaroth(page);
    await revealNextGilGarothCard(page, 1);
    await closeGilGarothModal(page);
    await revealNextGilGarothCard(page, 2);
    await closeGilGarothModal(page);
    await revealNextGilGarothCard(page, 3);

    await expect.poll(async () => {
      const state = await readStorage(page, 'initEnemiesState', {});
      return (state.placedEnemies || [])
        .map((entry) => `${entry.enemy.id}:${entry.enemy.comportamiento}:${entry.enemy.categoria}`)
        .sort();
    }).toEqual([
      'dark_vampire:alternativo:campeon',
      'dark_vampire:alternativo:campeon',
      'shadow_witch:alternativo:campeon',
      'shadow_witch:alternativo:campeon',
      'shadow_witch:alternativo:campeon',
    ]);
    await closeGilGarothModal(page);
  });

  test('la carta 9 invoca Tiradores y Espectros y permanece activa', async ({ page }) => {
    await openWithGilRune(page, {
      gameState: {
        generationPoints: [{ id: 'gp-gris', color: 'gris' }],
        gilGaroth: { active: true, deck: [9], current: 8, pnjs: [] },
      },
    });
    await expect(page.getByTestId('gil-garoth-bar')).toContainText('Cartas restantes: 1/9');
    await expect(page.getByTestId('gil-garoth-current')).toContainText('Batalla por Gil Garoth 8');

    await revealNextGilGarothCard(page, 9);
    await expect.poll(async () => {
      const state = await readStorage(page, 'initEnemiesState', {});
      return (state.placedEnemies || []).map((entry) => entry.enemy.id).sort();
    }).toEqual(['garothian_marksman', 'garothian_revenant']);
    await closeGilGarothModal(page);

    const game = await readStorage(page, 'gameState', {});
    expect(game.gilGaroth).toMatchObject({ current: 9, deck: [] });
    await expect(page.getByTestId('gil-garoth-bar')).toContainText('Cartas restantes: 0/9');

    await revealNextGilGarothCard(page, 9);
    await expect.poll(async () => {
      const state = await readStorage(page, 'initEnemiesState', {});
      return (state.placedEnemies || []).map((entry) => entry.enemy.id).sort();
    }).toEqual([
      'garothian_marksman',
      'garothian_marksman',
      'garothian_revenant',
      'garothian_revenant',
    ]);
    await closeGilGarothModal(page);
  });
});

import { expect, test } from '@playwright/test';
import { buildSeed, openTracker, readStorage, seedStorage } from './helpers';

const CARD = {
  hambre: 'runa_apocalipsis_guarida_hambre',
  guerrera: 'runa_apocalipsis_guarida_guerrera',
  caida: 'runa_apocalipsis_caida_dominio',
  corriente: 'runa_apocalipsis_corriente',
};

const runeState = (id, cara, extra = {}) => JSON.stringify({
  placedRunes: [{
    rune: {
      uuid: `${id}-${cara}`,
      id,
      nombre: id,
      cara,
      tipo: 'runa',
      colorIndex: 10,
      posicion: 'abajo',
      timeTokens: 1,
      estadosAlterados: [],
      ...extra,
    },
  }],
});

async function advanceTurns(page, count) {
  for (let i = 0; i < count; i += 1) {
    const before = await readStorage(page, 'trackerSession', {});
    await page.getByTestId('next-turn').click();
    await expect.poll(async () => {
      const state = await readStorage(page, 'trackerSession', {});
      return `${state.roundNumber}:${state.turnIndex}:${state.previousTurnIndex ?? ''}`;
    }).not.toBe(`${before.roundNumber}:${before.turnIndex}:${before.previousTurnIndex ?? ''}`);
    await page.waitForTimeout(120);
  }
}

async function openWithRune(page, id, cara, extra = {}, trackerData = null, gameState = null) {
  await seedStorage(page, buildSeed({
    mainBox: JSON.stringify('apocalypse'),
    expansions: JSON.stringify(['base', 'apocalypse_adventures']),
    ...(trackerData ? { trackerData: JSON.stringify(trackerData) } : {}),
    ...(gameState ? { gameState: JSON.stringify(gameState) } : {}),
  }), { keepGameState: Boolean(gameState) });
  await openTracker(page);
  await page.evaluate((state) => localStorage.setItem('initRunesState', state), runeState(id, cara, extra));
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.track-slot');
}

test.describe('Ajustes de las runas de Apocalipsis', () => {
  test('Hambre B acumula la bonificación de daño del Jinete', async ({ page }) => {
    await openWithRune(page, CARD.hambre, 'B');
    await page.getByRole('button', { name: /Guarida del Hambre/ }).click();
    await page.getByTestId('hunger-add-damage').click();
    const state = await readStorage(page, 'initRunesState', {});
    expect(state.placedRunes[0].rune.hungerDamageBonus).toBe(1);
  });

  test('Guerrera B invoca enemigos según las consecuencias guardadas', async ({ page }) => {
    const trackerData = {
      heroes: ['vorn'],
      roles: { vorn: 'defensor' },
      enemies: [],
      behaviors: ['estandar'],
      placedHeroes: [{ id: 'vorn', role: 'defensor', position: 0, image: '' }],
      campRecord: { consecuencias: ['enemiga_avernal', 'enemigo_umbraliano'] },
    };
    const gameState = {
      generationPoints: [
        { id: 'gp-rojo', color: 'rojo' },
        { id: 'gp-azul', color: 'azul' },
      ],
    };
    await openWithRune(
      page,
      CARD.guerrera,
      'B',
      { lastDrawnColors: ['rojo', 'azul'], flipAtTurnEnd: true },
      trackerData,
      gameState,
    );
    await page.getByRole('button', { name: /Guarida de la Guerrera/ }).click();
    await page.getByTestId('warrior-summon-dunedancer').click();
    const state = await readStorage(page, 'initEnemiesState', {});
    expect(state.placedEnemies.map((entry) => entry.enemy.id)).toEqual(['hellscar_dunedancer']);
    await page.getByTestId('warrior-summon-condottieri').click();
    await page.getByTestId('warrior-generation-azul').click();
    await expect.poll(async () => {
      const nextState = await readStorage(page, 'initEnemiesState', {});
      return nextState.placedEnemies.map((entry) => entry.enemy.id);
    }).toEqual(['hellscar_dunedancer', 'umbral_condottieri']);
  });

  test('Guerrera A invoca tres Espectros de Garoth con cinco héroes', async ({ page }) => {
    const heroes = ['vorn', 'maya', 'lorelai', 'elros', 'jaheen'];
    const roles = ['defensor', 'apoyo', 'lider', 'agresor', 'controlador'];
    await openWithRune(page, CARD.guerrera, 'A', { lastDrawnColors: ['rojo'], flipAtTurnEnd: true }, {
      heroes,
      roles: Object.fromEntries(heroes.map((id, index) => [id, roles[index]])),
      enemies: [],
      behaviors: ['estandar'],
      placedHeroes: heroes.map((id, index) => ({ id, role: roles[index], position: index * 2, image: '' })),
    }, { generationPoints: [{ id: 'gp-rojo', color: 'rojo' }] });
    await page.getByRole('button', { name: /Guarida de la Guerrera/ }).click();
    await page.getByTestId('warrior-summon').click();
    await expect.poll(async () => {
      const state = await readStorage(page, 'initEnemiesState', {});
      return state.placedEnemies.map((entry) => entry.enemy.id);
    }).toEqual([
      'garothian_revenant',
      'garothian_revenant',
      'garothian_revenant',
    ]);
    const state = await readStorage(page, 'initEnemiesState', {});
    expect(state.placedEnemies.every((entry) => entry.enemy.rune === 'rojo')).toBe(true);
  });

  test('Guerrera A pide elegir ficha de generación si la runa es azul', async ({ page }) => {
    await openWithRune(page, CARD.guerrera, 'A', { lastDrawnColors: ['azul'], flipAtTurnEnd: true }, null, {
      generationPoints: [
        { id: 'gp-rojo', color: 'rojo' },
        { id: 'gp-azul', color: 'azul' },
      ],
    });
    await page.getByRole('button', { name: /Guarida de la Guerrera/ }).click();
    await page.getByTestId('warrior-summon').click();
    const modal = page.getByTestId('gil-garoth-generation-modal');
    await expect(modal).toBeVisible();
    await page.getByTestId('warrior-generation-rojo').click();
    await expect.poll(async () => {
      const state = await readStorage(page, 'initEnemiesState', {});
      return state.placedEnemies.map((entry) => entry.enemy.id);
    }).toEqual(['garothian_revenant']);
  });

  test('Guerrera B pregunta las consecuencias que faltan y crea Acompañantes', async ({ page }) => {
    await openWithRune(page, CARD.guerrera, 'B', { lastDrawnColors: ['rojo', 'azul'], flipAtTurnEnd: true }, {
      heroes: ['vorn'],
      roles: { vorn: 'defensor' },
      enemies: [],
      behaviors: ['estandar'],
      placedHeroes: [{ id: 'vorn', role: 'defensor', position: 0, image: '' }],
    }, {
      generationPoints: [
        { id: 'gp-rojo', color: 'rojo' },
        { id: 'gp-azul', color: 'azul' },
      ],
    });
    await page.getByRole('button', { name: /Guarida de la Guerrera/ }).click();
    await page.getByTestId('warrior-summon-dunedancer').click();
    const answer = async (text, button) => {
      const dialog = page.getByRole('dialog').filter({ hasText: text });
      await expect(dialog).toBeVisible();
      await dialog.getByRole('button', { name: button, exact: true }).click();
    };
    await answer('Enemiga Avernal', 'No');
    await answer('Aliada Avernal', 'Sí');
    await answer('Enemigo Umbraliano', 'No');
    await answer('Aliado Umbraliano', 'Sí');
    await expect.poll(async () => {
      const data = await readStorage(page, 'trackerData', {});
      return (data.followers || []).map((entry) => entry.id);
    }).toEqual(['surcadora']);
    await page.getByTestId('warrior-summon-condottieri').click();
    await page.getByTestId('warrior-generation-azul').click();
    await expect.poll(async () => {
      const data = await readStorage(page, 'trackerData', {});
      return (data.followers || []).map((entry) => entry.id);
    }).toEqual(['surcadora', 'condotierro']);
    const data = await readStorage(page, 'trackerData', {});
    expect(data.campRecord.consecuencias).toEqual(expect.arrayContaining(['aliada_avernal', 'aliado_umbraliano']));
  });

  test('Guarida de la Guerrera añadida desde el menú se voltea al terminar su turno', async ({ page }) => {
    await seedStorage(page, buildSeed({
      mainBox: JSON.stringify('apocalypse'),
      expansions: JSON.stringify(['base', 'apocalypse_adventures']),
    }));
    await openTracker(page);
    await page.getByRole('button', { name: 'Runas', exact: true }).click();
    const card = page.getByTestId(`despertar-rune-${CARD.guerrera}`);
    await card.getByRole('button', { name: 'Guarida de la Guerrera' }).click();
    await expect.poll(async () => {
      const state = await readStorage(page, 'initRunesState', {});
      return state.placedRunes?.[0]?.rune?.flipAtTurnEnd;
    }).toBe(true);
    await page.getByTestId('close-menu').click();
    await advanceTurns(page, 3);
    await expect.poll(async () => {
      const state = await readStorage(page, 'initRunesState', {});
      return state.placedRunes[0].rune.cara;
    }).toBe('B');
  });

  test('Guerrera solo comprueba las consecuencias al llegar al turno de la cara B', async ({ page }) => {
    await openWithRune(page, CARD.guerrera, 'A', { flipAtTurnEnd: true, numRunas: 1 }, {
      heroes: ['vorn'],
      roles: { vorn: 'defensor' },
      enemies: [],
      behaviors: ['estandar'],
      placedHeroes: [{ id: 'vorn', role: 'defensor', position: 0, image: '' }],
    }, {
      availableTiles: [{ uuid: 'tile-rojo', runa: 'rojo' }],
      generationPoints: [{ id: 'gp-rojo', color: 'rojo' }],
    });
    await advanceTurns(page, 3);
    const dialog = page.getByRole('dialog').filter({ hasText: 'Enemiga Avernal' });
    await expect(dialog).toHaveCount(0);
    const flipped = await readStorage(page, 'initRunesState', {});
    expect(flipped.placedRunes[0].rune.cara).toBe('B');
    expect(flipped.placedRunes[0].rune.warriorFaceBInitialized).toBeFalsy();
    for (let i = 0; i < 6 && !(await dialog.isVisible()); i += 1) {
      await advanceTurns(page, 1);
    }
    await expect(dialog).toBeVisible();
    for (const [label, value] of [
      ['Enemiga Avernal', 'No'],
      ['Aliada Avernal', 'No'],
      ['Enemigo Umbraliano', 'No'],
      ['Aliado Umbraliano', 'No'],
    ]) {
      const prompt = page.getByRole('dialog').filter({ hasText: label });
      await expect(prompt).toBeVisible();
      await prompt.getByRole('button', { name: value, exact: true }).click();
    }
    await expect(dialog).toHaveCount(0);
  });

  test('Guerrera A invoca automáticamente al resolver su turno', async ({ page }) => {
    await openWithRune(page, CARD.guerrera, 'A', { flipAtTurnEnd: true, numRunas: 1 }, {
      heroes: ['vorn'],
      roles: { vorn: 'defensor' },
      enemies: [],
      behaviors: ['estandar'],
      placedHeroes: [{ id: 'vorn', role: 'defensor', position: 0, image: '' }],
    }, {
      availableTiles: [{ uuid: 'tile-rojo', runa: 'rojo' }],
      generationPoints: [{ id: 'gp-rojo', color: 'rojo' }],
    });
    await advanceTurns(page, 2);
    await expect.poll(async () => {
      const state = await readStorage(page, 'initEnemiesState', {});
      return state.placedEnemies.map((entry) => entry.enemy.id);
    }).toEqual(['garothian_revenant']);
  });

  test('Guerrera B invoca automáticamente según las consecuencias al resolver su turno', async ({ page }) => {
    await page.addInitScript(() => {
      Math.random = () => 0;
    });
    await openWithRune(page, CARD.guerrera, 'B', { flipAtTurnEnd: true, numRunas: 2 }, {
      heroes: ['vorn'],
      roles: { vorn: 'defensor' },
      enemies: [],
      behaviors: ['estandar'],
      placedHeroes: [{ id: 'vorn', role: 'defensor', position: 0, image: '' }],
      campRecord: { consecuencias: ['aliada_avernal', 'enemigo_umbraliano'] },
    }, {
      availableTiles: [
        { uuid: 'tile-rojo', runa: 'rojo' },
        { uuid: 'tile-azul', runa: 'azul' },
      ],
      generationPoints: [
        { id: 'gp-rojo', color: 'rojo' },
        { id: 'gp-azul', color: 'azul' },
      ],
    });
    await advanceTurns(page, 2);
    await page.getByTestId('warrior-generation-azul').click();
    await expect.poll(async () => {
      const state = await readStorage(page, 'initEnemiesState', {});
      return state.placedEnemies.map((entry) => entry.enemy.id);
    }).toEqual(['umbral_condottieri']);
    await expect.poll(async () => {
      const data = await readStorage(page, 'trackerData', {});
      return (data.followers || []).map((entry) => entry.id);
    }).toEqual(['surcadora']);
  });

  test('Caída se voltea al terminar su turno', async ({ page }) => {
    await openWithRune(page, CARD.caida, 'A', { flipAtTurnEnd: true });
    await advanceTurns(page, 3);
    await expect.poll(async () => {
      const state = await readStorage(page, 'initRunesState', {});
      return state.placedRunes[0].rune.cara;
    }).toBe('B');
  });

  test('Corriente B gana su primera ficha al llegar su turno y después la reduce', async ({ page }) => {
    await openWithRune(page, CARD.corriente, 'B', { timeStartsOnTurn: true, timeTokens: 0 });
    await advanceTurns(page, 4);
    await expect.poll(async () => {
      const state = await readStorage(page, 'initRunesState', {});
      return state.placedRunes[0].rune.cara;
    }).toBe('B');
    const state = await readStorage(page, 'initRunesState', {});
    const rune = state.placedRunes[0].rune;
    expect(rune.timeStarted).toBe(true);
    expect(rune.estadosAlterados.find((estado) => estado.id === 'TIEMPO').count).toBe(0);
  });
});

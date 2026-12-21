import { expect, test } from '@playwright/test';
import {
  answerBossTrackPrompt,
  buildSeed,
  openTracker,
  readStorage,
  seedStorage,
} from './helpers';

const apocalypseSeed = (overrides = {}) => buildSeed({
  mainBox: JSON.stringify('apocalypse'),
  expansions: JSON.stringify(['base', 'apocalypse_adventures']),
  ...overrides,
});

function enemyEntry(uuid, overrides = {}) {
  const position = overrides.position ?? 1;
  const runeByPosition = { 1: 'naranja', 3: 'verde', 5: 'azul', 7: 'rojo', 9: 'gris' };
  return {
    enemy: {
      uuid,
      id: 'skeleton_archer',
      nombre: 'Skeleton Archer',
      name: 'Skeleton Archer',
      color: 'blanco',
      categoria: 'soldado',
      comportamiento: 'estandar',
      rune: runeByPosition[position] || 'naranja',
      runePosition: 'arriba',
      position,
      vida: 1,
      vidaMax: 12,
      movimiento: 3,
      ataque: 2,
      tipo_ataque: 'cuerpo',
      capacidades: ['ANDANADA 2'],
      capacidadesOriginales: ['ANDANADA 2'],
      inmunidad: [],
      estadosAlterados: [],
      imagen: '',
      tipo: 'enemigo',
      ...overrides,
    },
  };
}

function specialEntry(uuid, overrides = {}) {
  const position = overrides.position ?? 3;
  const runeByPosition = { 1: 'naranja', 3: 'verde', 5: 'azul', 7: 'rojo', 9: 'gris' };
  return {
    enemy: {
      uuid,
      id: 'e2e-special-card',
      nombre: 'Carta especial E2E',
      name: 'Carta especial E2E',
      tipo: 'especial',
      bocaAbajo: true,
      color: 'blanco',
      categoria: 'comandante',
      rune: runeByPosition[position] || 'verde',
      runePosition: 'arriba',
      position,
      estadosAlterados: [],
      ...overrides,
    },
  };
}

function enemiesState(entries) {
  return JSON.stringify({
    placedEnemies: entries,
    huespedActivo: false,
    acechoActivo: false,
    invadidosActivo: false,
    oscuridadActivo: false,
    asaltoActivo: false,
    usedColors: [],
    usedColorsBig: [],
    enemyColorMap: {},
  });
}

async function openApocalypse(page, entries = [], overrides = {}) {
  await seedStorage(page, apocalypseSeed({
    initEnemiesState: enemiesState(entries),
    ...overrides,
  }), { keepGameState: true });
  await openTracker(page);
}

async function toggleEvents(page) {
  await page.getByRole('button', { name: 'Eventos', exact: true }).click();
}

async function openEnemy(page, uuid) {
  await page.locator(`[data-enemy-card="${uuid}"]`).click();
  return page.getByRole('dialog');
}

async function reduceByOne(page, uuid) {
  const dialog = await openEnemy(page, uuid);
  await dialog.getByRole('button', { name: 'Vida −1' }).click();
  return dialog;
}

const ATROZ_RUNE = {
  uuid: 'e2e-atroz',
  id: 'incursion_despertar_atroz',
  nombre: 'Incursión Atroz',
  cara: 'A',
  tipo: 'incursion',
  posicion: 'arriba',
  accion: 'Manifiesta',
  numRunas: 1,
  incursion: {
    counts: { A: [1, 2, 3], B: [0, 1, 2] },
    requiresNoMonsters: true,
    spawnSource: 'pile',
  },
  scenarioMonsterId: 'plague_carrier',
  colorIndex: 10,
  estadosAlterados: [],
};

const ATROZ_PILA = {
  id: 'e2e-atroz-pila',
  numPila: 1,
  estado: 'activa',
  tiles: ['naranja', 'verde', 'azul', 'rojo', 'gris'].map((runa) => ({
    uuid: `e2e-atroz-tile-${runa}`,
    runa,
  })),
};

async function openAtrozScenario(page, face = 'unaware') {
  await openApocalypse(page, [], {
    gameState: JSON.stringify({ pilas: [ATROZ_PILA] }),
  });
  await page.evaluate((rune) => {
    localStorage.setItem('initRunesState', JSON.stringify({ placedRunes: [{ rune }] }));
  }, ATROZ_RUNE);
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.track-slot');

  await toggleEvents(page);
  await page.getByTestId('unaware-monsters-add').click();
  if (face === 'aware') {
    await page.getByTestId('unaware-face-aware').click();
  }
  await expect(page.getByTestId('unaware-monsters-panel')).toBeVisible();
}

async function advanceToAtroz(page) {
  const placement = page.getByRole('dialog').filter({ hasText: 'Invocar monstruo' });
  const panel = page.getByTestId('turn-control-panel');
  for (let attempt = 0; attempt < 16; attempt += 1) {
    if (await placement.count() > 0) return 'placement';
    if ((await panel.innerText()).includes('Incursión Atroz')) return 'atroz';
    await page.getByTestId('next-turn').evaluate((button) => button.click());
    await page.waitForTimeout(150);
  }
  return 'none';
}

test.describe('Monstruos Distraídos, Mazo Monstruos Polimorfos y Hilo de Vida Compartido', () => {
  test('Monstruos Distraídos muestra el mazo, oculta capacidades y las recupera en Alerta', async ({ page }) => {
    await openApocalypse(page, [enemyEntry('e2e-unaware-a')]);

    await toggleEvents(page);
    await page.getByTestId('unaware-monsters-add').click();

    const panel = page.getByTestId('unaware-monsters-panel');
    await expect(panel).toBeVisible();
    await expect(page.getByTestId('unaware-face-unaware')).toHaveAttribute('data-active', 'true');
    await expect(page.getByTestId('unaware-take-down')).not.toBeChecked();
    await expect(page.getByTestId('unaware-deck-panel')).toBeVisible();
    await expect(page.getByTestId('unaware-deck-remaining')).toHaveText('8');
    await expect(page.locator('[data-enemy-card="e2e-unaware-a"]')
      .getByTestId('enemy-card-face-badge')).toBeVisible();

    let dialog = await openEnemy(page, 'e2e-unaware-a');
    await expect(dialog.getByTestId('enemy-unaware-indicator')).toContainText('Distraído');
    await expect(dialog.getByTestId('enemy-unaware-panel')).toBeVisible();
    await expect(dialog.getByText('ANDANADA 2')).toHaveCount(0);
    await expect(dialog.getByTestId('enemy-polymorph-deck-remaining')).toHaveCount(0);
    await expect(dialog.getByTestId('enemy-polymorph-deck-shuffle')).toHaveCount(0);
    await expect(dialog.getByTestId('enemy-polymorph-deck-reset')).toHaveCount(0);

    await dialog.getByTestId('enemy-polymorph-deck-draw').click();
    const cardModal = page.getByTestId('polymorph-card-modal');
    await expect(cardModal).toBeVisible();
    await cardModal.getByTestId('polymorph-card-resolve').click();
    await expect(cardModal).toHaveCount(0);
    await dialog.getByRole('button', { name: 'Cerrar' }).click();
    await expect(page.getByTestId('unaware-deck-remaining')).toHaveText('7');

    await page.getByTestId('unaware-face-aware').click();
    await expect(page.getByTestId('unaware-face-aware')).toHaveAttribute('data-active', 'true');
    await expect(page.getByTestId('unaware-deck-panel')).toHaveCount(0);

    dialog = await openEnemy(page, 'e2e-unaware-a');
    await expect(dialog.getByTestId('enemy-unaware-indicator')).toContainText('Alerta');
    await expect(dialog.getByText('ANDANADA 2')).toBeVisible();
    await expect(dialog.getByTestId('enemy-unaware-panel')).toHaveCount(0);

    await expect.poll(async () => {
      const game = await readStorage(page, 'gameState', {});
      return {
        active: game.unawareMonsters?.active,
        face: game.unawareMonsters?.face,
        remaining: game.polymorphMonsterDeck?.deck?.length,
        discarded: game.polymorphMonsterDeck?.discarded?.length,
      };
    }).toEqual({ active: true, face: 'aware', remaining: 7, discarded: 1 });
  });

  test('Abatir se puede activar y Alerta vuelve a Distraído al vaciar el track', async ({ page }) => {
    await openApocalypse(page, [enemyEntry('e2e-unaware-b')]);

    await toggleEvents(page);
    await page.getByTestId('unaware-monsters-add').click();

    await page.getByTestId('unaware-take-down').check();
    await expect.poll(async () => {
      const game = await readStorage(page, 'gameState', {});
      return game.unawareMonsters?.takeDown;
    }).toBe(true);

    await page.getByTestId('unaware-face-aware').click();
    await expect(page.getByTestId('unaware-face-aware')).toHaveAttribute('data-active', 'true');

    const dialog = await openEnemy(page, 'e2e-unaware-b');
    await dialog.getByRole('button', { name: /Eliminar/ }).click();
    await expect(page.locator('[data-enemy-card]')).toHaveCount(0);

    await expect.poll(async () => {
      const game = await readStorage(page, 'gameState', {});
      return {
        active: game.unawareMonsters?.active,
        face: game.unawareMonsters?.face,
        takeDown: game.unawareMonsters?.takeDown,
      };
    }).toEqual({ active: true, face: 'unaware', takeDown: true });
    await expect(page.getByTestId('unaware-face-unaware')).toHaveAttribute('data-active', 'true');
    await expect(page.getByTestId('unaware-deck-panel')).toBeVisible();
  });

  test('Abatir muestra su explicación desde el icono de información', async ({ page }) => {
    await openApocalypse(page);

    await toggleEvents(page);
    await page.getByTestId('unaware-monsters-add').click();

    const info = page.getByTestId('unaware-take-down-info');
    const help = page.getByTestId('unaware-take-down-text');

    await expect(info).toBeVisible();
    await expect(help).toBeHidden();
    await expect(info).toHaveAttribute('aria-expanded', 'false');

    await info.hover();
    await expect(help).toBeVisible();
    await expect(help).toContainText('Monstruo Distraído');

    await page.mouse.move(0, 0);
    await expect(help).toBeHidden();

    await info.click();
    await page.mouse.move(0, 0);
    await expect(help).toBeVisible();
    await expect(info).toHaveAttribute('aria-expanded', 'true');

    await info.click();
    await expect(help).toBeHidden();
    await expect(info).toHaveAttribute('aria-expanded', 'false');
  });

  test('la cara se puede cambiar manualmente aunque el track esté vacío', async ({ page }) => {
    await openApocalypse(page);

    await toggleEvents(page);
    await page.getByTestId('unaware-monsters-add').click();
    await expect(page.getByRole('region', { name: 'Eventos' })).toHaveCount(0);

    await page.getByTestId('unaware-face-aware').click();
    await expect(page.getByTestId('unaware-face-aware')).toHaveAttribute('data-active', 'true');
    await expect(page.getByTestId('unaware-deck-panel')).toHaveCount(0);

    await page.getByTestId('unaware-flip').click();
    await expect(page.getByTestId('unaware-face-unaware')).toHaveAttribute('data-active', 'true');
    await expect(page.getByTestId('unaware-deck-panel')).toBeVisible();
  });

  test('Unaware y la mecánica independiente comparten el mismo mazo', async ({ page }) => {
    await openApocalypse(page);

    await toggleEvents(page);
    await page.getByTestId('unaware-monsters-add').click();

    await expect(page.getByTestId('unaware-deck-remaining')).toHaveText('8');
    await page.getByTestId('unaware-deck-draw').click();
    const cardModal = page.getByTestId('polymorph-card-modal');
    await cardModal.getByTestId('polymorph-card-resolve').click();
    await expect(page.getByTestId('unaware-deck-remaining')).toHaveText('7');

    await toggleEvents(page);
    await page.getByTestId('polymorph-deck-add').click();

    const standalone = page.getByTestId('polymorph-deck-mechanic-panel');
    await expect(standalone).toBeVisible();
    await expect(standalone.getByTestId('polymorph-deck-remaining')).toHaveText('7');
    await expect(page.getByTestId('unaware-deck-remaining')).toHaveText('7');

    await toggleEvents(page);
    await page.getByTestId('unaware-monsters-remove').click();
    await toggleEvents(page);

    await expect(page.getByTestId('unaware-monsters-panel')).toHaveCount(0);
    await expect(page.getByTestId('polymorph-deck-mechanic-panel')).toBeVisible();
    await expect(page.getByTestId('polymorph-deck-remaining')).toHaveText('7');
  });

  test('la carta FURIA del mazo polimorfo evoluciona al Monstruo que la roba', async ({ page }) => {
    await openApocalypse(page, [enemyEntry('e2e-unaware-fury')]);

    await toggleEvents(page);
    await page.getByTestId('unaware-monsters-add').click();

    await expect.poll(async () => {
      const game = await readStorage(page, 'gameState', {});
      return Boolean(game.unawareMonsters?.active && Array.isArray(game.polymorphMonsterDeck?.deck));
    }).toBe(true);

    await page.evaluate(() => {
      const game = JSON.parse(localStorage.getItem('gameState') || '{}');
      const furyId = 'polymorph_monster_forward_2';
      game.polymorphMonsterDeck = {
        ...game.polymorphMonsterDeck,
        deck: [
          furyId,
          ...(game.polymorphMonsterDeck?.deck || []).filter((id) => id !== furyId),
        ],
        discarded: [],
        current: null,
      };
      localStorage.setItem('gameState', JSON.stringify(game));
    });
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.track-slot');

    const dialog = await openEnemy(page, 'e2e-unaware-fury');
    await dialog.getByTestId('enemy-polymorph-deck-draw').click();
    const cardModal = page.getByTestId('polymorph-card-modal');
    await expect(cardModal).toBeVisible();
    await expect(cardModal).toContainText('FURIA');
    await cardModal.getByTestId('polymorph-card-resolve').click();
    await expect(cardModal).toHaveCount(0);

    await expect.poll(async () => {
      const state = await readStorage(page, 'initEnemiesState', {});
      const entry = state.placedEnemies?.find((item) => item.enemy.uuid === 'e2e-unaware-fury');
      return {
        ataque: entry?.enemy?.ataque,
        movimiento: entry?.enemy?.movimiento,
      };
    }).toEqual({ ataque: 4, movimiento: 4 });
  });

  test('Hilo de Vida Compartido retiene a los enemigos a 0 y los derrota a todos a la vez', async ({ page }) => {
    await openApocalypse(page, [
      enemyEntry('e2e-life-a', { position: 1 }),
      enemyEntry('e2e-life-b', { position: 3 }),
    ]);

    await toggleEvents(page);
    await page.getByTestId('shared-lifeline-add').click();

    const notice = page.getByTestId('shared-lifeline-notice');
    await expect(notice).toBeVisible();
    await expect(notice).toContainText('Hilo de Vida Compartido');
    await expect(page.getByTestId('shared-lifeline-enemy')).toHaveCount(2);
    await expect(page.locator('[data-enemy-card="e2e-life-a"]')
      .getByTestId('enemy-card-shared-lifeline-badge')).toHaveText('HVC');

    const dialogA = await reduceByOne(page, 'e2e-life-a');
    await expect.poll(async () => {
      const state = await readStorage(page, 'initEnemiesState', {});
      const entry = state.placedEnemies?.find((item) => item.enemy.uuid === 'e2e-life-a');
      return entry?.enemy?.vida;
    }).toBe(0);
    await dialogA.getByRole('button', { name: 'Cerrar' }).click();
    await expect(page.locator('[data-enemy-card="e2e-life-a"]')).toBeVisible();
    await expect(page.locator('[data-enemy-card="e2e-life-b"]')).toBeVisible();
    await expect(page.getByTestId('shared-lifeline-enemy')).toHaveCount(2);

    const dialogB = await reduceByOne(page, 'e2e-life-b');
    await expect(page.locator('[data-enemy-card]')).toHaveCount(0);
    await expect(dialogB).toHaveCount(0);
    await expect.poll(async () => {
      const state = await readStorage(page, 'initEnemiesState', {});
      return state.placedEnemies?.length ?? 0;
    }).toBe(0);
    await expect(page.getByTestId('shared-lifeline-panel')).toContainText('No hay enemigos marcados');
  });

  test('Hilo de Vida Compartido solo marca a los presentes y al desactivarse limpia los retenidos', async ({ page }) => {
    await openApocalypse(page, [
      enemyEntry('e2e-life-c', { position: 1 }),
      enemyEntry('e2e-life-d', { position: 3 }),
    ]);

    await toggleEvents(page);
    await page.getByTestId('shared-lifeline-add').click();

    await page.evaluate((newEnemy) => {
      const state = JSON.parse(localStorage.getItem('initEnemiesState') || '{}');
      state.placedEnemies = [...(state.placedEnemies || []), newEnemy];
      localStorage.setItem('initEnemiesState', JSON.stringify(state));
    }, enemyEntry('e2e-life-later', { position: 5 }));
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.track-slot');

    await expect(page.getByTestId('shared-lifeline-enemy')).toHaveCount(2);
    await expect(page.locator('[data-enemy-card="e2e-life-later"]')
      .getByTestId('enemy-card-shared-lifeline-badge')).toHaveCount(0);

    const dialog = await reduceByOne(page, 'e2e-life-c');
    await expect.poll(async () => {
      const state = await readStorage(page, 'initEnemiesState', {});
      const entry = state.placedEnemies?.find((item) => item.enemy.uuid === 'e2e-life-c');
      return entry?.enemy?.vida;
    }).toBe(0);
    await dialog.getByRole('button', { name: 'Cerrar' }).click();
    await expect(page.locator('[data-enemy-card="e2e-life-c"]')).toBeVisible();

    await toggleEvents(page);
    await page.getByTestId('shared-lifeline-remove').click();
    await toggleEvents(page);

    await expect(page.getByTestId('shared-lifeline-notice')).toHaveCount(0);
    await expect(page.locator('[data-enemy-card="e2e-life-c"]')).toHaveCount(0);
    await expect(page.locator('[data-enemy-card="e2e-life-d"]')).toBeVisible();
    await expect(page.locator('[data-enemy-card="e2e-life-later"]')).toBeVisible();
    await expect.poll(async () => {
      const game = await readStorage(page, 'gameState', {});
      return game.sharedLifeline?.active;
    }).toBe(false);
  });

  test('Hilo de Vida Compartido mantiene a 0 a un enemigo marcado cuando llega su turno', async ({ page }) => {
    await openApocalypse(page, [
      enemyEntry('e2e-life-turn-a', { position: 1, id: 'rotten_flesh' }),
      enemyEntry('e2e-life-turn-b', { position: 3 }),
    ]);

    await toggleEvents(page);
    await page.getByTestId('shared-lifeline-add').click();

    const dialog = await reduceByOne(page, 'e2e-life-turn-a');
    await expect.poll(async () => {
      const state = await readStorage(page, 'initEnemiesState', {});
      const entry = state.placedEnemies?.find((item) => item.enemy.uuid === 'e2e-life-turn-a');
      return entry?.enemy?.vida;
    }).toBe(0);
    await dialog.getByRole('button', { name: 'Cerrar' }).click();

    let reachedATurn = false;
    for (let index = 0; index < 12; index += 1) {
      await page.getByTestId('next-turn').click();
      await page.waitForTimeout(400);
      await expect(page.locator('[data-enemy-card="e2e-life-turn-a"]')).toBeVisible();
      if (await page.locator(
        '[data-current-turn="true"] [data-enemy-card="e2e-life-turn-a"]',
      ).count() > 0) {
        reachedATurn = true;
        break;
      }
    }
    expect(reachedATurn).toBe(true);

    await page.getByTestId('next-turn').click();
    await page.waitForTimeout(400);
    await expect(page.locator('[data-enemy-card="e2e-life-turn-a"]')).toBeVisible();
    await expect(page.locator('[data-enemy-card="e2e-life-turn-b"]')).toBeVisible();
    await expect.poll(async () => {
      const state = await readStorage(page, 'initEnemiesState', {});
      return state.placedEnemies?.map((entry) => entry.enemy.vida);
    }).toEqual([0, 1]);
  });

  test('Hilo de Vida Compartido mantiene al marcado tras el daño de estado al inicio del turno', async ({ page }) => {
    await openApocalypse(page, [
      enemyEntry('e2e-life-status-a', {
        position: 1,
        id: 'skeleton_archer',
        estadosAlterados: [{ id: 'VENENO_I', count: 1 }],
      }),
      enemyEntry('e2e-life-status-b', { position: 3 }),
    ]);

    await toggleEvents(page);
    await page.getByTestId('shared-lifeline-add').click();

    let reachedATurn = false;
    for (let index = 0; index < 12; index += 1) {
      await page.getByTestId('next-turn').click();
      await page.waitForTimeout(400);
      await expect(page.locator('[data-enemy-card="e2e-life-status-a"]')).toBeVisible();
      if (await page.locator(
        '[data-current-turn="true"] [data-enemy-card="e2e-life-status-a"]',
      ).count() > 0) {
        reachedATurn = true;
        break;
      }
    }
    expect(reachedATurn).toBe(true);

    await expect(page.locator('[data-enemy-card="e2e-life-status-a"]')).toBeVisible();
    await expect(page.locator('[data-enemy-card="e2e-life-status-b"]')).toBeVisible();
    await expect.poll(async () => {
      const state = await readStorage(page, 'initEnemiesState', {});
      return state.placedEnemies?.map((entry) => entry.enemy.vida);
    }).toEqual([0, 1]);
  });

  test('Hilo de Vida Compartido excluye cartas especiales sin Vida al marcar y al eliminar', async ({ page }) => {
    await openApocalypse(page, [
      enemyEntry('e2e-life-special-a', { position: 1 }),
      specialEntry('e2e-life-special-card', { position: 3 }),
    ]);

    await toggleEvents(page);
    await page.getByTestId('shared-lifeline-add').click();

    const notice = page.getByTestId('shared-lifeline-notice');
    await expect(notice).toBeVisible();
    await expect(notice.getByTestId('shared-lifeline-enemy')).toHaveCount(1);
    await expect(notice).not.toContainText('Carta especial E2E');
    await expect.poll(async () => {
      const game = await readStorage(page, 'gameState', {});
      return game.sharedLifeline?.enemyUuids;
    }).toEqual(['e2e-life-special-a']);

    // Estado antiguo: la carta especial quedó guardada en el snapshot de marcados.
    await page.evaluate(() => {
      const game = JSON.parse(localStorage.getItem('gameState') || '{}');
      game.sharedLifeline = {
        active: true,
        enemyUuids: ['e2e-life-special-a', 'e2e-life-special-card'],
      };
      localStorage.setItem('gameState', JSON.stringify(game));
    });
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.track-slot');
    await expect(page.getByTestId('shared-lifeline-enemy')).toHaveCount(1);

    await reduceByOne(page, 'e2e-life-special-a');
    await expect(page.locator('[data-enemy-card="e2e-life-special-a"]')).toHaveCount(0);
    await expect.poll(async () => {
      const state = await readStorage(page, 'initEnemiesState', {});
      return state.placedEnemies?.map((entry) => entry.enemy.uuid);
    }).toEqual(['e2e-life-special-card']);
    await expect(page.getByTestId('shared-lifeline-enemy')).toHaveCount(0);
  });

  test('Monstruos Distraídos oculta las cartas de ataque de comandante y no las de jefe', async ({ page }) => {
    await openApocalypse(page, [
      enemyEntry('e2e-unaware-commander', { position: 5, categoria: 'comandante' }),
      specialEntry('e2e-unaware-commander-card', {
        position: 1,
        bocaAbajo: false,
        nombre: 'Carta de comandante E2E',
        sourceEnemyUUID: 'e2e-unaware-commander',
      }),
      specialEntry('e2e-unaware-boss-card', {
        position: 3,
        bocaAbajo: false,
        nombre: 'Carta de jefe E2E',
        categoria: 'jefe',
      }),
    ]);

    await toggleEvents(page);
    await page.getByTestId('unaware-monsters-add').click();

    await expect.poll(async () => {
      const game = await readStorage(page, 'gameState', {});
      return Boolean(game.unawareMonsters?.active && Array.isArray(game.polymorphMonsterDeck?.deck));
    }).toBe(true);

    await page.evaluate(() => {
      const game = JSON.parse(localStorage.getItem('gameState') || '{}');
      const furyId = 'polymorph_monster_forward_2';
      game.polymorphMonsterDeck = {
        ...game.polymorphMonsterDeck,
        deck: [
          furyId,
          ...(game.polymorphMonsterDeck?.deck || []).filter((id) => id !== furyId),
        ],
        discarded: [],
        current: null,
      };
      localStorage.setItem('gameState', JSON.stringify(game));
    });
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.track-slot');

    const hiddenCard = page.locator('[data-testid="commander-attack-card"][data-unaware-hidden="true"]');
    const normalCards = page.locator('[data-testid="commander-attack-card"]:not([data-unaware-hidden="true"])');
    await expect(hiddenCard).toHaveCount(1);
    await expect(hiddenCard).toContainText('🂠');
    await expect(hiddenCard).not.toContainText('Carta de comandante E2E');
    await expect(normalCards).toHaveCount(1);
    await expect(normalCards).toContainText('Carta de jefe E2E');

    await normalCards.click();
    await expect(page.getByTestId('commander-unaware-modal')).toHaveCount(0);
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);

    await hiddenCard.click();
    const hiddenModal = page.getByTestId('commander-unaware-modal');
    await expect(hiddenModal).toBeVisible();
    await expect(hiddenModal).toContainText('Carta de ataque oculta');
    await expect(hiddenModal).not.toContainText('Carta de comandante E2E');
    await expect(hiddenModal).not.toContainText('E2E_COMMANDER');
    await expect(hiddenModal.getByTestId('commander-unaware-deck-remaining')).toHaveCount(0);
    await expect(hiddenModal.getByTestId('commander-unaware-deck-shuffle')).toHaveCount(0);
    await expect(hiddenModal.getByTestId('commander-unaware-deck-reset')).toHaveCount(0);

    await hiddenModal.getByTestId('commander-unaware-deck-draw').click();
    const cardModal = page.getByTestId('polymorph-card-modal');
    await expect(cardModal).toBeVisible();
    await expect(cardModal).toContainText('FURIA');
    await cardModal.getByTestId('polymorph-card-resolve').click();
    await expect(cardModal).toHaveCount(0);

    await expect.poll(async () => {
      const state = await readStorage(page, 'initEnemiesState', {});
      const entry = state.placedEnemies?.find((item) => item.enemy.uuid === 'e2e-unaware-commander');
      return { ataque: entry?.enemy?.ataque, movimiento: entry?.enemy?.movimiento };
    }).toEqual({ ataque: 4, movimiento: 4 });

    await hiddenModal.getByRole('button', { name: 'Cerrar' }).last().click();
    await expect(hiddenModal).toHaveCount(0);

    await page.getByTestId('simplified-toggle').click();
    const simplifiedHidden = page.locator('[data-simplified-enemy="true"][data-unaware-hidden="true"]');
    await expect(simplifiedHidden).toHaveCount(1);
    await expect(simplifiedHidden).not.toContainText('Carta de comandante E2E');
    await simplifiedHidden.click();
    await expect(page.getByTestId('commander-unaware-modal')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('commander-unaware-modal')).toHaveCount(0);
    await page.getByTestId('simplified-toggle').click();

    await page.getByTestId('unaware-face-aware').click();
    await expect(hiddenCard).toHaveCount(0);
    await expect(page.locator('[data-testid="commander-attack-card"]:not([data-unaware-hidden="true"])')).toHaveCount(2);
    await expect(page.locator('[data-testid="commander-attack-card"]', { hasText: 'Carta de comandante E2E' })).toHaveCount(1);
  });

  test('Incursión Atroz no se activa y salta su turno en modo Distraído', async ({ page }) => {
    await openAtrozScenario(page);

    const reached = await advanceToAtroz(page);
    expect(reached).toBe('atroz');

    await expect.poll(async () => page.evaluate(() => {
      const log = JSON.parse(localStorage.getItem('gameLog') || '[]');
      return log.some((entry) => entry.message?.includes('no se activa en modo Distraído'));
    }), { timeout: 5000 }).toBe(true);

    await expect.poll(async () => {
      const text = await page.getByTestId('turn-control-panel').innerText();
      return text.includes('Incursión Atroz');
    }, { timeout: 5000 }).toBe(false);
    await expect(page.getByRole('dialog').filter({ hasText: 'Invocar monstruo' })).toHaveCount(0);

    const runeState = await readStorage(page, 'initRunesState', {});
    const atroz = runeState.placedRunes?.find((entry) => entry.rune.uuid === 'e2e-atroz');
    expect(atroz?.rune?.cara).toBe('A');
  });

  test('Incursión Atroz se juega normal en modo Alerta', async ({ page }) => {
    await openAtrozScenario(page, 'aware');

    const reached = await advanceToAtroz(page);
    expect(reached).not.toBe('none');

    const placement = page.getByRole('dialog').filter({ hasText: 'Invocar monstruo' });
    await expect(placement).toBeVisible();
    await expect.poll(async () => page.evaluate(() => {
      const log = JSON.parse(localStorage.getItem('gameLog') || '[]');
      return log.some((entry) => entry.message?.includes('no se activa en modo Distraído'));
    })).toBe(false);
  });

  test('Invocar un jefe cambia Monstruos Distraídos a Alerta', async ({ page }) => {
    await openApocalypse(page, [], {
      expansions: JSON.stringify(['base', 'apocalypse_adventures', 'infernal_desert']),
    });

    await toggleEvents(page);
    await page.getByTestId('unaware-monsters-add').click();
    await expect(page.getByTestId('unaware-face-unaware')).toHaveAttribute('data-active', 'true');

    await page.getByRole('button', { name: 'Enemigos', exact: true }).first().click();
    await page.locator('#track-menu-enemies button', { hasText: 'Jefe' }).last().click();
    const dialog = page.getByRole('dialog', { name: 'Seleccionar enemigo manualmente' });
    await dialog.getByRole('searchbox').fill('Wermunggdir');
    await dialog.getByRole('button', { name: /Añadir/ }).first().click();
    await answerBossTrackPrompt(page, 'keep');
    for (const [label, value] of [['Cubos de trauma', '2'], ['Cubos de maldición', '3']]) {
      const prompt = page.getByRole('dialog').filter({ hasText: label });
      await prompt.locator('input').fill(value);
      await prompt.getByRole('button', { name: 'Aceptar' }).click();
    }

    await page.keyboard.press('Escape');
    await expect.poll(async () => {
      const game = await readStorage(page, 'gameState', {});
      return game.unawareMonsters?.face;
    }).toBe('aware');
    await expect(page.getByTestId('unaware-face-aware')).toHaveAttribute('data-active', 'true');
  });

  test('la portada muestra la versión 1.1.0 y abre el registro de cambios', async ({ page }) => {
    await seedStorage(page, buildSeed());
    await page.goto('./', { waitUntil: 'networkidle' });

    await expect(page.locator('footer').getByTestId('build-badge')).toContainText('v1.1.0');
    await page.getByTestId('changelog-open').click();

    const modal = page.getByTestId('changelog-modal');
    await expect(modal).toBeVisible();
    await expect(modal).toContainText('Registro de cambios');
    await expect(modal.getByTestId('changelog-entry-1.1.0')).toContainText('Monstruos Distraídos');
    await expect(modal.getByTestId('changelog-entry-1.0.0')).toContainText('Base del control de turnos');

    await page.keyboard.press('Escape');
    await expect(modal).toHaveCount(0);
  });
});

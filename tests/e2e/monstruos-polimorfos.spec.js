import { expect, test } from '@playwright/test';
import {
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

async function openApocalypse(page, entries = []) {
  await seedStorage(page, apocalypseSeed({
    initEnemiesState: enemiesState(entries),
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

import { expect, test } from '@playwright/test';
import { buildSeed, expandAllSceneGroups, openTracker, readStorage, seedStorage } from './helpers';

function apocalypseSeed(overrides = {}) {
  return buildSeed({
    mainBox: JSON.stringify('apocalypse'),
    expansions: JSON.stringify(['base', 'apocalypse_adventures']),
    ...overrides,
  });
}

const twoHeroesTracker = JSON.stringify({
  heroes: ['vorn', 'maya'],
  roles: { vorn: 'defensor', maya: 'lider' },
  enemies: ['skeleton_archer'],
  behaviors: ['estandar'],
  placedHeroes: [
    { id: 'vorn', role: 'defensor', position: 0, image: '' },
    { id: 'maya', role: 'lider', position: 4, image: '' },
  ],
});

async function activateScene(page, id, { sequential = false } = {}) {
  await page.getByRole('button', { name: 'Capítulos', exact: true }).click();
  await expandAllSceneGroups(page);
  await page.getByTestId(`scene-${id}`)
    .getByRole('button', { name: /Activar (capítulo|escena)/ })
    .click();
  if (sequential) {
    await page.getByRole('button', { name: 'Misma distribución' }).click();
  }
}

async function answerPrompt(page, text, buttonName) {
  const prompt = page.getByRole('dialog').filter({ hasText: text });
  await expect(prompt).toBeVisible({ timeout: 15000 });
  await prompt.getByRole('button', {
    name: buttonName,
    exact: typeof buttonName === 'string',
  }).click();
}

async function answerCubes(page) {
  for (const label of ['Cubos de trauma', 'Cubos de maldición']) {
    const prompt = page.getByRole('dialog').filter({ hasText: label });
    await expect(prompt).toBeVisible({ timeout: 15000 });
    await prompt.locator('input').fill('0');
    await prompt.getByRole('button', { name: /^Aceptar$|^Accept$/ }).click();
  }
}

async function answerFamineAdvantage(page) {
  await answerPrompt(
    page,
    /¿El grupo tiene anotado el estado «Ventaja»/,
    'No',
  );
}

test.describe('Escenas de Apocalipsis — Acto 3 (Hambre)', () => {
  test('muestra el Acto 3 con sus capítulos, escenas y marcas secuenciales', async ({ page }) => {
    await seedStorage(page, apocalypseSeed());
    await openTracker(page);
    await page.getByRole('button', { name: 'Capítulos', exact: true }).click();

    const group = page.getByTestId('scene-group-apocalypse_act_3');
    await expect(group).toBeVisible();
    await expect(group).toContainText('Acto 3: Hambre');
    await expect(group).toContainText('3 capítulos');
    await expect(group).toContainText('5 escenas');
    await expect(group).toHaveAttribute('data-act-theme', '3');
    await expect(group.locator('img').first()).toHaveAttribute('src', /apocalypse-act-3/);

    await expandAllSceneGroups(page);
    for (const id of [
      'apocalypse_act3_chapter10',
      'apocalypse_act3_chapter10b',
      'apocalypse_act3_chapter11',
      'apocalypse_act3_chapter11b',
      'apocalypse_act3_chapter12',
      'apocalypse_act3_chapter12b',
      'apocalypse_act3_chapter12c',
      'apocalypse_act3_chapter12d',
    ]) {
      await expect(page.getByTestId(`scene-${id}`)).toBeVisible();
    }

    for (const id of ['apocalypse_act3_chapter11', 'apocalypse_act3_chapter12']) {
      await expect(
        page.getByTestId(`scene-${id}`).getByTestId(`scene-sequential-icon-${id}`),
      ).toBeVisible();
    }
  });

  test('Capítulo 10 activa Unaware, coloca 6 runas de cada color y los enemigos del capítulo', async ({ page }) => {
    await seedStorage(page, apocalypseSeed());
    await openTracker(page);
    await activateScene(page, 'apocalypse_act3_chapter10');

    await expect.poll(async () => {
      const runes = await readStorage(page, 'initRunesState', {});
      const game = await readStorage(page, 'gameState', {});
      const enemies = await readStorage(page, 'initEnemiesState', {});
      return {
        cards: (runes.placedRunes || [])
          .map((entry) => `${entry.rune.id}:${entry.rune.cara}`)
          .sort(),
        counts: game.runes,
        unaware: {
          active: game.unawareMonsters?.active,
          face: game.unawareMonsters?.face,
        },
        enemies: (enemies.placedEnemies || [])
          .map((entry) => `${entry.enemy.id}:${entry.enemy.color}:${entry.enemy.categoria}`)
          .sort(),
      };
    }).toEqual({
      cards: ['runa_base_oscuridad_caza:A'],
      counts: { rojo: 6, azul: 6, verde: 6, naranja: 6, gris: 6 },
      unaware: { active: true, face: 'unaware' },
      enemies: [
        'faceless_conjurer:gris:campeon',
        'faceless_conjurer:gris:campeon',
        'sower_cultist:escenario:escenario',
      ],
    });
  });

  test('Capítulo 11 no cuenta al enemigo fijo en el contador por color de los aleatorios', async ({ page }) => {
    await seedStorage(page, apocalypseSeed());
    await openTracker(page);
    await activateScene(page, 'apocalypse_act3_chapter11', { sequential: true });

    await expect.poll(async () => {
      const log = await readStorage(page, 'gameLog', []);
      return log
        .filter((entry) => entry.kind === 'summon')
        .map((entry) => ({
          fixed: Boolean(entry.summon?.fixed),
          enemyId: entry.summon?.enemyId || null,
          count: entry.summon?.count ?? null,
          badge: entry.badge?.label ?? null,
        }));
    }).toEqual([
      { fixed: true, enemyId: 'faceless_conjurer', count: 1, badge: null },
      { fixed: false, enemyId: null, count: null, badge: 'G1' },
    ]);

    await page.getByTestId('history-toggle').click();
    await expect(page.getByTestId('history-summon-fixed')).toHaveCount(1);
    await expect(page.getByTestId('history-summon-fixed')).toHaveAttribute('data-enemy-id', 'faceless_conjurer');
    await expect(page.getByTestId('history-summon-fixed')).toHaveAttribute('data-count', '1');
    await expect(page.getByTestId('history-summon-count')).toHaveText('1');
    await expect(page.getByTestId('history-summon-badge')).toHaveCount(1);
    await expect(page.getByTestId('history-summon-badge')).toHaveText('G1');
  });

  test('Escena 10B pregunta por enemigos y Nodos, conserva el medidor y pasa el turno al siguiente Héroe', async ({ page }) => {
    await seedStorage(page, apocalypseSeed({
      trackerData: twoHeroesTracker,
    }));
    await openTracker(page);
    await activateScene(page, 'apocalypse_act3_chapter10');

    await expect.poll(async () => {
      const enemies = await readStorage(page, 'initEnemiesState', {});
      return (enemies.placedEnemies || []).length;
    }).toBe(5);

    const gameWithNode = await readStorage(page, 'gameState', {});
    await page.evaluate((game) => {
      localStorage.setItem('gameState', JSON.stringify({
        ...game,
        nodosOscuridad: [{
          id: 'e2e-act3-node',
          tiles: [
            { id: 'e2e-act3-tile-naranja', runa: 'naranja' },
            { id: 'e2e-act3-tile-verde', runa: 'verde' },
          ],
          estado: 'activa',
          numPila: 1,
        }],
      }));
    }, gameWithNode);
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.track-slot');

    const before = {
      enemies: await readStorage(page, 'initEnemiesState', {}),
      runes: await readStorage(page, 'initRunesState', {}),
      game: await readStorage(page, 'gameState', {}),
    };
    const beforeUuids = (before.enemies.placedEnemies || []).map((entry) => entry.enemy.uuid);
    const beforeCards = (before.runes.placedRunes || [])
      .map((entry) => `${entry.rune.id}:${entry.rune.cara}`)
      .sort();
    const expectedRunes = {
      ...before.game.runes,
      naranja: (before.game.runes?.naranja || 0) + 1,
      verde: (before.game.runes?.verde || 0) + 1,
    };

    await page.getByTestId('next-turn').click();
    await expect(page.locator('[data-current-turn="true"]')).toContainText('Vorn');

    await activateScene(page, 'apocalypse_act3_chapter10b');

    const enemyPrompt = page.getByRole('dialog').filter({ hasText: '¿Quieres retirar a' });
    for (let index = 0; index < beforeUuids.length; index += 1) {
      await expect(enemyPrompt).toBeVisible({ timeout: 15000 });
      await enemyPrompt.getByRole('button', {
        name: index === 0 ? 'Retirar' : 'Conservar',
        exact: true,
      }).click();
      await page.waitForTimeout(80);
    }

    await answerPrompt(
      page,
      '¿Quieres retirar este Nodo de Oscuridad activo?',
      'Retirar',
    );
    await answerFamineAdvantage(page);

    await expect.poll(async () => {
      const runes = await readStorage(page, 'initRunesState', {});
      const game = await readStorage(page, 'gameState', {});
      const enemies = await readStorage(page, 'initEnemiesState', {});
      const placed = enemies.placedEnemies || [];
      const boss = placed.find((entry) => entry.enemy.id === 'famine_horsemen');
      return {
        boss: boss?.enemy?.categoria,
        kept: beforeUuids.filter((uuid) => (
          placed.some((entry) => entry.enemy.uuid === uuid)
        )).length,
        bossAttackCards: placed.filter((entry) => entry.enemy.tipo === 'especial').length,
        removed: beforeUuids.filter((uuid) => (
          !placed.some((entry) => entry.enemy.uuid === uuid)
        )).length,
        cards: (runes.placedRunes || [])
          .map((entry) => `${entry.rune.id}:${entry.rune.cara}`)
          .sort(),
        runes: game.runes,
        nodes: (game.nodosOscuridad || []).length,
        face: game.unawareMonsters?.face,
      };
    }).toEqual({
      boss: 'jefe',
      kept: beforeUuids.length - 1,
      bossAttackCards: 2,
      removed: 1,
      cards: beforeCards,
      runes: expectedRunes,
      nodes: 0,
      face: 'aware',
    });

    await expect(page.locator('[data-current-turn="true"]')).toContainText('Maya');
  });

  test('Capítulo 11 y su Escena añaden a los Hermanos, comparten vida y activan Fantasmas de Vidas Pasadas', async ({ page }) => {
    await seedStorage(page, apocalypseSeed());
    await openTracker(page);
    await activateScene(page, 'apocalypse_act3_chapter11', { sequential: true });

    await expect.poll(async () => {
      const runes = await readStorage(page, 'initRunesState', {});
      const game = await readStorage(page, 'gameState', {});
      const enemies = await readStorage(page, 'initEnemiesState', {});
      return {
        cards: (runes.placedRunes || [])
          .map((entry) => `${entry.rune.id}:${entry.rune.cara}`)
          .sort(),
        unaware: {
          active: game.unawareMonsters?.active,
          face: game.unawareMonsters?.face,
        },
        enemyCount: (enemies.placedEnemies || []).length,
      };
    }).toEqual({
      cards: ['runa_apocalipsis_ola_devoradora:A'],
      unaware: { active: true, face: 'aware' },
      enemyCount: 2,
    });

    await activateScene(page, 'apocalypse_act3_chapter11b');

    const pcDialog = page.getByRole('dialog').filter({ hasText: 'Baraja de comandante' });
    await expect(pcDialog).toBeVisible({ timeout: 15000 });
    await pcDialog.getByRole('button', { name: 'Confirmar', exact: true }).click();

    await answerPrompt(
      page,
      /¿El grupo tiene el estado «Fantasmas de Vidas Pasadas»/,
      'No',
    );
    await answerPrompt(
      page,
      /¿Quieres activar el estado «Fantasmas de Vidas Pasadas» para el grupo\?/,
      'Sí',
    );

    await expect.poll(async () => {
      const runes = await readStorage(page, 'initRunesState', {});
      const game = await readStorage(page, 'gameState', {});
      const enemies = await readStorage(page, 'initEnemiesState', {});
      const tracker = await readStorage(page, 'trackerData', {});
      const placed = enemies.placedEnemies || [];
      const commanders = placed.filter((entry) => (
        ['hero_lorennor', 'hero_uldannor'].includes(entry.enemy.id)
      ));
      const sharedUuids = game.sharedLifeline?.enemyUuids || [];
      return {
        commanders: commanders.map((entry) => entry.enemy.id).sort(),
        commandersMarked: commanders.length === 2
          && commanders.every((entry) => sharedUuids.includes(entry.enemy.uuid)),
        sharedActive: game.sharedLifeline?.active,
        sharedCount: sharedUuids.length,
        unawareActive: game.unawareMonsters?.active,
        cards: runes.placedRunes || [],
        ghostsState: (tracker.campRecord?.estadosCompartidos || [])
          .includes('fantasmas_de_vidas_pasadas'),
      };
    }).toEqual({
      commanders: ['hero_lorennor', 'hero_uldannor'],
      commandersMarked: true,
      sharedActive: true,
      sharedCount: 2,
      unawareActive: false,
      cards: [],
      ghostsState: true,
    });
  });

  test('Capítulo 12 y sus escenas dañan al Jinete Final, aplican Hemorragia permanente y anotan el estado compartido', async ({ page }) => {
    await seedStorage(page, apocalypseSeed());
    await openTracker(page);
    await activateScene(page, 'apocalypse_act3_chapter12', { sequential: true });

    await answerCubes(page);

    await expect.poll(async () => {
      const runes = await readStorage(page, 'initRunesState', {});
      const game = await readStorage(page, 'gameState', {});
      const enemies = await readStorage(page, 'initEnemiesState', {});
      const boss = (enemies.placedEnemies || [])
        .find((entry) => entry.enemy.id === 'famine_horsemen_final');
      return {
        cards: (runes.placedRunes || [])
          .map((entry) => `${entry.rune.id}:${entry.rune.cara}`)
          .sort(),
        generationColors: (game.generationPoints || []).map((point) => point.color).sort(),
        boss: boss?.enemy?.categoria,
        bossVida: boss?.enemy?.vida,
      };
    }).toEqual({
      cards: ['runa_apocalipsis_guarida_hambre:A'],
      generationColors: ['gris', 'naranja', 'rojo', 'verde'],
      boss: 'jefe',
      bossVida: 90,
    });
    await expect(page.getByRole('dialog').filter({
      hasText: /¿El grupo tiene anotado el estado «Ventaja»|'Head Start' status/,
    })).toHaveCount(0);

    await activateScene(page, 'apocalypse_act3_chapter12b');
    await expect.poll(async () => {
      const enemies = await readStorage(page, 'initEnemiesState', {});
      const boss = (enemies.placedEnemies || [])
        .find((entry) => entry.enemy.id === 'famine_horsemen_final');
      const hemorragia = boss?.enemy?.estadosAlterados
        ?.find((estado) => estado.id === 'HEMORRAGIA_I');
      return {
        vida: boss?.enemy?.vida,
        hemorragia: {
          count: hemorragia?.count,
          permanent: hemorragia?.permanent,
        },
      };
    }).toEqual({
      vida: 75,
      hemorragia: { count: 4, permanent: true },
    });

    await activateScene(page, 'apocalypse_act3_chapter12c');
    await expect.poll(async () => {
      const tracker = await readStorage(page, 'trackerData', {});
      return (tracker.campRecord?.estadosCompartidos || [])
        .includes('tragarse_el_orgullo');
    }).toBe(true);

    await activateScene(page, 'apocalypse_act3_chapter12d');
    await expect.poll(async () => {
      const runes = await readStorage(page, 'initRunesState', {});
      const game = await readStorage(page, 'gameState', {});
      const enemies = await readStorage(page, 'initEnemiesState', {});
      const tracker = await readStorage(page, 'trackerData', {});
      const boss = (enemies.placedEnemies || [])
        .find((entry) => entry.enemy.id === 'famine_horsemen_final');
      const hemorragia = boss?.enemy?.estadosAlterados
        ?.find((estado) => estado.id === 'HEMORRAGIA_I');
      return {
        vida: boss?.enemy?.vida,
        hemorragia: {
          count: hemorragia?.count,
          permanent: hemorragia?.permanent,
        },
        cards: (runes.placedRunes || [])
          .map((entry) => `${entry.rune.id}:${entry.rune.cara}`)
          .sort(),
        generationColors: (game.generationPoints || []).map((point) => point.color).sort(),
        swallowedPride: (tracker.campRecord?.estadosCompartidos || [])
          .includes('tragarse_el_orgullo'),
      };
    }).toEqual({
      vida: 45,
      hemorragia: { count: 4, permanent: true },
      cards: ['runa_apocalipsis_guarida_hambre:A'],
      generationColors: ['gris', 'naranja', 'rojo', 'verde'],
      swallowedPride: true,
    });
  });
});

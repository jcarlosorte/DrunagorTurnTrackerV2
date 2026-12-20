import { expect, test } from '@playwright/test';
import { buildHeroExtras, buildSeed, expandAllSceneGroups, openTracker, readStorage, seedStorage } from './helpers';

const apocalypseSeed = () => buildSeed({
  mainBox: JSON.stringify('apocalypse'),
  expansions: JSON.stringify(['base', 'apocalypse_adventures']),
});

async function activateScene(page, id, { sequential = false } = {}) {
  await page.getByRole('button', { name: 'Capítulos', exact: true }).click();
  await expandAllSceneGroups(page);
  await page.getByTestId(`scene-${id}`).getByRole('button', { name: /Activar capítulo/ }).click();
  if (sequential) {
    await page.getByRole('button', { name: 'Misma distribución' }).click();
  }
}

test.describe('Escenas de Apocalipsis — Acto 1 (Peste)', () => {
  test('muestra el Acto 1 con su bandera y los seis capítulos', async ({ page }) => {
    await seedStorage(page, apocalypseSeed());
    await openTracker(page);
    await page.getByRole('button', { name: 'Capítulos', exact: true }).click();

    const group = page.getByTestId('scene-group-apocalypse_act_1');
    await expect(group).toBeVisible();
    await expect(group).toContainText('Acto 1: Peste');
    await expect(group).toContainText('6 capítulos');
    await expect(group).toHaveAttribute('data-act-theme', '1');
    await expect(group.locator('img').first()).toHaveAttribute('src', /apocalypse-act-1/);

    await expandAllSceneGroups(page);
    await expect(group.locator('[data-testid^="scene-chapter-group-"]')).toHaveCount(0);
    for (const id of [
      'apocalypse_act1_chapter1',
      'apocalypse_act1_chapter2',
      'apocalypse_act1_chapter3',
      'apocalypse_act1_chapter4a',
      'apocalypse_act1_chapter4b',
      'apocalypse_act1_chapter5',
    ]) {
      await expect(page.getByTestId(`scene-${id}`)).toBeVisible();
    }
  });

  test('Capítulo 1 coloca Oscuridad de Caza A, 5 runas de cada color y sus enemigos', async ({ page }) => {
    await seedStorage(page, apocalypseSeed());
    await openTracker(page);
    await activateScene(page, 'apocalypse_act1_chapter1');

    await expect.poll(async () => {
      const runes = await readStorage(page, 'initRunesState', {});
      const game = await readStorage(page, 'gameState', {});
      const enemies = await readStorage(page, 'initEnemiesState', {});
      return {
        cards: (runes.placedRunes || []).map((entry) => `${entry.rune.id}:${entry.rune.cara}`),
        counts: game.runes,
        enemies: (enemies.placedEnemies || [])
          .map((entry) => `${entry.enemy.id}:${entry.enemy.color}:${entry.enemy.categoria}`)
          .sort(),
        witchBehavior: (enemies.placedEnemies || [])
          .find((entry) => entry.enemy.id === 'shadow_witch')?.enemy.comportamiento,
      };
    }).toEqual({
      cards: ['runa_base_oscuridad_caza:A'],
      counts: { rojo: 5, azul: 5, verde: 5, naranja: 5, gris: 5 },
      enemies: [
        'shadow_witch:blanco:campeon',
        'sower_cultist:escenario:escenario',
      ],
      witchBehavior: 'estandar',
    });
  });

  test('Capítulo 1 acumula solo las líneas nuevas al subir el número de héroes', async ({ page }) => {
    await seedStorage(page, buildSeed({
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
    }));
    await openTracker(page);
    await activateScene(page, 'apocalypse_act1_chapter1');

    await expect.poll(async () => {
      const enemies = await readStorage(page, 'initEnemiesState', {});
      return (enemies.placedEnemies || [])
        .map((entry) => (['sower_cultist', 'shadow_witch'].includes(entry.enemy.id)
          ? entry.enemy.id
          : `${entry.enemy.color}:${entry.enemy.categoria}`))
        .sort();
    }).toEqual([
      'gris:campeon',
      'shadow_witch',
      'shadow_witch',
      'sower_cultist',
    ]);
  });

  test('Capítulo 2 añade 2 Nodos activos, Incursión Atroz con Portador de Peste y La Muerte se Acerca', async ({ page }) => {
    await seedStorage(page, apocalypseSeed());
    await openTracker(page);
    await activateScene(page, 'apocalypse_act1_chapter2');

    await expect.poll(async () => {
      const runes = await readStorage(page, 'initRunesState', {});
      const game = await readStorage(page, 'gameState', {});
      const incursion = (runes.placedRunes || []).find((entry) => entry.rune.id === 'incursion_despertar_atroz');
      return {
        cards: (runes.placedRunes || []).map((entry) => `${entry.rune.id}:${entry.rune.cara}`).sort(),
        incursionMonster: incursion?.rune?.scenarioMonsterId,
        counts: game.runes,
        nodes: (game.nodosOscuridad || []).map((node) => node.estado),
        scenarioMonster: game.scenarioMonster?.id,
        paleDeath: game.paleDeathEvent?.active,
      };
    }).toEqual({
      cards: ['incursion_despertar_atroz:A', 'runa_base_oscuridad_caza:A'],
      incursionMonster: 'plague_carrier',
      counts: { rojo: 3, azul: 3, verde: 3, naranja: 3, gris: 3 },
      nodes: ['activa', 'activa'],
      scenarioMonster: 'plague_carrier',
      paleDeath: true,
    });
  });

  test('Capítulo 4.A aplica la limpieza secuencial, coloca al Jinete de la Peste y su tema de Acto 1', async ({ page }) => {
    const seed = apocalypseSeed();
    await seedStorage(page, {
      ...seed,
      heroExtras: buildHeroExtras({
        estadosAlterados: [
          { id: 'ESCUDO', count: 2 },
          { id: 'INSPIRACION', count: 1 },
          { id: 'FRAGMENTO_DE_ALMA', count: 1 },
          { id: 'VENENO_I', count: 1 },
        ],
      }),
    });
    await openTracker(page);
    await activateScene(page, 'apocalypse_act1_chapter4a', { sequential: true });

    await expect.poll(async () => {
      const runes = await readStorage(page, 'initRunesState', {});
      const enemies = await readStorage(page, 'initEnemiesState', {});
      const extras = await readStorage(page, 'heroExtras', {});
      const boss = (enemies.placedEnemies || []).find((entry) => entry.enemy.id === 'plague_horsemen');
      const runeCard = (runes.placedRunes || []).find((entry) => entry.rune.id === 'runa_base_oscuridad_caza');
      const tiempo = runeCard?.rune?.estadosAlterados?.find((estado) => estado.id === 'TIEMPO')?.count;
      return {
        boss: boss?.enemy?.categoria,
        attackCards: (enemies.placedEnemies || []).filter((entry) => entry.enemy.tipo === 'especial').length,
        tiempo,
        states: extras.vorn?.estadosAlterados?.map((estado) => estado.id).sort(),
      };
    }).toEqual({
      boss: 'jefe',
      attackCards: 1,
      tiempo: 2,
      states: ['FRAGMENTO_DE_ALMA', 'INSPIRACION'],
    });

    const bossButton = page.locator('button.boss-banner__card').filter({
      hasText: 'Jinete de la Peste - Encuentro Inicial',
    }).first();
    await expect(bossButton).toHaveAttribute('data-act-theme', '1');
    await expect(bossButton).toHaveAttribute('style', /apocalypse-act-1/);
    const bannerPortrait = bossButton.getByTestId('enemy-portrait-backdrop');
    await expect(bannerPortrait).toHaveAttribute('data-act-theme', '1');
    await expect(bannerPortrait).toHaveAttribute('style', /apocalypse-act-1/);
    await bossButton.click();
    const bossDialog = page.getByRole('dialog').filter({ hasText: 'Jinete de la Peste - Encuentro Inicial' }).first();
    await expect(bossDialog).toHaveAttribute('data-act-theme', '1');
    await expect(bossDialog).toHaveAttribute('style', /apocalypse-act-1/);
    const modalPortrait = bossDialog.getByTestId('enemy-portrait-backdrop');
    await expect(modalPortrait).toHaveAttribute('data-act-theme', '1');
    await expect(modalPortrait).toHaveAttribute('style', /apocalypse-act-1/);
  });

  test('marca los capítulos secuenciales con su icono y explicación', async ({ page }) => {
    await seedStorage(page, apocalypseSeed());
    await openTracker(page);
    await page.getByRole('button', { name: 'Capítulos', exact: true }).click();
    await expandAllSceneGroups(page);

    for (const id of [
      'apocalypse_act1_chapter4a',
      'apocalypse_act1_chapter4b',
      'apocalypse_act1_chapter5',
    ]) {
      const icon = page.getByTestId(`scene-${id}`).getByTestId(`scene-sequential-icon-${id}`);
      await expect(icon).toBeVisible();
      await expect(icon).toHaveAttribute('title', /Capítulo secuencial/);
      await expect(icon).toHaveAttribute('aria-label', /conserva los recursos indicados/);
    }

    const normalChapter = page.getByTestId('scene-apocalypse_act1_chapter1');
    await expect(normalChapter.locator('[data-testid^="scene-sequential-icon-"]')).toHaveCount(0);
    await expect(page.getByTestId('scene-base_chapter2b').locator('[data-testid^="scene-sequential-icon-"]')).toHaveCount(0);
  });
});

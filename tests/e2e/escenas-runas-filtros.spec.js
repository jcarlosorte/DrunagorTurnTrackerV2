import { expect, test } from '@playwright/test';
import { buildSeed, expandAllSceneGroups, openTracker, readStorage, seedStorage } from './helpers';

const baseSeed = () => buildSeed({
  mainBox: JSON.stringify('core'),
  expansions: JSON.stringify(['base']),
});

async function activateScene(page, id) {
  await page.getByRole('button', { name: 'Capítulos', exact: true }).click();
  await expandAllSceneGroups(page);
  await page.getByTestId(`scene-${id}`).getByRole('button', { name: /Activar (capítulo|escena)/ }).click();
}

async function readRunes(page) {
  const state = await readStorage(page, 'initRunesState', {});
  return (state.placedRunes || []).map((entry) => `${entry.rune.id}:${entry.rune.cara}`);
}

test.describe('Cartas de runa de capítulos y filtros de escenas', () => {
  test('Oscuridad de Caza A de un capítulo se puede voltear a B y volver a A', async ({ page }) => {
    await seedStorage(page, baseSeed());
    await openTracker(page);
    await activateScene(page, 'base_chapter2');

    await expect.poll(() => readRunes(page)).toEqual(['runa_base_oscuridad_caza:A']);

    await page.getByRole('button', { name: /Oscuridad de Caza · Cara A/ }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { name: /Voltear/ }).click();
    await expect.poll(() => readRunes(page)).toEqual(['runa2:B']);

    await dialog.getByRole('button', { name: 'Cerrar' }).click();
    await page.getByRole('button', { name: /Cara B/ }).click();
    await page.getByRole('dialog').getByRole('button', { name: /Voltear/ }).click();
    await expect.poll(() => readRunes(page)).toEqual(['runa_base_oscuridad_caza:A']);
  });

  test('Oscuridad de Caza A se voltea automáticamente al terminar su turno', async ({ page }) => {
    await seedStorage(page, baseSeed());
    await openTracker(page);
    await activateScene(page, 'base_chapter2');

    const currentTurn = page.locator('[data-current-turn="true"]');
    for (let turn = 0; turn < 8; turn += 1) {
      await page.getByTestId('next-turn').click();
      await page.waitForTimeout(300);
      if ((await currentTurn.count()) > 0 && (await currentTurn.textContent())?.includes('Oscuridad de Caza')) break;
    }

    await expect(currentTurn).toContainText('Oscuridad de Caza');
    await expect.poll(() => readRunes(page)).toEqual(['runa_base_oscuridad_caza:A']);
    await page.getByTestId('next-turn').click();
    await expect.poll(() => readRunes(page)).toEqual(['runa2:B']);
  });

  test('los enemigos aleatorios de un capítulo respetan las expansiones incluidas', async ({ page }) => {
    await seedStorage(page, buildSeed({
      mainBox: JSON.stringify('core'),
      expansions: JSON.stringify(['base', 'apocalypse_awakenings']),
      trackerData: JSON.stringify({
        heroes: ['vorn'],
        roles: { vorn: 'defensor' },
        enemies: ['skeleton_archer', 'gorgoness_witch'],
        behaviors: ['estandar'],
        placedHeroes: [{ id: 'vorn', role: 'defensor', position: 0, image: '' }],
      }),
    }));
    await openTracker(page);

    await page.getByRole('button', { name: 'Enemigos', exact: true }).click();
    const random = page.getByTestId('random-enemies');
    const baseExpansion = random.getByRole('button', { name: 'Crónicas de Drunagor (Juego Base)', exact: true });
    await expect(baseExpansion).toHaveAttribute('aria-pressed', 'true');
    await baseExpansion.click();
    await expect(baseExpansion).toHaveAttribute('aria-pressed', 'false');
    await page.getByRole('button', { name: 'Enemigos', exact: true }).click();

    await activateScene(page, 'base_chapter3');

    await expect.poll(async () => {
      const enemies = await readStorage(page, 'initEnemiesState', {});
      return (enemies.placedEnemies || []).map((entry) => ({
        id: entry.enemy.id,
        color: entry.enemy.color,
        category: entry.enemy.categoria,
      }));
    }).toEqual([{
      id: expect.stringMatching(/^(hellspawn_brute|fell_asteris|night_stalker|gorgon_hexer)$/),
      color: 'gris',
      category: 'bisoño',
    }]);
  });

  test('los enemigos de una escena reciben un número de historial por color', async ({ page }) => {
    await seedStorage(page, baseSeed());
    await openTracker(page);
    await activateScene(page, 'base_chapter3');

    await expect.poll(async () => {
      const log = await readStorage(page, 'gameLog', []);
      return log
        .filter((entry) => entry.kind === 'summon')
        .map((entry) => entry.badge?.label);
    }).toEqual(['G1', 'N1']);
  });

  test('el historial de una escena muestra el nombre y el anillo de cada enemigo', async ({ page }) => {
    await seedStorage(page, baseSeed());
    await openTracker(page);
    await activateScene(page, 'base_chapter3');

    await expect.poll(async () => {
      const log = await readStorage(page, 'gameLog', []);
      return log.filter((entry) => entry.kind === 'summon').length;
    }).toBe(2);

    const snapshot = await page.evaluate(() => {
      const log = JSON.parse(localStorage.getItem('gameLog') || '[]');
      const enemies = JSON.parse(localStorage.getItem('initEnemiesState') || '{}');
      return {
        summons: log.filter((entry) => entry.kind === 'summon').map((entry) => ({
          message: entry.message,
          badge: entry.badge?.label,
          name: entry.summon?.name,
          ringColor: entry.summon?.ringColor,
          category: entry.summon?.category,
        })),
        enemies: (enemies.placedEnemies || []).map((entry) => entry.enemy.ringColor),
      };
    });

    expect(snapshot.summons.map((entry) => entry.badge)).toEqual(['G1', 'N1']);
    expect(snapshot.summons.every((entry) => !entry.message.includes('orden'))).toBe(true);
    expect(snapshot.summons.every((entry) => entry.name && !/^(MB|MG|MN)$/.test(entry.name))).toBe(true);
    expect(snapshot.summons.map((entry) => entry.ringColor)).toEqual(snapshot.enemies);

    await page.getByTestId('history-toggle').click();
    const chips = page.getByTestId('history-summon-name');
    await expect(chips).toHaveCount(2);
    const chipInfo = await chips.evaluateAll((nodes) => nodes.map((node) => ({
      text: node.textContent.trim(),
      ringColor: node.getAttribute('data-ring-color'),
      className: node.className,
      backgroundColor: getComputedStyle(node).backgroundColor,
    })));

    expect(new Set(chipInfo.map((chip) => chip.text))).toEqual(new Set(snapshot.summons.map((entry) => entry.name)));
    expect(new Set(chipInfo.map((chip) => chip.ringColor))).toEqual(new Set(snapshot.enemies));
    expect(chipInfo.every((chip) => /\bbg-/.test(chip.className))).toBe(true);
    expect(chipInfo.every((chip) => chip.backgroundColor !== 'rgba(0, 0, 0, 0)')).toBe(true);
  });
});

import { expect, test } from '@playwright/test';
import { buildSeed, openTracker, seedStorage } from './helpers';

function readPlacedRunes(page) {
  return page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('initRunesState') || '{}');
    return (state.placedRunes || []).map((entry) => ({
      id: entry.rune.id,
      scenarioMonsterId: entry.rune.scenarioMonsterId || null,
    }));
  });
}

test.describe('Varias cartas de incursión en Apocalipsis', () => {
  test('asigna un monstruo de escenario a cada incursión y excluye sus bases del aleatorio', async ({ page }) => {
    await seedStorage(page, buildSeed({
      mainBox: JSON.stringify('apocalypse'),
      expansions: JSON.stringify(['base', 'apocalypse_adventures']),
    }));
    await openTracker(page);

    await page.getByRole('button', { name: 'Escenario', exact: true }).click();
    const scenario = page.locator('#track-menu-scenario');
    await scenario.getByTestId('scenario-monster-garothian_marksman').click();
    await scenario.getByTestId('despertar-incursion-incursion_despertar_atroz')
      .getByRole('button', { name: 'Añadir (A)' }).click();

    await scenario.getByTestId('scenario-monster-ravenous_stalker').click();
    await scenario.getByTestId('apocalypse-incursion-incursion_apocalipsis_final')
      .getByRole('button', { name: 'Añadir (A)' }).click();

    await expect(scenario.getByTestId('scenario-selected-monster')).toHaveCount(2);
    await expect(scenario.getByTestId('scenario-selected-monster').filter({ hasText: 'Tirador de Garoth' }))
      .toContainText('Arquero Esqueleto');
    await expect(scenario.getByTestId('scenario-selected-monster').filter({ hasText: 'Acechador Voraz' }))
      .toContainText('Vampiro Sombrío');

    await expect.poll(() => readPlacedRunes(page)).toEqual([
      { id: 'incursion_despertar_atroz', scenarioMonsterId: 'garothian_marksman' },
      { id: 'incursion_apocalipsis_final', scenarioMonsterId: 'ravenous_stalker' },
    ]);

    await page.getByRole('button', { name: 'Enemigos', exact: true }).first().click();
    const random = page.getByTestId('random-enemies');
    await random.getByText('Ver enemigos incluidos').click();
    const ids = (await random.getByTestId('random-pool-list').getAttribute('data-enemy-ids')).split(' ');
    expect(ids).not.toContain('skeleton_archer');
    expect(ids).not.toContain('dark_vampire');
    expect(ids).not.toContain('dark_vampire_com');
  });

  test('cambia el monstruo asignado desde la vista ampliada de la incursión', async ({ page }) => {
    await seedStorage(page, buildSeed({
      mainBox: JSON.stringify('apocalypse'),
      expansions: JSON.stringify(['base', 'apocalypse_adventures']),
    }));
    await openTracker(page);

    await page.getByRole('button', { name: 'Escenario', exact: true }).click();
    const scenario = page.locator('#track-menu-scenario');
    await scenario.getByTestId('scenario-monster-garothian_marksman').click();
    await scenario.getByTestId('despertar-incursion-incursion_despertar_atroz')
      .getByRole('button', { name: 'Añadir (A)' }).click();
    await page.getByTestId('close-menu').click();

    await page.getByRole('button', { name: /Incursión Atroz · Cara A/ }).click();
    const dialog = page.getByRole('dialog');
    const panel = dialog.getByTestId('incursion-scenario-panel');
    await expect(panel).toBeVisible();
    const select = panel.getByTestId('incursion-scenario-select');
    await expect(select).toHaveValue('garothian_marksman');

    await select.selectOption('hellscar_dunedancer');
    await expect.poll(async () => {
      const runes = await readPlacedRunes(page);
      return runes.find((entry) => entry.id === 'incursion_despertar_atroz')?.scenarioMonsterId;
    }).toBe('hellscar_dunedancer');

    await dialog.getByRole('button', { name: 'Cerrar' }).click();
    await page.getByRole('button', { name: 'Escenario', exact: true }).click();
    const scenarioAfterChange = page.locator('#track-menu-scenario');
    await expect(scenarioAfterChange.getByTestId('scenario-selected-monster')).toHaveCount(1);
    await expect(scenarioAfterChange.getByTestId('scenario-selected-monster')).toContainText('Surcadora Avernal');
    await expect(scenarioAfterChange.getByTestId('scenario-selected-monster')).not.toContainText('Tirador de Garoth');
    await expect(scenarioAfterChange.getByTestId('scenario-monster-garothian_marksman')).toHaveAttribute('aria-pressed', 'false');
    await expect(scenarioAfterChange.getByTestId('scenario-monster-hellscar_dunedancer')).toHaveAttribute('aria-pressed', 'true');
    await page.getByTestId('close-menu').click();

    await page.getByRole('button', { name: /Incursión Atroz · Cara A/ }).click();
    const dialogAgain = page.getByRole('dialog');
    await dialogAgain.getByTestId('incursion-scenario-select').selectOption('ravenous_stalker');
    await expect.poll(async () => {
      const runes = await readPlacedRunes(page);
      return runes.find((entry) => entry.id === 'incursion_despertar_atroz')?.scenarioMonsterId;
    }).toBe('ravenous_stalker');
    await dialogAgain.getByRole('button', { name: 'Cerrar' }).click();

    await page.getByRole('button', { name: 'Escenario', exact: true }).click();
    await expect(page.locator('#track-menu-scenario').getByTestId('scenario-selected-monster')).toHaveCount(1);
    await expect(page.locator('#track-menu-scenario').getByTestId('scenario-selected-monster')).toContainText('Acechador Voraz');
    await expect(page.locator('#track-menu-scenario').getByTestId('scenario-monster-hellscar_dunedancer')).toHaveAttribute('aria-pressed', 'false');
    await page.getByTestId('close-menu').click();

    await page.reload();
    await openTracker(page);
    await page.getByRole('button', { name: /Incursión Atroz · Cara A/ }).click();
    await expect(page.getByTestId('incursion-scenario-select')).toHaveValue('ravenous_stalker');
  });

  test('Incursión Atroz cuenta un Nodo de Oscuridad activo como pila de runas', async ({ page }) => {
    const seed = buildSeed({
      mainBox: JSON.stringify('apocalypse'),
      expansions: JSON.stringify(['base', 'apocalypse_adventures']),
    });
    await seedStorage(page, {
      ...seed,
      gameState: JSON.stringify({
        nodosOscuridad: [{
          id: 'nodo-atroz',
          estado: 'activa',
          numPila: 1,
          tiles: [{ uuid: 'nodo-tile', runa: 'naranja', dibujo: 'T' }],
        }],
        contadorNodosOscuridad: 2,
        availableTiles: [{ uuid: 'tile-naranja', runa: 'naranja', dibujo: 'T' }],
      }),
    }, { keepGameState: true });
    await openTracker(page);
    await page.evaluate(() => localStorage.setItem('initRunesState', JSON.stringify({
      placedRunes: [{
        rune: {
          uuid: 'atroz-test',
          id: 'incursion_despertar_atroz',
          nombre: 'Incursión Atroz',
          cara: 'A',
          tipo: 'incursion',
          posicion: 'arriba',
          accion: 'Manifiesta',
          numRunas: 1,
          incursion: { counts: { A: [1, 2, 3], B: [0, 1, 2] }, requiresNoMonsters: true, spawnSource: 'pile' },
          scenarioMonsterId: 'plague_carrier',
          colorIndex: 10,
          estadosAlterados: [],
        },
      }],
    })));
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.track-slot');

    const placement = page.getByRole('dialog').filter({ hasText: 'Invocar monstruo' });
    for (let turn = 0; turn < 12; turn += 1) {
      if (await placement.count() > 0) break;
      await page.getByTestId('next-turn').evaluate((button) => button.click());
      await page.waitForTimeout(250);
    }
    await expect(placement).toBeVisible();
    await expect(placement).toContainText('Portador de Peste');
    await placement.getByRole('button', { name: 'Colocar', exact: true }).click();
    await expect.poll(async () => {
      const enemies = await page.evaluate(() => JSON.parse(localStorage.getItem('initEnemiesState') || '{}'));
      return (enemies.placedEnemies || []).map((entry) => entry.enemy.id);
    }).toContain('plague_carrier');
  });
});

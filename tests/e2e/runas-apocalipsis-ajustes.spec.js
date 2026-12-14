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

async function openWithRune(page, id, cara, extra = {}, trackerData = null) {
  await seedStorage(page, buildSeed({
    mainBox: JSON.stringify('apocalypse'),
    expansions: JSON.stringify(['base', 'apocalypse_adventures']),
    ...(trackerData ? { trackerData: JSON.stringify(trackerData) } : {}),
  }));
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

  test('Guerrera B invoca a la Surcadora y al Condotiero', async ({ page }) => {
    await openWithRune(page, CARD.guerrera, 'B');
    await page.getByRole('button', { name: /Guarida de la Guerrera/ }).click();
    await page.getByTestId('warrior-summon').click();
    const state = await readStorage(page, 'initEnemiesState', {});
    expect(state.placedEnemies.map((entry) => entry.enemy.id)).toEqual([
      'hellscar_dunedancer',
      'umbral_condottieri',
    ]);
  });

  test('Guerrera A invoca tres Espectros de Garoth con cinco héroes', async ({ page }) => {
    const heroes = ['vorn', 'maya', 'lorelai', 'elros', 'jaheen'];
    const roles = ['defensor', 'apoyo', 'lider', 'agresor', 'controlador'];
    await openWithRune(page, CARD.guerrera, 'A', {}, {
      heroes,
      roles: Object.fromEntries(heroes.map((id, index) => [id, roles[index]])),
      enemies: [],
      behaviors: ['estandar'],
      placedHeroes: heroes.map((id, index) => ({ id, role: roles[index], position: index * 2, image: '' })),
    });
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

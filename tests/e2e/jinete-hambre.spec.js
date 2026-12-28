import { expect, test } from '@playwright/test';
import {
  answerBossTrackPrompt,
  buildEnemyState,
  buildSeed,
  openTracker,
  readStorage,
  seedStorage,
} from './helpers';

function famineBoss({ uuid = 'famine-boss', id = 'famine_horsemen' } = {}) {
  return {
    enemy: {
      uuid,
      id,
      nombre: 'Jinete del Hambre - Herido',
      color: 'jefe',
      categoria: 'jefe',
      tipo: 'enemigo',
      comportamiento: 'jefe',
      rune: 'jefe',
      runePosition: 'jefe',
      vida: 45,
      vidaMax: 45,
      movimiento: 0,
      ataque: 0,
      tipo_ataque: '',
      capacidades: [],
      capacidadesOriginales: [],
      inmunidad: [],
      estadosAlterados: [],
      imagen: '',
      aura: ['AURA_DEBILITANTE'],
      auras: ['aura_debilitada'],
    },
  };
}

function attackCard(id, bossUUID) {
  return {
    enemy: {
      uuid: `e2e-${id}`,
      id,
      nombre: id,
      idJefe: 'famine_horsemen',
      capacidades: id,
      lista_capacidad: id === 'boss_41' ? ['DAÑO_X', 'ASALTA', 'ABSORBE'] : [],
      rune: 'gris',
      runePosition: 'abajo',
      position: 9,
      categoria: 'jefe',
      tipo: 'especial',
      sourceEnemyUUID: bossUUID,
      nombreEnemy: 'Jinete del Hambre - Herido',
      vida: 0,
      vidaMax: 0,
      movimiento: 0,
      ataque: 0,
      estadosAlterados: [],
    },
  };
}

function buildSeedWithEnemies(placedEnemies, seedOverrides = {}, { keepGameState = false } = {}) {
  const seed = buildSeed({
    expansions: JSON.stringify(['base', 'apocalypse_adventures']),
    ...seedOverrides,
  });
  const enemies = JSON.parse(buildEnemyState());
  enemies.placedEnemies = placedEnemies;
  seed.initEnemiesState = JSON.stringify(enemies);
  return { seed, keepGameState };
}

test.describe('Jinete del Hambre', () => {
  test('muestra Aura Debilitada, permite Manifestar y la dispara al Recobrar', async ({ page }) => {
    const { seed } = buildSeedWithEnemies([famineBoss()]);
    await seedStorage(page, seed);
    await openTracker(page);

    const auraPanel = page.getByTestId('boss-auras-panel');
    await expect(auraPanel).toBeVisible();
    await expect(auraPanel).toContainText('Aura Debilitada');
    await auraPanel.getByRole('button').first().click();

    const manifestButton = page.getByTestId('boss-aura-manifest-debilitada');
    await expect(manifestButton).toBeVisible();
    await manifestButton.click();
    await expect(page.getByText('Aura Debilitada: se manifiesta 1 runa.')).toBeVisible();

    await page.locator('[role="button"][aria-label*="Vorn"]').first().click({ force: true });
    const heroDialog = page.getByRole('dialog');
    await heroDialog.getByRole('button', { name: /Recobrar|Recover/ }).click();
    await expect(page.getByText('Aura Debilitada: Vorn manifiesta 1 runa.')).toBeVisible();
  });

  test('al invocar al Jinete del Hambre no pregunta por Ventaja y, si ya está anotada, cuenta las maniobras evasivas', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    const seed = buildSeed({
      expansions: JSON.stringify(['base', 'apocalypse_adventures']),
      trackerData: JSON.stringify({
        ...JSON.parse(buildSeed().trackerData),
        campRecord: { estadosCompartidos: ['ventaja'] },
      }),
    });
    await seedStorage(page, seed);
    await openTracker(page);

    await page.getByRole('button', { name: 'Enemigos', exact: true }).first().click();
    await page.locator('#track-menu-enemies').getByRole('button', { name: 'Jefe', exact: true }).click();
    const selector = page.getByRole('dialog', { name: 'Seleccionar enemigo manualmente' });
    await selector.getByRole('searchbox').fill('Jinete del Hambre');
    await selector.locator('.state-chip')
      .filter({ hasText: 'Jinete del Hambre - Herido' })
      .getByRole('button', { name: /^Añadir$|^Add$/ })
      .first()
      .click();
    await answerBossTrackPrompt(page, 'keep');

    const ventajaDialog = page.getByRole('dialog').filter({
      hasText: /estado «Ventaja»|'Head Start' status/,
    });
    await page.getByTestId('close-menu').click();

    const panel = page.getByTestId('famine-evasive-panel');
    await expect(panel).toBeVisible();
    await expect(ventajaDialog).toHaveCount(0);
    const count = panel.getByTestId('famine-evasive-count');
    await expect(count).toHaveText('0');
    await panel.getByTestId('famine-evasive-increment').click();
    await panel.getByTestId('famine-evasive-increment').click();
    await expect(count).toHaveText('2');
    await panel.getByTestId('famine-evasive-decrement').click();
    await expect(count).toHaveText('1');

    await expect.poll(async () => {
      const tracker = await readStorage(page, 'trackerData', {});
      return tracker.campRecord?.estadosCompartidos || [];
    }).toContain('ventaja');

    await expect.poll(async () => {
      const state = await readStorage(page, 'gameState', {});
      return state.famineHorseman?.evasiveManeuvers;
    }).toBe(1);

    const enemyState = await readStorage(page, 'initEnemiesState', {});
    const boss = enemyState.placedEnemies.find((entry) => entry.enemy.id === 'famine_horsemen');
    expect(boss?.enemy.commanderDeckOrigin).toHaveLength(5);
  });

  test('muestra el panel de maniobras evasivas solo con el Jinete del Hambre - Herido aunque no conste Ventaja', async ({ page }) => {
    const { seed, keepGameState } = buildSeedWithEnemies([famineBoss({ id: 'famine_horsemen' })]);
    await seedStorage(page, seed, { keepGameState });
    await openTracker(page);

    await expect(page.getByTestId('famine-evasive-panel')).toBeVisible();
    await expect(page.getByTestId('famine-evasive-count')).toHaveText('0');
  });

  for (const id of ['famine_horsemen_final', 'famine_horsemen_rematch']) {
    test(`no muestra el panel de maniobras evasivas con ${id}`, async ({ page }) => {
      const { seed, keepGameState } = buildSeedWithEnemies([famineBoss({ id })]);
      await seedStorage(page, seed, { keepGameState });
      await openTracker(page);

      await expect(page.getByTestId('famine-evasive-panel')).toHaveCount(0);
    });
  }

  test('las cartas del Jinete del Hambre calculan X y resaltan sus palabras clave', async ({ page }) => {
    const { seed } = buildSeedWithEnemies([
      famineBoss(),
      attackCard('boss_41', 'famine-boss'),
    ], {
      gameState: JSON.stringify({
        runes: { naranja: 0, verde: 0, azul: 0, rojo: 0, gris: 2 },
      }),
    }, { keepGameState: true });
    await seedStorage(page, seed, { keepGameState: true });
    await openTracker(page);

    const attackCardEl = page.getByTestId('commander-attack-card').first();
    await expect(attackCardEl.getByTestId('attack-card-background')).toHaveAttribute('src', /card-famine-horseman/);
    await expect(attackCardEl.getByTestId('attack-card-title')).toContainText('SUBYUGACIÓN');
    await attackCardEl.click({ force: true });
    const dialog = page.getByRole('dialog');
    await expect(dialog).toContainText('SUBYUGACIÓN');
    await expect(dialog).toContainText('DAÑO 6');
    await expect(dialog.locator('span.text-amber-300').filter({ hasText: 'DAÑO' }).first()).toBeVisible();
    await expect(dialog.getByTestId('plague-node-actions')).toBeVisible();
  });

  test('Guarida del Hambre suma su bonificación a las cartas del Jinete excepto Matar de Hambre', async ({ page }) => {
    const starve = attackCard('boss_45', 'famine-boss');
    starve.enemy.rune = 'naranja';
    const { seed } = buildSeedWithEnemies([
      famineBoss(),
      attackCard('boss_41', 'famine-boss'),
      starve,
    ], {
      gameState: JSON.stringify({
        runes: { naranja: 2, verde: 0, azul: 0, rojo: 0, gris: 2 },
      }),
    }, { keepGameState: true });
    await seedStorage(page, seed, { keepGameState: true });
    await openTracker(page);
    await page.evaluate((state) => {
      // Simula una partida guardada antes de que se conservara idJefe.
      const enemies = JSON.parse(localStorage.getItem('initEnemiesState') || '{}');
      enemies.placedEnemies = (enemies.placedEnemies || []).map((entry) => {
        if (!entry?.enemy) return entry;
        const enemy = { ...entry.enemy };
        delete enemy.idJefe;
        return { ...entry, enemy };
      });
      localStorage.setItem('initEnemiesState', JSON.stringify(enemies));
      localStorage.setItem('initRunesState', state);
    }, JSON.stringify({
      placedRunes: [{
        rune: {
          uuid: 'hunger-bonus-rune',
          id: 'runa_apocalipsis_guarida_hambre',
          nombre: 'Guarida del Hambre',
          cara: 'B',
          tipo: 'runa',
          colorIndex: 10,
          posicion: 'abajo',
          timeTokens: 1,
          estadosAlterados: [],
          hungerDamageBonus: 1,
        },
      }],
    }));
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.track-slot');

    const cards = page.getByTestId('commander-attack-card');
    const subjugation = cards.filter({ hasText: 'SUBYUGACIÓN' });
    const starveCard = cards.filter({ hasText: 'MATAR DE HAMBRE' });
    await expect(cards).toHaveCount(2);
    await expect(subjugation.getByTestId('famine-hunger-bonus-badge')).toBeVisible();
    await expect(subjugation.getByTestId('famine-hunger-bonus-badge')).toContainText('+1');
    await expect(starveCard.getByTestId('famine-hunger-bonus-badge')).toHaveCount(0);

    await subjugation.click({ force: true });
    const dialog = page.getByRole('dialog');
    await expect(dialog).toContainText('SUBYUGACIÓN');
    await expect(dialog).toContainText('DAÑO 7');
    await expect(dialog.getByTestId('famine-hunger-bonus-modal-badge')).toBeVisible();
    await page.keyboard.press('Escape');

    await starveCard.click({ force: true });
    await expect(dialog).toContainText('MATAR DE HAMBRE');
    await expect(dialog).toContainText('2 FICHAS DE RECURSO');
    await expect(dialog.getByTestId('famine-hunger-bonus-modal-badge')).toHaveCount(0);
  });

  test('Matar de Hambre resuelve condiciones y gana salud por fichas descartadas', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    const boss = famineBoss();
    boss.enemy.vida = 30;
    boss.enemy.vidaMax = 30;
    boss.enemy.estadosAlterados = [{ id: 'QUEMADURA_I', count: 1 }];
    boss.enemy.commanderDeck = ['boss_45'];
    boss.enemy.commanderDeckOrigin = ['boss_45'];
    boss.enemy.commanderDiscard = [];
    const { seed } = buildSeedWithEnemies([boss]);
    await seedStorage(page, seed, { keepGameState: true });
    await openTracker(page);

    await page.locator('button.boss-banner__card').first().click();
    await page.getByTestId('commander-deck-draw').click();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('commander-attack-card')).toHaveCount(1);

    const discardPrompt = page.getByRole('dialog').filter({
      hasText: /Fichas de Recurso|Resource tokens/i,
    });
    // La partida arranca sin turno actual. El primer avance inicia la ronda
    // con Vorn; el segundo llega al turno de la carta.
    await page.getByTestId('next-turn').click();
    await expect(page.locator('[data-current-turn="true"]')).toContainText('Vorn');
    await page.getByTestId('next-turn').click();
    await expect(discardPrompt).toBeVisible({ timeout: 10000 });
    await discardPrompt.locator('input').fill('2');
    await discardPrompt.getByRole('button', { name: /^Aceptar$|^Accept$/ }).click();

    await expect.poll(async () => {
      const state = await readStorage(page, 'initEnemiesState', {});
      const updated = state.placedEnemies.find(
        (entry) => entry.enemy.id === 'famine_horsemen',
      );
      return {
        vida: updated?.enemy.vida,
        vidaMax: updated?.enemy.vidaMax,
        estados: updated?.enemy.estadosAlterados?.map((estado) => estado.id) || [],
      };
    }).toEqual({ vida: 33, vidaMax: 33, estados: [] });
  });
});

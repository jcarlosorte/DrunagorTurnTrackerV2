import { expect, test } from '@playwright/test';
import { answerBossTrackPrompt, buildSeed, openTracker, seedStorage } from './helpers';

test.describe('Jinete de la Plaga', () => {
  test('invoca su mazo y gestiona los Nodos de Oscuridad', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    const seed = buildSeed({
      expansions: JSON.stringify(['base', 'apocalypse_adventures']),
    });
    seed.gameState = JSON.stringify({
      usedTiles: ['naranja', 'verde', 'azul', 'rojo', 'gris'].flatMap((runa, colorIndex) => (
        [0, 1].map((index) => ({ uuid: `node-${colorIndex}-${index}`, runa }))
      )),
      runes: { naranja: 2, verde: 2, azul: 2, rojo: 2, gris: 2 },
    });
    await seedStorage(page, seed, { keepGameState: true });
    await openTracker(page);

    await page.getByRole('button', { name: 'Enemigos', exact: true }).first().click();
    await page.locator('#track-menu-enemies').getByRole('button', { name: 'Jefe', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Seleccionar enemigo manualmente' });
    await dialog.getByRole('searchbox').fill('Jinete');
    const nameLabel = dialog.getByText('Jinete de la Peste - Encuentro Inicial', { exact: true });
    await expect(nameLabel).toBeVisible();
    const nameStyles = await nameLabel.evaluate((el) => {
      const style = getComputedStyle(el);
      return { whiteSpace: style.whiteSpace, textOverflow: style.textOverflow };
    });
    expect(nameStyles.whiteSpace).not.toBe('nowrap');
    expect(nameStyles.textOverflow).not.toBe('ellipsis');
    const addButton = dialog.locator('.state-chip').filter({ hasText: 'Jinete de la Peste - Encuentro Inicial' })
      .getByRole('button', { name: /^Añadir$|^Add$/ })
      .first();
    await expect(addButton).toBeVisible();
    await addButton.click();
    await answerBossTrackPrompt(page, 'keep');

    const prompts = page.getByRole('dialog').filter({ hasText: /Cubos de trauma|Trauma cubes/ });
    for (const prompt of await prompts.all()) {
      await prompt.locator('input').fill('0');
      await prompt.getByRole('button', { name: /Aceptar|Accept/ }).click();
    }
    await page.getByRole('button', { name: 'Cerrar', exact: true }).last().click();
    const auraPanel = page.getByTestId('boss-auras-panel');
    const auraToggle = auraPanel.getByRole('button');
    await expect(auraPanel).toBeVisible();
    await expect(auraPanel).toContainText('Aura Enfermiza');
    await expect(auraPanel).toContainText('Inmunidad a VENENO');
    await expect(auraToggle).toHaveAttribute('aria-expanded', 'false');
    const bossBox = await page.locator('.boss-banner').boundingBox();
    const auraPanelBox = await auraPanel.boundingBox();
    const trackBox = await page.locator('div[role="region"][aria-label="Orden de iniciativa"]').boundingBox();
    expect(auraPanelBox.y).toBeGreaterThanOrEqual(bossBox.y + bossBox.height - 1);
    expect(trackBox.y).toBeGreaterThanOrEqual(auraPanelBox.y + auraPanelBox.height - 1);
    expect(auraPanelBox.height).toBeLessThanOrEqual(64);
    await auraToggle.click();
    await expect(auraToggle).toHaveAttribute('aria-expanded', 'true');
    await expect(auraPanel.getByText('Jinete de la Peste - Encuentro Inicial').last()).toBeVisible();
    await page.locator('button.boss-banner__card').first().click();

    await expect(page.getByTestId('commander-deck-panel')).toBeVisible();
    await expect(page.getByTestId('enemy-auras-panel')).toContainText('Aura Enfermiza');
    const auraBox = await page.getByTestId('enemy-auras-panel').boundingBox();
    const immunityBox = await page.locator('[data-testid^="enemy-immunity-"]').last().boundingBox();
    expect(auraBox.y).toBeGreaterThan(immunityBox.y + immunityBox.height - 1);
    await expect(page.getByTestId('plague-node-actions')).toHaveCount(0);

    const prepareCard = async (cardId, bossHealth) => {
      await page.keyboard.press('Escape');
      await page.evaluate(({ id, health }) => {
        const state = JSON.parse(localStorage.getItem('initEnemiesState'));
        const boss = state.placedEnemies.find((entry) => entry.enemy.id === 'plague_horsemen');
        state.placedEnemies = state.placedEnemies.filter(
          (entry) => !String(entry.enemy.id).startsWith('boss_'),
        );
        boss.enemy.commanderDeck = [id];
        boss.enemy.commanderDeckOrigin = [id];
        boss.enemy.commanderDiscard = [];
        if (typeof health === 'number') boss.enemy.vida = health;
        localStorage.setItem('initEnemiesState', JSON.stringify(state));
      }, { id: cardId, health: bossHealth });
      await page.reload();
      await page.waitForSelector('.track-slot');
      await page.locator('button.boss-banner__card').first().click();
      await page.getByTestId('commander-deck-draw').click();
      await page.keyboard.press('Escape');
      await page.getByTestId('commander-attack-card').first().click({ force: true });
    };

    await prepareCard('boss_34', 20);
    await expect(page.getByTestId('plague-link-node')).toBeVisible();
    await expect(page.getByTestId('plague-absorb-node')).toHaveCount(0);
    await page.getByTestId('plague-link-node').click();
    const nodeSelect = page.getByTestId('plague-node-select');
    await expect(nodeSelect).toBeVisible();
    await expect(nodeSelect.locator('option')).toHaveText(['Nodo 1 (5 runas)']);
    const selectStructure = await nodeSelect.evaluate((select) => {
      const label = select.id ? document.querySelector(`label[for="${select.id}"]`) : null;
      return {
        insideLabel: Boolean(select.closest('label')),
        labelText: label?.textContent?.trim(),
      };
    });
    expect(selectStructure).toEqual({ insideLabel: false, labelText: 'Nodo de Oscuridad activo' });
    await page.getByTestId('plague-link-node').click();
    await expect(nodeSelect.locator('option')).toHaveText([
      'Nodo 1 (5 runas)',
      'Nodo 2 (5 runas)',
    ]);
    const firstNodeValue = await nodeSelect.locator('option').first().getAttribute('value');
    await nodeSelect.selectOption({ index: 1 });
    const selectedNodeValue = await nodeSelect.inputValue();
    expect(selectedNodeValue).not.toBe(firstNodeValue);
    await expect(nodeSelect).toHaveValue(selectedNodeValue);

    const bossHealth = () => page.evaluate(() => {
      const state = JSON.parse(localStorage.getItem('initEnemiesState'));
      return state.placedEnemies.find((entry) => entry.enemy.id === 'plague_horsemen')?.enemy.vida;
    });
    await page.getByTestId('plague-unlink-node').click();
    await expect.poll(bossHealth).toBe(25);
    await expect(nodeSelect.locator('option')).toHaveText(['Nodo 1 (5 runas)']);
    await page.getByTestId('plague-unlink-node').click();
    await expect.poll(bossHealth).toBe(30);
    await expect(nodeSelect).toHaveCount(0);
    await page.getByTestId('plague-link-node').click();
    await expect(nodeSelect).toBeVisible();

    await prepareCard('boss_35', 40);
    await expect(page.getByTestId('plague-absorb-node')).toBeVisible();
    await expect(page.getByTestId('plague-link-node')).toHaveCount(0);
    await expect(page.getByTestId('plague-unlink-node')).toHaveCount(0);
    await page.getByTestId('plague-absorb-node').click();
    await expect.poll(bossHealth).toBe(45);
    await expect(page.getByTestId('plague-node-select')).toHaveCount(0);
  });

  test('resuelve los estados del jefe en el turno de Enlazar/Desenlazar', async ({ page }) => {
    const seed = buildSeed({
      expansions: JSON.stringify(['base', 'apocalypse_adventures']),
    });
    seed.initEnemiesState = JSON.stringify({
      placedEnemies: [{
        enemy: {
          uuid: 'e2e-plague-boss',
          id: 'plague_horsemen',
          nombre: 'Plague Horseman',
          color: 'jefe',
          categoria: 'jefe',
          comportamiento: 'jefe',
          rune: 'jefe',
          runePosition: 'jefe',
          vida: 50,
          vidaMax: 60,
          movimiento: 0,
          ataque: 0,
          tipo_ataque: '',
          capacidades: [],
          capacidadesOriginales: [],
          inmunidad: ['GRANDE', 'INTIMIDAR_I', 'VENENO_I', 'SIGILO_I'],
          aura: ['AURA_ENFERMIZA'],
          estadosAlterados: [{ id: 'QUEMADURA_I', count: 1 }],
          commanderDeck: ['boss_34'],
          commanderDeckOrigin: ['boss_34'],
          commanderDiscard: [],
          imagen: '',
        },
      }],
      usedColors: [],
      usedColorsBig: [],
      enemyColorMap: {},
    });
    await seedStorage(page, seed);
    await openTracker(page);
    await page.locator('button.boss-banner__card').first().click();
    await page.getByTestId('commander-deck-draw').click();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('commander-attack-card')).toHaveCount(1);

    const readBoss = () => page.evaluate(() => {
      const state = JSON.parse(localStorage.getItem('initEnemiesState'));
      const boss = state.placedEnemies.find((entry) => entry.enemy.id === 'plague_horsemen');
      return {
        vida: boss?.enemy.vida,
        estados: boss?.enemy.estadosAlterados?.map((entry) => entry.id) || [],
      };
    });
    await expect.poll(readBoss).toEqual({ vida: 50, estados: ['QUEMADURA_I'] });
    await page.getByTestId('next-turn').click();
    await expect(page.getByTestId('turn-control-panel')).toContainText('Vorn');
    await page.getByTestId('next-turn').click();
    await expect(page.getByTestId('turn-control-panel')).toContainText(/Enlazar/i);
    await expect.poll(readBoss).toEqual({ vida: 49, estados: [] });
  });

  test('mantiene el foco en el selector de nodos mientras corre el turno', async ({ page }) => {
    const seed = buildSeed({
      expansions: JSON.stringify(['base', 'apocalypse_adventures']),
    });
    seed.gameState = JSON.stringify({
      nodosOscuridad: [
        { id: 'node-focus-1', estado: 'activa', numPila: 1, tiles: [{ uuid: 't1', runa: 'azul' }] },
        { id: 'node-focus-2', estado: 'activa', numPila: 2, tiles: [{ uuid: 't2', runa: 'rojo' }] },
      ],
    });
    seed.initEnemiesState = JSON.stringify({
      placedEnemies: [{
        enemy: {
          uuid: 'e2e-plague-focus',
          id: 'plague_horsemen',
          nombre: 'Plague Horseman',
          color: 'jefe',
          categoria: 'jefe',
          comportamiento: 'jefe',
          rune: 'jefe',
          runePosition: 'jefe',
          vida: 50,
          vidaMax: 60,
          movimiento: 0,
          ataque: 0,
          tipo_ataque: '',
          capacidades: [],
          capacidadesOriginales: [],
          inmunidad: ['GRANDE', 'INTIMIDAR_I', 'VENENO_I', 'SIGILO_I'],
          aura: ['AURA_ENFERMIZA'],
          estadosAlterados: [],
          commanderDeck: ['boss_34'],
          commanderDeckOrigin: ['boss_34'],
          commanderDiscard: [],
          imagen: '',
        },
      }],
      usedColors: [],
      usedColorsBig: [],
      enemyColorMap: {},
    });
    await seedStorage(page, seed, { keepGameState: true });
    await openTracker(page);
    await page.getByTestId('next-turn').click();
    await expect(page.getByTestId('turn-control-panel')).toContainText('Vorn');
    await page.locator('button.boss-banner__card').first().click();
    await page.getByTestId('commander-deck-draw').click();
    await page.keyboard.press('Escape');
    await page.getByTestId('commander-attack-card').first().click({ force: true });

    const nodeSelect = page.getByTestId('plague-node-select');
    await expect(nodeSelect).toBeVisible();
    await expect(nodeSelect.locator('option')).toHaveText([
      'Nodo 1 (1 runas)',
      'Nodo 2 (1 runas)',
    ]);
    await nodeSelect.focus();
    await page.waitForTimeout(1500);
    await expect(nodeSelect).toBeFocused();
    await expect(page.getByRole('dialog')).toBeVisible();
    await nodeSelect.selectOption({ index: 1 });
    await expect(nodeSelect).toHaveValue('node-focus-2');
  });
});

test('el Jinete de la Peste del Encuentro Final pide trauma y maldición', async ({ page }) => {
  await seedStorage(page, buildSeed({
    expansions: JSON.stringify(['base', 'apocalypse_adventures']),
  }));
  await openTracker(page);

  await page.getByRole('button', { name: 'Enemigos', exact: true }).first().click();
  await page.locator('#track-menu-enemies').getByRole('button', { name: 'Jefe', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Seleccionar enemigo manualmente' });
  await dialog.getByRole('searchbox').fill('Encuentro Final');
  const finalCard = dialog.locator('.state-chip').filter({
    hasText: 'Jinete de la Peste - Encuentro Final',
  });
  await finalCard.getByRole('button', { name: /^Añadir$|^Add$/ }).click();
  await answerBossTrackPrompt(page, 'keep');

  for (const [label, value] of [['Cubos de trauma', '2'], ['Cubos de maldición', '3']]) {
    const prompt = page.getByRole('dialog').filter({ hasText: label });
    await expect(prompt).toBeVisible();
    await prompt.locator('input').fill(value);
    await prompt.getByRole('button', { name: /Aceptar|Accept/ }).click();
  }

  const consequencePrompt = page.getByRole('dialog').filter({ hasText: 'Romperreliquias' });
  if (await consequencePrompt.isVisible()) {
    await consequencePrompt.getByRole('button', { name: 'No', exact: true }).click();
  }

  await expect.poll(async () => {
    const state = await page.evaluate(() => JSON.parse(localStorage.getItem('initEnemiesState')));
    const boss = state.placedEnemies.find((entry) => entry.enemy.id === 'plague_horsemen_final');
    return { vida: boss?.enemy.vida, vidaMax: boss?.enemy.vidaMax };
  }).toEqual({ vida: 125, vidaMax: 125 });

  await page.getByRole('button', { name: 'Cerrar', exact: true }).last().click();
  const finalBanner = page.locator('button.boss-banner__card').filter({ hasText: 'Encuentro Final' });
  await expect(page.getByTestId('boss-auras-panel')).toContainText('Aura Enfermiza');
  await expect(page.getByTestId('commander-attack-card')).toHaveCount(1);
  await finalBanner.click();
  await expect(page.getByTestId('commander-deck-panel')).toBeVisible();
  await expect(page.getByTestId('commander-deck-remaining')).toHaveText('4');
  await expect(page.getByTestId('enemy-auras-panel')).toContainText('Aura Enfermiza');
  await expect(page.getByTestId('enemy-auras-panel')).toContainText('Inmunidad a VENENO');
});

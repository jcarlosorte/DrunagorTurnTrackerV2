import { expect, test } from '@playwright/test';
import { answerBossTrackPrompt, buildSeed, openTracker, seedStorage } from './helpers';

test.describe('Jinete de la Guerra', () => {
  test('invoca su mazo, resalta palabras clave y resuelve sus acciones', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    const seed = buildSeed({
      expansions: JSON.stringify(['base', 'apocalypse_adventures']),
    });
    seed.gameState = JSON.stringify({
      usedTiles: ['naranja', 'verde', 'azul', 'rojo', 'gris'].flatMap((runa, colorIndex) => (
        [0, 1, 2, 3, 4, 5].map((index) => ({ uuid: `war-node-${colorIndex}-${index}`, runa }))
      )),
      runes: { naranja: 6, verde: 6, azul: 6, rojo: 6, gris: 6 },
    });
    await seedStorage(page, seed, { keepGameState: true });
    await openTracker(page);

    await page.getByRole('button', { name: 'Enemigos', exact: true }).first().click();
    await page.locator('#track-menu-enemies').getByRole('button', { name: 'Jefe', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Seleccionar enemigo manualmente' });
    await dialog.getByRole('searchbox').fill('Jinete de la Guerra');
    const addButton = dialog.locator('.state-chip')
      .filter({ hasText: 'Jinete de la Guerra - Encuentro Inicial' })
      .getByRole('button', { name: /^Añadir$|^Add$/ })
      .first();
    await addButton.click();
    await answerBossTrackPrompt(page, 'keep');
    await page.getByRole('button', { name: 'Cerrar', exact: true }).last().click();

    await expect(page.getByTestId('commander-attack-card')).toHaveCount(1);
    await page.locator('button.boss-banner__card').first().click();
    await expect(page.getByTestId('commander-deck-panel')).toBeVisible();
    await expect(page.getByTestId('commander-deck-remaining')).toHaveText('4');

    const prepareCard = async (cardId, bossHealth) => {
      await page.keyboard.press('Escape');
      await page.evaluate(({ id, health }) => {
        const state = JSON.parse(localStorage.getItem('initEnemiesState'));
        const boss = state.placedEnemies.find((entry) => entry.enemy.id === 'war_horsemen');
        state.placedEnemies = state.placedEnemies.filter(
          (entry) => !String(entry.enemy.id).startsWith('boss_'),
        );
        boss.enemy.commanderDeck = [id];
        boss.enemy.commanderDeckOrigin = [id];
        boss.enemy.commanderDiscard = [];
        if (typeof health === 'number') {
          boss.enemy.vida = health;
          boss.enemy.vidaMax = Math.max(boss.enemy.vidaMax || 0, health + 20);
        }
        localStorage.setItem('initEnemiesState', JSON.stringify(state));
      }, { id: cardId, health: bossHealth });
      await page.reload();
      await page.waitForSelector('.track-slot');
      await page.locator('button.boss-banner__card').first().click();
      await page.getByTestId('commander-deck-draw').click();
      await page.keyboard.press('Escape');
      await page.getByTestId('commander-attack-card').first().click({ force: true });
    };

    const bossHealth = () => page.evaluate(() => {
      const state = JSON.parse(localStorage.getItem('initEnemiesState'));
      return state.placedEnemies.find((entry) => entry.enemy.id === 'war_horsemen')?.enemy.vida;
    });

    await prepareCard('boss_36', 20);
    await expect(page.getByTestId('plague-link-node')).toBeVisible();
    await expect(page.getByTestId('plague-unlink-node')).toBeVisible();
    await expect(page.getByTestId('plague-absorb-node')).toHaveCount(0);
    await page.getByTestId('plague-link-node').click();
    await expect(page.getByTestId('plague-node-select').locator('option')).toHaveText(['Nodo 1 (5 runas)']);
    await page.getByTestId('plague-link-node').click();
    const nodeSelect = page.getByTestId('plague-node-select');
    await expect(nodeSelect.locator('option')).toHaveText(['Nodo 1 (5 runas)', 'Nodo 2 (5 runas)']);
    await nodeSelect.selectOption({ index: 1 });
    await page.getByTestId('plague-unlink-node').click();
    await expect.poll(bossHealth).toBe(25);
    await expect(nodeSelect.locator('option')).toHaveText(['Nodo 1 (5 runas)']);

    await prepareCard('boss_37', 40);
    await expect(page.getByTestId('plague-absorb-node')).toBeVisible();
    const warCard = page.getByRole('dialog').filter({ hasText: 'CARGA CON MONTURA' });
    await expect(warCard).toContainText('DAÑO 7');
    await page.getByTestId('plague-absorb-node').click();
    await expect.poll(bossHealth).toBe(45);

    await prepareCard('boss_38', 20);
    const stampede = page.getByRole('dialog').filter({ hasText: 'ESTAMPIDA DE LA MANTÍCORA' });
    await expect(stampede).toContainText('DAÑO 9');
    await expect(stampede).toContainText('VENENO 6');
    await expect(stampede).toContainText('INTIMIDAR 6');
    await expect(stampede.locator('.text-amber-300').filter({ hasText: 'DAÑO' }).first()).toBeVisible();

    await prepareCard('boss_39', 20);
    const order = page.getByRole('dialog').filter({ hasText: 'ORDEN DE LA SEÑORA DE LA GUERRA' });
    await expect(order).toContainText('Alza 3');
    const summonButton = page.getByTestId('war-summon-revenants');
    await expect(summonButton).toHaveText('Invocar 3 Espectro(s) de Garoth');
    await summonButton.click();
    await expect.poll(async () => page.evaluate(() => {
      const state = JSON.parse(localStorage.getItem('initEnemiesState'));
      return state.placedEnemies.filter((entry) => entry.enemy.id === 'garothian_revenant').length;
    })).toBe(3);
    await expect(summonButton).toBeDisabled();

    await prepareCard('boss_40', 20);
    const chains = page.getByRole('dialog').filter({ hasText: 'CADENAS INFERNALES' });
    await expect(chains).toContainText('DAÑO 8');
    await expect(chains).toContainText('ALCANCE 2');
    await expect(chains).toContainText('ARRASTRADOS');
  });
});

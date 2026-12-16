import { expect, test } from '@playwright/test';
import { answerBossTrackPrompt, buildSeed, openTracker, readStorage, seedStorage } from './helpers';

const MODAL = 'Seleccionar enemigo manualmente';

test('el PC permite elegir una baraja manual de comandante', async ({ page }) => {
  await seedStorage(page, buildSeed());
  await openTracker(page);

  await page.getByRole('button', { name: 'Enemigos', exact: true }).first().click();
  await page.locator('#track-menu-enemies button', { hasText: 'Comandante' }).last().click();

  const dialog = page.getByRole('dialog', { name: MODAL });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('searchbox').fill('Arconte');
  await expect(dialog.getByText('Comandante Arconte', { exact: true })).toBeVisible();
  await dialog.getByRole('button', { name: /Añadir · Comandante/ }).first().click();

  const pc = page.getByRole('dialog', { name: 'PC' });
  await expect(pc).toBeVisible();
  await expect(pc.getByRole('radio', { name: /Estandar/ })).toHaveAttribute('aria-checked', 'true');

  await pc.getByRole('radio', { name: 'Manual' }).click();
  await expect(pc.locator('select')).toHaveCount(10);

  await pc.getByRole('button', { name: 'Confirmar' }).click();
  await expect(pc).not.toBeVisible();
  const cardBackground = page.getByTestId('attack-card-background').first();
  await expect(cardBackground).toBeVisible();
  await expect(cardBackground).toHaveAttribute('src', /card-commander/);
  const card = page.getByTestId('commander-attack-card').first();
  await expect(card).not.toHaveClass(/animate-pulse/);
  const box = await card.boundingBox();
  expect(box.height).toBeGreaterThan(box.width * 1.2);
  const titleBox = await card.getByTestId('attack-card-title').boundingBox();
  const footerBox = await card.getByTestId('attack-card-footer').boundingBox();
  expect(titleBox.x).toBeGreaterThanOrEqual(box.x + box.width * 0.06);
  expect(titleBox.x + titleBox.width).toBeLessThanOrEqual(box.x + box.width * 0.94);
  expect(titleBox.height).toBeLessThan(box.height * 0.29);
  expect(footerBox.y).toBeGreaterThan(box.y + box.height * 0.72);
  expect(footerBox.y + footerBox.height).toBeLessThan(box.y + box.height * 0.93);

  await page.getByRole('button', { name: 'Cerrar', exact: true }).last().click();
  await page.locator('[data-enemy-card]').first().click();
  await expect(page.getByTestId('commander-deck-panel').getByTestId('commander-deck-remaining')).toHaveText('9');
});

test('la baraja de comandante roba hasta cinco cartas con cinco héroes', async ({ page }) => {
  const heroes = ['vorn', 'maya', 'lorelai', 'elros', 'jaheen'];
  await seedStorage(page, buildSeed({
    trackerData: JSON.stringify({
      heroes,
      roles: { vorn: 'defensor', maya: 'apoyo', lorelai: 'lider', elros: 'agresor', jaheen: 'controlador' },
      enemies: ['skeleton_archer'],
      behaviors: ['estandar'],
      placedHeroes: heroes.map((id, index) => ({ id, role: ['defensor', 'apoyo', 'lider', 'agresor', 'controlador'][index], position: index * 2, image: '' })),
    }),
  }));
  await openTracker(page);

  await page.getByRole('button', { name: 'Enemigos', exact: true }).first().click();
  await page.locator('#track-menu-enemies button', { hasText: 'Comandante' }).last().click();

  const dialog = page.getByRole('dialog', { name: MODAL });
  await dialog.getByRole('searchbox').fill('Arconte');
  await expect(dialog.getByText('Comandante Arconte', { exact: true })).toBeVisible();
  await dialog.getByRole('button', { name: /Añadir · Comandante/ }).first().click();
  const pc = page.getByRole('dialog', { name: 'PC' });
  await expect(pc).toBeVisible();
  await pc.getByLabel('PC', { exact: true }).fill('2');
  await pc.getByLabel('Multiplicador', { exact: true }).fill('4');
  await pc.getByRole('button', { name: 'Confirmar' }).click();
  await expect(pc).not.toBeVisible();
  const enemyState = await readStorage(page, 'initEnemiesState');
  const commander = enemyState.placedEnemies.find(({ enemy }) => enemy.categoria === 'comandante');
  expect(commander.enemy.vidaMax).toBe((2 + 4 * 5) * 8);
  await page.getByRole('button', { name: 'Cerrar', exact: true }).last().click();

  await page.locator('[data-enemy-card]').first().click();
  await expect(page.getByTestId('commander-deck-panel').getByTestId('commander-deck-shuffle')).toContainText('5');
});

test('el jefe usa el mismo panel de mazo con su baraja persistida', async ({ page }) => {
  await seedStorage(page, buildSeed({
    expansions: JSON.stringify(['base', 'infernal_desert']),
  }));
  await openTracker(page);

  await page.getByRole('button', { name: 'Enemigos', exact: true }).first().click();
  await page.locator('#track-menu-enemies button', { hasText: 'Jefe' }).last().click();
  const dialog = page.getByRole('dialog', { name: MODAL });
  await dialog.getByRole('searchbox').fill('Wermunggdir');
  await dialog.getByRole('button', { name: /Añadir/ }).first().click();
  await answerBossTrackPrompt(page, 'keep');
  for (const [label, value] of [['Cubos de trauma', '2'], ['Cubos de maldición', '3']]) {
    const prompt = page.getByRole('dialog').filter({ hasText: label });
    await prompt.locator('input').fill(value);
    await prompt.getByRole('button', { name: 'Aceptar' }).click();
  }

  await page.keyboard.press('Escape');
  await page.locator('button.boss-banner__card').first().click();
  const panel = page.getByTestId('commander-deck-panel');
  await expect(panel).toBeVisible();
  await expect(panel.getByTestId('commander-deck-remaining')).not.toHaveText('0');

  const state = await readStorage(page, 'initEnemiesState');
  const boss = state.placedEnemies.find(({ enemy }) => enemy.id === 'wermunggdir');
  expect(boss.enemy.commanderDeckOrigin.length).toBeGreaterThan(0);
  expect(boss.enemy.commanderDeck.length).toBeGreaterThan(0);
});

test('el señor supremo guarda su mazo de ataque', async ({ page }) => {
  await seedStorage(page, buildSeed({
    expansions: JSON.stringify(['base', 'infernal_desert']),
  }));
  await openTracker(page);

  await page.getByRole('button', { name: 'Enemigos', exact: true }).first().click();
  await page.locator('#track-menu-enemies button', { hasText: 'Señor Supremo' }).last().click();
  const dialog = page.getByRole('dialog', { name: MODAL });
  await dialog.getByRole('searchbox').fill('Wermunggdir');
  await dialog.getByRole('button', { name: /Añadir/ }).first().click();

  await expect.poll(async () => {
    const state = await readStorage(page, 'initEnemiesState');
    const overlord = state.placedEnemies.find(({ enemy }) => enemy.id === 'wermunggdir_Señor');
    return overlord?.enemy.commanderDeckOrigin?.length || 0;
  }).toBeGreaterThan(0);

  const footerClass = page.getByTestId('attack-card-footer').first().locator('div').first();
  expect(await footerClass.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
});

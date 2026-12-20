import { expect, test } from '@playwright/test';
import { answerBossTrackPrompt, buildSeed, openTracker, readStorage, seedStorage } from './helpers';

const GAME_STATE = {
  runes: { rojo: 1, azul: 2, verde: 1, naranja: 2, gris: 0 },
  usedTiles: [
    { id: 't-azul-1', runa: 'azul', dibujo: 'S', uuid: 'u-azul-1' },
    { id: 't-azul-2', runa: 'azul', dibujo: 'J', uuid: 'u-azul-2' },
    { id: 't-verde-1', runa: 'verde', dibujo: 'I', uuid: 'u-verde-1' },
    { id: 't-naranja-1', runa: 'naranja', dibujo: 'T', uuid: 'u-naranja-1' },
    { id: 't-naranja-2', runa: 'naranja', dibujo: 'J', uuid: 'u-naranja-2' },
    { id: 't-rojo-1', runa: 'rojo', dibujo: 'I', uuid: 'u-rojo-1' },
  ],
  availableTiles: [],
};

const BASE_TRACKER_DATA = {
  heroes: ['vorn'],
  roles: { vorn: 'defensor' },
  enemies: ['skeleton_archer'],
  behaviors: ['estandar'],
  placedHeroes: [{ id: 'vorn', role: 'defensor', position: 0, image: '' }],
};

async function openFinalWarHorseman(page, trackerData, { answerPrompts = [] } = {}) {
  await seedStorage(page, buildSeed({
    expansions: JSON.stringify(['base', 'apocalypse_adventures']),
    trackerData: JSON.stringify(trackerData),
    gameState: JSON.stringify(GAME_STATE),
  }), { keepGameState: true });
  await openTracker(page);

  await page.getByRole('button', { name: 'Enemigos', exact: true }).first().click();
  await page.locator('#track-menu-enemies').getByRole('button', { name: 'Jefe', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Seleccionar enemigo manualmente' });
  await dialog.getByRole('searchbox').fill('Jinete de la Guerra');
  const finalCard = dialog.locator('.state-chip').filter({
    hasText: 'Jinete de la Guerra - Encuentro Final',
  });
  await finalCard.getByRole('button', { name: /^Añadir$|^Add$/ }).click();
  await answerBossTrackPrompt(page, 'keep');

  for (const label of ['Cubos de trauma', 'Cubos de maldición']) {
    const prompt = page.getByRole('dialog').filter({ hasText: label });
    await expect(prompt).toBeVisible();
    await prompt.locator('input').fill('0');
    await prompt.getByRole('button', { name: /Aceptar|Accept/ }).click();
  }

  for (const answer of answerPrompts) {
    const prompt = page.getByRole('dialog').filter({ hasText: answer.question });
    await expect(prompt).toBeVisible();
    const button = prompt.getByRole('button', { name: answer.button, exact: true });
    if (answer.className) {
      await expect(button).toHaveClass(answer.className);
    }
    await button.click();
  }
}

test('pregunta por las consecuencias ausentes y devuelve solo las runas elegidas', async ({ page }) => {
  await openFinalWarHorseman(page, BASE_TRACKER_DATA, {
    answerPrompts: [
      { question: '¿El grupo tiene la Consecuencia «Ojo Herido»?', button: 'Sí' },
      { question: /«Ojo Herido».*De qué color/i, button: 'Azul', className: /bg-blue-600/ },
      { question: '¿El grupo tiene la Consecuencia «Pata Herida»?', button: 'Sí' },
      { question: /«Pata Herida».*De qué color/i, button: 'Naranja', className: /bg-orange-600/ },
    ],
  });

  await expect.poll(async () => {
    const state = await readStorage(page, 'gameState', {});
    const tracker = await readStorage(page, 'trackerData', {});
    return {
      usedColors: (state.usedTiles || []).map((tile) => tile.runa).sort(),
      runes: state.runes,
      consecuencias: tracker.campRecord?.consecuencias || [],
    };
  }).toEqual({
    usedColors: ['rojo', 'verde'],
    runes: { rojo: 1, azul: 0, verde: 1, naranja: 0, gris: 0 },
    consecuencias: [],
  });
});

test('con las consecuencias ya anotadas no pregunta si el grupo las tiene', async ({ page }) => {
  await openFinalWarHorseman(page, {
    ...BASE_TRACKER_DATA,
    campRecord: { consecuencias: ['ojo_herido', 'pata_herida'] },
  }, {
    answerPrompts: [
      { question: /«Ojo Herido».*De qué color/i, button: 'Verde' },
      { question: /«Pata Herida».*De qué color/i, button: 'Rojo', className: /bg-red-600/ },
    ],
  });

  await expect.poll(async () => {
    const state = await readStorage(page, 'gameState', {});
    const tracker = await readStorage(page, 'trackerData', {});
    return {
      used: (state.usedTiles || []).length,
      available: (state.availableTiles || []).length,
      runes: state.runes,
      consecuencias: tracker.campRecord?.consecuencias || [],
    };
  }).toEqual({
    used: 4,
    available: 2,
    runes: { rojo: 0, azul: 2, verde: 0, naranja: 2, gris: 0 },
    consecuencias: [],
  });
});

test('si el grupo niega la consecuencia no se ofrece devolver runas', async ({ page }) => {
  await openFinalWarHorseman(page, BASE_TRACKER_DATA, {
    answerPrompts: [
      { question: '¿El grupo tiene la Consecuencia «Ojo Herido»?', button: 'No' },
      { question: '¿El grupo tiene la Consecuencia «Pata Herida»?', button: 'No' },
    ],
  });

  await expect.poll(async () => {
    const state = await readStorage(page, 'gameState', {});
    const tracker = await readStorage(page, 'trackerData', {});
    return {
      used: (state.usedTiles || []).length,
      consecuencias: tracker.campRecord?.consecuencias || [],
    };
  }).toEqual({ used: 6, consecuencias: [] });
  await expect(page.getByRole('dialog').filter({ hasText: /devolver.*bolsa/ })).toHaveCount(0);
});

test('elegir No hacerlo conserva la consecuencia y las runas', async ({ page }) => {
  await openFinalWarHorseman(page, {
    ...BASE_TRACKER_DATA,
    campRecord: { consecuencias: ['ojo_herido', 'pata_herida'] },
  }, {
    answerPrompts: [
      { question: /«Ojo Herido».*De qué color/i, button: 'No hacerlo' },
      { question: /«Pata Herida».*De qué color/i, button: 'No hacerlo' },
    ],
  });

  await expect.poll(async () => {
    const state = await readStorage(page, 'gameState', {});
    const tracker = await readStorage(page, 'trackerData', {});
    return {
      used: (state.usedTiles || []).length,
      runes: state.runes,
      consecuencias: tracker.campRecord?.consecuencias || [],
    };
  }).toEqual({
    used: 6,
    runes: { rojo: 1, azul: 2, verde: 1, naranja: 2, gris: 0 },
    consecuencias: ['ojo_herido', 'pata_herida'],
  });
});

test('el Encuentro Final comparte el mazo de ataque del Jinete de la Guerra', async ({ page }) => {
  await openFinalWarHorseman(page, {
    ...BASE_TRACKER_DATA,
    campRecord: { consecuencias: ['ojo_herido', 'pata_herida'] },
  }, {
    answerPrompts: [
      { question: /«Ojo Herido».*De qué color/i, button: 'No hacerlo' },
      { question: /«Pata Herida».*De qué color/i, button: 'No hacerlo' },
    ],
  });

  await page.getByRole('button', { name: 'Cerrar', exact: true }).last().click();
  await expect(page.getByTestId('commander-attack-card')).toHaveCount(1);
  await page.locator('button.boss-banner__card').filter({
    hasText: 'Jinete de la Guerra - Encuentro Final',
  }).click();
  await expect(page.getByTestId('commander-deck-panel')).toBeVisible();
  await expect(page.getByTestId('commander-deck-remaining')).toHaveText('4');
});

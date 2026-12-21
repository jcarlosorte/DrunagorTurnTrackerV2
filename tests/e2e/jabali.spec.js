import { expect, test } from '@playwright/test';
import { buildSeed, openTracker, seedStorage } from './helpers';

const boarEnemy = {
  enemy: {
    uuid: 'e2e-flickering-boar',
    id: 'flickering_boar',
    nombre: 'Flickering Boar',
    name: 'Flickering Boar',
    color: 'escenario',
    categoria: 'escenario',
    cara: 'A',
    specialBehavior: 'flickering_boar',
    vida: 15,
    vidaMax: 15,
    movimiento: 3,
    ataque: 0,
    rune: 'naranja',
    runePosition: 'abajo',
    position: 1,
    tipo: 'enemigo',
    estadosAlterados: [],
    inmunidad: ['GRANDE'],
    tipo_ataque: '',
    capacidades: ['SI EL JABALÍ RECIBE DAÑO, DESAPARECE'],
    capacidadesOriginales: ['SI EL JABALÍ RECIBE DAÑO, DESAPARECE'],
    imagen: '',
  },
};

async function seedBoar(page) {
  await seedStorage(page, buildSeed());
  await openTracker(page);
  await page.evaluate((enemyState) => {
    localStorage.setItem('initEnemiesState', enemyState);
  }, JSON.stringify({ placedEnemies: [boarEnemy] }));
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.track-slot');
}

test('la baraja del Jabalí se inicializa al colocarlo y permite robar', async ({ page }) => {
  await seedBoar(page);

  await expect.poll(async () => page.evaluate(() => {
    const game = JSON.parse(localStorage.getItem('gameState') || '{}');
    return {
      active: game.flickeringBoarDeck?.active,
      size: game.flickeringBoarDeck?.deck?.length,
    };
  })).toEqual({ active: true, size: 8 });

  await page.locator('[data-enemy-card="e2e-flickering-boar"]').click();
  const panel = page.getByTestId('commander-deck-panel');
  await expect(panel.getByTestId('commander-deck-remaining')).toHaveText('8');
  await panel.getByTestId('commander-deck-draw').click();
  await expect(panel.getByTestId('commander-deck-remaining')).toHaveText('7');

  const boarCardModal = page.getByTestId('boar-card-modal');
  await expect(boarCardModal).toBeVisible();
  await boarCardModal.getByTestId('boar-card-resolve').click();
  await expect(boarCardModal).toHaveCount(0);

  await panel.getByTestId('commander-deck-shuffle').click();
  await expect(panel.getByTestId('commander-deck-remaining')).toHaveText('7');

  await panel.getByTestId('commander-deck-reset').click();
  await expect(panel.getByTestId('commander-deck-remaining')).toHaveText('8');
  await expect.poll(async () => page.evaluate(() => {
    const game = JSON.parse(localStorage.getItem('gameState') || '{}');
    const deck = game.flickeringBoarDeck || {};
    return {
      active: deck.active,
      enemyUuid: deck.enemyUuid,
      size: deck.deck?.length,
      discarded: deck.discarded?.length,
      cycles: deck.cycles,
    };
  })).toEqual({
    active: true,
    enemyUuid: 'e2e-flickering-boar',
    size: 8,
    discarded: 0,
    cycles: 0,
  });
});

test('el Jabalí muestra su capacidad y se voltea cerrando la vista ampliada', async ({ page }) => {
  await seedBoar(page);

  const enemyCard = page.locator('[data-enemy-card="e2e-flickering-boar"]');
  await enemyCard.click();
  await expect(page.getByRole('dialog')).toContainText('SI EL JABALÍ RECIBE DAÑO, DESAPARECE');
  await page.getByRole('dialog').getByRole('button', { name: 'Voltear carta' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);

  await enemyCard.click();
  await expect(page.getByRole('dialog')).toContainText('JABALÍ PARPADEANTE');
  await expect(page.getByRole('dialog')).toContainText('Primero, Manifiesta 1 Runa.');
  await page.getByRole('dialog').getByRole('button', { name: 'Voltear al monstruo' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);

  await enemyCard.click();
  await expect(page.getByRole('dialog')).toContainText('SI EL JABALÍ RECIBE DAÑO, DESAPARECE');
  await page.getByRole('dialog').getByRole('button', { name: 'Cerrar' }).click();
});

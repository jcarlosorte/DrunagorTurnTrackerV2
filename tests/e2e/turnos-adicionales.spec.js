import { expect, test } from '@playwright/test';
import { buildEnemyState, buildSeed, openTracker, readStorage, seedStorage } from './helpers';

function buildTwoEnemySeed() {
  const state = JSON.parse(buildEnemyState());
  const base = state.placedEnemies[0].enemy;
  state.placedEnemies = [
    {
      enemy: {
        ...base,
        uuid: 'extra-naranja',
        id: 'skeleton_archer',
        position: 1,
        rune: 'naranja',
        runePosition: 'arriba',
      },
    },
    {
      enemy: {
        ...base,
        uuid: 'extra-verde',
        id: 'rotten_flesh',
        color: 'gris',
        categoria: 'soldado',
        comportamiento: 'estandar',
        position: 3,
        rune: 'verde',
        runePosition: 'arriba',
      },
    },
  ];
  return {
    ...buildSeed(),
    initEnemiesState: JSON.stringify(state),
  };
}

async function openEnemy(page, uuid) {
  await page.locator(`[data-enemy-card="${uuid}"]`).click();
  return page.getByRole('dialog');
}

async function closeEnemyModal(page, dialog) {
  await dialog.getByRole('button', { name: 'Cerrar' }).click();
}

async function startFirstTurn(page) {
  await page.getByTestId('next-turn').click();
  await page.waitForTimeout(500);
}

test.describe('Turnos adicionales y carrusel inferior', () => {
  test.beforeEach(async ({ page }) => {
    await seedStorage(page, buildTwoEnemySeed());
  });

  test('el carrusel permite gestionar cuántos turnos futuros se muestran', async ({ page }) => {
    await openTracker(page);
    await startFirstTurn(page);

    const carousel = page.locator('section[aria-label="Turnos"]');
    await expect(carousel).toBeVisible();
    await expect(carousel.locator('[data-role="current"]')).toContainText('Vorn');
    await expect(carousel.locator('[data-role="next"]')).toHaveCount(1);
    await expect(carousel.getByTestId('turn-preview-count')).toHaveValue('3');
    await expect(carousel.getByTestId('turn-preview-auto-expand')).toHaveCount(0);

    await carousel.getByTestId('turn-preview-count').selectOption('5');

    const future = carousel.locator('[data-role="next"]');
    await expect(future).toHaveCount(3);
    await expect(future.nth(0)).toContainText('Arquero Esqueleto');
    await expect(future.nth(1)).toContainText('Carne podrida');
    await expect(future.nth(2)).toContainText('Vorn');
  });

  test('Añadir Activación encola turnos adicionales y amplía el carrusel', async ({ page }) => {
    await openTracker(page);
    await startFirstTurn(page);

    const dialog = await openEnemy(page, 'extra-verde');
    const addActivation = dialog.getByTestId('enemy-add-activation');
    await expect(addActivation).toBeVisible();
    await expect(addActivation).toHaveText('Añadir Activación');
    await expect(addActivation).toHaveAttribute('title', /Aceleración/);

    // Botón centrado en el pie, entre Eliminar y Cerrar.
    const [dialogBox, deleteBox, activationBox, closeBox] = await Promise.all([
      dialog.boundingBox(),
      dialog.getByRole('button', { name: /Eliminar/ }).boundingBox(),
      addActivation.boundingBox(),
      dialog.getByRole('button', { name: 'Cerrar' }).boundingBox(),
    ]);
    const activationCenter = activationBox.x + activationBox.width / 2;
    expect(activationBox.x).toBeGreaterThan(deleteBox.x + deleteBox.width);
    expect(activationBox.x + activationBox.width).toBeLessThan(closeBox.x);
    expect(Math.abs(activationCenter - (dialogBox.x + dialogBox.width / 2))).toBeLessThan(4);

    await addActivation.click();
    await expect(dialog).toBeVisible();
    await addActivation.click();
    await expect.poll(async () => (
      await readStorage(page, 'trackerSession', {})
    ).extraTurnsQueue).toEqual(['extra-verde', 'extra-verde']);

    await closeEnemyModal(page, dialog);
    const carousel = page.locator('section[aria-label="Turnos"]');
    const future = carousel.locator('[data-role="next"]');
    await expect(future).toHaveCount(2);
    await expect(carousel.locator('[data-role="next"][data-extra-turn="true"]')).toHaveCount(2);
    await expect(carousel.getByTestId('turn-preview-auto-expand')).toBeVisible();
    await expect(future.nth(0)).toContainText('Carne podrida');
    await expect(future.nth(0)).toContainText('Adicional');

    await carousel.getByTestId('turn-preview-count').selectOption('5');
    await expect(future).toHaveCount(3);
    await expect(future.nth(2)).toContainText('Arquero Esqueleto');
    await expect(future.nth(2)).not.toHaveAttribute('data-extra-turn', 'true');
  });

  test('respeta el orden de pulsación de varios monstruos', async ({ page }) => {
    await openTracker(page);
    await startFirstTurn(page);

    const dialogVerde = await openEnemy(page, 'extra-verde');
    await dialogVerde.getByTestId('enemy-add-activation').click();
    await closeEnemyModal(page, dialogVerde);

    const dialogNaranja = await openEnemy(page, 'extra-naranja');
    await dialogNaranja.getByTestId('enemy-add-activation').click();
    await closeEnemyModal(page, dialogNaranja);

    await expect.poll(async () => (
      await readStorage(page, 'trackerSession', {})
    ).extraTurnsQueue).toEqual(['extra-verde', 'extra-naranja']);

    const carousel = page.locator('section[aria-label="Turnos"]');
    const future = carousel.locator('[data-role="next"]');
    await expect(future).toHaveCount(2);
    await expect(future.nth(0)).toContainText('Carne podrida');
    await expect(future.nth(1)).toContainText('Arquero Esqueleto');
  });

  test('el primer turno adicional de un enemigo permanece como turno actual', async ({ page }) => {
    await openTracker(page);
    await startFirstTurn(page);

    const dialog = await openEnemy(page, 'extra-verde');
    await dialog.getByTestId('enemy-add-activation').click();
    await closeEnemyModal(page, dialog);
    await expect.poll(async () => (
      await readStorage(page, 'trackerSession', {})
    ).extraTurnsQueue).toEqual(['extra-verde']);

    await page.getByTestId('next-turn').click();
    const carousel = page.locator('section[aria-label="Turnos"]');
    const current = carousel.locator('[data-role="current"]');
    await expect(current).toContainText('Carne podrida');
    await page.waitForTimeout(1200);
    await expect(current).toContainText('Carne podrida');

    // Al terminar el turno adicional, la iniciativa normal continúa.
    await page.getByTestId('next-turn').click();
    await expect(carousel.locator('[data-role="current"]')).toContainText('Arquero Esqueleto');
  });
});

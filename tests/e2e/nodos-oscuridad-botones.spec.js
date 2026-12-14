import { expect, test } from '@playwright/test';
import { buildSeed, openTracker, seedStorage } from './helpers';

const tiles = ['naranja', 'verde', 'azul'].map((runa, index) => ({
  uuid: `nodo-tile-${index}`,
  runa,
}));

test('los Nodos de Oscuridad muestran + Runa, Rompenodo y Retirar Nodo en orden', async ({ page }) => {
  await seedStorage(page, buildSeed({
    mainBox: JSON.stringify('awakenings'),
    expansions: JSON.stringify(['base', 'apocalypse_awakenings']),
  }));
  await openTracker(page);
  await page.evaluate((state) => {
    localStorage.setItem('gameState', state);
  }, JSON.stringify({
    nodosOscuridad: [{
      id: 'nodo-oscuridad-test',
      numNodo: 1,
      estado: 'activa',
      tiles,
    }],
  }));
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.track-slot');
  await page.getByRole('button', { name: 'Nodos', exact: true }).click();

  const addRuna = page.getByRole('button', { name: '➕ Runa', exact: true }).first();
  const rompenodo = page.getByRole('button', { name: 'Rompenodo' }).first();
  const retirar = page.getByRole('button', { name: 'Retirar Nodo' }).first();
  await expect(addRuna).toBeVisible();
  await expect(rompenodo).toBeVisible();
  await expect(retirar).toBeVisible();

  const addY = (await addRuna.boundingBox()).y;
  const rompeY = (await rompenodo.boundingBox()).y;
  const retirarY = (await retirar.boundingBox()).y;
  expect(addY).toBeLessThan(rompeY);
  expect(rompeY).toBeLessThan(retirarY);
});

test('el panel lateral de Nodos activos muestra + Runa, Rompenodo y Retirar Nodo en orden', async ({ page }) => {
  await seedStorage(page, buildSeed({
    mainBox: JSON.stringify('apocalypse'),
    expansions: JSON.stringify(['base', 'apocalypse_adventures']),
  }));
  await openTracker(page);
  await page.evaluate((state) => {
    localStorage.setItem('gameState', state);
  }, JSON.stringify({
    pilas: [{
      id: 'pila-lateral-test',
      numPila: 1,
      estado: 'activa',
      tiles: [],
    }],
    nodosOscuridad: [{
      id: 'nodo-lateral-test',
      numPila: 1,
      estado: 'activa',
      tiles,
    }],
  }));
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.track-slot');

  const card = page.getByTestId('track-node-nodo-lateral-test');
  await expect(card).toBeVisible();
  const addRuna = card.getByRole('button', { name: '➕ Runa', exact: true });
  const rompenodo = card.getByRole('button', { name: 'Rompenodo', exact: true });
  const retirar = card.getByRole('button', { name: 'Retirar Nodo', exact: true });
  await expect(addRuna).toBeVisible();
  await expect(rompenodo).toBeVisible();
  await expect(retirar).toBeVisible();

  const addY = (await addRuna.boundingBox()).y;
  const rompeY = (await rompenodo.boundingBox()).y;
  const retirarY = (await retirar.boundingBox()).y;
  expect(addY).toBeLessThan(rompeY);
  expect(rompeY).toBeLessThan(retirarY);

  await retirar.click();
  await expect(card).toHaveCount(0);
  await expect.poll(async () => {
    const state = await page.evaluate(() => JSON.parse(localStorage.getItem('gameState') || '{}'));
    return (state.nodosOscuridad || []).map((nodo) => nodo.id);
  }).not.toContain('nodo-lateral-test');
});

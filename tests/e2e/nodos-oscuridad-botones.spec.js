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

import { expect, test } from '@playwright/test';
import { buildEnemyState, buildHeroExtras, buildSeed, openTracker, readStorage, seedStorage } from './helpers';

test('el reinicio total limpia runas, enemigos, eventos y efectos', async ({ page }) => {
  const trackerData = JSON.parse(buildSeed().trackerData);
  trackerData.campRecord = {
    ...trackerData.campRecord,
    consecuencias: ['humillacion'],
    estadosCompartidos: ['grupo_de_busqueda'],
  };
  const heroExtras = buildHeroExtras({
    auras: ['corazon_bravo'],
    consecuencias: ['herida_profunda'],
    estados: ['invencible'],
  });

  await seedStorage(page, buildSeed({
    trackerData: JSON.stringify(trackerData),
    heroExtras,
    initEnemiesState: buildEnemyState(),
  }));
  await openTracker(page);

  await page.getByRole('button', { name: 'Menú de juego' }).click();
  await page.getByRole('menuitem', { name: 'Reiniciar partida' }).click();
  await page.getByTestId('restart-all').click();

  const confirm = page.getByRole('dialog', { name: '¿Reiniciar absolutamente todo?' });
  await expect(confirm).toBeVisible();
  await confirm.getByRole('button', { name: 'Sí, reiniciar TODO' }).click();

  await expect.poll(async () => {
    const extras = await readStorage(page, 'heroExtras', {});
    const tracker = await readStorage(page, 'trackerData', {});
    const enemies = await readStorage(page, 'initEnemiesState', {});
    return {
      auras: extras.vorn?.auras?.length,
      estados: extras.vorn?.estados?.length,
      consecuencias: extras.vorn?.consecuencias?.length,
      compartidas: tracker.campRecord?.consecuencias?.length,
      estadosCompartidos: tracker.campRecord?.estadosCompartidos?.length,
      enemigos: enemies.placedEnemies?.length,
    };
  }).toEqual({
    auras: 0,
    estados: 0,
    consecuencias: 0,
    compartidas: 0,
    estadosCompartidos: 0,
    enemigos: 0,
  });
});

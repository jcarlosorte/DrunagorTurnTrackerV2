import { expect, test } from '@playwright/test';
import {
  buildHeroExtras,
  buildSeed,
  openTracker,
  readStorage,
  seedStorage,
} from './helpers';

function baseSeed() {
  const extras = JSON.parse(buildHeroExtras({ trauma: 0 }));
  extras.vorn.auras = ['corazon_bravo'];
  extras.vorn.estados = [{ id: 'fuente_bendita', count: 2 }];
  return {
    ...buildSeed({
      trackerData: JSON.stringify({
        heroes: ['vorn', 'maya'],
        roles: { vorn: 'defensor', maya: 'lider' },
        enemies: [],
        behaviors: ['estandar'],
        placedHeroes: [
          { id: 'vorn', role: 'defensor', position: 0, image: '' },
          { id: 'maya', role: 'lider', position: 4, image: '' },
        ],
        campRecord: { consecuencias: ['humillacion'], estadosCompartidos: [] },
      }),
    }),
    heroExtras: JSON.stringify(extras),
  };
}

async function openEffects(page) {
  await page.getByRole('button', { name: 'Efectos', exact: true }).click();
  await expect(page.getByTestId('effects-panel')).toBeVisible();
}

test.describe('Menú de Efectos', () => {
  test('muestra, añade, elimina y reinicia auras, consecuencias y estados', async ({ page }) => {
    await seedStorage(page, baseSeed());
    await openTracker(page);
    await openEffects(page);

    await expect(page.getByTestId('effects-aura-vorn')).toContainText('Corazón bravo');
    await expect(page.getByTestId('effects-outcome-humillacion')).toBeVisible();
    await expect(page.getByTestId('effects-status-vorn-fuente_bendita')).toContainText('×2');

    await page.getByTestId('effects-aura-select').selectOption('sed_de_sangre');
    await page.getByTestId('effects-aura-add').click();
    await expect(page.getByTestId('effects-aura-vorn')).toContainText('Sed de sangre');
    await expect(page.getByTestId('effects-aura-vorn')).not.toContainText('Corazón bravo');

    await page.getByTestId('effects-status-target').selectOption('vorn');
    await page.getByTestId('effects-status-select').selectOption('anda_con_cuidado');
    await page.getByTestId('effects-status-add').click();
    await expect(page.getByTestId('effects-status-vorn-anda_con_cuidado')).toBeVisible();

    await page.getByTestId('effects-outcome-humillacion').getByRole('button').click();
    await expect(page.getByTestId('effects-outcome-humillacion')).toHaveCount(0);

    await page.getByTestId('effects-reset').click();
    const confirm = page.getByRole('dialog', { name: 'Reiniciar efectos' });
    await confirm.getByRole('button', { name: 'Reiniciar efectos' }).click();

    await expect(page.getByTestId('effects-aura-vorn')).toHaveCount(0);
    await expect(page.getByTestId('effects-status-vorn-fuente_bendita')).toHaveCount(0);
    await expect(page.getByTestId('effects-outcome-humillacion')).toHaveCount(0);
    await expect.poll(async () => {
      const extras = await readStorage(page, 'heroExtras', {});
      const tracker = await readStorage(page, 'trackerData', {});
      return {
        auras: extras.vorn?.auras,
        estados: extras.vorn?.estados,
        consecuencias: tracker.campRecord?.consecuencias,
      };
    }).toEqual({ auras: [], estados: [], consecuencias: [] });
  });

  test('gestiona estados compartidos de Despertar y sus contadores', async ({ page }) => {
    await seedStorage(page, {
      ...buildSeed({
        mainBox: JSON.stringify('awakenings'),
        expansions: JSON.stringify(['base', 'apocalypse_awakenings']),
        trackerData: JSON.stringify({
          heroes: ['vorn'],
          roles: { vorn: 'defensor' },
          enemies: [],
          behaviors: ['estandar'],
          placedHeroes: [{ id: 'vorn', role: 'defensor', position: 0, image: '' }],
          campRecord: {
            consecuencias: ['recuento_de_gatitos'],
            estadosCompartidos: ['grupo_de_busqueda', 'grupo_de_busqueda', 'reliquia_familiar'],
          },
        }),
      }),
      heroExtras: buildHeroExtras({ trauma: 1 }),
    });
    await openTracker(page);
    await openEffects(page);

    await expect(page.getByTestId('effects-outcome-recuento_de_gatitos')).toBeVisible();
    await expect(page.getByTestId('effects-status-shared-grupo_de_busqueda')).toContainText('×2');
    await expect(page.getByTestId('effects-status-shared-reliquia_familiar')).toBeVisible();

    await page.getByTestId('effects-status-select').selectOption('pasado_oscuro');
    await page.getByTestId('effects-status-add').click();
    await expect(page.getByTestId('effects-status-shared-pasado_oscuro')).toBeVisible();
    await expect.poll(async () => (
      (await readStorage(page, 'trackerData', {})).campRecord?.estadosCompartidos || []
    )).toEqual(expect.arrayContaining(['grupo_de_busqueda', 'grupo_de_busqueda', 'reliquia_familiar', 'pasado_oscuro']));
  });

  test('el reinicio de partida elimina también los efectos', async ({ page }) => {
    await seedStorage(page, baseSeed());
    await openTracker(page);

    await page.getByRole('button', { name: 'Menú de juego' }).click();
    await page.getByRole('menuitem', { name: 'Reiniciar partida' }).click();
    const dialog = page.getByRole('dialog', { name: 'Reiniciar partida' });
    await expect(dialog.getByRole('checkbox', { name: /Reiniciar runas/ })).toBeChecked();
    await expect(dialog.getByRole('checkbox', { name: /Reiniciar enemigos/ })).toBeChecked();
    await expect(dialog.getByRole('checkbox', { name: /Mecánicas Especiales/ })).toBeChecked();
    await expect(dialog.getByRole('checkbox', { name: /Héroes, compañeros/ })).not.toBeChecked();
    const effects = dialog.getByRole('checkbox', { name: /Auras, consecuencias y estados/ });
    await expect(effects).not.toBeChecked();
    await effects.check();
    await dialog.getByRole('button', { name: 'Reiniciar partida' }).click();

    await openEffects(page);
    await expect(page.getByTestId('effects-aura-vorn')).toHaveCount(0);
    await expect(page.getByTestId('effects-status-vorn-fuente_bendita')).toHaveCount(0);
    await expect(page.getByTestId('effects-outcome-humillacion')).toHaveCount(0);
  });

  test('los efectos se conservan por defecto en el reinicio', async ({ page }) => {
    await seedStorage(page, baseSeed());
    await openTracker(page);

    await page.getByRole('button', { name: 'Menú de juego' }).click();
    await page.getByRole('menuitem', { name: 'Reiniciar partida' }).click();
    const dialog = page.getByRole('dialog', { name: 'Reiniciar partida' });
    await expect(dialog.getByRole('checkbox', { name: /Auras, consecuencias y estados/ })).not.toBeChecked();
    await dialog.getByRole('button', { name: 'Reiniciar partida' }).click();

    await openEffects(page);
    await expect(page.getByTestId('effects-aura-vorn')).toContainText('Corazón bravo');
    await expect(page.getByTestId('effects-status-vorn-fuente_bendita')).toContainText('×2');
    await expect(page.getByTestId('effects-outcome-humillacion')).toBeVisible();
  });

  test('el reinicio del héroe limpia también sus efectos y los compartidos', async ({ page }) => {
    await seedStorage(page, baseSeed());
    await openTracker(page);

    await page.locator('[role="button"][aria-label*="Vorn"]').first().click({ force: true });
    await page.getByRole('dialog').getByRole('button', { name: 'Reiniciar héroe' }).click();
    const confirm = page.getByRole('dialog', { name: 'Reiniciar héroe' });
    await confirm.getByRole('button', { name: 'Reiniciar héroe' }).click();
    await expect(confirm).toHaveCount(0);
    await page.getByRole('dialog').getByRole('button', { name: 'Cerrar', exact: true }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);

    await openEffects(page);
    await expect(page.getByTestId('effects-aura-vorn')).toHaveCount(0);
    await expect(page.getByTestId('effects-status-vorn-fuente_bendita')).toHaveCount(0);
    await expect(page.getByTestId('effects-outcome-humillacion')).toHaveCount(0);
  });
});

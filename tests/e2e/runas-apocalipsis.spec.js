import { test, expect } from '@playwright/test';
import { buildSeed, openTracker, seedStorage } from './helpers';

test('Apocalipsis muestra las cinco cartas de runa nuevas', async ({ page }) => {
  await seedStorage(page, buildSeed({
    mainBox: JSON.stringify('apocalypse'),
    expansions: JSON.stringify(['base', 'apocalypse_adventures']),
  }));
  await openTracker(page);

  await page.getByRole('button', { name: 'Runas', exact: true }).click();
  const runes = page.locator('#track-menu-runes');
  for (const id of [
    'runa_apocalipsis_caida_dominio',
    'runa_apocalipsis_guarida_hambre',
    'runa_apocalipsis_guarida_guerrera',
    'runa_apocalipsis_ola_devoradora',
    'runa_apocalipsis_corriente',
  ]) {
    await expect(runes.getByTestId(`despertar-rune-${id}`)).toBeVisible();
  }
});

import { expect, test } from '@playwright/test';
import { buildSeed, openTracker, seedStorage } from './helpers';

const MODAL = 'Seleccionar enemigo manualmente';

async function addArconte(page) {
  await page.getByRole('button', { name: 'Enemigos', exact: true }).first().click();
  await page.locator('#track-menu-enemies button', { hasText: 'Comandante' }).last().click();
  const dialog = page.getByRole('dialog', { name: MODAL });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('searchbox').fill('Arconte');
  await dialog.getByRole('button', { name: /Añadir · Comandante/ }).first().click();
  const pc = page.getByRole('dialog', { name: 'PC' });
  await expect(pc).toBeVisible();
  await pc.getByRole('button', { name: 'Confirmar' }).click();
  await expect(pc).not.toBeVisible();
  await page.getByRole('button', { name: 'Cerrar', exact: true }).last().click();
}

async function openCommander(page) {
  await page.locator('[data-enemy-card]').first().click();
  const panel = page.getByTestId('commander-deck-panel');
  await expect(panel).toBeVisible();
  return panel;
}

test('el mazo del comandante roba, persiste, baraja y se deshace', async ({ page }) => {
  await seedStorage(page, buildSeed());
  await openTracker(page);
  await addArconte(page);

  let panel = await openCommander(page);
  await expect(panel.getByTestId('commander-deck-remaining')).toHaveText('9');

  await panel.getByTestId('commander-deck-draw').click();
  await expect(panel.getByTestId('commander-deck-remaining')).toHaveText('8');
  await expect(page.getByTestId('commander-attack-card')).toHaveCount(2);

  await page.getByRole('button', { name: 'Cerrar', exact: true }).last().click();
  await page.getByTestId('undo-turn').click();
  panel = await openCommander(page);
  await expect(panel.getByTestId('commander-deck-remaining')).toHaveText('9');
  await expect(page.getByTestId('commander-attack-card')).toHaveCount(1);

  await panel.getByTestId('commander-deck-draw').click();
  await page.getByRole('button', { name: 'Cerrar', exact: true }).last().click();
  await page.reload();
  panel = await openCommander(page);
  await expect(panel.getByTestId('commander-deck-remaining')).toHaveText('8');

  await panel.getByTestId('commander-deck-shuffle').click();
  await expect(panel.getByTestId('commander-deck-remaining')).toHaveText('9');
  await expect(page.getByTestId('commander-attack-card')).toHaveCount(1);
});

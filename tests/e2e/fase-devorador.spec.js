import { test, expect } from '@playwright/test';
import { buildSeed, openTracker, seedStorage } from './helpers';

const seed = buildSeed({
  mainBox: JSON.stringify('apocalypse'),
  expansions: JSON.stringify(['base', 'apocalypse_adventures']),
});

test('el Devorador Inestable cambia a Abominación conservando vida y estados', async ({ page }) => {
  await seedStorage(page, seed);
  await openTracker(page);

  await page.getByRole('button', { name: 'Enemigos', exact: true }).first().click();
  await page.getByRole('button', { name: 'Añadir enemigo manual' }).click();
  const manual = page.getByRole('dialog', { name: 'Seleccionar enemigo manualmente' });
  await manual.getByRole('searchbox').fill('Devorador');
  const card = manual.locator('.state-chip').filter({ hasText: 'Devorador Inestable' }).first();
  await card.getByRole('button', { name: /Añadir/ }).click();

  await page.locator('[data-enemy-card]').first().click();
  const modal = page.getByRole('dialog').first();
  await expect(modal.getByRole('heading', { name: 'Devorador Inestable' })).toBeVisible();

  await modal.getByRole('button', { name: 'Vida −5' }).click();
  await modal.getByRole('button', { name: 'Vida −5' }).click();
  await expect(modal.getByText('8 / 18')).toBeVisible();

  const knockedDown = modal.getByTestId('enemy-state-DERRIBO_I');
  await knockedDown.getByRole('button', { name: /\+1/ }).click();
  await expect(knockedDown).toHaveAttribute('data-count', '1');
  await modal.getByTestId('change-phase-button').click();

  await expect(modal.getByRole('heading', { name: 'Abominación Voraz' })).toBeVisible();
  await expect(modal.getByText('8 / 30')).toBeVisible();
  await expect(modal.getByTestId('enemy-state-DERRIBO_I')).toHaveAttribute('data-count', '1');
  await expect(modal.getByTestId('enemy-immunity-GRANDE')).toBeVisible();
  await expect(modal.getByTestId('change-phase-button')).toHaveCount(0);

  const stored = await page.evaluate(() => {
    const state = JSON.parse(window.localStorage.getItem('initEnemiesState') || '{}');
    return state.placedEnemies?.[0]?.enemy;
  });
  expect(stored).toMatchObject({
    id: 'ravenous_abomination',
    vida: 8,
    vidaMax: 30,
    estadosAlterados: [{ id: 'DERRIBO_I', count: 1 }],
  });
});

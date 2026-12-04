import { expect, test } from '@playwright/test';
import { buildSeed, openTracker, seedStorage } from './helpers';

test.describe('Nombres del menú de escenario', () => {
  test('resuelve cada monstruo por su id y no muestra ids crudos', async ({ page }) => {
    await seedStorage(page, buildSeed());
    await openTracker(page);
    await page.getByRole('button', { name: 'Escenario' }).click();

    await expect(page.getByTestId('scenario-monster-executioner_scenario1')).toHaveAttribute('aria-label', 'Aparición Errante');
    await expect(page.getByTestId('scenario-monster-executioner_scenario2')).toHaveAttribute('aria-label', 'Verdugo Funesto');
    await expect(page.getByTestId('scenario-monster-executioner')).toHaveAttribute('aria-label', 'Verdugo');
    await expect(page.getByTestId('scenario-monster-executioner_scenario1')).toBeVisible();
    await expect(page.getByTestId('scenario-monster-executioner_scenario2')).toBeVisible();
    await expect(page.getByText('executioner_scenario1', { exact: true })).toHaveCount(0);
    await expect(page.getByText('executioner_scenario2', { exact: true })).toHaveCount(0);
  });
});

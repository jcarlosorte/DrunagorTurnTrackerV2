import { test, expect } from '@playwright/test';
import { buildSeed, openTracker, seedStorage } from './helpers';

const twoHeroes = (roles = { vorn: 'defensor', maya: 'lider' }) => buildSeed({
  trackerData: JSON.stringify({
    heroes: ['vorn', 'maya'],
    roles,
    enemies: ['skeleton_archer'],
    behaviors: ['estandar'],
    placedHeroes: [
      { id: 'vorn', role: roles.vorn, position: roles.vorn === 'lider' ? 4 : 0, image: '' },
      { id: 'maya', role: roles.maya, position: roles.maya === 'lider' ? 4 : 0, image: '' },
    ],
  }),
  heroExtras: JSON.stringify({
    vorn: { vida: 12, vidaMax: 12, trauma: 0, maldicion: 0, auras: [], estados: [], estadosAlterados: [], equipo: {}, equipoMods: {}, cubos: {}, cubosMax: {} },
    maya: { vida: 10, vidaMax: 10, trauma: 0, maldicion: 0, auras: [], estados: [], estadosAlterados: [], equipo: {}, equipoMods: {}, cubos: {}, cubosMax: {} },
  }),
});

const openHero = async (page, name) => {
  await page.locator(`[role="button"][aria-label*="${name}"]`).first().click({ force: true });
  return page.locator('[role="dialog"]');
};

test.describe('Estados de héroe', () => {
  test('un héroe normal solo elige estados individuales y puede tener varios', async ({ page }) => {
    await seedStorage(page, twoHeroes({ vorn: 'defensor', maya: 'lider' }));
    await openTracker(page);
    const hero = await openHero(page, 'Vorn');
    const section = hero.getByTestId('hero-status-section');

    await section.getByTestId('hero-status-add').click();
    await expect(section.getByTestId('hero-status-option-fuente_bendita')).toBeVisible();
    await expect(section.getByTestId('hero-status-option-anda_con_cuidado')).toBeVisible();
    await expect(section.getByTestId('hero-status-option-orgullo')).toHaveCount(0);
    await expect(section.getByTestId('hero-status-option-invencible')).toHaveCount(0);

    await section.getByTestId('hero-status-option-fuente_bendita').click();
    await section.getByTestId('hero-status-add').click();
    await section.getByTestId('hero-status-option-anda_con_cuidado').click();

    await expect(hero.getByTestId('hero-status-current-fuente_bendita')).toContainText('Fuente bendita');
    await expect(hero.getByTestId('hero-status-current-fuente_bendita')).toContainText('no recibes ningún cubo de Maldición');
    await expect(hero.getByTestId('hero-status-current-anda_con_cuidado')).toContainText('Anda con cuidado');
    await expect(hero.getByTestId('hero-status-current-anda_con_cuidado')).not.toContainText('Mientras');
  });

  test('el líder ve todos los grupos y comparte los de grupo con el resto', async ({ page }) => {
    const seed = twoHeroes({ vorn: 'lider', maya: 'defensor' });
    const extras = JSON.parse(seed.heroExtras);
    extras.vorn.estados = ['orgullo', 'invencible'];
    seed.heroExtras = JSON.stringify(extras);
    await seedStorage(page, seed);
    await openTracker(page);

    const leader = await openHero(page, 'Vorn');
    const leaderSection = leader.getByTestId('hero-status-section');
    await expect(leaderSection.getByTestId('hero-status-current-orgullo')).toBeVisible();
    await expect(leaderSection.getByTestId('hero-status-current-invencible')).toBeVisible();
    await leader.getByRole('button', { name: 'Cerrar' }).last().click();

    const other = await openHero(page, 'Maya');
    await expect(other.getByTestId('hero-status-party-vorn-orgullo')).toHaveCount(1);
    await expect(other.getByTestId('hero-status-party-vorn-invencible')).toHaveCount(0);
    await expect(other.getByTestId('hero-status-party-vorn-orgullo')).toContainText('Visible para el grupo');
  });

  test('muestra los estados activos sobre el track durante el turno', async ({ page }) => {
    const seed = twoHeroes({ vorn: 'lider', maya: 'defensor' });
    const extras = JSON.parse(seed.heroExtras);
    extras.vorn.estados = ['orgullo', 'invencible'];
    extras.maya.estados = ['fuente_bendita'];
    seed.heroExtras = JSON.stringify(extras);
    await seedStorage(page, seed);
    await openTracker(page);
    await page.getByTestId('next-turn').click();

    const notice = page.getByTestId('status-notice');
    await expect(notice).toBeVisible();
    await expect(notice.getByTestId('status-notice-status-fuente_bendita')).toBeVisible();
    await expect(notice.getByTestId('status-notice-status-orgullo')).toBeVisible();
    await notice.getByText('Detalles').click();
    await expect(notice).toContainText('no recibes ningún cubo de Maldición');

    await page.getByTestId('next-turn').click();
    await expect(page.getByTestId('status-notice-status-invencible')).toBeVisible();
    await expect(page.getByTestId('status-notice-status-orgullo')).toBeVisible();
  });

  test('la fase de campamento retira todos los estados', async ({ page }) => {
    const seed = twoHeroes({ vorn: 'defensor', maya: 'lider' });
    const extras = JSON.parse(seed.heroExtras);
    extras.vorn.estados = ['fuente_bendita', 'anda_con_cuidado'];
    seed.heroExtras = JSON.stringify(extras);
    await seedStorage(page, seed);
    await openTracker(page);

    await page.getByRole('button', { name: 'Menú de juego' }).click();
    await page.getByRole('menuitem', { name: 'Fase de Campamento' }).click();
    await page.getByRole('button', { name: 'Iniciar Fase de Campamento' }).click();

    await expect.poll(async () => {
      return page.evaluate(() => JSON.parse(localStorage.getItem('heroExtras') || '{}').vorn?.estados?.length ?? -1);
    }).toBe(0);

    const hero = await openHero(page, 'Vorn');
    await expect(hero.getByTestId('hero-status-current-fuente_bendita')).toHaveCount(0);
    await expect(hero.getByTestId('hero-status-current-anda_con_cuidado')).toHaveCount(0);
  });
});

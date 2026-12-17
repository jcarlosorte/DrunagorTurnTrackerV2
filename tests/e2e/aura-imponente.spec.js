import { expect, test } from '@playwright/test';
import {
  buildEnemyState,
  buildHeroExtras,
  buildSeed,
  openTracker,
  seedStorage,
} from './helpers';

function minion(uuid, id, vida, position) {
  return {
    enemy: {
      uuid,
      id,
      nombre: id,
      color: 'blanco',
      categoria: 'esbirro',
      tipo: 'enemigo',
      comportamiento: 'estandar',
      rune: 'naranja',
      position,
      runePosition: 'arriba',
      vida,
      vidaMax: vida,
      movimiento: 4,
      ataque: 3,
      tipo_ataque: 'cuerpo',
      capacidades: [],
      capacidadesOriginales: [],
      inmunidad: [],
      estadosAlterados: [],
      imagen: '',
    },
  };
}

function boss(horsemanId = 'war_horsemen') {
  return {
    enemy: {
      uuid: 'war-boss',
      id: horsemanId,
      nombre: 'War Horseman - Initial Encounter',
      color: 'jefe',
      categoria: 'jefe',
      tipo: 'enemigo',
      comportamiento: 'jefe',
      rune: 'jefe',
      runePosition: 'jefe',
      vida: 40,
      vidaMax: 40,
      movimiento: 0,
      ataque: 0,
      tipo_ataque: '',
      capacidades: [],
      capacidadesOriginales: [],
      inmunidad: [],
      estadosAlterados: [],
      imagen: '',
      aura: ['AURA_IMPONENTE'],
      auras: ['aura_imponente'],
    },
  };
}

function buildSeedWithEnemies(placedEnemies) {
  const seed = buildSeed({
    expansions: JSON.stringify(['base', 'apocalypse_adventures']),
    heroExtras: buildHeroExtras({
      cubos: { amarillo: 0, rojo: 0, verde: 0, azul: 0 },
    }),
  });
  const enemies = JSON.parse(buildEnemyState());
  enemies.placedEnemies = placedEnemies;
  seed.initEnemiesState = JSON.stringify(enemies);
  return seed;
}

test.describe('Aura Imponente del Jinete de la Guerra', () => {
  test('muestra el aviso y activa al Esbirro con más salud al Recobrar', async ({ page }) => {
    await seedStorage(page, buildSeedWithEnemies([
      boss(),
      minion('strong-minion', 'garothian_revenant', 12, 1),
      minion('weak-minion', 'skeleton_archer', 8, 3),
    ]));
    await openTracker(page);

    const auraPanel = page.getByTestId('boss-auras-panel');
    await expect(auraPanel).toBeVisible();
    await expect(auraPanel).toContainText('Aura Imponente');
    await auraPanel.getByRole('button').click();
    await expect(auraPanel).toContainText('Esbirro más Fuerte');

    await page.locator('[role="button"][aria-label*="Vorn"]').first().click({ force: true });
    const heroDialog = page.getByRole('dialog');
    await heroDialog.getByRole('button', { name: /Recobrar|Recover/ }).click();

    await expect(page.getByText(/Aura Imponente: Espectro de Garoth se Activa/)).toBeVisible();
    await expect.poll(async () => page.evaluate(() => {
      const session = JSON.parse(localStorage.getItem('trackerSession') || '{}');
      return session.extraTurnsQueue || [];
    })).toEqual(['strong-minion']);
  });

  test('si hay empate pide al Líder que elija cuál se activa', async ({ page }) => {
    await seedStorage(page, buildSeedWithEnemies([
      boss(),
      minion('tie-a', 'garothian_revenant', 12, 1),
      minion('tie-b', 'garothian_revenant', 12, 3),
    ]));
    await openTracker(page);

    await page.locator('[role="button"][aria-label*="Vorn"]').first().click({ force: true });
    const heroDialog = page.getByRole('dialog');
    await heroDialog.getByRole('button', { name: /Recobrar|Recover/ }).click();

    const tieDialog = page.getByRole('dialog', { name: 'Aura Imponente' });
    await expect(tieDialog).toBeVisible();
    await expect(tieDialog.getByText(/empate entre los Esbirros/)).toBeVisible();
    const second = tieDialog.getByRole('button', { name: 'Espectro de Garoth #2' });
    await expect(second).toBeVisible();
    await second.click();

    await expect.poll(async () => page.evaluate(() => {
      const session = JSON.parse(localStorage.getItem('trackerSession') || '{}');
      return session.extraTurnsQueue || [];
    })).toEqual(['tie-b']);
  });
});

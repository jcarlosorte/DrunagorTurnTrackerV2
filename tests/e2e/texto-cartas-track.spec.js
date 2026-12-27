import { expect, test } from '@playwright/test';
import { buildSeed, openTracker, seedStorage } from './helpers';

const runeByPosition = { 1: 'naranja', 3: 'verde', 5: 'azul', 7: 'rojo', 9: 'gris' };

function enemyEntry(uuid, overrides = {}) {
  const position = overrides.position ?? 1;
  return {
    enemy: {
      uuid,
      id: 'skeleton_archer',
      nombre: 'Skeleton Archer',
      name: 'Skeleton Archer',
      color: 'blanco',
      categoria: 'soldado',
      comportamiento: 'estandar',
      rune: runeByPosition[position] || 'naranja',
      runePosition: 'arriba',
      position,
      vida: 12,
      vidaMax: 12,
      movimiento: 3,
      ataque: 2,
      tipo_ataque: 'cuerpo',
      capacidades: [],
      capacidadesOriginales: [],
      inmunidad: [],
      estadosAlterados: [],
      imagen: '',
      tipo: 'enemigo',
      ...overrides,
    },
  };
}

function enemiesState(entries) {
  return JSON.stringify({
    placedEnemies: entries,
    huespedActivo: false,
    acechoActivo: false,
    invadidosActivo: false,
    oscuridadActivo: false,
    asaltoActivo: false,
    usedColors: [],
    usedColorsBig: [],
    enemyColorMap: {},
  });
}

test('las cartas del track muestran en blanco el texto interior de todos los tipos', async ({ page }) => {
  const entries = [
    enemyEntry('e2e-text-escenario', {
      id: 'dark_vampire_scenario',
      nombre: 'Vampiro escenario',
      name: 'Vampiro escenario',
      color: 'escenario',
      categoria: 'escenario',
      position: 1,
    }),
    enemyEntry('e2e-text-comandante', {
      id: 'dark_vampire_com',
      nombre: 'Comandante',
      name: 'Comandante',
      color: 'comandante',
      categoria: 'comandante',
      position: 3,
    }),
    enemyEntry('e2e-text-esbirro', {
      id: 'dark_vampire_scenario',
      nombre: 'Esbirro',
      name: 'Esbirro',
      color: 'esbirro',
      categoria: 'esbirro',
      position: 5,
    }),
    enemyEntry('e2e-text-blanco', { position: 7 }),
  ];

  await seedStorage(page, buildSeed({
    initEnemiesState: enemiesState(entries),
  }), { keepGameState: true });
  await openTracker(page);

  for (const uuid of [
    'e2e-text-escenario',
    'e2e-text-comandante',
    'e2e-text-esbirro',
    'e2e-text-blanco',
  ]) {
    const card = page.locator(`[data-enemy-card="${uuid}"]`);
    await expect(card).toBeVisible();
    await expect(card.locator('.enemy-text')).toHaveCSS('color', 'rgb(255, 255, 255)');
    await expect(card.getByTestId('enemy-behavior-label')).toHaveCSS('color', 'rgb(255, 255, 255)');
  }
});

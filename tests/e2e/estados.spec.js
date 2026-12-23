import { expect, test } from '@playwright/test';
import {
  buildEnemyState,
  buildSeed,
  consumeEnemyStates,
  openTracker,
  seedStorage,
} from './helpers';

test.describe('Estados alterados del enemigo', () => {
  test.beforeEach(async ({ page }) => {
    await seedStorage(page, {
      ...buildSeed(),
      initEnemiesState: buildEnemyState({
        estadosAlterados: [{ id: 'QUEMADURA_I', count: 2 }],
        inmunidad: ['HEMORRAGIA_I'],
      }),
    });
  });

  test('el turno consume las fichas y hace daño', async ({ page }) => {
    await openTracker(page);
    // Quemadura 2 se agota en dos turnos del enemigo (1 ficha por turno).
    await consumeEnemyStates(page);

    const enemy = await page.evaluate(() => {
      const state = JSON.parse(localStorage.getItem('initEnemiesState') || '{}');
      return state.placedEnemies?.[0]?.enemy ?? null;
    });

    expect(enemy?.estadosAlterados ?? []).toEqual([]);
    expect(enemy?.vida).toBeLessThan(12);
  });

  test('la paleta de estados sigue disponible tras consumirse', async ({ page }) => {
    await openTracker(page);
    await consumeEnemyStates(page);

    await page.evaluate(() => {
      const button = Array.from(document.querySelectorAll('.track-slot button'))
        .find((element) => element.className.includes('enemy-text-wrapper'));
      button?.click();
    });
    await expect(page.locator('[role="dialog"]')).toBeVisible();

    const plusButtons = page.locator('[role="dialog"] button[aria-label$="+1"]');
    expect(await plusButtons.count()).toBeGreaterThanOrEqual(10);
  });

  test('los estados se apilan en el panel lateral y comparten alto con la imagen', async ({ page }) => {
    await openTracker(page);
    await page.evaluate(() => {
      const button = Array.from(document.querySelectorAll('.track-slot button'))
        .find((element) => element.className.includes('enemy-text-wrapper'));
      button?.click();
    });
    await expect(page.locator('[role="dialog"]')).toBeVisible();

    const layout = await page.evaluate(() => {
      const dialog = document.querySelector('[role="dialog"]');
      const grid = dialog.querySelector('[data-testid="enemy-main-grid"]');
      const portrait = grid.firstElementChild.getBoundingClientRect();
      const statsEl = dialog.querySelector('[data-testid="enemy-stats-panel"]');
      const statesEl = dialog.querySelector('[data-testid="enemy-states-panel"]');
      const stats = statsEl.getBoundingClientRect();
      const states = statesEl.getBoundingClientRect();
      const chips = Array.from(dialog.querySelectorAll('[data-testid^="enemy-state-"]')).map((el) => el.getBoundingClientRect());
      const immunity = dialog.querySelector('[data-testid="enemy-immunity-HEMORRAGIA_I"]');
      return {
        statsRightOfImage: stats.left >= portrait.right - 1,
        statsAlignedWithStates: Math.abs(stats.left - states.left) < 2 && Math.abs(stats.width - states.width) < 2,
        statsAboveStates: stats.bottom <= states.top + 1,
        sameBottomAsImage: Math.abs(portrait.bottom - states.bottom) < 3,
        rows: new Set(chips.map((r) => Math.round(r.top))).size,
        columns: new Set(chips.map((r) => Math.round(r.left))).size,
        overflow: grid.scrollWidth - grid.clientWidth,
        statsScroll: statsEl.scrollHeight - statsEl.clientHeight,
        statesScroll: statesEl.scrollHeight - statesEl.clientHeight,
        immunityIcon: Boolean(immunity?.querySelector('img')),
        immunityBackground: immunity ? getComputedStyle(immunity).backgroundColor : 'transparent',
      };
    });
    expect(layout.statsRightOfImage).toBe(true);
    expect(layout.statsAlignedWithStates).toBe(true);
    expect(layout.statsAboveStates).toBe(true);
    expect(layout.sameBottomAsImage).toBe(true);
    expect(layout.rows).toBeGreaterThan(1);
    expect(layout.columns).toBeGreaterThan(1);
    expect(layout.overflow).toBeLessThanOrEqual(0);
    expect(layout.statsScroll).toBeLessThanOrEqual(1);
    expect(layout.statesScroll).toBeLessThanOrEqual(1);
    expect(layout.immunityIcon).toBe(true);
    expect(layout.immunityBackground).not.toBe('rgba(0, 0, 0, 0)');
    expect(layout.immunityBackground).not.toBe('transparent');

    // En pantalla estrecha sigue apilado sin desbordar horizontalmente.
    await page.setViewportSize({ width: 360, height: 800 });
    await page.waitForTimeout(400);
    const narrow = await page.evaluate(() => {
      const dialog = document.querySelector('[role="dialog"]');
      const grid = dialog.querySelector('[data-testid="enemy-main-grid"]');
      const states = dialog.querySelector('[data-testid="enemy-states-panel"]');
      return {
        overflow: grid.scrollWidth - grid.clientWidth,
        statesOverflow: states.scrollWidth - states.clientWidth,
      };
    });
    expect(narrow.overflow).toBeLessThanOrEqual(0);
    expect(narrow.statesOverflow).toBeLessThanOrEqual(0);
  });
});

test('el panel de estadísticas se traduce al inglés', async ({ page }) => {
    await page.addInitScript((data) => {
      Object.entries(data).forEach(([key, value]) => localStorage.setItem(key, value));
    }, {
      ...buildSeed({ lang: JSON.stringify('en') }),
      initEnemiesState: buildEnemyState(),
    });
    await openTracker(page);
    await page.evaluate(() => {
      const button = Array.from(document.querySelectorAll('.track-slot button'))
        .find((element) => element.className.includes('enemy-text-wrapper'));
      button?.click();
    });
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByTestId('enemy-stats-panel')).toContainText('Stats');
    await expect(dialog.getByTestId('enemy-states-panel')).toContainText('Statuses');
});

test('la inmunidad ganada por una carta de ataque se muestra en la tarjeta del track', async ({ page }) => {
  await seedStorage(page, {
    ...buildSeed({
      mainBox: JSON.stringify('apocalypse'),
      expansions: JSON.stringify(['base', 'apocalypse_adventures']),
    }),
    initEnemiesState: JSON.stringify({
      placedEnemies: [
        {
          enemy: {
            uuid: 'e2e-immune-commander',
            id: 'hero_lorennor',
            nombre: 'Hero Lorennor',
            color: 'escenario',
            categoria: 'comandante',
            tipo: 'enemigo',
            comportamiento: 'estandar',
            rune: 'gris',
            runePosition: 'arriba',
            position: 9,
            vida: 10,
            vidaMax: 10,
            movimiento: 5,
            ataque: 5,
            tipo_ataque: 'cuerpo',
            capacidades: [],
            capacidadesOriginales: [],
            inmunidad: ['GRANDE', 'LENTITUD_I', 'SIGILO_I'],
            estadosAlterados: [],
            imagen: '',
          },
        },
        {
          enemy: {
            uuid: 'e2e-immune-attack',
            id: 'cmd_6',
            nombre: 'cmd_6',
            capacidades: 'cmd_6',
            lista_capacidad: ['PASIVA', ':', 'QUEMADURA_I', ';', 'QUEMADURA_X', ',', 'LENTITUD'],
            color: 'comandante',
            categoria: 'comandante',
            tipo: 'especial',
            sourceEnemyUUID: 'e2e-immune-commander',
            rune: 'naranja',
            runePosition: 'arriba',
            position: 1,
            estadosAlterados: [],
          },
        },
      ],
    }),
  });
  await openTracker(page);

  const commanderCard = page.locator('[data-enemy-card="e2e-immune-commander"]');
  await expect(commanderCard).toBeVisible();
  await expect(commanderCard.locator('[title*="QUEMADURA"]')).toHaveCount(1);
  await expect(commanderCard.locator('[title*="LENTITUD"]')).toHaveCount(1);
});

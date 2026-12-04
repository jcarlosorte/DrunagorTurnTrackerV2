import { expect, test } from '@playwright/test';
import { buildEnemyState, buildSeed, openTracker, seedStorage } from './helpers';

test.describe('Tablero de iniciativa', () => {
  test.beforeEach(async ({ page }) => {
    await seedStorage(page, buildSeed());
  });

  test('pinta las 11 posiciones con su etiqueta', async ({ page }) => {
    await openTracker(page);

    await expect(page.locator('.track-slot')).toHaveCount(11);
    await expect(page.locator('.track-slot__label')).toHaveCount(11);
  });

  test('el turno activo se marca sobre su carta', async ({ page }) => {
    await openTracker(page);
    await page.getByTestId('next-turn').click();
    await page.waitForTimeout(400);

    const slot = page.locator('.track-slot--active').first();
    await expect(slot).toHaveCount(1);

    // Sin halo: solo la flecha y el atributo que identifica la carta en turno.
    const metrics = await slot.evaluate((element) => {
      const before = getComputedStyle(element, '::before');
      return {
        hasBeam: before.content !== 'none' && before.content !== '',
        card: Boolean(element.querySelector('[data-current-turn]')),
      };
    });

    expect(metrics.hasBeam).toBe(false);
    expect(metrics.card).toBe(true);
  });

  test('el tablero crece y contiene cinco enemigos apilados', async ({ page }) => {
    const state = JSON.parse(buildEnemyState());
    const enemy = state.placedEnemies[0].enemy;
    state.placedEnemies = [1, 2, 3, 4, 5].map((index) => ({
      enemy: {
        ...enemy,
        uuid: `stack-${index}`,
        position: 1,
        runePosition: 'arriba',
      },
    }));
    await openTracker(page);
    const emptyHeight = await page.locator('.track-slot').first().evaluate((element) => element.getBoundingClientRect().height);
    await page.evaluate((state) => {
      localStorage.setItem('initEnemiesState', JSON.stringify(state));
    }, state);
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('[data-enemy-card]');
    await page.waitForTimeout(600);

    const metrics = await page.evaluate(() => {
      const region = document.querySelector('[role="region"][aria-label="Orden de iniciativa"]');
      const cards = Array.from(document.querySelectorAll('[data-enemy-card]'));
      return {
        slotHeight: document.querySelector('.track-slot')?.getBoundingClientRect().height || 0,
        cards: cards.length,
        trackTop: region?.getBoundingClientRect().top || 0,
        trackBottom: region?.getBoundingClientRect().bottom || 0,
        topCard: Math.min(...cards.map((card) => card.getBoundingClientRect().top)),
        bottomCard: Math.max(...cards.map((card) => card.getBoundingClientRect().bottom)),
      };
    });
    expect(metrics.slotHeight).toBeGreaterThan(emptyHeight);
    expect(metrics.topCard).toBeGreaterThanOrEqual(metrics.trackTop - 1);
    expect(metrics.bottomCard).toBeLessThanOrEqual(metrics.trackBottom + 1);
  });

  test('la vista de lista usa una altura compacta', async ({ page }) => {
    await openTracker(page);
    await page.getByTestId('view-toggle').click();
    const firstRow = page.locator('[data-slot-index="1"]');
    await firstRow.locator('button[aria-expanded]').click();
    await page.waitForTimeout(300);

    const height = await firstRow.locator('.track-slot').evaluate((element) => element.getBoundingClientRect().height);
    expect(height).toBeLessThanOrEqual(500);
  });

  test('muestra los paneles de control de áreas bajo la bolsa', async ({ page }) => {
    await openTracker(page);
    await page.evaluate(() => {
      const state = JSON.parse(localStorage.getItem('gameState') || '{}');
      state.controlPoints = [{ uuid: 'cp-1', runa: 'rojo' }];
      state.spawnPoints = [{ uuid: 'sp-1', runa: 'azul' }, { uuid: 'sp-2', runa: 'evento' }];
      state.runeKeys = [{ uuid: 'rk-1', runa: 'verde' }];
      state.rescue = [{ uuid: 'rs-1', runa: 'gris' }];
      localStorage.setItem('gameState', JSON.stringify(state));
    });
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.track-slot');

    const panels = page.getByTestId('area-control-panels');
    await expect(panels).toBeVisible();
    await expect(panels.getByText(/Barricadas Activas/i)).toBeVisible();
    await expect(panels.getByText(/Puntos de Aparición Activos/i)).toBeVisible();
    await expect(panels.getByText(/LLaves Rúnicas Activas/i)).toBeVisible();
    await expect(panels.getByText(/Aldeanos Activos|Rescate de aldeanos/i)).toBeVisible();
    await expect(panels.getByRole('button')).toHaveCount(5);
  });

  test('retirar una Llave Rúnica no devuelve su ficha a la bolsa', async ({ page }) => {
    await openTracker(page);
    await page.evaluate(() => {
      const state = JSON.parse(localStorage.getItem('gameState') || '{}');
      state.availableTiles = [{ uuid: 'bag-1', runa: 'rojo' }];
      state.runeKeys = [{ uuid: 'rk-remove', runa: 'verde', tile: { uuid: 'key-tile', runa: 'verde' } }];
      localStorage.setItem('gameState', JSON.stringify(state));
    });
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.track-slot');

    const panel = page.getByTestId('area-control-panels');
    await expect(panel.getByText(/LLaves Rúnicas Activas/i)).toBeVisible();
    await panel.getByRole('button').first().click();

    await expect.poll(async () => page.evaluate(() => {
      const state = JSON.parse(localStorage.getItem('gameState') || '{}');
      return {
        keys: (state.runeKeys || []).length,
        available: (state.availableTiles || []).length,
      };
    })).toEqual({ keys: 0, available: 1 });
  });

  test('el botón junto a la bolsa pliega y despliega los controles de visualización', async ({ page }) => {
    await openTracker(page);
    await page.getByTestId('controls-toggle').click();
    await expect(page.getByTestId('density-toggle')).toHaveCount(0);
    await expect(page.getByTestId('history-toggle')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Bolsa de runas' })).toBeVisible();
    await page.getByTestId('controls-toggle').click();
    await expect(page.getByTestId('density-toggle')).toBeVisible();
    await expect(page.getByTestId('history-toggle')).toBeVisible();
  });

  test('el selector aleatorio muestra las expansiones activas y sus enemigos', async ({ page }) => {
    await openTracker(page);
    await page.getByRole('button', { name: 'Enemigos', exact: true }).first().click();

    const randomPanel = page.getByTestId('random-enemies');
    await expect(randomPanel.getByText('Expansiones incluidas')).toBeVisible();
    const expansion = randomPanel.getByRole('button', { name: 'Crónicas de Drunagor (Juego Base)' });
    await expect(expansion).toHaveAttribute('aria-pressed', 'true');
    const standard = randomPanel.getByRole('button', { name: 'Estándar' });
    await expect(standard).toHaveAttribute('aria-pressed', 'true');
    await standard.click();
    await expect(standard).toHaveAttribute('aria-pressed', 'false');
    await standard.click();
    await randomPanel.getByText(/Ver enemigos incluidos/).click();
    await expect(randomPanel.getByText(/Arquero Esqueleto|Contramaestre|Guardia Esqueleto/).first()).toBeVisible();
    await expansion.click();
    await expect(expansion).toHaveAttribute('aria-pressed', 'false');
  });

  test('el carrusel muestra anterior, actual y siguiente', async ({ page }) => {
    await openTracker(page);
    await page.getByTestId('next-turn').click();
    await page.waitForTimeout(400);
    await page.getByTestId('next-turn').click();
    await page.waitForTimeout(500);

    const carousel = page.locator('section[aria-label="Turnos"]');
    await expect(carousel).toBeVisible();
    await expect(carousel.locator('[data-role="current"]')).toHaveCount(1);
    await expect(carousel.locator('[data-role="next"]')).toHaveCount(1);

    const currentText = await carousel.locator('[data-role="current"]').innerText();
    expect(currentText.toLowerCase()).toContain('turno actual');

    // El carrusel va debajo del tablero.
    const positions = await page.evaluate(() => {
      const board = document.querySelector('[role="region"]');
      const strip = document.querySelector('section[aria-label="Turnos"]');
      return {
        boardBottom: board ? board.getBoundingClientRect().bottom : 0,
        stripTop: strip ? strip.getBoundingClientRect().top : 0,
      };
    });
    expect(positions.stripTop).toBeGreaterThanOrEqual(positions.boardBottom - 1);

    // Se puede ocultar y volver a mostrar.
    await page.getByTestId('carousel-toggle').click();
    await expect(carousel).toHaveCount(0);
    await page.getByTestId('carousel-toggle').click();
    await expect(carousel).toHaveCount(1);
  });

  test('la barra de acciones cabe en una sola fila', async ({ page }) => {
    await openTracker(page);
    const tops = await page.evaluate(() => {
      const toolbar = document.querySelector('[data-testid="track-toolbar"]');
      return Array.from(toolbar.children).map((el) => el.getBoundingClientRect().top);
    });

    // `items-center` alinea los centros: los tops pueden diferir unos píxeles.
    expect(tops.length).toBeGreaterThanOrEqual(2);
    expect(Math.max(...tops) - Math.min(...tops)).toBeLessThan(24);
  });

  test('el panel de turno muestra el nombre y concentra las acciones', async ({ page }) => {
    await openTracker(page);
    const panel = page.getByTestId('turn-control-panel');
    const toolbar = page.getByTestId('track-toolbar');
    await expect(panel).toBeVisible();
    await expect(toolbar.getByTestId('turn-control-panel')).toBeVisible();
    const viewToggle = toolbar.getByTestId('view-toggle');
    await expect(viewToggle).toBeVisible();
    await expect(viewToggle).toHaveAttribute('data-view', 'board');
    const [panelBox, viewBox] = await Promise.all([
      panel.boundingBox(),
      viewToggle.boundingBox(),
    ]);
    expect(panelBox.x).toBeLessThan(viewBox.x);
    const toggleOrder = await page.evaluate(() => {
      const controls = document.querySelector('[data-testid="controls-toggle"]');
      const view = document.querySelector('[data-testid="view-toggle"]');
      const bag = document.querySelector('[data-testid="bag-toggle"]');
      return Boolean(
        controls.compareDocumentPosition(view) & Node.DOCUMENT_POSITION_FOLLOWING
        && view.compareDocumentPosition(bag) & Node.DOCUMENT_POSITION_FOLLOWING,
      );
    });
    expect(toggleOrder).toBe(true);
    await viewToggle.click();
    await expect(viewToggle).toHaveAttribute('data-view', 'list');
    await viewToggle.click();
    await expect(viewToggle).toHaveAttribute('data-view', 'board');
    await expect(panel.getByTestId('next-turn')).toBeVisible();
    await expect(panel.getByTestId('undo-turn')).toBeVisible();

    await panel.getByTestId('next-turn').click();
    await page.waitForTimeout(400);

    await expect(panel).toContainText('Ronda');
    await expect(panel).toContainText('Vorn');
    await expect(panel).toContainText('Turno actual');
    await expect(panel).not.toContainText(/Turno\s+1\b/);

    const carousel = page.locator('section[aria-label="Turnos"]');
    await expect(carousel.locator('[data-role="current"] img').first()).toBeVisible();
    await expect(carousel.locator('[data-role="current"]')).toContainText('Vorn');

    const slot = toolbar.getByTestId('turn-panel-slot');
    const controlsToggle = toolbar.getByTestId('controls-toggle');
    const [slotBefore, toolbarBefore] = await Promise.all([
      slot.boundingBox(),
      toolbar.boundingBox(),
    ]);
    expect(slotBefore.width).toBeLessThanOrEqual(toolbarBefore.width / 2 + 1);
    await controlsToggle.click();
    await page.waitForTimeout(150);
    const slotAfter = await slot.boundingBox();
    expect(Math.abs(slotAfter.width - slotBefore.width)).toBeLessThanOrEqual(1);
  });

  test('la densidad compacta reduce la altura y se recuerda', async ({ page }) => {
    await openTracker(page);
    const slot = page.locator('.track-slot').first();
    const before = await slot.evaluate((element) => element.getBoundingClientRect().height);

    await page.getByTestId('density-toggle').click();
    await page.waitForTimeout(400);
    const after = await slot.evaluate((element) => element.getBoundingClientRect().height);

    expect(after).toBeLessThan(before);
    await expect(page.getByTestId('density-toggle')).toHaveAttribute('aria-pressed', 'true');
    const stored = await page.evaluate(() => localStorage.getItem('trackDensity'));
    expect(stored).toContain('compact');
  });
});

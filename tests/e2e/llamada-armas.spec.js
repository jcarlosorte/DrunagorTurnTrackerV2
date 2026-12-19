import { expect, test } from '@playwright/test';
import { buildSeed, openTracker, readStorage, seedStorage } from './helpers';

const apocalypseSeed = (overrides = {}) => buildSeed({
  mainBox: JSON.stringify('apocalypse'),
  expansions: JSON.stringify(['base', 'apocalypse_adventures']),
  ...overrides,
});

const baseTracker = {
  heroes: ['vorn'],
  roles: { vorn: 'defensor' },
  enemies: ['skeleton_archer'],
  behaviors: ['estandar'],
  placedHeroes: [{ id: 'vorn', role: 'defensor', position: 0, image: '' }],
};

async function toggleEvents(page) {
  await page.getByRole('button', { name: 'Eventos', exact: true }).click();
}

test.describe('Llamada a las Armas', () => {
  test('activa el panel, apila PNJ en sus columnas y permite quitarlo', async ({ page }) => {
    await seedStorage(page, apocalypseSeed());
    await openTracker(page);

    await toggleEvents(page);
    const event = page.getByTestId('call-to-arms-event');
    await expect(event).toBeVisible();
    await expect(event).toContainText('Llamada a las Armas');
    await event.getByTestId('call-to-arms-add').click();
    await toggleEvents(page);

    const panel = page.getByTestId('call-to-arms-panel');
    await expect(panel).toBeVisible();
    await expect(panel.getByTestId('call-to-arms-column-surcadora')).toBeVisible();
    await expect(panel.getByTestId('call-to-arms-column-condotiero')).toBeVisible();
    await expect(panel.getByTestId('call-to-arms-column-surcadora')).toContainText('PNJ Herido Avernal');
    await expect(panel.getByTestId('call-to-arms-column-condotiero')).toContainText('PNJ Herido Umbraliano');

    await panel.getByTestId('call-to-arms-add-surcadora').click();
    await panel.getByTestId('call-to-arms-add-surcadora').click();
    await panel.getByTestId('call-to-arms-add-condotiero').click();

    const surcadoraColumn = panel.getByTestId('call-to-arms-column-surcadora');
    const condotieroColumn = panel.getByTestId('call-to-arms-column-condotiero');
    await expect(surcadoraColumn.getByTestId('call-to-arms-pnj-surcadora')).toHaveCount(2);
    await expect(condotieroColumn.getByTestId('call-to-arms-pnj-condotiero')).toHaveCount(1);
    const boxes = await surcadoraColumn.getByTestId('call-to-arms-pnj-surcadora').evaluateAll((elements) => (
      elements.map((element) => element.getBoundingClientRect().y)
    ));
    expect(boxes[1]).toBeGreaterThan(boxes[0]);

    await expect.poll(async () => {
      const game = await readStorage(page, 'gameState', {});
      return {
        active: game.callToArms?.active,
        kinds: (game.callToArms?.pnjs || []).map((pnj) => pnj.kind),
      };
    }).toEqual({ active: true, kinds: ['surcadora', 'surcadora', 'condotiero'] });

    await toggleEvents(page);
    await page.getByTestId('call-to-arms-remove').click();
    await toggleEvents(page);
    await expect(page.getByTestId('call-to-arms-panel')).toHaveCount(0);
    await expect.poll(async () => {
      const game = await readStorage(page, 'gameState', {});
      return { active: game.callToArms?.active, pnjs: game.callToArms?.pnjs || [] };
    }).toEqual({ active: false, pnjs: [] });
  });

  test('Rescatar pregunta por la consecuencia y solo invoca el acompañante si se confirma', async ({ page }) => {
    await seedStorage(page, apocalypseSeed({
      trackerData: JSON.stringify(baseTracker),
      gameState: JSON.stringify({
        callToArms: {
          active: true,
          pnjs: [
            { id: 'pnj-surcadora', kind: 'surcadora' },
            { id: 'pnj-condotiero', kind: 'condotiero' },
          ],
        },
      }),
    }), { keepGameState: true });
    await openTracker(page);

    const panel = page.getByTestId('call-to-arms-panel');
    await panel.getByRole('button', { name: 'Rescatar PNJ Herido Avernal' }).click();
    const surcadoraPrompt = page.getByRole('dialog').filter({ hasText: 'Aliada Avernal' });
    await expect(surcadoraPrompt).toBeVisible();
    await surcadoraPrompt.getByRole('button', { name: 'Aceptar' }).click();

    await expect.poll(async () => {
      const game = await readStorage(page, 'gameState', {});
      const tracker = await readStorage(page, 'trackerData', {});
      return {
        pnjs: (game.callToArms?.pnjs || []).map((pnj) => pnj.id),
        consecuencias: tracker.campRecord?.consecuencias || [],
        followers: (tracker.followers || []).map((entry) => ({ id: entry.id, cohort: entry.cohort })),
      };
    }).toEqual({
      pnjs: ['pnj-condotiero'],
      consecuencias: ['aliada_avernal'],
      followers: [{ id: 'surcadora', cohort: true }],
    });

    await panel.getByRole('button', { name: 'Rescatar PNJ Herido Umbraliano' }).click();
    const condotieroPrompt = page.getByRole('dialog').filter({ hasText: 'Aliado Umbraliano' });
    await expect(condotieroPrompt).toBeVisible();
    await condotieroPrompt.getByRole('button', { name: 'Cancelar' }).click();

    await expect.poll(async () => {
      const game = await readStorage(page, 'gameState', {});
      const tracker = await readStorage(page, 'trackerData', {});
      return {
        pnjs: game.callToArms?.pnjs || [],
        consecuencias: tracker.campRecord?.consecuencias || [],
        followers: (tracker.followers || []).map((entry) => entry.id),
      };
    }).toEqual({
      pnjs: [],
      consecuencias: ['aliada_avernal'],
      followers: ['surcadora'],
    });
  });

  test('si la consecuencia ya existe rescata sin preguntar', async ({ page }) => {
    await seedStorage(page, apocalypseSeed({
      trackerData: JSON.stringify({
        ...baseTracker,
        campRecord: { consecuencias: ['aliado_umbraliano'] },
      }),
      gameState: JSON.stringify({
        callToArms: {
          active: true,
          pnjs: [{ id: 'pnj-condotiero', kind: 'condotiero' }],
        },
      }),
    }), { keepGameState: true });
    await openTracker(page);

    await page.getByRole('button', { name: 'Rescatar PNJ Herido Umbraliano' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect.poll(async () => {
      const game = await readStorage(page, 'gameState', {});
      const tracker = await readStorage(page, 'trackerData', {});
      return {
        pnjs: game.callToArms?.pnjs || [],
        consecuencias: tracker.campRecord?.consecuencias || [],
        followers: (tracker.followers || []).map((entry) => entry.id),
      };
    }).toEqual({
      pnjs: [],
      consecuencias: ['aliado_umbraliano'],
      followers: ['condotierro'],
    });
  });
});

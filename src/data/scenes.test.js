import { describe, expect, it } from 'vitest';
import { SCENES } from './scenes';
import es from '@/i18n/es.json';
import en from '@/i18n/en.json';

const chapter3 = SCENES.find((scene) => scene.id === 'base_chapter3');

function totalEnemiesForHeroes(count) {
  const total = { gris: 0, negro: 0, blanco: 0 };
  for (let heroes = 1; heroes <= count; heroes += 1) {
    (chapter3.enemiesByHeroes[heroes] || []).forEach((group) => {
      total[group.color] = (total[group.color] || 0) + (group.quantity || 1);
    });
  }
  return total;
}

describe('base_chapter3 enemies', () => {
  it('acumula una sola vez cada grupo al aumentar héroes', () => {
    expect(totalEnemiesForHeroes(1)).toEqual({ gris: 1, negro: 1, blanco: 0 });
    expect(totalEnemiesForHeroes(2)).toEqual({ gris: 2, negro: 1, blanco: 1 });
    expect(totalEnemiesForHeroes(3)).toEqual({ gris: 2, negro: 2, blanco: 2 });
    expect(totalEnemiesForHeroes(4)).toEqual({ gris: 3, negro: 2, blanco: 3 });
    expect(totalEnemiesForHeroes(5)).toEqual({ gris: 4, negro: 2, blanco: 4 });
  });
});

describe('escenas de Apocalipsis — Acto 1', () => {
  const act1 = SCENES.filter((scene) => scene.campaign === 'apocalypse');
  const byId = (id) => act1.find((scene) => scene.id === id);

  const countForHeroes = (scene, heroes) => {
    const counts = {};
    for (let current = 1; current <= heroes; current += 1) {
      (scene.enemiesByHeroes?.[current] || []).forEach((group) => {
        const key = group.enemyId || `${group.color}:${group.category}`;
        counts[key] = (counts[key] || 0) + (group.quantity || 1);
      });
    }
    return counts;
  };

  it('incluye los seis capítulos del Acto 1 en Apocalipsis', () => {
    expect(act1.map((scene) => scene.id)).toEqual([
      'apocalypse_act1_chapter1',
      'apocalypse_act1_chapter2',
      'apocalypse_act1_chapter3',
      'apocalypse_act1_chapter4a',
      'apocalypse_act1_chapter4b',
      'apocalypse_act1_chapter5',
    ]);
    expect(act1.every((scene) => scene.expansionId === 'apocalypse_adventures' && scene.act === 1)).toBe(true);
  });

  it('define las runas, nodos, incursiones, secuenciales y jefes de cada capítulo', () => {
    const chapter1 = byId('apocalypse_act1_chapter1');
    expect(chapter1.runeCard).toMatchObject({ id: 'runa_base_oscuridad_caza', cara: 'A' });
    expect(chapter1.runesPerColor).toBe(5);

    const chapter2 = byId('apocalypse_act1_chapter2');
    expect(chapter2).toMatchObject({
      runesPerColor: 5,
      nodes: 2,
      incursionId: 'incursion_despertar_atroz',
      scenarioMonsterId: 'plague_carrier',
      paleDeath: true,
    });

    const chapter3 = byId('apocalypse_act1_chapter3');
    expect(chapter3).toMatchObject({
      runesPerColor: 5,
      nodes: 1,
      incursionId: 'incursion_despertar_atroz',
      scenarioMonsterId: 'plague_carrier',
      deathCloud: true,
    });

    expect(byId('apocalypse_act1_chapter4a')).toMatchObject({
      sequential: true,
      timeTokens: 2,
      fixedEnemies: [{ enemyId: 'plague_horsemen', color: 'jefe', category: 'jefe', quantity: 1 }],
    });
    expect(byId('apocalypse_act1_chapter4b')).toMatchObject({
      sequential: true,
      incursionId: 'incursion_despertar_atroz',
      scenarioMonsterId: 'plague_carrier',
      enemiesByHeroes: {},
    });
    expect(byId('apocalypse_act1_chapter5')).toMatchObject({
      sequential: true,
      runeId: 'runa_despertar_influencia',
      fixedEnemies: [{ enemyId: 'plague_horsemen_final', color: 'jefe', category: 'jefe', quantity: 1 }],
    });
  });

  it('define los enemigos acumulados según el número de héroes', () => {
    const chapter1 = byId('apocalypse_act1_chapter1');
    expect(countForHeroes(chapter1, 1)).toEqual({
      sower_cultist: 1,
      shadow_witch: 1,
    });
    expect(countForHeroes(chapter1, 2)).toEqual({
      sower_cultist: 1,
      shadow_witch: 2,
      'gris:campeon': 1,
    });
    expect(countForHeroes(chapter1, 5)).toEqual({
      sower_cultist: 3,
      shadow_witch: 2,
      'gris:campeon': 2,
    });
    const chapter3 = byId('apocalypse_act1_chapter3');
    expect(countForHeroes(chapter3, 1)).toEqual({
      sower_cultist: 1,
      'negro:campeon': 1,
    });
    expect(countForHeroes(chapter3, 5)).toEqual({
      sower_cultist: 3,
      'negro:campeon': 2,
      shadow_witch: 1,
      'gris:campeon': 1,
    });

    const chapter2 = byId('apocalypse_act1_chapter2');
    expect(countForHeroes(chapter2, 5)).toEqual({
      sower_cultist: 3,
      shadow_witch: 3,
      'gris:campeon': 2,
    });
  });

  it('tiene traducciones ES/EN para actos y capítulos', () => {
    ['sceneGroupApocAct1', 'sceneGroupApocAct2', 'sceneGroupApocAct3', 'sceneGroupApocAct4'].forEach((key) => {
      expect(es.trackerInit[key]).toBeTruthy();
      expect(en.trackerInit[key]).toBeTruthy();
    });
    act1.forEach((scene) => {
      expect(es.trackerInit[scene.titleKey]).toBeTruthy();
      expect(en.trackerInit[scene.titleKey]).toBeTruthy();
      expect(es.trackerInit[scene.descriptionKey]).toBeTruthy();
      expect(en.trackerInit[scene.descriptionKey]).toBeTruthy();
    });
  });
});

describe('terminología inglesa de escenas', () => {
  it('usa Cutscene en títulos, contadores y acciones', () => {
    const titles = SCENES.filter((scene) => /^Cutscene:/i.test(scene.titleEn || ''));
    expect(titles).toHaveLength(10);
    expect(SCENES.some((scene) => /^Scene:/i.test(scene.titleEn || ''))).toBe(false);
    expect(en.trackerInit.sceneGroupsScenes).toBe('cutscenes');
    expect(en.trackerInit.sceneGroupScene).toBe('cutscene');
    expect(en.trackerInit.activateScene).toBe('Activate cutscene');
    expect(en.trackerInit.sceneFollowersTitle).toBe('Cutscene followers');
    expect(en.trackerInit.sceneCoreChapter2b).toBe('Cutscene: An Audience With Your Majesty');
    expect(en.trackerInit.sceneChapter8b).toBe('Cutscene: Final Showdown');
    expect(en.trackerInit.sceneDarkWorldChapter1bDescription).toContain('normal cutscene');
    expect(en.trackerInit.sceneChapter1Description).toContain('cutscene enemies');
  });
});

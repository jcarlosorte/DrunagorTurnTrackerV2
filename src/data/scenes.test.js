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

describe('capítulos secuenciales de base y Luccanor', () => {
  it('marca solo los capítulos indicados por el usuario', () => {
    const sequentialCoreIds = SCENES
      .filter((scene) => scene.campaign === 'core' && scene.sequential)
      .map((scene) => scene.id)
      .sort();

    expect(sequentialCoreIds).toEqual([
      'base_chapter11',
      'base_chapter12',
      'base_chapter13',
      'base_chapter5',
      'luccanor_chapter2',
    ]);
  });
});

describe('escenas de Apocalipsis — Acto 1', () => {
  const act1 = SCENES.filter((scene) => scene.campaign === 'apocalypse' && scene.act === 1);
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

describe('escenas de Apocalipsis — Acto 2', () => {
  const act2 = SCENES.filter((scene) => scene.campaign === 'apocalypse' && scene.act === 2);
  const byId = (id) => act2.find((scene) => scene.id === id);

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

  it('incluye los capítulos y escenas del Acto 2', () => {
    expect(act2.map((scene) => scene.id)).toEqual([
      'apocalypse_act2_chapter6',
      'apocalypse_act2_chapter6b',
      'apocalypse_act2_chapter7',
      'apocalypse_act2_chapter7b',
      'apocalypse_act2_chapter8',
      'apocalypse_act2_chapter8b',
      'apocalypse_act2_chapter9',
    ]);
    expect(act2.every((scene) => scene.expansionId === 'apocalypse_adventures' && scene.act === 2)).toBe(true);
    expect(byId('apocalypse_act2_chapter6b').parentId).toBe('apocalypse_act2_chapter6');
    expect(byId('apocalypse_act2_chapter7b').parentId).toBe('apocalypse_act2_chapter7');
    expect(byId('apocalypse_act2_chapter8b').parentId).toBe('apocalypse_act2_chapter8');
  });

  it('define las mecánicas de cada capítulo del Acto 2', () => {
    expect(byId('apocalypse_act2_chapter6')).toMatchObject({
      runeId: 'runa_despertar_influencia',
      runeFace: 'A',
      gilGaroth: true,
      runesPerColor: 6,
      nodes: 6,
      generationColors: ['naranja', 'verde', 'rojo', 'gris'],
    });
    expect(byId('apocalypse_act2_chapter7')).toMatchObject({
      runeCard: { id: 'runa_base_oscuridad_caza', cara: 'A' },
      specialMechanicTokens: 1,
      runesPerColor: 6,
      nodes: 1,
      enemiesByHeroes: {},
    });
    expect(byId('apocalypse_act2_chapter7b')).toMatchObject({
      incursionId: 'incursion_despertar_atroz',
      incursionFace: 'B',
      scenarioMonsterId: 'garothian_revenant',
      preventTurnFlip: true,
    });
    expect(byId('apocalypse_act2_chapter8')).toMatchObject({
      sequential: true,
      runeCard: { id: 'runa_base_oscuridad_caza', cara: 'A' },
      incursionId: 'incursion_despertar_atroz',
      incursionFace: 'A',
      scenarioMonsterId: 'garothian_revenant',
      nodes: 2,
      callToArms: true,
      callToArmsPnjKinds: ['condotiero', 'surcadora'],
    });
    expect(byId('apocalypse_act2_chapter8b').commanderWithPc).toEqual({
      id: 'lovers',
      pc: 2,
      multiplier: 2,
    });
    expect(byId('apocalypse_act2_chapter9')).toMatchObject({
      sequential: true,
      runeId: 'runa_apocalipsis_guarida_guerrera',
      runeFace: 'A',
      generationColors: ['naranja', 'verde', 'rojo', 'gris'],
      fixedEnemies: [
        { enemyId: 'war_horsemen_final', color: 'jefe', category: 'jefe', quantity: 1 },
      ],
    });
  });

  it('acumula los enemigos del Acto 2 según el número de héroes', () => {
    const chapter6 = byId('apocalypse_act2_chapter6');
    expect(countForHeroes(chapter6, 1)).toEqual({
      shadow_witch: 1,
      hellish_flayer: 1,
      'gris:campeon': 1,
    });
    expect(countForHeroes(chapter6, 5)).toEqual({
      shadow_witch: 3,
      hellish_flayer: 3,
      'gris:campeon': 3,
      shadow_knight: 2,
    });

    const chapter8 = byId('apocalypse_act2_chapter8');
    expect(countForHeroes(chapter8, 1)).toEqual({
      sower_cultist: 1,
      unstable_devourer: 1,
      hellish_flayer: 1,
    });
    expect(countForHeroes(chapter8, 5)).toEqual({
      sower_cultist: 3,
      unstable_devourer: 1,
      hellish_flayer: 3,
      shadow_witch: 2,
    });
  });

  it('tiene traducciones ES/EN para el Acto 2 y sus escenas', () => {
    act2.forEach((scene) => {
      expect(es.trackerInit[scene.titleKey]).toBeTruthy();
      expect(en.trackerInit[scene.titleKey]).toBeTruthy();
      expect(es.trackerInit[scene.descriptionKey]).toBeTruthy();
      expect(en.trackerInit[scene.descriptionKey]).toBeTruthy();
    });
    expect(en.trackerInit.sceneApocAct2Chapter6).toBe('Chapter 6: The Lion and the Lamb');
    expect(en.trackerInit.sceneApocAct2Chapter7).toBe('Chapter 7: The Fall');
    expect(en.trackerInit.sceneApocAct2Chapter8).toBe("Chapter 8: Raiding The Rider's Home");
    expect(en.trackerInit.sceneApocAct2Chapter9).toBe('Chapter 9: The Grim Carnival');
  });
});

describe('escenas de Apocalipsis — Acto 3', () => {
  const act3 = SCENES.filter((scene) => scene.campaign === 'apocalypse' && scene.act === 3);
  const byId = (id) => act3.find((scene) => scene.id === id);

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

  it('incluye los capítulos y escenas del Acto 3', () => {
    expect(act3.map((scene) => scene.id)).toEqual([
      'apocalypse_act3_chapter10',
      'apocalypse_act3_chapter10b',
      'apocalypse_act3_chapter11',
      'apocalypse_act3_chapter11b',
      'apocalypse_act3_chapter12',
      'apocalypse_act3_chapter12b',
      'apocalypse_act3_chapter12c',
      'apocalypse_act3_chapter12d',
    ]);
    expect(act3.every((scene) => scene.expansionId === 'apocalypse_adventures' && scene.act === 3)).toBe(true);
    expect(byId('apocalypse_act3_chapter10b').parentId).toBe('apocalypse_act3_chapter10');
    expect(byId('apocalypse_act3_chapter11b').parentId).toBe('apocalypse_act3_chapter11');
    expect(byId('apocalypse_act3_chapter12b').parentId).toBe('apocalypse_act3_chapter12');
    expect(byId('apocalypse_act3_chapter12c').parentId).toBe('apocalypse_act3_chapter12');
    expect(byId('apocalypse_act3_chapter12d').parentId).toBe('apocalypse_act3_chapter12');
  });

  it('define las mecánicas y cutscenes del Acto 3', () => {
    expect(byId('apocalypse_act3_chapter10')).toMatchObject({
      runeCard: { id: 'runa_base_oscuridad_caza', cara: 'A' },
      runesPerColor: 6,
      activateUnaware: true,
    });
    expect(byId('apocalypse_act3_chapter10b')).toMatchObject({
      famineAct3Cutscene: 'spoiledSurprise',
      activateUnaware: true,
      unawareFace: 'aware',
    });
    expect(byId('apocalypse_act3_chapter11')).toMatchObject({
      sequential: true,
      runeId: 'runa_apocalipsis_ola_devoradora',
      runeFace: 'A',
      activateUnaware: true,
      unawareFace: 'aware',
    });
    expect(byId('apocalypse_act3_chapter11b')).toMatchObject({
      famineAct3Cutscene: 'finalAscent',
    });
    expect(byId('apocalypse_act3_chapter12')).toMatchObject({
      sequential: true,
      runeId: 'runa_apocalipsis_guarida_hambre',
      runeFace: 'A',
      generationColors: ['naranja', 'verde', 'rojo', 'gris'],
      fixedEnemies: [
        { enemyId: 'famine_horsemen_final', color: 'jefe', category: 'jefe', quantity: 1 },
      ],
      enemiesByHeroes: {},
    });
    expect(byId('apocalypse_act3_chapter12b')).toMatchObject({ famineAct3Cutscene: 'plotTwist' });
    expect(byId('apocalypse_act3_chapter12c')).toMatchObject({ famineAct3Cutscene: 'swallowedPride' });
    expect(byId('apocalypse_act3_chapter12d')).toMatchObject({ famineAct3Cutscene: 'lastStand' });
  });

  it('acumula los enemigos del Acto 3 según el número de héroes', () => {
    const chapter10 = byId('apocalypse_act3_chapter10');
    expect(countForHeroes(chapter10, 1)).toEqual({
      sower_cultist: 1,
      faceless_conjurer: 2,
    });
    expect(countForHeroes(chapter10, 5)).toEqual({
      sower_cultist: 3,
      faceless_conjurer: 2,
      'gris:campeon': 3,
    });

    const chapter11 = byId('apocalypse_act3_chapter11');
    expect(countForHeroes(chapter11, 1)).toEqual({
      faceless_conjurer: 1,
      'gris:campeon': 1,
    });
    expect(countForHeroes(chapter11, 5)).toEqual({
      faceless_conjurer: 3,
      'gris:campeon': 1,
      'negro:campeon': 2,
    });
  });

  it('tiene traducciones ES/EN para el Acto 3 y sus escenas', () => {
    act3.forEach((scene) => {
      expect(es.trackerInit[scene.titleKey]).toBeTruthy();
      expect(en.trackerInit[scene.titleKey]).toBeTruthy();
      expect(es.trackerInit[scene.descriptionKey]).toBeTruthy();
      expect(en.trackerInit[scene.descriptionKey]).toBeTruthy();
    });
    expect(en.trackerInit.sceneApocAct3Chapter10).toBe('Chapter 10: Spoiled Surprise');
    expect(en.trackerInit.sceneApocAct3Chapter11).toBe('Chapter 11: The Hungry Fortress');
    expect(en.trackerInit.sceneApocAct3Chapter12).toBe('Chapter 12: Blackriver’s Liberation');
    expect(en.trackerInit.sceneApocAct3Chapter12b).toBe('Cutscene: Plot Twist');
  });
});

describe('terminología inglesa de escenas', () => {
  it('usa Cutscene en títulos, contadores y acciones', () => {
    const titles = SCENES.filter((scene) => /^Cutscene:/i.test(scene.titleEn || ''));
    expect(titles).toHaveLength(18);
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

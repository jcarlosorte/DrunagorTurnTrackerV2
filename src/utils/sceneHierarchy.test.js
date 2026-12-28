import { describe, expect, it } from 'vitest';
import { SCENES } from '@/data/scenes';
import { buildSceneHierarchy, getSceneParentId, getSequentialLeadSceneIds } from '@/utils/sceneHierarchy';

describe('jerarquía de escenas', () => {
  it('asocia las escenas especiales con su capítulo numérico', () => {
    const hierarchy = buildSceneHierarchy(SCENES);
    const roots = new Set(hierarchy.map(({ scene }) => scene.id));

    expect(roots.has('base_chapter2')).toBe(true);
    expect(roots.has('base_chapter2b')).toBe(false);
    expect(roots.has('chapter8')).toBe(true);
    expect(roots.has('chapter8b')).toBe(false);
    expect(roots.has('luccanor_chapter2c')).toBe(false);
    expect(roots.has('infernal_chapter2d')).toBe(false);
    expect(roots.has('undead_chapter3b')).toBe(false);

    const base2 = hierarchy.find(({ scene }) => scene.id === 'base_chapter2');
    expect(base2.children.map(({ id }) => id)).toEqual(['base_chapter2b']);

    const chapter8 = hierarchy.find(({ scene }) => scene.id === 'chapter8');
    expect(chapter8.children.map(({ id }) => id)).toEqual(['chapter8b']);

    const luccanor2 = hierarchy.find(({ scene }) => scene.id === 'luccanor_chapter2');
    expect(luccanor2.children.map(({ id }) => id)).toEqual(['luccanor_chapter2b', 'luccanor_chapter2c']);

    const infernal2 = hierarchy.find(({ scene }) => scene.id === 'infernal_chapter2');
    expect(infernal2.children.map(({ id }) => id)).toEqual(['infernal_chapter2b', 'infernal_chapter2c', 'infernal_chapter2d']);

    const undead3 = hierarchy.find(({ scene }) => scene.id === 'undead_chapter3');
    expect(undead3.children.map(({ id }) => id)).toEqual(['undead_chapter3b']);
  });

  it('mantiene 4A, 4B y 5 de Apocalipsis como capítulos independientes', () => {
    const apocalypseScenes = SCENES.filter((scene) => scene.campaign === 'apocalypse' && scene.act === 1);
    const hierarchy = buildSceneHierarchy(apocalypseScenes);
    const ids = hierarchy.map(({ scene }) => scene.id);

    expect(ids).toEqual([
      'apocalypse_act1_chapter1',
      'apocalypse_act1_chapter2',
      'apocalypse_act1_chapter3',
      'apocalypse_act1_chapter4a',
      'apocalypse_act1_chapter4b',
      'apocalypse_act1_chapter5',
    ]);
    expect(hierarchy.every(({ children }) => children.length === 0)).toBe(true);
  });

  it('anida las escenas del Acto 2 bajo sus capítulos', () => {
    const apocalypseScenes = SCENES.filter((scene) => scene.campaign === 'apocalypse' && scene.act === 2);
    const hierarchy = buildSceneHierarchy(apocalypseScenes);
    expect(hierarchy.map(({ scene }) => scene.id)).toEqual([
      'apocalypse_act2_chapter6',
      'apocalypse_act2_chapter7',
      'apocalypse_act2_chapter8',
      'apocalypse_act2_chapter9',
    ]);
    expect(hierarchy[0].children.map(({ id }) => id)).toEqual(['apocalypse_act2_chapter6b']);
    expect(hierarchy[1].children.map(({ id }) => id)).toEqual(['apocalypse_act2_chapter7b']);
    expect(hierarchy[2].children.map(({ id }) => id)).toEqual(['apocalypse_act2_chapter8b']);
    expect(hierarchy[3].children).toEqual([]);
  });

  it('respeta un parentId explícito y no engancha letras sin capítulo padre', () => {
    const scenes = [
      { id: 'chapter1' },
      { id: 'chapter1b', parentId: 'chapter1' },
      { id: 'special_a' },
      { id: 'custom', parentId: 'no-existe' },
    ];
    const ids = new Set(scenes.map((scene) => scene.id));
    expect(getSceneParentId(scenes[1], ids)).toBe('chapter1');
    expect(getSceneParentId(scenes[2], ids)).toBeNull();
    expect(getSceneParentId(scenes[3], ids)).toBeNull();
    const hierarchy = buildSceneHierarchy(scenes);
    expect(hierarchy.map(({ scene }) => scene.id)).toEqual(['chapter1', 'special_a', 'custom']);
    expect(hierarchy[0].children.map(({ id }) => id)).toEqual(['chapter1b']);
  });

  it('marca solo el capítulo justo antes de cada racha secuencial', () => {
    const chapters = ['normal1', 'normal2', 'seq1', 'seq2', 'normal3', 'normal4', 'seq3']
      .map((id) => ({
        scene: {
          id,
          sequential: id.startsWith('seq'),
        },
        children: [],
      }));

    expect([...getSequentialLeadSceneIds(chapters)]).toEqual(['normal2', 'normal4']);
  });

  it('detecta los predecesores reales de base, Luccanor y Apocalipsis', () => {
    const baseHierarchy = buildSceneHierarchy(SCENES.filter((scene) => scene.campaign === 'core' && scene.expansionId !== 'luccanor'));
    expect([...getSequentialLeadSceneIds(baseHierarchy)]).toEqual(['base_chapter4', 'base_chapter10']);

    const luccanorHierarchy = buildSceneHierarchy(SCENES.filter((scene) => scene.expansionId === 'luccanor'));
    expect([...getSequentialLeadSceneIds(luccanorHierarchy)]).toEqual(['luccanor_chapter1']);

    const act1Hierarchy = buildSceneHierarchy(SCENES.filter((scene) => scene.campaign === 'apocalypse' && scene.act === 1));
    expect([...getSequentialLeadSceneIds(act1Hierarchy)]).toEqual(['apocalypse_act1_chapter3']);
  });
});

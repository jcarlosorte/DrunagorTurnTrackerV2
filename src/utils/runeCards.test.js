import { describe, expect, it } from 'vitest';
import { SCENES } from '@/data/scenes';
import { RUNAS, RUNAS_F } from '@/data/runas';
import { RUNAS_DESPERTAR } from '@/data/runasDespertar';
import { RUNAS_APOCALIPSIS } from '@/data/runasApocalipsis';
import { findOppositeRuneCardFace, findRuneCardFace, findTurnRuneCardFace } from './runeCards';

describe('runeCards', () => {
  it('encuentra la cara B de Oscuridad de Caza desde la cara A de los capítulos', () => {
    const faceB = findRuneCardFace({ id: 'runa_base_oscuridad_caza', cara: 'A' }, 'B');

    expect(faceB).toMatchObject({
      id: 'runa2',
      cara: 'B',
      nombre: 'Oscuridad de Caza: Se acerca el Final',
      numRunas: 2,
    });
  });

  it('encuentra la cara A de Oscuridad de Caza desde la cara B runa2', () => {
    const faceA = findRuneCardFace({ id: 'runa2', cara: 'B' }, 'A');

    expect(faceA).toMatchObject({
      id: 'runa_base_oscuridad_caza',
      cara: 'A',
      nombre: 'Oscuridad de Caza',
      numRunas: 1,
    });
  });

  it('devuelve la cara opuesta completa con el helper de volteo', () => {
    const next = findOppositeRuneCardFace({ id: 'runa_base_oscuridad_caza', cara: 'A' });

    expect(next?.id).toBe('runa2');
    expect(next?.descripcion).toContain('Roba 2 runas');
  });

  it('el volteo de turno incluye capítulos pero no las runas de Apocalipsis sin giro', () => {
    expect(findTurnRuneCardFace({ id: 'runa_base_oscuridad_caza', cara: 'A' }, 'B')).toMatchObject({
      id: 'runa2',
      cara: 'B',
    });
    expect(findTurnRuneCardFace({ id: 'runa_apocalipsis_corriente', cara: 'B' }, 'A')).toBeNull();
    expect(findRuneCardFace({ id: 'runa_apocalipsis_corriente', cara: 'B' }, 'A')).toMatchObject({
      id: 'runa_apocalipsis_corriente',
      cara: 'A',
    });
  });

  it('todas las cartas de runa de capítulos tienen cara opuesta visible', () => {
    const sceneRuneCards = SCENES.map((scene) => scene.runeCard).filter(Boolean)
      .filter((card) => card.tipo === 'runa');
    const allCards = [...RUNAS, ...RUNAS_F, ...RUNAS_DESPERTAR, ...RUNAS_APOCALIPSIS, ...sceneRuneCards]
      .filter((card) => card?.tipo === 'runa');
    const ids = new Set(allCards.map((card) => card.id));

    for (const id of ids) {
      const card = allCards.find((entry) => entry.id === id);
      expect(findRuneCardFace(card, card.cara === 'A' ? 'B' : 'A'), `${id} sin cara opuesta`).not.toBeNull();
    }
  });

  it('no empareja cartas de runa distintas sin alias', () => {
    expect(findRuneCardFace({ id: 'runa_despertar_influencia', cara: 'A' }, 'B')).not.toBeNull();
    expect(findRuneCardFace({ id: 'runa_inexistente', cara: 'A' }, 'B')).toBeNull();
  });
});

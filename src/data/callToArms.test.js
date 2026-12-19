import { describe, expect, it } from 'vitest';
import {
  CALL_TO_ARMS_ARTWORK,
  CALL_TO_ARMS_PNJS,
  CALL_TO_ARMS_TITLE,
  getCallToArmsPnj,
} from './callToArms';

describe('Llamada a las Armas', () => {
  it('define el título, el fondo y los dos PNJ heridos', () => {
    expect(CALL_TO_ARMS_TITLE).toEqual({ es: 'Llamada a las Armas', en: 'Call to Arms' });
    expect(CALL_TO_ARMS_ARTWORK).toBeTruthy();
    expect(CALL_TO_ARMS_PNJS.map((pnj) => ({
      id: pnj.id,
      followerId: pnj.followerId,
      consequenceId: pnj.consequenceId,
    }))).toEqual([
      { id: 'surcadora', followerId: 'surcadora', consequenceId: 'aliada_avernal' },
      { id: 'condotiero', followerId: 'condotierro', consequenceId: 'aliado_umbraliano' },
    ]);
    expect(getCallToArmsPnj('surcadora').name).toEqual({
      es: 'PNJ Herido Avernal',
      en: 'Wounded Hellscarian NPC',
    });
    expect(getCallToArmsPnj('condotiero').name).toEqual({
      es: 'PNJ Herido Umbraliano',
      en: 'Wounded Umbralian NPC',
    });
    expect(getCallToArmsPnj('surcadora').rescue.es).toBe('Rescatar PNJ Herido Avernal');
    expect(getCallToArmsPnj('desconocido')).toBeNull();
  });
});

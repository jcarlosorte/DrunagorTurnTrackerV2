import { describe, expect, it } from 'vitest';
import {
  FAMINE_HORSEMAN_IDS,
  VENTAJA_ESTADO_ID,
  getFamineHorsemanDeckId,
  hasFamineHorseman,
  hasVentajaStatus,
  isFamineHorsemanEnemy,
} from '@/utils/famineHorseman';

describe('utilidades del Jinete del Hambre', () => {
  const famine = { id: 'famine_horsemen' };
  const famineFinal = { id: 'famine_horsemen_final' };
  const famineRematch = { id: 'famine_horsemen_rematch' };
  const other = { id: 'skeleton_archer' };

  it('reconoce las tres variantes del Jinete del Hambre', () => {
    expect(FAMINE_HORSEMAN_IDS).toEqual([
      'famine_horsemen',
      'famine_horsemen_final',
      'famine_horsemen_rematch',
    ]);
    expect(isFamineHorsemanEnemy(famine)).toBe(true);
    expect(isFamineHorsemanEnemy(famineFinal)).toBe(true);
    expect(isFamineHorsemanEnemy(famineRematch)).toBe(true);
    expect(isFamineHorsemanEnemy(other)).toBe(false);
    expect(hasFamineHorseman([{ enemy: other }, { enemy: famineFinal }])).toBe(true);
    expect(hasFamineHorseman([{ enemy: other }])).toBe(false);
  });

  it('mapea las tres variantes al mazo del Jinete del Hambre', () => {
    expect(getFamineHorsemanDeckId('famine_horsemen')).toBe('famine_horsemen');
    expect(getFamineHorsemanDeckId('famine_horsemen_final')).toBe('famine_horsemen');
    expect(getFamineHorsemanDeckId('famine_horsemen_rematch')).toBe('famine_horsemen');
    expect(getFamineHorsemanDeckId('plague_horsemen')).toBe('plague_horsemen');
  });

  it('detecta el estado compartido Ventaja', () => {
    expect(VENTAJA_ESTADO_ID).toBe('ventaja');
    expect(hasVentajaStatus({ estadosCompartidos: ['ventaja'] })).toBe(true);
    expect(hasVentajaStatus({ estadosCompartidos: [] })).toBe(false);
    expect(hasVentajaStatus(null)).toBe(false);
  });
});

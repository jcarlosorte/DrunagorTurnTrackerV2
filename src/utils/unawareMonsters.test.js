import { describe, expect, it } from 'vitest';
import {
  ATROZ_INCURSION_ID,
  isCommanderAttackCard,
  isCommanderAttackCardHidden,
  shouldSkipAtrozTurn,
} from '@/utils/unawareMonsters';

const commanderCard = {
  id: 'cmd_test',
  tipo: 'especial',
  categoria: 'comandante',
};
const unaware = { active: true, face: 'unaware' };

describe('Monstruos Distraídos', () => {
  it('identifica las cartas de ataque de comandante y excluye jefes y otros tipos', () => {
    expect(isCommanderAttackCard(commanderCard)).toBe(true);
    expect(isCommanderAttackCard({ ...commanderCard, categoria: 'jefe' })).toBe(false);
    expect(isCommanderAttackCard({ ...commanderCard, categoria: 'overlord' })).toBe(false);
    expect(isCommanderAttackCard({ ...commanderCard, categoria: 'hero' })).toBe(false);
    expect(isCommanderAttackCard({ ...commanderCard, tipo: 'enemigo' })).toBe(false);
    expect(isCommanderAttackCard(null)).toBe(false);
  });

  it('oculta solo las cartas de comandante en Distraído', () => {
    expect(isCommanderAttackCardHidden(commanderCard, unaware)).toBe(true);
    expect(isCommanderAttackCardHidden(commanderCard, { ...unaware, face: undefined })).toBe(true);
    expect(isCommanderAttackCardHidden(commanderCard, { ...unaware, face: 'aware' })).toBe(false);
    expect(isCommanderAttackCardHidden(commanderCard, { ...unaware, active: false })).toBe(false);
    expect(isCommanderAttackCardHidden(commanderCard, { ...unaware, active: false, face: 'aware' }))
      .toBe(false);
    expect(isCommanderAttackCardHidden(null, unaware)).toBe(false);
  });

  it('no oculta cartas de jefe ni de otros tipos en Distraído', () => {
    expect(isCommanderAttackCardHidden({ ...commanderCard, categoria: 'jefe' }, unaware)).toBe(false);
    expect(isCommanderAttackCardHidden({ ...commanderCard, categoria: 'overlord' }, unaware))
      .toBe(false);
    expect(isCommanderAttackCardHidden({ ...commanderCard, categoria: 'hero' }, unaware)).toBe(false);
  });

  it('salta el turno de Incursión Atroz solo en Distraído', () => {
    const atroz = { id: ATROZ_INCURSION_ID, tipo: 'incursion' };
    expect(shouldSkipAtrozTurn(atroz, unaware)).toBe(true);
    expect(shouldSkipAtrozTurn(atroz, { ...unaware, face: 'aware' })).toBe(false);
    expect(shouldSkipAtrozTurn(atroz, { ...unaware, active: false })).toBe(false);
    expect(shouldSkipAtrozTurn({ ...atroz, id: 'otra_incursion' }, unaware)).toBe(false);
    expect(shouldSkipAtrozTurn({ ...atroz, tipo: 'rune' }, unaware)).toBe(false);
    expect(shouldSkipAtrozTurn(null, unaware)).toBe(false);
  });
});

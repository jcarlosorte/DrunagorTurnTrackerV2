import { describe, expect, it } from 'vitest';
import {
  SPECIAL_MECHANIC_TOKEN_ID,
  decrementSpecialMechanicTokens,
  getSpecialMechanicTokenCount,
} from '@/utils/specialMechanicTokens';

describe('fichas de mecánica especial', () => {
  it('lee y decrementa el contador sin tocar otros estados', () => {
    const estados = [
      { id: 'TIEMPO', count: 2 },
      { id: SPECIAL_MECHANIC_TOKEN_ID, count: 2 },
    ];
    expect(getSpecialMechanicTokenCount(estados)).toBe(2);
    const result = decrementSpecialMechanicTokens(estados);
    expect(result.previous).toBe(2);
    expect(result.next).toBe(1);
    expect(result.finished).toBe(false);
    expect(result.estados).toEqual([
      { id: 'TIEMPO', count: 2 },
      { id: SPECIAL_MECHANIC_TOKEN_ID, count: 1 },
    ]);
  });

  it('marca el final al pasar de 1 a 0', () => {
    const result = decrementSpecialMechanicTokens([
      { id: SPECIAL_MECHANIC_TOKEN_ID, count: 1 },
    ]);
    expect(result).toMatchObject({ previous: 1, next: 0, finished: true });
  });

  it('no avisa si la carta no tenía ficha', () => {
    const result = decrementSpecialMechanicTokens([{ id: 'TIEMPO', count: 0 }]);
    expect(result).toMatchObject({ previous: 0, next: 0, finished: false });
  });
});

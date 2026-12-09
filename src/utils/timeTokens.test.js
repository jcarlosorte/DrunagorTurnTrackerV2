import { describe, expect, it } from 'vitest';
import { shouldSkipTimeTurn } from './timeTokens';

describe('shouldSkipTimeTurn', () => {
  it('no salta el turno por defecto al llegar a cero', () => {
    expect(shouldSkipTimeTurn({ reachedZero: true, skipTurnOnTimeZero: false })).toBe(false);
    expect(shouldSkipTimeTurn({ reachedZero: true })).toBe(false);
  });

  it('salta el turno solo si la opción está activa y la ficha llega a cero', () => {
    expect(shouldSkipTimeTurn({ reachedZero: true, skipTurnOnTimeZero: true })).toBe(true);
    expect(shouldSkipTimeTurn({ reachedZero: false, skipTurnOnTimeZero: true })).toBe(false);
  });
});

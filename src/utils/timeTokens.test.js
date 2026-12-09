import { describe, expect, it } from 'vitest';
import { TIME_TOKEN_ACTION, resolveTimeTokenAction } from './timeTokens';

describe('resolveTimeTokenAction', () => {
  it('reduce el contador en héroes, enemigos y runas', () => {
    expect(resolveTimeTokenAction('hero', 'core')).toBe(TIME_TOKEN_ACTION.reduce);
    expect(resolveTimeTokenAction('enemy', 'core')).toBe(TIME_TOKEN_ACTION.reduce);
    expect(resolveTimeTokenAction('rune', 'core')).toBe(TIME_TOKEN_ACTION.reduce);
    expect(resolveTimeTokenAction('asalto', 'core')).toBe(TIME_TOKEN_ACTION.reduce);
  });

  it('solo salta la mecánica de incursión en el juego base', () => {
    expect(resolveTimeTokenAction('incursion', 'core')).toBe(TIME_TOKEN_ACTION.skip);
    expect(resolveTimeTokenAction('incursion', 'awakenings')).toBe(TIME_TOKEN_ACTION.reduce);
    expect(resolveTimeTokenAction('incursion', 'apocalypse')).toBe(TIME_TOKEN_ACTION.reduce);
  });
});

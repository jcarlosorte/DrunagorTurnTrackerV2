import { describe, expect, it } from 'vitest';
import { RUNAS_APOCALIPSIS } from './runasApocalipsis';
import { RUNAS_DESPERTAR } from './runasDespertar';

describe('RUNAS_APOCALIPSIS', () => {
  it('contiene las cinco cartas con sus dos caras', () => {
    const ids = [...new Set(RUNAS_APOCALIPSIS.map((card) => card.id))];
    expect(ids).toHaveLength(5);
    expect(RUNAS_APOCALIPSIS).toHaveLength(10);
    for (const id of ids) {
      expect(RUNAS_APOCALIPSIS.filter((card) => card.id === id).map((card) => card.cara)).toEqual(['A', 'B']);
    }
  });

  it('define los robos y el crecimiento de tiempo de Corriente', () => {
    expect(RUNAS_APOCALIPSIS.find((card) => card.id === 'runa_apocalipsis_caida_dominio' && card.cara === 'A').numRunas).toBe(2);
    expect(RUNAS_APOCALIPSIS.find((card) => card.id === 'runa_apocalipsis_caida_dominio' && card.cara === 'B').numRunas).toBe(4);
    const currentB = RUNAS_APOCALIPSIS.find((card) => card.id === 'runa_apocalipsis_corriente' && card.cara === 'B');
    expect(currentB.timeTokens).toBeUndefined();
    expect(currentB.timeStartsOnTurn).toBe(true);
  });

  it('marca las cartas que se voltean al terminar su turno', () => {
    const flipIds = ['caida_dominio', 'guarida_hambre', 'guarida_guerrera'];
    for (const id of flipIds) {
      for (const cara of ['A', 'B']) {
        expect(RUNAS_APOCALIPSIS.find((card) => card.id === `runa_apocalipsis_${id}` && card.cara === cara).flipAtTurnEnd).toBe(true);
      }
    }
  });

  it('no reutiliza identificadores de las runas de Despertar', () => {
    const despertarIds = new Set(RUNAS_DESPERTAR.map((card) => card.id));
    expect(RUNAS_APOCALIPSIS.every((card) => !despertarIds.has(card.id))).toBe(true);
  });
});

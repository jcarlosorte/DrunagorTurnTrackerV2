import { describe, expect, it } from 'vitest';
import {
  FAMINE_HORSEMAN_IDS,
  FAMINE_HUNGER_BONUS_EXEMPT_CARD_ID,
  HAMBRE_BONUS_RUNE_ID,
  VENTAJA_ESTADO_ID,
  appliesFamineHungerDamageBonus,
  getFamineHorsemanDeckId,
  getFamineHungerDamageBonus,
  getFamineHungerDamageBonusForCard,
  hasFamineHorseman,
  hasInjuredFamineHorseman,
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

  it('limita el panel de maniobras evasivas al Jinete del Hambre - Herido', () => {
    expect(hasInjuredFamineHorseman([{ enemy: other }])).toBe(false);
    expect(hasInjuredFamineHorseman([{ enemy: famineFinal }])).toBe(false);
    expect(hasInjuredFamineHorseman([{ enemy: famineRematch }])).toBe(false);
    expect(hasInjuredFamineHorseman([{ enemy: famine }])).toBe(true);
    expect(hasInjuredFamineHorseman([{ enemy: famineFinal }, { enemy: famine }])).toBe(true);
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

  it('acumula solo la bonificación de la Guarida del Hambre', () => {
    expect(getFamineHungerDamageBonus([])).toBe(0);
    expect(getFamineHungerDamageBonus([
      { rune: { id: HAMBRE_BONUS_RUNE_ID, hungerDamageBonus: 2 } },
      { rune: { id: 'runa_apocalipsis_guarida_guerrera', hungerDamageBonus: 5 } },
      { rune: { id: 'runa_apocalipsis_guarida_hambre', hungerDamageBonus: 1 } },
    ])).toBe(3);
    expect(getFamineHungerDamageBonus([{ rune: { id: HAMBRE_BONUS_RUNE_ID, hungerDamageBonus: -4 } }])).toBe(0);
  });

  it('aplica la bonificación a las cartas del Jinete del Hambre salvo Matar de Hambre', () => {
    const bonusRunes = [{ rune: { id: HAMBRE_BONUS_RUNE_ID, hungerDamageBonus: 3 } }];
    const card = (id, idJefe = 'famine_horsemen') => ({ id, idJefe });

    expect(FAMINE_HUNGER_BONUS_EXEMPT_CARD_ID).toBe('boss_45');
    expect(appliesFamineHungerDamageBonus(card('boss_41'))).toBe(true);
    expect(appliesFamineHungerDamageBonus(card('boss_45'))).toBe(false);
    expect(appliesFamineHungerDamageBonus(card('boss_34', 'plague_horsemen'))).toBe(false);
    expect(getFamineHungerDamageBonusForCard(card('boss_42'), bonusRunes)).toBe(3);
    expect(getFamineHungerDamageBonusForCard(card('boss_45'), bonusRunes)).toBe(0);
    expect(getFamineHungerDamageBonusForCard(null, bonusRunes)).toBe(0);
  });
});

import { describe, expect, it } from 'vitest';
import {
  ESTADOS_HEROE,
  canHeroChooseEstado,
  getEstado,
  getEstadoEffect,
  getEstadoName,
  getEstadosForCampaign,
  isLeaderRole,
} from '@/data/heroes/index';

const effects = ESTADOS_HEROE.filter((estado) => estado.effect);

describe('estados de héroe', () => {
  it('carga los 58 estados base en sus tres grupos', () => {
    expect(ESTADOS_HEROE).toHaveLength(58);
    expect(new Set(ESTADOS_HEROE.map((estado) => estado.id)).size).toBe(58);
    expect(ESTADOS_HEROE.filter((estado) => estado.group === 'leader-private')).toHaveLength(9);
    expect(ESTADOS_HEROE.filter((estado) => estado.group === 'leader-party')).toHaveLength(14);
    expect(ESTADOS_HEROE.filter((estado) => estado.group === 'hero-private')).toHaveLength(35);
  });

  it('mantiene textos bilingües y estados sin capacidad', () => {
    expect(effects).toHaveLength(41);
    expect(ESTADOS_HEROE.filter((estado) => !estado.effect)).toHaveLength(17);
    expect(getEstadoName('invencible', 'es')).toBe('Invencible');
    expect(getEstadoName('invencible', 'en')).toBe('Invincible');
    expect(getEstadoEffect('invencible', 'es')).toContain('Trauma');
    expect(getEstadoEffect('invencible', 'en')).toContain('Trauma');
    expect(getEstadoEffect('curiosidad', 'es')).toBe('');
    expect(getEstadoEffect('curiosidad', 'en')).toBe('');
  });

  it('filtra por campaña y por rol de líder', () => {
    expect(getEstadosForCampaign('core')).toHaveLength(58);
    expect(getEstadosForCampaign('awakenings')).toEqual([]);
    expect(getEstadosForCampaign('apocalypse')).toEqual([]);

    expect(isLeaderRole('lider')).toBe(true);
    expect(canHeroChooseEstado(getEstado('orgullo'), 'lider')).toBe(true);
    expect(canHeroChooseEstado(getEstado('orgullo'), 'defensor')).toBe(false);
    expect(canHeroChooseEstado(getEstado('fuente_bendita'), 'defensor')).toBe(true);
    expect(canHeroChooseEstado(getEstado('invencible'), 'defensor')).toBe(false);
  });

  it('mantiene separadas las dos Inspiraciones', () => {
    expect(getEstado('inspiracion_fallo')).toBeTruthy();
    expect(getEstado('inspiracion_reroll')).toBeTruthy();
    expect(getEstadoName('inspiracion_fallo', 'es')).toBe('Inspiración');
    expect(getEstadoEffect('inspiracion_fallo', 'es')).not.toBe(getEstadoEffect('inspiracion_reroll', 'es'));
  });
});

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
  it('carga los 58 estados base y los 7 de expansión', () => {
    expect(ESTADOS_HEROE).toHaveLength(65);
    expect(new Set(ESTADOS_HEROE.map((estado) => estado.id)).size).toBe(65);
    const base = ESTADOS_HEROE.filter((estado) => !estado.expansionId);
    expect(base.filter((estado) => estado.group === 'leader-private')).toHaveLength(9);
    expect(base.filter((estado) => estado.group === 'leader-party')).toHaveLength(14);
    expect(base.filter((estado) => estado.group === 'hero-private')).toHaveLength(35);
    expect(ESTADOS_HEROE.filter((estado) => estado.expansionId)).toHaveLength(7);
  });

  it('mantiene textos bilingües y estados sin capacidad', () => {
    expect(effects).toHaveLength(42);
    expect(ESTADOS_HEROE.filter((estado) => !estado.effect)).toHaveLength(23);
    expect(getEstadoName('invencible', 'es')).toBe('Invencible');
    expect(getEstadoName('invencible', 'en')).toBe('Invincible');
    expect(getEstadoEffect('invencible', 'es')).toContain('Trauma');
    expect(getEstadoEffect('invencible', 'en')).toContain('Trauma');
    expect(getEstadoEffect('curiosidad', 'es')).toBe('');
    expect(getEstadoEffect('curiosidad', 'en')).toBe('');
  });

  it('filtra por campaña, expansiones activas y rol de líder', () => {
    expect(getEstadosForCampaign('core')).toHaveLength(58);
    expect(getEstadosForCampaign('core', ['dark_world'])).toHaveLength(59);
    expect(getEstadosForCampaign('core', ['undead_dragon'])).toHaveLength(61);
    expect(getEstadosForCampaign('core', ['luccanor'])).toHaveLength(61);
    expect(getEstadosForCampaign('core', ['dark_world', 'undead_dragon', 'luccanor'])).toHaveLength(65);
    expect(getEstadosForCampaign('awakenings', ['dark_world'])).toEqual([]);
    expect(getEstadosForCampaign('apocalypse')).toEqual([]);

    expect(isLeaderRole('lider')).toBe(true);
    expect(canHeroChooseEstado(getEstado('orgullo'), 'lider')).toBe(true);
    expect(canHeroChooseEstado(getEstado('orgullo'), 'defensor')).toBe(false);
    expect(canHeroChooseEstado(getEstado('fuente_bendita'), 'defensor')).toBe(true);
    expect(canHeroChooseEstado(getEstado('invencible'), 'defensor')).toBe(false);
  });

  it('asocia los estados nuevos a su expansión', () => {
    expect(getEstado('llamas_azules')).toMatchObject({
      expansionId: 'dark_world',
      group: 'hero-private',
    });
    expect(getEstadoEffect('llamas_azules', 'es')).toContain('Oscuridad');
    expect(getEstado('proteccion_de_la_ciudadela').expansionId).toBe('undead_dragon');
    expect(getEstado('ruido').expansionId).toBe('luccanor');
    expect(getEstado('fragmento_de_llave').effect).toBeNull();
  });

  it('mantiene separadas las dos Inspiraciones', () => {
    expect(getEstado('inspiracion_fallo')).toBeTruthy();
    expect(getEstado('inspiracion_reroll')).toBeTruthy();
    expect(getEstadoName('inspiracion_fallo', 'es')).toBe('Inspiración');
    expect(getEstadoEffect('inspiracion_fallo', 'es')).not.toBe(getEstadoEffect('inspiracion_reroll', 'es'));
  });
});

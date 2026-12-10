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
  it('carga los estados base, de expansión, Despertar y Apocalipsis', () => {
    expect(ESTADOS_HEROE).toHaveLength(187);
    expect(new Set(ESTADOS_HEROE.map((estado) => estado.id)).size).toBe(187);
    const base = ESTADOS_HEROE.filter(
      (estado) => estado.campaign === 'core' && !estado.expansionId,
    );
    expect(base.filter((estado) => estado.group === 'leader-private')).toHaveLength(9);
    expect(base.filter((estado) => estado.group === 'leader-party')).toHaveLength(14);
    expect(base.filter((estado) => estado.group === 'hero-private')).toHaveLength(35);
    expect(ESTADOS_HEROE.filter((estado) => estado.expansionId)).toHaveLength(129);
    expect(ESTADOS_HEROE.filter((estado) => estado.campaign === 'awakenings')).toHaveLength(33);
    expect(ESTADOS_HEROE.filter((estado) => estado.campaign === 'apocalypse')).toHaveLength(89);
  });

  it('mantiene textos bilingües y estados sin capacidad', () => {
    expect(effects).toHaveLength(111);
    expect(ESTADOS_HEROE.filter((estado) => !estado.effect)).toHaveLength(76);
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
    expect(getEstadosForCampaign('awakenings')).toEqual([]);
    expect(getEstadosForCampaign('awakenings', ['apocalypse_awakenings'])).toHaveLength(33);
    expect(getEstadosForCampaign('apocalypse')).toEqual([]);
    expect(getEstadosForCampaign('apocalypse', ['apocalypse_adventures'])).toHaveLength(89);

    expect(isLeaderRole('lider')).toBe(true);
    expect(canHeroChooseEstado(getEstado('orgullo'), 'lider')).toBe(true);
    expect(canHeroChooseEstado(getEstado('orgullo'), 'defensor')).toBe(false);
    expect(canHeroChooseEstado(getEstado('fuente_bendita'), 'defensor')).toBe(true);
    expect(canHeroChooseEstado(getEstado('invencible'), 'defensor')).toBe(false);
  });

  it('incluye los 33 estados de Despertar y separa los compartidos', () => {
    const awakening = ESTADOS_HEROE.filter((estado) => estado.campaign === 'awakenings');
    expect(awakening).toHaveLength(33);
    expect(awakening.filter((estado) => estado.group === 'shared')).toHaveLength(25);
    expect(awakening.filter((estado) => estado.group === 'leader-party')).toHaveLength(3);
    expect(awakening.filter((estado) => estado.group === 'hero-private')).toHaveLength(5);
    expect(getEstado('grupo_de_busqueda')).toMatchObject({
      group: 'shared',
      expansionId: 'apocalypse_awakenings',
      visibility: 'party',
    });
    expect(getEstadoEffect('grupo_de_busqueda', 'en')).toContain('Eradren');
    expect(getEstado('reliquia_familiar').effect).toBeNull();
    expect(getEstado('corona_oscura')).toMatchObject({
      group: 'leader-party',
      eligibility: 'leader',
      expansionId: 'apocalypse_awakenings',
    });
    expect(getEstado('aroma_dulce').group).toBe('hero-private');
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

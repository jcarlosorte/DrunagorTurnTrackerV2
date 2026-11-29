import { describe, expect, it } from 'vitest';
import {
  AURAS,
  canHeroChooseAura,
  getAura,
  getAuraCapability,
  getAuraEffect,
  getAuraName,
  getAurasForCampaign,
  isLeaderRole,
} from '@/data/heroes/index';

const ids = AURAS.map((aura) => aura.id);

describe('auras base y de expansión', () => {
  it('contiene las 20 auras base, Un Mundo Sombrío y las 32 de Despertar', () => {
    expect(AURAS).toHaveLength(53);
    expect(new Set(ids).size).toBe(53);
    expect(ids).toEqual(expect.arrayContaining([
      'bendicion_de_gratitud',
      'desprecio',
      'bendicion_de_empatia',
      'buenas_intenciones',
      'ansia_asesina',
      'conciencia_tranquila',
      'bendicion_del_guardian',
      'bendicion_de_corazon',
      'bendicion_de_buena_fortuna',
      'grandeza',
      'camino_al_infierno',
      'asomando_al_borde',
      'liderazgo_inspirador',
      'almas_gemelas_reunidas',
      'hechizo_fallido',
      'envenenamiento',
      'sed_de_sangre',
      'corazon_frio',
      'corazon_bravo',
      'vinculo_de_amistad',
      'determinacion',
    ]));
  });

  it('separa los grupos base, la expansión de Mundo Sombrío y Despertar', () => {
    const baseAuras = AURAS.filter(
      (aura) => aura.campaign === 'core' && !aura.expansionId,
    );
    const counts = baseAuras.reduce((acc, aura) => {
      acc[aura.group] = (acc[aura.group] || 0) + 1;
      return acc;
    }, {});
    expect(counts).toEqual({
      'leader-private': 6,
      'leader-party': 7,
      'hero-private': 7,
    });
    expect(AURAS.find((aura) => aura.id === 'determinacion')).toMatchObject({
      group: 'hero-private',
      eligibility: 'any',
      expansionId: 'dark_world',
      campaign: 'core',
    });
    expect(AURAS.filter((aura) => aura.campaign === 'awakenings')).toHaveLength(32);
    expect(AURAS.find((aura) => aura.id === 'hechizo_antiguo')).toMatchObject({
      group: 'hero-party',
      eligibility: 'any',
      visibility: 'party',
      scope: 'party',
      campaign: 'awakenings',
      expansionId: 'apocalypse_awakenings',
    });
  });

  it('tiene textos y capacidades en español e inglés', () => {
    AURAS.forEach((aura) => {
      expect(aura.name.es).toBeTruthy();
      expect(aura.name.en).toBeTruthy();
      expect(aura.effect.es.length).toBeGreaterThan(20);
      expect(aura.effect.en.length).toBeGreaterThan(20);
      expect(aura.capability.es).toBeTruthy();
      expect(aura.capability.en).toBeTruthy();
    });
    expect(getAuraName('sed_de_sangre', 'es')).toBe('Sed de sangre');
    expect(getAuraName('sed_de_sangre', 'en')).toBe('Bloodlust');
    expect(getAuraCapability('sed_de_sangre', 'es')).toBe('Matar: 1 acción de cubo extra');
    expect(getAuraEffect('sed_de_sangre', 'en')).toContain('additional Cube Action');
  });

  it('incluye las 32 auras de Despertar con sus grupos', () => {
    const awakening = AURAS.filter((aura) => aura.campaign === 'awakenings');
    expect(awakening).toHaveLength(32);
    expect(awakening.filter((aura) => aura.group === 'hero-party')).toHaveLength(1);
    expect(awakening.filter((aura) => aura.group === 'leader-party')).toHaveLength(12);
    expect(awakening.filter((aura) => aura.group === 'hero-private')).toHaveLength(19);
    expect(getAura('hechizo_antiguo')).toMatchObject({
      eligibility: 'any',
      visibility: 'party',
      scope: 'party',
    });
    expect(canHeroChooseAura(getAura('hechizo_antiguo'), 'defensor')).toBe(true);
    expect(canHeroChooseAura(getAura('bastion'), 'defensor')).toBe(false);
    expect(getAuraEffect('hechizo_antiguo', 'en')).toContain('SHIELD 1');
  });

  it('expone las auras de la campaña y solo las de las expansiones activas', () => {
    expect(getAurasForCampaign('core')).toHaveLength(20);
    expect(getAurasForCampaign()).toHaveLength(20);
    expect(getAurasForCampaign('core', ['dark_world'])).toHaveLength(21);
    expect(getAurasForCampaign('core', ['undead_dragon'])).toHaveLength(20);
    expect(getAurasForCampaign('awakenings')).toHaveLength(0);
    expect(getAurasForCampaign('awakenings', ['apocalypse_awakenings'])).toHaveLength(32);
    expect(getAurasForCampaign('apocalypse')).toHaveLength(0);
  });

  it('solo permite elegir las auras de líder a los roles de líder', () => {
    const leaderAura = getAura('liderazgo_inspirador');
    const heroAura = getAura('vinculo_de_amistad');
    expect(isLeaderRole('lider')).toBe(true);
    expect(isLeaderRole('guardian')).toBe(true);
    expect(isLeaderRole('defensor')).toBe(false);
    expect(canHeroChooseAura(leaderAura, 'lider')).toBe(true);
    expect(canHeroChooseAura(leaderAura, 'defensor')).toBe(false);
    expect(canHeroChooseAura(heroAura, 'defensor')).toBe(true);
  });
});

import { describe, expect, it } from 'vitest';
import { ENEMIES, isEnemyLarge } from '@/data/enemies';
import {
  getEnemyAura,
  getEnemyAuraName,
  getEnemyAuraDescription,
  getEnemyAurasForCampaign,
} from '@/data/enemies/auras';
import { EXPANSIONS } from '@/data/expansions';
import { getApocalypseBossTheme } from '@/data/apocalypseActs';
import es from '@/i18n/es.json';
import en from '@/i18n/en.json';

const NAMES = {
  'Dream Titan': 'Titán Onírico',
  'Thought Drinker': 'Absorbejuicios',
  'Hellish Flayer': 'Azote Bélico',
  'Chained Reckoner': 'Vengador Encadenado',
  'Shadow Witch': 'Bruja Sombría',
  'Fell Warcaller': 'Llamaguerra Caído',
  'Skeleton Knight': 'Caballero Esqueleto',
  'Fallen Champion': 'Campeón Caído',
  'Faceless Conjurer': 'Hechicero Sin Rostro',
  'Consuming Horror': 'Miedo Devorador',
};

describe('enemigos de Apocalipsis', () => {
  it('la expansión está activa y sus enemigos están catalogados', () => {
    const expansion = EXPANSIONS.find((item) => item.id === 'apocalypse_adventures');
    expect(expansion?.active).toBe('on');
    expect(expansion?.enemies).toEqual(expect.arrayContaining([
      'dream_titan', 'hellish_flayer', 'faceless_conjurer', 'shadow_witch', 'skeleton_knight',
    ]));

    const ids = new Set(ENEMIES
      .filter((enemy) => enemy.expansionId === 'apocalypse_adventures')
      .map((enemy) => enemy.id));
    expect(ids).toEqual(new Set([
      'dream_titan', 'hellish_flayer', 'faceless_conjurer', 'shadow_witch', 'skeleton_knight',
      'war_horsemen', 'war_horsemen_final', 'death_horsemen_final',
      'plague_horsemen', 'plague_horsemen_final',
      'famine_horsemen', 'famine_horsemen_final', 'famine_horsemen_rematch',
      'hellscar_dunedancer', 'umbral_condottieri', 'mindless_reaver',
      'garothian_marksman', 'garothian_revenant', 'plague_carrier',
      'ravenous_stalker', 'unstable_devourer', 'ravenous_abomination',
      'sower_cultist', 'scavenger_com', 'commander_golem', 'lovers',
      'hero_lorennor', 'hero_uldannor', 'black_prince', 'fallen_maiden',
      'undead_king_com', 'radoslaw_radek', 'underworld_flayer', 'grand_betrayer',
    ]));
  });

  it('traduce los nombres estándar y alternativos', () => {
    expect(es.enemies.nombres).toMatchObject(NAMES);
    expect(en.enemies.nombres).toMatchObject(Object.fromEntries(
      Object.keys(NAMES).map((name) => [name, name]),
    ));
  });

  it('distingue el Jinete de la Peste del Encuentro Final', () => {
    const standard = ENEMIES.find((enemy) => enemy.id === 'plague_horsemen');
    const final = ENEMIES.find((enemy) => enemy.id === 'plague_horsemen_final');

    expect(standard.vida).toBe(60);
    expect(final.vida).toBe(70);
    expect(final.cubo_T).toBe(20);
    expect(final.cubo_M).toBe(5);
    expect(standard.auras).toEqual(['aura_enfermiza']);
    expect(final.auras).toEqual(['aura_enfermiza']);
    expect(es.enemies.plague_horsemen).toBe('Jinete de la Peste - Encuentro Inicial');
    expect(es.enemies.plague_horsemen_final).toBe('Jinete de la Peste - Encuentro Final');
    expect(es.enemies.war_horsemen).toBe('Jinete de la Guerra - Encuentro Inicial');
    expect(es.enemies.war_horsemen_final).toBe('Jinete de la Guerra - Encuentro Final');
    expect(es.enemies.death_horsemen_final).toBe('Jinete de la Muerte - Encuentro Final');
    expect(es.enemies.famine_horsemen).toBe('Jinete del Hambre - Herido');
    expect(es.enemies.famine_horsemen_final).toBe('Jinete del Hambre - Encuentro Final');
    expect(es.enemies.famine_horsemen_rematch).toBe('Jinete del Hambre - La Revancha');
    expect(en.enemies.war_horsemen).toBe('War Horseman - Initial Encounter');
    expect(en.enemies.war_horsemen_final).toBe('War Horseman - Final Encounter');
    expect(en.enemies.death_horsemen_final).toBe('Death Horsemen - Final Encounter');
    expect(en.enemies.famine_horsemen).toBe('Famine Horsemen - Injured');
    expect(ENEMIES.find((enemy) => enemy.id === 'famine_horsemen')?.nombre).toBe('Famine Horsemen - Injured');
  });

  it('mantiene únicos los jefes de los jinetes y su tema de acto', () => {
    expect(ENEMIES.filter((enemy) => enemy.id === 'famine_horsemen')).toHaveLength(1);
    expect(ENEMIES.filter((enemy) => enemy.id === 'famine_horsemen_rematch')).toHaveLength(1);
    expect(getApocalypseBossTheme('war_horsemen_final')?.id).toBe(2);
    expect(getApocalypseBossTheme('famine_horsemen_rematch')?.id).toBe(3);
    expect(getApocalypseBossTheme('death_horsemen_final')?.id).toBe(4);
    expect(getApocalypseBossTheme('unknown_enemy')).toBeNull();
  });

  it('expone el catálogo de auras de enemigos', () => {
    const aura = getEnemyAura('aura_enfermiza');
    expect(aura).not.toBeNull();
    expect(aura?.name.es).toBe('Aura Enfermiza');
    expect(aura?.name.en).toBe('Sickly Aura');
    expect(getEnemyAuraName('aura_enfermiza', 'es')).toBe('Aura Enfermiza');
    expect(getEnemyAuraDescription('aura_enfermiza', 'es')).toContain('VENENO');
    expect(getEnemyAuraDescription('aura_enfermiza', 'en')).toContain('Poison');
    const imposing = getEnemyAura('aura_imponente');
    expect(imposing).not.toBeNull();
    expect(imposing?.name.es).toBe('Aura Imponente');
    expect(imposing?.name.en).toBe('Imposing Aura');
    expect(getEnemyAuraDescription('aura_imponente', 'es')).toContain('Esbirro más Fuerte');
    expect(getEnemyAuraDescription('aura_imponente', 'en')).toContain('Strongest Minion');
    const debilitated = getEnemyAura('aura_debilitada');
    expect(debilitated).not.toBeNull();
    expect(debilitated?.name.es).toBe('Aura Debilitada');
    expect(debilitated?.name.en).toBe('Debilitating Aura');
    expect(getEnemyAuraDescription('aura_debilitada', 'es')).toContain('manifiesta 1 runa');
    expect(getEnemyAuraDescription('aura_debilitada', 'en')).toContain('manifest 1 Rune');
    expect(getEnemyAurasForCampaign('apocalypse', ['apocalypse_adventures'])).toHaveLength(3);
    expect(getEnemyAurasForCampaign('apocalypse', [])).toHaveLength(0);
    expect(getEnemyAurasForCampaign('core')).toHaveLength(0);
  });

  it('mantiene nombres alternativos distintos para cada tipo', () => {
    for (const id of ['dream_titan', 'hellish_flayer', 'faceless_conjurer', 'shadow_witch', 'skeleton_knight']) {
      const variants = ENEMIES.filter((enemy) => enemy.id === id);
      const standard = variants.find((enemy) => enemy.comportamiento === 'estandar');
      const alternative = variants.find((enemy) => enemy.comportamiento === 'alternativo');
      expect(standard?.nombre, id).toBeTruthy();
      expect(alternative?.nombre, id).toBeTruthy();
      expect(alternative?.nombre, id).not.toBe(standard?.nombre);
    }
    expect(isEnemyLarge({ id: 'dream_titan' })).toBe(true);
  });
});

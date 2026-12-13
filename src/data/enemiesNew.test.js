import { describe, expect, it } from 'vitest';
import { ENEMIES } from '@/data/enemies';
import es from '@/i18n/es.json';
import en from '@/i18n/en.json';

const NAMES = {
  hellscar_dunedancer: 'Surcadora Avernal',
  umbral_condottieri: 'Condotiero Umbraliano',
  mindless_reaver: 'Asaltante Fatuo',
  garothian_marksman: 'Tirador de Garoth',
  garothian_revenant: 'Espectro de Garoth',
  plague_carrier: 'Portador de Peste',
  ravenous_stalker: 'Acechador Voraz',
  unstable_devourer: 'Devorador Inestable',
  ravenous_abomination: 'Abominación Voraz',
  sower_cultist: 'Sectario Sembrador',
  scavenger_com: 'Carroñero',
  commander_golem: 'Comandante Gólem',
  lovers: 'Los Amantes',
  hero_lorennor: 'Héroe Lorennor',
  hero_uldannor: 'Héroe Uldannor',
  black_prince: 'El Príncipe Oscuro',
  fallen_maiden: 'La Doncella Caída',
  undead_king_com: 'El Rey Redivivo',
  radoslaw_radek: 'Radoslaw Radek',
  underworld_flayer: 'Azote del Inframundo',
  grand_betrayer: 'El Gran Traidor',
};

const SCENARIO_IDS = [
  'hellscar_dunedancer', 'umbral_condottieri', 'mindless_reaver',
  'garothian_marksman', 'garothian_revenant', 'plague_carrier',
  'ravenous_stalker',
];

describe('nuevos enemigos de Apocalipsis', () => {
  it('están catalogados con imagen y expansión', () => {
    for (const [id, spanishName] of Object.entries(NAMES)) {
      const variants = ENEMIES.filter((enemy) => enemy.id === id);
      expect(variants, id).toHaveLength(1);
      const [enemy] = variants;
      expect(enemy.expansionId, id).toBe('apocalypse_adventures');
      expect(enemy.imagen, id).toBeTruthy();
      expect(enemy.nombre, id).toBeTruthy();
      expect(es.enemies[id], id).toBe(spanishName);
      expect(en.enemies[id], id).toBe(enemy.nombre);
    }
  });

  it('marca los monstruos de escenario y traduce sus nombres anidados', () => {
    for (const id of SCENARIO_IDS) {
      const enemy = ENEMIES.find((entry) => entry.id === id);
      expect(enemy?.scenario, id).toBe('escenario');
      expect(es.enemies.escenario[id], id).toBe(NAMES[id]);
    }
  });

  it('mantiene fuera del selector los enemigos sin marca de escenario', () => {
    for (const id of Object.keys(NAMES).filter((id) => !SCENARIO_IDS.includes(id))) {
      const enemy = ENEMIES.find((entry) => entry.id === id);
      expect(enemy?.scenario, id).toBeUndefined();
    }
  });

  it('la Abominación Voraz hereda la vida del Devorador Inestable', () => {
    const devourer = ENEMIES.find((enemy) => enemy.id === 'unstable_devourer');
    const abomination = ENEMIES.find((enemy) => enemy.id === 'ravenous_abomination');
    expect(devourer?.vida).toBe(18);
    expect(abomination?.vida).toBe(18);
  });
});

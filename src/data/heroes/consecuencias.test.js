import { describe, expect, it } from 'vitest';
import {
  CONSECUENCIAS,
  getConsecuencia,
  getConsecuenciaLabel,
  getConsecuenciaName,
  getConsecuenciasForCampaign,
} from '@/data/heroes/index';

const EXPECTED = [
  ['humillacion', 'Humillación', 'Humbled'],
  ['inquebrantable', 'Inquebrantable', 'Unbroken'],
  ['maldicion_del_guardian', 'Maldición del guardián', 'Guardian’s Curse'],
  ['sembrando_vientos', 'Sembrando vientos', 'Sowing Winds'],
  ['inflexible', 'Inflexible', 'Adamant'],
  ['acto_repulsivo', 'Un acto repulsivo', 'A Hideous Act'],
  ['trabajo_de_mensajero', 'Trabajo de mensajero', 'A Courier’s Job'],
  ['rompemaldiciones', 'Rompemaldiciones', 'Cursebreaker'],
  ['peticion_de_un_enamorado', 'La petición de un enamorado', 'A Lover’s Request'],
  ['cuentacuentos', 'Cuentacuentos', 'Storyteller'],
  ['heroe_corrupto', 'Héroe corrupto', 'Corrupted Hero'],
  ['relevo', 'Relevo', 'Gentle Dismiss'],
  ['romperreliquias', 'Romperreliquias', 'Relic Breaker'],
  ['amantes_reunidos', 'Amantes reunidos', 'Lovebirds Reunited'],
  ['duo_dinamico', 'Dúo Dinámico', 'Dynamic Duo'],
];

const AWAKENING_EXPECTED = [
  ['recuento_de_gatitos', 'Recuento de Gatitos', 'Counting Kittens'],
  ['al_completo', 'Al completo', 'Full House'],
  ['recompensa_prometida', 'Recompensa prometida', 'Promised Reward'],
  ['libro_antiguo', 'Libro antiguo', 'Ancient Book'],
  ['diario_de_minerva', 'Diario de Minerva', "Minerva's Diary"],
  ['despedida', 'Despedida', 'Farewell'],
  ['destino_del_defensor', "Destino del Defensor", "Defender's Fate"],
  ['reunidos', 'Reunidos', 'Reunited'],
  ['reto_o_trato', 'Reto o trato', 'Threats or Treats'],
  ['companero_de_juergas', 'Compañero de juergas', 'Drinking Pal'],
  ['espectador', 'Espectador', 'Watcher'],
  ['altruista', 'Altruista', 'Selfless'],
  ['egoista', 'Egoísta', 'Selfish'],
  ['desenredado', 'Desenredado', 'Untangled'],
];

describe('consecuencias compartidas', () => {
  it('contiene las 15 consecuencias base con nombres bilingües', () => {
    const base = CONSECUENCIAS.filter((item) => item.campaign === 'core');
    expect(base).toHaveLength(EXPECTED.length);
    expect(new Set(CONSECUENCIAS.map((item) => item.id)).size).toBe(62);

    EXPECTED.forEach(([id, es, en]) => {
      expect(getConsecuencia(id)).toBeTruthy();
      expect(getConsecuenciaName(id, 'es')).toBe(es);
      expect(getConsecuenciaName(id, 'en')).toBe(en);
    });
  });

  it('marca la consecuencia especial de Héroe corrupto', () => {
    expect(getConsecuencia('heroe_corrupto').special).toBe(true);
    expect(CONSECUENCIAS.filter((item) => item.special)).toHaveLength(1);
  });

  it('completa Héroe Corrupto con el nombre del líder', () => {
    expect(getConsecuenciaLabel('heroe_corrupto', 'es', 'Vorn')).toBe('Héroe Corrupto - Vorn');
    expect(getConsecuenciaLabel('heroe_corrupto', 'en', 'Vorn')).toBe('Corrupted Hero - Vorn');
    expect(getConsecuenciaLabel('heroe_corrupto', 'es')).toBe('Héroe corrupto');
    expect(getConsecuenciaLabel('humillacion', 'es', 'Vorn')).toBe('Humillación');
  });

  it('incluye las 14 consecuencias de Despertar', () => {
    expect(CONSECUENCIAS.filter((item) => item.campaign === 'awakenings')).toHaveLength(14);
    AWAKENING_EXPECTED.forEach(([id, es, en]) => {
      expect(getConsecuenciaName(id, 'es')).toBe(es);
      expect(getConsecuenciaName(id, 'en')).toBe(en);
      expect(getConsecuencia(id).expansionId).toBe('apocalypse_awakenings');
    });
  });

  it('expone solo las consecuencias de la campaña y expansiones activas', () => {
    expect(getConsecuenciasForCampaign('core')).toHaveLength(15);
    expect(getConsecuenciasForCampaign()).toHaveLength(15);
    expect(getConsecuenciasForCampaign('awakenings')).toHaveLength(0);
    expect(getConsecuenciasForCampaign('awakenings', ['apocalypse_awakenings'])).toHaveLength(14);
    expect(getConsecuenciasForCampaign('apocalypse')).toHaveLength(0);
    expect(getConsecuenciasForCampaign('apocalypse', ['apocalypse_adventures'])).toHaveLength(33);
  });

  it('incluye las 33 consecuencias de Apocalipsis y sus grupos', () => {
    const apocalypse = CONSECUENCIAS.filter((item) => item.campaign === 'apocalypse');
    expect(apocalypse).toHaveLength(33);
    expect(apocalypse.filter((item) => item.group === 'shared')).toHaveLength(31);
    expect(apocalypse.filter((item) => item.group === 'leader-private')).toHaveLength(1);
    expect(apocalypse.filter((item) => item.group === 'hero-private')).toHaveLength(1);
    expect(getConsecuenciaName('suenos_rotos', 'es')).toBe('Sueños Rotos');
    expect(getConsecuenciaName('suenos_rotos', 'en')).toBe('Shattered Dreams');
    expect(getConsecuenciaName('conde_de_rionegro', 'es')).toBe('El Conde de Rionegro');
    expect(getConsecuencia('honrado').effect.es).toContain('Ataque con Armas');
    expect(getConsecuencia('impostor').effect.en).toContain('Curse Cube');
    expect(getConsecuencia('herida_profunda').group).toBe('leader-private');
    expect(getConsecuencia('mordido').group).toBe('hero-private');
  });
});

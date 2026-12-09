import { describe, expect, it } from 'vitest';
import {
  canUseBaseScenarioCards,
  getScenarioBaseEnemy,
  getScenarioBaseEnemyName,
  getScenarioMonsterName,
  getScenarioMonstersForCampaign,
} from '@/utils/scenarioCampaign';

describe('escenario por campaña', () => {
  it('las cartas base solo se permiten en la campaña Core', () => {
    expect(canUseBaseScenarioCards('core')).toBe(true);
    expect(canUseBaseScenarioCards('awakenings')).toBe(false);
    expect(canUseBaseScenarioCards('apocalypse')).toBe(false);
  });

  it('Core muestra los monstruos de escenario base y no los de Despertar', () => {
    const ids = getScenarioMonstersForCampaign('core').map((enemy) => enemy.id);
    expect(ids).toContain('dark_vampire');
    expect(ids).not.toContain('soul_harvester');
  });

  it('Despertar muestra sus monstruos de escenario y no los base', () => {
    const ids = getScenarioMonstersForCampaign('awakenings').map((enemy) => enemy.id);
    expect(ids).toContain('infamous_striker');
    expect(ids).not.toContain('soul_harvester');
    expect(ids).not.toContain('dark_vampire');
  });

  it('mantiene executioner_scenario2 y excluye executioner_scenario1', () => {
    const ids = getScenarioMonstersForCampaign('core').map((enemy) => enemy.id);
    expect(ids).not.toContain('executioner_scenario1');
    expect(ids).toContain('executioner_scenario2');
  });

  it('resuelve el nombre por id y usa la traducción raíz como respaldo', () => {
    const translations = {
      enemies: {
        executioner_scenario1: 'Aparición Errante',
        executioner_scenario2: 'Verdugo Funesto',
        executioner: 'Verdugo',
      },
    };
    expect(getScenarioMonsterName({ id: 'executioner_scenario1', nombre: 'Executioner' }, translations))
      .toBe('Aparición Errante');
    expect(getScenarioMonsterName({ id: 'executioner_scenario2', nombre: 'Executioner' }, translations))
      .toBe('Verdugo Funesto');
  });

  it('resuelve el monstruo base asociado a cada escenario', () => {
    expect(getScenarioBaseEnemy('executioner_scenario2')?.id).toBe('executioner');
    expect(getScenarioBaseEnemy('nightmare')?.id).toBe('night_stalker');
    expect(getScenarioBaseEnemy('garothian_marksman')?.id).toBe('skeleton_archer');
    expect(getScenarioBaseEnemy('scenario_sin_base')).toBeNull();
  });

  it('traduce el nombre del monstruo base', () => {
    const translations = { enemies: { night_stalker: 'Acechador Nocturno' } };
    expect(getScenarioBaseEnemyName('nightmare', translations)).toBe('Acechador Nocturno');
    expect(getScenarioBaseEnemyName('scenario_sin_base', translations)).toBe('');
  });
});

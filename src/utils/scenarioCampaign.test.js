import { describe, expect, it } from 'vitest';
import {
  canUseBaseScenarioCards,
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

  it('incluye las dos variantes de Executioner y deduplica sus caras', () => {
    const monsters = getScenarioMonstersForCampaign('core');
    const ids = monsters.map((enemy) => enemy.id);
    expect(ids).toContain('executioner_scenario1');
    expect(ids).toContain('executioner_scenario2');
    expect(ids.filter((id) => id === 'executioner_scenario1')).toHaveLength(1);
    expect(monsters.find((enemy) => enemy.id === 'executioner_scenario1')?.cara).toBe('A');
  });

  it('resuelve el nombre por id, no por el nombre genérico de la base', () => {
    const monsters = getScenarioMonstersForCampaign('core');
    const scenario2 = monsters.find((enemy) => enemy.id === 'executioner_scenario2');
    const scenario1 = monsters.find((enemy) => enemy.id === 'executioner_scenario1');
    const translations = {
      enemies: {
        escenario: {
          executioner_scenario1: 'Aparición Errante',
          executioner_scenario2: 'Verdugo Funesto',
          executioner: 'Otro nombre',
        },
      },
    };
    expect(getScenarioMonsterName(scenario1, translations)).toBe('Aparición Errante');
    expect(getScenarioMonsterName(scenario2, translations)).toBe('Verdugo Funesto');
  });
});

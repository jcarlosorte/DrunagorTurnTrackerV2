import { describe, expect, it } from 'vitest';
import { CARTAS_COMANDANTE } from '@/data/cartasEspeciales';
import {
  buildCommanderAttackEntry,
  buildCommanderDeckFromSelection,
  discardCommanderCard,
  drawCommanderCard,
  generateRandomCommanderDeck,
  getCommanderDeckForExpansion,
  isCommanderDeckValid,
  reshuffleCommanderDeck,
} from '@/utils/commanderDeck';

describe('barajas de comandante', () => {
  it('la baraja estándar de cada expansión tiene 10 cartas y respeta color/posición', () => {
    expect(isCommanderDeckValid(getCommanderDeckForExpansion('base'))).toBe(true);
    expect(isCommanderDeckValid(getCommanderDeckForExpansion('apocalypse_awakenings'))).toBe(true);
  });

  it('la baraja aleatoria usa las 10 posiciones sin repetir', () => {
    const deck = generateRandomCommanderDeck(() => 0);
    expect(isCommanderDeckValid(deck)).toBe(true);
    expect(new Set(deck.map((card) => card.id)).size).toBe(10);
  });

  it('la baraja manual solo es válida si tiene las 10 posiciones', () => {
    const standard = getCommanderDeckForExpansion('base');
    const selection = Object.fromEntries(
      standard.map((card) => [`${card.rune}_${card.runePosition}`, card.id]),
    );
    expect(isCommanderDeckValid(buildCommanderDeckFromSelection(selection))).toBe(true);

    const incomplete = { ...selection };
    delete incomplete[`${CARTAS_COMANDANTE[0].rune}_${CARTAS_COMANDANTE[0].runePosition}`];
    expect(isCommanderDeckValid(buildCommanderDeckFromSelection(incomplete))).toBe(false);
  });

  it('roba, baraja y descarta cartas manteniendo el mazo original', () => {
    const deck = getCommanderDeckForExpansion('base');
    const commander = {
      uuid: 'commander-1',
      id: 'arconte',
      nombre: 'Arconte',
      displayName: 'Comandante Arconte',
      categoria: 'comandante',
      commanderDeck: deck.slice(1).map((card) => card.id),
      commanderDeckOrigin: deck.map((card) => card.id),
      commanderDiscard: [],
    };
    const initial = buildCommanderAttackEntry(deck[0], commander, 'attack-initial');
    const placed = [{ enemy: commander }, initial];

    const drawn = drawCommanderCard(placed, commander.uuid, () => 0);
    const afterDraw = drawn.find((entry) => entry.enemy.uuid === commander.uuid).enemy;
    expect(afterDraw.commanderDeck).toHaveLength(8);
    expect(drawn.filter((entry) => entry.enemy.sourceEnemyUUID === commander.uuid)).toHaveLength(2);

    const afterDiscard = discardCommanderCard(drawn, initial.enemy.uuid);
    const discarded = afterDiscard.find((entry) => entry.enemy.uuid === commander.uuid).enemy;
    expect(discarded.commanderDiscard).toContain(deck[0].id);

    const shuffled = reshuffleCommanderDeck(drawn, commander.uuid, 2, () => 0);
    const afterShuffle = shuffled.find((entry) => entry.enemy.uuid === commander.uuid).enemy;
    expect(afterShuffle.commanderDeck).toHaveLength(8);
    expect(afterShuffle.commanderDiscard).toEqual([]);
    expect(shuffled.filter((entry) => entry.enemy.sourceEnemyUUID === commander.uuid)).toHaveLength(2);
  });
});

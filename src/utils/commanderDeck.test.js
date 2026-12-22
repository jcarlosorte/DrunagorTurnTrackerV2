import { describe, expect, it } from 'vitest';
import { CARTAS_COMANDANTE } from '@/data/cartasEspeciales';
import {
  buildCommanderAttackEntry,
  buildCommanderDeckFromSelection,
  discardCommanderCard,
  drawCommanderCard,
  generateRandomCommanderDeck,
  getCommanderSiblingId,
  getCommanderDeckForExpansion,
  isPairedCommanderId,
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

  it('los hermanos comparten el mazo y cada carta pertenece al lado de su posición', () => {
    expect(isPairedCommanderId('hero_lorennor')).toBe(true);
    expect(isPairedCommanderId('hero_uldannor')).toBe(true);
    expect(getCommanderSiblingId('hero_lorennor')).toBe('hero_uldannor');
    expect(getCommanderSiblingId('hero_uldannor')).toBe('hero_lorennor');

    const deck = getCommanderDeckForExpansion('base');
    const deckIds = deck.map((card) => card.id);
    const makeCommander = (id, uuid) => ({
      enemy: {
        uuid,
        id,
        nombre: id,
        displayName: id,
        categoria: 'comandante',
        commanderDeck: [...deckIds],
        commanderDeckOrigin: [...deckIds],
        commanderDiscard: [],
      },
    });
    const initial = [makeCommander('hero_lorennor', 'lore'), makeCommander('hero_uldannor', 'uld')];
    const above = deck.find((card) => card.runePosition === 'arriba');
    const below = deck.find((card) => card.runePosition === 'abajo');
    const randomFor = (placed, cardId) => {
      const remaining = placed.find((entry) => entry.enemy.uuid === 'lore').enemy.commanderDeck;
      const index = remaining.indexOf(cardId);
      return () => (index + 0.5) / remaining.length;
    };

    const afterAbove = drawCommanderCard(initial, 'uld', randomFor(initial, above.id));
    const aboveCard = afterAbove.find((entry) => (
      entry.enemy.tipo === 'especial' && entry.enemy.uuid !== 'lore' && entry.enemy.uuid !== 'uld'
    ));
    expect(aboveCard.enemy.sourceEnemyUUID).toBe('lore');
    expect(afterAbove.find((entry) => entry.enemy.uuid === 'lore').enemy.commanderDeck)
      .toEqual(afterAbove.find((entry) => entry.enemy.uuid === 'uld').enemy.commanderDeck);

    const afterBelow = drawCommanderCard(afterAbove, 'lore', randomFor(afterAbove, below.id));
    const belowCard = afterBelow.find((entry) => (
      entry.enemy.tipo === 'especial'
      && entry.enemy.uuid !== 'lore'
      && entry.enemy.uuid !== 'uld'
      && entry.enemy.sourceEnemyUUID === 'uld'
    ));
    expect(belowCard.enemy.sourceEnemyUUID).toBe('uld');
    expect(afterBelow.find((entry) => entry.enemy.uuid === 'lore').enemy.commanderDeck)
      .toHaveLength(deck.length - 2);

    const discarded = discardCommanderCard(afterBelow, aboveCard.enemy.uuid);
    expect(discarded.find((entry) => entry.enemy.uuid === 'lore').enemy.commanderDiscard)
      .toContain(above.id);
    expect(discarded.find((entry) => entry.enemy.uuid === 'uld').enemy.commanderDiscard)
      .toContain(above.id);

    const reshuffled = reshuffleCommanderDeck(discarded, 'uld', 1, () => 0);
    expect(reshuffled.find((entry) => entry.enemy.uuid === 'lore').enemy.commanderDiscard).toEqual([]);
    expect(reshuffled.find((entry) => entry.enemy.uuid === 'uld').enemy.commanderDeck)
      .toHaveLength(deck.length - 1);
    expect(reshuffled.filter((entry) => (
      entry.enemy.tipo === 'especial' && (entry.enemy.uuid !== 'lore' && entry.enemy.uuid !== 'uld')
    ))).toHaveLength(1);
  });
});

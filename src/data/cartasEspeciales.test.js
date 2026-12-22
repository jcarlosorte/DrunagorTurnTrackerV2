import { describe, expect, it } from 'vitest';
import { CARTAS_COMANDANTE, CARTAS_JEFE, CARTAS_OVERLORD, getOverlordDeck } from '@/data/cartasEspeciales';
import es from '@/i18n/es.json';
import en from '@/i18n/en.json';

describe('cartas de comandante', () => {
  it('las 10 cartas base pertenecen al juego base', () => {
    const base = CARTAS_COMANDANTE.filter((carta) => carta.expansionId === 'base');
    expect(base).toHaveLength(10);
  });

  it('incluye las 10 cartas de Despertar', () => {
    const awakenings = CARTAS_COMANDANTE.filter(
      (carta) => carta.expansionId === 'apocalypse_awakenings',
    );
    expect(awakenings.map((carta) => carta.id)).toEqual([
      'cmd_11', 'cmd_12', 'cmd_13', 'cmd_14', 'cmd_15',
      'cmd_16', 'cmd_17', 'cmd_18', 'cmd_19', 'cmd_20',
    ]);
    expect(awakenings.find((carta) => carta.id === 'cmd_12')?.rune).toBe('azul');
  });
});

describe('cartas de Señor Supremo', () => {
  it('incluye las 10 cartas de las Hermanas Fatídicas', () => {
    const ids = CARTAS_OVERLORD.map((carta) => carta.id);
    for (let i = 11; i <= 20; i += 1) {
      expect(ids).toContain(`over_${i}`);
    }
  });

  it('cada Señor Supremo usa su propia baraja', () => {
    expect(getOverlordDeck('fallen_sisters').map((carta) => carta.id))
      .toEqual(Array.from({ length: 10 }, (_, index) => `over_${index + 11}`));
    expect(getOverlordDeck('demon_lord').map((carta) => carta.id))
      .toEqual(Array.from({ length: 10 }, (_, index) => `over_${index + 1}`));
  });

  it('mantiene las runas y posiciones indicadas', () => {
    expect(CARTAS_OVERLORD.find((carta) => carta.id === 'over_11'))
      .toMatchObject({ rune: 'rojo', runePosition: 'arriba' });
    expect(CARTAS_OVERLORD.find((carta) => carta.id === 'over_15'))
      .toMatchObject({ rune: 'azul', runePosition: 'abajo' });
    expect(CARTAS_OVERLORD.find((carta) => carta.id === 'over_20'))
      .toMatchObject({ rune: 'naranja', runePosition: 'arriba' });
  });
});

describe('cartas del Cosechador de Almas', () => {
  it('incluye las cinco cartas del jefe con sus runas y posiciones', () => {
    const deck = CARTAS_JEFE.filter((carta) => carta.idJefe === 'soul_harvester_boss');
    expect(deck.map((carta) => carta.id)).toEqual([
      'boss_21', 'boss_22', 'boss_23', 'boss_24', 'boss_25',
    ]);
    expect(deck.map((carta) => `${carta.rune}-${carta.runePosition}`)).toEqual([
      'naranja-abajo',
      'rojo-abajo',
      'verde-arriba',
      'gris-abajo',
      'azul-abajo',
    ]);
    expect(deck.find((carta) => carta.id === 'boss_22')?.invoca).toBe('fallen_woodcutter');
  });
});

describe('cartas del Rey Avivado', () => {
  it('incluye cinco cartas de anverso y los reversos de las dos cartas dobles', () => {
    const deck = CARTAS_JEFE.filter((carta) => carta.idJefe === 'wakened_king_boss');
    const fronts = deck.filter((carta) => !carta.cara || carta.cara === 'A');
    expect(fronts.map((carta) => carta.id)).toEqual([
      'boss_26', 'boss_27', 'boss_28', 'boss_29', 'boss_30',
    ]);
    expect(deck.filter((carta) => carta.cara === 'B').map((carta) => carta.id))
      .toEqual(['boss_26', 'boss_27']);
  });

  it('atribuye la activación de condiciones al Rey Avivado', () => {
    expect(es.cartas_ataque.capacidad.boss_29).toContain('condición que afecte al Rey Avivado');
    expect(es.cartas_ataque.capacidad.boss_29).not.toContain('condición que afecte al Cosechador de Almas');
    expect(en.cartas_ataque.capacidad.boss_29).toContain('condition affecting the Awakened King');
    expect(en.cartas_ataque.capacidad.boss_29).not.toContain('condition affecting the Soul Harvester');
  });
});

describe('cartas del Jinete de la Plaga', () => {
  it('incluye las cinco cartas con sus runas y posiciones', () => {
    const deck = CARTAS_JEFE.filter((carta) => carta.idJefe === 'plague_horsemen');
    expect(deck.map((carta) => carta.id)).toEqual([
      'boss_31', 'boss_32', 'boss_33', 'boss_34', 'boss_35',
    ]);
    expect(deck.map((carta) => `${carta.rune}-${carta.runePosition}`)).toEqual([
      'gris-abajo',
      'naranja-abajo',
      'rojo-arriba',
      'azul-abajo',
      'verde-arriba',
    ]);
  });

  it('usa la carta de fondo propia y traduce sus cinco acciones', () => {
    const deck = CARTAS_JEFE.filter((carta) => carta.idJefe === 'plague_horsemen');
    for (const carta of deck) {
      expect(es.cartas_ataque.capacidad[carta.id]).toBeTruthy();
      expect(en.cartas_ataque.capacidad[carta.id]).toBeTruthy();
    }
    expect(es.cartas_ataque.capacidad.boss_35).toContain('{X}');
    expect(en.cartas_ataque.capacidad.boss_35).toContain('{X}');
    expect(en.cartas_ataque.nombre.boss_34).toBe('LAY / CLAIM');
  });

  it('hace que Enlazar/Desenlazar resuelva los estados del jefe en su turno', () => {
    const card = CARTAS_JEFE.find((carta) => carta.id === 'boss_34');
    expect(card.lista_capacidad).toContain('CONDICIONES');
  });
});

describe('cartas del Jinete de la Guerra', () => {
  it('incluye las cinco cartas con sus runas y posiciones', () => {
    const deck = CARTAS_JEFE.filter((carta) => carta.idJefe === 'war_horsemen');
    expect(deck.map((carta) => carta.id)).toEqual([
      'boss_36', 'boss_37', 'boss_38', 'boss_39', 'boss_40',
    ]);
    expect(deck.map((carta) => `${carta.rune}-${carta.runePosition}`)).toEqual([
      'azul-arriba',
      'naranja-arriba',
      'gris-arriba',
      'rojo-abajo',
      'verde-abajo',
    ]);
  });

  it('traduce sus cinco acciones y calcula los valores X', () => {
    const deck = CARTAS_JEFE.filter((carta) => carta.idJefe === 'war_horsemen');
    for (const carta of deck) {
      expect(es.cartas_ataque.nombre[carta.id]).toBeTruthy();
      expect(en.cartas_ataque.nombre[carta.id]).toBeTruthy();
      expect(es.cartas_ataque.capacidad[carta.id]).toBeTruthy();
      expect(en.cartas_ataque.capacidad[carta.id]).toBeTruthy();
    }
    expect(es.cartas_ataque.capacidad.boss_37).toContain('{X+2}');
    expect(es.cartas_ataque.capacidad.boss_38).toContain('{X+3}');
    expect(es.cartas_ataque.capacidad.boss_39).toContain('{X_HALF}');
    expect(es.cartas_ataque.capacidad.boss_40).toContain('{X+2}');
    expect(en.cartas_ataque.nombre.boss_36).toBe('MYSTIC KNOT');
  });

  it('reutiliza las acciones de nodo y la invocación de Espectros', () => {
    expect(CARTAS_JEFE.find((carta) => carta.id === 'boss_36')?.lista_capacidad)
      .toContain('CONDICIONES');
    expect(CARTAS_JEFE.find((carta) => carta.id === 'boss_39')?.lista_capacidad)
      .toContain('garothian_revenant');
  });
});

describe('cartas del Jinete del Hambre', () => {
  it('incluye las cinco cartas con sus runas y posiciones', () => {
    const deck = CARTAS_JEFE.filter((carta) => carta.idJefe === 'famine_horsemen');
    expect(deck.map((carta) => carta.id)).toEqual([
      'boss_41', 'boss_42', 'boss_43', 'boss_44', 'boss_45',
    ]);
    expect(deck.map((carta) => `${carta.rune}-${carta.runePosition}`)).toEqual([
      'gris-abajo',
      'rojo-arriba',
      'azul-abajo',
      'verde-arriba',
      'naranja-abajo',
    ]);
  });

  it('traduce sus cinco acciones y usa los valores X del Hambre', () => {
    const deck = CARTAS_JEFE.filter((carta) => carta.idJefe === 'famine_horsemen');
    for (const carta of deck) {
      expect(es.cartas_ataque.nombre[carta.id]).toBeTruthy();
      expect(en.cartas_ataque.nombre[carta.id]).toBeTruthy();
      expect(es.cartas_ataque.capacidad[carta.id]).toBeTruthy();
      expect(en.cartas_ataque.capacidad[carta.id]).toBeTruthy();
    }
    expect(es.cartas_ataque.capacidad.boss_41).toContain('{X+4}');
    expect(es.cartas_ataque.capacidad.boss_42).toContain('{X_HALF_UP}');
    expect(es.cartas_ataque.capacidad.boss_43).toContain('{X+4}');
    expect(en.cartas_ataque.capacidad.boss_45).toContain('{X}');
    expect(en.cartas_ataque.nombre.boss_42).toBe('EVIL EYE');
  });

  it('marca Absorber en Subyugación y Carga Torrencial y resuelve Matar de Hambre', () => {
    const deck = CARTAS_JEFE.filter((carta) => carta.idJefe === 'famine_horsemen');
    expect(deck.find((carta) => carta.id === 'boss_41')?.lista_capacidad).toContain('ABSORBE');
    expect(deck.find((carta) => carta.id === 'boss_43')?.lista_capacidad).toContain('ABSORBE');
    const matar = deck.find((carta) => carta.id === 'boss_45');
    expect(matar?.lista_capacidad).toContain('CONDICIONES');
    expect(matar?.lista_capacidad).toContain('RECUPERA_2_RECURSO_DESCARTADO');
  });
});

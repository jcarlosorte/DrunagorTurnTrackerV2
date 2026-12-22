import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { FICHAS } from '@/data/fichas';
import { isPlainObject, readJsonStorage, writeJsonStorage } from '@/utils/storage';
import { appendGameLog } from '@/utils/gameLog';
import { useLanguage } from '@/context/LanguageContext';
import { useTracker } from '@/context/TrackerContext';
import { ALDEANO, ERRANTES, SORPRESA } from '@/data/cartasEspeciales';
import { createId } from '@/utils/id';
import { appendGenerationPoint } from '@/utils/generationPoints';
import { appNotify } from '@/utils/appDialogs';
import { ERRADEN_CARDS, CORRUPT_SHIP_CARDS, SWAN_SHIP_CARDS } from '@/data/eventosEspeciales';
import { createFlickeringBoarDeck, drawFlickeringBoarCard, emptyFlickeringBoarDeck, resetFlickeringBoarDeckState, shuffleFlickeringBoarDeck } from '@/utils/flickeringBoarDeck';
import { createPolymorphMonsterDeck, drawPolymorphMonsterCard, normalizePolymorphMonsterDeck, resetPolymorphMonsterDeckState, shufflePolymorphMonsterDeck } from '@/utils/polymorphMonsterDeck';
import { SIEGE_CARD_IDS } from '@/data/siegeOfEveredge';
import { PALE_DEATH_CARD_COUNT } from '@/data/paleDeath';
import { GIL_GAROTH_CARD_COUNT } from '@/data/gilGaroth';
import { barredDoorMaxHealth } from '@/data/barredDoor';

const GameContext = createContext();
const defaultRunes = { rojo: 0, azul: 0, verde: 0, naranja: 0, gris: 0 };
const defaultDiscardedTiles = { rojo: [], azul: [], verde: [], naranja: [], gris: [] };
const createInitialTiles = () => FICHAS.map((f) => ({ ...f, uuid: createId() }));
const createEmptyGilGaroth = () => ({ active: false, deck: [], current: null, pnjs: [] });
const CALL_TO_ARMS_PNJ_KINDS = ['surcadora', 'condotiero'];
const createEmptyCallToArms = () => ({ active: false, pnjs: [] });
const createEmptyUnawareMonsters = () => ({ active: false, face: 'unaware', takeDown: false });
const createEmptySharedLifeline = () => ({ active: false, enemyUuids: [] });
const createEmptyFamineHorseman = () => ({ evasiveManeuvers: 0 });
const CAMP_LIMIT = 30;

const normalizeCamp = (raw) => (
  Array.isArray(raw)
    ? raw.filter((item) => typeof item === 'string' && item.trim()).slice(0, CAMP_LIMIT).map((item) => item.slice(0, 60))
    : []
);

export const GameProvider = ({ children }) => {
  const persisted = readJsonStorage('gameState', {}, isPlainObject);
  const [runes, setRunes] = useState(() => ({ ...defaultRunes, ...(persisted.runes || {}) }));
  const [discardedTiles, setDiscardedTiles] = useState(() => ({ ...defaultDiscardedTiles, ...(persisted.discardedTiles || {}) }));
  const [pilaDeRunas, setPilaDeRunas] = useState(() => persisted.pilaDeRunas || []);
  const [pilas, setPilas] = useState(() => persisted.pilas || []);
  const [pilasConcentrada, setPilasConcentrada] = useState(() => persisted.pilasConcentrada || []);
  const [nodosOscuridad, setNodosOscuridad] = useState(() => persisted.nodosOscuridad || []);
  const [contadorPilas, setContadorPilas] = useState(() => persisted.contadorPilas || 1);
  const [contadorPilasConcentradas, setContadorPilasConcentradas] = useState(() => persisted.contadorPilasConcentradas || 1);
  const [contadorNodosOscuridad, setContadorNodosOscuridad] = useState(() => persisted.contadorNodosOscuridad || 1);
  const [availableTiles, setAvailableTiles] = useState(() => persisted.availableTiles || createInitialTiles());
  const [usedTiles, setUsedTiles] = useState(() => persisted.usedTiles || []);
  const [scenarioMonster, setScenarioMonster] = useState(() => persisted.scenarioMonster || null);
  const [spawnPoints, setSpawnPoints] = useState(() => persisted.spawnPoints || []);
  const [generationPoints, setGenerationPoints] = useState(() => (
    persisted.generationPoints || []
  ));
  const [magicCannons, setMagicCannons] = useState(() => persisted.magicCannons || []);
  const [controlPoints, setControlPoints] = useState(() => persisted.controlPoints || []);
  const [runeKeys, setRuneKeys] = useState(() => persisted.runeKeys || []);
  const [rescue, setRescue] = useState(() => persisted.rescue || []);
  const [aldeanos, setAldeanos] = useState(() => persisted.aldeanos || []);
  const [aldeanosRescatados, setAldeanosRescatados] = useState(() => persisted.aldeanosRescatados || 0);
  const [aldeanoDeck, setAldeanoDeck] = useState(() => persisted.aldeanoDeck || []);
  const [errantesDeck, setErrantesDeck] = useState(() => persisted.errantesDeck || []);
  const [codigosPilas, setCodigosPilas] = useState(() => persisted.codigosPilas || {});
  const [campamento, setCampamento] = useState(() => normalizeCamp(persisted.campamento));
  const [tileWarning, setTileWarning] = useState(null);
  const [tileToasts, setTileToasts] = useState([]);
  const [rompenodoNotice, setRompenodoNotice] = useState(null);
  const [terribleCannonNotice, setTerribleCannonNotice] = useState(null);
  const [erradenEvent, setErradenEvent] = useState(() => (
    persisted.erradenEvent || { active: false, deck: [], discarded: [] }
  ));
  const [sorpresaEvent, setSorpresaEvent] = useState(() => (
    persisted.sorpresaEvent || { active: false, deck: [], discarded: [] }
  ));
  const [corruptShipEvent, setCorruptShipEvent] = useState(() => (
    persisted.corruptShipEvent || { active: false, deck: [], discarded: [] }
  ));
  const [swanShipEvent, setSwanShipEvent] = useState(() => (
    persisted.swanShipEvent || { active: false, deck: [], discarded: [] }
  ));
  const [flickeringBoarDeck, setFlickeringBoarDeck] = useState(() => (
    persisted.flickeringBoarDeck || emptyFlickeringBoarDeck()
  ));
  const [siegeEvent, setSiegeEvent] = useState(() => (
    persisted.siegeEvent || { active: false, deck: [], discarded: [], current: null }
  ));
  const siegeEventRef = useRef(siegeEvent);
  siegeEventRef.current = siegeEvent;
  const [paleDeathEvent, setPaleDeathEvent] = useState(() => (
    persisted.paleDeathEvent || { active: false, deck: [], current: null }
  ));
  const paleDeathEventRef = useRef(paleDeathEvent);
  paleDeathEventRef.current = paleDeathEvent;
  const [gilGaroth, setGilGaroth] = useState(() => {
    const saved = persisted.gilGaroth;
    if (!saved?.active) return createEmptyGilGaroth();
    return {
      active: true,
      deck: Array.isArray(saved.deck)
        ? saved.deck.filter((number) => Number.isInteger(number) && number >= 1 && number <= GIL_GAROTH_CARD_COUNT)
        : [],
      current: Number.isInteger(saved.current) ? saved.current : null,
      pnjs: Array.isArray(saved.pnjs)
        ? saved.pnjs
          .filter((pnj) => pnj && ['surcadora', 'condotiero'].includes(pnj.kind) && typeof pnj.color === 'string')
          .map((pnj) => ({ id: pnj.id || createId(), kind: pnj.kind, color: pnj.color }))
        : [],
    };
  });
  const gilGarothRef = useRef(gilGaroth);
  gilGarothRef.current = gilGaroth;
  const [callToArms, setCallToArms] = useState(() => {
    const saved = persisted.callToArms;
    if (!saved?.active) return createEmptyCallToArms();
    return {
      active: true,
      pnjs: Array.isArray(saved.pnjs)
        ? saved.pnjs
          .filter((pnj) => pnj && CALL_TO_ARMS_PNJ_KINDS.includes(pnj.kind))
          .map((pnj) => ({ id: pnj.id || createId(), kind: pnj.kind }))
        : [],
    };
  });
  const callToArmsRef = useRef(callToArms);
  callToArmsRef.current = callToArms;
  const [unawareMonsters, setUnawareMonsters] = useState(() => {
    const saved = persisted.unawareMonsters;
    if (!saved?.active) return createEmptyUnawareMonsters();
    return {
      active: true,
      face: saved.face === 'aware' ? 'aware' : 'unaware',
      takeDown: Boolean(saved.takeDown),
    };
  });
  const unawareMonstersRef = useRef(unawareMonsters);
  unawareMonstersRef.current = unawareMonsters;
  const [polymorphDeckMechanicActive, setPolymorphDeckMechanicActive] = useState(Boolean(persisted.polymorphDeckMechanicActive));
  const [polymorphMonsterDeck, setPolymorphMonsterDeck] = useState(() => normalizePolymorphMonsterDeck(persisted.polymorphMonsterDeck));
  const polymorphMonsterDeckRef = useRef(polymorphMonsterDeck);
  polymorphMonsterDeckRef.current = polymorphMonsterDeck;
  const [sharedLifeline, setSharedLifeline] = useState(() => {
    const saved = persisted.sharedLifeline;
    if (!saved?.active) return createEmptySharedLifeline();
    return {
      active: true,
      enemyUuids: Array.isArray(saved.enemyUuids)
        ? [...new Set(saved.enemyUuids.filter((uuid) => typeof uuid === 'string' && uuid))]
        : [],
    };
  });
  const sharedLifelineRef = useRef(sharedLifeline);
  sharedLifelineRef.current = sharedLifeline;
  const [famineHorseman, setFamineHorseman] = useState(() => {
    const saved = persisted.famineHorseman;
    return {
      evasiveManeuvers: Math.max(0, Number(saved?.evasiveManeuvers) || 0),
    };
  });
  const [visionClaraActive, setVisionClaraActive] = useState(Boolean(persisted.visionClaraActive));
  const [eternalDarknessActive, setEternalDarknessActive] = useState(Boolean(persisted.eternalDarknessActive));
  const [deathCloudActive, setDeathCloudActive] = useState(Boolean(persisted.deathCloudActive));
  const [bodyBlockActive, setBodyBlockActive] = useState(Boolean(persisted.bodyBlockActive));
  const [barredDoor, setBarredDoor] = useState(() => (
    persisted.barredDoor?.active
      ? persisted.barredDoor
      : { active: false, health: 0, maxHealth: 0 }
  ));
  const [terribleCannons, setTerribleCannons] = useState(() => (
    persisted.terribleCannons || [
      { id: 'terrible_1', time: 0 },
      { id: 'terrible_2', time: 0 },
    ]
  ));

  const { translations } = useLanguage();
  const ti = translations.trackerInit || {};
  const decksInitialized = useRef(false);
  const { trackerData } = useTracker();
  const selectedHeroes = trackerData.heroes;
  const numHeroes = selectedHeroes.length;

  useEffect(() => {
    writeJsonStorage('gameState', {
      runes,
      discardedTiles,
      pilaDeRunas,
      pilas,
      pilasConcentrada,
      nodosOscuridad,
      contadorPilas,
      contadorPilasConcentradas,
      contadorNodosOscuridad,
      availableTiles,
      usedTiles,
      scenarioMonster,
      spawnPoints,
      generationPoints,
      magicCannons,
      controlPoints,
      runeKeys,
      rescue,
      aldeanos,
      aldeanosRescatados,
      aldeanoDeck,
      errantesDeck,
      codigosPilas,
      campamento,
      erradenEvent,
      sorpresaEvent,
      corruptShipEvent,
      swanShipEvent,
      flickeringBoarDeck,
      siegeEvent,
      paleDeathEvent,
      gilGaroth,
      callToArms,
      unawareMonsters,
      polymorphDeckMechanicActive,
      polymorphMonsterDeck,
      sharedLifeline,
      famineHorseman,
      visionClaraActive,
      eternalDarknessActive,
      deathCloudActive,
      bodyBlockActive,
      barredDoor,
      terribleCannons,
    });
  }, [
    runes, discardedTiles, pilaDeRunas, pilas, pilasConcentrada,
    nodosOscuridad, contadorPilas, contadorPilasConcentradas, contadorNodosOscuridad, availableTiles, usedTiles,
    scenarioMonster, spawnPoints, generationPoints, magicCannons, controlPoints, runeKeys, rescue,
    aldeanos, aldeanosRescatados,
    aldeanoDeck, errantesDeck, codigosPilas, campamento, erradenEvent,
    sorpresaEvent,
    corruptShipEvent, swanShipEvent, flickeringBoarDeck, siegeEvent, paleDeathEvent, gilGaroth, callToArms,
    unawareMonsters, polymorphDeckMechanicActive, polymorphMonsterDeck, sharedLifeline,
    famineHorseman,
    visionClaraActive, eternalDarknessActive, deathCloudActive, bodyBlockActive, barredDoor, terribleCannons,
  ]);

  const handleCodigoChange = (pilaId, nuevoCodigo) => {
    setCodigosPilas(prev => ({
      ...prev,
      [pilaId]: nuevoCodigo.slice(0, 5)
    }));
  };
  
  const addRune = (color) => {
    
    setRunes(prev => ({
      ...prev,
      [color]: prev[color] + 1
    }));
  };

  const removeRune = (color) => {
    // Buscar una ficha usada del color indicado
    const index = usedTiles.findIndex(tile => tile.runa === color);
    if (index === -1) return null; // No hay ficha del color
  
    const removed = usedTiles[index];
  
    // Eliminarla del array
    setUsedTiles(prev => prev.filter((_, i) => i !== index));
  
    // Reducir el contador
    setRunes(prev => ({
      ...prev,
      [color]: Math.max(prev[color] - 1, 0)
    }));
  
    return removed; // Devolvemos la ficha real para el toast
  };

  const getRuneCount = (color) => runes[color] || 0;

  const returnRunesToBag = (colors = []) => {
    const selectedColors = new Set(colors);
    if (selectedColors.size === 0) return 0;
    const returned = usedTiles.filter((tile) => selectedColors.has(tile.runa));
    if (returned.length === 0) return 0;
    setUsedTiles((prev) => prev.filter((tile) => !selectedColors.has(tile.runa)));
    setAvailableTiles((prev) => [...prev, ...returned]);
    setRunes((prev) => {
      const next = { ...prev };
      selectedColors.forEach((color) => {
        const remaining = usedTiles.filter((tile) => tile.runa === color).length
          - returned.filter((tile) => tile.runa === color).length;
        next[color] = Math.max(0, remaining);
      });
      return next;
    });
    return returned.length;
  };

  const clearRunes = () => {
    setRunes({ rojo: 0, azul: 0, verde: 0, naranja: 0, gris: 0 });
  };

  const addRunesCascade = (n) => {
    const colores = ['naranja', 'verde', 'azul', 'rojo', 'gris'];
    let avail = [...availableTiles];
    let used = [...usedTiles];
    let runesCopy = { ...runes };
  
    colores.forEach(color => {
      for (let i = 0; i < n; i++) {
        const candidates = avail.filter(t => t.runa === color);
        if (candidates.length === 0) break;
  
        const random = candidates[Math.floor(Math.random() * candidates.length)];
  
        // quitar de avail y añadir a used
        avail = avail.filter(t => t.uuid !== random.uuid);
        used.push(random);
  
        // incrementar contador en el track
        runesCopy[color] = (runesCopy[color] || 0) + 1;

      }
    });
  
    // Aplicamos cambios UNA vez
    setAvailableTiles(avail);
    setUsedTiles(used);
    setRunes(runesCopy);
  
    // Opcional: mostrar toasts
    // drawnForToast.forEach(tile => showTileToast(tile, 'show'));
  };
  
    
  const restoreRunesFromSequence = (sequence = [], randomize = false) => {
    const colors = ['naranja', 'verde', 'azul', 'rojo', 'gris'];
    let available = createInitialTiles();
    const used = [];
    const restored = { rojo: 0, azul: 0, verde: 0, naranja: 0, gris: 0 };
    const requested = sequence.filter((color) => colors.includes(color));

    for (let index = 0; index < requested.length; index += 1) {
      const candidates = randomize
        ? available
        : available.filter((tile) => tile.runa === requested[index]);
      if (candidates.length === 0) break;
      const tile = candidates[Math.floor(Math.random() * candidates.length)];
      available = available.filter((entry) => entry.uuid !== tile.uuid);
      used.push(tile);
      restored[tile.runa] = (restored[tile.runa] || 0) + 1;
    }

    setAvailableTiles(available);
    setUsedTiles(used);
    setRunes(restored);
  };

  const drawTileByColor = (color) => {
    const candidates = availableTiles.filter(t => t.runa === color);
    if (candidates.length === 0) return null;
  
    const random = candidates[Math.floor(Math.random() * candidates.length)];
    setAvailableTiles(prev => prev.filter(t => t.uuid !== random.uuid));
    setUsedTiles(prev => [...prev, random]);
  
    addRune(color);
    return random;
  };

  const drawTilePreviewByColor = (color) => {
    const candidates = availableTiles.filter(t => t.runa === color);
    if (candidates.length === 0) return null;
    return candidates[Math.floor(Math.random() * candidates.length)];
  };
  
  const drawMultipleTiles = (count) => {
    const available = [...availableTiles];
     if (available.length < count) {
      setTileWarning(`(${ti.aviso3}) (${available.length} / ${count})`);
      return null;
    }
  
    const selected = [];
  
    for (let i = 0; i < count; i++) {
      const randomIndex = Math.floor(Math.random() * available.length);
      const tile = available.splice(randomIndex, 1)[0];
      selected.push(tile);
      addRune(tile.runa);
    }
  
    setAvailableTiles(available);
    setUsedTiles(prev => [...prev, ...selected]);
  
    return selected;
  };


  const resetTiles = () => {

    setAvailableTiles(createInitialTiles());
    setUsedTiles([]);
    setPilaDeRunas([]);
    setDiscardedTiles({
      rojo: [],
      azul: [],
      verde: [],
      naranja: [],
      gris: [],
    });
    setPilas([]);
    setPilasConcentrada([]);
    setNodosOscuridad([]);
    setContadorPilas(1);
    setContadorPilasConcentradas(1);
    setContadorNodosOscuridad(1);
    setErradenEvent({ active: false, deck: [], discarded: [] });
    setSorpresaEvent({ active: false, deck: [], discarded: [] });
    setCorruptShipEvent({ active: false, deck: [], discarded: [] });
    setSwanShipEvent({ active: false, deck: [], discarded: [] });
    setFlickeringBoarDeck(emptyFlickeringBoarDeck());
    setSiegeEvent({ active: false, deck: [], discarded: [], current: null });
    setPaleDeathEvent({ active: false, deck: [], current: null });
    setGilGaroth(createEmptyGilGaroth());
    setCallToArms(createEmptyCallToArms());
    setUnawareMonsters(createEmptyUnawareMonsters());
    unawareMonstersRef.current = createEmptyUnawareMonsters();
    setPolymorphDeckMechanicActive(false);
    const freshPolymorphDeck = createPolymorphMonsterDeck();
    polymorphMonsterDeckRef.current = freshPolymorphDeck;
    setPolymorphMonsterDeck(freshPolymorphDeck);
    setSharedLifeline(createEmptySharedLifeline());
    sharedLifelineRef.current = createEmptySharedLifeline();
    setFamineHorseman(createEmptyFamineHorseman());
    setVisionClaraActive(false);
    setEternalDarknessActive(false);
    setDeathCloudActive(false);
    setBodyBlockActive(false);
    setBarredDoor({ active: false, health: 0, maxHealth: 0 });
    setTerribleCannons([{ id: 'terrible_1', time: 0 }, { id: 'terrible_2', time: 0 }]);
    setCodigosPilas({});
    setTileToasts([]);
    setTileWarning(null);
    setScenarioMonster(null);
    setSpawnPoints([]);
    setGenerationPoints([]);
    setMagicCannons([]);
    setControlPoints([]);
    setRuneKeys([]);
    setRescue([]);
    setAldeanos([]);
    setAldeanosRescatados(0);
    setAldeanoDeck([]);
    setErrantesDeck([]);
    decksInitialized.current = false;
    clearRunes();
  };

  const resetNodeMechanics = () => {
    setPilas([]);
    setPilasConcentrada([]);
    setNodosOscuridad([]);
    setContadorPilas(1);
    setContadorPilasConcentradas(1);
    setContadorNodosOscuridad(1);
    setCodigosPilas({});
    setSpawnPoints([]);
    setGenerationPoints([]);
    setMagicCannons([]);
    setControlPoints([]);
    setRuneKeys([]);
    setRescue([]);
    setRompenodoNotice(null);
  };

  const discardTileByColor = (color) => {
    const candidates = availableTiles.filter(t => t.runa === color);
    if (candidates.length === 0) return null;
  
    const random = candidates[Math.floor(Math.random() * candidates.length)];
    setAvailableTiles(prev => prev.filter(t => t.uuid !== random.uuid));
    setDiscardedTiles(prev => ({
      ...prev,
      [color]: [...prev[color], random]
    }));
    return random;
  };

  const discardTileRandom = () => {
    if (availableTiles.length === 0) return null;
    const randomIndex = Math.floor(Math.random() * availableTiles.length);
    const tile = availableTiles[randomIndex];
  
    setAvailableTiles(prev => prev.filter(t => t.uuid !== tile.uuid));
    setDiscardedTiles(prev => ({
      ...prev,
      [tile.runa]: [...prev[tile.runa], tile]
    }));
    return tile;
  };

  const restoreDiscardedTile = (color) => {
    const pile = discardedTiles[color];
    if (pile.length === 0) return null;
  
    const restored = pile[pile.length - 1];
    setDiscardedTiles(prev => ({
      ...prev,
      [color]: prev[color].slice(0, -1)
    }));
    setAvailableTiles(prev => [...prev, restored]);
    return restored;
  };

  const shuffle = (array) => [...array].sort(() => Math.random() - 0.5);

  const addNewPila = () => {
    const coloresAleatorios = shuffle(['rojo', 'azul', 'verde', 'naranja', 'gris']);
    let remaining = [...availableTiles];
    const nuevaPila = [];

    for (const color of coloresAleatorios) {
      const candidates = remaining.filter((tile) => tile.runa === color);
      if (candidates.length === 0) return null; // No state was changed: atomic rollback.
      const tile = candidates[Math.floor(Math.random() * candidates.length)];
      nuevaPila.push(tile);
      remaining = remaining.filter((item) => item.uuid !== tile.uuid);
    }

    const nueva = {
      id: createId(),
      tiles: nuevaPila,
      estado: 'reserva',
      numPila: contadorPilas
    };
    setAvailableTiles(remaining);
    setDiscardedTiles((prev) => {
      const next = { ...prev };
      nuevaPila.forEach((tile) => {
        next[tile.runa] = [...(next[tile.runa] || []), tile];
      });
      return next;
    });
    setPilas(prev => [...prev, nueva]);
    setContadorPilas(prev => prev + 1);
    return nueva;
  };

  const removeTileFromPila = (pilaId) => {
    const pilaActual = pilas.find(p => p.id === pilaId);
    if (!pilaActual || pilaActual.tiles.length === 0) return null;
  
    // 🧮 Calcular cuántas eliminar
    const numEliminar = Math.max(0, 6 - numHeroes);
    if (numEliminar === 0) return null;
  
    // ✂️ Tomamos las primeras N (o todas si hay menos)
    const tilesAEliminar = pilaActual.tiles.slice(0, numEliminar);
    const resto = pilaActual.tiles.slice(numEliminar);
  
    // ♻️ Devolver las fichas a la base
    setAvailableTiles(prev => [...prev, ...tilesAEliminar]);
  
    // 🔄 Actualizar las pilas (eliminar si queda vacía)
    setPilas(prev =>
      prev
        .map(p => {
          if (p.id !== pilaId) return p;
          return resto.length === 0 ? null : { ...p, tiles: resto };
        })
        .filter(Boolean)
    );
  
    // 📤 Devolver las tiles eliminadas para mostrar toasts o logs
    return tilesAEliminar;
  };

  const placeTilesFromPilaToTrack = (pilaId) => {
    const pilaActual = pilas.find(p => p.id === pilaId);
    if (!pilaActual || !Array.isArray(pilaActual.tiles) || pilaActual.tiles.length === 0) return [];

    // Copia de las tiles que vamos a colocar
    const tilesRestantes = [...pilaActual.tiles];

    // 1) Añadirlas a usedTiles (las ponemos en el track)
    setUsedTiles(prev => [...prev, ...tilesRestantes]);

    // 2) Actualizar contadores de runas de forma global (sumar por color)
    const increments = tilesRestantes.reduce((acc, t) => {
      acc[t.runa] = (acc[t.runa] || 0) + 1;
      return acc;
    }, {});
    if (Object.keys(increments).length > 0) {
      setRunes(prev => {
        const next = { ...prev };
        Object.entries(increments).forEach(([color, amount]) => {
          next[color] = (next[color] || 0) + amount;
        });
        return next;
      });
    }

    // 3) Mostrar toast/feedback por cada ficha colocada
    tilesRestantes.forEach(tile => showTileToast(tile, 'add')); // tipo 'add' (igual que draw)

    // 4) Eliminar la pila entera
    setPilas(prev => prev.filter(p => p.id !== pilaId));

    // 5) Devolver las tiles por si hace falta manejar algo desde el caller
    return tilesRestantes;
  };
  
  const initializeDarknessPiles = (count = 1, activeCount = 0, fresh = false, independent = false) => {
    let remaining = independent ? createInitialTiles() : (fresh ? createInitialTiles() : [...availableTiles]);
    const created = [];
    const baseCounter = fresh ? 1 : contadorPilas;
    const colors = ['rojo', 'azul', 'verde', 'naranja', 'gris'];
    const discarded = { rojo: [], azul: [], verde: [], naranja: [], gris: [] };

    for (let index = 0; index < count; index += 1) {
      const pileTiles = [];
      const shuffled = shuffle([...colors]);
      for (const color of shuffled) {
        const candidates = remaining.filter((tile) => tile.runa === color);
        if (candidates.length === 0) break;
        const tile = candidates[Math.floor(Math.random() * candidates.length)];
        remaining = remaining.filter((item) => item.uuid !== tile.uuid);
        pileTiles.push(tile);
        discarded[color].push(tile);
      }
      if (pileTiles.length !== colors.length) break;
      created.push({
        id: createId(),
        tiles: pileTiles,
        estado: index < activeCount ? 'activa' : 'reserva',
        numPila: baseCounter + index,
      });
    }

    if (!independent) setAvailableTiles(remaining);
    if (!independent) {
      setDiscardedTiles((prev) => {
        const next = { ...prev };
        Object.entries(discarded).forEach(([color, tiles]) => {
          if (tiles.length) next[color] = [...(next[color] || []), ...tiles];
        });
        return next;
      });
    }
    setPilas((prev) => (fresh || independent ? created : [...prev, ...created]));
    setContadorPilas(baseCounter + created.length);
    return created;
  };

  const activarPila = (id) => {    setPilas(prev => prev.map(pila => 
      pila.id === id ? { ...pila, estado: 'activa' } : pila
    ));
  };
  
  const addTileToPila = (pilaId) => {
    const colores = shuffleArray(['naranja', 'verde', 'azul', 'rojo', 'gris']);
    
    // Buscar la primera tile disponible
    let nuevaTile = null;
    for (const color of colores) {
      nuevaTile = deleteAvailableTileByColor(color);
      if (nuevaTile) break;
    }
  
    if (!nuevaTile) {
      appNotify(ti.aviso);
      return;
    }
  
    // Añadir la nueva tile a la pila normal correspondiente
    setPilas(prev =>
      prev.map(p =>
        p.id === pilaId
          ? { ...p, tiles: [...p.tiles, nuevaTile] }
          : p
      )
    );
  
    // Mostrar feedback visual
    showTileToast(nuevaTile, 'add');
  };


  
  const addNewPilaConcentrada = () => {
    const colores = shuffleArray(['naranja', 'verde', 'azul', 'rojo', 'gris']);
    const tilesSeleccionadas = [];
    let updatedRunes = { ...runes };
    let updatedUsedTiles = [...usedTiles];
    
    colores.forEach(color => {
      if (updatedRunes[color] > 0) {
        // buscar una tile de ese color en la copia
        const index = updatedUsedTiles.findIndex(t => t.runa === color);
        if (index !== -1) {
          const tile = updatedUsedTiles[index];
          tilesSeleccionadas.push(tile);
  
          // quitar la tile de la copia
          updatedUsedTiles.splice(index, 1);
  
          // reducir contador en la copia
          updatedRunes[color] = updatedRunes[color] - 1;
        }
      }
    });

    if (tilesSeleccionadas.length === 0) {
      appNotify(ti.noRunasColocadas || 'No hay runas colocadas para formar la pila');
      return;
    }

    // aplicar cambios de una sola vez
    setUsedTiles(updatedUsedTiles);
    setRunes(updatedRunes);
    
    // Crear la nueva pila
    const nuevaPila = {
      id: createId(),
      tiles: tilesSeleccionadas,
      estado: 'reserva',
      numPila: contadorPilasConcentradas
    };
    
    setPilasConcentrada(prev => [...prev, nuevaPila]);
    setContadorPilasConcentradas(prev => prev + 1);
    return nuevaPila;
  };
  
  const addActiveFogNode = (preserveTrack = false) => {
    if (preserveTrack) {
      const node = {
        id: createId(),
        tiles: [],
        estado: 'activa',
        numPila: contadorPilasConcentradas,
      };
      setPilasConcentrada((prev) => [...prev, node]);
      setContadorPilasConcentradas((prev) => prev + 1);
      return node;
    }
    const node = addNewPilaConcentrada();
    if (node) {
      setPilasConcentrada((prev) => prev.map((pila) => (
        pila.id === node.id ? { ...pila, estado: 'activa' } : pila
      )));
      return { ...node, estado: 'activa' };
    }
    const fallback = {
      id: createId(),
      tiles: [],
      estado: 'activa',
      numPila: contadorPilasConcentradas,
    };
    setPilasConcentrada((prev) => [...prev, fallback]);
    setContadorPilasConcentradas((prev) => prev + 1);
    return fallback;
  };

  const removeTileFromPilaConcentrada = (pilaId) => {
    // 1️⃣ Buscar la pila actual
    const pilaActual = pilasConcentrada.find(p => p.id === pilaId);
    if (!pilaActual || pilaActual.tiles.length === 0) return null;
  
    // 2️⃣ Calcular cuántas losetas eliminar
    const numEliminar = Math.max(0, 6 - numHeroes);
    if (numEliminar === 0) return null;
  
    // 3️⃣ Tomar las primeras N (o todas si hay menos)
    const tilesAEliminar = pilaActual.tiles.slice(0, numEliminar);
    const resto = pilaActual.tiles.slice(numEliminar);
  
    // 4️⃣ Devolver las losetas eliminadas a la bolsa
    setAvailableTiles(prev => [...prev, ...tilesAEliminar]);
  
    // 5️⃣ Actualizar las pilas concentradas (eliminar si queda vacía)
    setPilasConcentrada(prev =>
      prev
        .map(p => {
          if (p.id !== pilaId) return p;
          return resto.length === 0 ? null : { ...p, tiles: resto };
        })
        .filter(Boolean)
    );
  
    // 6️⃣ Devolver las fichas eliminadas para toasts o control
    return tilesAEliminar;
  };

  // Retira una sola ficha de la pila concentrada: por color o aleatoriamente.
  const removeSingleTileFromPila = (pilaId, color = null) => {
    const pilaActual = pilas.find((pila) => pila.id === pilaId);
    if (!pilaActual || !Array.isArray(pilaActual.tiles) || pilaActual.tiles.length === 0) return null;

    const candidates = pilaActual.tiles
      .map((tile, index) => ({ tile, index }))
      .filter(({ tile }) => !color || tile.runa === color);
    if (candidates.length === 0) return null;

    const selected = candidates[Math.floor(Math.random() * candidates.length)];
    const tilesRestantes = pilaActual.tiles.filter((_, index) => index !== selected.index);
    setAvailableTiles((prev) => [...prev, selected.tile]);
    setPilas((prev) => prev
      .map((pila) => (
        pila.id !== pilaId
          ? pila
          : tilesRestantes.length === 0
            ? null
            : { ...pila, tiles: tilesRestantes }
      ))
      .filter(Boolean));
    return selected.tile;
  };

  const removeSingleTileFromPilaConcentrada = (pilaId, color = null) => {
    const pilaActual = pilasConcentrada.find(p => p.id === pilaId);
  
    if (
      !pilaActual ||
      !Array.isArray(pilaActual.tiles) ||
      pilaActual.tiles.length === 0
    ) {
      return null;
    }
  
    const candidates = pilaActual.tiles
      .map((tile, index) => ({ tile, index }))
      .filter(({ tile }) => !color || tile.runa === color);
  
    if (candidates.length === 0) return null;
  
    const selected =
      candidates[Math.floor(Math.random() * candidates.length)];
  
    const tilesRestantes = pilaActual.tiles.filter(
      (_, index) => index !== selected.index
    );
  
    // Devolver la ficha a la bolsa.
    setAvailableTiles(prev => [...prev, selected.tile]);
  
    // Actualizar la pila y eliminarla si se queda vacía.
    setPilasConcentrada(prev =>
      prev
        .map(p =>
          p.id !== pilaId
            ? p
            : tilesRestantes.length === 0
              ? null
              : { ...p, tiles: tilesRestantes }
        )
        .filter(Boolean)
    );
  
    return selected.tile;
  };
    
  const placeTilesFromPilaConcentradaToTrack = (pilaId) => {
    const pilaActual = pilasConcentrada.find(p => p.id === pilaId);
    if (!pilaActual || !Array.isArray(pilaActual.tiles) || pilaActual.tiles.length === 0) return [];

    // Copia de las tiles que vamos a colocar
    const tilesRestantes = [...pilaActual.tiles];

    // 1) Añadirlas a usedTiles (las ponemos en el track)
    setUsedTiles(prev => [...prev, ...tilesRestantes]);

    // 2) Actualizar contadores de runas de forma global (sumar por color)
    const increments = tilesRestantes.reduce((acc, t) => {
      acc[t.runa] = (acc[t.runa] || 0) + 1;
      return acc;
    }, {});
    if (Object.keys(increments).length > 0) {
      setRunes(prev => {
        const next = { ...prev };
        Object.entries(increments).forEach(([color, amount]) => {
          next[color] = (next[color] || 0) + amount;
        });
        return next;
      });
    }

    // 3) Mostrar toast/feedback por cada ficha colocada
    tilesRestantes.forEach(tile => showTileToast(tile, 'add')); // tipo 'add' (igual que draw)

    // 4) Eliminar la pila entera
    setPilasConcentrada(prev => prev.filter(p => p.id !== pilaId));

    // 5) Devolver las tiles por si hace falta manejar algo desde el caller
    return tilesRestantes;
  };
  

  const activarPilaConcentrada = (id) => {
    setPilasConcentrada(prev => prev.map(pila => 
      pila.id === id ? { ...pila, estado: 'activa' } : pila
    ));
  };

  const addTileToPilaConcentrada = (pilaId) => {
    const colores = shuffleArray(['naranja', 'verde', 'azul', 'rojo', 'gris']);
    
    // Buscar la primera tile disponible
    let nuevaTile = null;
    for (const color of colores) {
      nuevaTile = deleteAvailableTileByColor(color);
      if (nuevaTile) break;
    }
  
    if (!nuevaTile) {
      appNotify(ti.aviso);
      return;
    }
  
    // Añadir la nueva tile a la pila concentrada correspondiente
    setPilasConcentrada(prev =>
      prev.map(p =>
        p.id === pilaId
          ? { ...p, tiles: [...p.tiles, nuevaTile] }
          : p
      )
    );
  
    // Mostrar feedback visual
    showTileToast(nuevaTile, 'add');
  };


  // Nodos de Oscuridad: misma mecánica que las Nieblas del juego base, pero
  // con estado propio para la campaña Despertar.
  const addNewNodoOscuridad = ({ activate = false } = {}) => {
    const colores = shuffleArray(['naranja', 'verde', 'azul', 'rojo', 'gris']);
    const tilesSeleccionadas = [];
    let updatedRunes = { ...runes };
    let updatedUsedTiles = [...usedTiles];

    colores.forEach((color) => {
      if (updatedRunes[color] > 0) {
        const index = updatedUsedTiles.findIndex((tile) => tile.runa === color);
        if (index !== -1) {
          tilesSeleccionadas.push(updatedUsedTiles[index]);
          updatedUsedTiles.splice(index, 1);
          updatedRunes[color] -= 1;
        }
      }
    });

    if (tilesSeleccionadas.length === 0) {
      appNotify(ti.noRunasColocadas || 'No hay runas colocadas para formar la pila');
      return;
    }

    setUsedTiles(updatedUsedTiles);
    setRunes(updatedRunes);
    const nuevoNodo = {
      id: createId(),
      tiles: tilesSeleccionadas,
      estado: activate ? 'activa' : 'reserva',
      numPila: contadorNodosOscuridad,
    };
    setNodosOscuridad((prev) => [...prev, nuevoNodo]);
    setContadorNodosOscuridad((prev) => prev + 1);
    return nuevoNodo;
  };

  const fillActiveNodesWithMissingColors = () => {
    const colores = ['naranja', 'verde', 'azul', 'rojo', 'gris'];
    const restantes = [...usedTiles];
    const runasRestantes = { ...runes };
    let added = 0;
    const nodosActualizados = nodosOscuridad.map((nodo) => {
      if (nodo.estado !== 'activa') return nodo;
      const faltantes = colores.filter((color) => !nodo.tiles.some((tile) => tile.runa === color));
      const nuevas = [];
      faltantes.forEach((color) => {
        if ((runasRestantes[color] || 0) <= 0) return;
        const index = restantes.findIndex((tile) => tile.runa === color);
        if (index === -1) return;
        nuevas.push(restantes.splice(index, 1)[0]);
        runasRestantes[color] -= 1;
        added += 1;
      });
      return nuevas.length > 0 ? { ...nodo, tiles: [...nodo.tiles, ...nuevas] } : nodo;
    });
    if (added === 0) {
      appNotify(ti.noRunasColocadas || 'No hay runas colocadas para formar la pila');
      return;
    }
    setUsedTiles(restantes);
    setRunes(runasRestantes);
    setNodosOscuridad(nodosActualizados);
  };

  // Preparación de escena: coloca runas desde la bolsa y, después, forma los
  // Nodos de Oscuridad activos consumiendo esas mismas runas del track.
  const placeSceneRunes = (perColor = 0, nodeCount = 0, options = {}) => {
    const fresh = Boolean(options.fresh);
    const colores = ['naranja', 'verde', 'azul', 'rojo', 'gris'];
    let remaining = fresh ? createInitialTiles() : [...availableTiles];
    const used = fresh ? [] : [...usedTiles];
    const placed = [];
    const nodeBase = fresh ? 1 : contadorNodosOscuridad;

    for (const color of colores) {
      for (let index = 0; index < perColor; index += 1) {
        const tileIndex = remaining.findIndex((tile) => tile.runa === color);
        if (tileIndex === -1) break;
        const [tile] = remaining.splice(tileIndex, 1);
        placed.push(tile);
        used.push(tile);
      }
    }

    const nodes = [];
    for (let index = 0; index < nodeCount; index += 1) {
      const nodeTiles = [];
      for (const color of colores) {
        const tileIndex = used.findIndex((tile) => tile.runa === color);
        if (tileIndex === -1) break;
        nodeTiles.push(used.splice(tileIndex, 1)[0]);
      }
      if (nodeTiles.length !== colores.length) {
        used.push(...nodeTiles);
        break;
      }
      nodes.push({
        id: createId(),
        tiles: nodeTiles,
        estado: 'activa',
        numPila: nodeBase + nodes.length,
      });
    }

    const nextRunes = fresh
      ? { rojo: 0, azul: 0, verde: 0, naranja: 0, gris: 0 }
      : { ...runes };
    placed.forEach((tile) => {
      nextRunes[tile.runa] = (nextRunes[tile.runa] || 0) + 1;
    });
    nodes.flatMap((node) => node.tiles).forEach((tile) => {
      nextRunes[tile.runa] = Math.max(0, (nextRunes[tile.runa] || 0) - 1);
    });

    setAvailableTiles(remaining);
    setUsedTiles(used);
    setRunes(nextRunes);
    if (nodes.length > 0) {
      setNodosOscuridad((prev) => [...prev, ...nodes]);
      setContadorNodosOscuridad((prev) => prev + nodes.length);
    }
    return { placed, nodes, remaining };
  };

  const addEmptyDarknessNodes = (count = 1) => {
    const amount = Math.max(0, Number(count) || 0);
    if (!amount) return;
    const maxExisting = nodosOscuridad.reduce((max, node) => Math.max(max, Number(node.numPila) || 0), 0);
    const base = Math.max(contadorNodosOscuridad, maxExisting);
    const nodes = Array.from({ length: amount }, (_, index) => ({
      id: createId(),
      tiles: [],
      estado: 'activa',
      numPila: base + index + 1,
    }));
    setNodosOscuridad((prev) => [...prev, ...nodes]);
    setContadorNodosOscuridad((prev) => prev + amount);
  };

  const removeTileFromNodoOscuridad = (nodoId) => {
    const nodoActual = nodosOscuridad.find((nodo) => nodo.id === nodoId);
    if (!nodoActual || nodoActual.tiles.length === 0) return null;
    const numEliminar = Math.max(0, 6 - numHeroes);
    if (numEliminar === 0) return null;

    const tilesAEliminar = nodoActual.tiles.slice(0, numEliminar);
    const resto = nodoActual.tiles.slice(numEliminar);
    setAvailableTiles((prev) => [...prev, ...tilesAEliminar]);
    setNodosOscuridad((prev) => prev
      .map((nodo) => {
        if (nodo.id !== nodoId) return nodo;
        return resto.length === 0 ? null : { ...nodo, tiles: resto };
      })
      .filter(Boolean));
    return tilesAEliminar;
  };

  const removeSingleTileFromNodoOscuridad = (nodoId, color = null) => {
    const nodoActual = nodosOscuridad.find((nodo) => nodo.id === nodoId);
    if (!nodoActual || !Array.isArray(nodoActual.tiles) || nodoActual.tiles.length === 0) return null;
    const candidates = nodoActual.tiles
      .map((tile, index) => ({ tile, index }))
      .filter(({ tile }) => !color || tile.runa === color);
    if (candidates.length === 0) return null;
    const selected = candidates[Math.floor(Math.random() * candidates.length)];
    const tilesRestantes = nodoActual.tiles.filter((_, index) => index !== selected.index);
    setAvailableTiles((prev) => [...prev, selected.tile]);
    setNodosOscuridad((prev) => prev
      .map((nodo) => (
        nodo.id !== nodoId
          ? nodo
          : tilesRestantes.length === 0
            ? null
            : { ...nodo, tiles: tilesRestantes }
      ))
      .filter(Boolean));
    return selected.tile;
  };

  const placeTilesFromNodoOscuridadToTrack = (nodoId) => {
    const nodoActual = nodosOscuridad.find((nodo) => nodo.id === nodoId);
    if (!nodoActual || !Array.isArray(nodoActual.tiles) || nodoActual.tiles.length === 0) return [];
    const tilesRestantes = [...nodoActual.tiles];
    setUsedTiles((prev) => [...prev, ...tilesRestantes]);
    const increments = tilesRestantes.reduce((acc, tile) => {
      acc[tile.runa] = (acc[tile.runa] || 0) + 1;
      return acc;
    }, {});
    if (Object.keys(increments).length > 0) {
      setRunes((prev) => {
        const next = { ...prev };
        Object.entries(increments).forEach(([color, amount]) => {
          next[color] = (next[color] || 0) + amount;
        });
        return next;
      });
    }
    tilesRestantes.forEach((tile) => showTileToast(tile, 'add'));
    setNodosOscuridad((prev) => prev.filter((nodo) => nodo.id !== nodoId));
    return tilesRestantes;
  };

  const unlinkNodoOscuridad = (nodoId) => (
    placeTilesFromNodoOscuridadToTrack(nodoId)
  );

  const activarNodoOscuridad = (id) => {
    setNodosOscuridad((prev) => prev.map((nodo) => (
      nodo.id === id ? { ...nodo, estado: 'activa' } : nodo
    )));
  };

  const addTileToNodoOscuridad = (nodoId) => {
    const colores = shuffleArray(['naranja', 'verde', 'azul', 'rojo', 'gris']);
    let nuevaTile = null;
    for (const color of colores) {
      nuevaTile = deleteAvailableTileByColor(color);
      if (nuevaTile) break;
    }
    if (!nuevaTile) {
      appNotify(ti.aviso);
      return;
    }
    setNodosOscuridad((prev) => prev.map((nodo) => (
      nodo.id === nodoId ? { ...nodo, tiles: [...nodo.tiles, nuevaTile] } : nodo
    )));
    showTileToast(nuevaTile, 'add');
  };

  const notifyRompenodo = () => {
    setRompenodoNotice({
      id: createId(),
      message: ti.rompenodoAviso || 'El Héroe gana CONCENTRACIÓN 1 O PURIFICACIÓN 1',
    });
  };

  const clearRompenodoNotice = () => setRompenodoNotice(null);

  const addErradenEvent = () => {
    const deck = ERRADEN_CARDS.map((card) => card.instanceId);
    for (let i = deck.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    setErradenEvent({ active: true, deck, discarded: [] });
  };

  const drawErradenCard = () => {
    if (!erradenEvent.active || erradenEvent.deck.length === 0) return null;
    const index = Math.floor(Math.random() * erradenEvent.deck.length);
    const instanceId = erradenEvent.deck[index];
    const card = ERRADEN_CARDS.find((entry) => entry.instanceId === instanceId) || null;
    if (!card) return null;
    setErradenEvent((prev) => {
      if (!prev.active) return prev;
      const deck = prev.deck.filter((id) => id !== instanceId);
      const discarded = [...prev.discarded, instanceId];
      // Al sacar la última carta el evento desaparece de la vista principal y
      // queda listo para poder añadirse de nuevo desde el menú.
      if (deck.length === 0) {
        return { active: false, deck: [], discarded: [] };
      }
      return { ...prev, deck, discarded };
    });
    return card;
  };

  const resetErradenEvent = () => {
    setErradenEvent({ active: false, deck: [], discarded: [] });
  };

  const addSorpresaEvent = () => {
    const deck = SORPRESA.map((card) => card.id);
    for (let i = deck.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    setSorpresaEvent({ active: true, deck, discarded: [] });
  };

  const drawSorpresaCard = () => {
    if (!sorpresaEvent.active || sorpresaEvent.deck.length === 0) return null;
    const index = Math.floor(Math.random() * sorpresaEvent.deck.length);
    const cardId = sorpresaEvent.deck[index];
    const card = SORPRESA.find((entry) => entry.id === cardId) || null;
    if (!card) return null;
    setSorpresaEvent((prev) => {
      if (!prev.active) return prev;
      const deck = prev.deck.filter((id) => id !== cardId);
      if (deck.length === 0) return { active: false, deck: [], discarded: [] };
      return { ...prev, deck, discarded: [...prev.discarded, cardId] };
    });
    return card;
  };

  const resetSorpresaEvent = () => {
    setSorpresaEvent({ active: false, deck: [], discarded: [] });
  };

  const shuffleEventDeck = (cards) => {
    const deck = cards.map((card) => card.instanceId);
    for (let i = deck.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
  };

  const addCorruptShipEvent = () => {
    setCorruptShipEvent({ active: true, deck: shuffleEventDeck(CORRUPT_SHIP_CARDS), discarded: [] });
  };

  const drawCorruptShipCard = () => {
    if (!corruptShipEvent.active || corruptShipEvent.deck.length === 0) return null;
    const index = Math.floor(Math.random() * corruptShipEvent.deck.length);
    const instanceId = corruptShipEvent.deck[index];
    const card = CORRUPT_SHIP_CARDS.find((entry) => entry.instanceId === instanceId) || null;
    if (!card) return null;
    setCorruptShipEvent((prev) => {
      const deck = prev.deck.filter((id) => id !== instanceId);
      return deck.length === 0
        ? { active: false, deck: [], discarded: [] }
        : { ...prev, deck, discarded: [...prev.discarded, instanceId] };
    });
    return card;
  };

  const resetCorruptShipEvent = () => {
    setCorruptShipEvent({ active: false, deck: [], discarded: [] });
  };

  const addSwanShipEvent = () => {
    setSwanShipEvent({ active: true, deck: shuffleEventDeck(SWAN_SHIP_CARDS), discarded: [] });
  };

  const drawSwanShipCard = () => {
    if (!swanShipEvent.active || swanShipEvent.deck.length === 0) return null;
    const index = Math.floor(Math.random() * swanShipEvent.deck.length);
    const instanceId = swanShipEvent.deck[index];
    const card = SWAN_SHIP_CARDS.find((entry) => entry.instanceId === instanceId) || null;
    if (!card) return null;
    setSwanShipEvent((prev) => {
      const deck = prev.deck.filter((id) => id !== instanceId);
      return deck.length === 0
        ? { active: false, deck: [], discarded: [] }
        : { ...prev, deck, discarded: [...prev.discarded, instanceId] };
    });
    return card;
  };

  const resetSwanShipEvent = () => {
    setSwanShipEvent({ active: false, deck: [], discarded: [] });
  };

  const initializeFlickeringBoarDeck = (enemyUuid) => {
    setFlickeringBoarDeck((prev) => (
      prev.active && prev.enemyUuid === enemyUuid
        ? prev
        : createFlickeringBoarDeck(enemyUuid)
    ));
  };

  const drawFlickeringBoarCardNow = () => {
    const next = drawFlickeringBoarCard(flickeringBoarDeck);
    setFlickeringBoarDeck(next);
    return next?.current || null;
  };

  const resetFlickeringBoarDeck = () => {
    setFlickeringBoarDeck(emptyFlickeringBoarDeck());
  };

  const shuffleFlickeringBoarDeckNow = () => {
    setFlickeringBoarDeck(prev => shuffleFlickeringBoarDeck(prev));
  };

  const resetFlickeringBoarDeckFull = (enemyUuid = null) => {
    setFlickeringBoarDeck(prev => {
      const targetUuid = enemyUuid || prev.enemyUuid;
      if (!prev.active || !targetUuid) return prev;
      return resetFlickeringBoarDeckState({ ...prev, enemyUuid: targetUuid });
    });
  };

  const addSiegeEvent = () => {
    setSiegeEvent({ active: true, deck: [...SIEGE_CARD_IDS], discarded: [], current: null });
  };

  const drawSiegeCard = () => {
    const currentState = siegeEventRef.current;
    if (!currentState?.active || currentState.deck.length === 0) return null;
    const [current, ...deck] = currentState.deck;
    const next = {
      ...currentState,
      deck,
      current,
      discarded: [...currentState.discarded, current],
    };
    siegeEventRef.current = next;
    setSiegeEvent(next);
    return current;
  };

  const resetSiegeEvent = () => {
    setSiegeEvent({ active: false, deck: [], discarded: [], current: null });
  };

  const addPaleDeathEvent = () => {
    const next = {
      active: true,
      deck: Array.from({ length: PALE_DEATH_CARD_COUNT }, (_, index) => index),
      current: null,
    };
    paleDeathEventRef.current = next;
    setPaleDeathEvent(next);
  };

  const drawPaleDeathCard = () => {
    const currentState = paleDeathEventRef.current;
    if (!currentState?.active || currentState.deck.length === 0) return null;
    const [current, ...deck] = currentState.deck;
    const next = { ...currentState, current, deck };
    paleDeathEventRef.current = next;
    setPaleDeathEvent(next);
    return current;
  };

  const resetPaleDeathEvent = () => {
    const next = { active: false, deck: [], current: null };
    paleDeathEventRef.current = next;
    setPaleDeathEvent(next);
  };

  const addGilGaroth = () => {
    const next = {
      active: true,
      deck: Array.from({ length: GIL_GAROTH_CARD_COUNT }, (_, index) => index + 1),
      current: null,
      pnjs: [],
    };
    gilGarothRef.current = next;
    setGilGaroth(next);
  };

  const advanceGilGarothCard = () => {
    const currentState = gilGarothRef.current;
    if (!currentState?.active) return null;
    if (currentState.current === GIL_GAROTH_CARD_COUNT) return currentState.current;
    if (!currentState.deck.length) return currentState.current;
    const [current, ...deck] = currentState.deck;
    const next = { ...currentState, current, deck };
    gilGarothRef.current = next;
    setGilGaroth(next);
    return current;
  };

  const resetGilGaroth = () => {
    const next = createEmptyGilGaroth();
    gilGarothRef.current = next;
    setGilGaroth(next);
  };

  const addGilGarothPnj = (kind, color) => {
    const pnj = { id: createId(), kind, color };
    setGilGaroth((previous) => {
      const next = { ...previous, pnjs: [...(previous.pnjs || []), pnj] };
      gilGarothRef.current = next;
      return next;
    });
    return pnj;
  };

  const removeGilGarothPnj = (id) => {
    setGilGaroth((previous) => {
      const next = { ...previous, pnjs: (previous.pnjs || []).filter((pnj) => pnj.id !== id) };
      gilGarothRef.current = next;
      return next;
    });
  };

  const activateCallToArms = () => {
    const next = { active: true, pnjs: [] };
    callToArmsRef.current = next;
    setCallToArms(next);
  };

  const resetCallToArms = () => {
    const next = createEmptyCallToArms();
    callToArmsRef.current = next;
    setCallToArms(next);
  };

  const addCallToArmsPnj = (kind) => {
    if (!CALL_TO_ARMS_PNJ_KINDS.includes(kind)) return null;
    const pnj = { id: createId(), kind };
    setCallToArms((previous) => {
      const next = { ...previous, active: true, pnjs: [...(previous.pnjs || []), pnj] };
      callToArmsRef.current = next;
      return next;
    });
    return pnj;
  };

  const removeCallToArmsPnj = (id) => {
    setCallToArms((previous) => {
      const next = { ...previous, pnjs: (previous.pnjs || []).filter((pnj) => pnj.id !== id) };
      callToArmsRef.current = next;
      return next;
    });
  };

  const ensurePolymorphMonsterDeck = () => {
    setPolymorphMonsterDeck((previous) => {
      if ((previous?.deck?.length || 0) + (previous?.discarded?.length || 0) > 0) return previous;
      const next = createPolymorphMonsterDeck();
      polymorphMonsterDeckRef.current = next;
      return next;
    });
  };

  const activateUnawareMonsters = () => {
    const next = { active: true, face: 'unaware', takeDown: false };
    unawareMonstersRef.current = next;
    setUnawareMonsters(next);
    ensurePolymorphMonsterDeck();
  };

  const resetUnawareMonsters = () => {
    const next = createEmptyUnawareMonsters();
    unawareMonstersRef.current = next;
    setUnawareMonsters(next);
  };

  const setUnawareFace = (face) => {
    const current = unawareMonstersRef.current || createEmptyUnawareMonsters();
    const next = { ...current, face: face === 'aware' ? 'aware' : 'unaware' };
    unawareMonstersRef.current = next;
    setUnawareMonsters(next);
  };

  const toggleUnawareFace = () => {
    setUnawareFace((unawareMonstersRef.current?.face || 'unaware') === 'aware' ? 'unaware' : 'aware');
  };

  const setUnawareTakeDown = (value) => {
    const current = unawareMonstersRef.current || createEmptyUnawareMonsters();
    const next = { ...current, takeDown: Boolean(value) };
    unawareMonstersRef.current = next;
    setUnawareMonsters(next);
  };

  const activatePolymorphDeckMechanic = () => {
    setPolymorphDeckMechanicActive(true);
    ensurePolymorphMonsterDeck();
  };

  const resetPolymorphDeckMechanic = () => {
    setPolymorphDeckMechanicActive(false);
  };

  const drawPolymorphMonsterCardNow = () => {
    const next = drawPolymorphMonsterCard(polymorphMonsterDeckRef.current || createPolymorphMonsterDeck());
    polymorphMonsterDeckRef.current = next;
    setPolymorphMonsterDeck(next);
    return next?.current || null;
  };

  const shufflePolymorphMonsterDeckNow = () => {
    const next = shufflePolymorphMonsterDeck(polymorphMonsterDeckRef.current || createPolymorphMonsterDeck());
    polymorphMonsterDeckRef.current = next;
    setPolymorphMonsterDeck(next);
  };

  const resetPolymorphMonsterDeckFull = () => {
    const next = resetPolymorphMonsterDeckState(polymorphMonsterDeckRef.current);
    polymorphMonsterDeckRef.current = next;
    setPolymorphMonsterDeck(next);
  };

  const activateSharedLifeline = (enemyUuids = []) => {
    const next = {
      active: true,
      enemyUuids: [...new Set((Array.isArray(enemyUuids) ? enemyUuids : [])
        .filter((uuid) => typeof uuid === 'string' && uuid))],
    };
    sharedLifelineRef.current = next;
    setSharedLifeline(next);
  };

  const resetSharedLifeline = () => {
    const next = createEmptySharedLifeline();
    sharedLifelineRef.current = next;
    setSharedLifeline(next);
  };

  const resetFamineHorseman = () => {
    setFamineHorseman(createEmptyFamineHorseman());
  };

  const changeFamineEvasiveManeuvers = (delta) => {
    setFamineHorseman((prev) => ({
      ...prev,
      evasiveManeuvers: Math.max(0, (Number(prev?.evasiveManeuvers) || 0) + (Number(delta) || 0)),
    }));
  };

  const activateVisionClara = () => setVisionClaraActive(true);
  const deactivateVisionClara = () => setVisionClaraActive(false);

  const addBarredDoor = () => {
    const maxHealth = barredDoorMaxHealth(numHeroes);
    setBarredDoor({ active: true, health: maxHealth, maxHealth });
  };

  const changeBarredDoorHealth = (amount) => {
    setBarredDoor((prev) => {
      if (!prev.active) return prev;
      const health = Math.max(0, Math.min(prev.maxHealth, prev.health + amount));
      return { ...prev, health };
    });
  };

  const removeBarredDoor = () => setBarredDoor({ active: false, health: 0, maxHealth: 0 });

  const addTerribleCannonTime = (id) => {
    setTerribleCannons((prev) => prev.map((cannon) => (
      cannon.id === id ? { ...cannon, time: cannon.time + 1 } : cannon
    )));
    setTerribleCannonNotice('Cañón Terrorífico Dañado');
  };

  const tickTerribleCannons = () => {
    const next = terribleCannons.map((cannon) => (
      cannon.time > 0 ? { ...cannon, time: cannon.time - 1 } : cannon
    ));
    const released = next.some((cannon, index) => (
      cannon.time === 0 && terribleCannons[index].time > 0
    ));
    setTerribleCannons(next);
    if (released) setTerribleCannonNotice('El cañón terrorífico está disponible.');
  };

  const clearTerribleCannonNotice = () => setTerribleCannonNotice(null);

  const deleteAvailableTileByColor = (color) => {
    const candidates = availableTiles.filter(t => t.runa === color);
    if (candidates.length === 0) return null;
  
    const random = candidates[Math.floor(Math.random() * candidates.length)];
    setAvailableTiles(prev => prev.filter(t => t.uuid !== random.uuid));
    return random; // Por si quieres mostrar con toast o alert
  };
  
  const deleteAvailableTileRandom = () => {
    if (availableTiles.length === 0) return null;
  
    const randomIndex = Math.floor(Math.random() * availableTiles.length);
    const random = availableTiles[randomIndex];
    setAvailableTiles(prev => prev.filter((_, i) => i !== randomIndex));
    return random;
  };

  const showTileToast = (tile, tipo = 'remove') => {
    const uuid = createId();
    const tileWithId = { ...tile, tipo, uuid };
    setTileToasts(prev => [...prev, tileWithId]);
    // Los avisos de runas se cierran solos, igual que el resto de avisos.
    window.setTimeout(() => {
      setTileToasts(prev => prev.filter(item => item.uuid !== uuid));
    }, 9000);
    // Registro en el historial: color traducido de la runa y forma (dibujo).
    const colorName = ti.colores?.[tile?.runa] || tile?.runa || 'runa';
    const shape = tile?.dibujo ? tile.dibujo : '';
    const action = tipo === 'add' ? ti.robaRuna || 'Roba' : tipo === 'show' ? ti.manifestar || 'Manifiesta' : ti.retira || 'Retira';
    appendGameLog('rune', `${action} ${colorName}${shape ? ` · ${shape}` : ''}`, { tipo, runa: tile?.runa, dibujo: tile?.dibujo });
  };
  
  const manifestTile = () => {
    if (availableTiles.length === 0) return null;
    const randomIndex = Math.floor(Math.random() * availableTiles.length);
    const randomColor = availableTiles[randomIndex].runa;
    
    //const allColors = ['naranja', 'verde', 'azul', 'rojo', 'gris'];
    //const randomColor = allColors[Math.floor(Math.random() * allColors.length)];
    const tile = drawTilePreviewByColor(randomColor);
    if (tile) {
      showTileToast(tile, 'show');
    }
    return tile;
  };

  const replaceRunePoints = (currentPoints, colors, setPoints, missingMessage) => {
    const returnedTiles = currentPoints.flatMap((point) => (
      point.tile?.runa ? [point.tile] : []
    ));
    let pool = [...availableTiles, ...returnedTiles];
    const newPoints = [];

    colors.forEach((color) => {
      const candidates = pool.filter((tile) => tile.runa === color);
      const tile = candidates[Math.floor(Math.random() * candidates.length)];
      if (tile) {
        newPoints.push({ uuid: createId(), runa: color, tile });
        pool = pool.filter((item) => item.uuid !== tile.uuid);
      } else {
        appNotify(`${missingMessage} ${ti.colores?.[color] || color}`);
      }
    });

    setAvailableTiles(pool);
    setPoints(newPoints);
    return newPoints;
  };

  const initializeSpawnPoints = (tipo = "runa", fresh = false, poolOverride = null) => {
    if (tipo === "evento") {
      // ✅ Solo un punto genérico de evento
      const newPoints = [
        {
          uuid: createId(),
          runa: "evento",
          tile: { id: "evento", nombre: "Evento" } // puedes ajustar los datos que quieras mostrar
        }
      ];
      setAvailableTiles((prev) => [
        ...prev,
        ...spawnPoints.flatMap((point) => point.tile?.runa ? [point.tile] : []),
      ]);
      setSpawnPoints(newPoints);
      return;
    }

    if (fresh || Array.isArray(poolOverride)) {
      const colors = ['naranja', 'verde', 'azul', 'rojo', 'gris'];
      let pool = Array.isArray(poolOverride) ? [...poolOverride] : createInitialTiles();
      const points = [];
      colors.forEach((color) => {
        const candidates = pool.filter((tile) => tile.runa === color);
        const tile = candidates[Math.floor(Math.random() * candidates.length)];
        if (!tile) return;
        points.push({ uuid: createId(), runa: color, tile });
        pool = pool.filter((item) => item.uuid !== tile.uuid);
      });
      setAvailableTiles(pool);
      setSpawnPoints(points);
      return points;
    }

    replaceRunePoints(
      spawnPoints,
      ["naranja", "verde", "azul", "rojo", "gris"],
      setSpawnPoints,
      'No hay fichas para crear punto de aparición:'
    );
  };

  
  const removeSpawnPoint = (uuid) => {
    const point = spawnPoints.find((item) => item.uuid === uuid);
    if (!point) return;
    if (point.tile?.runa) setAvailableTiles((prev) => [...prev, point.tile]);
    setSpawnPoints((prev) => prev.filter((item) => item.uuid !== uuid));
  };

  const initializeControlPoints = (fresh = false) => {
    if (fresh) {
      const colors = ['naranja', 'verde', 'azul', 'rojo', 'gris'];
      let pool = createInitialTiles();
      const points = [];
      colors.forEach((color) => {
        const candidates = pool.filter((tile) => tile.runa === color);
        const tile = candidates[Math.floor(Math.random() * candidates.length)];
        if (!tile) return;
        points.push({ uuid: createId(), runa: color, tile });
        pool = pool.filter((item) => item.uuid !== tile.uuid);
      });
      setAvailableTiles(pool);
      setControlPoints(points);
      return points;
    }
    replaceRunePoints(
      controlPoints,
      ['naranja', 'verde', 'azul', 'rojo', 'gris'],
      setControlPoints,
      'No hay fichas para crear una Barricada:'
    );
  };
  
  const removeControlPoint = (uuid) => {
    const point = controlPoints.find((item) => item.uuid === uuid);
    if (!point) return null;

    // Do the two removals from one snapshot so the same tile cannot be picked twice.
    const tilesToRemove = availableTiles
      .filter((tile) => tile.runa === point.runa)
      .slice(0, 2);
    const removedIds = new Set(tilesToRemove.map((tile) => tile.uuid));
    setAvailableTiles((prev) => prev.filter((tile) => !removedIds.has(tile.uuid)));
    setRunes((prev) => ({
      ...prev,
      [point.runa]: (prev[point.runa] || 0) + 1,
    }));
    setControlPoints((prev) => prev.filter((item) => item.uuid !== uuid));
    return point;
  };

  const initializeRuneKeys = (fresh = false) => {
    if (fresh) {
      const colors = ['naranja', 'verde', 'rojo', 'gris'];
      let pool = createInitialTiles();
      const points = [];
      colors.forEach((color) => {
        const candidates = pool.filter((tile) => tile.runa === color);
        const tile = candidates[Math.floor(Math.random() * candidates.length)];
        if (!tile) return;
        points.push({ uuid: createId(), runa: color, tile });
        pool = pool.filter((item) => item.uuid !== tile.uuid);
      });
      setAvailableTiles(pool);
      setRuneKeys(points);
      return points;
    }
    replaceRunePoints(
      runeKeys,
      ['naranja', 'verde', 'rojo', 'gris'],
      setRuneKeys,
      'No hay fichas para crear la llave de runas:'
    );
  };

  const reduceRuneBagTo = (countPerColor = 3) => {
    const colors = ['rojo', 'azul', 'verde', 'naranja', 'gris'];
    setAvailableTiles((prev) => colors.flatMap((color) => (
      prev.filter((tile) => tile.runa === color).slice(0, countPerColor)
    )));
  };
  
  const removeRuneKey = (uuid) => {
    const point = runeKeys.find((item) => item.uuid === uuid);
    if (!point) return;
    // La ficha de una Llave Rúnica retirada queda fuera de la partida: no
    // vuelve a la bolsa ni se coloca en ninguna otra mecánica.
    setRuneKeys((prev) => prev.filter((item) => item.uuid !== uuid));
  };

  const initializeRescue = () => {
    replaceRunePoints(
      rescue,
      ['naranja', 'verde', 'azul', 'rojo', 'gris'],
      setRescue,
      'No hay fichas para crear el punto de aparición del aldeano:'
    );
  };
  
  const removeRescue = (uuid) => {
    const point = rescue.find((item) => item.uuid === uuid);
    if (!point) return;
    if (point.tile?.runa) setAvailableTiles((prev) => [...prev, point.tile]);
    setRescue((prev) => prev.filter((item) => item.uuid !== uuid));
  };

  const ALDEANO_COLORS = {
    aldeano_1: 'beige',
    aldeano_2: 'azul',
    aldeano_3: 'naranja',
    aldeano_4: 'verde',
    aldeano_5: 'rojo',
    aldeano_6: 'gris',
  };

  const addAldeano = (cardId) => {
    const color = ALDEANO_COLORS[cardId];
    if (!color) return null;
    const aldeano = {
      uuid: createId(),
      cardId,
      color,
      vida: 4,
      vidaMax: 4,
    };
    setAldeanos((prev) => [...prev, aldeano]);
    return aldeano;
  };

  const setAldeanoVida = (uuid, vida) => {
    setAldeanos((prev) => prev.map((entry) => (
      entry.uuid === uuid
        ? { ...entry, vida: Math.max(0, Math.min(entry.vidaMax || 4, Number(vida) || 0)) }
        : entry
    )));
  };

  const removeAldeano = (uuid) => {
    setAldeanos((prev) => prev.filter((entry) => entry.uuid !== uuid));
  };

  const rescueAldeano = (uuid) => {
    setAldeanos((prev) => prev.filter((entry) => entry.uuid !== uuid));
    setAldeanosRescatados((prev) => Math.min(3, prev + 1));
  };

  const resetAldeanos = () => {
    setAldeanos([]);
    setAldeanosRescatados(0);
  };

  const resetTerribleCannons = () => {
    setTerribleCannons([
      { id: 'terrible_1', time: 0 },
      { id: 'terrible_2', time: 0 },
    ]);
  };
  
  const shuffleArray = (array) => [...array].sort(() => Math.random() - 0.5);

  const initializeDecks = () => {
    if (decksInitialized.current) return;
    decksInitialized.current = true;
    const aldeanoBase = ALDEANO.map(card => card.id);
    const errantesBase = ERRANTES.map(card => card.id);
    setAldeanoDeck(shuffleArray(aldeanoBase));
    setErrantesDeck(shuffleArray(errantesBase));
  };

  const drawCardFromDeck = (deckType) => {
    let selectedDeck = [];
    let setDeckFn = null;
    let sourceDB = null;
  
    if (deckType === 'aldeano') {
      if (!aldeanoDeck) {
        console.warn(`⚠ El mazo de aldeanos no está inicializado`);
        return null;
      }
      selectedDeck = [...aldeanoDeck];
      setDeckFn = setAldeanoDeck;
      sourceDB = ALDEANO;
    } else if (deckType === 'errantes') {
      if (!errantesDeck) {
        console.warn(`⚠ El mazo de errantes no está inicializado`);
        return null;
      }
      selectedDeck = [...errantesDeck];
      setDeckFn = setErrantesDeck;
      sourceDB = ERRANTES;
    } else {
      console.warn(`❌ Mazo desconocido: ${deckType}`);
      return null;
    }
  
    if (selectedDeck.length === 0) {
      console.warn(`⚠ El mazo ${deckType} está agotado. No se puede robar más.`);
      return null;
    }
  
    const drawnCardId = selectedDeck.shift(); // Sacamos la primera carta
    setDeckFn(selectedDeck); // Guardamos el mazo actualizado
  
    const fullCardData = sourceDB.find(c => c.id === drawnCardId);
    if (!fullCardData) {
      console.error(`❌ Carta con id ${drawnCardId} no encontrada en ${deckType}`);
      return null;
    }
  
    return fullCardData;
  };

  const addCampItem = (text) => {
    const value = String(text || '').trim().slice(0, 60);
    if (!value) return;
    setCampamento((prev) => (prev.length >= CAMP_LIMIT ? prev : [...prev, value]));
  };

  const removeCampItem = (index) => {
    setCampamento((prev) => prev.filter((_, i) => i !== index));
  };

  const clearCamp = () => setCampamento([]);

  const handleTileDraw = (tile) => {
    if (!tile) return;
    showTileToast(tile, 'add');
  };
  
  return (
    <GameContext.Provider
      value={{
        runes,
        addRune,
        removeRune,
        getRuneCount,
        returnRunesToBag,
        clearRunes,
        availableTiles,
        usedTiles,
        drawTileByColor,
        drawTilePreviewByColor,
        drawMultipleTiles,
        discardedTiles,
        discardTileByColor,
        discardTileRandom,
        restoreDiscardedTile,
        pilas, setPilas, addNewPila, initializeDarknessPiles, activarPila, activarPilaConcentrada, codigosPilas, setCodigosPilas, handleCodigoChange,
        removeTileFromPila, addRunesCascade, restoreRunesFromSequence, placeTilesFromPilaToTrack, addTileToPila, addTileToPilaConcentrada,
        removeSingleTileFromPila,
        pilasConcentrada, setPilasConcentrada, addNewPilaConcentrada, addActiveFogNode, removeTileFromPilaConcentrada, removeSingleTileFromPilaConcentrada, placeTilesFromPilaConcentradaToTrack,
        nodosOscuridad, addNewNodoOscuridad, activarNodoOscuridad, unlinkNodoOscuridad, addTileToNodoOscuridad, fillActiveNodesWithMissingColors,
        removeTileFromNodoOscuridad, removeSingleTileFromNodoOscuridad, placeTilesFromNodoOscuridadToTrack,
        placeSceneRunes, addEmptyDarknessNodes,
        rompenodoNotice, notifyRompenodo, clearRompenodoNotice,
        erradenEvent, addErradenEvent, drawErradenCard, resetErradenEvent,
        sorpresaEvent, addSorpresaEvent, drawSorpresaCard, resetSorpresaEvent,
        corruptShipEvent, addCorruptShipEvent, drawCorruptShipCard, resetCorruptShipEvent,
        swanShipEvent, addSwanShipEvent, drawSwanShipCard, resetSwanShipEvent,
        flickeringBoarDeck, initializeFlickeringBoarDeck, drawFlickeringBoarCardNow, resetFlickeringBoarDeck,
        shuffleFlickeringBoarDeckNow, resetFlickeringBoarDeckFull,
        siegeEvent, addSiegeEvent, drawSiegeCard, resetSiegeEvent,
        paleDeathEvent, addPaleDeathEvent, drawPaleDeathCard, resetPaleDeathEvent,
        gilGaroth, addGilGaroth, advanceGilGarothCard, resetGilGaroth, addGilGarothPnj, removeGilGarothPnj,
        callToArms, activateCallToArms, resetCallToArms, addCallToArmsPnj, removeCallToArmsPnj,
        unawareMonsters, activateUnawareMonsters, resetUnawareMonsters, setUnawareFace, toggleUnawareFace, setUnawareTakeDown,
        polymorphDeckMechanicActive, activatePolymorphDeckMechanic, resetPolymorphDeckMechanic,
        polymorphMonsterDeck, drawPolymorphMonsterCardNow, shufflePolymorphMonsterDeckNow, resetPolymorphMonsterDeckFull,
        sharedLifeline, activateSharedLifeline, resetSharedLifeline,
        famineHorseman, resetFamineHorseman, changeFamineEvasiveManeuvers,
        visionClaraActive, activateVisionClara, deactivateVisionClara,
        eternalDarknessActive, setEternalDarknessActive,
        deathCloudActive, setDeathCloudActive,
        bodyBlockActive, setBodyBlockActive,
        barredDoor, addBarredDoor, changeBarredDoorHealth, removeBarredDoor,
        terribleCannons, addTerribleCannonTime, tickTerribleCannons,
        terribleCannonNotice, clearTerribleCannonNotice,
        resetTiles,
        resetNodeMechanics,
        resetGameState: resetTiles,
        tileWarning, 
        setTileWarning,
        deleteAvailableTileByColor,
        deleteAvailableTileRandom,
        scenarioMonster,
        setScenarioMonster,
        manifestTile,
        handleTileDraw,
        showTileToast,
        setTileToasts,
        tileToasts,
        setSpawnPoints,
        spawnPoints,
        generationPoints,
        addGenerationPoint: (color) => {
          setGenerationPoints((prev) => appendGenerationPoint(prev, color, createId()));
        },
        removeGenerationPoint: (id) => setGenerationPoints((prev) => prev.filter((point) => point.id !== id)),
        resetGenerationPoints: () => setGenerationPoints([]),
        magicCannons,
        addMagicCannon: (color, loaded = true) => {
          setMagicCannons((prev) => (
            prev.some((cannon) => cannon.color === color)
              ? prev
              : [...prev, { id: createId(), color, loaded }]
          ));
        },
        toggleMagicCannon: (id) => setMagicCannons((prev) => prev.map((cannon) => (
          cannon.id === id ? { ...cannon, loaded: !cannon.loaded } : cannon
        ))),
        setMagicCannonLoaded: (id, loaded) => setMagicCannons((prev) => prev.map((cannon) => (
          cannon.id === id ? { ...cannon, loaded } : cannon
        ))),
        removeMagicCannon: (id) => setMagicCannons((prev) => prev.filter((cannon) => cannon.id !== id)),
        resetMagicCannons: () => setMagicCannons([]),
        initializeSpawnPoints,
        removeSpawnPoint,
        controlPoints, 
        setControlPoints,
        initializeControlPoints,
        removeControlPoint,
        setRuneKeys, runeKeys, initializeRuneKeys, removeRuneKey, reduceRuneBagTo,
        setRescue, rescue, initializeRescue, removeRescue,
        aldeanos, addAldeano, setAldeanoVida, removeAldeano, rescueAldeano, resetAldeanos,
        aldeanosRescatados, setAldeanosRescatados,
        resetTerribleCannons,
        initializeDecks,
        drawCardFromDeck,
        campamento,
        addCampItem,
        removeCampItem,
        clearCamp,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => useContext(GameContext);

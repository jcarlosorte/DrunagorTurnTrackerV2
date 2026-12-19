import { useState } from 'react';
import { createPortal } from 'react-dom';
import FitText from '@/components/track/FitText';
import RulesText from '@/components/RulesText';
import { RiArrowTurnBackLine, RiArrowTurnForwardLine } from 'react-icons/ri';
import { useLanguage } from '@/context/LanguageContext';
import { useTracker } from '@/context/TrackerContext';
import { useGame } from '@/context/GameContext';
import { useInitRunes } from '@/context/initRunesContext';
import { useInitEnemies } from '@/context/InitEnemiesContext';
import { useExpansions } from '@/context/ExpansionContext';
import { appendGameLog } from '@/utils/gameLog';
import { resolveSoulHarvesterTimeZero, getSoulHarvesterTime, formatEstadoAlterado } from '@/utils/soulHarvester';
import { ESTADOS_ALTERADOS } from '@/data/estadosAlterados';
import { ENEMIES } from '@/data/enemies';
import { getScenarioMonsterName, getScenarioMonstersForCampaign } from '@/utils/scenarioCampaign';
import { RUNAS } from '@/data/runas';
import { RUNAS_DESPERTAR } from '@/data/runasDespertar';
import { RUNAS_APOCALIPSIS } from '@/data/runasApocalipsis';
import { INCURSION } from '@/data/incursion';
import { INCURSION_DESPERTAR } from '@/data/incursionDespertar';
import { INCURSION_APOCALIPSIS } from '@/data/incursionApocalipsis';

import runeRed from '@/assets/runes/card.png';
import runeIndigo from '@/assets/runes/card-indigo.webp';
import runeBlue from '@/assets/runes/card-blue.webp';
import runeGreen from '@/assets/runes/card-green.webp';
import runePurple from '@/assets/runes/card-purple.webp';

const BACKGROUNDS = {
  runa: runeIndigo,
  asalto: runeBlue,
  defensa: runeGreen,
  incursion: runeRed,
  acecho: runePurple,
};

const TONES = {
  runa: { border: 'border-indigo-400', header: 'bg-indigo-500/10', text: 'text-indigo-200' },
  asalto: { border: 'border-sky-400', header: 'bg-sky-500/10', text: 'text-sky-200' },
  defensa: { border: 'border-green-400', header: 'bg-green-500/10', text: 'text-green-200' },
  incursion: { border: 'border-red-400', header: 'bg-red-500/10', text: 'text-red-200' },
  acecho: { border: 'border-purple-400', header: 'bg-purple-500/10', text: 'text-purple-200' },
};

/**
 * Carta de runa del track: solo título y cara. El resto de mecánicas se
 * resuelven en la vista ampliada.
 */
export default function RuneCard({ rune, onRemove, onWarriorSummon, onWarriorFaceBEnter, flipped = false }) {
  const { language, translations } = useLanguage();
  const { trackerData } = useTracker();
  const {
    magicCannons,
    setMagicCannonLoaded,
    nodosOscuridad,
    addNewNodoOscuridad,
    activarNodoOscuridad,
    fillActiveNodesWithMissingColors,
    scenarioMonster,
    setScenarioMonster,
  } = useGame();
  const { mainBox, previewOtherBoxes } = useExpansions();
  const {
    toggleRuneEffect,
    setRuneEstadoCount,
    setRuneSkipTurn,
    setRunePreventTurnFlip,
    setRuneScenarioMonster,
    setPlacedRunes,
  } = useInitRunes();
  const { placedEnemies, setPlacedEnemies } = useInitEnemies();
  const [expanded, setExpanded] = useState(false);

  const tipo = rune.tipo;
  const applyEffect = rune.applyEffect !== false;
  const totalHeroes = trackerData.placedHeroes?.length || 0;
  const replacementValue = totalHeroes <= 2 ? '2' : totalHeroes <= 4 ? '3' : '4';
  const tone = TONES[tipo] || TONES.runa;
  const background = BACKGROUNDS[tipo] || BACKGROUNDS.runa;

  const ts = translations.scenarioCard || {};
  const ti = translations.trackerInit || {};
  const tea = translations.estadosAlterados || {};

  const isCaraB = rune.cara === 'B';
  const title = ts[rune.id] || rune.nombre || rune.id;
  const accion = ts[rune.accion];
  const accion2 = ts[rune.accion2];
  const y = ts.Y || 'Y';
  const nombre = ts[rune.nombre]?.replace('{x}', replacementValue) || rune.nombre;
  const actionLine = tipo === 'asalto'
    ? `${(isCaraB ? accion2 : accion) || ''} ${y}`.trim()
    : `${accion || ''} ${rune.numRunas || ''}`.trim();
  const estados = rune?.estadosAlterados || [];
  const tiempoConfig = ESTADOS_ALTERADOS.find((estado) => estado.id === 'TIEMPO');
  const tiempoEstado = estados.find((estado) => estado.id === 'TIEMPO');
  const tiempoCount = tiempoEstado?.count || 0;
  const mecanicaEspecialConfig = ESTADOS_ALTERADOS.find((estado) => estado.id === 'MECANICA_ESPECIAL');
  const mecanicaEspecialEstado = estados.find((estado) => estado.id === 'MECANICA_ESPECIAL');
  const mecanicaEspecialCount = mecanicaEspecialEstado?.count || 0;
  const showMecanicaEspecial = (tipo === 'runa' || tipo === 'incursion') && mainBox === 'apocalypse';
  const skipTurnOnTimeZero = rune.skipTurnOnTimeZero === true;
  const isAtroz = rune.id === 'incursion_despertar_atroz';
  const preventTurnFlip = rune.preventTurnFlip === true;
  const needsScenarioMonster = tipo === 'incursion' && !rune.incursion?.fixedMonsterId;
  const scenarioCampaigns = previewOtherBoxes ? ['core', 'awakenings'] : [mainBox || 'core'];
  const allowedScenarioMonsters = Array.from(new Map(
    scenarioCampaigns
      .flatMap((campaign) => getScenarioMonstersForCampaign(campaign))
      .map((monster) => [monster.id, monster]),
  ).values());
  const assignedScenarioId = rune.scenarioMonsterId || (needsScenarioMonster ? scenarioMonster?.id : null);
  const assignedScenarioMonster = allowedScenarioMonsters.find((monster) => monster.id === assignedScenarioId)
    || ENEMIES.find((monster) => monster.id === assignedScenarioId && monster.cara !== 'B')
    || null;
  const scenarioOptions = assignedScenarioMonster
    && !allowedScenarioMonsters.some((monster) => monster.id === assignedScenarioMonster.id)
    ? [...allowedScenarioMonsters, assignedScenarioMonster]
    : allowedScenarioMonsters;
  const handleScenarioMonsterChange = (nextId) => {
    const previousId = assignedScenarioId || null;
    const nextMonster = nextId
      ? scenarioOptions.find((monster) => monster.id === nextId)
        || ENEMIES.find((monster) => monster.id === nextId && monster.cara !== 'B')
        || null
      : null;
    setRuneScenarioMonster(rune.uuid, nextId || null);
    if (previousId && scenarioMonster?.id === previousId) {
      setScenarioMonster(nextMonster);
    }
  };
  const setTiempo = (next) => {
    const max = tiempoConfig?.max || 4;
    const clamped = Math.max(0, Math.min(max, next));
    setRuneEstadoCount(rune.uuid, 'TIEMPO', clamped);
    if (
      rune.id === 'runa_despertar_furia'
      && clamped < tiempoCount
      && tiempoCount > 0
    ) {
      applyFuriaDecrease(clamped);
    }
  };

  const setMecanicaEspecial = (next) => {
    const max = mecanicaEspecialConfig?.max || 4;
    const clamped = Math.max(0, Math.min(max, next));
    setRuneEstadoCount(rune.uuid, 'MECANICA_ESPECIAL', clamped);
  };

  const applyFuriaDecrease = (nextTiempo) => {
    if (tiempoCount > 0 && nextTiempo === 0) {
      const unloaded = magicCannons.filter((cannon) => !cannon.loaded);
      unloaded.forEach((cannon) => setMagicCannonLoaded(cannon.id, true));
      if (unloaded.length > 0) {
        appendGameLog('event', `🔥 Furia del Cosechador: se recargan ${unloaded.length} cañones mágicos.`);
      }
    }
    const bossEntry = placedEnemies.find((entry) => entry.enemy?.id === 'soul_harvester_boss');
    if (!bossEntry || getSoulHarvesterTime(bossEntry.enemy) <= 0) return;
    const estados = [...(bossEntry.enemy.estadosAlterados || [])];
    const index = estados.findIndex((estado) => estado.id === 'TIEMPO');
    if (index === -1) estados.push({ id: 'TIEMPO', count: 0 });
    else estados[index] = { ...estados[index], count: Math.max(0, (estados[index].count || 0) - 1) };
    const decremented = { ...bossEntry.enemy, estadosAlterados: estados };
    const result = getSoulHarvesterTime(decremented) === 0
      ? resolveSoulHarvesterTimeZero(decremented)
      : { enemy: decremented, triggered: false };
    setPlacedEnemies((prev) => prev.map((entry) => (
      entry.enemy?.uuid === bossEntry.enemy.uuid ? { ...entry, enemy: result.enemy } : entry
    )));
    if (result.triggered) {
      const statesText = result.states.length > 0
        ? result.states.map((estado) => `${formatEstadoAlterado(estado.id, translations.estadosAlterados)} ×${estado.count}`).join(', ')
        : 'sin estados alterados';
      appendGameLog(
        'event',
        `⏳ Cosechador de Almas: Ficha de Tiempo a 0. Estados: ${statesText}. Pierde ${result.damage} de vida (${result.vidaAntes} → ${result.vidaDespues}). Se selecciona la runa gris.`,
      );
    }
  };

  const reduceFuriaTime = () => {
    setTiempo(tiempoCount - 1);
  };

  const canFlip = tipo === 'runa' || tipo === 'incursion';
  const flipCard = () => {
    const source = tipo === 'runa'
      ? [...RUNAS, ...RUNAS_DESPERTAR, ...RUNAS_APOCALIPSIS]
      : [...INCURSION, ...INCURSION_DESPERTAR, ...INCURSION_APOCALIPSIS];
    const caraDestino = rune.cara === 'A' ? 'B' : 'A';
    const nueva = source.find((card) => card.id === rune.id && card.cara === caraDestino);
    if (!nueva) return;
    setPlacedRunes(prev => prev.map(item => (
      item.rune.uuid === rune.uuid
        ? { ...item, rune: { ...item.rune, ...nueva, cara: caraDestino, lastDrawnColors: [] } }
        : item
    )));
    if (rune.id === 'runa_apocalipsis_guarida_guerrera' && caraDestino === 'B') {
      onWarriorFaceBEnter?.(rune.uuid);
    }
  };

  const isEnglish = language === 'en';
  const hungerBonus = rune.hungerDamageBonus || 0;
  const activeNodes = nodosOscuridad.filter((nodo) => nodo.estado === 'activa').length;

  const addHungerBonus = () => {
    setPlacedRunes((prev) => prev.map((entry) => (
      entry.rune.uuid === rune.uuid
        ? { ...entry, rune: { ...entry.rune, hungerDamageBonus: (entry.rune.hungerDamageBonus || 0) + 1 } }
        : entry
    )));
    appendGameLog(
      'event',
      `🏹 ${title}: +1 al daño de las cartas del Jinete del Hambre (bonificación total +${hungerBonus + 1}).`,
    );
  };

  const createActivatedNode = () => {
    const nodo = addNewNodoOscuridad();
    if (!nodo) return;
    activarNodoOscuridad(nodo.id);
    appendGameLog('event', `🌑 ${title}: se crea un Nodo de Oscuridad activado.`);
  };

  const fillActiveNodes = () => {
    fillActiveNodesWithMissingColors();
    appendGameLog('event', `🌑 ${title}: se completan los colores faltantes de los nodos activos.`);
  };

  const renderMechanics = () => {
    if (tipo === 'asalto') {
      return (
        <div className="space-y-1 text-center">
          <div className="font-bold">{isCaraB ? accion2 : accion} {y}</div>
          <div className="font-bold">{isCaraB ? accion : accion2}</div>
        </div>
      );
    }

    if (rune.pasos?.length) {
      return (
        <div className="space-y-2 text-left">
          {rune.pasos.map((paso, index) => (
            <p key={`${rune.id}-${index}`} className="text-sm leading-relaxed text-slate-200">
              <RulesText text={paso} />
            </p>
          ))}
        </div>
      );
    }

    return (
      <div className="space-y-1 text-center">
        <div className="font-bold">{accion} {rune.numRunas || ''}</div>
        <div>{nombre}</div>
      </div>
    );
  };

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={() => setExpanded(true)}
        className={`relative block w-full overflow-hidden rounded-xl border border-black/40 text-left shadow-md transition hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 ${flipped ? 'card-flip' : ''}`}
        style={{ aspectRatio: '756 / 1087' }}
        aria-label={`${title}${rune.cara ? ` · ${ti.cara || 'Cara'} ${rune.cara}` : ''}`}
      >
        <img src={background} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" decoding="async" />
        <span className="absolute left-1/2 top-[5.5%] flex w-[82%] -translate-x-1/2 flex-col items-center text-center">
          <span data-testid="rune-card-title" className="w-full text-center">
            <FitText
              text={title}
              baseSize={12}
              minSize={8}
              className="font-black uppercase leading-[1.05] text-amber-100 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]"
            />
          </span>
          {actionLine && (
            <span className="mt-0.5 w-full truncate text-[0.48rem] font-semibold leading-tight text-white/90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
              {actionLine}
            </span>
          )}
        </span>
        {rune.cara && (
          <span
            data-testid="rune-card-footer"
            className="absolute bottom-[17%] left-1/2 flex w-[72%] -translate-x-1/2 items-center justify-center gap-1 text-[0.55rem] font-black text-slate-800"
          >
            <RiArrowTurnBackLine className="text-[0.55rem]" />
            {ti.cara || 'Cara'} {rune.cara}
            <RiArrowTurnForwardLine className="text-[0.55rem]" />
          </span>
        )}
        {(tiempoCount > 0 || (showMecanicaEspecial && mecanicaEspecialCount > 0)) && (
          <span className="absolute right-1 top-1 flex flex-col items-end gap-0.5">
            {tiempoCount > 0 && (
              <span className="flex items-center gap-0.5 rounded-full bg-slate-950/85 px-1 py-0.5 text-[0.55rem] font-bold text-amber-100">
                {tiempoConfig?.imagen && <img src={tiempoConfig.imagen} alt="" className="h-3.5 w-3.5 rounded-full" />}
                {tiempoCount}
              </span>
            )}
            {showMecanicaEspecial && mecanicaEspecialCount > 0 && (
              <span
                data-testid="rune-special-mechanic-badge"
                className="flex items-center gap-0.5 rounded-full bg-slate-950/85 px-1 py-0.5 text-[0.55rem] font-bold text-violet-100"
              >
                {mecanicaEspecialConfig?.imagen && (
                  <img src={mecanicaEspecialConfig.imagen} alt="" className="h-3.5 w-3.5 rounded-full" />
                )}
                {mecanicaEspecialCount}
              </span>
            )}
          </span>
        )}
      </button>

      {expanded && createPortal(
        <div className="layer-modal fixed inset-0 flex items-center justify-center bg-black/70 p-4" role="presentation">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`rune-title-${rune.uuid}`}
            className={`relative flex max-h-[86vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border bg-slate-900/95 text-slate-100 shadow-2xl ${tone.border}`}
          >
            <div className={`flex items-start gap-3 border-b border-slate-700/80 px-5 py-4 ${tone.header}`}>
              <div className="min-w-0">
                <p className="text-[0.6rem] font-bold uppercase tracking-[0.25em] text-emerald-300">
                  {ti.runeCard || 'Carta de runa'}
                </p>
                <h2 id={`rune-title-${rune.uuid}`} className="mt-1 break-words text-center text-xl font-black text-slate-50">
                  {title}
                </h2>
                {rune.subtitulo && (
                  <p className="mt-1 text-center text-[0.65rem] font-bold uppercase tracking-[0.18em] text-amber-200/80">
                    {language === 'en' ? rune.subtituloEn || rune.subtitulo : rune.subtitulo}
                  </p>
                )}
                <p className="mt-0.5 text-xs text-slate-400">
                  {tipo}
                  {rune.cara ? ` · ${ti.cara || 'Cara'} ${rune.cara}` : ''}
                </p>
              </div>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
              <div className={`rounded-xl border border-slate-700/80 bg-slate-950/60 p-4 text-sm ${tone.text}`}>
                {renderMechanics()}
                {rune.descripcion && !rune.pasos?.length && (
                  <p className="mt-2 border-t border-slate-700/60 pt-2 text-left text-xs leading-relaxed text-slate-300">
                    <RulesText text={ts[rune.descripcionKey] || rune.descripcion} />
                  </p>
                )}
              </div>

              {(tipo === 'runa' || tipo === 'incursion') && (
                <div
                  className="rounded-lg border border-amber-700/60 bg-amber-950/25 px-2 py-1.5"
                  data-testid="rune-time-control"
                  title={rune.timeStartsOnTurn
                    ? (isEnglish ? 'It gains its first time token on its first turn, then loses 1 each turn.' : 'Gana su primera ficha al llegar su primer turno y después pierde 1 cada turno.')
                    : (ti.tiempoCartaAyuda || 'Al llegar el turno de esta carta se retira 1 ficha de tiempo.')}
                >
                  <div className="flex items-center gap-1.5">
                    {tiempoConfig?.imagen && (
                      <img src={tiempoConfig.imagen} alt="" className="h-4 w-4 rounded-full" />
                    )}
                    <span className="min-w-0 flex-1 truncate text-[0.6rem] font-bold uppercase tracking-wide text-amber-200">
                      {ti.gestionTiempo || ti.fichasTiempo || 'Fichas de Tiempo'}
                    </span>
                    <span className="min-w-5 text-center text-sm font-black text-amber-100" data-testid="rune-time-value">{tiempoCount}</span>
                    <button
                      type="button"
                      onClick={() => setTiempo(tiempoCount - 1)}
                      disabled={tiempoCount <= 0}
                      aria-label={ti.quitarTiempo || 'Quitar ficha de tiempo'}
                      className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-700 text-xs font-black text-white hover:bg-slate-600 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={() => setTiempo(tiempoCount + 1)}
                      aria-label={ti.anadirTiempo || 'Añadir ficha de tiempo'}
                      className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-700 text-xs font-black text-white hover:bg-amber-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={() => setTiempo(0)}
                      disabled={tiempoCount <= 0}
                      aria-label={ti.reiniciarTiempo || 'Reiniciar fichas de tiempo'}
                      className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-600 text-[0.65rem] font-black text-slate-200 hover:bg-slate-700 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                    >
                      ↺
                    </button>
                  </div>
                  {!rune.timeStartsOnTurn && (
                    <label className="mt-1 flex cursor-pointer items-center justify-between gap-2 border-t border-amber-800/40 pt-1 text-[0.55rem] font-semibold text-amber-100/90">
                      <span>{ti.saltarTurnoAlCero || 'Saltar turno al llegar a 0'}</span>
                      <input
                        type="checkbox"
                        checked={skipTurnOnTimeZero}
                        onChange={(event) => setRuneSkipTurn(rune.uuid, event.target.checked)}
                        aria-label={ti.saltarTurnoAlCero || 'Saltar turno al llegar a 0'}
                        className="h-3.5 w-3.5 accent-amber-500"
                      />
                    </label>
                  )}
                  {rune.id === 'runa_despertar_furia' && (
                    <button
                      type="button"
                      onClick={reduceFuriaTime}
                      disabled={tiempoCount <= 0 && !placedEnemies.some((entry) => entry.enemy?.id === 'soul_harvester_boss')}
                      className="mt-1 min-h-6 w-full rounded-md bg-amber-700 px-2 text-[0.58rem] font-bold text-white hover:bg-amber-600 disabled:opacity-40"
                    >
                      {ti.runaFuriaTime || 'Retirar 1 Ficha de Tiempo de esta carta y del Cosechador'}
                    </button>
                  )}
                </div>
              )}

              {showMecanicaEspecial && (
                <div
                  className="rounded-lg border border-violet-700/60 bg-violet-950/25 px-2 py-1.5"
                  data-testid="rune-special-mechanic-control"
                  title={ti.mecanicaEspecialCartaAyuda || 'Al llegar el turno de esta carta se retira 1 ficha de mecánica especial.'}
                >
                  <div className="flex items-center gap-1.5">
                    {mecanicaEspecialConfig?.imagen && (
                      <img src={mecanicaEspecialConfig.imagen} alt="" className="h-4 w-4 rounded-full" />
                    )}
                    <span className="min-w-0 flex-1 truncate text-[0.6rem] font-bold uppercase tracking-wide text-violet-200">
                      {ti.gestionMecanicaEspecial || 'Fichas de Mecánica Especial'}
                    </span>
                    <span className="min-w-5 text-center text-sm font-black text-violet-100" data-testid="rune-special-mechanic-value">
                      {mecanicaEspecialCount}
                    </span>
                    <button
                      type="button"
                      onClick={() => setMecanicaEspecial(mecanicaEspecialCount - 1)}
                      disabled={mecanicaEspecialCount <= 0}
                      aria-label={ti.quitarMecanicaEspecial || 'Quitar ficha de mecánica especial'}
                      className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-700 text-xs font-black text-white hover:bg-slate-600 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={() => setMecanicaEspecial(mecanicaEspecialCount + 1)}
                      aria-label={ti.anadirMecanicaEspecial || 'Añadir ficha de mecánica especial'}
                      className="flex h-6 w-6 items-center justify-center rounded-md bg-violet-700 text-xs font-black text-white hover:bg-violet-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={() => setMecanicaEspecial(0)}
                      disabled={mecanicaEspecialCount <= 0}
                      aria-label={ti.reiniciarMecanicaEspecial || 'Reiniciar fichas de mecánica especial'}
                      className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-600 text-[0.65rem] font-black text-slate-200 hover:bg-slate-700 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
                    >
                      ↺
                    </button>
                  </div>
                </div>
              )}

              {needsScenarioMonster && (
                <div
                  data-testid="incursion-scenario-panel"
                  className="space-y-1.5 rounded-lg border border-red-700/50 bg-red-950/20 p-2"
                >
                  <p className="text-[0.6rem] font-bold uppercase tracking-wide text-red-200">
                    {ti.incursionScenarioMonster || 'Monstruo de escenario de esta incursión'}
                  </p>
                  <div className="flex items-center gap-2">
                    {assignedScenarioMonster?.imagen && (
                      <img
                        src={assignedScenarioMonster.imagen}
                        alt=""
                        className="h-9 w-9 shrink-0 object-contain"
                      />
                    )}
                    <select
                      data-testid="incursion-scenario-select"
                      aria-label={ti.incursionScenarioMonster || 'Monstruo de escenario de esta incursión'}
                      value={assignedScenarioMonster?.id || ''}
                      onChange={(event) => handleScenarioMonsterChange(event.target.value)}
                      className="min-h-8 min-w-0 flex-1 rounded-md border border-slate-600 bg-slate-900 px-1.5 text-xs text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
                    >
                      {!assignedScenarioMonster && (
                        <option value="">{ti.incursionScenarioNone || 'Sin monstruo asignado'}</option>
                      )}
                      {scenarioOptions.map((monster) => (
                        <option key={monster.id} value={monster.id}>
                          {getScenarioMonsterName(monster, translations)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {rune.id === 'runa_apocalipsis_guarida_hambre' && (
                <div className="rounded-lg border border-orange-700/50 bg-orange-950/25 p-2" data-testid="hunger-rune-actions">
                  {rune.cara === 'A' ? (
                    <div className="space-y-1.5">
                      <p className="text-[0.6rem] font-bold uppercase tracking-wide text-orange-200">
                        {isEnglish ? 'Gathering' : 'Reunión'} · {activeNodes} {isEnglish ? 'active nodes' : 'nodos activos'}
                      </p>
                      <div className="grid gap-1 sm:grid-cols-2">
                        <button
                          type="button"
                          data-testid="hunger-create-node"
                          onClick={createActivatedNode}
                          className="min-h-8 rounded-md border border-orange-500/50 bg-orange-900/50 px-2 text-[0.65rem] font-bold text-orange-100 hover:bg-orange-800/60"
                        >
                          {isEnglish ? 'Create activated node' : 'Crear nodo activado'}
                        </button>
                        <button
                          type="button"
                          data-testid="hunger-fill-nodes"
                          onClick={fillActiveNodes}
                          disabled={activeNodes === 0}
                          className="min-h-8 rounded-md border border-amber-500/50 bg-amber-900/40 px-2 text-[0.65rem] font-bold text-amber-100 hover:bg-amber-800/60 disabled:opacity-40"
                        >
                          {isEnglish ? 'Fill missing colors' : 'Rellenar colores faltantes'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="text-[0.65rem] font-bold text-orange-100">
                        {isEnglish ? 'Rider damage bonus' : 'Bonificación de daño del Jinete'}
                      </span>
                      <span data-testid="hunger-damage-bonus" className="rounded bg-slate-950/60 px-2 py-1 text-sm font-black text-amber-100">
                        +{hungerBonus}
                      </span>
                      <button
                        type="button"
                        data-testid="hunger-add-damage"
                        onClick={addHungerBonus}
                        className="ml-auto min-h-8 rounded-md bg-orange-700 px-3 text-xs font-bold text-white hover:bg-orange-600"
                      >
                        +1
                      </button>
                    </div>
                  )}
                </div>
              )}

              {rune.id === 'runa_apocalipsis_guarida_guerrera' && (
                <div className="rounded-lg border border-rose-700/50 bg-rose-950/25 p-2" data-testid="warrior-rune-actions">
                  {rune.cara === 'A' ? (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[0.65rem] font-bold text-rose-100">
                        {isEnglish ? 'Summon Garoth Revenants' : 'Invocar Espectros de Garoth'}
                      </span>
                      <button
                        type="button"
                        data-testid="warrior-summon"
                        onClick={() => onWarriorSummon?.(rune.uuid, 'revenants')}
                        className="min-h-8 rounded-md bg-rose-700 px-3 text-xs font-bold text-white hover:bg-rose-600"
                      >
                        {isEnglish ? 'Summon' : 'Invocar'}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <span className="block text-[0.65rem] font-bold text-rose-100">
                        {isEnglish ? 'Summon according to the party Outcomes' : 'Invocar según las consecuencias del grupo'}
                      </span>
                      <button
                        type="button"
                        data-testid="warrior-summon-dunedancer"
                        onClick={() => onWarriorSummon?.(rune.uuid, 'dunedancer')}
                        className="w-full min-h-8 rounded-md bg-rose-700 px-3 text-xs font-bold text-white hover:bg-rose-600"
                      >
                        {isEnglish ? 'Summon Hellscarian Dunedancer' : 'Invocar Surcadora Avernal'}
                      </button>
                      <button
                        type="button"
                        data-testid="warrior-summon-condottieri"
                        onClick={() => onWarriorSummon?.(rune.uuid, 'condottieri')}
                        className="w-full min-h-8 rounded-md bg-rose-700 px-3 text-xs font-bold text-white hover:bg-rose-600"
                      >
                        {isEnglish ? 'Summon Umbralian Condottieri' : 'Invocar Condotiero Umbraliano'}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {estados.filter((estado) => estado.count > 0 && estado.id !== 'TIEMPO' && estado.id !== 'MECANICA_ESPECIAL').length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {estados.filter((estado) => estado.count > 0 && estado.id !== 'TIEMPO' && estado.id !== 'MECANICA_ESPECIAL').map((estado) => {
                    const estadoConfig = ESTADOS_ALTERADOS.find((item) => item.id === estado.id);
                    if (!estadoConfig) return null;
                    return (
                      <span key={estado.id} className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-800/80 px-2 py-1 text-xs text-slate-200">
                        <img src={estadoConfig.imagen} alt={estadoConfig.texto} className="h-5 w-5 rounded-full" />
                        {tea[estadoConfig.texto] || estadoConfig.texto} ×{estado.count}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>

            <div
              className="space-y-2 border-t border-slate-700/80 bg-slate-950/60 px-4 py-3"
              data-testid="rune-card-actions"
            >
              <div className="grid grid-cols-2 gap-2">
                {canFlip && (
                  <button
                    type="button"
                    onClick={flipCard}
                    className="flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-purple-500/50 bg-purple-950/40 px-2.5 text-xs font-bold text-purple-100 transition hover:border-purple-400/70 hover:bg-purple-900/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300"
                  >
                    <span aria-hidden="true">🔄</span>
                    {ti.voltearCarta || 'Voltear'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => toggleRuneEffect(rune.uuid)}
                  aria-pressed={applyEffect}
                  className={`flex min-h-9 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 ${canFlip ? '' : 'col-span-2'} ${
                    applyEffect
                      ? 'border-emerald-500/50 bg-emerald-950/40 text-emerald-100 hover:bg-emerald-900/50'
                      : 'border-slate-600 bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <span aria-hidden="true">{applyEffect ? '●' : '○'}</span>
                  {ti.applyEffect || 'Aplicar efecto'}: {applyEffect ? 'Sí' : 'No'}
                </button>
                {isAtroz && (
                  <label className="col-span-2 flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-red-800/60 bg-red-950/20 px-2.5 py-2 text-[0.65rem] font-semibold text-red-100">
                    <span>{ti.atrozPreventTurnFlip || 'No voltear al llegar su turno'}</span>
                    <input
                      type="checkbox"
                      checked={preventTurnFlip}
                      onChange={(event) => setRunePreventTurnFlip(rune.uuid, event.target.checked)}
                      aria-label={ti.atrozPreventTurnFlip || 'No voltear al llegar su turno'}
                      className="h-3.5 w-3.5 accent-red-500"
                    />
                  </label>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onRemove(rune.uuid);
                    setExpanded(false);
                  }}
                  className="min-h-9 flex-1 rounded-lg border border-red-500/40 bg-red-950/40 px-3 text-xs font-bold text-red-200 transition hover:bg-red-900/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
                >
                  {ti.eliminarRuna || 'Eliminar'}
                </button>
                <button
                  type="button"
                  onClick={() => setExpanded(false)}
                  className="min-h-9 flex-1 rounded-lg bg-emerald-600 px-4 text-xs font-bold text-white transition hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

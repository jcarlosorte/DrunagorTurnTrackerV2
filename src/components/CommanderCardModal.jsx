// src/components/CommanderCardModal.jsx
import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '@/context/LanguageContext';
import { useGame } from '@/context/GameContext';
import { useTracker } from '@/context/TrackerContext';
import { useInitEnemies } from '@/context/InitEnemiesContext';
import { useInitRunes } from '@/context/initRunesContext';
import { CARTAS_COMANDANTE, CARTAS_JEFE } from '@/data/cartasEspeciales';
import { formatCardText } from '@/utils/cardText';
import { getAralAllAttackValues, isAralAllAttacksCard } from '@/utils/aralAttacks';
import { isCommanderAttackCardHidden } from '@/utils/unawareMonsters';
import { getFamineHungerDamageBonusForCard } from '@/utils/famineHorseman';
import { GiSwordWound } from 'react-icons/gi';
import PlagueNodeActions from '@/components/track/PlagueNodeActions';
import CommanderDeckPanel from '@/components/track/CommanderDeckPanel';
import RulesText from '@/components/RulesText';

const WAKENED_KEYWORDS = [
  'héroe menos corrompido',
  'héroe más corrompido',
  'héroes a cualquier alcance',
  'ficha de tiempo',
  'aura sombría',
  'least corrupted hero',
  'most corrupted hero',
  'heroes at any range',
  'time token',
  'dark aura',
  'daño',
  'fatiga',
  'maldición',
  'pesadillas',
  'pesadilla',
  'condiciones',
  'genera',
  'damage',
  'fatigue',
  'curse',
  'nightmares',
  'nightmare',
  'conditions',
  'generate',
];

const WAKENED_KEYWORD_PATTERN = new RegExp(
  `\\b(${WAKENED_KEYWORDS.sort((a, b) => b.length - a.length).join('|')})\\b`,
  'gi',
);

const PLAGUE_KEYWORDS = [
  'héroe más débil',
  'héroe más fuerte',
  'héroe más corrupto',
  'héroe más corrompido',
  'héroe más cansado',
  'héroe agarrado',
  'marcas oscuras',
  'marca oscura',
  'nodo de oscuridad',
  'ficha de generación',
  'espectros de garoth',
  'fichas de recurso',
  'ficha de recurso',
  'pilas de runas',
  'pila de runas',
  'condiciones',
  'condición',
  'no prevenible',
  'daño',
  'veneno',
  'intimidar',
  'derribo',
  'agarrado',
  'enlaza',
  'desenlaza',
  'asalta',
  'absorbe',
  'arrastrados',
  'arrastra',
  'alcance',
  'arpones',
  'manifiesta',
  'invocan',
  'invoca',
  'salud',
  'runas',
  'runa',
  'weakest hero',
  'strongest hero',
  'most corrupted hero',
  'most tired hero',
  'grabbed hero',
  'dark marks',
  'dark mark',
  'darkness node',
  'generation tile',
  'garoth specters',
  'resource tokens',
  'resource token',
  'rune piles',
  'rune pile',
  'conditions',
  'condition',
  'unpreventable',
  'damage',
  'venom',
  'intimidate',
  'knockdown',
  'grabbed',
  'lay',
  'claim',
  'charge',
  'absorb',
  'assaults',
  'assault',
  'dragged',
  'drag',
  'range',
  'harpoons',
  'manifest',
  'invokes',
  'invoke',
  'health',
  'runes',
  'rune',
];

const PLAGUE_KEYWORD_PATTERN = new RegExp(
  `(${PLAGUE_KEYWORDS.sort((a, b) => b.length - a.length).join('|')})`,
  'gi',
);

const pushWakenedKeywords = (target, text, keyPrefix) => {
  const parts = text.split(WAKENED_KEYWORD_PATTERN);
  parts.forEach((part, index) => {
    if (!part) return;
    if (index % 2 === 1) {
      target.push(
        <span key={`${keyPrefix}-kw-${index}`} className="font-bold text-sky-400">
          {part.toUpperCase()}
        </span>,
      );
    } else {
      target.push(<RulesText key={`${keyPrefix}-txt-${index}`} text={part} />);
    }
  });
};

const pushPlagueKeywords = (target, text, keyPrefix) => {
  const parts = text.split(PLAGUE_KEYWORD_PATTERN);
  parts.forEach((part, index) => {
    if (!part) return;
    if (index % 2 === 1) {
      target.push(
        <span key={`${keyPrefix}-plague-${index}`} className="font-bold text-amber-300">
          {part.toUpperCase()}
        </span>,
      );
    } else {
      target.push(<RulesText key={`${keyPrefix}-txt-${index}`} text={part} />);
    }
  });
};

const CommanderCardModal = ({ carta, onClose, onDelete, onSummonRevenants, onDrawPolymorphCard }) => {
  const { translations } = useLanguage();
  const { getRuneCount, unawareMonsters, polymorphMonsterDeck } = useGame();
  const { trackerData } = useTracker();
  const closeRef = useRef(null);
  const titleId = useId();
  const [wisdomCubes, setWisdomCubes] = useState(0);
  const [drawnCard, setDrawnCard] = useState(null);
  const [warRevenantSummoned, setWarRevenantSummoned] = useState(false);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);
  const ta = translations.cartas_ataque || {};
  const ttr = translations.defensaCard.cartas_trad || {};
  const ti = translations.trackerInit || {};
  const hiddenByUnaware = isCommanderAttackCardHidden(carta, unawareMonsters);
  const { placedEnemies, setPlacedEnemies } = useInitEnemies();
  const { placedRunes } = useInitRunes();
  const commander = placedEnemies.find((entry) => entry.enemy.uuid === carta.sourceEnemyUUID)?.enemy;
  const baseAttack = Number(commander?.ataque) || 0;
  const selectedHeroes = trackerData.heroes;
  const numHeroes = Math.min(selectedHeroes.length, 5);
  const numRunasColor = getRuneCount(carta.id === 'cmd_12' ? 'azul' : carta.rune);
  const showAralAllAttacks = commander?.id === 'aralhezec' && isAralAllAttacksCard(carta.id);
  const aralValues = getAralAllAttackValues(numRunasColor);
  const nombre = ta.nombre?.[carta.capacidades] || ta.nombre?.[`${carta.id}_${carta.cara}`] || ta.nombre?.[carta.id] || carta.nombre;
  const nombreEnemy = carta.nombreEnemy;
  const isWakenedCard = ['boss_26', 'boss_27', 'boss_28', 'boss_29', 'boss_30'].includes(carta.id);
  const isPlagueHorsemenCard = carta.idJefe === 'plague_horsemen';
  const isWarHorsemenCard = carta.idJefe === 'war_horsemen';
  const isFamineHorsemanCard = carta.idJefe === 'famine_horsemen';
  const isHorsemenCard = isPlagueHorsemenCard || isWarHorsemenCard || isFamineHorsemanCard;
  const famineHungerBonus = getFamineHungerDamageBonusForCard(carta, placedRunes);
  const famineHungerHint = (ta.famineHungerBonusHint
    || 'Bonificación de daño del Jinete del Hambre: +{value}. Se suma a la X de esta carta.')
    .replace('{value}', String(famineHungerBonus));
  const xValue = numRunasColor + famineHungerBonus;
  const plagueNodeMode = carta.id === 'boss_34'
    ? 'link'
    : carta.id === 'boss_35'
      ? 'absorb'
      : carta.id === 'boss_36'
        ? 'link'
        : carta.id === 'boss_37'
          ? 'absorb'
          : ['boss_41', 'boss_43'].includes(carta.id)
            ? 'absorb'
            : null;
  const warRevenantCount = Math.floor(numRunasColor / 2);
  const timeCount = (carta.estadosAlterados || []).find((estado) => estado.id === 'TIEMPO')?.count || 0;
  const setTime = (next) => {
    const count = Math.max(0, Math.min(4, next));
    setPlacedEnemies((prev) => prev.map((entry) => {
      if (entry.enemy.uuid !== carta.uuid) return entry;
      const estados = [...(entry.enemy.estadosAlterados || [])];
      const index = estados.findIndex((estado) => estado.id === 'TIEMPO');
      if (index === -1) estados.push({ id: 'TIEMPO', count });
      else estados[index] = { ...estados[index], count };
      return { ...entry, enemy: { ...entry.enemy, estadosAlterados: estados } };
    }));
  };
  const flipWakenedCard = () => {
    const hasBack = CARTAS_JEFE.some((item) => item.id === carta.id && item.cara === 'B');
    if (!hasBack) {
      setPlacedEnemies((prev) => prev.map((entry) => (
        entry.enemy.uuid === carta.uuid
          ? { ...entry, enemy: { ...entry.enemy, bocaAbajo: !entry.enemy.bocaAbajo } }
          : entry
      )));
      return;
    }
    const nextFace = carta.cara === 'A' ? 'B' : 'A';
    const definition = CARTAS_JEFE.find((item) => item.id === carta.id && item.cara === nextFace);
    setPlacedEnemies((prev) => prev.map((entry) => {
      if (entry.enemy.uuid !== carta.uuid) return entry;
      const estados = (entry.enemy.estadosAlterados || []).map((estado) => (
        estado.id === 'TIEMPO' ? { ...estado, count: 2 } : estado
      ));
      return {
        ...entry,
        enemy: {
          ...entry.enemy,
          cara: nextFace,
          capacidades: definition?.capacidades || entry.enemy.capacidades,
          bocaAbajo: false,
          estadosAlterados: estados,
        },
      };
    }));
  };

  if (hiddenByUnaware) {
    return createPortal(
      <div className="layer-modal fixed inset-0 flex items-center justify-center bg-black/70 p-4" role="presentation">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          data-testid="commander-unaware-modal"
          className="relative flex max-h-[86vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-amber-500/60 bg-slate-900/95 text-slate-100 shadow-2xl"
        >
          <div className="flex items-start justify-between gap-3 border-b border-slate-700/80 px-5 pb-3 pt-5">
            <div className="min-w-0">
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.25em] text-emerald-300">
                {ta.ataqueC || 'Acción de Comandante'}
              </p>
              <h2 id={titleId} className="mt-1 text-lg font-black text-slate-50 sm:text-xl">
                {ti.unawareHiddenAttackCardTitle || 'Carta de ataque oculta'}
              </h2>
            </div>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label={translations.trackerSelect?.close || 'Cerrar'}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-sm text-slate-200 hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4">
            <p className="mb-3 text-sm text-slate-300">
              {ti.unawareHiddenAttackCardHint || 'Robar una carta para revelar su efecto'}
            </p>
            <CommanderDeckPanel
              testIdPrefix="commander-unaware-deck"
              remaining={polymorphMonsterDeck?.deck?.length || 0}
              discardCount={polymorphMonsterDeck?.discarded?.length || 0}
              drawCount={1}
              labels={{
                commanderDeckTitle: ti.unawareDeckTitle || 'Comportamiento Errático',
                commanderDeckDraw: ti.unawareDeckDraw || 'Robar carta',
              }}
              showTitle={false}
              showStats={false}
              onDraw={() => onDrawPolymorphCard?.(carta.sourceEnemyUUID)}
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-700/80 px-5 py-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-9 rounded-lg bg-emerald-600 px-4 text-xs font-bold text-white transition hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
            >
              {ti.close || 'Cerrar'}
            </button>
          </div>
        </div>
      </div>,
      document.body
    );
  }
  
  let capacidad = ta.capacidad?.[carta.capacidades] || ta.capacidad?.[`${carta.id}_${carta.cara}`] || ta.capacidad?.[carta.id] || carta.capacidad;
  
  if (capacidad) {
    // 1. Sustituimos valores numéricos dinámicos
    capacidad = capacidad
      .replaceAll('{X_H}', numHeroes)
      .replaceAll('{X_HALF_UP}', Math.ceil(xValue / 2))
      .replaceAll('{X_HALF}', Math.floor(xValue / 2))
      .replaceAll('{X+4}', xValue + 4)
      .replaceAll('{X+3}', xValue + 3)
      .replaceAll('{X+2}', xValue + 2)
      .replaceAll('{X}', xValue)
      .replaceAll('{2*X}', xValue * 2)
      .replaceAll('{3*X}', xValue * 3)
      .replaceAll('{4*X}', xValue * 4);
    if (isWakenedCard) {
      capacidad = capacidad
        .replace(/\bX\b/g, String(numRunasColor))
        .replace(/\b(daño|fatiga|aura sombría|maldición|pesadillas?|condiciones)\b/gi, (word) => word.toUpperCase())
        .replace(/\b(damage|fatigue|dark aura|curse|nightmares?|conditions)\b/gi, (word) => word.toUpperCase());
    }
  
    // 2. Buscamos todas las palabras entre {}
    const regex = /\{([^}]+)\}/g;
    const partes = [];
    let lastIndex = 0;
    let match;
  
    while ((match = regex.exec(capacidad)) !== null) {
      const [fullMatch, key] = match;
      const start = match.index;
  
      // Ignorar las que tienen X (ya procesadas antes)
      if (!key.includes('X')) {
        // Agregar texto antes de la llave
        if (start > lastIndex) {
          partes.push(capacidad.substring(lastIndex, start));
        }
  
        // Traducción desde ttr si existe, sino deja la original
        const traduccion = ttr[key] || key;
        
        // Agregar el span con estilo especial
        partes.push(
          <span key={start} className="text-blue-400 font-bold">
            {' '}{traduccion}{' '}
          </span>
        );
  
        lastIndex = start + fullMatch.length;
      }
    }
  
    // Agregar el resto del texto después de la última llave
    if (lastIndex < capacidad.length) {
      partes.push(capacidad.substring(lastIndex));
    }
  
    const finalPartes = [];
    partes.forEach((parte, i) => {
      if (typeof parte === 'string') {
        const frases = parte.split(/(\.)/);
        frases.forEach((token, idx) => {
          if (token === ".") {
            finalPartes.push(token); // Agregamos el punto original
            finalPartes.push(<br key={`br-${i}-${idx}`} />); // Luego el salto
          } else if (token.trim() !== "") {
            if (isHorsemenCard) {
              pushPlagueKeywords(finalPartes, token, `${i}-${idx}`);
            } else if (isWakenedCard) {
              pushWakenedKeywords(finalPartes, token, `${i}-${idx}`);
            } else {
              finalPartes.push(<RulesText key={`${i}-${idx}-txt`} text={token} />);
            }
          }
        });
      } else {
        // Si es un span, simplemente lo agregamos
        finalPartes.push(parte);
      }
    });
  
    capacidad = finalPartes;
  }


  return createPortal(
    <div className="layer-modal fixed inset-0 flex items-center justify-center bg-black/70 p-4" role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative flex max-h-[86vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border bg-slate-900/95 text-slate-100 shadow-2xl ${
          carta.categoria === 'overlord'
            ? 'border-purple-500/70'
            : carta.categoria === 'comandante' || carta.categoria === 'hero'
            ? 'border-yellow-500/60'
            : carta.categoria === 'jefe'
            ? 'border-purple-400/60'
            : 'border-slate-600'
        }`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-700/80 px-5 pb-3 pt-5">
          <div className="min-w-0">
            <p className="text-[0.6rem] font-bold uppercase tracking-[0.25em] text-emerald-300">
              {carta.categoria === 'overlord'
                ? ta.ataqueO || 'Acción de Señor Supremo'
                : carta.categoria === 'comandante'
                ? ta.ataqueC || 'Acción de Comandante'
                : carta.categoria === 'hero'
                ? ta.ataqueF || 'Acción de Héroe Caído'
                : carta.categoria === 'jefe'
                ? ta.ataqueB || 'Acción de Jefe'
                : 'Carta de acción'}
            </p>
            <h2 id={titleId} className="mt-1 truncate text-lg font-black text-slate-50 sm:text-xl">
              {nombre}
            </h2>
            {carta.expansionId === 'base' && (
              <span className="mt-1 inline-flex rounded-full bg-amber-400 px-2 py-0.5 text-[0.6rem] font-black uppercase tracking-wide text-slate-950">
                Base
              </span>
            )}
            {carta.expansionId === 'apocalypse_awakenings' && (
              <span className="mt-1 inline-flex rounded-full bg-violet-400 px-2 py-0.5 text-[0.6rem] font-black uppercase tracking-wide text-slate-950">
                Despertar
              </span>
            )}
            <p className="mt-0.5 truncate text-xs text-slate-400">
              {nombreEnemy || ''}
              {carta.rune ? ` · ${carta.rune}` : ''}
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={translations.trackerSelect?.close || 'Cerrar'}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-sm text-slate-200 hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {famineHungerBonus > 0 && (
            <div
              data-testid="famine-hunger-bonus-modal-badge"
              title={famineHungerHint}
              aria-label={famineHungerHint}
              className="mb-3 flex items-center gap-2 rounded-xl border border-red-500/50 bg-red-950/40 px-3 py-2 text-xs text-red-100"
            >
              <GiSwordWound className="h-4 w-4 shrink-0 text-red-300" aria-hidden="true" />
              <span>{famineHungerHint}</span>
            </div>
          )}
          <div className="rounded-xl border border-slate-700/80 bg-slate-950/60 p-4 text-sm leading-relaxed text-slate-200">
            {capacidad}
          </div>
          {showAralAllAttacks && (
            <div data-testid="aral-all-attacks" className="mt-3 rounded-xl border border-orange-700/60 bg-orange-950/30 p-3 text-xs text-orange-100">
              <p className="font-bold">{ta.aralAllAttacksTitle || 'Luego, ejecuta todos los ataques'}</p>
              <p className="mt-0.5 text-[0.68rem] opacity-80">
                {(ta.aralAllAttacksX || 'X = {x} (runas de la carta)').replace('{x}', String(numRunasColor))}
              </p>
              <ol className="mt-2 space-y-1.5">
                <li>
                  <span className="font-semibold">1. {ta.aralDragonBreath || 'Aliento de Dragón'}:</span>{' '}
                  {ta.aralDamage || 'Daño'} <strong className="text-amber-200">{aralValues.dragonBreath}</strong>{' '}
                  <span className="opacity-70">(2 + 2X)</span>
                </li>
                <li>
                  <span className="font-semibold">2. {ta.aralWingStrike || 'Golpe de Alas'}:</span>{' '}
                  {ta.aralDamage || 'Daño'} <strong className="text-amber-200">{aralValues.wingStrike}</strong>{' '}
                  <span className="opacity-70">(2 + X)</span> {ta.aralNotPreventable || 'No Prevenible'} y {ta.aralPush5 || 'Empujón 5'}
                </li>
                <li>
                  <span className="font-semibold">3. {ta.aralTailSwipe || 'Golpe de Cola'}:</span>{' '}
                  {ta.aralDamage || 'Daño'} <strong className="text-amber-200">{aralValues.tailSwipe}</strong>{' '}
                  <span className="opacity-70">(X)</span> {ta.aralNotPreventable || 'No Prevenible'} y {ta.aralKnockdown || 'Derribo'}
                </li>
              </ol>
            </div>
          )}
          {ta.nota?.[carta.id] && !carta.lista_capacidad?.includes('PASIVA') && (
            <p className="mt-3 rounded-lg border border-amber-700/50 bg-amber-950/30 p-3 text-xs text-amber-100">
              {ta.nota[carta.id]}
            </p>
          )}
          {plagueNodeMode && (
            <PlagueNodeActions
              mode={plagueNodeMode}
              sourceEnemyUUID={carta.sourceEnemyUUID}
            />
          )}
          {isWarHorsemenCard && carta.id === 'boss_39' && (
            <div
              data-testid="war-revenant-actions"
              className="mt-3 rounded-xl border border-rose-700/60 bg-rose-950/30 p-3 text-xs text-rose-100"
            >
              <p className="font-bold uppercase tracking-wide">
                {ta.warRevenantTitle || 'Invocar Espectros de Garoth'}
              </p>
              {warRevenantCount > 0 ? (
                <>
                  <p className="mt-1 text-rose-100/80">
                    {(ta.warRevenantHint
                      || 'Se invocan {n} (la mitad de X, redondeando hacia abajo), respetando los límites de invocación.')
                      .replace('{n}', String(warRevenantCount))}
                  </p>
                  <button
                    type="button"
                    data-testid="war-summon-revenants"
                    disabled={warRevenantSummoned || !onSummonRevenants}
                    onClick={async () => {
                      if (!onSummonRevenants || warRevenantCount <= 0) return;
                      await onSummonRevenants(warRevenantCount);
                      setWarRevenantSummoned(true);
                    }}
                    className="mt-2 min-h-8 rounded-lg border border-rose-500/60 bg-rose-800/60 px-3 py-1.5 font-bold text-rose-50 hover:bg-rose-700/60 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {(ta.warRevenantAction || 'Invocar {n} Espectro(s) de Garoth')
                      .replace('{n}', String(warRevenantCount))}
                  </button>
                </>
              ) : (
                <p className="mt-1 text-rose-100/80">
                  {ta.warRevenantNone || 'X es 0: no hay Espectros que invocar.'}
                </p>
              )}
            </div>
          )}
          {carta.id === 'cmd_12' && (
            <div className="mt-3 rounded-lg border border-sky-700/50 bg-sky-950/30 p-3 text-xs text-sky-100">
              <label htmlFor="commander-wisdom-cubes" className="block font-semibold">
                Cubos de Sabiduría descartados
              </label>
              <input
                id="commander-wisdom-cubes"
                type="number"
                min="0"
                value={wisdomCubes}
                onChange={(event) => setWisdomCubes(Math.max(0, Number(event.target.value) || 0))}
                className="mt-1 min-h-8 w-24 rounded border border-slate-600 bg-slate-900 px-2 text-white"
              />
              <p className="mt-1">
                Daño final: {numRunasColor} × {wisdomCubes} = {numRunasColor * wisdomCubes}
              </p>
            </div>
          )}
          {carta.id === 'cmd_4' && (
            <div className="mt-3 rounded-lg border border-amber-700/50 bg-amber-950/30 p-3 text-xs text-amber-100">
              <p className="font-semibold">Ataque del comandante</p>
              <p className="mt-1">Sin modificador: {baseAttack}</p>
              <p>Con Tirano (+{numRunasColor}): {baseAttack + numRunasColor}</p>
              <p className="mt-1 text-amber-200/80">
                El modificador es opcional: solo se aplica si no hay otro monstruo adyacente.
              </p>
            </div>
          )}
          {carta.id === 'cmd_16' && (
            <p className="mt-3 rounded-lg border border-red-700/50 bg-red-950/30 p-3 text-xs text-red-100">
              Pierde {numRunasColor} de vida y gana {numRunasColor * 2} de escudo (puede superar 4). Después, Evolución.
            </p>
          )}
          {carta.id === 'cmd_19' && (
            <div className="mt-3 rounded-lg border border-violet-700/50 bg-violet-950/30 p-3 text-xs text-violet-100">
              <button
                type="button"
                onClick={() => {
                  const deck = CARTAS_COMANDANTE.filter(
                    (card) => card.expansionId === carta.expansionId && card.id !== carta.id,
                  );
                  if (deck.length) setDrawnCard(deck[Math.floor(Math.random() * deck.length)]);
                }}
                className="rounded border border-violet-500 px-2 py-1 font-semibold"
              >
                Robar carta de comandante
              </button>
              {drawnCard && (
                <div className="mt-2 rounded border border-violet-700/60 bg-slate-950/60 p-2">
                  <p className="font-bold">{ta.nombre?.[drawnCard.id] || drawnCard.id}</p>
                  <p className="mt-1 text-violet-100">
                    <RulesText
                      text={formatCardText(ta.capacidad?.[drawnCard.id] || '', {
                        x: numRunasColor,
                        heroes: numHeroes,
                        ttr,
                      })}
                    />
                  </p>
                  <button
                    type="button"
                    onClick={() => setDrawnCard(null)}
                    className="mt-2 rounded border border-violet-500 px-2 py-1 font-semibold"
                  >
                    Devolver y barajar
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {isWakenedCard && carta.id === 'boss_26' && (
          <div className="mx-4 mb-2 flex flex-wrap items-center justify-center gap-2 rounded-lg border border-sky-700/60 bg-sky-950/40 px-2 py-1.5 text-xs text-sky-100">
            <span className="font-bold uppercase">{ti.fichasTiempo || 'Fichas de Tiempo'}: {timeCount}</span>
            <button type="button" onClick={() => setTime(timeCount - 1)} disabled={timeCount <= 0} className="rounded bg-slate-700 px-2 py-0.5 font-bold disabled:opacity-40">−</button>
            <button type="button" onClick={() => setTime(timeCount + 1)} className="rounded bg-sky-700 px-2 py-0.5 font-bold">+</button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-700/80 px-5 py-3">
          {isWakenedCard && (
            <button
              type="button"
              onClick={flipWakenedCard}
              className="min-h-9 rounded-lg border border-violet-500/50 bg-violet-900/50 px-3 text-xs font-bold text-violet-100 hover:bg-violet-800/60"
            >
              🔄 {ti.flipCard || 'Voltear carta'}
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="min-h-9 rounded-lg border border-red-500/40 bg-red-950/40 px-3 text-xs font-bold text-red-200 transition hover:bg-red-900/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
            >
              Eliminar carta
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="min-h-9 rounded-lg bg-emerald-600 px-4 text-xs font-bold text-white transition hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
          >
            Cerrar
          </button>
        </div>
      </div>

    </div>,
    document.body
  );
};

export default CommanderCardModal;

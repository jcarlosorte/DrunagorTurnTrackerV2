// src/components/CommanderCard.jsx
import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useGame } from '@/context/GameContext';
import { useInitEnemies } from '@/context/InitEnemiesContext';
import { useInitRunes } from '@/context/initRunesContext';
import { ESTADOS_ALTERADOS } from '@/data/estadosAlterados';
import { getEnemyTone } from '@/components/track/enemyVisuals';
import CommanderCardModal from '@/components/CommanderCardModal';
import FitText from '@/components/track/FitText';
import { isCommanderAttackCardHidden } from '@/utils/unawareMonsters';
import { getFamineHungerDamageBonusForCard } from '@/utils/famineHorseman';
import { GiSwordWound } from 'react-icons/gi';
import attackCardCommander from '@/assets/attack-cards/card-commander.webp';
import attackCardOverlord from '@/assets/attack-cards/card-overlord.webp';
import attackCardBoss from '@/assets/attack-cards/card-boss.webp';
import attackCardFallenHero from '@/assets/attack-cards/card-fallen-hero.webp';
import attackCardPlagueHorsemen from '@/assets/attack-cards/card-plague-horsemen.webp';
import attackCardWarHorseman from '@/assets/attack-cards/card-war-horseman.webp';
import attackCardFamineHorseman from '@/assets/attack-cards/card-famine-horseman.webp';

const ATTACK_CARD_BACKGROUNDS = {
  comandante: attackCardCommander,
  overlord: attackCardOverlord,
  jefe: attackCardBoss,
  hero: attackCardFallenHero,
};

const CommanderCard = ({ carta, onSummonRevenants, onDrawPolymorphCard }) => {
  const { translations } = useLanguage();
  const { unawareMonsters } = useGame();
  const { removeEnemyByUUID, setPlacedEnemies } = useInitEnemies();
  const { placedRunes } = useInitRunes();
  const [showModal, setShowModal] = useState(false);
  const [estadosLocal, setEstadosLocal] = useState(carta?.estadosAlterados || []);
  const ta = translations.cartas_ataque || {};
  const tea = translations.estadosAlterados || {};
  const ti = translations.trackerInit || {};
  const hiddenByUnaware = isCommanderAttackCardHidden(carta, unawareMonsters);
  
  const nombre = ta.nombre?.[carta.capacidades] || ta.nombre?.[`${carta.id}_${carta.cara}`] || ta.nombre?.[carta.id] || carta.nombre;
  const nombreEnemy = carta.nombreEnemy;
  const tiempoCount = (carta.estadosAlterados || []).find((estado) => estado.id === 'TIEMPO')?.count || 0;
  const famineHungerBonus = getFamineHungerDamageBonusForCard(carta, placedRunes);
  const famineHungerHint = (ta.famineHungerBonusHint
    || 'Bonificación de daño del Jinete del Hambre: +{value}. Se suma a la X de esta carta.')
    .replace('{value}', String(famineHungerBonus));
  const tone = getEnemyTone(carta.color, carta.categoria);
  const isPlagueHorsemenCard = carta.idJefe === 'plague_horsemen';
  const isWarHorsemenCard = carta.idJefe === 'war_horsemen';
  const isFamineHorsemanCard = carta.idJefe === 'famine_horsemen';
  const attackCardBackground = isFamineHorsemanCard
    ? attackCardFamineHorseman
    : isPlagueHorsemenCard
      ? attackCardPlagueHorsemen
      : isWarHorsemenCard
        ? attackCardWarHorseman
        : ATTACK_CARD_BACKGROUNDS[carta.categoria];
  // 🎨 Clases visuales condicionales por tipo
  const ringClass =
    carta.categoria === "overlord"
      ? 'ring-4 ring-violet-500 shadow-[0_0_18px_rgba(139,92,246,0.5)]'
      : carta.categoria === "comandante"
      ? 'ring-4 ring-amber-500 shadow-[0_0_18px_rgba(245,158,11,0.5)]'
      : carta.categoria === "hero"
      ? 'ring-4 ring-emerald-500 shadow-[0_0_18px_rgba(16,185,129,0.5)]'
      : carta.categoria === "jefe"
      ? 'ring-4 ring-fuchsia-500 shadow-[0_0_18px_rgba(217,70,239,0.5)]'
      : '';

  const borderClass =
    carta.categoria === "overlord"
      ? 'border-violet-500'
      : carta.categoria === "comandante"
      ? 'border-amber-500'
      : carta.categoria === "hero"
      ? 'border-emerald-500'
      : carta.categoria === "jefe"
      ? 'border-fuchsia-500'
      : 'border-gray-500';
  
  const titleTextClass =
    carta.categoria === 'overlord'
      ? 'text-violet-100'
      : carta.categoria === 'jefe'
        ? 'text-fuchsia-100'
        : carta.categoria === 'hero'
          ? 'text-emerald-100'
          : 'text-amber-100';

  const enemyClass =
    carta.categoria === "overlord"
      ? ta.ataqueO
      : carta.categoria === "comandante"
      ? ta.ataqueC
      : carta.categoria === "hero"
      ? ta.ataqueF
      : carta.categoria === "jefe"
      ? ta.ataqueB
      : '';

  useEffect(() => {
    setEstadosLocal(carta?.estadosAlterados ? [...carta.estadosAlterados] : []);
  }, [carta?.estadosAlterados]);

  const modal = showModal ? (
    <CommanderCardModal
      carta={carta}
      onSummonRevenants={onSummonRevenants}
      onDrawPolymorphCard={onDrawPolymorphCard}
      onClose={() => setShowModal(false)}
      onDelete={() => {
        removeEnemyByUUID(carta.uuid);
        setShowModal(false);
      }}
    />
  ) : null;

  if (hiddenByUnaware) {
    return (
      <div className="flex flex-col items-center mx-1">
        <div
          data-testid="commander-attack-card"
          data-unaware-hidden="true"
          onClick={() => setShowModal(true)}
          style={{ aspectRatio: '756 / 1087' }}
          className="relative flex w-full max-w-[140px] cursor-pointer items-center justify-center rounded-lg border-2 border-slate-500 bg-slate-900 text-4xl text-slate-500 shadow-md hover:border-sky-400"
          title={ti.unawareHiddenAttackCardTitle || 'Carta de ataque oculta'}
        >
          🂠
        </div>
        <p className="mt-1 text-center text-[0.6rem] font-bold uppercase text-slate-400">
          {enemyClass}
        </p>
        {modal}
      </div>
    );
  }

  if (carta?.bocaAbajo) {
    return (
      <div className="flex flex-col items-center mx-1">
        <div
          onClick={() => setPlacedEnemies((prev) => prev.map((entry) => (
            entry.enemy.uuid === carta.uuid
              ? { ...entry, enemy: { ...entry.enemy, bocaAbajo: false } }
              : entry
          )))}
          className="relative flex aspect-square w-full max-w-[140px] cursor-pointer items-center justify-center rounded-lg border-2 border-slate-500 bg-slate-900 text-4xl text-slate-500 shadow-md hover:border-sky-400"
          style={{ aspectRatio: '756 / 1087' }}
          title="Voltear carta"
        >
          🂠
        </div>
        <p className="mt-1 text-center text-[0.6rem] font-bold uppercase text-slate-400">Boca abajo</p>
        {modal}
      </div>
    );
  }
  
  return (
    <div className="flex flex-col items-center mx-1">
      <div className="relative w-full max-w-[140px]">

        <div
          data-testid="commander-attack-card"
          onClick={() => setShowModal(true)}
          style={{ aspectRatio: '756 / 1087' }}
          className={`cursor-custom relative w-full overflow-hidden p-2 rounded-lg border-2 shadow-md hover:scale-105 transition
            ${carta.highlight ? ringClass : borderClass}`}
        >
          {(famineHungerBonus > 0 || (tiempoCount > 0 && carta.id !== 'boss_26')) && (
            <div className="absolute right-1 top-1 z-10 flex flex-col items-end gap-1">
              {famineHungerBonus > 0 && (
                <span
                  data-testid="famine-hunger-bonus-badge"
                  title={famineHungerHint}
                  aria-label={famineHungerHint}
                  className="flex items-center gap-0.5 rounded-full border border-red-300/60 bg-red-950/90 px-1 py-0.5 text-[0.55rem] font-bold text-red-100 shadow"
                >
                  <GiSwordWound className="h-2.5 w-2.5 text-red-300" aria-hidden="true" />
                  +{famineHungerBonus}
                </span>
              )}
              {tiempoCount > 0 && carta.id !== 'boss_26' && (
                <span className="flex items-center gap-0.5 rounded-full bg-slate-950/90 px-1 py-0.5 text-[0.55rem] font-bold text-amber-100">
                  ⏳ {tiempoCount}
                </span>
              )}
            </div>
          )}

          {/* Fondo de carta de ataque: misma base que runas e incursiones */}
          <div className="absolute inset-0 overflow-hidden rounded-lg" aria-hidden="true">
            {attackCardBackground ? (
              <>
                <img
                  src={attackCardBackground}
                  alt=""
                  data-testid="attack-card-background"
                  className="absolute inset-0 h-full w-full object-cover"
                  style={{
                    objectPosition: isFamineHorsemanCard
                      ? 'center 38%'
                      : isPlagueHorsemenCard
                        ? 'center 38%'
                        : isWarHorsemenCard
                          ? 'center 42%'
                          : 'center 32%',
                  }}
                  loading="lazy"
                  decoding="async"
                />
                <div className="absolute inset-0 bg-slate-950/20" />
              </>
            ) : (
              <>
                <div
                  className="absolute inset-0"
                  style={{ backgroundImage: `linear-gradient(160deg, ${tone}cc 0%, ${tone}66 55%, #0f172a 100%)` }}
                />
                <div
                  className="absolute -inset-6 opacity-70 blur-2xl"
                  style={{ background: `radial-gradient(circle at 50% 30%, ${tone}aa 0%, transparent 70%)` }}
                />
                <div className="absolute inset-0 bg-slate-950/20" />
              </>
            )}
          </div>

          {/* Contenido de la carta (siempre por encima) */}
          <div className="absolute inset-0 z-10">
    
            <div className="absolute top-1 left-1 grid grid-rows-4 grid-flow-col gap-1">
            {estadosLocal
              .filter(estado => estado.count > 0)
              .map((estado) => {
                const estadoConfig = ESTADOS_ALTERADOS.find(e => e.id === estado.id);
                if (!estadoConfig) return null;
                return (
                  <div key={estado.id} className="relative group cursor-help">
                    <img 
                      src={estadoConfig.imagen}
                      alt={estadoConfig.texto}
                      className="w-6 h-6 border border-white rounded-full shadow-md" loading="lazy" decoding="async" />
                    {estado.count > 1 && (
                      <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs font-bold px-1 rounded-full">
                        {estado.count}
                      </span>
                    )}
                    {/* Tooltip */}
                    <div className="absolute left-6 top-1/2 -translate-y-1/2 bg-black text-white text-[0.65rem] rounded px-2 py-1 opacity-0 group-hover:opacity-100 z-50 whitespace-nowrap">
                      {tea[estadoConfig.texto] || estadoConfig.texto}
                    </div>
                  </div>
                );
              })}
            </div>
          
            <div
              data-testid="attack-card-title"
              className={`absolute left-1/2 top-[5.5%] w-[82%] -translate-x-1/2 text-center leading-[1.05] drop-shadow-[0_2px_3px_rgba(0,0,0,0.95)] ${titleTextClass}`}
            >
              <FitText
                text={nombre}
                baseSize={13}
                minSize={8}
                style={{ fontFamily: 'Impact, Charcoal, sans-serif' }}
              />
            </div>
            <div
              data-testid="attack-card-footer"
              className="absolute bottom-[17%] left-1/2 w-[74%] -translate-x-1/2 text-center text-[0.43rem] italic leading-tight text-slate-100 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]"
              style={{ fontFamily: 'Impact, Charcoal, sans-serif' }}
            >
              <div className="whitespace-nowrap">-{enemyClass}-</div>
              <div className="truncate">{nombreEnemy}</div>
            </div>
          </div>
        </div>
      </div>
      {modal}
   </div>
  );
};

export default CommanderCard;

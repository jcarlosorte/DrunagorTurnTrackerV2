import classNames from 'classnames';
import { ESTADOS_ALTERADOS, INMUNIDADES } from '@/data/estadosAlterados';
import { getEnemyRingClass } from '@/utils/enemyRings';
import { useLanguage } from '@/context/LanguageContext';
import { useGame } from '@/context/GameContext';
import {
  borderColorMap,
  categoryTextGlowMap,
  getTextOnBgColorClass,
  textBgColorMap,
} from './enemyVisuals';
import FitText from './FitText';
import ResponsiveImage from './ResponsiveImage';
import EnemyPortraitBackdrop from './EnemyPortraitBackdrop';
import boarBackground from '@/assets/interactions/runic.avif';
import distraidoIcon from '@/assets/assets_logo/distraido.png';
import alertaIcon from '@/assets/assets_logo/alerta.png';
import { GiCardAceSpades, GiCycle, GiStarSwirl } from 'react-icons/gi';

const BEHAVIOR_ICONS = {
  estandar: GiCardAceSpades,
  alternativo: GiCycle,
  complejo: GiStarSwirl,
};

// Los ayudas usan `title` nativo: el tablero tiene scroll y `overflow`, así que
// cualquier tooltip absoluto quedaría recortado o tapado por otras tarjetas.
function EstadoBadge({ estado, isBoss, label }) {
  const config = ESTADOS_ALTERADOS.find((item) => item.id === estado.id);
  if (!config) return null;

  const text = `${label || config.texto}${estado.count > 1 ? ` x${estado.count}` : ''}`;

  return (
    <div className="relative" title={text} tabIndex={0} aria-label={text}>
      <img         src={config.imagen}
        alt=""
        className={`${isBoss ? 'h-6 w-6' : 'h-4 w-4'} rounded-full border border-white/80 shadow`} loading="lazy" decoding="async" />
      {estado.count > 1 && (
        <span className="absolute -right-1 -top-1 rounded-full bg-red-600 px-1 text-[0.55rem] font-bold leading-none text-white">
          {estado.count}
        </span>
      )}
    </div>
  );
}

function ImmunityBadge({ immunityId, isBoss, label }) {
  const config = INMUNIDADES.find((item) => item.id === immunityId);
  if (!config) return null;

  const text = label || immunityId;

  return (
    <div className="relative" title={text} tabIndex={0} aria-label={text}>
      <img         src={config.imagen}
        alt=""
        className={`${isBoss ? 'h-6 w-6' : 'h-4 w-4'} rounded-full border border-white/80 shadow`} loading="lazy" decoding="async" />
    </div>
  );
}

export default function EnemyCard({
  uuid,
  id,
  name,
  comportamiento,
  categoria,
  image,
  color,
  vida,
  vidaMax,
  openEnemyModal,
  ringColor,
  isFlipping,
  estadosAlterados = [],
  inmunidad = [],
  specialBehavior,
  cara,
}) {
  const { translations } = useLanguage();
  const { unawareMonsters, sharedLifeline } = useGame();
  const conditions = translations.condiciones_t || {};
  const immunityLabels = translations.condiciones_d || {};
  const behaviors = translations.trackerSelect?.comportamientos || {};
  const behaviorLabel = comportamiento ? (behaviors[comportamiento] || comportamiento) : '';
  const BehaviorIcon = BEHAVIOR_ICONS[comportamiento] || GiCardAceSpades;
  const isBoar = specialBehavior === 'flickering_boar' || id === 'flickering_boar';
  const boarCardSide = isBoar && cara === 'B';

  const isBoss = categoria === 'jefe';
  const unawareActive = Boolean(unawareMonsters?.active);
  const unawareFace = unawareMonsters?.face === 'aware' ? 'aware' : 'unaware';
  const faceIcon = unawareFace === 'aware' ? alertaIcon : distraidoIcon;
  const faceLabel = unawareFace === 'aware'
    ? (translations.trackerInit?.unawareFaceAware || 'Alerta')
    : (translations.trackerInit?.unawareFaceUnaware || 'Distraído');
  const isSharedLifelineMarked = Boolean(
    sharedLifeline?.active
    && Array.isArray(sharedLifeline.enemyUuids)
    && sharedLifeline.enemyUuids.includes(uuid),
  );
  const ringClass = getEnemyRingClass(ringColor);



  return (
    <div
      key={uuid}
      data-enemy-card={uuid}
      role="button"
      tabIndex={0}
      aria-label={name}
      onClick={() => openEnemyModal(uuid)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openEnemyModal(uuid);
        }
      }}
      className={classNames(
        'relative mx-1 flex cursor-pointer flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white',
        isFlipping ? 'card-flip' : '',
      )}
      style={{ perspective: '1000px' }}
    >
      <div
        className={classNames(
          'relative w-full transition-transform hover:scale-105',
          isBoss ? 'w-[220px] max-w-[56vw]' : 'max-w-[136px]',
        )}
      >
        <EnemyPortraitBackdrop
          color={color}
          categoria={categoria}
          enemyId={id}
          className={classNames(
            'aspect-[567/827] w-full rounded-xl border-2 shadow-[0_6px_16px_rgba(0,0,0,0.65)]',
            !isBoss && ringClass,
            borderColorMap[color] || 'border-slate-600',
          )}
        >
          <ResponsiveImage
            src={image}
            alt={name}
            sizes={isBoss ? '280px' : '(max-width: 640px) 30vw, 150px'}
            loading="lazy"
            decoding="async"
            className={classNames(
              'absolute left-0 top-0 rounded-xl',
              isBoss
                ? 'h-full w-full scale-110 object-cover object-top'
                : 'h-auto w-full object-contain object-top',
              'drop-shadow-[0_8px_12px_rgba(0,0,0,0.8)]',
            )}
          />

        {/* Estados alterados */}
        <div className={`absolute left-1 top-1 grid ${isBoss ? 'grid-rows-5' : 'grid-rows-3'} grid-flow-col gap-1`}>
          {estadosAlterados
            .filter((estado) => estado.count > 0)
            .map((estado) => (
              <EstadoBadge
                key={estado.id}
                estado={estado}
                isBoss={isBoss}
                label={conditions[estado.id]}
              />
            ))}
        </div>

        {/* Inmunidades */}
        <div className={`absolute right-1 top-1 grid ${isBoss ? 'grid-rows-5' : 'grid-rows-3'} grid-flow-col gap-1`}>
          {inmunidad.map((immunityId) => (
            <ImmunityBadge
              key={immunityId}
              immunityId={immunityId}
              isBoss={isBoss}
              label={immunityLabels[immunityId]}
            />
          ))}
        </div>

        {(unawareActive || isSharedLifelineMarked) && (
          <div className="pointer-events-none absolute left-1/2 top-1 z-10 flex -translate-x-1/2 items-center gap-1">
            {unawareActive && (
              <img
                data-testid="enemy-card-face-badge"
                src={faceIcon}
                alt={faceLabel}
                title={faceLabel}
                aria-label={faceLabel}
                className={`${isBoss ? 'h-7 w-7' : 'h-5 w-5'} object-contain drop-shadow`}
                draggable="false"
              />
            )}
            {isSharedLifelineMarked && (
              <span
                data-testid="enemy-card-shared-lifeline-badge"
                title={translations.trackerInit?.sharedLifelineMarkedBadge || 'Hilo de Vida Compartido'}
                aria-label={translations.trackerInit?.sharedLifelineMarkedBadge || 'Hilo de Vida Compartido'}
                className={`flex items-center justify-center rounded-full border border-red-200 bg-red-700/90 font-black text-white ${
                  isBoss ? 'h-6 min-w-6 px-1 text-[0.6rem]' : 'h-4 min-w-4 px-0.5 text-[0.45rem]'
                }`}
              >
                HVC
              </span>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => openEnemyModal(uuid)}
          aria-label={name}
          className={`enemy-text-wrapper absolute bottom-0 left-1/2 w-[94%] -translate-x-1/2 cursor-pointer rounded-lg border-2 px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
            borderColorMap[color] || ''
          } ${textBgColorMap[color] || 'bg-black/60'} ${getTextOnBgColorClass(color)}`}
        >
          <span className="flex w-full flex-col items-center leading-none">
            <span className="flex w-full min-w-0 items-center justify-center gap-1">
              <FitText
                text={name}
                max={12}
                min={6.5}
                className={`enemy-text min-w-0 flex-1 text-center font-semibold leading-none ${categoryTextGlowMap[categoria] || ''}`}
              />
              {!isBoss && comportamiento && (
                <span
                  data-testid="enemy-behavior-icon"
                  data-behavior={comportamiento}
                  title={behaviorLabel}
                  className="shrink-0 opacity-90"
                >
                  <BehaviorIcon className="h-3 w-3" aria-hidden="true" />
                  <span className="sr-only">{behaviorLabel}</span>
                </span>
              )}
            </span>
            <span className="relative mt-1.5 h-4 w-full">
              <span className="absolute inset-0 z-10 flex items-center justify-center font-sans text-[0.68rem] font-semibold leading-none tabular-nums text-white">
                {vida} / {vidaMax}
              </span>
              <span className="block h-full w-full rounded-md bg-red-900">
                <span
                  className="block h-full rounded bg-red-500"
                  style={{ width: `${Math.max(0, Math.min(100, (vida / vidaMax) * 100))}%` }}
                />
              </span>
            </span>
          </span>
        </button>

        {boarCardSide && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center overflow-hidden rounded-lg border-2 border-amber-400 bg-slate-950 text-center">
            <img src={boarBackground} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
            <div className="relative flex flex-col items-center gap-1 p-1">
              <span className="text-[0.5rem] font-bold uppercase tracking-[0.15em] text-amber-300">Cara B</span>
              <span className="text-[0.68rem] font-black leading-tight text-amber-100">
                {translations.trackerInit?.boarCardTitle || 'JABALÍ PARPADEANTE'}
              </span>
            </div>
          </div>
        )}
        </EnemyPortraitBackdrop>
      </div>
    </div>
  );
}

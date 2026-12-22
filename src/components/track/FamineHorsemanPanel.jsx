import { useGame } from '@/context/GameContext';
import { useInitEnemies } from '@/context/InitEnemiesContext';
import { useLanguage } from '@/context/LanguageContext';
import { useTracker } from '@/context/TrackerContext';
import { hasFamineHorseman, hasVentajaStatus } from '@/utils/famineHorseman';

/**
 * Contador de maniobras evasivas del encuentro del Jinete del Hambre.
 * Solo se muestra mientras haya una variante del Jinete en juego y el grupo
 * tenga anotado el estado compartido «Ventaja».
 */
export default function FamineHorsemanPanel() {
  const { translations } = useLanguage();
  const { famineHorseman, changeFamineEvasiveManeuvers } = useGame();
  const { placedEnemies } = useInitEnemies();
  const { trackerData } = useTracker();
  const ti = translations.trackerInit || {};

  if (!hasFamineHorseman(placedEnemies) || !hasVentajaStatus(trackerData.campRecord)) {
    return null;
  }

  const count = Math.max(0, Number(famineHorseman?.evasiveManeuvers) || 0);

  return (
    <div
      data-testid="famine-evasive-panel"
      className="mb-2 rounded-xl border border-rose-700/60 bg-rose-950/40 px-3 py-2 text-rose-100"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-black uppercase tracking-wide">
            ⚔ {ti.famineEvasiveTitle || 'Maniobras evasivas'}
          </p>
          <p className="mt-0.5 text-[0.68rem] leading-snug text-rose-100/80">
            {ti.famineEvasiveHint || 'Cantidad realizada por tu grupo durante este encuentro.'}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            data-testid="famine-evasive-decrement"
            aria-label={ti.famineEvasiveDecrement || 'Restar maniobra evasiva'}
            disabled={count <= 0}
            onClick={() => changeFamineEvasiveManeuvers(-1)}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-rose-500/50 bg-rose-900/60 text-sm font-bold text-rose-50 hover:bg-rose-800/70 disabled:cursor-not-allowed disabled:opacity-40"
          >
            −
          </button>
          <span
            data-testid="famine-evasive-count"
            className="min-w-8 text-center text-lg font-black tabular-nums text-rose-50"
          >
            {count}
          </span>
          <button
            type="button"
            data-testid="famine-evasive-increment"
            aria-label={ti.famineEvasiveIncrement || 'Sumar maniobra evasiva'}
            onClick={() => changeFamineEvasiveManeuvers(1)}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-rose-500/50 bg-rose-900/60 text-sm font-bold text-rose-50 hover:bg-rose-800/70"
          >
            +
          </button>
        </div>
      </div>
    </div>
  );
}

import { GiCardDraw, GiCardRandom, GiCardPlay, GiCycle } from 'react-icons/gi';

/**
 * Panel compacto del mazo de ataque de un comandante. Se coloca bajo la
 * imagen, ocupando su misma columna, y a la izquierda del panel de vida.
 */
export default function CommanderDeckPanel({
  remaining,
  discardCount,
  drawCount,
  labels,
  disabled = false,
  testIdPrefix = 'commander-deck',
  showTitle = true,
  showStats = true,
  onDraw,
  onShuffle,
  onReset,
}) {
  const l = labels || {};
  return (
    <section
      data-testid={`${testIdPrefix}-panel`}
      aria-label={l.commanderDeckTitle || 'Mazo de ataque'}
      className="flex h-full flex-col justify-between rounded-xl border border-amber-700/60 bg-gradient-to-b from-amber-950/70 to-slate-950/90 p-2 shadow-inner"
    >
      {showTitle && (
        <div className="flex items-center gap-1.5 text-amber-200">
          <GiCardPlay className="shrink-0 text-base" aria-hidden="true" />
          <h4 className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-amber-100/90">
            {l.commanderDeckTitle || 'Mazo de ataque'}
          </h4>
        </div>
      )}

      {showStats && (
        <div className="my-1 text-center">
          <div data-testid={`${testIdPrefix}-remaining`} className="text-2xl font-bold leading-none text-amber-50">{remaining}</div>
          <div className="mt-0.5 text-[0.58rem] leading-tight text-amber-100/60">
            {l.commanderDeckRemaining || 'Cartas restantes'}
          </div>
          {discardCount > 0 && (
            <div className="mt-0.5 text-[0.55rem] leading-tight text-amber-200/50">
              {l.commanderDeckDiscarded || 'Descartadas'}: {discardCount}
            </div>
          )}
        </div>
      )}

      <div className="grid gap-1">
        <button
          type="button"
          data-testid={`${testIdPrefix}-draw`}
          onClick={onDraw}
          disabled={disabled || remaining <= 0}
          className="flex items-center justify-center gap-1 rounded-lg border border-amber-500/50 bg-amber-500/15 px-1.5 py-1 text-[0.62rem] font-semibold leading-tight text-amber-100 transition hover:bg-amber-500/25 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <GiCardDraw className="shrink-0" aria-hidden="true" />
          {l.commanderDeckDraw || 'Robar 1'}
        </button>
        {onShuffle && (
          <button
            type="button"
            data-testid={`${testIdPrefix}-shuffle`}
            onClick={onShuffle}
            disabled={disabled}
            className="flex items-center justify-center gap-1 rounded-lg border border-slate-500/60 bg-slate-800/70 px-1.5 py-1 text-[0.6rem] font-semibold leading-tight text-slate-200 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <GiCardRandom className="shrink-0" aria-hidden="true" />
            {(l.commanderDeckShuffle || 'Barajar y robar {n}').replace('{n}', drawCount)}
          </button>
        )}
        {onReset && (
          <button
            type="button"
            data-testid={`${testIdPrefix}-reset`}
            onClick={onReset}
            disabled={disabled}
            className="flex items-center justify-center gap-1 rounded-lg border border-red-600/50 bg-red-950/60 px-1.5 py-1 text-[0.6rem] font-semibold leading-tight text-red-100 transition hover:bg-red-900/70 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <GiCycle className="shrink-0" aria-hidden="true" />
            {l.commanderDeckReset || 'Reiniciar'}
          </button>
        )}
      </div>
    </section>
  );
}

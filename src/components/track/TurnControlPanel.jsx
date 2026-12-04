import TurnEntityThumb, { turnTypeLabel } from './TurnEntityThumb';

export default function TurnControlPanel({
  round = 0,
  current = null,
  timer = '00:00',
  timerAlert = false,
  canUndo = false,
  onUndo,
  onNext,
  labels = {},
  embedded = false,
}) {
  const typeLabel = turnTypeLabel(current, labels);
  const currentLabel = labels.current || 'Turno actual';

  return (
    <section
      data-testid="turn-control-panel"
      aria-label={labels.panel || 'Control del turno'}
      aria-live="polite"
      className={`relative w-full min-w-0 overflow-hidden border border-emerald-800/60 bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950/70 ${
        embedded
          ? 'rounded-xl shadow-[0_10px_30px_-22px_rgba(16,185,129,0.8)]'
          : 'mx-auto mb-2 max-w-4xl rounded-2xl shadow-[0_16px_45px_-24px_rgba(16,185,129,0.75)]'
      }`}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            'radial-gradient(ellipse at 15% 20%, rgba(16,185,129,0.18), transparent 45%), radial-gradient(ellipse at 85% 80%, rgba(56,189,248,0.12), transparent 50%)',
        }}
        aria-hidden="true"
      />
      <div className="relative flex flex-wrap items-center gap-2 px-2.5 py-2 lg:flex-nowrap">
        <div className="flex items-center gap-1.5 rounded-xl border border-emerald-600/50 bg-emerald-950/50 px-2 py-1.5 shadow-inner">
          <span className="text-[0.55rem] font-bold uppercase tracking-[0.18em] text-emerald-300">
            {labels.round || 'Ronda'}
          </span>
          <span data-testid="turn-panel-round" className="min-w-5 text-center text-xl font-black leading-none tabular-nums text-white">
            {round || 0}
          </span>
        </div>

        <span className="hidden h-9 w-px bg-gradient-to-b from-transparent via-emerald-700/70 to-transparent sm:block" aria-hidden="true" />

        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <TurnEntityThumb entity={current} labels={labels} className="h-11 w-11 rounded-2xl shadow-lg shadow-slate-950/60" />
          <div className="min-w-0">
            <span className="block truncate text-[0.55rem] font-bold uppercase tracking-[0.16em] text-emerald-300">
              {[typeLabel, currentLabel].filter(Boolean).join(' · ')}
            </span>
            <span className="block truncate text-base font-black leading-tight text-white" title={current?.name || ''}>
              {current?.name || labels.none || '—'}
            </span>
          </div>
        </div>

        <span
          data-testid="turn-timer"
          title={labels.timer || 'Tiempo del turno'}
          className={`flex items-center gap-1 rounded-xl border px-2 py-1 font-mono text-sm font-bold tabular-nums ${
            timerAlert
              ? 'border-red-500/70 bg-red-950/60 text-red-200'
              : 'border-sky-800/60 bg-sky-950/40 text-sky-200'
          }`}
        >
          <span aria-hidden="true" className="text-xs">◷</span>
          {timer}
        </span>

        <div className="ml-auto flex items-center gap-1.5">
          <button
            type="button"
            data-testid="undo-turn"
            onClick={onUndo}
            disabled={!canUndo}
            aria-label={labels.undo || 'Deshacer turno'}
            title={labels.undo || 'Deshacer turno'}
            className="flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-600 bg-slate-950/70 px-2.5 text-sm font-semibold text-slate-200 transition hover:border-slate-400 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <span aria-hidden="true" className="text-lg leading-none">↶</span>
            <span className="hidden sm:inline">{labels.undo || 'Deshacer'}</span>
          </button>
          <button
            type="button"
            data-testid="next-turn"
            onClick={onNext}
            className="flex min-h-10 items-center gap-1.5 rounded-xl border border-emerald-400/70 bg-gradient-to-b from-emerald-500 to-emerald-700 px-3 text-sm font-black text-white shadow-lg shadow-emerald-950/50 transition hover:from-emerald-400 hover:to-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
          >
            {labels.next || 'Siguiente turno'}
            <span aria-hidden="true" className="text-lg leading-none">›</span>
          </button>
        </div>
      </div>
    </section>
  );
}

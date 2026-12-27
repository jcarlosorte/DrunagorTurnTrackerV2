import TurnEntityThumb, { turnTypeLabel } from './TurnEntityThumb';

const TIPO_TONE = {
  hero: 'border-sky-500/60 bg-sky-950/50',
  companion: 'border-amber-500/60 bg-amber-950/50',
  follower: 'border-emerald-500/60 bg-emerald-950/50',
  enemy: 'border-red-500/60 bg-red-950/50',
  rune: 'border-indigo-500/60 bg-indigo-950/50',
  event: 'border-slate-500/60 bg-slate-900/60',
};

function EntityCard({ entity, role, labels }) {
  if (!entity) {
    return (
      <div className="flex min-w-0 flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-700/70 px-2 py-2 text-center">
        <span className="text-[0.6rem] uppercase tracking-wide text-slate-500">{labels?.none || '—'}</span>
      </div>
    );
  }

  const tone = TIPO_TONE[entity.type] || TIPO_TONE.event;
  const isCurrent = role === 'current';
  const isExtraTurn = Boolean(entity.isExtraTurn);
  const roleLabel = role === 'prev'
    ? (labels?.prev || 'Anterior')
    : role === 'next'
      ? (isExtraTurn ? (labels?.extraTurn || labels?.next || 'Adicional') : (labels?.next || 'Siguiente'))
      : (labels?.current || 'Turno actual');
  const typeLabel = turnTypeLabel(entity, labels);

  return (
    <div
      className={`flex min-w-0 flex-1 items-center gap-2 rounded-xl border px-2 py-1.5 ${tone} ${
        isCurrent ? 'ring-2 ring-emerald-400 shadow-lg shadow-emerald-950/30' : 'opacity-80'
      }`}
      data-role={role}
      data-type={entity.type || ''}
      data-extra-turn={isExtraTurn ? 'true' : undefined}
    >
      <TurnEntityThumb entity={entity} labels={labels} className="h-9 w-9" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[0.55rem] uppercase tracking-wide text-slate-400">
          {[typeLabel, roleLabel].filter(Boolean).join(' · ')}
        </span>
        <span className="block truncate text-xs font-bold text-slate-100">{entity.name || '—'}</span>
      </span>
    </div>
  );
}

const VISIBLE_COUNT_OPTIONS = [3, 4, 5, 6, 7, 8];

/**
 * Carrusel de turnos: anterior, actual y tantos turnos futuros como se pidan.
 * Los turnos adicionales (cartas de Activación, Aura Imponente, etc.) se
 * muestran primero que los turnos normales.
 */
export default function TurnCarousel({
  prev,
  current,
  next,
  future,
  labels = {},
  visibleCount = 3,
  expandedForExtras = false,
  onVisibleCountChange,
}) {
  const safeVisibleCount = Math.max(3, Number(visibleCount) || 3);
  const requestedFutureSlots = Math.max(0, safeVisibleCount - 2);
  const sourceFuture = Array.isArray(future) ? future : (next ? [next] : []);
  const futureSlots = Math.max(requestedFutureSlots, sourceFuture.length);
  const futureCards = Array.from({ length: futureSlots }, (_, index) => sourceFuture[index] || null);
  const totalCards = 2 + futureSlots;
  const expanded = Boolean(expandedForExtras);
  const countOptions = VISIBLE_COUNT_OPTIONS.includes(safeVisibleCount)
    ? VISIBLE_COUNT_OPTIONS
    : [...VISIBLE_COUNT_OPTIONS, safeVisibleCount].sort((a, b) => a - b);

  return (
    <section
      className="mb-2 shrink-0 rounded-2xl border border-slate-700 bg-slate-900/70 p-1.5"
      aria-label={labels.title || 'Turnos'}
    >
      <div className="mb-1 flex items-center justify-between gap-2 px-1">
        <span className="text-[0.6rem] font-bold uppercase tracking-wide text-slate-400">
          {labels.title || 'Turnos'}
        </span>
        <div className="flex items-center gap-2">
          {expanded && (
            <span
              className="text-[0.6rem] font-semibold uppercase tracking-wide text-amber-300"
              data-testid="turn-preview-auto-expand"
            >
              {labels.expandedByExtras || 'Ampliado por turnos adicionales'}
            </span>
          )}
          {onVisibleCountChange && (
            <label className="flex items-center gap-1 text-[0.6rem] text-slate-400">
              <span>{labels.visibleCount || 'Turnos visibles'}</span>
              <select
                data-testid="turn-preview-count"
                aria-label={labels.visibleCount || 'Turnos visibles'}
                value={safeVisibleCount}
                onChange={(event) => onVisibleCountChange(Number(event.target.value))}
                className="rounded border border-slate-600 bg-slate-950 px-1.5 py-0.5 text-[0.65rem] text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                {countOptions.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </label>
          )}
        </div>
      </div>
      <div className="overflow-x-auto overscroll-x-contain pb-0.5">
        <div
          className="grid gap-1.5"
          style={{ gridTemplateColumns: `repeat(${totalCards}, minmax(7.5rem, 1fr))` }}
        >
          <EntityCard entity={prev} role="prev" labels={labels} />
          <EntityCard entity={current} role="current" labels={labels} />
          {futureCards.map((entity, index) => (
            <EntityCard key={index} entity={entity} role="next" labels={labels} />
          ))}
        </div>
      </div>
    </section>
  );
}

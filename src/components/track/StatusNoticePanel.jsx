import { GiHealthDecrease } from 'react-icons/gi';
import RulesText from '@/components/RulesText';

/**
 * Resumen persistente de los estados activos durante el turno de un héroe.
 * Los estados no tienen una capacidad corta como las auras, así que mostramos
 * sus nombres y dejamos los efectos completos en el desplegable de detalles.
 */
export default function StatusNoticePanel({ heroName, statuses, labels = {} }) {
  if (!statuses?.length) return null;
  const withEffect = statuses.filter((status) => status.effect);
  const total = statuses.reduce((sum, status) => sum + (Number(status.count) || 1), 0);

  return (
    <section
      role="status"
      data-testid="status-notice"
      className="mb-2 rounded-xl border border-sky-700/70 bg-sky-950/40 p-2 text-sky-100"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 text-xs font-black uppercase tracking-wide text-sky-100">
          <GiHealthDecrease aria-hidden="true" />
          {labels.title || 'Estados activos'}
        </span>
        <span className="text-[0.72rem] font-semibold text-sky-50">{heroName}</span>
        <span className="rounded-full border border-sky-500/60 bg-sky-900/60 px-1.5 text-[0.6rem] font-bold text-sky-100">
          {total}
        </span>
        <div className="flex min-w-0 flex-1 flex-wrap gap-1">
          {statuses.map((status) => (
            <span
              key={`${status.ownerName || ''}-${status.id}`}
              data-testid={`status-notice-status-${status.id}`}
              title={status.ownerName ? `${status.ownerName}: ${status.name}` : status.name}
              className="rounded-md border border-sky-700/70 bg-sky-900/50 px-1.5 py-0.5 text-[0.65rem] leading-tight text-sky-50"
            >
              {status.ownerName && (
                <span className="mr-1 text-sky-300/90">{status.ownerName}:</span>
              )}
              {status.name}
              {Number(status.count) > 1 && (
                <span className="ml-1 font-bold tabular-nums text-sky-200">
                  ×{status.count}
                </span>
              )}
            </span>
          ))}
        </div>
      </div>
      {withEffect.length > 0 && (
        <details className="mt-1">
          <summary className="cursor-pointer text-[0.65rem] font-bold text-sky-200 hover:text-white">
            {labels.details || 'Detalles'}
          </summary>
          <ul className="mt-1 space-y-1">
            {withEffect.map((status) => (
              <li
                key={`${status.ownerName || ''}-${status.id}-detail`}
                className="text-[0.68rem] leading-snug text-sky-100/90"
              >
                <span className="font-semibold text-sky-50">
                  {status.ownerName ? `${status.ownerName}: ` : ''}{status.name}
                </span>
                {' — '}
                <RulesText text={status.effect} />
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

import { useState } from 'react';
import { GiHealthDecrease } from 'react-icons/gi';
import { getEstadoEffect, getEstadoName, getEstadosForCampaign } from '@/data/heroes/index';
import { normalizeCampRecord, withEstadoCompartido } from '@/utils/campRecord';
import RulesText from '@/components/RulesText';

/**
 * Estados compartidos por todo el grupo.
 *
 * Se guardan en el Seguimiento de Historia y se retiran al comenzar la
 * siguiente Fase de Campamento, igual que los estados individuales.
 */
export default function SharedStatusesPanel({
  record,
  onUpdate,
  language = 'es',
  campaign = 'core',
  expansionIds = [],
  expansionLabels = {},
  t = {},
  testId = 'camp-shared-statuses',
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const catalogue = getEstadosForCampaign(campaign, expansionIds)
    .filter((estado) => estado.group === 'shared');
  const catalogueIds = new Set(catalogue.map((estado) => estado.id));
  const normalized = normalizeCampRecord(record);
  const selectedAll = normalized.estadosCompartidos.filter((id) => catalogueIds.has(id));
  const selectedCounts = new Map();
  selectedAll.forEach((id) => selectedCounts.set(id, (selectedCounts.get(id) || 0) + 1));
  const selected = [...selectedCounts.keys()];
  const byId = new Map(catalogue.map((estado) => [estado.id, estado]));
  const available = catalogue;

  const add = (id) => {
    if (!catalogueIds.has(id)) return;
    onUpdate?.(withEstadoCompartido(normalized, id, true));
  };

  const removeOne = (id) => {
    if (!catalogueIds.has(id)) return;
    onUpdate?.(withEstadoCompartido(normalized, id, false));
  };

  if (catalogue.length === 0) return null;

  const groups = [];
  available.forEach((estado) => {
    const key = estado.expansionId || '';
    const group = groups.find((item) => item.id === key);
    if (group) group.items.push(estado);
    else groups.push({ id: key, items: [estado] });
  });

  return (
    <section
      data-testid={testId}
      className="flex h-full flex-col rounded-xl border border-sky-900/50 bg-sky-950/20 p-2"
    >
      <div className="mb-1 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <GiHealthDecrease className="shrink-0 text-base text-sky-300" aria-hidden="true" />
          <h3 className="truncate text-[0.7rem] font-bold uppercase tracking-wide text-slate-200">
            {t.sharedStatuses || 'Estados compartidos'}
          </h3>
          <span className="hidden shrink-0 rounded bg-sky-900/60 px-1 text-[0.5rem] uppercase tracking-wide text-sky-200 sm:inline">
            {t.sharedStatusesBadge || 'Compartidos'}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <span className="rounded-full border border-slate-600 bg-slate-800 px-2 py-0.5 text-xs font-semibold tabular-nums">
            {selectedAll.length}
          </span>
          <button
            type="button"
            data-testid={`${testId}-add`}
            onClick={() => setPickerOpen((value) => !value)}
            aria-expanded={pickerOpen}
            disabled={available.length === 0}
            className="min-h-7 rounded-lg bg-sky-800 px-2 text-[0.7rem] font-semibold text-white hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            + {t.add || 'Añadir'}
          </button>
        </div>
      </div>

      <p className="mb-1.5 text-[0.62rem] leading-snug text-slate-400">
        {t.sharedStatusesHint || 'Afectan a todo el grupo y se retiran al iniciar la siguiente Fase de Campamento.'}
      </p>

      {pickerOpen && (
        <div
          data-testid={`${testId}-picker`}
          className="mb-1.5 max-h-44 space-y-1 overflow-y-auto rounded-lg border border-sky-800/60 bg-slate-900 p-1"
        >
          {available.length === 0 ? (
            <p className="px-1 py-1 text-[0.7rem] text-slate-400">{t.allAdded || 'Todos añadidos.'}</p>
          ) : groups.map((group) => (
            <div key={group.id || 'base'} className="space-y-0.5">
              {group.id && (
                <p className="px-1 pt-1 text-[0.55rem] font-bold uppercase tracking-wide text-sky-300/80">
                  {expansionLabels[group.id] || group.id}
                </p>
              )}
              {group.items.map((estado) => (
                <button
                  key={estado.id}
                  type="button"
                  data-testid={`${testId}-option-${estado.id}`}
                  onClick={() => {
                    add(estado.id);
                    setPickerOpen(false);
                  }}
                  className="flex w-full items-center gap-1 rounded px-1.5 py-1 text-left text-[0.7rem] text-slate-200 hover:bg-slate-800"
                >
                  <span className="min-w-0 flex-1 truncate font-semibold">
                    {getEstadoName(estado.id, language)}
                  </span>
                  {selectedCounts.get(estado.id) > 0 && (
                    <span className="rounded bg-sky-900/80 px-1 text-[0.55rem] font-bold tabular-nums text-sky-200">
                      ×{selectedCounts.get(estado.id)}
                    </span>
                  )}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}

      {selected.length === 0 ? (
        <p className="flex flex-1 items-center justify-center rounded-lg border border-slate-700 bg-slate-950/60 px-2 py-2 text-center text-[0.68rem] text-slate-400">
          {t.sharedStatusesEmpty || 'Sin estados compartidos.'}
        </p>
      ) : (
        <>
          <ul className="mt-1 flex flex-wrap gap-1">
            {selected.map((id) => (
              <li
                key={id}
                data-testid={`${testId}-item-${id}`}
                className="flex items-center gap-1 rounded-full border border-sky-900/60 bg-slate-900/80 px-1.5 py-0.5 text-[0.65rem] text-slate-200"
                title={getEstadoEffect(id, language) || undefined}
              >
                <span className="max-w-52 truncate">{getEstadoName(id, language)}</span>
                {selectedCounts.get(id) > 1 && (
                  <span className="font-bold tabular-nums text-sky-200">
                    ×{selectedCounts.get(id)}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => removeOne(id)}
                  aria-label={`${getEstadoName(id, language)}: ${t.remove || 'Quitar uno'}`}
                  className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-slate-700 text-[0.6rem] leading-none text-white hover:bg-red-700"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
          <details className="mt-1.5 rounded-lg border border-sky-900/40 bg-slate-950/40 px-2 py-1">
            <summary className="cursor-pointer text-[0.6rem] font-semibold uppercase tracking-wide text-sky-300">
              {t.details || 'Detalles'}
            </summary>
            <ul className="mt-1 space-y-1">
              {selected.map((id) => (
                <li key={id} className="text-[0.62rem] leading-snug text-slate-300">
                  <strong className="text-slate-200">{getEstadoName(id, language)}</strong>
                  {byId.get(id)?.effect && (
                    <span className="block text-slate-400">
                      <RulesText text={getEstadoEffect(id, language)} />
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </details>
        </>
      )}
    </section>
  );
}

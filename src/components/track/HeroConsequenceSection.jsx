import { useState } from 'react';
import { GiScrollUnfurled } from 'react-icons/gi';
import {
  getConsecuencia,
  getConsecuenciaLabel,
  getConsecuenciaName,
  getConsecuenciasForCampaign,
  isLeaderRole,
} from '@/data/heroes/index';
import RulesText from '@/components/RulesText';

/**
 * Consecuencias individuales del hÃ©roe.
 *
 * Las consecuencias compartidas se gestionan en el Seguimiento de Historia.
 * AquÃ­ solo aparecen las que el Diario de CampaÃ±a asigna al lÃ­der o a un hÃ©roe.
 */
export default function HeroConsequenceSection({
  role,
  language = 'es',
  campaign = 'core',
  expansionIds = [],
  expansionLabels = {},
  leaderName = '',
  t = {},
  extras,
  onSelect,
  onRemove,
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const catalogue = getConsecuenciasForCampaign(campaign, expansionIds)
    .filter((consecuencia) => consecuencia.group && consecuencia.group !== 'shared');
  const catalogueIds = new Set(catalogue.map((consecuencia) => consecuencia.id));
  const selected = (extras?.consecuencias || []).filter((id) => catalogueIds.has(id));
  const selectedSet = new Set(selected);
  const leader = isLeaderRole(role);
  const available = catalogue.filter((consecuencia) => (
    !selectedSet.has(consecuencia.id)
    && (consecuencia.group !== 'leader-private' || leader)
  ));

  if (catalogue.length === 0) return null;

  return (
    <section
      data-testid="hero-local-consequences"
      className="rounded-xl border border-rose-900/50 bg-rose-950/20 p-2"
    >
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <GiScrollUnfurled className="shrink-0 text-base text-rose-300" aria-hidden="true" />
          <p className="truncate text-[0.7rem] font-bold uppercase tracking-wide text-rose-200">
            {t.consecuencias || 'Consecuencias'}
          </p>
          <span className="rounded bg-rose-900/60 px-1 text-[0.5rem] uppercase tracking-wide text-rose-200">
            {t.consecuenciasLocal || 'Individuales'}
          </span>
        </div>
        <button
          type="button"
          data-testid="hero-local-consequences-add"
          onClick={() => setPickerOpen((value) => !value)}
          disabled={available.length === 0}
          className="min-h-7 rounded-lg bg-rose-800 px-2 text-[0.7rem] font-semibold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          + {t.add || 'AÃ±adir'}
        </button>
      </div>

      <p className="mb-1.5 text-[0.62rem] leading-snug text-slate-400">
        {t.consecuenciasLocalHint || 'Solo se anotan en este Diario de CampaÃ±a. Las compartidas estÃ¡n en el Seguimiento de Historia.'}
      </p>

      {pickerOpen && (
        <div
          data-testid="hero-local-consequences-picker"
          className="mb-2 max-h-48 space-y-1 overflow-y-auto rounded-lg border border-rose-800/60 bg-slate-900 p-1"
        >
          {available.length === 0 ? (
            <p className="px-1 py-1 text-[0.7rem] text-slate-400">
              {t.allAdded || 'Todas aÃ±adidas.'}
            </p>
          ) : available.map((consecuencia) => (
            <button
              key={consecuencia.id}
              type="button"
              data-testid={`hero-local-consequences-option-${consecuencia.id}`}
              onClick={() => {
                onSelect(consecuencia.id);
                setPickerOpen(false);
              }}
              className="block w-full rounded px-1.5 py-1 text-left text-[0.7rem] text-slate-200 hover:bg-slate-800"
            >
              <span className="block truncate font-semibold">
                {getConsecuenciaName(consecuencia.id, language)}
              </span>
              {consecuencia.effect && (
                <span className="block text-[0.62rem] leading-snug text-slate-400">
                  <RulesText text={consecuencia.effect[language] || consecuencia.effect.es} />
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {selected.length === 0 ? (
        <p className="rounded-lg border border-slate-700 bg-slate-950/60 px-2 py-1.5 text-center text-[0.68rem] text-slate-400">
          {t.consecuenciasEmpty || 'Sin consecuencias anotadas.'}
        </p>
      ) : (
        <ul className="space-y-1">
          {selected.map((id) => {
            const consecuencia = getConsecuencia(id);
            return (
              <li
                key={id}
                data-testid={`hero-local-consequences-item-${id}`}
                className="rounded-lg border border-rose-900/60 bg-slate-900/80 px-2 py-1.5"
              >
                <div className="flex items-start gap-1.5">
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-rose-100">
                      {getConsecuenciaLabel(id, language, leaderName)}
                    </span>
                    {consecuencia?.effect && (
                      <span className="mt-0.5 block text-[0.62rem] leading-snug text-slate-400">
                        <RulesText text={consecuencia.effect[language] || consecuencia.effect.es} />
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemove(id)}
                    aria-label={`${getConsecuenciaName(id, language)}: ${t.remove || 'Quitar'}`}
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-slate-700 text-xs text-white hover:bg-red-700"
                  >
                    Ã—
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

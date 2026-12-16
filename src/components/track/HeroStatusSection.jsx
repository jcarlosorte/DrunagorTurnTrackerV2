import { useState } from 'react';
import {
  canHeroChooseEstado,
  getEstado,
  getEstadoEffect,
  getEstadoName,
  getEstadosForCampaign,
  isLeaderRole,
} from '@/data/heroes/index';
import { getHeroExtraId, getHeroExtras } from '@/utils/heroExtras';
import RulesText from '@/components/RulesText';

const GROUP_LABEL_KEYS = {
  'leader-private': 'statusGroupLeaderPrivate',
  'leader-party': 'statusGroupLeaderParty',
  'hero-private': 'statusGroupHeroPrivate',
};

const entryName = (entry, language) => {
  const id = getHeroExtraId(entry);
  if (getEstado(id)) return getEstadoName(id, language);
  if (typeof entry === 'object' && entry) {
    return entry.name?.[language] || entry.name?.es || entry.nombre || entry.id;
  }
  return getEstadoName(id, language);
};

const entryEffect = (entry, language) => {
  const id = getHeroExtraId(entry);
  return getEstado(id) ? getEstadoEffect(id, language) : '';
};

function StatusCard({
  entry,
  language,
  t,
  editable,
  onRemove,
  testId,
  party = false,
  compact = false,
}) {
  const id = getHeroExtraId(entry);
  const estado = getEstado(id);
  const name = entryName(entry, language);
  const effect = entryEffect(entry, language);
  const count = Math.max(1, Number(entry.count) || 1);
  const groupLabel = estado ? t[GROUP_LABEL_KEYS[estado.group]] || '' : '';

  return (
    <div
      data-testid={testId}
      className="rounded-lg border border-sky-900/60 bg-sky-950/20 px-2 py-1.5"
    >
      <div className="flex items-start gap-1.5">
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-1">
            <span className="font-semibold text-sky-100">{name}</span>
            {count > 1 && (
              <span className="rounded bg-sky-700/70 px-1 text-[0.55rem] font-bold tabular-nums text-sky-50">
                ×{count}
              </span>
            )}
            {groupLabel && (
              <span className="rounded bg-sky-900/60 px-1 text-[0.55rem] uppercase tracking-wide text-sky-200">
                {groupLabel}
              </span>
            )}
            {party && (
              <span className="rounded bg-indigo-900/60 px-1 text-[0.55rem] uppercase tracking-wide text-indigo-200">
                {t.statusPartyVisible || 'Visible para todo el grupo'}
              </span>
            )}
          </span>
          {!compact && effect && (
            <span className="mt-0.5 block text-[0.65rem] leading-snug text-slate-400">
              <RulesText text={effect} />
            </span>
          )}
        </span>
        {editable && (
          <button
            type="button"
            onClick={onRemove}
            aria-label={`${name}: ${t.remove || 'Quitar'}`}
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-slate-700 text-xs text-white hover:bg-red-700"
          >
            ×
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Estados del héroe.
 *
 * - Sin límite y permitiendo repetir el mismo estado.
 * - El líder puede elegir cualquiera; el resto solo los individuales.
 * - Los estados de grupo del líder se muestran en la ficha de todos.
 * - Los estados sin capacidad se muestran solo con su nombre.
 */
export default function HeroStatusSection({
  heroId,
  role,
  language,
  t,
  extras,
  campaign = 'core',
  expansionIds = [],
  expansionLabels = {},
  placedHeroes = [],
  onChange,
  getHeroName,
  compact = false,
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [manualText, setManualText] = useState('');
  const campaignStatuses = getEstadosForCampaign(campaign, expansionIds)
    .filter((estado) => estado.group !== 'shared');
  const allEntries = Array.isArray(extras?.estados) ? extras.estados : [];
  const ownEntries = allEntries.filter((entry) => {
    const estado = getEstado(getHeroExtraId(entry));
    return !estado?.expansionId || expansionIds.includes(estado.expansionId);
  });
  const counts = new Map();
  ownEntries.forEach((entry) => {
    const id = getHeroExtraId(entry);
    counts.set(id, (counts.get(id) || 0) + (Number(entry.count) || 1));
  });
  const leader = isLeaderRole(role);
  const available = campaignStatuses.filter((estado) => canHeroChooseEstado(estado, role));
  const expansionGroups = [...new Set(available
    .filter((estado) => estado.expansionId)
    .map((estado) => estado.expansionId))];

  const partyStatuses = (placedHeroes || [])
    .filter((hero) => hero.id !== heroId)
    .flatMap((hero) => (
      (getHeroExtras(hero.id).estados || [])
        .map((entry) => {
          const estado = getEstado(getHeroExtraId(entry));
          if (
            !estado
            || estado.campaign !== campaign
            || (estado.expansionId && !expansionIds.includes(estado.expansionId))
            || estado.visibility !== 'party'
          ) {
            return null;
          }
          return { ownerId: hero.id, entry };
        })
        .filter(Boolean)
    ));

  if (campaignStatuses.length === 0) return null;

  const add = (id) => {
    const existing = allEntries.find((item) => getHeroExtraId(item) === id);
    if (existing) {
      onChange(allEntries.map((item) => (
        getHeroExtraId(item) === id
          ? { ...item, id, count: (Number(item.count) || 1) + 1 }
          : item
      )));
    } else {
      onChange([...allEntries, { id, count: 1 }]);
    }
    setPickerOpen(false);
  };

  const remove = (entry) => {
    const id = getHeroExtraId(entry);
    const count = Number(entry.count) || 1;
    if (count > 1) {
      onChange(allEntries.map((item) => (
        getHeroExtraId(item) === id
          ? { ...item, id, count: count - 1 }
          : item
      )));
      return;
    }
    onChange(allEntries.filter((item) => getHeroExtraId(item) !== id));
  };

  const addManual = () => {
    const text = manualText.trim();
    if (!text) return;
    onChange([
      ...allEntries,
      {
        id: `manual_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        manual: true,
        name: { es: text, en: text },
      },
    ]);
    setManualText('');
  };

  return (
    <section
      data-testid="hero-status-section"
      className="rounded-xl border border-sky-900/50 bg-slate-950/60 p-2"
    >
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <p className="text-[0.7rem] font-bold uppercase tracking-wide text-sky-200">
          {t.estados || 'Estados'}
        </p>
        <button
          type="button"
          data-testid="hero-status-add"
          onClick={() => setPickerOpen((value) => !value)}
          aria-expanded={pickerOpen}
          className="min-h-7 rounded-lg bg-sky-800 px-2 text-[0.7rem] font-semibold text-white hover:bg-sky-700"
        >
          + {t.add || 'Añadir'}
        </button>
      </div>

      <p className="mb-1.5 text-[0.62rem] text-slate-400">
        {t.statusHint || 'Sin límite. Se retiran al iniciar la siguiente Fase de Campamento.'}
      </p>

      {pickerOpen && (
        <div
          data-testid="hero-status-picker"
          className="mb-2 max-h-64 space-y-1 overflow-y-auto rounded-lg border border-sky-800/60 bg-slate-900 p-1"
        >
          {!leader && (
            <p className="px-1 py-1 text-[0.65rem] text-sky-200/80">
              {t.statusLeaderOnlyHint || 'Los estados de líder solo puede elegirlos el líder.'}
            </p>
          )}
          {available.length === 0 && (
            <p className="px-1 py-1 text-[0.7rem] text-slate-400">
              {t.statusAllAdded || t.allAdded || 'Todos añadidos.'}
            </p>
          )}
          {[
            ['leader-private', 'statusGroupLeaderPrivate'],
            ['leader-party', 'statusGroupLeaderParty'],
            ['hero-private', 'statusGroupHeroPrivate'],
          ].map(([group, labelKey]) => {
            const items = available.filter((estado) => !estado.expansionId && estado.group === group);
            if (items.length === 0) return null;
            return (
              <div key={group}>
                <p className="px-1 pb-0.5 pt-1 text-[0.55rem] font-bold uppercase tracking-wider text-sky-300/80">
                  {t[labelKey] || group}
                </p>
                {items.map((estado) => (
                  <button
                    key={estado.id}
                    type="button"
                    data-testid={`hero-status-option-${estado.id}`}
                    onClick={() => add(estado.id)}
                    className="block w-full rounded px-1.5 py-1 text-left text-[0.7rem] text-slate-200 hover:bg-slate-800"
                  >
                    <span className="flex flex-wrap items-center gap-1">
                      <span className="font-semibold">{getEstadoName(estado.id, language)}</span>
                      {counts.get(estado.id) > 0 && (
                        <span className="rounded bg-sky-900/80 px-1 text-[0.55rem] font-bold tabular-nums text-sky-200">
                          ×{counts.get(estado.id)}
                        </span>
                      )}
                      <span className="rounded bg-slate-800 px-1 text-[0.55rem] text-sky-300">
                        {t[labelKey] || ''}
                      </span>
                    </span>
                    {getEstadoEffect(estado.id, language) && (
                      <span className="block truncate text-[0.65rem] text-slate-400">
                        <RulesText text={getEstadoEffect(estado.id, language)} />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            );
          })}
          {expansionGroups.map((expansionId) => {
            const items = available.filter((estado) => estado.expansionId === expansionId);
            return (
              <div key={expansionId}>
                <p className="px-1 pb-0.5 pt-1 text-[0.55rem] font-bold uppercase tracking-wider text-sky-300/80">
                  {expansionLabels[expansionId] || expansionId}
                </p>
                {items.map((estado) => (
                  <button
                    key={estado.id}
                    type="button"
                    data-testid={`hero-status-option-${estado.id}`}
                    onClick={() => add(estado.id)}
                    className="block w-full rounded px-1.5 py-1 text-left text-[0.7rem] text-slate-200 hover:bg-slate-800"
                  >
                    <span className="font-semibold">{getEstadoName(estado.id, language)}</span>
                    {counts.get(estado.id) > 0 && (
                      <span className="ml-1 rounded bg-sky-900/80 px-1 text-[0.55rem] font-bold tabular-nums text-sky-200">
                        ×{counts.get(estado.id)}
                      </span>
                    )}
                    {getEstadoEffect(estado.id, language) && (
                      <span className="block truncate text-[0.65rem] text-slate-400">
                        <RulesText text={getEstadoEffect(estado.id, language)} />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            );
          })}
        </div>
      )}

      <div className="mb-2 flex gap-1">
        <input
          type="text"
          value={manualText}
          onChange={(event) => setManualText(event.target.value.slice(0, 60))}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              addManual();
            }
          }}
          maxLength={60}
          placeholder={t.writeManually || 'Escribir manualmente…'}
          aria-label={`${t.estados || 'Estados'}: ${t.writeManually || 'Escribir manualmente…'}`}
          className="min-h-8 min-w-0 flex-1 rounded border border-slate-600 bg-slate-950 px-2 text-xs text-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
        />
        <button
          type="button"
          onClick={addManual}
          disabled={!manualText.trim()}
          className="min-h-8 rounded bg-slate-700 px-2 text-[0.65rem] font-bold text-white hover:bg-slate-600 disabled:opacity-40"
        >
          {t.add || 'Añadir'}
        </button>
      </div>

      {ownEntries.length === 0 && partyStatuses.length === 0 && (
        <p className="px-1 text-[0.7rem] text-slate-400">
          {t.statusNoneAdded || t.noneAdded || 'Ninguno añadido.'}
        </p>
      )}

      {ownEntries.map((entry) => {
        const id = getHeroExtraId(entry);
        return (
          <StatusCard
            key={id}
            entry={entry}
            language={language}
            t={t}
            editable
            onRemove={() => remove(entry)}
            testId={`hero-status-current-${id}`}
            compact={compact}
          />
        );
      })}

      {partyStatuses.map(({ ownerId, entry }) => {
        const id = getHeroExtraId(entry);
        return (
          <div key={`${ownerId}-${id}`} className="mt-1.5">
            <p className="mb-1 text-[0.6rem] uppercase tracking-wide text-indigo-300">
              {getHeroName(ownerId)} · {t.statusPartyBadge || 'Estado de grupo'}
            </p>
            <StatusCard
              entry={entry}
              language={language}
              t={t}
              editable={false}
              testId={`hero-status-party-${ownerId}-${id}`}
              party
              compact={compact}
            />
          </div>
        );
      })}
    </section>
  );
}

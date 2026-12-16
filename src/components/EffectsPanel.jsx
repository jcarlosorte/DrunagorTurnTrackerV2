import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { GiAura, GiBookCover, GiHealthDecrease, GiScrollUnfurled } from 'react-icons/gi';
import ConfirmDialog from '@/components/ConfirmDialog';
import { useLanguage } from '@/context/LanguageContext';
import { useExpansions } from '@/context/ExpansionContext';
import { useTracker } from '@/context/TrackerContext';
import { useHeroExtras } from '@/context/HeroExtrasContext';
import {
  canHeroChooseAura,
  canHeroChooseEstado,
  getAura,
  getAuraEffect,
  getAuraName,
  getAurasForCampaign,
  getConsecuencia,
  getConsecuenciaLabel,
  getConsecuenciasForCampaign,
  getEstado,
  getEstadoEffect,
  getEstadoName,
  getEstadosForCampaign,
  isLeaderRole,
} from '@/data/heroes/index';
import {
  normalizeCampRecord,
  withConsecuencia,
  withEstadoCompartido,
} from '@/utils/campRecord';
import { appNotify } from '@/utils/appDialogs';
import RulesText from '@/components/RulesText';

const MAX_STATUS_COUNT = 99;

function aggregateStatuses(entries) {
  const byId = new Map();
  (Array.isArray(entries) ? entries : []).forEach((entry) => {
    const id = typeof entry === 'string' ? entry : entry?.id;
    if (typeof id !== 'string' || !id) return;
    const count = Math.max(1, Number(entry?.count) || 1);
    const current = byId.get(id);
    if (current) current.count = Math.min(MAX_STATUS_COUNT, current.count + count);
    else byId.set(id, { ...(entry || {}), id, count });
  });
  return [...byId.values()];
}

function StatusList({ entries, language, t, onRemove, testPrefix }) {
  if (entries.length === 0) {
    return <p className="rounded-lg border border-dashed border-slate-700 px-2 py-2 text-xs text-slate-400">{t.effectsNoActive || 'Sin efectos activos.'}</p>;
  }
  return (
    <div className="space-y-1">
      {entries.map((entry) => {
        const estado = entry.estado;
        const name = estado ? getEstadoName(entry.id, language) : (entry.name?.[language] || entry.name?.es || entry.id);
        const effect = estado ? getEstadoEffect(entry.id, language) : '';
        return (
          <div
            key={`${entry.target}-${entry.id}`}
            data-testid={`${testPrefix}-${entry.target}-${entry.id}`}
            className="flex items-start gap-1.5 rounded-lg border border-sky-900/60 bg-sky-950/20 px-2 py-1.5"
          >
            <details className="min-w-0 flex-1">
              <summary className="cursor-pointer list-none">
                <span className="text-xs font-semibold text-sky-100">{name}</span>
                {entry.count > 1 && <span className="ml-1 text-[0.65rem] font-bold text-sky-300">×{entry.count}</span>}
                <span className="ml-1 text-[0.58rem] text-slate-400">{entry.owner}</span>
              </summary>
              {effect && (
                <p className="mt-1 text-[0.65rem] leading-snug text-slate-300">
                  <RulesText text={effect} />
                </p>
              )}
            </details>
            <button
              type="button"
              onClick={() => onRemove(entry)}
              aria-label={`${name}: ${t.remove || 'Quitar uno'}`}
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-700 text-[0.65rem] text-white hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
            >
              ×
            </button>
          </div>
        );
      })}
    </div>
  );
}

export default function EffectsPanel({ onClose }) {
  const { language, translations } = useLanguage();
  const t = translations.trackerInit || {};
  const heroesT = translations.heroes || {};
  const expansionsT = translations.expansions || {};
  const { mainBox, selectedExpansions } = useExpansions();
  const { trackerData, setTrackerData } = useTracker();
  const { getExtras, updateExtras, version } = useHeroExtras();
  const [auraHeroId, setAuraHeroId] = useState('');
  const [auraId, setAuraId] = useState('');
  const [outcomeId, setOutcomeId] = useState('');
  const [statusTarget, setStatusTarget] = useState('shared');
  const [statusId, setStatusId] = useState('');
  const [resetOpen, setResetOpen] = useState(false);

  const campaign = mainBox || 'core';
  const heroes = useMemo(() => {
    const placed = trackerData.placedHeroes || [];
    const source = placed.length > 0
      ? placed.map((hero) => ({ id: hero.id, role: hero.role }))
      : (trackerData.heroes || []).map((id) => ({ id, role: trackerData.roles?.[id] }));
    return [...new Map(source.filter((hero) => hero.id).map((hero) => [hero.id, hero])).values()];
  }, [trackerData.heroes, trackerData.placedHeroes, trackerData.roles]);

  const auras = useMemo(
    () => getAurasForCampaign(campaign, selectedExpansions),
    [campaign, selectedExpansions],
  );
  const outcomes = useMemo(
    () => getConsecuenciasForCampaign(campaign, selectedExpansions)
      .filter((consequence) => !consequence.group || consequence.group === 'shared'),
    [campaign, selectedExpansions],
  );
  const statuses = useMemo(
    () => getEstadosForCampaign(campaign, selectedExpansions),
    [campaign, selectedExpansions],
  );
  const record = normalizeCampRecord(trackerData.campRecord);
  const leader = heroes.find((hero) => isLeaderRole(hero.role));
  const heroName = (id) => heroesT[id] || id;
  const roleOf = (heroId) => heroes.find((hero) => hero.id === heroId)?.role || trackerData.roles?.[heroId] || '';

  const activeAuras = useMemo(() => {
    void version;
    return heroes.flatMap((hero) => {
      const aura = getAura(getExtras(hero.id).auras?.[0]);
      if (!aura || aura.campaign !== campaign) return [];
      if (aura.expansionId && !selectedExpansions.includes(aura.expansionId)) return [];
      return [{ hero, aura }];
    });
    // `getExtras` reads the reactive context snapshot.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [campaign, heroes, selectedExpansions, version]);

  const activeOutcomes = record.consecuencias
    .map((id) => getConsecuencia(id))
    .filter((consequence) => (
      consequence
      && consequence.campaign === campaign
      && (!consequence.expansionId || selectedExpansions.includes(consequence.expansionId))
    ));

  const allowedStatusIds = new Set(statuses.map((status) => status.id));
  const activeSharedStatuses = useMemo(() => {
    const counts = aggregateStatuses(record.estadosCompartidos).filter((entry) => allowedStatusIds.has(entry.id));
    return counts.map((entry) => ({
      ...entry,
      target: 'shared',
      owner: t.sharedStatusesBadge || 'Compartido',
      estado: getEstado(entry.id),
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [record.estadosCompartidos, statuses, t.sharedStatusesBadge]);

  const activeHeroStatuses = useMemo(() => {
    void version;
    return heroes.flatMap((hero) => aggregateStatuses(getExtras(hero.id).estados || [])
      .filter((entry) => allowedStatusIds.has(entry.id))
      .map((entry) => ({
        ...entry,
        target: hero.id,
        owner: heroName(hero.id),
        estado: getEstado(entry.id),
      })));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allowedStatusIds, heroes, version, language]);

  const effectiveAuraHero = heroes.find((hero) => hero.id === auraHeroId) || heroes[0] || null;
  const auraOptions = auras.filter((aura) => (
    effectiveAuraHero && canHeroChooseAura(aura, roleOf(effectiveAuraHero.id))
  ));
  const effectiveStatusTarget = statusTarget === 'shared' || heroes.some((hero) => hero.id === statusTarget)
    ? statusTarget
    : 'shared';
  const statusOptions = statuses.filter((status) => {
    if (effectiveStatusTarget === 'shared') return status.group === 'shared';
    return status.group !== 'shared' && canHeroChooseEstado(status, roleOf(effectiveStatusTarget));
  });
  const outcomeOptions = outcomes.filter((consequence) => !record.consecuencias.includes(consequence.id));

  const updateRecord = (updater) => {
    setTrackerData((prev) => ({
      ...prev,
      campRecord: updater(normalizeCampRecord(prev.campRecord)),
    }));
  };

  const addAura = () => {
    if (!effectiveAuraHero || !auraId) return;
    updateExtras(effectiveAuraHero.id, { auras: [auraId] });
    setAuraId('');
    appNotify(t.effectsAdded || 'Efecto añadido.');
  };

  const removeAura = (heroId) => updateExtras(heroId, { auras: [] });

  const addOutcome = () => {
    if (!outcomeId) return;
    updateRecord((current) => withConsecuencia(current, outcomeId, true));
    setOutcomeId('');
    appNotify(t.effectsAdded || 'Efecto añadido.');
  };

  const removeOutcome = (id) => updateRecord((current) => withConsecuencia(current, id, false));

  const addStatus = () => {
    if (!statusId) return;
    if (effectiveStatusTarget === 'shared') {
      updateRecord((current) => withEstadoCompartido(current, statusId, true));
    } else {
      const current = getExtras(effectiveStatusTarget).estados || [];
      updateExtras(effectiveStatusTarget, {
        estados: aggregateStatuses([...current, { id: statusId, count: 1 }]),
      });
    }
    appNotify(t.effectsAdded || 'Efecto añadido.');
  };

  const removeStatus = (entry) => {
    if (entry.target === 'shared') {
      updateRecord((current) => withEstadoCompartido(current, entry.id, false));
      return;
    }
    const current = getExtras(entry.target).estados || [];
    const next = [];
    current.forEach((item) => {
      const id = typeof item === 'string' ? item : item?.id;
      const count = Math.max(1, Number(item?.count) || 1);
      if (id !== entry.id) next.push(item);
      else if (count > 1) next.push({ ...(item || {}), id, count: count - 1 });
    });
    updateExtras(entry.target, { estados: aggregateStatuses(next) });
  };

  const resetEffects = () => {
    heroes.forEach((hero) => updateExtras(hero.id, { auras: [], estados: [] }));
    updateRecord((current) => ({
      ...current,
      consecuencias: [],
      estadosCompartidos: [],
    }));
    setResetOpen(false);
    appNotify(t.effectsResetDone || 'Efectos reiniciados.');
  };

  const totalActive = activeAuras.length + activeOutcomes.length
    + activeSharedStatuses.reduce((sum, item) => sum + item.count, 0)
    + activeHeroStatuses.reduce((sum, item) => sum + item.count, 0);

  const renderCatalog = (items, kind) => (
    <details className="mt-1 rounded-lg border border-slate-700/80 bg-slate-950/30">
      <summary className="cursor-pointer px-2 py-1 text-[0.65rem] font-semibold text-slate-300">
        {t.effectsCatalog || 'Catálogo'} ({items.length})
      </summary>
      <div className="max-h-44 space-y-1 overflow-y-auto border-t border-slate-800 p-1.5">
        {items.map((item) => {
          const isAura = kind === 'aura';
          const isOutcome = kind === 'outcome';
          const name = isAura
            ? getAuraName(item.id, language)
            : isOutcome
              ? getConsecuenciaLabel(item.id, language, leader ? heroName(leader.id) : '')
              : getEstadoName(item.id, language);
          const effect = isAura
            ? getAuraEffect(item.id, language)
            : isOutcome
              ? ''
              : getEstadoEffect(item.id, language);
          const expansion = item.expansionId ? (expansionsT[item.expansionId] || item.expansionId) : (t.effectsCore || 'Juego base');
          return (
            <div key={`${kind}-${item.id}`} className="rounded bg-slate-900/70 px-1.5 py-1">
              <div className="flex flex-wrap items-center gap-1">
                <span className="text-[0.68rem] font-semibold text-slate-100">{name}</span>
                <span className="rounded bg-slate-800 px-1 text-[0.52rem] text-slate-400">{expansion}</span>
              </div>
              {effect && (
                <p className="mt-0.5 text-[0.6rem] leading-snug text-slate-400">
                  <RulesText text={effect} />
                </p>
              )}
            </div>
          );
        })}
      </div>
    </details>
  );

  return (
    <>
      <motion.section
        id="track-menu-effects"
        data-testid="effects-panel"
        role="region"
        aria-label={t.effectsTitle || 'Efectos'}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.2 }}
        className="menu-panel layer-menu flex max-h-[82dvh] flex-col overflow-hidden text-white"
      >
        <div data-testid="menu-header" className="flex shrink-0 items-center gap-2 border-b border-slate-700 bg-slate-900/95 px-3 py-2 sm:px-4">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-900/60 text-teal-300">
            <GiAura className="text-lg" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-base font-bold">{t.effectsTitle || 'Efectos'}</h2>
            <p className="truncate text-[0.65rem] text-slate-400">{t.effectsSubtitle || 'Auras, consecuencias y estados de la partida.'}</p>
          </div>
          <span className="hidden shrink-0 rounded-full border border-slate-600 bg-slate-800 px-2 py-0.5 text-xs font-semibold tabular-nums text-slate-200 sm:inline">
            {totalActive}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.effectsClose || 'Cerrar efectos'}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-700 text-sm font-bold text-white hover:bg-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
          >
            ✕
          </button>
        </div>

        <div className="grid min-h-0 flex-1 gap-2 overflow-y-auto p-2 sm:p-3 lg:grid-cols-3">
          <section data-testid="effects-auras" className="min-h-0 rounded-xl border border-amber-900/60 bg-amber-950/15 p-2">
            <div className="mb-2 flex items-center gap-1.5">
              <GiAura className="text-amber-300" aria-hidden="true" />
              <h3 className="text-sm font-bold text-amber-100">{t.auras || 'Auras'}</h3>
              <span className="ml-auto rounded-full bg-amber-900/50 px-1.5 text-[0.65rem] font-bold text-amber-200">{activeAuras.length}</span>
            </div>
            <div className="space-y-1">
              {activeAuras.length === 0 && (
                <p className="rounded-lg border border-dashed border-amber-900/60 px-2 py-2 text-xs text-amber-200/70">{t.effectsNoActive || 'Sin efectos activos.'}</p>
              )}
              {activeAuras.map(({ hero, aura }) => (
                <div key={`${hero.id}-${aura.id}`} data-testid={`effects-aura-${hero.id}`} className="flex items-start gap-1.5 rounded-lg border border-amber-900/60 bg-slate-950/40 px-2 py-1.5">
                  <details className="min-w-0 flex-1">
                    <summary className="cursor-pointer list-none">
                      <span className="text-xs font-semibold text-amber-100">{getAuraName(aura.id, language)}</span>
                      <span className="ml-1 text-[0.58rem] text-slate-400">{heroName(hero.id)}</span>
                    </summary>
                    <p className="mt-1 text-[0.65rem] leading-snug text-slate-300">
                      <RulesText text={getAuraEffect(aura.id, language)} />
                    </p>
                  </details>
                  <button
                    type="button"
                    onClick={() => removeAura(hero.id)}
                    aria-label={`${getAuraName(aura.id, language)}: ${t.remove || 'Quitar'}`}
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-700 text-[0.65rem] text-white hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-2 grid gap-1">
              <select
                data-testid="effects-aura-hero"
                aria-label={t.effectsHero || 'Héroe'}
                value={effectiveAuraHero?.id || ''}
                onChange={(event) => { setAuraHeroId(event.target.value); setAuraId(''); }}
                className="min-h-8 rounded-lg border border-slate-700 bg-slate-900 px-2 text-xs text-white"
              >
                {heroes.map((hero) => <option key={hero.id} value={hero.id}>{heroName(hero.id)}</option>)}
              </select>
              <div className="flex gap-1">
                <select
                  data-testid="effects-aura-select"
                  aria-label={t.auras || 'Auras'}
                  value={auraId}
                  onChange={(event) => setAuraId(event.target.value)}
                  className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-white"
                >
                  <option value="">{t.effectsChoose || 'Elegir…'}</option>
                  {auraOptions.map((aura) => <option key={aura.id} value={aura.id}>{getAuraName(aura.id, language)}</option>)}
                </select>
                <button
                  type="button"
                  data-testid="effects-aura-add"
                  onClick={addAura}
                  disabled={!auraId}
                  className="rounded-lg bg-amber-600 px-2 text-xs font-bold text-white hover:bg-amber-500 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
                >
                  + {t.add || 'Añadir'}
                </button>
              </div>
            </div>
            {renderCatalog(auras, 'aura')}
          </section>

          <section data-testid="effects-outcomes" className="min-h-0 rounded-xl border border-rose-900/60 bg-rose-950/15 p-2">
            <div className="mb-2 flex items-center gap-1.5">
              <GiScrollUnfurled className="text-rose-300" aria-hidden="true" />
              <h3 className="text-sm font-bold text-rose-100">{t.consecuencias || 'Consecuencias'}</h3>
              <span className="ml-auto rounded-full bg-rose-900/50 px-1.5 text-[0.65rem] font-bold text-rose-200">{activeOutcomes.length}</span>
            </div>
            <div className="space-y-1">
              {activeOutcomes.length === 0 && (
                <p className="rounded-lg border border-dashed border-rose-900/60 px-2 py-2 text-xs text-rose-200/70">{t.effectsNoActive || 'Sin efectos activos.'}</p>
              )}
              {activeOutcomes.map((consequence) => (
                <div key={consequence.id} data-testid={`effects-outcome-${consequence.id}`} className="flex items-center gap-1.5 rounded-lg border border-rose-900/60 bg-slate-950/40 px-2 py-1.5">
                  <span className="min-w-0 flex-1 text-xs font-semibold text-rose-100">
                    {getConsecuenciaLabel(consequence.id, language, leader ? heroName(leader.id) : '')}
                  </span>
                  {consequence.special && <span className="rounded bg-rose-900/70 px-1 text-[0.52rem] font-bold text-rose-200">{t.consecuenciasSpecial || 'Especial'}</span>}
                  <button
                    type="button"
                    onClick={() => removeOutcome(consequence.id)}
                    aria-label={`${getConsecuenciaLabel(consequence.id, language, leader ? heroName(leader.id) : '')}: ${t.remove || 'Quitar'}`}
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-700 text-[0.65rem] text-white hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-2 flex gap-1">
              <select
                data-testid="effects-outcome-select"
                aria-label={t.efectosOutcome || 'Consecuencias'}
                value={outcomeId}
                onChange={(event) => setOutcomeId(event.target.value)}
                className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-white"
              >
                <option value="">{t.effectsChoose || 'Elegir…'}</option>
                {outcomeOptions.map((consequence) => (
                  <option key={consequence.id} value={consequence.id}>{getConsecuenciaLabel(consequence.id, language, leader ? heroName(leader.id) : '')}</option>
                ))}
              </select>
              <button
                type="button"
                data-testid="effects-outcome-add"
                onClick={addOutcome}
                disabled={!outcomeId}
                className="rounded-lg bg-rose-600 px-2 text-xs font-bold text-white hover:bg-rose-500 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-200"
              >
                + {t.add || 'Añadir'}
              </button>
            </div>
            {renderCatalog(outcomes, 'outcome')}
          </section>

          <section data-testid="effects-statuses" className="min-h-0 rounded-xl border border-sky-900/60 bg-sky-950/15 p-2">
            <div className="mb-2 flex items-center gap-1.5">
              <GiHealthDecrease className="text-sky-300" aria-hidden="true" />
              <h3 className="text-sm font-bold text-sky-100">{t.estados || 'Estados'}</h3>
              <span className="ml-auto rounded-full bg-sky-900/50 px-1.5 text-[0.65rem] font-bold text-sky-200">
                {activeSharedStatuses.reduce((sum, item) => sum + item.count, 0) + activeHeroStatuses.reduce((sum, item) => sum + item.count, 0)}
              </span>
            </div>
            <div className="space-y-2">
              <div>
                <p className="mb-1 text-[0.6rem] font-bold uppercase tracking-wide text-sky-300">{t.sharedStatusesBadge || 'Compartidos'}</p>
                <StatusList entries={activeSharedStatuses} language={language} t={t} onRemove={removeStatus} testPrefix="effects-status" />
              </div>
              {heroes.map((hero) => {
                const entries = activeHeroStatuses.filter((entry) => entry.target === hero.id);
                return (
                  <div key={hero.id}>
                    <p className="mb-1 text-[0.6rem] font-bold uppercase tracking-wide text-slate-400">{heroName(hero.id)}</p>
                    <StatusList entries={entries} language={language} t={t} onRemove={removeStatus} testPrefix="effects-status" />
                  </div>
                );
              })}
            </div>
            <div className="mt-2 grid gap-1">
              <select
                data-testid="effects-status-target"
                aria-label={t.effectsTarget || 'Destino'}
                value={effectiveStatusTarget}
                onChange={(event) => { setStatusTarget(event.target.value); setStatusId(''); }}
                className="min-h-8 rounded-lg border border-slate-700 bg-slate-900 px-2 text-xs text-white"
              >
                <option value="shared">{t.sharedStatusesBadge || 'Compartidos'}</option>
                {heroes.map((hero) => <option key={hero.id} value={hero.id}>{heroName(hero.id)}</option>)}
              </select>
              <div className="flex gap-1">
                <select
                  data-testid="effects-status-select"
                  aria-label={t.estados || 'Estados'}
                  value={statusId}
                  onChange={(event) => setStatusId(event.target.value)}
                  className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-white"
                >
                  <option value="">{t.effectsChoose || 'Elegir…'}</option>
                  {statusOptions.map((status) => (
                    <option key={status.id} value={status.id}>{getEstadoName(status.id, language)}</option>
                  ))}
                </select>
                <button
                  type="button"
                  data-testid="effects-status-add"
                  onClick={addStatus}
                  disabled={!statusId}
                  className="rounded-lg bg-sky-600 px-2 text-xs font-bold text-white hover:bg-sky-500 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-200"
                >
                  + {t.add || 'Añadir'}
                </button>
              </div>
            </div>
            {renderCatalog(statuses, 'status')}
          </section>
        </div>

        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-red-900/60 bg-red-950/20 px-3 py-2">
          <div className="flex items-center gap-1.5 text-xs text-red-200">
            <GiBookCover aria-hidden="true" />
            <span>{t.effectsResetHint || 'Esta acción no se puede deshacer.'}</span>
          </div>
          <button
            type="button"
            data-testid="effects-reset"
            onClick={() => setResetOpen(true)}
            className="min-h-8 rounded-lg border border-red-700 bg-red-900/60 px-3 text-xs font-bold text-red-100 hover:bg-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
          >
            {t.effectsReset || 'Reiniciar efectos'}
          </button>
        </footer>
      </motion.section>

      <ConfirmDialog
        open={resetOpen}
        title={t.effectsReset || 'Reiniciar efectos'}
        description={t.effectsResetConfirm || 'Se eliminarán todas las auras, consecuencias y estados de la partida.'}
        confirmLabel={t.effectsReset || 'Reiniciar efectos'}
        cancelLabel={translations.trackerSelect?.cancel || 'Cancelar'}
        onCancel={() => setResetOpen(false)}
        onConfirm={resetEffects}
      />
    </>
  );
}

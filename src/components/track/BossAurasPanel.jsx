import { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { getEnemyAuraIds } from '@/data/enemies';
import { getEnemyAuraName, getEnemyAuraDescription } from '@/data/enemies/auras';
import { AURA_DEBILITADA_ID } from '@/utils/enemyAuras';
import RulesText from '@/components/RulesText';

/** Aviso de auras pasivas de los jefes colocados, encima del track. */
export default function BossAurasPanel({ enemies = [], getEnemyName, labels = {}, onManifestAura }) {
  const { language } = useLanguage();
  const [open, setOpen] = useState(false);

  const auraMap = new Map();
  for (const entry of enemies) {
    const enemy = entry?.enemy;
    if (!enemy || enemy.categoria !== 'jefe' || enemy.tipo === 'especial') continue;
    const auraIds = [...new Set([...(enemy.auras || []), ...getEnemyAuraIds(enemy.id)])];
    const bossName = getEnemyName?.(enemy.id, enemy.color) || enemy.nombre || enemy.id;
    for (const auraId of auraIds) {
      const existing = auraMap.get(auraId);
      if (existing) {
        if (!existing.bossNames.includes(bossName)) existing.bossNames.push(bossName);
      } else {
        auraMap.set(auraId, {
          auraId,
          auraName: getEnemyAuraName(auraId, language),
          description: getEnemyAuraDescription(auraId, language),
          bossNames: [bossName],
        });
      }
    }
  }
  const entries = [...auraMap.values()];
  if (entries.length === 0) return null;
  const summary = entries
    .map((entry) => (entry.description ? `${entry.auraName}: ${entry.description}` : entry.auraName))
    .join(' · ');

  return (
    <div
      data-testid="boss-auras-panel"
      className="mb-2 rounded-xl border border-amber-700/60 bg-amber-950/40 px-2 py-1.5 text-amber-100"
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-start gap-2 text-left"
      >
        <span className="shrink-0 text-xs font-black uppercase tracking-wide">
          ✦ {labels.title || 'Auras de jefes'} ({entries.length})
        </span>
        <span className="line-clamp-2 min-w-0 flex-1 text-[0.68rem] leading-snug text-amber-100/85">
          <RulesText text={summary} />
        </span>
        <span aria-hidden="true" className="shrink-0">{open ? '▾' : '▸'}</span>
      </button>
      {open && (
        <ul className="mt-1.5 space-y-1.5">
          {entries.map((entry) => (
            <li
              key={entry.auraId}
              className="rounded-lg border border-amber-800/60 bg-slate-950/40 px-2 py-1.5"
            >
              <p className="flex flex-wrap items-center gap-x-2 text-xs font-bold">
                <span>✦ {entry.auraName}</span>
                <span className="text-[0.6rem] uppercase tracking-wide text-amber-300/80">
                  {entry.bossNames.join(' · ')}
                </span>
              </p>
              {entry.description && (
                <p className="mt-0.5 text-[0.7rem] leading-snug text-amber-100/90">
                  <RulesText text={entry.description} />
                </p>
              )}
              {entry.auraId === AURA_DEBILITADA_ID && onManifestAura && (
                <div className="mt-1.5 flex justify-end">
                  <button
                    type="button"
                    data-testid="boss-aura-manifest-debilitada"
                    onClick={() => onManifestAura(entry.auraId)}
                    className="rounded-lg border border-amber-500/60 bg-amber-800/50 px-2.5 py-1 text-[0.68rem] font-bold text-amber-50 transition hover:bg-amber-700/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
                  >
                    {labels.manifest || 'Manifestar'}
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

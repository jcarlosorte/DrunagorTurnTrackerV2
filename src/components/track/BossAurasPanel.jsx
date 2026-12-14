import { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { getEnemyAuraIds } from '@/data/enemies';
import { getEnemyAuraName, getEnemyAuraDescription } from '@/data/enemies/auras';

/** Aviso de auras pasivas de los jefes colocados, encima del track. */
export default function BossAurasPanel({ enemies = [], getEnemyName, labels = {} }) {
  const { language } = useLanguage();
  const [open, setOpen] = useState(true);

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

  return (
    <div
      data-testid="boss-auras-panel"
      className="mb-2 rounded-xl border border-amber-700/60 bg-amber-950/40 p-2 text-amber-100"
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-2 text-left"
      >
        <span className="text-xs font-black uppercase tracking-wide">
          ✦ {labels.title || 'Auras de jefes'} ({entries.length})
        </span>
        <span aria-hidden="true">{open ? '▾' : '▸'}</span>
      </button>
      {open && (
        <ul className="mt-2 space-y-2">
          {entries.map((entry) => (
            <li
              key={entry.auraId}
              className="rounded-lg border border-amber-800/60 bg-slate-950/40 p-2"
            >
              <p className="text-xs font-bold">✦ {entry.auraName}</p>
              <p className="mt-0.5 text-[0.6rem] uppercase tracking-wide text-amber-300/80">
                {entry.bossNames.join(' · ')}
              </p>
              {entry.description && (
                <p className="mt-1 text-[0.7rem] leading-relaxed text-amber-100/90">
                  {entry.description}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

import { useGame } from '@/context/GameContext';
import { useInitEnemies } from '@/context/InitEnemiesContext';
import { useLanguage } from '@/context/LanguageContext';
import TrackWarningBanner from '@/components/track/TrackWarningBanner';
import { getSharedLifelineUuids } from '@/utils/sharedLifeline';

export default function SharedLifelineNotice({ getEnemyName }) {
  const { sharedLifeline } = useGame();
  const { placedEnemies } = useInitEnemies();
  const { translations } = useLanguage();
  const t = translations.trackerInit || {};

  if (!sharedLifeline?.active) return null;

  const markedUuids = new Set(getSharedLifelineUuids(sharedLifeline));
  const marked = (placedEnemies || []).filter((entry) => markedUuids.has(entry?.enemy?.uuid));

  return (
    <div data-testid="shared-lifeline-notice" className="mb-2">
      <TrackWarningBanner
        title={t.sharedLifelineTitle || 'Vida Compartida'}
        summary={t.sharedLifelineSummary || ''}
        details={t.sharedLifelineDetails || ''}
        labels={t}
      />
      <section
        data-testid="shared-lifeline-panel"
        aria-label={t.sharedLifelineMarked || 'Enemigos marcados'}
        className="rounded-xl border border-red-800/60 bg-red-950/40 p-2 text-[0.65rem] text-red-50"
      >
        <p className="font-black uppercase tracking-wide text-red-200">
          {t.sharedLifelineMarked || 'Enemigos marcados'}
        </p>
        {marked.length === 0 ? (
          <p className="mt-1 text-red-100/60">
            {t.sharedLifelineEmpty || 'No hay enemigos marcados en el track.'}
          </p>
        ) : (
          <ul className="mt-1 grid gap-1 sm:grid-cols-2">
            {marked.map((entry) => {
              const enemy = entry.enemy;
              const name = getEnemyName?.(enemy.id, enemy.color, enemy.nombre)
                || enemy.nombre
                || enemy.id;
              const health = Number(enemy.vida) || 0;
              const maxHealth = Number(enemy.vidaMax) || health;
              return (
                <li
                  key={entry.uuid || enemy.uuid}
                  data-testid="shared-lifeline-enemy"
                  className="flex items-center justify-between gap-2 rounded-md border border-red-900/50 bg-slate-950/50 px-1.5 py-1"
                >
                  <span className="min-w-0 truncate">{name}</span>
                  <span className="shrink-0 font-bold tabular-nums text-red-100">
                    {t.sharedLifelineHealth || 'Vida'}: {health}/{maxHealth}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

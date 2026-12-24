import { getFixedEnemyVisual } from '@/utils/fixedEnemyVisuals';

export default function FixedEnemySummonBadge({ enemyId, count = 1, name = '', category = '' }) {
  const { Icon, hue } = getFixedEnemyVisual(enemyId);
  const parsedCount = Number(count);
  const safeCount = Number.isFinite(parsedCount) && parsedCount > 0 ? Math.trunc(parsedCount) : 1;
  const label = `${name || enemyId || 'Enemigo'}${category ? ` · ${category}` : ''} ×${safeCount}`;

  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      data-testid="history-summon-fixed"
      data-enemy-id={enemyId || ''}
      data-count={safeCount}
      className="inline-flex min-h-4 shrink-0 items-center gap-1 rounded border px-1 py-0.5 leading-none"
      style={{
        backgroundColor: `hsl(${hue}, 55%, 20%)`,
        borderColor: `hsl(${hue}, 75%, 50%)`,
        color: `hsl(${hue}, 90%, 80%)`,
      }}
    >
      <Icon aria-hidden="true" className="h-3 w-3 shrink-0" />
      <span aria-hidden="true" data-testid="history-summon-count" className="text-[0.6rem] font-black tabular-nums">
        {safeCount}
      </span>
    </span>
  );
}

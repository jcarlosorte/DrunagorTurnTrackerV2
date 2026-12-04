import HeroPortrait from '@/components/HeroPortrait';

const TIPO_META = {
  hero: { icon: '🛡' },
  companion: { icon: '🐾' },
  follower: { icon: '🎭' },
  enemy: { icon: '👹' },
  rune: { icon: '🔮' },
  event: { icon: '📜' },
};

export default function TurnEntityThumb({ entity, className = '' }) {
  if (!entity) return null;
  const meta = TIPO_META[entity.type] || TIPO_META.event;

  return (
    <span
      className={`relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-slate-950 ${className}`}
      style={{ borderColor: entity.color || '#475569' }}
      aria-hidden="true"
    >
      {entity.heroId ? (
        <HeroPortrait heroId={entity.heroId} className="h-full w-full" />
      ) : entity.image ? (
        <img
          src={entity.image}
          alt=""
          className="h-full w-full object-cover"
          loading="lazy"
          decoding="async"
        />
      ) : (
        <span className="text-base leading-none">{meta.icon}</span>
      )}
    </span>
  );
}

export function turnTypeLabel(entity, labels = {}) {
  if (!entity) return '';
  return labels.types?.[entity.type] || labels.type || entity.type || '';
}

import cardTemplate from '@/assets/enemies/Template_Card_Monster.webp';
import trackBackground from '@/assets/backgrounds/track.avif';
import { getApocalypseBossTheme } from '@/data/apocalypseActs';
import { getEnemyTone } from './enemyVisuals';

/**
 * Fondo común de las cartas de enemigo: plantilla de calavera, color del tipo
 * y un halo difuminado. La imagen del enemigo se coloca encima con `children`.
 */
export default function EnemyPortraitBackdrop({ color, categoria, enemyId, className = '', subtle = false, children }) {
  const tone = getEnemyTone(color, categoria);
  const isBoss = categoria === 'jefe';
  const bossTheme = isBoss ? getApocalypseBossTheme(enemyId) : null;
  const bossBackground = bossTheme
    ? [
      `radial-gradient(circle at 50% 18%, ${bossTheme.glow} 0%, transparent 58%)`,
      bossTheme.portraitGradient,
      `url(${bossTheme.flag})`,
    ].join(', ')
    : `linear-gradient(155deg, ${tone}dd 0%, ${tone}66 42%, rgba(2, 6, 23, 0.88) 100%), url(${trackBackground})`;

  return (
    <div
      data-testid="enemy-portrait-backdrop"
      data-act-theme={bossTheme?.id || undefined}
      className={`relative overflow-hidden bg-slate-950 ${className}`}
      style={{
        backgroundColor: '#020617',
        backgroundImage: isBoss
          ? bossBackground
          : subtle
            ? `linear-gradient(180deg, ${tone} 0%, ${tone}dd 70%, #020617 100%)`
            : [
              `radial-gradient(ellipse at 50% 18%, ${tone} 0%, ${tone}aa 45%, transparent 78%)`,
              `linear-gradient(180deg, ${tone} 0%, ${tone}55 58%, #020617 100%)`,
            ].join(', '),
        backgroundSize: isBoss ? (bossTheme ? 'cover, cover, cover' : 'cover') : undefined,
        backgroundPosition: isBoss
          ? (bossTheme ? `center, center, ${bossTheme.portraitPosition}` : 'center')
          : undefined,
        backgroundRepeat: isBoss ? 'no-repeat' : undefined,
      }}
    >
      <div
        className={`pointer-events-none absolute -inset-8 blur-2xl ${subtle ? 'opacity-15' : 'opacity-60'}`}
        style={{ background: `radial-gradient(circle at 50% 28%, ${tone}88 0%, transparent 65%)` }}
        aria-hidden="true"
      />
      {!isBoss && !subtle && (
        <img
          src={cardTemplate}
          alt=""
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.45] ${
            color === 'negro' ? 'invert mix-blend-screen' : 'mix-blend-multiply'
          }`}
          aria-hidden="true"
        />
      )}
      {!subtle && (
        <div
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{
            background: `linear-gradient(145deg, ${tone}33 0%, transparent 45%, ${tone}22 100%)`,
          }}
          aria-hidden="true"
        />
      )}
      {children}
    </div>
  );
}

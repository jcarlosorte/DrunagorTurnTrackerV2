import { GiExitDoor, GiShield } from 'react-icons/gi';
import { BARRED_DOOR_IMAGE, BARRED_DOOR_NAME } from '@/data/barredDoor';
import { useGame } from '@/context/GameContext';
import { useLanguage } from '@/context/LanguageContext';

export default function BarredDoorPanel() {
  const { barredDoor, changeBarredDoorHealth, removeBarredDoor } = useGame();
  const { language, translations } = useLanguage();
  const t = translations.trackerInit || {};
  if (!barredDoor?.active) return null;

  const health = Math.max(0, Math.min(barredDoor.maxHealth, barredDoor.health));
  const percent = barredDoor.maxHealth > 0 ? (health / barredDoor.maxHealth) * 100 : 0;
  const name = BARRED_DOOR_NAME[language] || BARRED_DOOR_NAME.es;

  return (
    <section
      className="barred-door-panel track-surface p-2 shadow-md"
      data-testid="barred-door-panel"
      aria-label={name}
    >
      <div className="mb-1.5 flex items-center justify-between gap-1.5">
        <span className="flex min-w-0 items-center gap-1.5">
          <GiExitDoor className="shrink-0 text-base text-amber-300" aria-hidden="true" />
          <h2 className="truncate text-[0.7rem] font-black uppercase tracking-wide text-amber-100">
            {name}
          </h2>
        </span>
        <button
          type="button"
          onClick={removeBarredDoor}
          title={t.barredDoorRemove || 'Eliminar puerta'}
          aria-label={t.barredDoorRemove || 'Eliminar puerta'}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-red-800/70 bg-red-950/50 text-red-300 transition hover:border-red-400 hover:text-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
        >
          ×
        </button>
      </div>

      <div className="overflow-hidden rounded-lg border border-amber-800/60 bg-slate-950 shadow-inner">
        <img
          src={BARRED_DOOR_IMAGE}
          alt={name}
          className="h-24 w-full object-cover"
          loading="lazy"
          decoding="async"
        />
      </div>

      <p className="mt-1 flex items-center gap-1 text-[0.6rem] font-semibold leading-tight text-sky-200">
        <GiShield className="shrink-0 text-[0.7rem]" aria-hidden="true" />
        {t.barredDoorImmune || 'Inmune a todos los estados alterados'}
      </p>

      <div className="mt-1.5 flex items-center justify-between text-[0.65rem] font-bold text-slate-200">
        <span>{t.barredDoorHealth || 'Vida'}</span>
        <span className="tabular-nums" data-testid="barred-door-health">
          {health} / {barredDoor.maxHealth}
        </span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full border border-slate-600 bg-slate-950">
        <div
          className="h-full rounded-full bg-gradient-to-r from-red-700 via-rose-500 to-amber-400 transition-[width]"
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="mt-1.5 grid grid-cols-4 gap-1">
        {[-5, -1, 1, 5].map((amount) => (
          <button
            key={amount}
            type="button"
            onClick={() => changeBarredDoorHealth(amount)}
            aria-label={`${amount > 0 ? '+' : ''}${amount}`}
            className={`min-h-7 rounded-md border text-[0.65rem] font-bold tabular-nums transition focus-visible:outline-none focus-visible:ring-2 ${
              amount < 0
                ? 'border-red-800/70 bg-red-950/50 text-red-200 hover:border-red-400 focus-visible:ring-red-300'
                : 'border-emerald-800/70 bg-emerald-950/50 text-emerald-200 hover:border-emerald-400 focus-visible:ring-emerald-300'
            }`}
          >
            {amount > 0 ? `+${amount}` : amount}
          </button>
        ))}
      </div>
    </section>
  );
}

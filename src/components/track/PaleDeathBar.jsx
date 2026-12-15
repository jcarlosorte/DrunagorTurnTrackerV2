import { GiDeathSkull } from 'react-icons/gi';
import {
  countPaleDeathDeathCards,
  getPaleDeathCardLabel,
  PALE_DEATH_ARTWORK,
  PALE_DEATH_DEATH_CARD_COUNT,
} from '@/data/paleDeath';

export default function PaleDeathBar({ event, onOpen, labels = {} }) {
  if (!event?.active) return null;
  const current = event.current;
  return (
    <section
      data-testid="pale-death-bar"
      style={{
        backgroundImage: `linear-gradient(180deg, rgba(2, 6, 23, 0.22) 0%, rgba(2, 6, 23, 0.72) 52%, rgba(2, 6, 23, 0.94) 100%), url(${PALE_DEATH_ARTWORK})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center 42%',
      }}
      className="mb-2 overflow-hidden rounded-xl border border-emerald-500/60 bg-slate-950 p-2.5 shadow-lg shadow-emerald-950/40"
    >
      <div className="flex items-start gap-2">
        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-emerald-400/60 bg-slate-950/80 text-emerald-200 shadow">
          <GiDeathSkull aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-emerald-50 drop-shadow">
            {labels.paleDeathTitle || 'La Muerte se Acerca'}
          </p>
          <p className="mt-1 text-[0.65rem] text-emerald-100/85 drop-shadow">
            {labels.paleDeathRemaining || 'Cartas restantes'}: {countPaleDeathDeathCards(event.deck)}/{PALE_DEATH_DEATH_CARD_COUNT}
          </p>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <span className="rounded-full border border-emerald-500/50 bg-slate-950/80 px-2 py-1 text-[0.65rem] text-emerald-100 backdrop-blur-sm">
          {labels.paleDeathCurrent || 'Carta actual'}: {getPaleDeathCardLabel(current, labels)}
        </span>
        {current !== null && current !== undefined && (
          <button
            type="button"
            onClick={onOpen}
            className="min-h-8 rounded-lg bg-emerald-600 px-2.5 text-[0.65rem] font-bold text-white shadow hover:bg-emerald-500"
          >
            {labels.paleDeathView || 'Ver carta'}
          </button>
        )}
      </div>
    </section>
  );
}

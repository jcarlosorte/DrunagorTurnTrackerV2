import { GiDeathSkull } from 'react-icons/gi';
import { countPaleDeathDeathCards, getPaleDeathCardLabel, PALE_DEATH_DEATH_CARD_COUNT } from '@/data/paleDeath';

export default function PaleDeathBar({ event, onOpen, labels = {} }) {
  if (!event?.active) return null;
  const current = event.current;
  return (
    <section
      data-testid="pale-death-bar"
      className="mb-2 rounded-xl border border-emerald-700/60 bg-emerald-950/40 p-2.5"
    >
      <div className="flex items-start gap-2">
        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-emerald-500/50 bg-emerald-900/70 text-emerald-200">
          <GiDeathSkull aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-emerald-100">
            {labels.paleDeathTitle || 'La Muerte se Acerca'}
          </p>
          <p className="mt-1 text-[0.65rem] text-emerald-200/80">
            {labels.paleDeathRemaining || 'Cartas restantes'}: {countPaleDeathDeathCards(event.deck)}/{PALE_DEATH_DEATH_CARD_COUNT}
          </p>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <span className="rounded-full border border-emerald-700 bg-slate-950/50 px-2 py-1 text-[0.65rem] text-emerald-100">
          {labels.paleDeathCurrent || 'Carta actual'}: {getPaleDeathCardLabel(current, labels)}
        </span>
        {current !== null && current !== undefined && (
          <button
            type="button"
            onClick={onOpen}
            className="min-h-8 rounded-lg bg-emerald-700 px-2.5 text-[0.65rem] font-bold text-white hover:bg-emerald-600"
          >
            {labels.paleDeathView || 'Ver carta'}
          </button>
        )}
      </div>
    </section>
  );
}

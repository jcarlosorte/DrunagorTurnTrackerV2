import { GiDeathSkull } from 'react-icons/gi';
import { useLanguage } from '@/context/LanguageContext';
import { getPaleDeathCard, getPaleDeathCardLabel, PALE_DEATH_ARTWORK } from '@/data/paleDeath';

export default function PaleDeathCardModal({ cardNumber, onClose, labels = {} }) {
  const { language } = useLanguage();
  if (cardNumber === null || cardNumber === undefined) return null;
  const card = getPaleDeathCard(cardNumber);
  if (!card) return null;
  const title = labels.paleDeathTitle || 'La Muerte se Acerca';
  const deckName = labels.paleDeathDeck || 'Muerte Pálida';
  const cardText = card.text[language] || card.text.es;

  return (
    <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/80 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        data-testid="pale-death-card-modal"
        className="relative flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-emerald-500/50 bg-slate-950 shadow-2xl shadow-emerald-950/60"
      >
        <div className="relative h-32 shrink-0 overflow-hidden border-b border-emerald-700/60">
          <img src={PALE_DEATH_ARTWORK} alt="" className="h-full w-full object-cover object-center opacity-70" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex items-end gap-2 p-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-400/60 bg-emerald-900/80 text-emerald-200">
              <GiDeathSkull aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-emerald-300">
                {deckName}
              </p>
              <h2 className="text-lg font-black text-white">{title}</h2>
            </div>
            <span className="rounded-full border border-emerald-500/60 bg-slate-950/80 px-2.5 py-1 text-xs font-bold text-emerald-100">
              {getPaleDeathCardLabel(card.number, labels)}
            </span>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
          <p className="whitespace-pre-line text-sm leading-relaxed text-emerald-50">
            {cardText}
          </p>
        </div>

        <div className="flex shrink-0 justify-end border-t border-slate-700 bg-slate-900/80 p-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 rounded-xl bg-emerald-600 px-5 text-sm font-bold text-white hover:bg-emerald-500"
          >
            {labels.close || 'Cerrar'}
          </button>
        </div>
      </div>
    </div>
  );
}

import { GiCrossedSwords } from 'react-icons/gi';
import { useLanguage } from '@/context/LanguageContext';
import {
  GIL_GAROTH_ARTWORK,
  GIL_GAROTH_TITLE,
  getGilGarothCard,
  getGilGarothCardLabel,
} from '@/data/gilGaroth';
import RulesText from '@/components/RulesText';

export default function GilGarothCardModal({ cardNumber, onClose, labels = {} }) {
  const { language } = useLanguage();
  if (cardNumber === null || cardNumber === undefined) return null;
  const card = getGilGarothCard(cardNumber);
  if (!card) return null;
  const title = labels.gilGarothTitle || GIL_GAROTH_TITLE[language] || GIL_GAROTH_TITLE.es;
  const cardTitle = card.title?.[language] || card.title?.es || title;
  const subtitle = card.subtitle?.[language] || card.subtitle?.es;
  const flavor = card.flavor?.[language] || card.flavor?.es;
  const effect = card.effect?.[language] || card.effect?.es;
  const effect2 = card.effect2?.[language] || card.effect2?.es;

  return (
    <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/80 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        data-testid="gil-garoth-card-modal"
        className="relative flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-amber-500/50 bg-slate-950 shadow-2xl shadow-amber-950/60"
      >
        <div className="relative h-36 shrink-0 overflow-hidden border-b border-amber-700/60">
          <img src={GIL_GAROTH_ARTWORK} alt="" className="h-full w-full object-cover object-center opacity-70" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex items-end gap-2 p-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-400/60 bg-amber-900/80 text-amber-200">
              <GiCrossedSwords aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-amber-300">
                {title}
              </p>
              <h2 className="text-lg font-black text-white">{cardTitle}</h2>
              {subtitle && (
                <p className="text-xs font-semibold text-amber-100">{subtitle}</p>
              )}
            </div>
            <span className="rounded-full border border-amber-500/60 bg-slate-950/80 px-2.5 py-1 text-xs font-bold text-amber-100">
              {getGilGarothCardLabel(card.number, labels)}
            </span>
          </div>
        </div>

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
          {flavor && (
            <p className="whitespace-pre-line text-xs italic leading-relaxed text-slate-300">
              <RulesText text={flavor} />
            </p>
          )}
          {effect && (
            <p
              data-testid="gil-garoth-card-effect"
              className="whitespace-pre-line text-sm leading-relaxed text-amber-50"
            >
              <RulesText text={effect} />
            </p>
          )}
          {effect2 && (
            <p
              data-testid="gil-garoth-card-effect2"
              className="whitespace-pre-line text-sm leading-relaxed text-amber-50"
            >
              <RulesText text={effect2} />
            </p>
          )}
        </div>

        <div className="flex shrink-0 justify-end border-t border-slate-700 bg-slate-900/80 p-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 rounded-xl bg-amber-600 px-5 text-sm font-bold text-white hover:bg-amber-500"
          >
            {labels.close || 'Cerrar'}
          </button>
        </div>
      </div>
    </div>
  );
}

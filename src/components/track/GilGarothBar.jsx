import { GiCrossedSwords } from 'react-icons/gi';
import { useLanguage } from '@/context/LanguageContext';
import {
  GIL_GAROTH_ARTWORK,
  GIL_GAROTH_CARD_COUNT,
  GIL_GAROTH_TITLE,
  getGilGarothCard,
  getGilGarothCardLabel,
} from '@/data/gilGaroth';

export default function GilGarothBar({ event, onOpen, labels = {} }) {
  const { language } = useLanguage();
  if (!event?.active) return null;
  const current = event.current;
  const card = getGilGarothCard(current);
  const title = labels.gilGarothTitle || GIL_GAROTH_TITLE[language] || GIL_GAROTH_TITLE.es;
  const remaining = Array.isArray(event.deck) ? event.deck.length : 0;
  const currentLabel = card
    ? (card.title?.[language] || card.title?.es || getGilGarothCardLabel(card.number, labels))
    : (labels.gilGarothNoCard || 'Sin cartas reveladas');

  return (
    <section
      data-testid="gil-garoth-bar"
      className="mb-2 overflow-hidden rounded-xl border border-amber-700/60 bg-amber-950/30 text-amber-50"
    >
      <img
        src={GIL_GAROTH_ARTWORK}
        alt=""
        className="h-24 w-full object-cover object-center"
      />
      <div className="p-2.5">
        <div className="flex items-start gap-2">
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-amber-500/50 bg-amber-900/70 text-amber-200">
            <GiCrossedSwords aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-amber-100">{title}</p>
            <p className="mt-1 text-[0.65rem] text-amber-200/80">
              {labels.gilGarothRemaining || 'Cartas restantes'}: {remaining}/{GIL_GAROTH_CARD_COUNT}
            </p>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span
            data-testid="gil-garoth-current"
            className="rounded-full border border-amber-700 bg-slate-950/50 px-2 py-1 text-[0.65rem] text-amber-100"
          >
            {labels.gilGarothCurrent || 'Última carta'}: {currentLabel}
          </span>
          {current !== null && current !== undefined && (
            <button
              type="button"
              data-testid="gil-garoth-view"
              onClick={onOpen}
              className="min-h-8 rounded-lg bg-amber-700 px-2.5 text-[0.65rem] font-bold text-white hover:bg-amber-600"
            >
              {labels.gilGarothView || 'Ver carta'}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

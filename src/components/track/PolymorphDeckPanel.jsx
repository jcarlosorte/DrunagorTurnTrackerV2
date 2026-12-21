import { useGame } from '@/context/GameContext';
import { useLanguage } from '@/context/LanguageContext';
import CommanderDeckPanel from '@/components/track/CommanderDeckPanel';
import polimorfismoIcon from '@/assets/assets_logo/polimorfismo.png';

export default function PolymorphDeckPanel({ onDrawCard }) {
  const {
    polymorphDeckMechanicActive,
    polymorphMonsterDeck,
    shufflePolymorphMonsterDeckNow,
    resetPolymorphMonsterDeckFull,
  } = useGame();
  const { translations } = useLanguage();
  const t = translations.trackerInit || {};

  if (!polymorphDeckMechanicActive) return null;
  const deck = polymorphMonsterDeck || {};
  const totalCards = (deck.deck?.length || 0) + (deck.discarded?.length || 0);

  return (
    <section
      data-testid="polymorph-deck-mechanic-panel"
      aria-label={t.polymorphDeckMechanicPanelTitle || 'Mazo Monstruos Polimorfos'}
      className="mb-2 rounded-xl border border-lime-700/60 bg-gradient-to-b from-lime-950/70 to-slate-950/90 p-2 text-lime-50 shadow-md"
    >
      <header className="flex items-center gap-2">
        <img src={polimorfismoIcon} alt="" className="h-7 w-7 rounded-full object-cover" draggable="false" />
        <div className="min-w-0">
          <h2 className="text-[0.68rem] font-black uppercase tracking-wide text-lime-100">
            {t.polymorphDeckMechanicPanelTitle || 'Mazo Monstruos Polimorfos'}
          </h2>
          <p className="text-[0.55rem] leading-tight text-lime-100/70">
            {t.polymorphDeckMechanicDescription || ''}
          </p>
        </div>
      </header>
      <div className="mt-2">
        <CommanderDeckPanel
          testIdPrefix="polymorph-deck"
          remaining={deck.deck?.length || 0}
          discardCount={deck.discarded?.length || 0}
          drawCount={1}
          labels={{
            ...t,
            commanderDeckTitle: t.unawareDeckTitle || 'Comportamiento Errático',
            commanderDeckRemaining: t.unawareDeckRemaining || 'Cartas restantes',
            commanderDeckDiscarded: t.unawareDeckDiscarded || 'Descartadas',
            commanderDeckDraw: t.unawareDeckDraw || 'Robar carta',
            commanderDeckShuffle: t.unawareDeckShuffle || 'Barajar',
            commanderDeckReset: t.unawareDeckReset || 'Reiniciar',
          }}
          disabled={totalCards === 0}
          onDraw={onDrawCard}
          onShuffle={shufflePolymorphMonsterDeckNow}
          onReset={resetPolymorphMonsterDeckFull}
        />
      </div>
    </section>
  );
}

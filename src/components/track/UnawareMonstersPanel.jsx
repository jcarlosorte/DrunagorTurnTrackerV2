import { useGame } from '@/context/GameContext';
import { useLanguage } from '@/context/LanguageContext';
import { GiCycle } from 'react-icons/gi';
import distraidoIcon from '@/assets/assets_logo/distraido.png';
import alertaIcon from '@/assets/assets_logo/alerta.png';
import CommanderDeckPanel from '@/components/track/CommanderDeckPanel';

const FACE_ICONS = {
  unaware: distraidoIcon,
  aware: alertaIcon,
};

export default function UnawareMonstersPanel({ onDrawCard }) {
  const {
    unawareMonsters,
    polymorphMonsterDeck,
    setUnawareFace,
    toggleUnawareFace,
    setUnawareTakeDown,
    shufflePolymorphMonsterDeckNow,
    resetPolymorphMonsterDeckFull,
  } = useGame();
  const { translations } = useLanguage();
  const t = translations.trackerInit || {};

  if (!unawareMonsters?.active) return null;

  const face = unawareMonsters.face === 'aware' ? 'aware' : 'unaware';
  const deck = polymorphMonsterDeck || {};
  const totalCards = (deck.deck?.length || 0) + (deck.discarded?.length || 0);
  const showDeck = face === 'unaware';
  const faceLabel = (id) => (id === 'aware' ? t.unawareFaceAware : t.unawareFaceUnaware);

  return (
    <section
      data-testid="unaware-monsters-panel"
      aria-label={t.unawarePanelTitle || 'Monstruos Distraídos'}
      className="mb-2 rounded-xl border border-orange-700/60 bg-gradient-to-b from-orange-950/70 to-slate-950/90 p-2 text-orange-50 shadow-md"
    >
      <header className="flex items-center justify-between gap-2">
        <h2 className="text-[0.68rem] font-black uppercase tracking-wide text-orange-100">
          {t.unawarePanelTitle || 'Monstruos Distraídos'}
        </h2>
        <span className="rounded-full border border-orange-500/50 bg-slate-950/60 px-2 py-0.5 text-[0.55rem] font-semibold text-orange-100">
          {t.unawareActive || 'Mecánica activa'}
        </span>
      </header>
      <p className="mt-1 text-[0.58rem] leading-tight text-orange-100/70">
        {t.unawarePanelHint || 'Pulsa el icono o el botón para cambiar entre Distraído y Alerta.'}
      </p>

      <div className="mt-2 flex items-center justify-center gap-3">
        {['unaware', 'aware'].map((id) => {
          const active = face === id;
          return (
            <button
              key={id}
              type="button"
              data-testid={`unaware-face-${id}`}
              data-active={active ? 'true' : 'false'}
              aria-pressed={active}
              aria-label={faceLabel(id)}
              title={faceLabel(id)}
              onClick={() => setUnawareFace(id)}
              className={`flex flex-col items-center gap-1 rounded-xl border-2 bg-slate-950/50 p-1 transition ${
                active
                  ? 'border-orange-400 opacity-100 shadow-[0_0_12px_rgba(251,146,60,0.35)]'
                  : 'border-slate-700 opacity-55 hover:opacity-90'
              }`}
            >
              <img src={FACE_ICONS[id]} alt={faceLabel(id)} className="h-11 w-11 object-contain" draggable="false" />
              <span className="text-[0.55rem] font-bold uppercase tracking-wide">{faceLabel(id)}</span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        data-testid="unaware-flip"
        onClick={toggleUnawareFace}
        className="mt-2 flex min-h-8 w-full items-center justify-center gap-1 rounded-lg border border-orange-600/60 bg-orange-800/60 px-2 text-[0.62rem] font-bold text-orange-50 transition hover:bg-orange-700/70"
      >
        <GiCycle aria-hidden="true" />
        {t.unawareFlip || 'Voltear cara'}
      </button>

      {showDeck && (
        <div className="mt-2">
          <CommanderDeckPanel
            testIdPrefix="unaware-deck"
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
      )}

      <div className="mt-2 rounded-lg border border-slate-700/70 bg-slate-950/50 p-2">
        <label className="flex items-start gap-2 text-[0.62rem] font-bold text-orange-100">
          <input
            type="checkbox"
            data-testid="unaware-take-down"
            checked={Boolean(unawareMonsters.takeDown)}
            onChange={(event) => setUnawareTakeDown(event.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-orange-500"
          />
          <span>
            {t.unawareTakeDownTitle || 'Abatir (TAKE DOWN)'}
            <span className="block text-[0.55rem] font-normal text-orange-100/70">
              {t.unawareTakeDownToggle || 'Activar Abatir'}
            </span>
          </span>
        </label>
        <p
          data-testid="unaware-take-down-text"
          className="mt-1.5 whitespace-pre-line text-[0.58rem] leading-snug text-orange-100/75"
        >
          {t.unawareTakeDownText || ''}
        </p>
      </div>
    </section>
  );
}

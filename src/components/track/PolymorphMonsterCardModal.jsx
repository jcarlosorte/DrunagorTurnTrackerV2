import boarBackground from '@/assets/interactions/runic.avif';

export default function PolymorphMonsterCardModal({
  open,
  card,
  labels = {},
  onResolve,
}) {
  if (!open || !card) return null;

  return (
    <div
      className="layer-modal fixed inset-0 z-[97] flex items-center justify-center bg-black/80 p-4"
      style={{ zIndex: 97 }}
      role="presentation"
    >
      <div
        role="dialog"
        data-testid="polymorph-card-modal"
        aria-modal="true"
        aria-label={labels[card.titleKey] || 'Carta de Monstruo Polimorfo'}
        className="relative w-full max-w-lg overflow-hidden rounded-2xl border-2 border-orange-600/80 bg-slate-900 text-slate-100 shadow-2xl"
      >
        <img src={boarBackground} alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" draggable="false" />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/40 via-slate-950/80 to-slate-950" aria-hidden="true" />
        <div className="relative p-5">
          <p className="text-[0.65rem] font-bold uppercase tracking-[0.2em] text-orange-300">
            {labels.polymorphCardTitle || 'Monstruo'}
          </p>
          <h2 className="mt-1 text-xl font-black uppercase tracking-wide text-orange-200">
            {labels[card.titleKey] || card.kind}
          </h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-100">
            {labels[card.textKey] || ''}
          </p>
          {card.fury && (
            <div className="mt-3 rounded-xl border border-orange-500/60 bg-orange-950/60 p-3">
              <p className="text-xs font-black uppercase tracking-wide text-orange-200">
                {labels.polymorphMonsterFury || labels.boarFury || '¡FURIA!'}
              </p>
              <p className="mt-1 text-sm text-orange-50">
                {labels.polymorphMonsterEvolution || labels.boarEvolution || 'EVOLUCIÓN: +2 Ataque y +1 Movimiento'}
              </p>
            </div>
          )}
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              data-testid="polymorph-card-resolve"
              onClick={onResolve}
              className="min-h-10 rounded-xl bg-orange-600 px-4 text-sm font-bold text-white hover:bg-orange-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
            >
              {labels.polymorphMonsterResolve || labels.boarResolve || 'Aceptar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function GilGarothGenerationChoice({ choice, onSelect, onCancel, labels = {} }) {
  if (!choice?.options?.length) return null;
  return (
    <div className="fixed inset-0 z-[1300] flex items-center justify-center bg-black/70 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={choice.title || labels.gilGarothChooseGeneration || 'Elige la ficha de generación'}
        data-testid="gil-garoth-generation-modal"
        className="w-full max-w-md rounded-2xl border border-cyan-600/60 bg-slate-950 p-4 text-cyan-50 shadow-2xl"
      >
        <h2 className="text-base font-black text-white">
          {choice.title || labels.gilGarothChooseGeneration || 'Elige la ficha de generación'}
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {choice.options.map((quantity) => (
            <button
              key={quantity.id}
              type="button"
              data-testid={quantity.testId || `gil-garoth-generation-${quantity.color}`}
              onClick={() => onSelect(quantity)}
              className="min-h-11 rounded-xl border border-cyan-600/60 bg-cyan-950/50 px-4 text-sm font-bold text-cyan-100 hover:border-cyan-300"
            >
              {quantity.label || labels.colores?.[quantity.color] || quantity.color}
            </button>
          ))}
        </div>
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-10 rounded-xl bg-slate-800 px-4 text-xs font-bold text-slate-200 hover:bg-slate-700"
          >
            {labels.cancel || 'Cancelar'}
          </button>
        </div>
      </div>
    </div>
  );
}

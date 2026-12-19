import { useGame } from '@/context/GameContext';
import { useLanguage } from '@/context/LanguageContext';
import {
  CALL_TO_ARMS_ARTWORK,
  CALL_TO_ARMS_PNJS,
  CALL_TO_ARMS_TITLE,
} from '@/data/callToArms';

export default function CallToArmsPanel({ onRescuePnj }) {
  const { callToArms, addCallToArmsPnj } = useGame();
  const { language, translations } = useLanguage();
  const t = translations.trackerInit || {};

  if (!callToArms?.active) return null;

  const title = t.callToArmsTitle || CALL_TO_ARMS_TITLE[language] || CALL_TO_ARMS_TITLE.es;
  const pnjs = callToArms.pnjs || [];

  return (
    <section
      data-testid="call-to-arms-panel"
      aria-label={title}
      className="relative mb-2 overflow-hidden rounded-xl border border-amber-700/60 bg-slate-950/90 text-amber-50 shadow-md"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-55"
        style={{ backgroundImage: `url(${CALL_TO_ARMS_ARTWORK})` }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/25 via-slate-950/45 to-slate-950/85"
      />

      <div className="relative p-2">
        <h2 className="text-center text-[0.68rem] font-black uppercase tracking-wide text-amber-100">
          {title}
        </h2>

        <div className="mt-2 grid grid-cols-2 gap-2">
          {CALL_TO_ARMS_PNJS.map((pnjData) => {
            const name = pnjData.name?.[language] || pnjData.name?.es || pnjData.id;
            const columnPnjs = pnjs.filter((pnj) => pnj.kind === pnjData.id);
            const addLabel = (t.callToArmsAddPnj || 'Añadir {name}').replace('{name}', name);
            const rescueLabel = pnjData.rescue?.[language]
              || pnjData.rescue?.es
              || `${t.callToArmsRescue || 'Rescatar'} ${name}`;

            return (
              <section
                key={pnjData.id}
                data-testid={`call-to-arms-column-${pnjData.id}`}
                className="rounded-lg border border-amber-700/50 bg-slate-950/70 p-1.5 backdrop-blur-[1px]"
              >
                <header className="flex items-center justify-between gap-1">
                  <img
                    src={pnjData.icon}
                    alt={name}
                    title={name}
                    className="h-8 w-8 rounded-md object-cover ring-1 ring-amber-500/50"
                  />
                  <button
                    type="button"
                    data-testid={`call-to-arms-add-${pnjData.id}`}
                    onClick={() => addCallToArmsPnj(pnjData.id)}
                    aria-label={addLabel}
                    title={addLabel}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-amber-500/60 bg-amber-800 text-base font-black text-white transition hover:bg-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                  >
                    +
                  </button>
                </header>

                <p className="mt-1 text-center text-[0.58rem] font-semibold leading-tight text-amber-100">
                  {name}
                </p>

                <div className="mt-1.5 flex flex-col items-stretch gap-1">
                  {columnPnjs.length === 0 ? (
                    <p className="py-1 text-center text-[0.55rem] text-amber-200/60">
                      {t.callToArmsEmpty || 'Sin PNJ'}
                    </p>
                  ) : columnPnjs.map((pnj) => (
                    <div
                      key={pnj.id}
                      data-testid={`call-to-arms-pnj-${pnjData.id}`}
                      data-pnj-kind={pnj.kind}
                      className="flex flex-col items-center gap-1 rounded-md border border-amber-800/50 bg-slate-950/60 p-1"
                    >
                      <img
                        src={pnjData.icon}
                        alt={name}
                        title={name}
                        className="h-9 w-9 rounded object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => onRescuePnj?.(pnj)}
                        aria-label={rescueLabel}
                        title={rescueLabel}
                        className="min-h-6 w-full rounded bg-amber-700 px-1 py-0.5 text-[0.55rem] font-bold text-white transition hover:bg-amber-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                      >
                        {t.callToArmsRescue || 'Rescatar'}
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </section>
  );
}

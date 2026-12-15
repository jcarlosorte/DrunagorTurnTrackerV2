import { useGame } from '@/context/GameContext';
import { useLanguage } from '@/context/LanguageContext';
import { getGilGarothPnj } from '@/data/gilGaroth';
import genNaranja from '@/assets/assets_logo/generacion-naranja.png';
import genVerde from '@/assets/assets_logo/generacion-verde.png';
import genAzul from '@/assets/assets_logo/generacion-azul.png';
import genRojo from '@/assets/assets_logo/generacion.png';
import genGris from '@/assets/assets_logo/generacion-gris.png';

export const GENERATION_IMAGES = {
  naranja: genNaranja,
  verde: genVerde,
  azul: genAzul,
  rojo: genRojo,
  gris: genGris,
};

export const GENERATION_COLORS = ['naranja', 'verde', 'azul', 'rojo', 'gris'];

export default function GenerationPointsBar({ onRescuePnj }) {
  const { generationPoints, removeGenerationPoint, gilGaroth } = useGame();
  const { translations, language } = useLanguage();
  const t = translations.trackerInit || {};
  const pnjs = gilGaroth?.pnjs || [];
  if (!generationPoints.length && !pnjs.length) return null;

  const pointsByColor = new Map();
  generationPoints.forEach((point) => {
    if (!pointsByColor.has(point.color)) pointsByColor.set(point.color, []);
    pointsByColor.get(point.color).push(point);
  });
  pnjs.forEach((pnj) => {
    if (!pointsByColor.has(pnj.color)) pointsByColor.set(pnj.color, []);
  });

  return (
    <div data-testid="generation-points-panel" className="mb-2 rounded-xl border border-cyan-700/60 bg-cyan-950/30 px-2 py-1.5 text-center text-cyan-100">
      <span className="block text-center text-[0.65rem] font-black uppercase tracking-wide">
        {t.generationPoints || 'Fichas de Generación'}
      </span>
      <div data-testid="generation-points-groups" className="mt-1 flex flex-wrap items-start justify-center gap-2">
        {[...pointsByColor.entries()].map(([color, points]) => {
          const colorPnjs = pnjs.filter((pnj) => pnj.color === color);
          return (
            <div
              key={color}
              data-testid={`generation-group-${color}`}
              className="flex flex-col items-center gap-1"
            >
              <div className="flex items-center gap-1">
                {points.map((point) => (
                  <button
                    key={point.id}
                    type="button"
                    onClick={() => removeGenerationPoint(point.id)}
                    title={`${t.remove || 'Quitar'} ${t.colores?.[point.color] || point.color}`}
                    aria-label={`${t.remove || 'Quitar'} ${t.colores?.[point.color] || point.color}`}
                    className="flex items-center gap-1 rounded-full border border-cyan-700/60 bg-slate-950/60 p-1 text-[0.65rem] text-cyan-100 hover:border-red-400"
                  >
                    <img src={GENERATION_IMAGES[point.color]} alt="" className="h-6 w-6 rounded-full" />
                  </button>
                ))}
                {points.length === 0 && (
                  <span className="rounded-full border border-cyan-800/60 bg-slate-950/50 px-1.5 py-0.5 text-[0.6rem] text-cyan-200/80">
                    {t.colores?.[color] || color}
                  </span>
                )}
              </div>
              {colorPnjs.length > 0 && (
                <div className="flex flex-col items-center gap-1">
                  {colorPnjs.map((pnj) => {
                    const pnjData = getGilGarothPnj(pnj.kind);
                    if (!pnjData) return null;
                    const rescueLabel = pnjData.rescue?.[language] || pnjData.rescue?.es || (t.gilGarothRescue || 'Rescatar');
                    return (
                      <div
                        key={pnj.id}
                        data-testid="gil-garoth-pnj"
                        data-pnj-kind={pnj.kind}
                        className="flex flex-col items-center gap-0.5 rounded-lg border border-amber-700/60 bg-slate-950/60 p-1"
                      >
                        <img
                          src={pnjData.icon}
                          alt={pnjData.name?.[language] || pnjData.name?.es || pnj.kind}
                          title={pnjData.name?.[language] || pnjData.name?.es || pnj.kind}
                          className="h-7 w-7 rounded-md object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => onRescuePnj?.(pnj)}
                          aria-label={rescueLabel}
                          className="min-h-6 rounded-md bg-amber-700 px-1.5 text-[0.55rem] font-bold text-white hover:bg-amber-600"
                        >
                          {t.gilGarothRescue || 'Rescatar'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

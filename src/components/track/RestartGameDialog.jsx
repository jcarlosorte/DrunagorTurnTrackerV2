import { useEffect, useState } from 'react';
import { GiDeathSkull } from 'react-icons/gi';
import ConfirmDialog from '@/components/ConfirmDialog';
import { useLanguage } from '@/context/LanguageContext';

/**
 * Reinicio de partida por capas.
 *
 * Turno e historial se reinician siempre. El resto se agrupa para que el
 * diálogo no acumule demasiadas opciones.
 */
export default function RestartGameDialog({ open, onClose, onConfirm }) {
  const { translations } = useLanguage();
  const t = translations.trackerInit || {};
  const [runas, setRunas] = useState(true);
  const [heroes, setHeroes] = useState(false);
  const [enemies, setEnemies] = useState(true);
  const [events, setEvents] = useState(true);
  const [effects, setEffects] = useState(false);
  const [confirmAll, setConfirmAll] = useState(false);

  useEffect(() => {
    if (open) {
      setRunas(true);
      setHeroes(false);
      setEnemies(true);
      setEvents(true);
      setEffects(false);
      setConfirmAll(false);
    }
  }, [open]);

  return (
    <>
      <ConfirmDialog
        open={open && !confirmAll}
        title={t.restartTitle || 'Reiniciar partida'}
        description={t.restartDescription || 'Se reiniciarán el turno y el historial. Elige qué más quieres reiniciar.'}
        confirmLabel={t.restartAction || 'Reiniciar partida'}
        cancelLabel={translations.trackerSelect?.cancel || 'Cancelar'}
        onCancel={onClose}
        onConfirm={() => onConfirm({ runas, heroes, enemies, events, effects })}
      >
        <div className="space-y-2">
        <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-700 bg-slate-800/60 p-2 text-sm">
          <input
            type="checkbox"
            checked={runas}
            onChange={(event) => setRunas(event.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-amber-400"
          />
          <span>
            <span className="block font-semibold text-slate-100">{t.restartRunes || 'Reiniciar runas'}</span>
            <span className="block text-xs text-slate-400">
              {t.restartRunesHint || 'Cartas, fichas, pilas, nodos y mecánicas activas.'}
            </span>
          </span>
        </label>

        <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-700 bg-slate-800/60 p-2 text-sm">
          <input
            type="checkbox"
            checked={heroes}
            onChange={(event) => setHeroes(event.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-rose-400"
          />
          <span>
            <span className="block font-semibold text-slate-100">{t.restartHeroesGroup || 'Héroes, compañeros, mascotas y seguidores'}</span>
            <span className="block text-xs text-slate-400">
              {t.restartHeroesGroupHint || 'Vida al máximo, sin estados ni recursos y cubos recobrados para todo el grupo.'}
            </span>
          </span>
        </label>

        <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-700 bg-slate-800/60 p-2 text-sm">
          <input
            type="checkbox"
            checked={enemies}
            onChange={(event) => setEnemies(event.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-sky-400"
          />
          <span>
            <span className="block font-semibold text-slate-100">{t.restartEnemies || 'Reiniciar enemigos'}</span>
            <span className="block text-xs text-slate-400">
              {t.restartEnemiesHint || 'Elimina enemigos, cartas de ataque y el monstruo de escenario.'}
            </span>
          </span>
        </label>

        <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-700 bg-slate-800/60 p-2 text-sm">
          <input
            type="checkbox"
            checked={events}
            onChange={(event) => setEvents(event.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-fuchsia-400"
          />
          <span>
            <span className="block font-semibold text-slate-100">{t.restartEventsGroup || 'Mecánicas Especiales'}</span>
            <span className="block text-xs text-slate-400">
              {t.restartEventsGroupHint || 'Sorpresas, mazos de escenario, cañones, Visión Clara y aldeanos en apuros.'}
            </span>
          </span>
        </label>

        <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-teal-800/70 bg-teal-950/30 p-2 text-sm">
          <input
            type="checkbox"
            checked={effects}
            onChange={(event) => setEffects(event.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-teal-400"
          />
          <span>
            <span className="block font-semibold text-teal-100">{t.restartEffectsGroup || 'Auras, consecuencias y estados'}</span>
            <span className="block text-xs text-teal-200/70">
              {t.restartEffectsGroupHint || 'Elimina todos los efectos de héroe y los compartidos del grupo.'}
            </span>
          </span>
        </label>
          <div className="mt-4 rounded-xl border border-red-700/70 bg-gradient-to-br from-red-950/80 via-slate-900 to-red-950/60 p-3 shadow-[0_0_24px_rgba(220,38,38,0.16)]">
            <div className="flex items-start gap-2">
              <GiDeathSkull className="mt-0.5 h-7 w-7 shrink-0 text-red-400" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-sm font-black uppercase tracking-wide text-red-100">
                  {t.restartAllTitle || 'Reiniciar TODO'}
                </p>
                <p className="mt-1 text-[0.7rem] leading-5 text-red-200/80">
                  {t.restartAllHint || 'Runas, héroes, enemigos, eventos y efectos. No se puede deshacer.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              data-testid="restart-all"
              onClick={() => setConfirmAll(true)}
              className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-red-400/70 bg-gradient-to-r from-red-700 via-red-600 to-red-700 px-4 py-2 text-sm font-black uppercase tracking-wide text-white shadow-lg shadow-red-950/50 transition hover:from-red-600 hover:via-red-500 hover:to-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-200"
            >
              <GiDeathSkull className="h-5 w-5" aria-hidden="true" />
              {t.restartAllAction || 'Reiniciar TODO'}
            </button>
          </div>
        </div>
      </ConfirmDialog>

      <ConfirmDialog
        open={open && confirmAll}
        title={t.restartAllConfirmTitle || '¿Reiniciar absolutamente todo?'}
        description={t.restartAllConfirmDescription || 'Se eliminarán runas, enemigos, eventos, efectos y el progreso de los héroes. La campaña y los héroes elegidos se conservan. Esta acción no se puede deshacer.'}
        confirmLabel={t.restartAllConfirmAction || 'Sí, reiniciar TODO'}
        cancelLabel={t.restartAllCancel || 'Volver'}
        tone="danger"
        onCancel={() => setConfirmAll(false)}
        onConfirm={() => onConfirm({ runas: true, heroes: true, enemies: true, events: true, effects: true })}
      />
    </>
  );
}

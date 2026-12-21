import { useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { getChangelogEntries } from '@/data/changelog';

/** Modal con el registro de los cambios importantes de la aplicación. */
export default function ChangelogModal({ open, onClose }) {
  const { language, translations } = useLanguage();
  const labels = translations.home?.changelog || {};
  const entries = getChangelogEntries(language);

  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4"
      data-testid="changelog-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="changelog-modal-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-950 shadow-2xl">
        <header className="flex items-start justify-between gap-4 border-b border-slate-800 bg-slate-950/95 px-5 py-4">
          <div>
            <h2 id="changelog-modal-title" className="text-lg font-bold text-slate-100">
              {labels.title || 'Registro de cambios'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              {labels.subtitle || ''}
            </p>
          </div>
          <button
            type="button"
            data-testid="changelog-close"
            onClick={onClose}
            aria-label={labels.close || 'Cerrar'}
            title={labels.close || 'Cerrar'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-300 transition hover:border-slate-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
          >
            <span aria-hidden="true" className="text-lg leading-none">×</span>
          </button>
        </header>

        <div className="space-y-6 overflow-y-auto px-5 py-4">
          {entries.map((entry) => (
            <article key={entry.version} data-testid={`changelog-entry-${entry.version}`}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-sky-700/70 bg-sky-950/60 px-2 py-0.5 font-mono text-[0.7rem] text-sky-200">
                  v{entry.version}
                </span>
                <h3 className="text-base font-bold text-slate-100">{entry.title}</h3>
              </div>

              <div className="mt-3 space-y-4">
                {entry.groups.map((group) => (
                  <section key={group.heading}>
                    <h4 className="text-xs font-bold uppercase tracking-wide text-slate-300">
                      {group.heading}
                    </h4>
                    <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-400">
                      {group.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

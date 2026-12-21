import { useState } from 'react';
import { FaDiscord, FaGithub, FaInstagram } from 'react-icons/fa';
import { useLanguage } from '@/context/LanguageContext';
import BuildBadge from '@/components/BuildBadge';
import ChangelogModal from '@/components/ChangelogModal';
import fido from '@/assets/assets_logo/darkfidodido.png';

/**
 * Pie de la portada: autoría, enlaces y versión del build.
 *
 * El logo de DaRkFiDoDiDo se sustituirá por el archivo definitivo cuando esté
 * disponible; de momento se representa con una marca CSS (muro + figura).
 */
export default function SiteFooter() {
  const { translations } = useLanguage();
  const home = translations.home || {};
  const [discordCopied, setDiscordCopied] = useState(false);
  const [changelogOpen, setChangelogOpen] = useState(false);

  const copyDiscordUser = () => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText('darkfidodido').then(() => {
      setDiscordCopied(true);
      setTimeout(() => setDiscordCopied(false), 2000);
    }).catch(() => {});
  };

  return (
    <footer className="relative z-10 border-t border-slate-800 bg-slate-950/80 px-4 py-5">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-4 text-slate-400 sm:flex-row sm:justify-between">
        <div className="flex items-center gap-3">
          <img
            src={fido}
            alt="DaRkFiDoDiDo"
            className="h-11 w-12 shrink-0 object-contain"
            loading="lazy"
            decoding="async"
          />
          <span>
            <span className="block text-sm font-black tracking-wide text-slate-100">DaRkFiDoDiDo</span>
            <span className="block text-xs">{home.footerTagline || 'Herramienta no oficial para Crónicas de Drunagor'}</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            data-testid="changelog-open"
            onClick={() => setChangelogOpen(true)}
            className="min-h-9 rounded-full border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-slate-300 transition hover:border-slate-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
          >
            {home.changelog?.button || 'Registro de cambios'}
          </button>
          <BuildBadge alwaysVisible />
          <a
            href="https://github.com/jcarlosorte"
            target="_blank"
            rel="noreferrer noopener"
            aria-label="GitHub de jcarlosorte"
            title="GitHub"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-300 transition hover:border-slate-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
          >
            <FaGithub aria-hidden="true" />
          </a>
          <a
            href="https://www.instagram.com/carl_el_mazmorrero/"
            target="_blank"
            rel="noreferrer noopener"
            aria-label="Instagram de carl_el_mazmorrero"
            title="Instagram"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-300 transition hover:border-slate-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300"
          >
            <FaInstagram aria-hidden="true" />
          </a>
          <a
            href="https://discord.com/"
            target="_blank"
            rel="noreferrer noopener"
            onClick={copyDiscordUser}
            aria-label="Discord: darkfidodido (copia el usuario al pulsar)"
            title={discordCopied ? '¡Usuario copiado!' : 'Discord: darkfidodido'}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-300 transition hover:border-indigo-500 hover:text-indigo-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300"
          >
            <FaDiscord aria-hidden="true" />
          </a>
          <span role="status" className="sr-only">
            {discordCopied ? 'Usuario de Discord copiado: darkfidodido' : ''}
          </span>
        </div>
      </div>
      <ChangelogModal open={changelogOpen} onClose={() => setChangelogOpen(false)} />
    </footer>
  );
}

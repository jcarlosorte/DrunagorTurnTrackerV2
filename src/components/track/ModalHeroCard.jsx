import { useEffect, useId, useMemo, useRef, useState } from 'react';
import useFocusTrap from '@/hooks/useFocusTrap';
import useGlossary from '@/hooks/useGlossary';
import { useRules } from '@/context/RulesContext';
import { useLanguage } from '@/context/LanguageContext';
import { useTracker } from '@/context/TrackerContext';
import { useInitEnemies } from '@/context/InitEnemiesContext';
import { HEROES } from '@/data/heroes';
import { getHeroClass } from '@/data/heroClasses';
import HeroPortrait from '@/components/HeroPortrait';
import CannonShotControl from '@/components/track/CannonShotControl';
import HeroAuraSection from '@/components/track/HeroAuraSection';
import SharedConsequencesPanel from '@/components/track/SharedConsequencesPanel';
import heroBackground from '@/assets/interactions/draconian-altar.avif';
import { getCompanion, getCompanionImage } from '@/data/companions';
import { ESTADOS_ALTERADOS, INMUNIDADES, getHeroStatusCatalog } from '@/data/estadosAlterados';
import {
  ESTADOS_HEROE,
  getHeroEffectName,
  getHeroEffectDescription,
  isLeaderRole,
} from '@/data/heroes/index';
import { useExpansions } from '@/context/ExpansionContext';
import { CUBE_META, MAX_HERO_VIDA, MOD_STATS, SKILLS, DUNGEON_SKILL_COLORS, addAlmacenItem, changeHeroActionCube, changeHeroActionCubeMax, changeHeroCubes, changeHeroVida, changeHeroVidaMax, getEquipmentBonus, getHeroExtras, getHeroExtraId, recobrarCubos, removeAlmacenItem, removeHeroExtra, resetHero, setHeroAura, toggleCapacidadNivel, setCapacidadNombre, setDungeonSkillColor, setEquipmentMod, setHeroEquipment, setHeroSkill, setHeroStat, stepHeroEstadoAlterado, toggleHeroExtra } from '@/utils/heroExtras';
import { normalizeCampRecord } from '@/utils/campRecord';
import { formatClock } from '@/utils/turnTimer';
import ConfirmDialog from '@/components/ConfirmDialog';
import {
  GiCrossedSwords,
  GiShield,
  GiChestArmor,
  GiRing,
  GiSwapBag,
  GiBackpack,
  GiDungeonGate,
  GiWoodenCrate,
  GiHearts,
  GiRun,
  GiSwordWound,
  GiBullseye,
  GiBookCover,
} from 'react-icons/gi';

const EQUIPMENT = [
  { key: 'arma', es: 'Arma', en: 'Weapon', mod: true, icon: GiCrossedSwords },
  { key: 'manoTorpe', es: 'Mano torpe', en: 'Off hand', icon: GiShield },
  { key: 'armadura', es: 'Armadura', en: 'Armor', icon: GiChestArmor },
  { key: 'amuleto', es: 'Amuleto', en: 'Amulet', mod: true, icon: GiRing },
  { key: 'bolsa1', es: 'Objeto de bolsa 1', en: 'Bag item 1', icon: GiSwapBag },
  { key: 'bolsa2', es: 'Objeto de bolsa 2', en: 'Bag item 2', icon: GiBackpack },
];

const CUBE_COLOR_BY_KEY = Object.fromEntries(CUBE_META.map((cube) => [cube.key, cube.color]));

/** Habilidad que vive dentro de cada cubo de acción. */
const SKILL_BY_CUBE = {
  amarillo: SKILLS.find((skill) => skill.key === 'melee'),
  rojo: SKILLS.find((skill) => skill.key === 'ranged'),
  verde: SKILLS.find((skill) => skill.key === 'agility'),
  azul: SKILLS.find((skill) => skill.key === 'wisdom'),
};

const GROUPS = [
  { key: 'estados', label: { es: 'Estados', en: 'Conditions' }, catalogue: ESTADOS_HEROE },
];

const ACTION_CUBES = CUBE_META.filter((cube) => !['trauma', 'maldicion'].includes(cube.key));
const CONDITION_CUBES = CUBE_META.filter((cube) => ['trauma', 'maldicion'].includes(cube.key));


const SOURCE_LABELS = {
  core: 'Adv.',
  desert: 'DH',
  undead_dragon: 'UD',
  shadow_world: 'SW',
  luccanor: 'LU',
};

const STAT_LABELS = {
  movimiento: { es: 'Movimiento', en: 'Movement' },
  ataque: { es: 'Ataque', en: 'Attack' },
  vida: { es: 'Vida', en: 'Life' },
};

export default function ModalHeroCard({ heroId, role, onClose, onChanged, onOpenCompanion, onCannonShotEndRound }) {
  const { language, translations } = useLanguage();
  const { trackerData, setTrackerData } = useTracker();
  const { placedEnemies } = useInitEnemies();
  const { mainBox } = useExpansions();
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const titleId = useId();
  const [extras, setExtras] = useState(() => getHeroExtras(heroId));
  const [picker, setPicker] = useState(null);
  const [recobrado, setRecobrado] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [almacenInput, setAlmacenInput] = useState('');
  const [dungeonPicker, setDungeonPicker] = useState(0);

  const campaign = mainBox || 'core';
  const campRecord = normalizeCampRecord(trackerData.campRecord);
  const heroEffectGroups = GROUPS.map((group) => ({
    ...group,
    catalogue: group.catalogue.filter((item) => (item.campaign || 'core') === campaign),
  }));

  useFocusTrap(dialogRef, true);

  const heroCompanions = useMemo(() => (
    (trackerData.companions || [])
      .filter((entry) => entry.heroId === heroId)
      .sort((a, b) => (a.order || 0) - (b.order || 0))
  ), [trackerData.companions, heroId]);

  const removeCompanion = (uid) => {
    setTrackerData((prev) => ({
      ...prev,
      companions: (prev.companions || []).filter((entry) => entry.uid !== uid),
    }));
  };

  const updateCampRecord = (nextRecord) => {
    setTrackerData((prev) => ({
      ...prev,
      campRecord: normalizeCampRecord(nextRecord),
    }));
  };

  const hero = useMemo(() => HEROES.find((item) => item.id === heroId), [heroId]);
  const heroName = translations.heroes?.[heroId] || heroId;
  const leaderEntry = (trackerData.placedHeroes || []).find((entry) => isLeaderRole(entry.role));
  const leaderName = leaderEntry
    ? (translations.heroes?.[leaderEntry.id] || leaderEntry.id)
    : '';
  const classColor = getHeroClass(heroId)?.color || '#9f1239';
  const roleName = translations.roles?.[role] || role || '';
  const profession = hero?.profession
    ? (translations.heroes?.profession?.[hero.profession] || hero.profession)
    : '';
  const t = translations.heroes || {};
  const glossary = useGlossary();
  const { rulesVersion } = useRules();

  useEffect(() => {
    closeRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const apply = (next) => {
    setExtras({ ...extras, ...next });
    onChanged?.();
  };

  const handleAddAlmacen = () => {
    if (!almacenInput.trim()) return;
    apply(addAlmacenItem(heroId, almacenInput));
    setAlmacenInput('');
  };

  const getDungeonColor = (level) => (
    extras.habilidades?.dungeon?.colors?.[level - 1]
    || extras.habilidades?.dungeon?.color
    || 'amarillo'
  );

  const chooseDungeonColor = (color, level) => {
    const withColor = setDungeonSkillColor(heroId, color, level);
    const currentLevel = withColor.habilidades?.dungeon?.nivel || 0;
    const next = currentLevel >= level ? withColor : setHeroSkill(heroId, 'dungeon', level);
    apply(next);
    setDungeonPicker(0);
  };

  const movement = (hero?.baseMove ?? 0) + getEquipmentBonus(extras, 'movimiento');
  const attack = getEquipmentBonus(extras, 'ataque');
  const lifeBonus = getEquipmentBonus(extras, 'vida');
  const vidaMaxTotal = Math.min(MAX_HERO_VIDA, extras.vidaMax + lifeBonus);

  // Iconos de estado alterado (quemadura, veneno, escudo…), igual que en enemigos.
  const estadosActivos = (extras.estadosAlterados || []).filter((estado) => estado.count > 0);
  const estadosAlteradosDisponibles = getHeroStatusCatalog(heroId, rulesVersion)
    .filter((estado) => {
      const soulBossOnly = ['SEMILLA_DEL_CAOS', 'LAZO_DE_ALMA'].includes(estado.id);
      if (!soulBossOnly) return true;
      const alreadyActive = (extras.estadosAlterados || []).some((item) => item.id === estado.id && (item.count || 0) > 0);
      return alreadyActive || placedEnemies.some((entry) => entry.enemy?.id === 'soul_harvester_boss');
    });
  const countAlterado = (id) => (extras.estadosAlterados || []).find((item) => item.id === id)?.count || 0;
  // Inmunidades: solo si los datos del héroe las definen.
  const inmunidades = Array.isArray(hero?.inmunidad) ? hero.inmunidad : [];

  return (
    <>
    <div className="layer-modal fixed inset-0 flex items-center justify-center bg-black/70 p-4" role="presentation">
      <div
        role="dialog"
        ref={dialogRef}
        aria-modal="true"
        aria-labelledby={titleId}
        className="modal-enter relative flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border-2 bg-slate-900 text-slate-100 shadow-2xl"
        style={{ borderColor: classColor }}
      >
        <div
          className="h-1.5 w-full shrink-0"
          style={{ background: `linear-gradient(90deg, ${classColor}, ${classColor}aa, ${classColor})` }}
          aria-hidden="true"
        />

        <header
          className="shrink-0 border-b border-slate-700 px-3 py-2.5"
          style={{
            backgroundImage: `linear-gradient(110deg, ${classColor}cc, rgba(15, 23, 42, 0.78)), url(${heroBackground})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className="flex items-center gap-3">
            {hero?.image && (
              <div className="relative shrink-0">
                <HeroPortrait
                  heroId={heroId}
                  fallback={hero.image}
                  alt=""
                  className="h-24 w-24 rounded-xl border-2"
                  style={{ borderColor: classColor }}
                />
                <CannonShotControl
                  labels={translations.trackerInit || {}}
                  onEndRound={onCannonShotEndRound}
                  className="absolute -bottom-1 -right-1 z-30"
                />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <h2 id={titleId} className="truncate text-xl font-bold text-white">{heroName}</h2>
              <p className="truncate text-xs text-slate-200">{roleName || profession || 'Héroe'}</p>
              <div className="mt-1 flex flex-wrap items-center gap-1 text-[0.65rem]">
                {profession && (
                  <span
                    className="rounded-full px-2 py-0.5 font-semibold uppercase tracking-wide text-white"
                    style={{ backgroundColor: classColor }}
                  >
                    {profession}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Iconos de estado activos: hasta 6, con su contador */}
          {estadosActivos.length > 0 && (
            <div className="mt-2 flex flex-wrap items-center gap-1">
              {estadosActivos.slice(0, 6).map((estado) => {
                const meta = ESTADOS_ALTERADOS.find((item) => item.id === estado.id);
                if (!meta) return null;
                return (
                  <span
                    key={estado.id}
                    className="relative flex h-6 w-6 items-center justify-center rounded-full border border-slate-600 bg-slate-950/70"
                    title={`${meta.texto} ×${estado.count}`}
                  >
                    <img src={meta.imagen} alt="" className="h-4 w-4" />
                    <span className="absolute -right-1 -top-1 rounded-full bg-red-600 px-1 text-[0.5rem] font-bold leading-tight text-white">
                      {estado.count}
                    </span>
                  </span>
                );
              })}
              {estadosActivos.length > 6 && (
                <span className="text-[0.6rem] text-slate-400">+{estadosActivos.length - 6}</span>
              )}
            </div>
          )}
        </header>

        {/* Resumen en fila: vida, ataque, movimiento e impacto */}
        <div className="grid grid-cols-2 gap-1.5 border-b border-slate-700 bg-slate-950/70 px-3 py-2 sm:grid-cols-4" data-testid="hero-summary">
          {[
            { key: 'vida', label: t.life || 'Vida', value: `${extras.vida}/${vidaMaxTotal}`, icon: GiHearts, tone: 'text-red-300' },
            { key: 'ataque', label: t.attack || 'Ataque', value: attack, icon: GiSwordWound, tone: 'text-rose-300' },
            { key: 'movimiento', label: t.movement || 'Movimiento', value: movement, icon: GiRun, tone: 'text-emerald-300' },
            { key: 'impacto', label: t.impact || 'Impactar', value: extras.impactoMod > 0 ? `+${extras.impactoMod}` : extras.impactoMod, icon: GiBullseye, tone: 'text-amber-300' },
          ].map((stat) => (
            <div
              key={stat.key}
              className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/70 px-2 py-1.5"
            >
              <stat.icon size={18} className={stat.tone} aria-hidden="true" />
              <span className="min-w-0">
                <span className="block truncate text-[0.6rem] uppercase tracking-wide text-slate-400">{stat.label}</span>
                <span className="block text-sm font-bold tabular-nums text-white">{stat.value}</span>
              </span>
            </div>
          ))}
        </div>

        <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto px-3 py-3">
          {/* Estados alterados: iconos sobre la tarjeta, igual que en enemigos */}
          <section className="rounded-xl border border-slate-700 bg-slate-950/60 p-2">
            <p className="mb-1.5 text-[0.7rem] font-bold uppercase tracking-wide text-slate-300">
              {t.conditions || 'Estados alterados'}
            </p>
            <div className="flex flex-wrap items-stretch justify-center gap-1">
              {estadosAlteradosDisponibles.map((estadoConfig) => {
                const count = countAlterado(estadoConfig.id);
                const maxCount = estadoConfig.max || 1;
                const nombre = translations.estadosAlterados?.[estadoConfig.texto] || estadoConfig.texto;
                // Las claves con _I son inmunidades, no estados alterados.
                const descriptionKey = estadoConfig.id.replace(/_I$/, '');
                const descripcion = glossary.descriptions?.[descriptionKey] || '';
                return (
                  <div
                    key={estadoConfig.id}
                    className="flex min-w-[2.1rem] max-w-[3.5rem] flex-1 basis-0 flex-col items-center rounded-lg border border-slate-700 bg-slate-800/70 py-0.5"
                    title={`${nombre} ×${count}${descripcion ? `\n${descripcion}` : ''}`}
                  >
                    <button
                      type="button"
                      onClick={() => apply(stepHeroEstadoAlterado(heroId, estadoConfig.id, +1, rulesVersion))}
                      disabled={maxCount === 1 && count >= maxCount}
                      aria-label={`${nombre}: +1`}
                      className="flex h-5 w-8 items-center justify-center rounded bg-emerald-700 text-xs font-bold leading-none text-white hover:bg-emerald-600 disabled:opacity-40"
                    >
                      +
                    </button>
                    <img src={estadoConfig.imagen} alt={nombre} className="my-0.5 h-5 w-5" loading="lazy" decoding="async" />
                    <span className="text-[0.6rem] font-bold leading-none text-white">{count}</span>
                    <button
                      type="button"
                      onClick={() => apply(stepHeroEstadoAlterado(heroId, estadoConfig.id, -1, rulesVersion))}
                      disabled={count <= 0}
                      aria-label={`${nombre}: −1`}
                      className="mt-0.5 flex h-5 w-8 items-center justify-center rounded state-btn-remove text-xs font-bold leading-none text-white disabled:opacity-40"
                    >
                      −
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Inmunidades: solo si el héroe las declara */}
            {inmunidades.length > 0 && (
              <div className="mt-2 border-t border-slate-700 pt-1.5">
                <p className="mb-1 text-[0.65rem] font-bold uppercase tracking-wide text-slate-400">
                  {t.immunities || 'Inmunidades'}
                </p>
                <div className="flex flex-wrap gap-1">
                  {inmunidades.map((clave) => {
                    const meta = INMUNIDADES.find((item) => item.id === clave);
                    return (
                      <span
                        key={clave}
                        title={glossary.descriptions?.[clave] || clave}
                        className="inline-flex items-center gap-1 rounded-full border border-slate-600 bg-slate-800 px-1.5 py-0.5 text-[0.6rem] text-slate-200"
                      >
                        {meta?.imagen && <img src={meta.imagen} alt="" className="h-3.5 w-3.5" loading="lazy" decoding="async" />}
                        {glossary.labels?.[clave] || clave}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* Vida: máximo a los lados de la barra, actual en botones ±5 */}
          <section
            data-testid="hero-life-section"
            className="rounded-xl border border-red-900/60 bg-red-950/40 p-2"
            aria-label={t.lifeTitle || 'Vida'}
          >
            <div className="mb-1 flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-red-200">
              <span>{t.lifeTitle || 'Vida'}</span>
              <span className="tabular-nums text-base text-white">{extras.vida} / {vidaMaxTotal}</span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => apply(changeHeroVidaMax(heroId, -1))}
                title={t.maxLife || 'Vida máxima'}
                aria-label={`${t.maxLife || 'Vida máxima'}: −1`}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-700 text-sm font-bold text-white hover:bg-slate-600"
              >
                −
              </button>

              <div className="h-4 flex-1 overflow-hidden rounded-full bg-red-950">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-red-600 to-red-400 transition-[width] duration-300"
                  style={{ width: `${Math.max(0, Math.min(100, (extras.vida / Math.max(vidaMaxTotal, 1)) * 100))}%` }}
                />
              </div>

              <button
                type="button"
                onClick={() => apply(changeHeroVidaMax(heroId, 1))}
                title={t.maxLife || 'Vida máxima'}
                aria-label={`${t.maxLife || 'Vida máxima'}: +1`}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-700 text-sm font-bold text-white hover:bg-slate-600"
              >
                +
              </button>
            </div>

            <div className="mt-1.5 grid grid-cols-4 gap-1.5">
              {[-5, -1, 1, 5].map((delta) => (
                <button
                  key={delta}
                  type="button"
                  onClick={() => apply(changeHeroVida(heroId, delta, vidaMaxTotal))}
                  className={`min-h-9 rounded-lg border text-sm font-bold transition ${
                    delta < 0
                      ? 'border-red-800 bg-red-900/70 text-red-100 hover:bg-red-800'
                      : 'border-emerald-800 bg-emerald-900/70 text-emerald-100 hover:bg-emerald-800'
                  }`}
                >
                  {delta > 0 ? `+${delta}` : delta}
                </button>
              ))}
            </div>
            {lifeBonus !== 0 && (
              <p className="mt-1 text-[0.6rem] text-slate-400">
                {t.base || 'Base'} {extras.vidaMax} {lifeBonus > 0 ? '+' : '−'} {Math.abs(lifeBonus)}
              </p>
            )}
          </section>

          {/* Diario de Campaña: todo lo que sigue a la vida, agrupado visualmente */}
          <section
            data-testid="hero-campaign-log"
            aria-labelledby="hero-campaign-log-title"
            className="rounded-2xl border border-emerald-900/50 bg-gradient-to-b from-emerald-950/30 via-slate-950/25 to-slate-950/40 p-2"
          >
            <div className="mb-2 flex items-center gap-2 border-b border-emerald-900/40 pb-1.5">
              <GiBookCover className="text-base text-emerald-300" aria-hidden="true" />
              <h3
                id="hero-campaign-log-title"
                className="text-[0.7rem] font-bold uppercase tracking-wide text-emerald-200"
              >
                {t.campaignLog || 'Diario de Campaña'}
              </h3>
            </div>

            <div className="space-y-2.5">
          {/* Cubos: acción a la izquierda, trauma/maldición a la derecha */}
          <section className="grid grid-cols-1 gap-2 sm:grid-cols-[1.6fr_1fr]">
            <div className="rounded-xl border border-slate-700 bg-slate-950/60 p-2">
              <div className="mb-1.5 flex items-center justify-between">
                <p className="text-[0.7rem] font-bold uppercase tracking-wide text-slate-300">
                  {t.actionCubes || 'Cubos de acción'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    apply(recobrarCubos(heroId));
                    setRecobrado(true);
                  }}
                  className="min-h-7 rounded-lg bg-emerald-700 px-2 text-[0.7rem] font-semibold text-white hover:bg-emerald-600"
                >
                  ↺ {t.recover || 'Recobrar'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {ACTION_CUBES.map((cube) => {
                  const value = extras.cubos?.[cube.key] || 0;
                  const max = extras.cubosMax?.[cube.key] ?? 0;
                  return (
                    <div
                      key={cube.key}
                      className="flex flex-col items-center gap-0.5 rounded-lg border border-slate-700 bg-slate-800/70 px-1 py-1"
                      title={cube.label[language] || cube.label.es}
                    >
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => apply(changeHeroActionCube(heroId, cube.key, -1))}
                          disabled={value <= 0}
                          aria-label={`${cube.label.es}: −1`}
                          className="flex h-8 w-7 items-center justify-center rounded bg-slate-700 text-sm text-white hover:bg-slate-600 disabled:opacity-40"
                        >
                          −
                        </button>
                        <span
                          aria-hidden="true"
                          className="flex h-8 w-8 items-center justify-center rounded text-sm font-bold"
                          style={{
                            backgroundColor: cube.color,
                            color: cube.key === 'azul' ? '#fff' : '#0f172a',
                          }}
                        >
                          {value}
                        </span>
                        <button
                          type="button"
                          onClick={() => apply(changeHeroActionCube(heroId, cube.key, 1))}
                          disabled={value >= max}
                          aria-label={`${cube.label.es}: +1`}
                          className="flex h-8 w-7 items-center justify-center rounded bg-slate-700 text-sm text-white hover:bg-slate-600 disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>

                      {/* Máximo alterable del color */}
                      <div className="flex items-center gap-0.5 text-[0.6rem] text-slate-400">
                        <button
                          type="button"
                          onClick={() => apply(changeHeroActionCubeMax(heroId, cube.key, -1))}
                          disabled={max <= 0}
                          aria-label={`${cube.label.es}: ${t.maxCubes || 'máximo'} −1`}
                          className="flex h-4 w-4 items-center justify-center rounded bg-slate-700 leading-none text-white hover:bg-slate-600 disabled:opacity-40"
                        >
                          −
                        </button>
                        <span data-testid="cube-max" className="min-w-3 text-center tabular-nums">{max}</span>
                        <button
                          type="button"
                          onClick={() => apply(changeHeroActionCubeMax(heroId, cube.key, 1))}
                          aria-label={`${cube.label.es}: ${t.maxCubes || 'máximo'} +1`}
                          className="flex h-4 w-4 items-center justify-center rounded bg-slate-700 leading-none text-white hover:bg-slate-600"
                        >
                          +
                        </button>
                      </div>

                      <span className="max-w-[4.5rem] truncate text-[0.55rem] uppercase tracking-wide text-slate-400">
                        {(cube.label[language] || cube.label.es).split(' · ')[0]}
                      </span>

                      {SKILL_BY_CUBE[cube.key] && (() => {
                        const skill = SKILL_BY_CUBE[cube.key];
                        const current = extras.habilidades?.[skill.key] || 0;
                        return (
                          <div className="mt-1 flex w-full justify-center gap-2 border-t border-slate-700/70 pt-1">
                            {[1, 2].map((level) => {
                              const active = current >= level;
                              return (
                                <button
                                  key={level}
                                  type="button"
                                  aria-pressed={active}
                                  aria-label={`${skill.label.es} · ${t.level || 'Nivel'} ${level}`}
                                  disabled={level === 2 && current === 0}
                                  onClick={() => apply(setHeroSkill(heroId, skill.key, current === level ? level - 1 : level))}
                                  className={`relative flex h-6 w-6 rotate-45 items-center justify-center rounded-sm border-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 disabled:opacity-30 ${active ? 'border-white' : 'border-slate-500 bg-slate-900'}`}
                                  style={active ? { backgroundColor: CUBE_COLOR_BY_KEY[skill.color] } : undefined}
                                >
                                  <span className="absolute inset-0 flex -rotate-45 items-center justify-center text-[0.5rem] font-bold text-white">{level}</span>
                                </button>
                              );
                            })}
                          </div>
                        );
                      })()}
                    </div>
                  );
                })}
              </div>

              {/* Rol de mazmorra: su cubo se elige al marcar el primer rombo */}
              <div className="mt-1.5 rounded-lg border border-slate-700 bg-slate-800/70 p-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-1 text-[0.65rem] font-semibold text-slate-200">
                    <GiDungeonGate size={13} aria-hidden="true" className="text-rose-300" />
                    {t.dungeonRole || 'Rol de mazmorra'}
                  </p>
                  <div className="flex items-center gap-2">
                    {[1, 2].map((level) => {
                      const current = extras.habilidades?.dungeon?.nivel || 0;
                      const active = current >= level;
                      const color = CUBE_COLOR_BY_KEY[getDungeonColor(level)];
                      return (
                        <button
                          key={level}
                          type="button"
                          aria-pressed={active}
                          aria-label={`${t.dungeonRole || 'Rol de mazmorra'} · ${t.level || 'Nivel'} ${level}`}
                          disabled={level === 2 && current === 0}
                          onClick={() => {
                            if (active) {
                              apply(setHeroSkill(heroId, 'dungeon', current === level ? level - 1 : level));
                              return;
                            }
                            if (level === 2 && current === 0) return;
                            setDungeonPicker(level);
                          }}
                          className={`relative flex h-6 w-6 rotate-45 items-center justify-center rounded-sm border-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 disabled:opacity-30 ${active ? 'border-white' : 'border-slate-500 bg-slate-900'}`}
                          style={active ? { backgroundColor: color } : undefined}
                        >
                          <span className="absolute inset-0 flex -rotate-45 items-center justify-center text-[0.5rem] font-bold text-white">{level}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {dungeonPicker > 0 && (
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-600 bg-slate-900 p-1.5">
                    <span className="text-[0.6rem] text-slate-400">
                      {t.dungeonColor || 'Color del cubo'} · {t.level || 'Nivel'} {dungeonPicker}:
                    </span>
                    {DUNGEON_SKILL_COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        aria-label={`${t.dungeonColor || 'Color del cubo'} ${dungeonPicker}: ${color}`}
                        onClick={() => chooseDungeonColor(color, dungeonPicker)}
                        className="h-5 w-5 rounded-full border border-slate-500 hover:scale-110"
                        style={{ backgroundColor: CUBE_COLOR_BY_KEY[color] }}
                      />
                    ))}
                    <button
                      type="button"
                      onClick={() => setDungeonPicker(0)}
                      aria-label={t.close || 'Cerrar'}
                      className="ml-auto rounded px-1 text-xs text-slate-400 hover:text-white"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>

              {recobrado && (
                <p className="mt-1.5 rounded-lg border border-amber-700/60 bg-amber-950/40 px-2 py-1 text-[0.65rem] leading-snug text-amber-200">
                  ⚠ {t.cursePenaltyWarning || 'No olvides aplicar la penalización de cubos de maldición que indique el escenario.'}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-slate-700 bg-slate-950/60 p-2">
              <p className="mb-1.5 text-[0.7rem] font-bold uppercase tracking-wide text-slate-300">
                {t.conditionCubes || 'Estado'}
              </p>
              <div className="grid grid-cols-1 gap-1.5">
                {CONDITION_CUBES.map((cube) => {
                  const value = extras[cube.key] || 0;
                  return (
                    <div
                      key={cube.key}
                      className="flex items-center justify-between gap-1 rounded-lg border border-slate-700 bg-slate-800/70 px-1 py-0.5"
                      title={cube.label[language] || cube.label.es}
                    >
                      <span className="min-w-0 truncate text-[0.6rem] uppercase tracking-wide text-slate-300">
                        {(cube.label[language] || cube.label.es).split(' · ')[0]}
                      </span>
                      <div className="flex shrink-0 items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => apply(changeHeroCubes(heroId, cube.key, -1))}
                          disabled={value <= 0}
                          aria-label={`${cube.label.es}: −1`}
                          className="flex h-7 w-5 items-center justify-center rounded bg-slate-700 text-sm text-white hover:bg-slate-600 disabled:opacity-40"
                        >
                          −
                        </button>
                        <span
                          aria-hidden="true"
                          className="flex h-7 w-6 items-center justify-center rounded text-xs font-bold"
                          style={{ backgroundColor: cube.color, color: '#fff' }}
                        >
                          {value}
                        </span>
                        <button
                          type="button"
                          onClick={() => apply(changeHeroCubes(heroId, cube.key, 1))}
                          disabled={value >= cube.max}
                          aria-label={`${cube.label.es}: +1`}
                          className="flex h-7 w-5 items-center justify-center rounded bg-slate-700 text-sm text-white hover:bg-slate-600 disabled:opacity-40"
                        >
                          +
                        </button>
                        <span className="w-7 text-right text-[0.55rem] tabular-nums text-slate-500">{value}/{cube.max}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Capacidades de clase: nombre libre y tres rombos; el 2 y el 3 exigen el 1 */}
          <section className="rounded-xl border border-slate-700 bg-slate-950/60 p-2">
            <p className="mb-1.5 text-[0.7rem] font-bold uppercase tracking-wide text-slate-300">
              {t.classAbilities || 'Capacidades de clase'}
            </p>
            <div className="space-y-1.5">
              {[0, 1, 2].map((index) => {
                const capacidad = extras.capacidadesClase?.[index] || { nombre: '', niveles: [false, false, false] };
                return (
                  <div key={index} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={capacidad.nombre}
                      onChange={(event) => apply(setCapacidadNombre(heroId, index, event.target.value))}
                      maxLength={40}
                      placeholder={`${t.abilityName || 'Nombre de la capacidad'} ${index + 1}`}
                      aria-label={`${t.abilityName || 'Nombre de la capacidad'} ${index + 1}`}
                      className="min-h-9 min-w-0 flex-1 rounded-lg border border-slate-600 bg-slate-900 px-2 text-xs text-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
                    />
                    <div className="flex shrink-0 gap-1.5">
                      {[1, 2, 3].map((level) => {
                        const active = Boolean(capacidad.niveles?.[level - 1]);
                        const locked = level > 1 && !capacidad.niveles?.[0];
                        return (
                          <button
                            key={level}
                            type="button"
                            aria-pressed={active}
                            aria-label={`${t.ability || 'Capacidad'} ${index + 1} · ${t.level || 'Nivel'} ${level}`}
                            disabled={locked}
                            onClick={() => apply(toggleCapacidadNivel(heroId, index, level))}
                            className={`relative flex h-6 w-6 rotate-45 items-center justify-center rounded-sm border-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 disabled:opacity-30 ${active ? 'border-amber-200 bg-amber-500' : 'border-slate-500 bg-slate-900'}`}
                          >
                            <span className="absolute inset-0 flex -rotate-45 items-center justify-center text-[0.65rem] leading-none text-slate-950">★</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Compañeros y mascotas del héroe, sin límite de ninguno */}
          <section className="rounded-xl border border-slate-700 bg-slate-950/60 p-2">
            <p className="mb-1.5 flex items-center gap-1 text-[0.7rem] font-bold uppercase tracking-wide text-slate-300">
              {t.companionsTitle || 'Compañeros y mascotas'}
            </p>
            <p className="mb-1.5 text-[0.65rem] text-slate-400">
              {t.companionsFromMenu || 'Se añaden desde el menú Compañeros de la barra superior.'}
            </p>
            {heroCompanions.length === 0 ? (
              <p className="mt-1.5 text-[0.7rem] text-slate-400">{t.companionsEmpty || 'Sin compañeros ni mascotas.'}</p>
            ) : (
              <ul className="mt-1.5 space-y-1">
                {heroCompanions.map((entry) => {
                  const data = getCompanion(entry.id);
                  const image = getCompanionImage(entry.id);
                  const typeLabel = data?.type === 'mascota' ? (t.pet || 'Mascota') : (t.companion || 'Compañero');
                  const stateCount = (entry.estadosAlterados || []).reduce((sum, item) => sum + item.count, 0);
                  return (
                    <li
                      key={entry.uid}
                      className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-2 py-1"
                    >
                      {image && (
                        <img
                          src={image}
                          alt=""
                          className="h-10 w-7 shrink-0 rounded object-cover"
                          loading="lazy"
                          decoding="async"
                        />
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-semibold text-slate-100">{data?.name || entry.id}</span>
                        <span className="block text-[0.6rem] text-slate-400">
                          {typeLabel} · {entry.vida}/{entry.vidaMax} · {stateCount} {t.alteredStatesShort || 'estados'}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenCompanion?.(entry.uid)}
                        className="min-h-7 shrink-0 rounded-lg bg-slate-700 px-2 text-[0.65rem] font-semibold text-white hover:bg-slate-600"
                      >
                        {t.open || 'Abrir'}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeCompanion(entry.uid)}
                        aria-label={`${data?.name || entry.id}: ${t.remove || 'Quitar'}`}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-700 text-xs text-white hover:bg-red-700"
                      >
                        ✕
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Equipo: arma y amuleto llevan su modificador al lado */}
          <section className="rounded-xl border border-slate-700 bg-slate-950/60 p-2">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[0.7rem] font-bold uppercase tracking-wide text-slate-300">{t.equipment || 'Equipo'}</p>
              <label className="flex items-center gap-1 text-[0.65rem] text-slate-400">
                <span className="uppercase tracking-wide">{t.impactModifier || 'Mod. al impactar'}</span>
                <input
                  type="number"
                  value={extras.impactoMod ?? 0}
                  onChange={(event) => apply(setHeroStat(heroId, 'impactoMod', event.target.value))}
                  className="h-8 w-14 rounded-lg border border-slate-600 bg-slate-900 px-1 text-center text-xs text-white"
                />
              </label>
            </div>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {EQUIPMENT.map(({ key, es, en, mod, icon: Icon }) => (
                <div key={key} className="text-[0.65rem] text-slate-400">
                  <span className="mb-0.5 flex items-center gap-1 truncate">
                    <Icon size={12} aria-hidden="true" className="shrink-0 text-rose-300" />
                    {language === 'en' ? en : es}
                  </span>
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      value={extras.equipo?.[key] || ''}
                      onChange={(event) => apply(setHeroEquipment(heroId, key, event.target.value))}
                      maxLength={40}
                      className="min-h-9 min-w-0 flex-1 rounded-lg border border-slate-600 bg-slate-900 px-2 text-xs text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
                    />
                    {mod && (
                      <>
                        <input
                          type="number"
                          value={extras.equipoMods?.[key]?.value ?? 0}
                          onChange={(event) => apply(setEquipmentMod(heroId, key, { value: Number(event.target.value) || 0 }))}
                          aria-label={`${es}: ${t.modifier || 'modificador'}`}
                          className="h-9 w-12 shrink-0 rounded-lg border border-slate-600 bg-slate-900 px-1 text-center text-xs text-white"
                        />
                        {/* El arma siempre modifica el ataque; el amuleto puede elegir. */}
                        {key === 'amuleto' ? (
                          <select
                            value={extras.equipoMods?.[key]?.stat || 'movimiento'}
                            onChange={(event) => apply(setEquipmentMod(heroId, key, { stat: event.target.value }))}
                            aria-label={`${es}: ${t.modifierTarget || 'estadística'}`}
                            className="h-9 shrink-0 rounded-lg border border-slate-600 bg-slate-900 px-1 text-[0.65rem] text-white"
                          >
                            {MOD_STATS.map((stat) => (
                              <option key={stat} value={stat}>
                                {(STAT_LABELS[stat][language] || STAT_LABELS[stat].es)}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="flex h-9 shrink-0 items-center rounded-lg border border-slate-700 bg-slate-900/60 px-1.5 text-[0.6rem] uppercase text-slate-400">
                            {STAT_LABELS.ataque[language] || STAT_LABELS.ataque.es}
                          </span>
                        )}
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Almacén del héroe: objetos manuales del campamento */}
          <section data-testid="hero-storage" className="rounded-xl border border-slate-700 bg-slate-950/60 p-2">
            <p className="mb-1.5 flex items-center gap-1 text-[0.7rem] font-bold uppercase tracking-wide text-slate-300">
              <GiWoodenCrate size={14} aria-hidden="true" />
              {t.storage || 'Almacén'}
            </p>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={almacenInput}
                onChange={(event) => setAlmacenInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    handleAddAlmacen();
                  }
                }}
                maxLength={60}
                placeholder={t.storagePlaceholder || 'Objeto del campamento'}
                aria-label={t.storagePlaceholder || 'Objeto del campamento'}
                className="min-h-9 min-w-0 flex-1 rounded-lg border border-slate-600 bg-slate-900 px-2 text-xs text-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
              />
              <button
                type="button"
                onClick={handleAddAlmacen}
                className="min-h-9 shrink-0 rounded-lg bg-rose-800 px-3 text-xs font-semibold text-white hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
              >
                + {t.add || 'Añadir'}
              </button>
            </div>
            {extras.almacen.length === 0 ? (
              <p className="mt-1.5 text-[0.7rem] text-slate-400">{t.storageEmpty || 'Sin objetos guardados.'}</p>
            ) : (
              <ul className="mt-1.5 space-y-1">
                {extras.almacen.map((item, index) => (
                  <li
                    key={`${item}-${index}`}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-700 bg-slate-800/70 px-2 py-1 text-xs text-slate-200"
                  >
                    <span className="truncate">{item}</span>
                    <button
                      type="button"
                      onClick={() => apply(removeAlmacenItem(heroId, index))}
                      aria-label={`${item}: ${t.remove || 'Quitar'}`}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-slate-700 text-xs text-white hover:bg-red-700"
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Aura única del héroe; las de grupo del líder se muestran en todas las fichas. */}
          <HeroAuraSection
            heroId={heroId}
            role={role}
            language={language}
            t={t}
            extras={extras}
            campaign={campaign}
            placedHeroes={trackerData.placedHeroes || []}
            onSelectAura={(auraId) => apply(setHeroAura(heroId, auraId))}
            onRemoveAura={() => apply(setHeroAura(heroId, null))}
            getHeroName={(id) => translations.heroes?.[id] || id}
          />

          {/* Consecuencias compartidas por todo el grupo. */}
          <SharedConsequencesPanel
            record={campRecord}
            onUpdate={updateCampRecord}
            language={language}
            campaign={campaign}
            leaderName={leaderName}
            t={t}
            testId="hero-consequences"
          />

          {/* Estados del héroe */}
          {heroEffectGroups.map((group) => {
            const added = extras[group.key] || [];
            const addedIds = new Set(added.map((entry) => getHeroExtraId(entry)));
            const available = group.catalogue.filter((item) => !addedIds.has(item.id));
            const hasCatalogue = group.catalogue.length > 0;
            return (
              <section key={group.key} className="rounded-xl border border-slate-700 bg-slate-950/60 p-2">
                <div className="mb-1.5 flex items-center justify-between">
                  <p className="text-[0.7rem] font-bold uppercase tracking-wide text-slate-300">
                    {group.label[language] || group.label.es}
                  </p>
                  <button
                    type="button"
                    onClick={() => setPicker(picker === group.key ? null : group.key)}
                    disabled={!hasCatalogue}
                    className="min-h-7 rounded-lg bg-rose-800 px-2 text-[0.7rem] font-semibold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    + {t.add || 'Añadir'}
                  </button>
                </div>

                {picker === group.key && (
                  <div className="mb-1.5 max-h-44 space-y-1 overflow-y-auto rounded-lg border border-slate-700 bg-slate-900 p-1">
                    {available.length === 0 && (
                      <p className="px-1 py-1 text-[0.7rem] text-slate-400">{t.allAdded || 'Todas añadidas'}</p>
                    )}
                    {available.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          apply(toggleHeroExtra(heroId, group.key, item.id));
                          setPicker(null);
                        }}
                        className="block w-full rounded px-1.5 py-1 text-left text-[0.7rem] text-slate-200 hover:bg-slate-800"
                      >
                        <span className="flex items-center gap-1">
                          <span className="truncate font-semibold">{getHeroEffectName(item.id, language)}</span>
                          <span className="shrink-0 rounded bg-slate-800 px-1 text-[0.55rem] text-slate-400">
                            {SOURCE_LABELS[item.source?.book] || item.source?.book} {item.source?.page}
                          </span>
                        </span>
                        <span className="block truncate text-[0.65rem] text-slate-400">
                          {getHeroEffectDescription(item.id, language)}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {added.length === 0 ? (
                  <p className="px-1 text-[0.7rem] text-slate-400">{t.noneAdded || 'Ninguna añadida.'}</p>
                ) : (
                  <ul className="space-y-1">
                    {added.map((entry) => {
                      const id = getHeroExtraId(entry);
                      const manualName = typeof entry === 'object'
                        ? entry.name?.[language] || entry.name?.es || entry.nombre
                        : null;
                      const label = manualName || getHeroEffectName(id, language);
                      const description = manualName
                        ? ''
                        : getHeroEffectDescription(id, language);
                      return (
                      <li key={id} className="flex items-start gap-1.5 rounded-lg border border-rose-900/60 bg-rose-950/30 px-1.5 py-1">
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[0.7rem] font-semibold text-slate-100">
                            {label}
                          </span>
                          {description && (
                            <span className="block text-[0.65rem] leading-snug text-slate-400">
                              {description}
                            </span>
                          )}
                        </span>
                        <button
                          type="button"
                          onClick={() => apply(removeHeroExtra(heroId, group.key, entry))}
                          aria-label={`${label}: ${t.remove || 'Quitar'}`}
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-slate-700 text-xs text-white hover:bg-red-700"
                        >
                          ✕
                        </button>
                      </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })}

          {/* Tiempo total jugado con este héroe */}
          <section
            className="rounded-xl border border-slate-700 bg-slate-950/60 p-2"
            aria-label={t.totalTime || 'Tiempo total'}
          >
            <div className="flex items-center justify-between">
              <p className="text-[0.7rem] font-bold uppercase tracking-wide text-slate-300">
                {t.totalTime || 'Tiempo total'}
              </p>
              <p
                data-testid="hero-total-time"
                className={`font-mono text-base font-bold tabular-nums ${
                  (extras.tiempoTotal || 0) >= 300 ? 'text-amber-300' : 'text-white'
                }`}
              >
                {formatClock(extras.tiempoTotal)}
              </p>
            </div>
            <p className="mt-0.5 text-[0.6rem] text-slate-500">
              {t.totalTimeHint || 'Suma de todos sus turnos.'}
            </p>
          </section>
            </div>
          </section>
        </div>

        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-slate-700 bg-slate-950/70 px-3 py-2">
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="min-h-9 rounded-lg border border-rose-800/70 bg-rose-950/50 px-3 text-xs font-semibold text-rose-100 hover:bg-rose-900/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
          >
            ↺ {t.resetHero || 'Reiniciar héroe'}
          </button>
          <span className="hidden truncate text-[0.7rem] text-slate-400 sm:inline">{t.managementHint || 'Se guarda con la partida'}</span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="min-h-11 rounded-xl bg-slate-700 px-5 text-sm font-bold text-white hover:bg-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
          >
            {translations.trackerInit?.close || 'Cerrar'}
          </button>
        </footer>
      </div>
    </div>

    <ConfirmDialog
      open={confirmReset}
      title={t.resetHero || 'Reiniciar héroe'}
      description={t.resetHeroConfirm || 'Se quitarán los estados, los estados alterados y el trauma/maldición, y se recobrarán los cubos de acción.'}
      confirmLabel={t.resetHero || 'Reiniciar'}
      cancelLabel={translations.trackerSelect?.cancel || 'Cancelar'}
      onCancel={() => setConfirmReset(false)}
      onConfirm={() => {
        apply(resetHero(heroId));
        setConfirmReset(false);
      }}
    />
    </>
  );
}

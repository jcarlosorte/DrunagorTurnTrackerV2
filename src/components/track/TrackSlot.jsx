import { useLayoutEffect, useRef, useState } from 'react';
import classNames from 'classnames';
import { GiWingedSword, GiAbstract065 } from 'react-icons/gi';
import siegeDeckBack from '@/assets/runes/card-indigo.webp';
import { PALE_DEATH_ARTWORK } from '@/data/paleDeath';
import CommanderCard from '@/components/CommanderCard';
import EnemyCard from '@/components/track/EnemyCard';
import CharacterCard from '@/components/track/CharacterCard';
import CompanionTrackCard from '@/components/track/CompanionTrackCard';
import FollowerCard from '@/components/track/FollowerCard';
import CannonShotControl from '@/components/track/CannonShotControl';
import ResponsiveImage from '@/components/track/ResponsiveImage';
import { isCommanderAttackCardHidden } from '@/utils/unawareMonsters';
import { ENEMY_RING_COLORS } from '@/data/enemyRings';
import { getEnemyTone } from '@/components/track/enemyVisuals';
import { ENEMY_RING_COLORS_BIG } from '@/data/enemyRingsBig';
import { BASE_GAP, cardDistance, compactSlotHeight } from '@/components/track/trackLayout';

/**
 * Una posición del track de iniciativa.
 *
 * Dibuja la etiqueta central (rol o runa), la pila superior y la inferior.
 * Toda la información y las acciones llegan en `deps` para no acoplar el
 * componente al estado global del tracker.
 */
export default function TrackSlot({ index, compact = false, density = 'normal', overlap = 'normal', simplified = false, deps }) {
  const {
    runesColorMap,
    getRuneColorFromIndex,
    COLOR_RUNAS,
    runes,
    tr = {},
    ti = {},
    tea = {},
    ta = {},
    placedHeroes = [],
    placedEnemies = [],
    placedRunes = [],
    rolesOnTop,
    rolesOnBottom,
    currentTurnEntity,
    flippedCards = [],
    currentSlotIndex = -1,
    boardSlotHeight,
    centerOffset,
    bottomOffset,
    onStackExtents,
    getHeroName,
    getHeroProf,
    getHeroExtras,
    getEnemyName,
    getEffectiveStats,
    heroManagementEnabled,
    onRemove,
    openEnemyModal,
    openCommanderAttackModal,
    unawareMonsters,
    onDrawPolymorphCard,
    removeRuneByUUID,
    onSummonWarRevenants,
    onWarriorSummon,
    setSelectedHeroId,
    companions = [],
    onOpenCompanion,
    placedFollowers = [],
    openFollower,
    siegeEvent,
    openSiegeDeck,
    paleDeathEvent,
    openPaleDeathDeck,
    onCannonShotEndRound,
    RuneCard,
    campaign = 'core',
    badgeNamesByHero = {},
    statusLabels = {},
  } = deps;

  const isRune = Object.values(runesColorMap).includes(index);
  const isRuneTextSlot = index === 10;
  const runeColor = getRuneColorFromIndex(index);

  const heroesAbove = placedHeroes.filter((h) => h.position === index && rolesOnTop.includes(h.role));
  const heroesBelow = placedHeroes.filter((h) => h.position === index && rolesOnBottom.includes(h.role));
  // Cada héroe arrastra a sus compañeros: se apilan detrás, en orden de aparición.
  const withCompanions = (heroes) => heroes.flatMap((hero) => [
    hero,
    ...companions
      .filter((entry) => entry.heroId === hero.id)
      .sort((a, b) => (a.order || 0) - (b.order || 0))
      .map((entry) => ({ ...entry, kind: 'companion' })),
  ]);
  const stackAbove = [
    ...withCompanions(heroesAbove),
    ...placedFollowers
      .filter((follower) => follower.position === index && rolesOnBottom.includes(follower.role))
      .map((follower) => ({ ...follower, kind: 'follower' })),
  ];
  const stackBelow = [
    ...withCompanions(heroesBelow),
    ...placedFollowers
      .filter((follower) => follower.position === index && rolesOnTop.includes(follower.role))
      .map((follower) => ({ ...follower, kind: 'follower' })),
  ];
  const enemiesAbove = placedEnemies.filter((e) => e.enemy.position === index && e.enemy.runePosition === 'arriba');
  const enemiesBelow = placedEnemies.filter((e) => e.enemy.position === index && e.enemy.runePosition === 'abajo');
  const runesAbove = placedRunes.filter((r) => r.rune.colorIndex === index && r.rune.posicion === 'arriba');
  const runesBelow = placedRunes.filter((r) => r.rune.colorIndex === index && r.rune.posicion === 'abajo');
  const runesBelowItems = [
    ...runesBelow.map((r) => r.rune),
    ...(isRuneTextSlot && siegeEvent?.active
      ? [{ kind: 'siege', id: 'siege', name: ti.siegeTitle || 'Asedio de Limiternia' }]
      : []),
    ...(isRuneTextSlot && paleDeathEvent?.active
      ? [{ kind: 'paleDeath', id: 'pale_death', name: ti.paleDeathTitle || 'La Muerte se Acerca' }]
      : []),
  ];

  const totalAbove = stackAbove.length + (isRune ? enemiesAbove.length : 0) + (isRuneTextSlot ? runesAbove.length : 0);
  const totalBelow = stackBelow.length + (isRune ? enemiesBelow.length : 0) + (isRuneTextSlot ? runesBelowItems.length : 0);
  // Densidad compacta: cartas algo más pequeñas y pilas más juntas.
  const densityFactor = density === 'compact' ? 0.85 : 1;
  // Solape compacto: las cartas se acercan entre sí (sin tocar la separación al track).
  const overlapFactor = overlap === 'compact' ? 0.72 : 1;
  // En la vista de lista el slot se dibuja solo: usa su altura real y no la del tablero.
  // oardSlotHeight ya llega escalado por densidad y solape desde InitTracker.
  const slotHeight = compact ? compactSlotHeight(totalAbove, totalBelow) : boardSlotHeight;
  const slotCenter = compact
    ? slotHeight / 2
    : (Number.isFinite(centerOffset) ? centerOffset : slotHeight / 2);
  const slotBottom = compact
    ? slotHeight / 2
    : (Number.isFinite(bottomOffset) ? bottomOffset : slotHeight - slotCenter);
  const slotRef = useRef(null);
  const centerRef = useRef(null);
  const [hoveredCardKey, setHoveredCardKey] = useState(null);

  useLayoutEffect(() => {
    if (compact || !slotRef.current || !centerRef.current || !onStackExtents) return;
    const slot = slotRef.current;
    const slotRect = slot.getBoundingClientRect();
    const centerRect = centerRef.current.getBoundingClientRect();
    const scale = slot.offsetWidth > 0 ? slotRect.width / slot.offsetWidth : 1;
    const safeScale = scale > 0 ? scale : 1;
    const centerY = centerRect.top + centerRect.height / 2;
    let top = 0;
    let bottom = 0;
    slot.querySelectorAll('[data-stack-card]').forEach((card) => {
      const rect = card.getBoundingClientRect();
      top = Math.max(top, (centerY - rect.top) / safeScale);
      bottom = Math.max(bottom, (rect.bottom - centerY) / safeScale);
    });
    onStackExtents(index, { top, bottom });
  }, [compact, index, totalAbove, totalBelow, stackAbove.length, stackBelow.length, enemiesAbove.length, enemiesBelow.length, density, overlap, simplified, onStackExtents]);

  const renderStack = (items, side, type = 'hero') => {
    const isTop = side === 'top';
    const count = items.length;
    if (count === 0) return null;
    const ordered = isTop ? [...items].reverse() : items;

    return ordered.map((item, i) => {
      const rawDistance = cardDistance(count, i);
      const baseStep = cardDistance(count, 1) - BASE_GAP;
      const enemyStep = Math.max(46, baseStep * 0.42);
      const enemyDistance = type === 'enemy' && count >= 3 && i > 0
        ? BASE_GAP + i * enemyStep
        : rawDistance;
      const distance = (i === 0 ? rawDistance : enemyDistance)
        * (i === 0 ? 1 : overlapFactor)
        * densityFactor;
      const zIndex = count - i;

      const isCompanion = type === 'hero' && item.kind === 'companion';
      const isFollower = type === 'hero' && item.kind === 'follower';
      const isSiege = item.kind === 'siege';
      const isPaleDeath = item.kind === 'paleDeath';
      const cardKey = isSiege
        ? `siege-${siegeEvent.current ?? 'none'}-${siegeEvent.deck.length}`
        : isPaleDeath
          ? `pale-death-${paleDeathEvent.current ?? 'none'}-${paleDeathEvent.deck.length}`
          : type === 'enemy'
          ? `enemy-${item.enemy.uuid}`
          : type === 'rune'
            ? `rune-${item.uuid}`
            : isFollower
              ? `follower-${item.uid}`
              : isCompanion
                ? `companion-${item.uid}`
                : `hero-${item.id}`;
      const isHovered = hoveredCardKey === cardKey;
      const handlePointerEnter = () => setHoveredCardKey(cardKey);
      const handlePointerLeave = () => setHoveredCardKey((current) => (current === cardKey ? null : current));
      const isCurrentTurn = currentTurnEntity && (
        (type === 'enemy' && item.enemy.uuid === currentTurnEntity.uuid) ||
        (type === 'rune' && Boolean(item.uuid) && item.uuid === currentTurnEntity.uuid) ||
        (isSiege && currentTurnEntity.type === 'event' && currentTurnEntity.id === 'siege') ||
        (isPaleDeath && currentTurnEntity.type === 'event' && currentTurnEntity.id === 'pale_death') ||
        (type === 'hero' && isCompanion && currentTurnEntity.type === 'companion' && item.uid === currentTurnEntity.uid) ||
        (type === 'hero' && isFollower && currentTurnEntity.type === 'follower' && item.uid === currentTurnEntity.uid) ||
        (type === 'hero' && !isCompanion && !isFollower && !isSiege && currentTurnEntity.type === 'hero' && item.id === currentTurnEntity.id)
      );
      const isEntityFlipping = type === 'enemy' && flippedCards.includes(item.enemy.uuid);

      if (type === 'enemy' && simplified) {
        const enemy = item.enemy;
        const isSpecialCard = enemy.tipo === 'especial' || enemy.tipo === 'fallenHero';
        const hiddenAttackCard = isCommanderAttackCardHidden(enemy, unawareMonsters);
        const name = hiddenAttackCard
          ? ta.ataqueC || 'Acción de Comandante'
          : isSpecialCard
            ? ta.nombre?.[enemy.capacidades]
              || ta.nombre?.[`${enemy.id}_${enemy.cara}`]
              || ta.nombre?.[enemy.id]
              || enemy.nombre
              || enemy.id
            : getEnemyName(enemy.id, enemy.color);
        const tone = getEnemyTone(enemy.color, enemy.categoria);
        const vida = Number(enemy.vida) || 0;
        const vidaMax = Number(enemy.vidaMax) || 0;
        const hasHealth = !hiddenAttackCard && vidaMax > 0;
        const ringClass = ENEMY_RING_COLORS.find((ring) => ring.id === enemy.ringColor)?.className
          || ENEMY_RING_COLORS_BIG.find((ring) => ring.id === enemy.ringColor)?.className
          || '';
        return (
          <div
            key={enemy.uuid}
            data-stack-card="true"
            data-stack-key={cardKey}
            data-stack-hovered={isHovered ? 'true' : undefined}
            onPointerEnter={handlePointerEnter}
            onPointerLeave={handlePointerLeave}
            className="absolute left-1/2 w-[132px] max-w-full"
            style={{
              ...(isTop
                ? { bottom: `calc(${slotBottom}px + ${BASE_GAP + i * 44}px)` }
                : { top: `calc(${slotCenter}px + ${BASE_GAP + i * 44}px)` }),
              transform: 'translateX(-50%)',
              zIndex: isHovered ? 80 : isCurrentTurn ? 40 : zIndex,
            }}
          >
            <button
              type="button"
              data-simplified-enemy="true"
              data-unaware-hidden={hiddenAttackCard ? 'true' : undefined}
              onClick={() => (
                hiddenAttackCard
                  ? openCommanderAttackModal?.(enemy.uuid)
                  : openEnemyModal(enemy.uuid)
              )}
              className={`flex h-10 w-full min-w-0 items-center gap-1 rounded border px-1 text-left transition hover:border-sky-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sky-300 ${
                isCurrentTurn ? 'border-amber-300 ring-1 ring-amber-300/70' : 'border-slate-600/80'
              } ${ringClass.replace('ring-4', 'ring-2')}`}
              style={{ background: `linear-gradient(135deg, ${tone}dd 0%, ${tone}66 100%)` }}
              title={hiddenAttackCard
                ? ti.unawareHiddenAttackCardTitle || 'Carta de ataque oculta'
                : name}
            >
              {hiddenAttackCard ? (
                <span className="flex h-8 w-5 shrink-0 items-center justify-center text-xl text-slate-400" aria-hidden="true">
                  🂠
                </span>
              ) : enemy.imagen ? (
                <ResponsiveImage
                  src={enemy.imagen}
                  alt=""
                  sizes="28px"
                  className="h-8 w-5 shrink-0 object-contain object-bottom"
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                <GiAbstract065 className="h-6 w-5 shrink-0 text-white/80" aria-hidden="true" />
              )}
              <span className="flex min-w-0 flex-1 flex-col justify-center">
                <span className="truncate text-[0.55rem] font-semibold leading-tight text-white">
                  {name}
                </span>
                {hasHealth && (
                  <span className="mt-0.5 block h-1 w-full overflow-hidden rounded bg-black/45">
                    <span
                      className="block h-full rounded bg-emerald-400"
                      style={{ width: `${Math.max(0, Math.min(100, (vida / vidaMax) * 100))}%` }}
                    />
                  </span>
                )}
              </span>
            </button>
          </div>
        );
      }

      return (
        <div
          key={isSiege
            ? `siege-${siegeEvent.current ?? 'none'}-${siegeEvent.deck.length}`
            : isPaleDeath
              ? `pale-death-${paleDeathEvent.current ?? 'none'}-${paleDeathEvent.deck.length}`
              : type === 'enemy' ? item.enemy.uuid : type === 'rune' ? item.uuid : isFollower ? item.uid : isCompanion ? item.uid : `${type}-${item.id}`}
          data-stack-card="true"
          data-stack-key={cardKey}
          data-stack-hovered={isHovered ? 'true' : undefined}
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
          className="absolute left-1/2 w-[132px] max-w-full transition-transform duration-300"
          style={{
            ...(isTop
              ? { bottom: `calc(${slotBottom}px + ${distance}px)` }
              : { top: `calc(${slotCenter}px + ${distance}px)` }),
            transform: `translateX(-50%) scale(${densityFactor})`,
            transformOrigin: 'center center',
            zIndex: isHovered ? 80 : isCurrentTurn ? 40 : zIndex,
          }}
        >
          <div className="relative items-center" data-current-turn={isCurrentTurn || undefined}>
            {isCurrentTurn && !isSiege && (
              <div className="absolute bottom-10 left-1/2 z-30 -translate-x-1/2 transform rounded-full border-2 border-white bg-purple-600">
                <GiWingedSword className="animate-bounce text-white" size={40} />
              </div>
            )}
            {isPaleDeath ? (
              <button
                type="button"
                data-testid="pale-death-track-card"
                data-current-turn={isCurrentTurn ? 'true' : undefined}
                onClick={() => openPaleDeathDeck?.()}
                disabled={paleDeathEvent.current === null}
                aria-label={ti.paleDeathDeck || 'Muerte Pálida'}
                className={`relative w-full overflow-hidden rounded-lg border-2 bg-slate-950 text-left shadow-lg disabled:cursor-default ${
                  isCurrentTurn ? 'border-amber-300 ring-2 ring-amber-300/70' : 'border-emerald-600/80'
                }`}
              >
                <img src={PALE_DEATH_ARTWORK} alt="" className="h-[150px] w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-b from-slate-950/85 via-emerald-950/10 to-slate-950/45" />
                <div className="absolute inset-x-0 top-0 p-1 text-center">
                  <p className="w-full break-words px-0.5 text-center text-[0.55rem] font-black uppercase leading-[1.05] text-emerald-100">
                    {ti.paleDeathDeck || 'Muerte Pálida'}
                  </p>
                </div>
              </button>
            ) : isSiege ? (
              <button
                type="button"
                onClick={() => openSiegeDeck?.()}
                aria-label={ti.siegeTitle || 'Asedio de Limiternia'}
                className={`siege-draw relative w-full overflow-hidden rounded-lg border-2 bg-slate-950 text-left shadow-lg ${
                  isCurrentTurn ? 'border-amber-300 ring-2 ring-amber-300/70' : 'border-amber-600/80'
                }`}
              >
                <img src={siegeDeckBack} alt="" className="h-[150px] w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-b from-slate-950/85 via-slate-950/10 to-slate-950/20" />
                <div className="absolute inset-x-0 top-0 p-1 text-center">
                  <p className="w-full break-words px-0.5 text-center text-[0.55rem] font-black uppercase leading-[1.05] text-amber-100">
                    {ti.siegeTitle || 'Asedio de Limiternia'}
                  </p>
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <p className="rounded-full bg-slate-950/70 px-2 py-0.5 text-[0.65rem] font-bold text-amber-200">
                    {10 - siegeEvent.deck.length}/10
                  </p>
                </div>
              </button>
            ) : isFollower ? (
              <FollowerCard
                entry={item}
                onOpen={() => openFollower?.(item.uid)}
              />
            ) : isCompanion ? (
              <CompanionTrackCard
                entry={item}
                onOpen={() => onOpenCompanion?.(item.uid)}
                estadosLabels={tea}
              />
            ) : type === 'enemy' && (item.enemy.tipo === 'especial' || item.enemy.tipo === 'fallenHero') ? (
              <CommanderCard
                carta={item.enemy}
                highlight={item.enemy.highlight}
                onSummonRevenants={onSummonWarRevenants}
                onDrawPolymorphCard={onDrawPolymorphCard}
              />
            ) : type === 'enemy' ? (
              <EnemyCard
                uuid={item.enemy.uuid}
                id={item.enemy.id}
                name={getEnemyName(item.enemy.id, item.enemy.color, item.enemy.name)}
                image={item.enemy.imagen}
                comportamiento={item.enemy.comportamiento}
                categoria={item.enemy.categoria}
                position={isTop ? 'top' : 'bottom'}
                color={item.enemy.color}
                onRemove={onRemove}
                vida={item.enemy.vida}
                vidaMax={item.enemy.vidaMax}
                movimiento={item.enemy.movimiento}
                ataque={item.enemy.ataque}
                openEnemyModal={openEnemyModal}
                inmunidad={[...new Set(getEffectiveStats?.(item.enemy.uuid)?.inmunidades || item.enemy.inmunidad || [])]}
                tipo_ataque={item.enemy.tipo_ataque}
                capacidades={item.enemy.capacidades}
                ringColor={item.enemy.ringColor}
                isFlipping={isEntityFlipping}
                estadosAlterados={item.enemy.estadosAlterados}
                specialBehavior={item.enemy.specialBehavior}
                cara={item.enemy.cara}
              />
            ) : type === 'rune' ? (
              <RuneCard
                rune={item}
                onRemove={removeRuneByUUID}
                onWarriorSummon={onWarriorSummon}
                flipped={flippedCards.includes(item.uuid)}
              />
            ) : (
              <div className="relative">
                <CharacterCard
                  name={getHeroName(item.id)}
                  image={item.image}
                  prof={getHeroProf(item.id)}
                  heroId={item.id}
                  clickable={heroManagementEnabled}
                  extras={heroManagementEnabled ? getHeroExtras(item.id) : null}
                  estadosLabels={tea}
                  campaign={campaign}
                  badgeNames={badgeNamesByHero[item.id] || {}}
                  statusLabels={statusLabels}
                  tooltipSide={index < 5 ? 'right' : 'left'}
                  onOpen={() => setSelectedHeroId(item.id)}
                />
                <CannonShotControl
                  compact
                  labels={ti}
                  onEndRound={onCannonShotEndRound}
                  className="absolute -right-1 -top-1 z-30"
                />
              </div>
            )}
          </div>
        </div>
      );
    });
  };
  return (
    <div
      ref={slotRef}
      className={`track-slot relative w-full min-w-0 ${index === currentSlotIndex ? 'track-slot--active' : ''}`}
      style={{ height: `${slotHeight}px` }}
    >
      <span
        ref={centerRef}
        className="pointer-events-none absolute inset-x-0 h-px"
        style={{ top: `${slotCenter}px` }}
        aria-hidden="true"
      />
      {/* Pilas: se anclan al centro del slot y crecen hacia fuera */}
      {renderStack(stackAbove, 'top', 'hero')}
      {isRune && renderStack(enemiesAbove, 'top', 'enemy')}
      {isRuneTextSlot && renderStack(runesAbove.map((r) => r.rune), 'top', 'rune')}

      {/* Centro del slot: siempre en la misma línea */}
      <div
        className="track-slot__label absolute inset-x-0 z-10 flex -translate-y-1/2 items-center justify-center bg-slate-700 py-1"
        style={{ top: `${slotCenter}px` }}
      >
        <div className={classNames(
          'flex min-w-0 items-center justify-center font-fantasy',
          {
            'h-10 w-10 shrink-0 rotate-45 border-[3px] gem-orange': index === 1,
            'h-10 w-10 shrink-0 rotate-45 border-[3px] gem-green': index === 3,
            'h-10 w-10 shrink-0 rotate-45 border-[3px] gem-blue': index === 5,
            'h-10 w-10 shrink-0 rotate-45 border-[3px] gem-red': index === 7,
            'h-10 w-10 shrink-0 rotate-45 border-[3px] gem-gray': index === 9,
            'h-8 w-full min-w-0 bg-slate-800 text-center text-slate-100 shadow': index % 2 === 0,
          },
        )}
        >
          <span className="block w-full truncate px-0.5 text-center text-[0.55rem] font-semibold uppercase leading-tight tracking-wide text-slate-200 sm:text-[0.65rem] md:text-xs">
            {index === 0 && tr.defensor
              || index === 2 && tr.apoyo
              || index === 4 && tr.lider
              || index === 6 && tr.agresor
              || index === 8 && tr.controlador
              || index === 10 && ti.rune}
          </span>

          {/* Icono y contador si es runa */}
          {isRune && (
            <div className="absolute z-20 flex items-center gap-0 rotate-[-45deg]">
              {(() => {
                const runeData = COLOR_RUNAS.find((r) => r.id === runeColor);
                return runeData ? (
                  <img
                    src={runeData.imagenSin}
                    alt={runeColor}
                    className="h-12 w-12 object-contain"
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <GiAbstract065 className="text-sm text-white" />
                );
              })()}

              <div className={classNames(
                'inline-flex items-center whitespace-nowrap border-2 border-l-0 px-1 py-0.5 text-xs font-bold text-white',
                {
                  'gem-orange2': index === 1,
                  'gem-green2': index === 3,
                  'gem-blue2': index === 5,
                  'gem-red2': index === 7,
                  'gem-gray2': index === 9,
                },
              )}
              >
                x {runes[runeColor] || 0}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Pila inferior: se ancla al 50% del slot y crece hacia abajo */}
      {renderStack(stackBelow, 'bottom', 'hero')}
      {isRune && renderStack(enemiesBelow, 'bottom', 'enemy')}
      {isRuneTextSlot && renderStack(runesBelowItems, 'bottom', 'rune')}
    </div>
  );
}

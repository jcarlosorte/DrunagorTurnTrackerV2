// src/pages/InitTracker.jsx

import { AnimatePresence, motion } from 'framer-motion';
import React, { useEffect, useMemo, useState, useRef, useCallback } from 'react';

import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { HEROES } from '@/data/heroes';
import { getHeroClass } from '@/data/heroClasses';
import { ENEMIES } from '@/data/enemies';
import { AURA_DEBILITADA_ID, AURA_IMPONENTE_ID, getStrongestMinionCandidates, hasActiveEnemyAura } from '@/utils/enemyAuras';
import { EXPANSIONS } from '@/data/expansions';
import { ASALTO } from '@/data/runas';
import { INCURSION } from '@/data/incursion';
import { INCURSION_DESPERTAR } from '@/data/incursionDespertar';
import { INCURSION_APOCALIPSIS } from '@/data/incursionApocalipsis';
import { FLICKERING_BOAR_CARDS } from '@/data/flickeringBoarDeck';
import { POLYMORPH_MONSTER_CARDS } from '@/data/polymorphMonsterDeck';
import { SIEGE_CARDS } from '@/data/siegeOfEveredge';
import { DEFENSA } from '@/data/defensa';
import {
  ESTADOS_ALTERADOS,
  getAdventurePreservedStateIds,
  getEnemyStatusCatalog,
} from '@/data/estadosAlterados';
import { CARTAS_COMANDANTE, CARTAS_JEFE, CARTAS_HEROE_CAIDO, ASALTO_GUSANO, ACECHO, IRA, getOverlordDeck } from '@/data/cartasEspeciales';
import { TURN_ORDER } from '@/data/turnOrder';
import { ENEMY_RING_COLORS } from '@/data/enemyRings';
import { ENEMY_RING_COLORS_BIG } from '@/data/enemyRingsBig';
import { COLOR_RUNAS } from '@/data/fichas';
import { useTracker } from '@/context/TrackerContext';
import { useLanguage } from '@/context/LanguageContext';
import { useInitEnemies } from '@/context/InitEnemiesContext';
import { useExpansions } from '@/context/ExpansionContext';
import { useGame } from '@/context/GameContext';
import { useInitRunes } from '@/context/initRunesContext';
import TopMenu from '@/components/TopMenu';

import AnimatedEnemyToast from '@/components/AnimatedEnemyToast';
import EnemyPortraitBackdrop from '@/components/track/EnemyPortraitBackdrop';
import ResponsiveImage from '@/components/track/ResponsiveImage';
import PageTransition from "@/components/PageTransition";
import ModalCommanderPC from '@/components/ModalCommanderPC';
import {
  buildCommanderAttackEntry,
  COMMANDER_PAIR_OWNER_BY_POSITION,
  drawCommanderCard,
  getCommanderSiblingId,
  isPairedCommanderId,
  reshuffleCommanderDeck,
  shuffleCards,
} from '@/utils/commanderDeck';
import { ModalEnemyCard } from '@/components/ModalEnemyCard';
import { adjustCapabilitiesByRunes } from '@/components/adjustCapabilitiesByRunes';

import TileWarningModal from '@/components/TileWarningModal';
import TileToast from '@/components/TileToast';
import BagStatusPanel from '@/components/track/BagStatusPanel';
import BarredDoorPanel from '@/components/track/BarredDoorPanel';
import AreaControlPanels from '@/components/track/AreaControlPanels';
import VillagersPanel from '@/components/track/VillagersPanel';

import HistoryPanel from '@/components/track/HistoryPanel';
import ModalHeroCard from '@/components/track/ModalHeroCard';
import ModalCompanionCard from '@/components/track/ModalCompanionCard';
import FollowerModal from '@/components/track/FollowerModal';
import DiceRoller from '@/components/track/DiceRoller';
import TurnTrackBoard from '@/components/track/TurnTrackBoard';
import PassiveCardsPanel from '@/components/track/PassiveCardsPanel';
import BossAurasPanel from '@/components/track/BossAurasPanel';
import TrackWarningBanner from '@/components/track/TrackWarningBanner';
import AuraNoticeBanner from '@/components/track/AuraNoticeBanner';
import StatusNoticePanel from '@/components/track/StatusNoticePanel';
import {
  getAura,
  getAuraName,
  getConsecuenciaLabel,
  getConsecuenciasForCampaign,
  getEstado,
  getEstadoEffect,
  getEstadoName,
  getEstadosForCampaign,
  isLeaderRole,
} from '@/data/heroes/index';
import GenerationPointsBar from '@/components/track/GenerationPointsBar';
import MagicCannonsBar from '@/components/track/MagicCannonsBar';
import PilaStatusPanel from '@/components/track/PilaStatusPanel';
import SpecialEventBar from '@/components/track/SpecialEventBar';
import StoryDeckBar from '@/components/track/StoryDeckBar';
import TerribleCannonsBar from '@/components/track/TerribleCannonsBar';
import FlickeringBoarCardModal from '@/components/track/FlickeringBoarCardModal';
import PolymorphMonsterCardModal from '@/components/track/PolymorphMonsterCardModal';
import UnawareMonstersPanel from '@/components/track/UnawareMonstersPanel';
import PolymorphDeckPanel from '@/components/track/PolymorphDeckPanel';
import SharedLifelineNotice from '@/components/track/SharedLifelineNotice';
import SiegeCardModal from '@/components/track/SiegeCardModal';
import SiegeDeckModal from '@/components/track/SiegeDeckModal';
import PaleDeathBar from '@/components/track/PaleDeathBar';
import PaleDeathCardModal from '@/components/track/PaleDeathCardModal';
import { getPaleDeathCardLabel } from '@/data/paleDeath';
import GilGarothBar from '@/components/track/GilGarothBar';
import GilGarothCardModal from '@/components/track/GilGarothCardModal';
import GilGarothGenerationChoice from '@/components/track/GilGarothGenerationChoice';
import CallToArmsPanel from '@/components/track/CallToArmsPanel';
import { getCallToArmsPnj } from '@/data/callToArms';
import {
  GIL_GAROTH_SCENARIO_ENEMY_IDS,
  getGilGarothBattalion,
  getGilGarothCardLabel,
  getGilGarothMinionGroupSize,
  getGilGarothPnj,
} from '@/data/gilGaroth';
import AppAlertDialog from '@/components/AppAlertDialog';
import TerribleCannonDialog from '@/components/track/TerribleCannonDialog';
import EventCardModal from '@/components/track/EventCardModal';
import BuriedSurpriseBar from '@/components/track/BuriedSurpriseBar';
import mecanicaEspecialIcon from '@/assets/assets_logo/mecanica_especial.png';
import CannonLoadDialog from '@/components/track/CannonLoadDialog';
import { planNavalCannonLoads } from '@/utils/navalCannons';
import CommanderCardModal from '@/components/CommanderCardModal';
import ConfirmDialog from '@/components/ConfirmDialog';
import AppDialogHost from '@/components/AppDialogHost';

import { createId } from '@/utils/id';
import { appNotify, appConfirm, appPrompt } from '@/utils/appDialogs';
import { isPlainObject, createStorageSnapshot, readJsonStorage, removeStorage, writeJsonStorage } from '@/utils/storage';
import { healSurvivors } from '@/utils/hiloDeVida';
import {
  areAllMarkedSharedLifelineEnemiesAtZero,
  getMarkedSharedLifelineEntries,
  isSharedLifelineMarked,
  isSharedLifelineMonster,
} from '@/utils/sharedLifeline';
import { findOppositeRuneCardFace, findRuneCardFace, findTurnRuneCardFace } from '@/utils/runeCards';
import { shouldSkipAtrozTurn } from '@/utils/unawareMonsters';
import { formatCardText } from '@/utils/cardText';
import { appendGameLog, clearGameLog, replaceLastGameLog } from '@/utils/gameLog';
import { shouldResetSceneBoard } from '@/utils/sceneReset';
import { getBuriedSurpriseSummons } from '@/utils/buriedSurprise';
import { saveGame } from '@/utils/saves';
import { isHeroManagementEnabled } from '@/utils/heroSettings';
import { addHeroTurnTime, resetHeroForNewGame, stepHeroEstadoAlterado } from '@/utils/heroExtras';
import { formatClock } from '@/utils/turnTimer';
import { findNextActiveEntity, findUpcomingActiveEntities, buildTurnOrder, indexOfEntityInOrder } from '@/utils/turnOrder';
import { getCompanion, getCompanionName, getCompanionBackground, createCompanionEntry, getCompanionGroup, getCompanionsForExpansions, getInteractionBackgroundAt } from '@/data/companions';
import { getFollower, getFollowerState, isCohortFollower } from '@/data/followers';
import { ROLE_POSITIONS, ROLES_ON_TOP as rolesOnTop, ROLES_ON_BOTTOM as rolesOnBottom, getRoleSide } from '@/data/roles';
import { readCampFollowers } from '@/utils/campFollowers';
import { normalizeCampRecord, withConsecuencia, withEstadoCompartido } from '@/utils/campRecord';
import {
  VENTAJA_ESTADO_ID,
  getFamineHorsemanDeckId,
  hasVentajaStatus,
  isFamineHorsemanEnemy,
} from '@/utils/famineHorseman';
import { applyCompanionTurnEffects } from '@/utils/companionAbilities';
import { findEnemyVariant } from '@/utils/enemyVariant';
import { resolveEntityLabel } from '@/utils/entityLabel';
import { filterManualEnemies } from '@/utils/manualEnemyFilter';
import { getScenarioExcludedEnemyIds, getScenarioLinkedEnemyIds, getNavalExcludedEnemyIds, getRuneNavalExcludedEnemyIds, isEnemyAllowedInRandom } from '@/utils/scenarioEnemyRandom';
import { useHeroExtras } from '@/context/HeroExtrasContext';
import useStatusEffects from '@/hooks/useStatusEffects';
import useTurnCursor from '@/hooks/useTurnCursor';


import { classifyScenarioToast } from '@/utils/toastKind';

import TrackSlot from '@/components/track/TrackSlot';
import RuneCard from '@/components/track/RuneCard';
import TurnCarousel from '@/components/track/TurnCarousel';
import TurnControlPanel from '@/components/track/TurnControlPanel';
import BossBanner from '@/components/track/BossBanner';
import FamineHorsemanPanel from '@/components/track/FamineHorsemanPanel';
import CampDialog from '@/components/track/CampDialog';
import RestartGameDialog from '@/components/track/RestartGameDialog';
import { boardSlotHeightFrom, simplifiedSlotHeightFrom } from '@/components/track/trackLayout';
import { CAMPAIGN_EXPANSIONS, getExpansionCampaigns, getScenarioExpansionIds } from '@/data/boxes';
import { getCommanderCandidates } from '@/utils/commanderSelection';
import { resolveSoulHarvesterTimeZero, getSoulHarvesterTime, formatEstadoAlterado } from '@/utils/soulHarvester';
import { shouldSkipTimeTurn } from '@/utils/timeTokens';
import { decrementSpecialMechanicTokens } from '@/utils/specialMechanicTokens';


const rolesPositionMap = {
  defensor: 0,
  maton: 0,
  apoyo: 2,
  asistente: 2,
  sanador: 2,
  lider: 4,
  lanza_dados: 4,
  guardian: 4,
  agresor: 6,
  asesino: 6,
  controlador: 8,
  embaucador: 8
};

const runesColorMap = {
  naranja: 1,
  verde: 3,
  azul: 5,
  rojo: 7,
  gris: 9
};

const allowedCategories = ['campeon', 'veterano', 'soldado', 'bisoño'];
const PROPIEDADES_ACTUALIZABLES = ['movimiento', 'ataque', 'capacidades', 'inmunidad', 'tipo_ataque'];
const EnemiesNoShow = ['undead_king_boss_Acecho_1', 'undead_king_boss_Acecho_2', 'corrupted_worm_esbirro'];
const commanderNoPc = ['dark_vampire_scenario_com'];

const toSet = (value) => new Set(Array.isArray(value) ? value : []);

function ManualEnemyBehaviorPicker({
  variants,
  labels,
  categoryLabel,
  categoryTone = '',
  addLabel,
  randomLabel,
  behaviorLabel,
  onAdd,
  getVariantName,
  excludedRandomIds = new Set(),
}) {
  const uniqueVariants = variants.filter((variant, index, self) => (
    index === self.findIndex((item) => (
      (item.comportamiento || 'estandar') === (variant.comportamiento || 'estandar')
    ))
  ));
  const randomVariants = uniqueVariants.filter((variant) => (
    isEnemyAllowedInRandom(variant, excludedRandomIds)
  ));
  const defaultVariant = uniqueVariants.find((variant) => (
    (variant.comportamiento || 'estandar') === 'estandar'
  )) || uniqueVariants[0];
  const defaultVariantName = getVariantName?.(defaultVariant) || defaultVariant?.nombre || '';
  const [behavior, setBehavior] = useState(uniqueVariants[0]?.comportamiento || 'estandar');
  if (uniqueVariants.length === 0) return null;

  const selected = uniqueVariants.find(
    (variant) => (variant.comportamiento || 'estandar') === behavior,
  ) || uniqueVariants[0];

  const addBehavior = (variant) => {
    onAdd({
      ...variant,
      comportamiento: variant.comportamiento || 'estandar',
    });
  };

  return (
    <div className="flex items-center gap-1">
      <span
        data-testid="manual-enemy-category"
        className={`min-w-0 shrink-0 text-xs font-semibold ${categoryTone || 'text-yellow-300'}`}
      >
        {categoryLabel}
      </span>
      <select
        value={behavior}
        onChange={(event) => setBehavior(event.target.value)}
        aria-label={behaviorLabel}
        className="min-h-8 min-w-0 flex-1 rounded border border-slate-600 bg-slate-900 px-1 text-xs text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
      >
        {uniqueVariants.map((variant) => (
          <option key={variant.comportamiento || 'estandar'} value={variant.comportamiento || 'estandar'}>
            {labels?.[variant.comportamiento] || variant.comportamiento || 'estandar'}
            {getVariantName && getVariantName(variant) !== defaultVariantName
              ? ` · ${getVariantName(variant)}`
              : ''}
          </option>
        ))}
      </select>
      <button
        type="button"
        onClick={() => addBehavior(selected)}
        className="min-h-8 shrink-0 rounded bg-blue-600 px-2 text-xs font-semibold text-white hover:bg-blue-500"
      >
        {addLabel}
      </button>
      <button
        type="button"
        aria-label={randomLabel}
        title={randomLabel}
        disabled={randomVariants.length === 0}
        onClick={() => {
          if (randomVariants.length === 0) return;
          addBehavior(randomVariants[Math.floor(Math.random() * randomVariants.length)]);
        }}
        className="min-h-8 shrink-0 rounded border border-cyan-600 bg-cyan-900/60 px-2 text-xs font-semibold text-cyan-100 hover:bg-cyan-800 disabled:opacity-40"
      >
        🎲
      </button>
    </div>
  );
}

const resolveSceneRuneCard = (scene) => {
  if (scene.runeCard) return scene.runeCard;
  if (!scene.runeId) return null;
  const face = scene.runeFace || 'A';
  return findRuneCardFace({ id: scene.runeId }, face);
};

const resolveSceneIncursion = (scene) => {
  if (scene.incursionCard) return scene.incursionCard;
  if (!scene.incursionId) return null;
  const face = scene.incursionFace || 'A';
  return [...INCURSION, ...INCURSION_DESPERTAR, ...INCURSION_APOCALIPSIS]
    .find((card) => card.id === scene.incursionId && card.cara === face) || null;
};

const InitTracker = () => {
  const { trackerData, setTrackerData } = useTracker();
  const effectiveTurnOrder = useMemo(
    () => buildTurnOrder(TURN_ORDER, trackerData.companions || [], trackerData.placedHeroes || [], trackerData.followers || []),
    [trackerData.companions, trackerData.placedHeroes, trackerData.followers],
  );
  const { placedEnemies, setPlacedEnemies, placeEnemy, removeEnemyByUUID, removeEnemiesByUUIDs, resetEnemySession, resetPlacedEnemies, assignColorToEnemy, releaseColor, usedColors, usedColorsBig, avisos, removeAviso, huespedActivo, activaHuesped, acechoActivo, activaAcecho, invadidosActivo, desactivaAcecho, desactivaHuesped, desactivaOscuridad, desactivaAsalto, desactivaInvadidos } = useInitEnemies();
  const { language, translations } = useLanguage();
  const { selectedExpansions, mainBox, previewOtherBoxes } = useExpansions();
  const showCoreContent = mainBox === 'core' || previewOtherBoxes;
  const showAwakeningsContent = mainBox === 'awakenings' || previewOtherBoxes;
  const ti = translations.trackerInit || {};
  const tr = translations.roles || {};
  const tc = translations.enemies?.categoria || {};
  const tee = translations.enemies || {};
  const tb = translations.trackerSelect?.comportamientos || {};
  const ta = translations.cartas_ataque || {};
  const td = translations.defensaCard || {};
  const tea = translations.estadosAlterados || {};
  const ttr = translations.defensaCard.cartas_trad || {};
  const tw = translations.asalto_gusano || {};
  const t_acecho = translations.acecho || {};
  const t_ira = translations.ira || {};
  const persistedSession = readJsonStorage('trackerSession', {}, isPlainObject);
  const behaviors = trackerData.behaviors;
  const enemies = trackerData.enemies;
  const selectedHeroes = trackerData.heroes;
  const numHeroes = selectedHeroes.length;
  const [categorySelector, setCategorySelector] = useState({ open: false, color: null, filters: null });
  const [manualSelector, setManualSelector] = useState({ open: false, color: null });
  const [manualQuery, setManualQuery] = useState('');
  const [manualCampaign, setManualCampaign] = useState('all');
  const [manualScenarioType, setManualScenarioType] = useState('all');
  const [showAllScenario, setShowAllScenario] = useState(false);

  const [pendingSiegeCard, setPendingSiegeCard] = useState(null);
  const [siegeResolving, setSiegeResolving] = useState(false);
  const [siegeDeckOpen, setSiegeDeckOpen] = useState(false);
  const [siegeAlertQueue, setSiegeAlertQueue] = useState([]);
  const [paleDeathCardNumber, setPaleDeathCardNumber] = useState(null);
  const [gilGarothCardNumber, setGilGarothCardNumber] = useState(null);
  const [gilGarothGenerationChoice, setGilGarothGenerationChoice] = useState(null);
  const wakenedCommanderRef = useRef(false);
  const wakenedDefeatHandledRef = useRef(null);
  const siegeActiveRef = useRef(false);
  const processedSiegeTurnRef = useRef(new Set());
  const paleDeathActiveRef = useRef(false);
  const processedPaleDeathTurnRef = useRef(new Set());
  const sharedLifelineMarkedRef = useRef([]);
  const trackEnemyCountRef = useRef(placedEnemies.length);
  const skippedRuneFlipsRef = useRef(new Set());
  const [selectedEnemyUuid, setSelectedEnemyUuid] = useState(null);
  const [selectedCommanderAttackUuid, setSelectedCommanderAttackUuid] = useState(null);
  const [pendingBoarCard, setPendingBoarCard] = useState(null);
  const [pendingPolymorphCard, setPendingPolymorphCard] = useState(null);
  const [pendingResolutionCard, setPendingResolutionCard] = useState(null);
  const [pendingResolutionQuestion, setPendingResolutionQuestion] = useState(false);
  const [incursionPlacement, setIncursionPlacement] = useState(null);
  const [navalCannonQueue, setNavalCannonQueue] = useState([]);
  const [isRestartOpen, setIsRestartOpen] = useState(false);
  const [isCampPhaseOpen, setIsCampPhaseOpen] = useState(false);
  const [isSequentialAdventureOpen, setIsSequentialAdventureOpen] = useState(false);
  const [sceneCompanionChoice, setSceneCompanionChoice] = useState(null);
  const [duoDarenChoice, setDuoDarenChoice] = useState(null);
  const [isCampOpen, setIsCampOpen] = useState(false);
  const specialCategories = ['comandante', 'jefe', 'overlord', 'hero', 'esbirro', 'escenario'];
  const categoryBadgeCategories = ['esbirro', 'comandante', 'escenario'];
  const categoryBadgeTones = {
    comandante: 'border-amber-600/70 bg-amber-950/70 text-amber-200',
    esbirro: 'border-sky-700/70 bg-sky-950/70 text-sky-200',
    escenario: 'border-red-700/70 bg-red-950/70 text-red-200',
  };
  const categoryTextTones = {
    bisoño: 'text-cyan-300',
    soldado: 'text-yellow-300',
    veterano: 'text-orange-300',
    campeon: 'text-red-400',
    comandante: 'text-amber-300',
    esbirro: 'text-sky-300',
    escenario: 'text-red-400',
  };
  const isFlickeringBoar = (enemy) => (
    enemy?.specialBehavior === 'flickering_boar' || enemy?.id === 'flickering_boar'
  );

  const getActiveRunePilesForCard = () => [
    ...pilas.filter((pila) => pila.estado === 'activa'),
    ...pilasConcentrada.filter((pila) => pila.estado === 'activa'),
    ...nodosOscuridad.filter((nodo) => nodo.estado === 'activa'),
  ];
  const { availableTiles, usedTiles, manifestTile, tileToasts, setTileToasts, showTileToast, discardTileByColor, runes, getRuneCount, returnRunesToBag, drawMultipleTiles, tileWarning, setTileWarning, scenarioMonster, setScenarioMonster, spawnPoints, initializeSpawnPoints, controlPoints, initializeControlPoints, initializeDarknessPiles, runeKeys, initializeRuneKeys, reduceRuneBagTo, rescue, aldeanos, aldeanosRescatados, addAldeano, resetAldeanos, generationPoints, addGenerationPoint, pilas, pilasConcentrada, addActiveFogNode, nodosOscuridad, addNewNodoOscuridad, addEmptyDarknessNodes, activarNodoOscuridad, placeTilesFromNodoOscuridadToTrack, placeSceneRunes, initializeDecks, drawCardFromDeck, resetGameState, resetNodeMechanics, restoreRunesFromSequence, resetGenerationPoints, magicCannons, addMagicCannon, setMagicCannonLoaded, resetMagicCannons, rompenodoNotice, clearRompenodoNotice, addErradenEvent, drawErradenCard, resetErradenEvent, erradenEvent, sorpresaEvent, addSorpresaEvent, drawSorpresaCard, resetSorpresaEvent, addCorruptShipEvent, corruptShipEvent, resetCorruptShipEvent, addSwanShipEvent, swanShipEvent, resetSwanShipEvent, drawCorruptShipCard, drawSwanShipCard, flickeringBoarDeck, initializeFlickeringBoarDeck, drawFlickeringBoarCardNow, resetFlickeringBoarDeck, shuffleFlickeringBoarDeckNow, resetFlickeringBoarDeckFull, siegeEvent, addSiegeEvent, drawSiegeCard, resetSiegeEvent, paleDeathEvent, addPaleDeathEvent, drawPaleDeathCard, resetPaleDeathEvent, gilGaroth, addGilGaroth, advanceGilGarothCard, resetGilGaroth, addGilGarothPnj, removeGilGarothPnj, callToArms, activateCallToArms, resetCallToArms, addCallToArmsPnj, removeCallToArmsPnj, unawareMonsters, activateUnawareMonsters, setUnawareFace, resetUnawareMonsters, polymorphDeckMechanicActive, drawPolymorphMonsterCardNow, resetPolymorphDeckMechanic, resetPolymorphMonsterDeckFull, sharedLifeline, activateSharedLifeline, resetSharedLifeline, resetFamineHorseman, visionClaraActive, activateVisionClara, deactivateVisionClara, eternalDarknessActive, setEternalDarknessActive, deathCloudActive, setDeathCloudActive, bodyBlockActive, setBodyBlockActive, barredDoor, removeBarredDoor, terribleCannons, addTerribleCannonTime, tickTerribleCannons, resetTerribleCannons, terribleCannonNotice, clearTerribleCannonNotice } = useGame();
  siegeActiveRef.current = siegeEvent.active;
  paleDeathActiveRef.current = paleDeathEvent.active;

  const { placedRunes, placeRune, removeRuneByUUID, resetPlacedRunes, setPlacedRunes } = useInitRunes();
  const { executedRunes, setExecutedRunes } = useInitRunes();
  const scenarioLinkedEnemyIds = useMemo(() => {
    const guard = bodyBlockActive ? ENEMIES.find((enemy) => enemy.id === 'skeleton_guard') : null;
    const assignedMonsters = placedRunes
      .filter((entry) => (
        entry.rune?.tipo === 'incursion'
        && !entry.rune?.incursion?.fixedMonsterId
        && entry.rune?.scenarioMonsterId
      ))
      .map((entry) => ENEMIES.find((enemy) => (
        enemy.id === entry.rune.scenarioMonsterId && enemy.cara !== 'B'
      )))
      .filter(Boolean);
    const ids = getScenarioExcludedEnemyIds(
      [scenarioMonster, ...assignedMonsters, guard].filter(Boolean),
      ENEMIES,
    );
    const navalIncursionInPlay = placedRunes.some((entry) => entry.rune.id === 'incursion_despertar_naval');
    if (navalIncursionInPlay) {
      getNavalExcludedEnemyIds(ENEMIES).forEach((id) => ids.add(id));
    }
    const navalRuneInPlay = placedRunes.some((entry) => entry.rune.id === 'runa_despertar_naval');
    if (navalRuneInPlay) {
      getRuneNavalExcludedEnemyIds(ENEMIES).forEach((id) => ids.add(id));
    }
    if (gilGaroth?.active) {
      GIL_GAROTH_SCENARIO_ENEMY_IDS.forEach((enemyId) => {
        const monster = ENEMIES.find((enemy) => enemy.id === enemyId);
        getScenarioLinkedEnemyIds(monster, ENEMIES).forEach((id) => ids.add(id));
      });
    }
    return ids;
  }, [scenarioMonster, placedRunes, bodyBlockActive, gilGaroth?.active]);

  useEffect(() => {
    if (gilGaroth?.active && placedRunes.length === 0) {
      resetGilGaroth();
      setGilGarothCardNumber(null);
    }
    // Las funciones del contexto se recrean en cada render; el estado evita bucles.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gilGaroth?.active, placedRunes.length]);

  useEffect(() => {
    const boar = placedEnemies.find((entry) => isFlickeringBoar(entry.enemy));
    if (boar) {
      if (!flickeringBoarDeck.active || flickeringBoarDeck.enemyUuid !== boar.enemy.uuid) {
        initializeFlickeringBoarDeck(boar.enemy.uuid);
      }
    } else if (flickeringBoarDeck.active) {
      resetFlickeringBoarDeck();
    }
    // Las funciones del contexto se recrean en cada render; el estado evita bucles.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placedEnemies, flickeringBoarDeck.active, flickeringBoarDeck.enemyUuid]);

  useEffect(() => {
    const previousEnemyCount = trackEnemyCountRef.current;
    trackEnemyCountRef.current = placedEnemies.length;
    if (!unawareMonsters?.active) return;
    if (unawareMonsters.face !== 'aware') return;
    if (placedEnemies.length > 0) return;
    // Solo vuelve a Distraído al quedarse vacío el track; cambiar de cara
    // manualmente con el track vacío debe respetar la elección del jugador.
    if (previousEnemyCount === 0) return;
    setUnawareFace('unaware');
    // Las funciones del contexto se recrean en cada render; el estado evita bucles.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unawareMonsters?.active, unawareMonsters?.face, placedEnemies.length]);

  useEffect(() => {
    if (!sharedLifeline?.active) return;
    if (!areAllMarkedSharedLifelineEnemiesAtZero(placedEnemies, sharedLifeline)) return;
    const uuids = getMarkedSharedLifelineEntries(placedEnemies, sharedLifeline)
      .map((entry) => entry.enemy.uuid);
    if (uuids.length === 0) return;
    removeEnemiesByUUIDs(uuids);
    showScenarioToast(ti.sharedLifelineDefeatToast || '☠ Todos los Monstruos marcados por el Hilo de Vida Compartido son derrotados.');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placedEnemies, sharedLifeline]);

  useEffect(() => {
    if (sharedLifeline?.active) {
      sharedLifelineMarkedRef.current = Array.isArray(sharedLifeline.enemyUuids)
        ? sharedLifeline.enemyUuids
        : [];
      return;
    }
    const markedUuids = sharedLifelineMarkedRef.current;
    if (markedUuids.length === 0) return;
    sharedLifelineMarkedRef.current = [];
    const marked = new Set(markedUuids);
    const deadUuids = placedEnemies
      .filter((entry) => marked.has(entry.enemy.uuid) && Number(entry.enemy.vida) <= 0)
      .map((entry) => entry.enemy.uuid);
    if (deadUuids.length === 0) return;
    removeEnemiesByUUIDs(deadUuids);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sharedLifeline?.active, sharedLifeline?.enemyUuids, placedEnemies]);

  const [warningMessage, setWarningMessage] = useState(null);
  const [overhealedEnemies, setOverhealedEnemies] = useState(() => new Set(persistedSession.overhealedEnemies || []));
  const [slotExtents, setSlotExtents] = useState({});
  const handleSlotExtents = useCallback((index, extents) => {
    setSlotExtents((prev) => {
      const current = prev[index];
      const nextTop = Math.max(0, Math.ceil(extents.top || 0));
      const nextBottom = Math.max(0, Math.ceil(extents.bottom || 0));
      if (current
        && Math.abs(current.top - nextTop) <= 1
        && Math.abs(current.bottom - nextBottom) <= 1) {
        return prev;
      }
      return { ...prev, [index]: { top: nextTop, bottom: nextBottom } };
    });
  }, []);

  const [flippedCards, setFlippedCards] = useState([]);
  const [scenarioToasts, setScenarioToasts] = useState([]);
  const [showPCModal, setShowPCModal] = useState(false);
  const [onPCConfirm, setOnPCConfirm] = useState(null);
  const [pcCommander, setPcCommander] = useState(null);
  const pcModalResolverRef = useRef(null);
  const [enemyEvolutions, setEnemyEvolutions] = useState(() => persistedSession.enemyEvolutions || []);
  const [selectedHeroId, setSelectedHeroId] = useState(null);
  const [selectedCompanionUid, setSelectedCompanionUid] = useState(null);
  const [selectedFollowerUid, setSelectedFollowerUid] = useState(null);
  const [diceOpen, setDiceOpen] = useState(false);
  const [drawnEventCard, setDrawnEventCard] = useState(null);
  const [drawnSorpresaCard, setDrawnSorpresaCard] = useState(null);
  const [mistsSofocantesActive, setMistsSofocantesActive] = useState(false);
  const eternalDarknessRef = useRef(eternalDarknessActive);
  const sceneEternalDarknessRef = useRef(false);

  useEffect(() => {
    eternalDarknessRef.current = eternalDarknessActive;
  }, [eternalDarknessActive]);

  const placeEnemyWithDarkness = (payload) => placeEnemy({
    ...payload,
    enemy: {
      ...payload.enemy,
      ataqueOscuridad: (eternalDarknessRef.current || sceneEternalDarknessRef.current) ? 2 : undefined,
    },
  });
  const [storyCard, setStoryCard] = useState(null);
  const [fuegoCannonChoice, setFuegoCannonChoice] = useState(null);
  const [terribleCannonChoice, setTerribleCannonChoice] = useState(false);
  const { getExtras: getHeroExtras, updateExtras: updateHeroExtras, refresh: refreshHeroExtras, version: heroExtrasVersion } = useHeroExtras();
  const [heroManagementEnabled] = useState(() => isHeroManagementEnabled());
  const getHeroName = (id) => translations.heroes?.[id] || id;
  const getEnemyName = (id, color = null, variantName = null) => {
    const variantLabel = variantName && translations.enemies?.nombres?.[variantName];
    if (variantLabel) return variantLabel;
    if (color === 'escenario') {
      return translations.enemies?.escenario?.[id]
        || translations.enemies?.[id]
        || variantName
        || id;
    }
    return translations.enemies?.[id] || variantName || id;
  };

  const getHeroProf = (id) => {
    const heroe = HEROES.find(e => e.id === id);
    if (!heroe) {
      console.warn(`Héroe desconocido en el tablero: ${id}`);
      return '';
    }
    return translations.heroes?.profession?.[heroe.profession] || heroe.profession || '';
  };
  const openCategorySelector = (color, filters = null) => (
    setCategorySelector({ open: true, color, filters })
  );
  const openManualSelector = (color) => {
    setManualQuery('');
    setManualCampaign('all');
    setManualScenarioType('all');
    setShowAllScenario(false);
    setManualSelector({ open: true, color });
  };
  const openManualBoss = (id) => handleManualEnemyAdd(id, "jefe", "jefe");

  const getRuneColorFromIndex = (index) => {
    return Object.entries(runesColorMap).find(([color, idx]) => idx === index)?.[0];
  };

  const handleTileDraw = (tile) => {
    if (!tile) return;
    showTileToast(tile, 'add');
  };

  const handleCloseToast = (tile) => {
    const uuid = tile?.uuid ?? tile;
    setTileToasts(prev => prev.filter(t => t.uuid !== uuid));
  };

  const formatTextWithBraces = (text) => {
    const parts = text.split(/(\{.*?\})/g);
    let manifestedTile = null;
  
    const content = parts.map((part, idx) => {
      const match = part.match(/^\{(.*?)\}$/);
  
      if (match) {
        const key = match[1];
        const translated = td.cartas_trad?.[key] || key;
  
        if (key === "MANIFIESTA") {
          manifestedTile = manifestTile(); // ejecuta manifiesta
        }
  
        return (
          <span key={`brace-${idx}`} className="text-blue-400 font-semibold">
            {translated}
          </span>
        );
      }
  
      return <span key={`text-${idx}`}>{part}</span>;
    });
  
    // Añadir al final si hubo MANIFIESTA y una runa válida
    if (manifestedTile?.runa) {
      const label = ti.runaManifestada || "Runa manifestada";
      const colorName = ti.colores[manifestedTile.runa];
  
      content.push(
        <span key="manifested-color" className="block text-blue-400 mt-2">
          {label} {colorName}
        </span>
      );
    }
  
    return content;
  };

  const getNextAvailableColorSimulated = (isBig, simulatedSmall, simulatedBig) => {
    const used = new Set(isBig ? simulatedBig : simulatedSmall);
    const source = isBig ? ENEMY_RING_COLORS_BIG : ENEMY_RING_COLORS;
    const next = source.find(c => !used.has(c.id));
    return next ? next.id : null;
  };
  
  const showCardToast = (card, deckType) => {
    const id = createId();
    const translationsDeck = td[`cartas_${deckType}`];
    const message = translationsDeck.nombre?.[card.id] || card.id;
    const action_ori = translationsDeck.accion?.[card.id] || '';
    const action2_ori = translationsDeck.accion2?.[card.id] || '';
    let extra_ori = '\n';
    let simulatedUsedSmall = [...usedColors];
    let simulatedUsedBig = [...usedColorsBig];
    const generatedColors = [];
    let warnedNoColors = false;
    
    if (deckType === 'errantes') {
      for (let i = 1; i <= numHeroes; i++) {
        const line = translationsDeck.texto?.[`${card.id}${i}`];
        if (line) extra_ori += `${line}\n`;
        const enemyData = translationsDeck.texto2?.[`${card.id}${i}`];
        if (enemyData) {
          const [count, color, category] = enemyData;
          for (let j = 0; j < count; j++) {
            // 1️⃣ Filtrar enemigos disponibles según expansiones, color y categoría
            const candidates = ENEMIES.filter(
              e =>
                enemies.includes(e.id) &&   // está en expansiones activas
                e.color === color &&
                e.categoria === category &&
                e.cara !== 'B' &&
                isEnemyAllowedInRandom(e, scenarioLinkedEnemyIds)
            );
    
            if (candidates.length === 0) {
              console.warn(`${ti.noEnemyAvailableTo} ${color} - ${category}`);
              continue;
            }
    
            // 2️⃣ Elegir uno aleatorio
            const selectedEnemy = candidates[Math.floor(Math.random() * candidates.length)];
            const isBig = selectedEnemy.size === 'grande';
            let nextColorId = getNextAvailableColorSimulated(isBig, simulatedUsedSmall, simulatedUsedBig);
            
            // 3️⃣ Elegir comportamiento aleatorio de entre los que tenga definidos
            let behaviorType = 'estandar';
            if (Array.isArray(selectedEnemy.comportamientos)) {
              behaviorType = selectedEnemy.comportamientos[
                Math.floor(Math.random() * selectedEnemy.comportamientos.length)
              ];
            } else if (selectedEnemy.comportamiento) {
              behaviorType = selectedEnemy.comportamiento;
            }

            if (!nextColorId) {
              if (!warnedNoColors){
                appNotify(ti.noColorsAvailable);
                warnedNoColors = true;    
              }
              nextColorId = 'noColor';
            } else {
              // guardamos el color en la simulación
              if (isBig) simulatedUsedBig.push(nextColorId);
              else simulatedUsedSmall.push(nextColorId);
              generatedColors.push(nextColorId);    
            }
            // 4️⃣ Llamar a handleManualEnemyAdd con el id y datos encontrados
            handleManualEnemyAdd(selectedEnemy.id, behaviorType, category, 'NoShow', nextColorId, null, 2);
          }
        }
      }
    } else {
      extra_ori = translationsDeck.texto?.[card.id] || '';
    }
    
    const action = formatTextWithBraces(action_ori);
    const action2 = formatTextWithBraces(action2_ori);
    const extra = formatTextWithBraces(extra_ori);
    setScenarioToasts(prev => [...prev, { id, message, action, action2, extra }]);
  };

  
  const openCommanderPCModal = (callback, commander = null) => {
    if (pcModalResolverRef.current) {
      const resolvePending = pcModalResolverRef.current;
      pcModalResolverRef.current = null;
      resolvePending(null);
    }
    setOnPCConfirm(() => callback);
    setPcCommander(commander);
    setShowPCModal(true);
  };

  const closePCModal = () => {
    const resolvePending = pcModalResolverRef.current;
    pcModalResolverRef.current = null;
    setShowPCModal(false);
    setOnPCConfirm(null);
    setPcCommander(null);
    resolvePending?.(null);
  };

  const openCommanderPCModalAsync = (commander = null) => new Promise((resolve) => {
    if (pcModalResolverRef.current) {
      const resolvePrevious = pcModalResolverRef.current;
      pcModalResolverRef.current = null;
      resolvePrevious(null);
    }
    pcModalResolverRef.current = resolve;
    setOnPCConfirm(() => (result) => {
      const resolvePending = pcModalResolverRef.current;
      pcModalResolverRef.current = null;
      resolvePending?.(result);
    });
    setPcCommander(commander);
    setShowPCModal(true);
  });

  const enemiesInSelectedExpansions = ENEMIES.filter(e => selectedExpansions.includes(e.expansionId) );

  // Selector manual: pool sin variantes ocultas, facetas presentes y filtrado combinado.
  // Los escenarios se limitan a la campaña principal salvo que se pidan todos.
  const isScenarioEnemy = (enemy) => enemy.color === 'escenario' || Boolean(enemy.scenario);
  const scenarioExpansionIds = getScenarioExpansionIds(mainBox);
  const selectedEnemyIds = trackerData.enemies || [];
  const commanderCandidates = getCommanderCandidates({ selectedEnemyIds });
  const commanderIds = new Set(commanderCandidates.map((enemy) => enemy.id));
  const activeEnemies = ENEMIES.filter((enemy) => {
    const expansion = EXPANSIONS.find((entry) => entry.id === enemy.expansionId);
    return expansion && expansion.active !== 'off';
  });
  const manualPool = manualSelector.open
    ? (() => {
      const regular = activeEnemies.filter((enemy) => {
        if (isScenarioEnemy(enemy)) return false;
        if (enemy.categoria === 'comandante') return commanderIds.has(enemy.id);
        return true;
      });
      const scenario = ENEMIES.filter((enemy) => isScenarioEnemy(enemy) && (
        previewOtherBoxes || showAllScenario || scenarioExpansionIds.includes(enemy.expansionId)
      ));
      return [...regular, ...scenario].filter((enemy) => (
        !EnemiesNoShow.includes(enemy.id)
        && !(bodyBlockActive && enemy.id.startsWith('skeleton_archer'))
      ));
    })()
    : [];
  const campaignOrder = [mainBox, ...Object.keys(CAMPAIGN_EXPANSIONS).filter((id) => id !== mainBox)];
  const enemyCampaignRank = (enemy) => {
    const campaigns = getExpansionCampaigns(enemy.expansionId);
    const index = campaignOrder.findIndex((id) => campaigns.includes(id));
    return index === -1 ? campaignOrder.length : index;
  };
  const manualCampaignScope = manualSelector.open
    ? (manualCampaign === 'all'
      ? manualPool
      : manualPool.filter((enemy) => getExpansionCampaigns(enemy.expansionId).includes(manualCampaign)))
    : [];
  const manualScenarioTypeOptions = manualSelector.open && manualSelector.color === 'escenario'
    ? [...new Set(
      manualPool
        .filter((enemy) => enemy.color === 'escenario')
        .map((enemy) => enemy.categoria)
        .filter(Boolean),
    )].sort((a, b) => {
      const order = ['comandante', 'escenario', 'esbirro'];
      const ia = order.indexOf(a);
      const ib = order.indexOf(b);
      return (ia === -1 ? order.length : ia) - (ib === -1 ? order.length : ib);
    })
    : [];
  const manualTypeScope = manualSelector.color === 'escenario' && manualScenarioType !== 'all'
    ? manualCampaignScope.filter((enemy) => enemy.categoria === manualScenarioType)
    : manualCampaignScope;
  const manualSorted = manualSelector.open
    ? [...manualTypeScope].sort((a, b) => enemyCampaignRank(a) - enemyCampaignRank(b))
    : [];
  const filteredManualEnemies = manualSelector.open
    ? filterManualEnemies(manualSorted, {
      color: manualSelector.color || 'all',
      query: manualQuery,
      getLabel: (enemy) => getEnemyName(enemy.id, enemy.color, enemy.nombre),
    })
    : [];
  const manualGroups = filteredManualEnemies.reduce((acc, enemy) => {
    if (!acc[enemy.id]) acc[enemy.id] = {};
    if (!acc[enemy.id][enemy.categoria]) acc[enemy.id][enemy.categoria] = [];
    acc[enemy.id][enemy.categoria].push(enemy);
    return acc;
  }, {});
  const manualTotalGroups = new Set(manualPool.map((enemy) => enemy.id)).size;

  const clearCardHighlight = (uuid) => {
    setPlacedEnemies(prev =>
      prev.map(item =>
        item.enemy.uuid === uuid
          ? { ...item, enemy: { ...item.enemy, highlight: false } }
          : item
      )
    );
  };
    
  const spawnBatchEnemies = (count, scenarioMonster) => {
    if (!scenarioMonster) return;
  
    const isBig = scenarioMonster?.size === 'grande';
  
    let simulatedUsedSmall = [...usedColors];
    let simulatedUsedBig = [...usedColorsBig];
    const generatedColors = [];
    let warnedNoColors = false;
    
    for (let i = 0; i < count; i++) {
      // obtenemos el siguiente color disponible
      let nextColorId = getNextAvailableColorSimulated(isBig, simulatedUsedSmall, simulatedUsedBig);
      
      if (!nextColorId) {
        if (!warnedNoColors){
          appNotify(ti.noColorsAvailable);
          warnedNoColors = true;    
        }
        nextColorId = 'noColor';
      } else {
        // guardamos el color en la simulación
        if (isBig) simulatedUsedBig.push(nextColorId);
        else simulatedUsedSmall.push(nextColorId);
        generatedColors.push(nextColorId);    
      }
     
      handleManualEnemyAdd(scenarioMonster.id, scenarioMonster.comportamiento, scenarioMonster.categoria, 'NoShow', nextColorId);
      showScenarioToast(`${ti.invoca} ${tee[scenarioMonster.id]}`);
    }

  };

  const showIncursionFailure = (count, reason = '') => {
    if (count <= 0) return;
    const warning = ti.incursionNoSpawn || 'El Monstruo no se ha podido invocar por lo que Activa el Monstruo que no sea Jefe que ocupe la posición jerárquica más alta. Si 2 o más ocupan la misma categoría, activa el que está más arriba en la hoja de Estado de Monstruos.';
    showScenarioToast(`${reason ? `${reason} ` : ''}${count} × ${warning}`);
  };

  const handleDrawErradenCard = () => {
    const card = drawErradenCard();
    if (!card) {
      showScenarioToast(ti.erradenEmpty || 'No quedan cartas de Sorpresa de Eradren.');
      return;
    }
    setDrawnEventCard(card);
  };

  const handleDrawSorpresaCard = async () => {
    const card = drawSorpresaCard();
    if (!card) {
      showScenarioToast(ti.buriedSurpriseEmpty || 'No quedan cartas de Sorpresa Enterrada.');
      return;
    }
    setDrawnSorpresaCard({
      ...card,
      title: translations.cartas_sorpresa?.nombre?.[card.id] || card.nombre,
      text: translations.cartas_sorpresa?.texto?.[card.id] || card.texto,
      background: mecanicaEspecialIcon,
    });

    if (card.id === 'sorpresa_4') {
      const summonGroups = getBuriedSurpriseSummons(numHeroes);
      for (const group of summonGroups) {
        const pool = ENEMIES.filter((enemy) => (
          enemy.tipo === 'enemigo'
          && enemy.cara !== 'B'
          && enemy.color === group.color
          && enemy.categoria === group.categoria
          && selectedExpansions.includes(enemy.expansionId)
        ));
        if (pool.length === 0) continue;
        const enemy = pool[Math.floor(Math.random() * pool.length)];
        await handleManualEnemyAdd(
          enemy.id,
          enemy.comportamiento,
          enemy.categoria,
          'NoShow',
        );
      }
    }

    if (card.id === 'sorpresa_3') {
      setMistsSofocantesActive(true);
      showScenarioToast(
        translations.cartas_sorpresa?.texto?.sorpresa_3
          || card.texto
          || ti.buriedSurpriseMists || 'Nieblas Sofocantes',
      );
    }
  };

  const handleSummonErradenMonster = (card) => {
    const summon = card?.summon || { categoria: 'bisoño', color: 'gris' };
    const candidates = ENEMIES.filter((enemy) => (
      enemies.includes(enemy.id) &&
      enemy.color === (summon.color || 'gris') &&
      enemy.categoria === (summon.categoria || 'bisoño') &&
      enemy.scenario !== 'escenario' &&
      enemy.cara !== 'B'
    ));
    if (candidates.length === 0) {
      showScenarioToast(ti.noMG || 'No hay ningún MG – Bisoño disponible en esta campaña.');
      return;
    }
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    spawnBatchEnemies(1, chosen);
    setDrawnEventCard(null);
  };

  const showStoryDeckEnd = () => {
    showScenarioToast('La Aventura Termina Aquí – Comprueba las consecuencias-');
  };

  const drawStoryDeck = (deck) => {
    const state = deck === 'corrupt' ? corruptShipEvent : swanShipEvent;
    if (!state?.active || state.deck.length === 0) {
      showScenarioToast(ti.noEventCards || 'No quedan cartas en este mazo.');
      return;
    }
    const lastCard = state.deck.length === 1;
    const card = deck === 'corrupt' ? drawCorruptShipCard() : drawSwanShipCard();
    if (!card) return;
    setStoryCard({ card, deck });
    if (lastCard) showStoryDeckEnd();
  };

  const handleStoryCardAction = (card) => {
    if (!card) return;
    if (card.action === 'vision') {
      activateVisionClara();
      setStoryCard(null);
      showScenarioToast('Visión Clara: Visión Reducida desactivada.');
      return;
    }
    if (card.action === 'disparo') {
      setStoryCard(null);
      setTerribleCannonChoice(true);
      return;
    }

    const tile = manifestTile();
    if (!tile) {
      showScenarioToast(ti.aviso4 || 'No se ha podido manifestar la runa.');
      return;
    }

    if (card.action === 'fuego') {
      const unloaded = magicCannons.filter((cannon) => !cannon.loaded);
      if (tile.runa === 'azul') {
        if (unloaded.length === 0) {
          showScenarioToast(ti.noUnloadedCannon || 'No hay cañones descargados disponibles para la runa');
          setStoryCard(null);
          return;
        }
        setFuegoCannonChoice({ tile, options: unloaded, reason: 'blue' });
        setStoryCard(null);
        return;
      }

      const matching = magicCannons.find((entry) => entry.color === tile.runa);
      if (!matching) {
        showScenarioToast(ti.noMagicCannon || 'No hay Cañón Mágico disponible para esa runa.');
        setStoryCard(null);
        return;
      }
      if (matching.loaded) {
        if (unloaded.length === 0) {
          showScenarioToast(ti.noUnloadedCannon || 'No hay cañones descargados disponibles para la runa');
          setStoryCard(null);
          return;
        }
        setFuegoCannonChoice({ tile, options: unloaded, reason: 'loaded' });
        setStoryCard(null);
        return;
      }

      setStoryCard(null);
      handleFuegoCannonSelect(matching.id);
      return;
    }

    if (card.action === 'refuerzos') {
      const options = tile.runa === 'azul'
        ? generationPoints
        : generationPoints.filter((point) => point.color === tile.runa);
      if (options.length === 0) {
        showIncursionFailure(1);
        setStoryCard(null);
        return;
      }
      const target = ENEMIES.find((enemy) => enemy.id === 'infamous_striker');
      if (!target) {
        setStoryCard(null);
        return;
      }
      const existing = placedEnemies.filter((entry) => entry.enemy.id === target.id).length;
      const totalMonsters = placedEnemies.filter((entry) => entry.enemy.tipo !== 'especial').length;
      const capacity = Math.max(0, Math.min(4 - existing, 12 - totalMonsters));
      if (capacity <= 0) {
        showIncursionFailure(1);
        setStoryCard(null);
        return;
      }
      setIncursionPlacement({
        target,
        requested: 1,
        remaining: Math.min(1, capacity),
        placed: 0,
        color: tile.runa,
        usesGeneration: true,
        generationOptions: options,
        generationId: options[0]?.id || null,
      });
      setStoryCard(null);
    }
  };

  const handleTerribleCannonSelect = (id) => {
    addTerribleCannonTime(id);
    setTerribleCannonChoice(false);
  };

  const handleFuegoCannonSelect = (id) => {
    setMagicCannonLoaded(id, true);
    const target = ENEMIES.find((enemy) => enemy.id === 'tide_hunter');
    const existing = placedEnemies.filter((entry) => entry.enemy.id === target?.id).length;
    const totalMonsters = placedEnemies.filter((entry) => entry.enemy.tipo !== 'especial').length;
    const capacity = Math.max(0, Math.min(4 - existing, 12 - totalMonsters));
    setFuegoCannonChoice(null);
    if (target && capacity > 0) {
      spawnBatchEnemies(1, target);
      showScenarioToast('¡Fuego de respuesta!: cañón recargado y Cazamareas invocado.');
    } else {
      showIncursionFailure(1);
    }
  };

  const finalizeIncursionPlacement = (placement) => {
    if (!placement) return;
    if (placement.placed > 0) {
      spawnBatchEnemies(placement.placed, placement.target);
      showScenarioToast(`${ti.added} ${placement.placed} ${ti.Enemies} ${ti.invocaran}: ${ti.colores?.[placement.color] || placement.color}`);
    }
    showIncursionFailure(Math.max(0, placement.requested - placement.placed));
  };

  const confirmIncursionPlacement = () => {
    setIncursionPlacement((current) => {
      if (!current) return null;
      const next = {
        ...current,
        placed: current.placed + 1,
        remaining: current.remaining - 1,
      };
      if (next.remaining > 0) return next;
      finalizeIncursionPlacement(next);
      return null;
    });
  };

  const cancelIncursionPlacement = () => {
    setIncursionPlacement((current) => {
      if (current) finalizeIncursionPlacement(current);
      return null;
    });
  };

  const selectIncursionCannon = (cannonId) => {
    setIncursionPlacement((current) => (current ? { ...current, cannonId } : current));
  };

  const selectIncursionGeneration = (generationId) => {
    setIncursionPlacement((current) => (current ? { ...current, generationId } : current));
  };

  const selectIncursionPile = (pileId) => {
    setIncursionPlacement((current) => (current ? { ...current, pileId } : current));
  };

  const selectNavalCannon = (cannonId) => {
    const cannon = magicCannons.find((entry) => entry.id === cannonId);
    setMagicCannonLoaded(cannonId, true);
    if (cannon) {
      showScenarioToast(`${ti.loadedCannon || 'Cañón cargado'}: ${ti.colores?.[cannon.color] || cannon.color}`);
    }
    setNavalCannonQueue((prev) => prev.slice(1));
  };

  const skipNavalCannon = () => {
    const current = navalCannonQueue[0];
    if (current) {
      showScenarioToast(`${ti.noCannonLoad || 'No se ha cargado ningún cañón para la runa'} ${ti.colores?.[current.rune] || current.rune}.`);
    }
    setNavalCannonQueue((prev) => prev.slice(1));
  };

  const spawnBossEnemies = (maxMonstruos, enemiesId, enemiesCat) => {
    if (!enemiesId || maxMonstruos === 0) return;
  
    const candidatos = ENEMIES.filter(
      e => enemies.includes(e.id) && e.id === enemiesId && e.categoria === enemiesCat
    );
    if (candidatos.length === 0) return;
  
    const placedMonsters = placedEnemies.filter(e => e.enemy.id === enemiesId);
    const alreadyPlaced = placedMonsters.length;
    const faltan = Math.max(0, maxMonstruos - alreadyPlaced);
  
    let simulatedUsedSmall = [...usedColors];
    let simulatedUsedBig = [...usedColorsBig];
    const generatedColors = [];
    let warnedNoColors = false;
  
    for (let i = 0; i < faltan; i++) {
      // 👉 Elegir uno aleatorio en cada iteración
      const enemy = candidatos[Math.floor(Math.random() * candidatos.length)];
      const isBig = enemy.size === 'grande';
  
      // obtenemos el siguiente color disponible
      let nextColorId = getNextAvailableColorSimulated(isBig, simulatedUsedSmall, simulatedUsedBig);
  
      if (!nextColorId) {
        if (!warnedNoColors) {
          appNotify(ti.noColorsAvailable);
          warnedNoColors = true;
        }
        nextColorId = 'noColor';
      } else {
        if (isBig) simulatedUsedBig.push(nextColorId);
        else simulatedUsedSmall.push(nextColorId);
        generatedColors.push(nextColorId);
      }
  
      handleManualEnemyAdd(enemy.id, enemy.comportamiento, enemy.categoria, 'NoShow', nextColorId);
      showScenarioToast(`${ti.invoca} ${tee[enemy.id]}`);
    }
  };

  const handleAcechoEffect = (runas) => {
    if (!acechoActivo || runas.length === 0) return;
    const runa = runas[0];
    if (!runa) return;
    const numRunas = runas.filter(r => r.runa === runa.runa).length;

    // Buscar carta ACECHO por color
    const cartaAcecho = ACECHO.find(a => a.rune === runa.runa || a.rune === runa.color);
    if (!cartaAcecho) return;
    const capacidades = cartaAcecho.lista_capacidad || [];
    const entry = placedEnemies.find(e => e.enemy.categoria === "jefe");
    const enemigo = entry?.enemy;
    if (!enemigo) return;
    const targetUUID = enemigo.uuid;
    let runeCount = getRuneCount(runa.runa) + numRunas;
    let nombreEnemy = tee?.[enemigo.id] || enemigo.nombre || enemigo.id;
    // Texto base traducido
    let textoBase = t_acecho.texto[cartaAcecho.id];
    
    let texto = `${nombreEnemy}: ${textoBase}`;
    if (!texto) return;

    texto = texto.replaceAll('{X}', runeCount);
        
    // Sustituir capacidades por traduccion
    texto = texto.replace(/\{([^}]+)\}/g, (match, id) => {return ttr[id];});
  
    showScenarioToast(texto);

    capacidades.forEach(cap => {

      // ✅ --- ESCUDO ---
      if (cap.startsWith("ESCUDO")) {
        const partes = cap.split("_");
        const puedeSobrepasar = partes.includes("SI");
        const configEscudo = ESTADOS_ALTERADOS.find(e => e.id === "ESCUDO");
        const maxEscudo = configEscudo?.max || Infinity;
  
        let escudosAgregar = 0;
  
        if (partes.includes("X")) {
          escudosAgregar = runeCount;
        }
  
        if (escudosAgregar <= 0) return;
  
        const estados = [...enemigo.estadosAlterados];
        const idx = estados.findIndex(e => e.id === "ESCUDO");
  
        if (idx >= 0) {
          let actual = estados[idx].count;
          let nuevo = actual + escudosAgregar;
          if (!puedeSobrepasar) nuevo = Math.min(nuevo, maxEscudo);
          estados[idx] = { ...estados[idx], count: nuevo };
        } else {
          let nuevo = escudosAgregar;
          if (!puedeSobrepasar) nuevo = Math.min(nuevo, maxEscudo);
          estados.push({ id: "ESCUDO", count: nuevo });
        }
        updateEnemyEstados(targetUUID, estados);
      }
    }); 
                        
  };

  const handleIraEffect = (runas, enemy) => {
    if (runas.length === 0) return;
    const runa = runas[0];
    if (!runa) return;
   
    // Buscar carta ACECHO por color
    const cartaIRA = IRA.find(a => a.rune === runa.runa || a.rune === runa.color);

    if (!cartaIRA) return;
    const capacidades = cartaIRA.lista_capacidad || [];
    let runeCount = getRuneCount(runa.runa);
    
    const nombreEnemy = tee?.[enemy.id] || enemy.nombre || enemy.id;
    // Texto base traducido
    let textoBase = t_ira.texto[cartaIRA.id];
    
    let texto = `${nombreEnemy}: ${textoBase}`;
    if (!texto) return;

    texto = texto.replaceAll('{X}', runeCount);
    texto = texto.replace(/\{([^}]+)\}/g, (match, id) => {return ttr[id];});

    const logs = [texto];
    let estados = [...(enemy.estadosAlterados || [])];
    
    //showScenarioToast(texto);
    capacidades.forEach(cap => {

      // ✅ --- ESCUDO ---
      if (cap.startsWith("ESCUDO")) {
        const partes = cap.split("_");
        const configEscudo = ESTADOS_ALTERADOS.find(e => e.id === "ESCUDO");
        const maxEscudo = configEscudo?.max || Infinity;
  
        let escudosAgregar = 0;
  
        if (partes.includes("X")) {
          escudosAgregar = runeCount;
        }
  
        if (escudosAgregar <= 0) return;
  
        const idx = estados.findIndex(e => e.id === "ESCUDO");
  
        if (idx >= 0) {
          let actual = estados[idx].count;
          let nuevo = actual + escudosAgregar;
          nuevo = Math.min(nuevo, maxEscudo);
          estados[idx] = { ...estados[idx], count: nuevo };
        } else {
          let nuevo = escudosAgregar;
          nuevo = Math.min(nuevo, maxEscudo);
          estados.push({ id: "ESCUDO", count: nuevo });
        }
        
        //updateEnemyEstados(targetUUID, estados);
      
      }
    });
    return { estados, logs };
  };

  const handleInvadidosEffect = () => {
    // 🧩 1. Definir enemigo base de la invasión
    const enemigoId = "dark_vampire";
    const enemigoCat = "bisoño";
  
    // 🧩 2. Calcular cuántos enemigos deben invocarse según el número de héroes
    let numAInvocar = 0;
    if (numHeroes <= 2) numAInvocar = 1;
    else if (numHeroes <= 4) numAInvocar = 2;
    else numAInvocar = 3;
  
    // 🧩 3. Contar cuántos vampiros oscuros ya están en el campo
    const enemigosActuales = placedEnemies.filter(e => e.enemy.id === enemigoId);
    const yaColocados = enemigosActuales.length;
  
    // 🧩 4. Calcular cuántos se pueden añadir sin pasar de 4
    const maxPermitidos = 4;
    const faltan = Math.max(0, maxPermitidos - yaColocados);

    const exceso = numAInvocar - faltan;
      
    if (exceso > 0){
      //showScenarioToast(`${ti.noMasInvocar}`);
      for (let i = 0; i < exceso; i++) {
        showScenarioToast(`${ti.invasionDamage}`);
      }
    }
  
    // 🧩 5. Invocar los que falten
    let simulatedUsedSmall = [...usedColors];
    let simulatedUsedBig = [...usedColorsBig];
    const generatedColors = [];
    let warnedNoColors = false;
    
    const numFinal = Math.min(numAInvocar, faltan);
    for (let i = 0; i < numFinal; i++) {
      const candidatos = ENEMIES.filter(
        e => enemies.includes(e.id) && e.id === enemigoId && e.categoria === enemigoCat
      );
      if (candidatos.length > 0) {
        const elegido = candidatos[Math.floor(Math.random() * candidatos.length)];
        const isBig = elegido.size === 'grande';
        let nextColorId = getNextAvailableColorSimulated(isBig, simulatedUsedSmall, simulatedUsedBig);
        if (!nextColorId) {
          if (!warnedNoColors) {
            appNotify(ti.noColorsAvailable || "No hay más colores disponibles para asignar");
            warnedNoColors = true;
          }
          nextColorId = 'noColor';
        } else {
          if (isBig) simulatedUsedBig.push(nextColorId);
          else simulatedUsedSmall.push(nextColorId);
          generatedColors.push(nextColorId);
        }
        // ✅ Añadir enemigo manualmente
        handleManualEnemyAdd(elegido.id, elegido.comportamiento, elegido.categoria, 'NoShow', nextColorId);
        showScenarioToast(`${ti.invoca} ${tee[elegido.id]}`);
      }
    }

  };

  
  const handleCategorySelect = (categoryKey) => {
    const { color, filters } = categorySelector;
    setCategorySelector({ open: false, color: null, filters: null });
    const filtered = ENEMIES.filter(e => (
      e.color === color
      && e.categoria === categoryKey
      && enemies.includes(e.id)
      && e.cara !== 'B'
      && e.id !== scenarioMonster?.id
      && isEnemyAllowedInRandom(e, scenarioLinkedEnemyIds)
      && (!filters || filters.expansionIds?.includes(e.expansionId))
      && (!filters || filters.behaviors?.includes(e.comportamiento || 'estandar'))
    ));
    if (filtered.length === 0) return;
    const selected = filtered[Math.floor(Math.random() * filtered.length)];
    const runeIndex = runesColorMap[selected.rune];
    const runePosition = selected.runePosition;
    const adjustedCaps = adjustCapabilitiesByRunes(selected.capacidades, selected.rune, getRuneCount);
    const uuid = createId();
    const isBig = selected.size === 'grande';
    const colorId = assignColorToEnemy(uuid, isBig);
    const initialStates = getEnemyStatusCatalog().map(estado => ({ id: estado.id, count: 0 }));
    showToast(selected);
    placeEnemyWithDarkness({
      enemy: {
        uuid: uuid,
        name: selected.nombre,
        id: selected.id,
        rune: selected.rune,
        imagen: selected.imagen,
        runePosition,
        position: runeIndex,
        categoria: selected.categoria,
        comportamiento: selected.comportamiento,
        specialBehavior: selected.specialBehavior,
        vida: resolveEnemyVida(selected.vida),
        vidaMax: resolveEnemyVida(selected.vida),
        movimiento: selected.movimiento, 
        ataque: selected.ataque,
        color: selected.color,
        inmunidad: selected.inmunidad,
        tipo_ataque: selected.tipo_ataque,
        capacidades: adjustedCaps,
        capacidadesOriginales: selected.capacidades,
        auras: selected.auras,
        size: selected.size,
        ringColor: colorId,
        cara: selected.cara,
        estadosAlterados: initialStates
      }
    });
  };

  
  const resolveEnemyVida = (value) => {
    if (typeof value === 'number') return value;
    const text = String(value ?? '0').trim();
    const match = text.match(/^(\d+)\s*\+\s*j$/i);
    if (match) return Number(match[1]) + numHeroes;
    const parsed = Number(text);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  const askFamineHorsemanVentaja = async () => {
    if (hasVentajaStatus(trackerData.campRecord)) return;
    const tieneVentaja = await appConfirm(
      ti.famineVentajaQuestion || '¿El grupo tiene anotado el estado «Ventaja»? Si es así, se mostrará el contador de maniobras evasivas.',
      {
        title: ti.famineVentajaTitle || 'Jinete del Hambre',
        confirmLabel: ti.si || 'Sí',
        cancelLabel: ti.no || 'No',
      },
    );
    if (!tieneVentaja) return;
    setTrackerData((prev) => ({
      ...prev,
      campRecord: withEstadoCompartido(normalizeCampRecord(prev.campRecord), VENTAJA_ESTADO_ID, true),
    }));
    showScenarioToast(ti.famineVentajaRecorded || 'Ventaja anotada para este grupo.');
  };

  const handleFamineHorsemanEntry = async (selected, { askVentaja = false } = {}) => {
    if (!isFamineHorsemanEnemy(selected)) return;
    resetFamineHorseman();
    if (askVentaja) await askFamineHorsemanVentaja();
  };

  const handleManualEnemyAdd = async (enemyId, behaviorType, category, ver = 'show', forcedColorId = null, forcedUUID = null, forcedPcValue = null, silentSummon = false, options = {}) => {
    setManualSelector({ open: false, color: null });
    if (bodyBlockActive && enemyId.startsWith('skeleton_archer')) {
      showScenarioToast(ti.bodyBlockArcherBlocked || 'Bloqueo: no se puede invocar Arquero Esqueleto.');
      return;
    }
    // Reglas comunes en `findEnemyVariant`: tolera `comportamiento` ausente y
    // permite las apariciones de escenario aunque no estén en la lista.
    const selected = findEnemyVariant(ENEMIES, {
      id: enemyId,
      categoria: category,
      comportamiento: behaviorType,
      // Permite colocar también los enemigos de las expansiones activas aunque
      // todavía no estuvieran en la lista configurada al iniciar la partida.
      enemies: [...(enemies || []), ...enemiesInSelectedExpansions.map((entry) => entry.id)],
    });

    if (!selected) {
      showScenarioToast(`${ti.noSePudoColocar || 'No se pudo colocar'}: ${tee?.[enemyId] || enemyId}`);
      return;
    }
    if (
      selected.categoria === 'jefe'
      && unawareMonsters?.active
      && unawareMonsters.face !== 'aware'
    ) {
      setUnawareFace('aware');
      showScenarioToast(ti.unawareBossAlert || '👑 Se ha invocado un jefe: Monstruos Distraídos pasa a Alerta.');
    }
    if (selected.id === 'ravenous_abomination' && !silentSummon) {
      showScenarioToast(ti.manualRavenousAbominationHint);
    }
    const pairedSiblingId = selected.categoria === 'comandante'
      ? getCommanderSiblingId(selected.id)
      : null;
    if (
      pairedSiblingId
      && placedEnemies.some((entry) => (
        entry.enemy.id === selected.id || entry.enemy.id === pairedSiblingId
      ))
    ) {
      showScenarioToast(ti.commanderBrothersAlreadyPresent || 'Los Hermanos ya están en el track.');
      return;
    }
    const pairedSibling = pairedSiblingId
      ? findEnemyVariant(ENEMIES, {
        id: pairedSiblingId,
        categoria: 'comandante',
        comportamiento: behaviorType,
        enemies: [...(enemies || []), ...enemiesInSelectedExpansions.map((entry) => entry.id)],
      })
      : null;
    if (pairedSiblingId && !pairedSibling) {
      showScenarioToast(`${ti.noSePudoColocar || 'No se pudo colocar'}: ${tee?.[pairedSiblingId] || pairedSiblingId}`);
      return;
    }
    const uuid = forcedUUID || createId();
    const isBig = selected.size === 'grande';
    const colorId = forcedColorId === 'noColor' ? undefined : assignColorToEnemy(uuid, isBig, forcedColorId);
    const initialStates = getEnemyStatusCatalog().map(estado => ({ id: estado.id, count: 0 }));
    if (selected.tiempo > 0) {
      const tiempoState = initialStates.find(estado => estado.id === 'TIEMPO');
      if (tiempoState) tiempoState.count = selected.tiempo;
    }
    if (selected.categoria === 'comandante') {
      const createAndPlaceCommander = (pcValue = null, deckOverride = null, multiplier = 1) => {
        const totalVida = commanderNoPc.includes(selected.id)
          ? selected.vida
          : selected.vida * ((Number.isFinite(pcValue) ? pcValue : 0) + multiplier * numHeroes);
        const runeIndex = runesColorMap[selected.rune];
        const runePosition = selected.runePosition;
        const adjustedCaps = adjustCapabilitiesByRunes(selected.capacidades, selected.rune, getRuneCount);
        const enemy = {
          uuid: uuid,
          name: selected.nombre,
          id: selected.id,
          rune: selected.rune,
          imagen: selected.imagen,
          runePosition,
          position: runeIndex,
          categoria: category,
          comportamiento: behaviorType,
          vida: totalVida,
          vidaMax: totalVida,
          movimiento: selected.movimiento,
          ataque: selected.ataque,
          color: selected.color,
          inmunidad: selected.inmunidad,
          tipo_ataque: selected.tipo_ataque,
          capacidades: adjustedCaps,
          capacidadesOriginales: selected.capacidades,
          auras: selected.auras,
          size: selected.size,
          ringColor: colorId,
          cara: selected.cara,
          estadosAlterados: initialStates
        };  
        if (ver === 'show') showToast(selected);
        placeEnemyWithDarkness({ enemy });
        let siblingTarget = null;
        if (pairedSibling) {
          const siblingUuid = createId();
          const siblingIsBig = pairedSibling.size === 'grande';
          const used = new Set(siblingIsBig ? usedColorsBig : usedColors);
          if (siblingIsBig === isBig && colorId) used.add(colorId);
          const colorSource = siblingIsBig ? ENEMY_RING_COLORS_BIG : ENEMY_RING_COLORS;
          const siblingColorId = colorSource.find((color) => !used.has(color.id))?.id;
          const siblingColor = assignColorToEnemy(siblingUuid, siblingIsBig, siblingColorId || false);
          const siblingTotalVida = commanderNoPc.includes(pairedSibling.id)
            ? pairedSibling.vida
            : pairedSibling.vida * (
              (Number.isFinite(pcValue) ? pcValue : 0) + multiplier * numHeroes
            );
          const siblingRuneIndex = runesColorMap[pairedSibling.rune];
          const siblingCaps = adjustCapabilitiesByRunes(
            pairedSibling.capacidades,
            pairedSibling.rune,
            getRuneCount,
          );
          const siblingStates = getEnemyStatusCatalog().map(estado => ({ id: estado.id, count: 0 }));
          if (pairedSibling.tiempo > 0) {
            const tiempoState = siblingStates.find(estado => estado.id === 'TIEMPO');
            if (tiempoState) tiempoState.count = pairedSibling.tiempo;
          }
          const siblingEnemy = {
            uuid: siblingUuid,
            name: pairedSibling.nombre,
            id: pairedSibling.id,
            rune: pairedSibling.rune,
            imagen: pairedSibling.imagen,
            runePosition: pairedSibling.runePosition,
            position: siblingRuneIndex,
            categoria: category,
            comportamiento: behaviorType,
            vida: siblingTotalVida,
            vidaMax: siblingTotalVida,
            movimiento: pairedSibling.movimiento,
            ataque: pairedSibling.ataque,
            color: pairedSibling.color,
            inmunidad: pairedSibling.inmunidad,
            tipo_ataque: pairedSibling.tipo_ataque,
            capacidades: siblingCaps,
            capacidadesOriginales: pairedSibling.capacidades,
            auras: pairedSibling.auras,
            size: pairedSibling.size,
            ringColor: siblingColor,
            cara: pairedSibling.cara,
            estadosAlterados: siblingStates
          };
          placeEnemyWithDarkness({ enemy: siblingEnemy });
          siblingTarget = { enemy: pairedSibling, uuid: siblingUuid };
          const currentSharedUuids = sharedLifeline?.active && Array.isArray(sharedLifeline.enemyUuids)
            ? sharedLifeline.enemyUuids
            : [];
          activateSharedLifeline([...currentSharedUuids, uuid, siblingUuid]);
          if (!silentSummon) {
            showScenarioToast(
              ti.commanderBrothersSharedLifeline
                || '🕸️ Los Hermanos se unen al Hilo de Vida Compartido.',
            );
          }
        }
        // 👉 Añadir cartas de ataque del comandante:
        placeCommanderCards(selected, uuid, false, deckOverride, siblingTarget);
      };
      // ⚙️ Si está en lista de exclusión → saltamos el modal
      if (commanderNoPc.includes(selected.id)) {
        createAndPlaceCommander(); // sin PC
      }
      // ⚙️ Si viene valor forzado → usarlo directamente (admite PC, multiplicador y baraja estándar)
      else if (typeof forcedPcValue === 'number' || (forcedPcValue && typeof forcedPcValue === 'object')) {
        const forcedPcNumber = typeof forcedPcValue === 'object'
          ? Number(forcedPcValue.pc ?? forcedPcValue.pcValue)
          : forcedPcValue;
        const forcedMultiplier = typeof forcedPcValue === 'object'
          ? Number(forcedPcValue.multiplier)
          : 1;
        const forcedDeck = typeof forcedPcValue === 'object'
          ? forcedPcValue.deck || null
          : null;
        createAndPlaceCommander(
          Number.isFinite(forcedPcNumber) ? forcedPcNumber : 1,
          forcedDeck,
          Number.isFinite(forcedMultiplier) && forcedMultiplier >= 0 ? forcedMultiplier : 1,
        );
      }
      // ⚙️ Si no, abrir modal como antes
      else {
        const pcModalCommander = pairedSibling
          ? {
            ...selected,
            nombre: `${getEnemyName(selected.id, selected.color)} + ${getEnemyName(pairedSibling.id, pairedSibling.color)}`,
          }
          : selected;
        if (options.awaitPC) {
          const result = await openCommanderPCModalAsync(pcModalCommander);
          if (result == null) {
            releaseColor(uuid);
            return null;
          }
          const nextPc = typeof result === 'number' ? result : result?.pcValue;
          const deck = typeof result === 'object' ? result?.deck : null;
          const rawMultiplier = typeof result === 'object' ? Number(result?.multiplier) : 1;
          const nextMultiplier = Number.isFinite(rawMultiplier) && rawMultiplier >= 0 ? rawMultiplier : 1;
          createAndPlaceCommander(nextPc, deck, nextMultiplier);
        } else {
          openCommanderPCModal((result) => {
            const nextPc = typeof result === 'number' ? result : result?.pcValue;
            const deck = typeof result === 'object' ? result?.deck : null;
            const rawMultiplier = typeof result === 'object' ? Number(result?.multiplier) : 1;
            const nextMultiplier = Number.isFinite(rawMultiplier) && rawMultiplier >= 0 ? rawMultiplier : 1;
            createAndPlaceCommander(nextPc, deck, nextMultiplier);
          }, pcModalCommander);
        }
      }
      return uuid;
    } else if (selected.categoria === 'overlord') {      
        const totalVida = selected.vida * (numHeroes);
        const runeIndex = runesColorMap[selected.rune];
        const runePosition = selected.runePosition;
        const adjustedCaps = adjustCapabilitiesByRunes(selected.capacidades, selected.rune, getRuneCount);
        const colorId = null;
        const enemy = {
          uuid: uuid,
          name: selected.nombre,
          id: selected.id,
          rune: selected.rune,
          imagen: selected.imagen,
          runePosition,
          position: runeIndex,
          categoria: category,
          comportamiento: behaviorType,
          vida: totalVida,
          vidaMax: totalVida,
          movimiento: selected.movimiento,
          ataque: selected.ataque,
          color: selected.color,
          inmunidad: selected.inmunidad,
          tipo_ataque: selected.tipo_ataque,
          capacidades: adjustedCaps,
          capacidadesOriginales: selected.capacidades,
          auras: selected.auras,
          size: selected.size,
          ringColor: colorId,
          cara: selected.cara,
          estadosAlterados: initialStates
        };
        if (ver === 'show') showToast(selected);
        placeEnemyWithDarkness({ enemy });
        // 👉 Añadir cartas de ataque del señor supremo:
        placeOverlordCards(selected, uuid);
        return;
    } else if (selected.categoria === 'hero') {
      
        const totalVida = selected.vida * (numHeroes);
        const runeIndex = runesColorMap[selected.rune];
        const runePosition = selected.runePosition;
        const adjustedCaps = adjustCapabilitiesByRunes(selected.capacidades, selected.rune, getRuneCount);
        const enemy = {
          uuid: uuid,
          name: selected.nombre,
          id: selected.id,
          rune: selected.rune,
          imagen: selected.imagen,
          runePosition,
          position: runeIndex,
          categoria: category,
          comportamiento: behaviorType,
          vida: totalVida,
          vidaMax: totalVida,
          movimiento: selected.movimiento,
          ataque: selected.ataque,
          color: selected.color,
          inmunidad: selected.inmunidad,
          tipo_ataque: selected.tipo_ataque,
          capacidades: adjustedCaps,
          capacidadesOriginales: selected.capacidades,
          auras: selected.auras,
          size: selected.size,
          ringColor: colorId,
          cara: selected.cara,
          estadosAlterados: initialStates
        };
        if (ver === 'show') showToast(selected);
        placeEnemyWithDarkness({ enemy });
        // 👉 Añadir cartas de ataque del comandante:
        placeCommanderCards(selected, uuid);
        placeFallenHeroCards(selected, uuid);
        return;
    } else if (selected.categoria === 'jefe') {
        const runeIndex = runesColorMap[selected.rune];
        const runePosition = selected.runePosition;
        const adjustedCaps = adjustCapabilitiesByRunes(selected.capacidades, selected.rune, getRuneCount);
        if (selected.rune === 'acecho'){
          const totalVida = selected.vida;
          const enemy = {
            uuid: uuid,
            name: selected.nombre,
            id: selected.id,
            rune: selected.rune,
            imagen: selected.imagen,
            runePosition,
            position: runeIndex,
            categoria: category,
            comportamiento: behaviorType,
            vida: totalVida,
            vidaMax: totalVida,
            movimiento: null,
            ataque: selected.ataque,
            color: selected.color,
            inmunidad: selected.inmunidad,
            tipo_ataque: null,
            capacidades: adjustedCaps,
            capacidadesOriginales: selected.capacidades,
            auras: selected.auras,
            size: selected.size,
            ringColor: null,
            cara: null,
            estadosAlterados: initialStates
          };

          placeEnemyWithDarkness({ enemy });
          await handleFamineHorsemanEntry(selected);
       
          return;
          
        } else if (selected.rune === 'jefe'){
          // Al añadir un Jefe manualmente se pregunta si se limpia el medidor
          // de enemigos (y las runas colocadas) o se conserva el estado actual.
          const preserveEnemyTrack = Boolean(options.preserveEnemyTrack);
          const clearEnemyTrack = !preserveEnemyTrack && (ver !== 'show' || await appConfirm(`${ti.bossClearEnemiesQuestion}`, {
            title: ti.bossClearEnemiesTitle || 'Medidor de Iniciativa de Enemigos',
            confirmLabel: ti.bossClearEnemiesConfirm || 'Limpiar',
            cancelLabel: ti.bossClearEnemiesCancel || 'Dejar actual',
          }));
          // Los jefes del juego base usan cubos de trauma/maldición; los de
          // campañas posteriores (Despertar) no pasan por esas preguntas.
          const useCubes = selected.expansionId === 'base'
            || ['wermunggdir', 'aralhezec', 'plague_horsemen_final', 'war_horsemen_final', 'famine_horsemen_final', 'death_horsemen_final'].includes(selected.id);
          const cubosTrauma = useCubes
            ? (parseInt(await appPrompt(`${ti.cubosTrauma}`, '0', { title: ti.cubosTrauma || 'Cubos de trauma' }), 10) || 0)
            : 0;
          const subTotalTrauma = useCubes ? cubosTrauma * selected.cubo_T : 0;
          const cubosMaldicion = useCubes
            ? (parseInt(await appPrompt(`${ti.cubosMaldicion}`, '0', { title: ti.cubosMaldicion || 'Cubos de maldición' }), 10) || 0)
            : 0;
          const subTotalMaldicion = useCubes ? cubosMaldicion * selected.cubo_M : 0;
          const subTotalVida = selected.vida * (numHeroes);
          const totalVida = subTotalVida + subTotalTrauma + subTotalMaldicion;

          const enemy = {
            uuid: uuid,
            name: selected.nombre,
            id: selected.id,
            rune: selected.rune,
            imagen: selected.imagen,
            runePosition,
            position: runeIndex,
            categoria: category,
            comportamiento: behaviorType,
            bossRune: selected.id === 'soul_harvester_boss' ? 'gris' : undefined,
            bossBaseImmunities: selected.id === 'soul_harvester_boss' ? [...(selected.inmunidad || [])] : undefined,
            bossRuneLostImmunities: selected.id === 'soul_harvester_boss' ? [] : undefined,
            vida: totalVida,
            vidaMax: totalVida,
            movimiento: null,
            ataque: selected.ataque,
            color: selected.color,
            inmunidad: selected.inmunidad,
            tipo_ataque: null,
            capacidades: adjustedCaps,
            capacidadesOriginales: selected.capacidades,
            auras: selected.auras,
            size: selected.size,
            ringColor: null,
            cara: null,
            estadosAlterados: initialStates
          };
          //if (ver === 'show') showToast(selected);
          if (clearEnemyTrack) {
            // 1- Eliminar cartas de Runa
            resetPlacedRunes();
            // 2- Eliminar monstruos
            resetPlacedEnemies();
          }
          // 3- Colocar carta de Jefe
          placeEnemyWithDarkness({ enemy });
          // 👉 Añadir cartas de ataque del jefe:
          placeBossCards(selected, uuid);
          await handleFamineHorsemanEntry(selected, {
            askVentaja: Boolean(options.askFamineVentaja),
          });
          // 4- Esbirros
          spawnBossEnemies(selected.numInvoca, selected.invoca, selected.catInvoca);
          // 5- Colocar Runas
          if (selected.robaRunas > 0){
            drawMultipleTiles(selected.robaRunas);
            showScenarioToast(`⚡ ${ti.consecuencias}: ${getEnemyName(selected.id)} ${ti.Roba} ${selected.robaRunas} ${ti.runes}`);
          }
          
          // 6- Consecuencias
          if (selected.consecuencias === "SI") {
            let vidaReducida = 0;
          
            // Pregunta 1: Rompereliquias
            const romperReliquias = await appConfirm(`${ti.activaRompe}`, {
      title: ti.consecuencias || 'Consecuencias',
      confirmLabel: ti.si || 'Sí',
      cancelLabel: ti.no || 'No',
    });
            if (romperReliquias) {
              vidaReducida += 15 * numHeroes;
            }
          
            // Pregunta 2: Amantes reunidos
            const amantesReunidos = await appConfirm(`${ti.activaAmantes}`, {
      title: ti.consecuencias || 'Consecuencias',
      confirmLabel: ti.si || 'Sí',
      cancelLabel: ti.no || 'No',
    });
            if (amantesReunidos) {
              vidaReducida += 15 * numHeroes;
            }
          
            // Pregunta 3: Dúo Dinámico
            const duoDinamico = await appConfirm(`${ti.activaDuo}`, {
      title: ti.consecuencias || 'Consecuencias',
      confirmLabel: ti.si || 'Sí',
      cancelLabel: ti.no || 'No',
    });
            if (duoDinamico) {
              showScenarioToast(`${ti.textoDuo}`);
              const leader = (trackerData.placedHeroes || []).find((hero) => (
                ['lider', 'guardian'].includes(trackerData.roles?.[hero.id])
              )) || (trackerData.heroes || []).find((heroId) => (
                ['lider', 'guardian'].includes(trackerData.roles?.[heroId])
              ));
              const leaderId = typeof leader === 'string' ? leader : leader?.id;
              const existingIds = new Set((trackerData.companions || []).map((entry) => entry.id));
              const darenOptions = getCompanionsForExpansions(selectedExpansions)
                .filter((companion) => getCompanionGroup(companion) === 'daren_hero' && !existingIds.has(companion.id));
              if (leaderId && darenOptions.length > 0) {
                const chosen = await chooseDuoDarenCompanion(darenOptions);
                if (chosen) {
                  setTrackerData((prev) => {
                    if ((prev.companions || []).some((entry) => entry.id === chosen.id)) return prev;
                    const order = (prev.companions || []).filter((entry) => entry.heroId === leaderId).length;
                    return {
                      ...prev,
                      companions: [...(prev.companions || []), createCompanionEntry(chosen, leaderId, order)],
                    };
                  });
                }
              } else if (!leaderId) {
                showScenarioToast(ti.duoNoLeader || 'No hay ningún héroe con el rol de Líder para el Dúo Dinámico.');
              }
            }
          
            // Aplicar reducción de vida si corresponde
            if (vidaReducida > 0) {
              enemy.vida = Math.max(0, enemy.vida - vidaReducida);
              //enemy.vidaMax = Math.max(0, enemy.vidaMax - vidaReducida);
              showScenarioToast(`⚡ ${ti.consecuencias}: ${getEnemyName(selected.id)} ${ti.pierde} ${vidaReducida} ${ti.pH}`);
            }
          }
          if (selected.id === 'war_horsemen_final') {
            await handleDeathHorsemanFinalConsequences();
          }
          // 7- Iniciar turno
          if (!options.skipTurnRestart) restartTurnOrder();
          return uuid;
        }
   
    }
    
    const runeIndex = runesColorMap[selected.rune];
    const runePosition = selected.runePosition;
    const adjustedCaps = adjustCapabilitiesByRunes(selected.capacidades, selected.rune, getRuneCount);
    
    placeEnemyWithDarkness({
      enemy: {
        uuid: uuid,
        name: selected.nombre,
        id: selected.id,
        rune: selected.rune,
        imagen: selected.imagen,
        runePosition,
        position: runeIndex,
        categoria: category,
        comportamiento: behaviorType,
        specialBehavior: selected.specialBehavior,
        silentSummon,
        vida: resolveEnemyVida(selected.vida),
        vidaMax: resolveEnemyVida(selected.vida),
        movimiento: selected.movimiento,
        ataque: selected.ataque,
        color: selected.color,
        inmunidad: selected.inmunidad,
        tipo_ataque: selected.tipo_ataque,
        capacidades: adjustedCaps,
        capacidadesOriginales: selected.capacidades,
        auras: selected.auras,
        size: selected.size,
        ringColor: colorId,
        cara: selected.cara,
        estadosAlterados: initialStates
      }
    });
    if (ver === 'show') showToast(selected);
  };
  
  const handleRandomCommander = (filters = {}) => {
    const enabledExpansions = Array.isArray(filters.expansionIds) ? filters.expansionIds : null;
    const candidates = getCommanderCandidates({
      selectedEnemyIds: trackerData.enemies || [],
    }).filter((commander) => (
      !enabledExpansions || enabledExpansions.includes(commander.expansionId)
    ));
    if (candidates.length === 0) {
      showScenarioToast(`⚠ ${ti.noCommanders || 'No hay comandantes seleccionados en esta campaña.'}`);
      return;
    }
    const selected = candidates[Math.floor(Math.random() * candidates.length)];
    const uuid = createId();
    const isBig = selected.size === 'grande';
    const colorId = assignColorToEnemy(uuid, isBig);
    const initialStates = getEnemyStatusCatalog().map(estado => ({ id: estado.id, count: 0 }));
    const placeRandomCommander = (result) => {
      const pcValue = typeof result === 'number' ? result : result?.pcValue;
      const deck = typeof result === 'object' ? result?.deck : null;
      const rawMultiplier = typeof result === 'object' ? Number(result?.multiplier) : 1;
      const multiplier = Number.isFinite(rawMultiplier) && rawMultiplier >= 0 ? rawMultiplier : 1;
      const baseVida = commanderNoPc.includes(selected.id)
        ? selected.vida
        : selected.vida * ((Number.isFinite(pcValue) ? pcValue : 0) + multiplier * numHeroes);
      const totalVida = baseVida;
      const runeIndex = runesColorMap[selected.rune];
      const runePosition = selected.runePosition;
      const adjustedCaps = adjustCapabilitiesByRunes(selected.capacidades, selected.rune, getRuneCount);
      const enemy = {
        uuid: uuid,
        name: selected.nombre,
        id: selected.id,
        rune: selected.rune,
        imagen: selected.imagen,
        runePosition,
        position: runeIndex,
        categoria: selected.categoria,
        comportamiento: selected.comportamiento,
        specialBehavior: selected.specialBehavior,
        vida: totalVida,
        vidaMax: totalVida,
        movimiento: selected.movimiento,
        ataque: selected.ataque,
        color: selected.color,
        inmunidad: selected.inmunidad,
        tipo_ataque: selected.tipo_ataque,
        capacidades: adjustedCaps,
        capacidadesOriginales: selected.capacidades,
        auras: selected.auras,
        size: selected.size,
        ringColor: colorId,
        cara: selected.cara,
        estadosAlterados: initialStates
      };
      showToast(enemy);
      placeEnemyWithDarkness({ enemy });
      // 👉 Añadir cartas de ataque del comandante:
      placeCommanderCards(selected, uuid, false, deck);
    };

    if (commanderNoPc.includes(selected.id)) {
      placeRandomCommander(null);
      return;
    }
    openCommanderPCModal(placeRandomCommander);
  };

  const placeCommanderCards = (
    enemy,
    commanderUUID,
    isTurnActivation = false,
    deckOverride = null,
    pairedEnemyTarget = null,
  ) => {
    const targets = [{ enemy, uuid: commanderUUID }];
    if (pairedEnemyTarget?.enemy && pairedEnemyTarget?.uuid) targets.push(pairedEnemyTarget);
    const enemyId = enemy.id;
    const enemyColor = enemy.color;
    const defaultDeck = CARTAS_COMANDANTE.filter((card) => (
      enemy.expansionId === 'apocalypse_awakenings'
        ? card.expansionId === 'apocalypse_awakenings'
        : card.expansionId === 'base'
    ));
    const originDeck = Array.isArray(deckOverride) && deckOverride.length
      ? deckOverride
      : (Array.isArray(enemy.commanderDeckOrigin)
        ? enemy.commanderDeckOrigin
          .map((id) => CARTAS_COMANDANTE.find((card) => card.id === id))
          .filter(Boolean)
        : (defaultDeck.length ? defaultDeck : CARTAS_COMANDANTE));
    const deck = originDeck.length ? originDeck : CARTAS_COMANDANTE;
    const originIds = deck.map((card) => card.id);
    const shuffled = shuffleCards(deck);
    const selected = shuffled.slice(0, numHeroes);
    const remaining = shuffled.slice(numHeroes).map((card) => card.id);
    const nombreCommander = getEnemyName(enemyId, enemyColor);
    const commanderDatas = targets.map(({ enemy: targetEnemy, uuid: targetUUID }) => ({
      ...targetEnemy,
      uuid: targetUUID,
      displayName: getEnemyName(targetEnemy.id, targetEnemy.color),
    }));
    const nuevas = selected.map((carta) => {
      const ownerByPosition = commanderDatas.find((data) => (
        data.id === COMMANDER_PAIR_OWNER_BY_POSITION[carta.runePosition]
      ));
      const owner = targets.length > 1 && isPairedCommanderId(enemyId)
        ? ownerByPosition || commanderDatas[0]
        : commanderDatas[0];
      return buildCommanderAttackEntry(carta, owner);
    });
    const msgWar = ti.voragineWarning.replace('{name}', nombreCommander);
    if (isTurnActivation) {
      setWarningMessage(msgWar);
      setTimeout(() => setWarningMessage(null), 3000);
    }
    setPlacedEnemies((prev) => {
      const targetUUIDs = new Set(targets.map(({ uuid: targetUUID }) => targetUUID));
      const withDeck = prev.map((entry) => (
        targetUUIDs.has(entry.enemy.uuid)
          ? {
            ...entry,
            enemy: {
              ...entry.enemy,
              commanderDeck: remaining,
              commanderDeckOrigin: originIds,
              commanderDiscard: [],
            },
          }
          : entry
      ));
      return [...withDeck, ...nuevas];
    });
    nuevas.forEach(carta => {
      setTimeout(() => clearCardHighlight(carta.enemy.uuid), 1500);
    });
  };

  const placeOverlordCards = (enemy, overlordUUID, isTurnActivation = false) => {
    const enemyId = enemy.id;
    const enemyColor = enemy.color;
    const shuffled = shuffleCards(getOverlordDeck(enemy.id));
    const selected = shuffled.slice(0, numHeroes);
    const remaining = shuffled.slice(numHeroes).map(card => card.id);
    const origin = shuffled.map(card => card.id);
    const nombreOverlord = getEnemyName(enemyId, enemyColor);
    const overlordData = { ...enemy, uuid: overlordUUID, displayName: nombreOverlord };
    const nuevas = selected.map(card => buildCommanderAttackEntry(card, overlordData));

     // 1. Mostrar mensaje visual temporal
      // ✅ Mostrar mensaje SOLO si viene de un turno (reinvocación)
    const msgWar = ti.voragineWarning.replace('{name}', nombreOverlord);
    if (isTurnActivation) {
      setWarningMessage(msgWar);
      setTimeout(() => setWarningMessage(null), 3000);
    }
    // 2. Añadir nuevas cartas
    setPlacedEnemies(prev => {
      const withDeck = prev.map(entry => (
        entry.enemy.uuid === overlordUUID
          ? {
            ...entry,
            enemy: {
              ...entry.enemy,
              commanderDeck: remaining,
              commanderDeckOrigin: origin,
              commanderDiscard: [],
            },
          }
          : entry
      ));
      return [...withDeck, ...nuevas];
    });
    nuevas.forEach(carta => {
      setTimeout(() => clearCardHighlight(carta.enemy.uuid), 1500);
    });
  };

  const placeFallenHeroCards = async (enemy, heroUUID, isTurnActivation = false) => {
    const enemyId = enemy.id;
    const enemyColor = enemy.color;
    const enemyCat = enemy.categoria;
    const nombreHeroe = getEnemyName(enemyId, enemyColor);
    const initialStates = getEnemyStatusCatalog().map(estado => ({ id: estado.id, count: 0 }));
    const nuevasCartas = [];
  
    for (const carta of CARTAS_HEROE_CAIDO) {
      const nombreTraducido = (ta && ta.nombre && ta.nombre[carta.id]) || carta.nombre || carta.id;
      const confirmar = await appConfirm(`${ti.cumpleCondiciones} ${nombreTraducido}?`, { title: ti.cumpleCondiciones || 'Confirmar' });
      
      if (confirmar) {
        nuevasCartas.push({
          enemy: {
            uuid: createId(),
            id: carta.id,
            nombre: carta.nombre,
            capacidades: carta.capacidades,
            lista_capacidad: carta.lista_capacidad,
            rune: carta.rune,
            runePosition: carta.runePosition,
            categoria: enemyCat,
            position: runesColorMap[carta.rune],
            tipo: 'fallenHero',
            sourceEnemyUUID: heroUUID,
            nombreEnemy: nombreHeroe,
            highlight: true,
            estadosAlterados: initialStates
          },
        });
      }
    }
  
    if (nuevasCartas.length > 0) {
      const msg = ti.voragineWarning.replace('{name}', nombreHeroe);
      if (isTurnActivation) {
        setWarningMessage(msg);
        setTimeout(() => setWarningMessage(null), 3000);
      }

      setPlacedEnemies(prev => [...prev, ...nuevasCartas]);
  
      nuevasCartas.forEach(carta => {
        setTimeout(() => clearCardHighlight(carta.enemy.uuid), 1500);
      });
    }
  };

  const placeBossCards = (enemy, bossUUID, isTurnActivation = false) => {
    const enemyId = enemy.id;
    const enemyColor = enemy.color;
    // Los Encuentros Finales de Jinete comparten el mazo de su versión estándar.
    const deckEnemyId = enemyId === 'plague_horsemen_final'
      ? 'plague_horsemen'
      : enemyId === 'war_horsemen_final'
        ? 'war_horsemen'
        : getFamineHorsemanDeckId(enemyId);
  
    // 🔍 Filtrar cartas de este jefe según su id
    const cartasJefe = CARTAS_JEFE.filter(c => c.idJefe === deckEnemyId && (!c.cara || c.cara === 'A'));
  
    const nombreBoss = getEnemyName(enemyId, enemyColor);
    const shuffled = shuffleCards(cartasJefe);
    const selected = shuffled.slice(0, numHeroes);
    const remaining = shuffled.slice(numHeroes).map(card => card.id);
    const origin = shuffled.map(card => card.id);
    const bossData = { ...enemy, uuid: bossUUID, displayName: nombreBoss };
  
    const nuevas = selected.map(card => buildCommanderAttackEntry(card, bossData));
    const msgBoss = ti.bossWarning
      ? ti.bossWarning.replace("{name}", nombreBoss)
      : `${nombreBoss} ha revelado sus cartas de jefe`;
  
    if (isTurnActivation) {
      setWarningMessage(msgBoss);
      setTimeout(() => setWarningMessage(null), 3000);
    }
  
    setPlacedEnemies(prev => {
      const withDeck = prev.map(entry => (
        entry.enemy.uuid === bossUUID
          ? {
            ...entry,
            enemy: {
              ...entry.enemy,
              commanderDeck: remaining,
              commanderDeckOrigin: origin,
              commanderDiscard: [],
            },
          }
          : entry
      ));
      return [...withDeck, ...nuevas];
    });
  
    // 🔦 Quitar highlight tras un rato
    nuevas.forEach(carta => {
      setTimeout(() => clearCardHighlight(carta.enemy.uuid), 1500);
    });
  };


  const handleAddRuneCard = (
    runeCard,
    timeToken,
    timeTokens = 0,
    scenarioMonsterOverride = scenarioMonster,
    options = {},
  ) => {
    const initialStates = getEnemyStatusCatalog().map(estado => ({ id: estado.id, count: 0 }));
    const tiempoInicial = timeTokens || (timeToken ? 2 : 0);
    if (tiempoInicial > 0) {
      const idxTiempo = initialStates.findIndex(e => e.id === "TIEMPO");
      if (idxTiempo !== -1) initialStates[idxTiempo].count = tiempoInicial;
    }
    const specialMechanicTokens = Math.max(0, Number(options.specialMechanicTokens) || 0);
    if (specialMechanicTokens > 0) {
      const idxEspecial = initialStates.findIndex(e => e.id === 'MECANICA_ESPECIAL');
      if (idxEspecial !== -1) initialStates[idxEspecial].count = specialMechanicTokens;
    }
    const newRune = {
      ...runeCard,
      uuid: createId(),
      colorIndex: 10,
      estadosAlterados: initialStates
    };
    if (options.preventTurnFlip) newRune.preventTurnFlip = true;
    const needsScenarioMonster = runeCard.tipo === 'incursion' && !runeCard.incursion?.fixedMonsterId;
    if (needsScenarioMonster && scenarioMonsterOverride?.id) {
      newRune.scenarioMonsterId = scenarioMonsterOverride.id;
    }

    placeRune({ rune: newRune });
    if (newRune.tipo === 'defensa'){
      initializeDecks();
    };
    
  };

  const SCENE_BADGE_COLORS = {
    blanco: 'blanco',
    gris: 'gris',
    negro: 'negro',
    comandante: 'dorado',
    dorado: 'dorado',
    esbirro: 'azul_claro',
    escenario: 'violeta',
    violeta: 'violeta',
    señor: 'morado',
    morado: 'morado',
  };
  const SCENE_BADGE_INITIALS = {
    blanco: 'B', gris: 'G', negro: 'N',
    comandante: 'D', dorado: 'D',
    esbirro: 'A', azul_claro: 'A',
    escenario: 'V', violeta: 'V',
    señor: 'M', morado: 'M',
  };

  const getSceneEnemyPool = (group, randomFilters = {}) => {
    const expansionFilter = !group.enemyId && Array.isArray(randomFilters.expansionIds)
      ? new Set(randomFilters.expansionIds)
      : null;
    const behaviorFilter = !group.enemyId && !group.behavior && Array.isArray(randomFilters.behaviors)
      ? new Set(randomFilters.behaviors)
      : null;
    const allowed = new Set([
      ...(enemies || []),
      ...enemiesInSelectedExpansions.map((entry) => entry.id),
    ]);
    return ENEMIES.filter((entry) => (
      entry.tipo === 'enemigo'
      && entry.cara !== 'B'
      && entry.color === group.color
      && entry.categoria === group.category
      && allowed.has(entry.id)
      && (group.allowScenarioMonster || entry.id !== scenarioMonster?.id)
      && !(bodyBlockActive && entry.id.startsWith('skeleton_archer'))
      && (!group.enemyId || entry.id === group.enemyId)
      && (!group.behavior || (entry.comportamiento || 'estandar') === group.behavior)
      && (!expansionFilter || expansionFilter.has(entry.expansionId))
      && (!behaviorFilter || behaviorFilter.has(entry.comportamiento || 'estandar'))
    ));
  };

  const spawnSceneEnemies = async (scene, randomFilters = {}) => {
    const totalHeroes = Math.max(1, Math.min(5, numHeroes || 1));
    const orderByColor = {};
    // Simulamos los anillos ya ocupados para que cada invocación de la misma
    // escena reciba un color distinto y el siguiente pueda seguir asignando.
    const simulatedSmall = [...usedColors];
    const simulatedBig = [...usedColorsBig];
    const fixedEnemyCounts = {};
    const groupSets = Array.isArray(scene.fixedEnemies) && scene.fixedEnemies.length > 0
      ? [scene.fixedEnemies]
      : Array.from({ length: totalHeroes }, (_, index) => scene.enemiesByHeroes?.[index + 1] || []);
    for (const groups of groupSets) {
      for (const group of groups) {
        const pool = getSceneEnemyPool(group, randomFilters);
        for (let copy = 0; copy < (group.quantity || 1); copy += 1) {
          if (pool.length === 0) continue;
          const selected = pool[Math.floor(Math.random() * pool.length)];
          const isFixed = Boolean(group.enemyId);
          let fixedCount = null;
          let colorOrder = null;
          // Los enemigos fijos usan un contador por tipo; no consumen el contador
          // por color reservado a las invocaciones aleatorias.
          if (isFixed) {
            fixedEnemyCounts[selected.id] = (fixedEnemyCounts[selected.id] || 0) + 1;
            fixedCount = fixedEnemyCounts[selected.id];
          } else {
            const colorKey = selected.color || 'unknown';
            orderByColor[colorKey] = (orderByColor[colorKey] || 0) + 1;
            colorOrder = orderByColor[colorKey];
          }
          const isBig = selected.size === 'grande';
          const ringColor = getNextAvailableColorSimulated(isBig, simulatedSmall, simulatedBig) || 'noColor';
          if (ringColor !== 'noColor') {
            (isBig ? simulatedBig : simulatedSmall).push(ringColor);
          }
          await handleManualEnemyAdd(
            selected.id,
            selected.comportamiento,
            selected.categoria,
            'NoShow',
            ringColor,
          );
          const enemyName = getEnemyName(selected.id, selected.color, selected.nombre);
          const categoryLabel = tc?.[selected.categoria] || selected.categoria;
          const message = `${enemyName} · ${categoryLabel}`;
          const color = SCENE_BADGE_COLORS[selected.color] || selected.color;
          const initial = SCENE_BADGE_INITIALS[selected.color] || '?';
          const badge = isFixed ? null : {
            label: `${initial}${colorOrder}`,
            color,
            title: `${enemyName} · ${categoryLabel}`,
          };
          const meta = {
            badge,
            summon: {
              name: enemyName,
              ringColor: ringColor === 'noColor' ? null : ringColor,
              category: categoryLabel,
              ...(isFixed ? { fixed: true, enemyId: selected.id, count: fixedCount } : {}),
            },
            round: roundRef.current,
            turn: turnIndex,
          };
          if (!replaceLastGameLog('summon', message, meta)) {
            appendGameLog('summon', message, meta);
          }
        }
      }
    }
  };

  const resetSpecialMechanics = () => {
    resetErradenEvent();
    resetSorpresaEvent();
    resetCorruptShipEvent();
    resetSwanShipEvent();
    resetSiegeEvent();
    resetPaleDeathEvent();
    resetGilGaroth();
    setGilGarothCardNumber(null);
    resetCallToArms();
    resetFlickeringBoarDeck();
    resetUnawareMonsters();
    resetPolymorphDeckMechanic();
    resetPolymorphMonsterDeckFull();
    resetSharedLifeline();
    setPendingPolymorphCard(null);
    resetGenerationPoints();
    resetMagicCannons();
    resetTerribleCannons();
    deactivateVisionClara();
    setEternalDarknessActive(false);
    setDeathCloudActive(false);
    setBodyBlockActive(false);
    resetAldeanos();
    setMistsSofocantesActive(false);
    setScenarioMonster(null);
    eternalDarknessRef.current = false;
    sceneEternalDarknessRef.current = false;
  };

  const runSequentialCleanup = () => {
    const runeSequence = usedTiles.map((tile) => tile.runa);
    resetEnemySession();
    resetPlacedRunes();
    resetGameState();
    resetNodeMechanics();
    resetSpecialMechanics();

    const keptStates = new Set(getAdventurePreservedStateIds(mainBox || 'core'));
    (trackerData.heroes || []).forEach((heroId) => {
      const extras = getHeroExtras(heroId);
      if (!extras) return;
      updateHeroExtras(heroId, {
        vida: extras.vidaMax ?? extras.vida,
        estados: (extras.estados || []).filter((estado) => keptStates.has(estado?.id || estado)),
        estadosAlterados: (extras.estadosAlterados || []).filter((estado) => keptStates.has(estado?.id)),
        cubos: { ...(extras.cubosMax || {}) },
      });
    });
    setTrackerData((prev) => ({
      ...prev,
      companions: (prev.companions || [])
        .filter((companion) => companion.type !== 'mascota')
        .map((companion) => ({
          ...companion,
          vida: companion.vidaMax ?? companion.vida,
          estadosAlterados: [],
          estados: [],
        })),
      followers: (prev.followers || [])
        .filter((follower) => !isCohortFollower(follower.id))
        .map((follower) => ({
          ...follower,
          vida: follower.vidaMax ?? follower.vida,
          estadosAlterados: [],
          estados: [],
        })),
    }));
    refreshHeroExtras();
    return runeSequence;
  };

  const applySceneMechanicActivations = (scene) => {
    if (scene.gilGaroth) addGilGaroth();
    if (scene.callToArms) {
      activateCallToArms();
      (scene.callToArmsPnjKinds || []).forEach((kind) => addCallToArmsPnj(kind));
    }
    if (scene.activateUnaware) {
      activateUnawareMonsters();
      if (scene.unawareFace) setUnawareFace(scene.unawareFace);
    } else if (scene.unawareFace) {
      setUnawareFace(scene.unawareFace);
    }
  };

  const ensureSceneNodeCount = (scene, prepared) => {
    const expected = Math.max(0, Number(scene.nodes) || 0);
    const missing = expected - (prepared.nodes?.length || 0);
    if (missing > 0) addEmptyDarknessNodes(missing);
    return prepared;
  };

  const activateScene = async (scene, randomFilters = {}) => {
    const sequentialHandled = Boolean(scene.sequential);
    const needsSceneReset = !sequentialHandled && (
      scene.forceSceneReset
      || (!scene.preserveBoard && !scene.preserveRunesOnly && shouldResetSceneBoard(scene.id))
    );
    const forceSceneCards = needsSceneReset || sequentialHandled;
    if (sequentialHandled) {
      const runeSequence = runSequentialCleanup();
      resetTurnAndHistory();
      const randomize = await appConfirm(
        ti.sequentialAdventureRuneQuestion || '¿Cómo quieres colocar las runas contadas?',
        {
          title: ti.sequentialAdventureTitle || 'Aventura Secuencial',
          confirmLabel: ti.sequentialAdventureRandom || 'Aleatorio',
          cancelLabel: ti.sequentialAdventureSame || 'Misma distribución',
        },
      );
      restoreRunesFromSequence(runeSequence, randomize);
      await new Promise((resolve) => { window.setTimeout(resolve, 250); });
    } else if (needsSceneReset) {
      resetEnemySession();
      resetPlacedRunes();
      resetGameState();
      resetNodeMechanics();
      resetSpecialMechanics();
    } else if (scene.preserveRunesOnly) {
      resetEnemySession();
      resetPlacedRunes();
      resetNodeMechanics();
      resetSpecialMechanics();
    } else if (scene.clearEnemiesBefore) {
      resetEnemySession();
    }

    if (scene.prepareWermunggdir || scene.prepareFinalBoss) {
      resetEnemySession();
      resetPlacedRunes();
      const keptStates = new Set(getAdventurePreservedStateIds(mainBox || 'core'));
      (trackerData.heroes || []).forEach((heroId) => {
        const extras = getHeroExtras(heroId);
        if (!extras) return;
        const cubos = Object.fromEntries(
          Object.entries(extras.cubosMax || {}).map(([key, value]) => [key, value || 0]),
        );
        updateHeroExtras(heroId, {
          vida: extras.vidaMax,
          cubos,
          estados: (extras.estados || []).filter((estado) => keptStates.has(estado?.id || estado)),
          estadosAlterados: (extras.estadosAlterados || []).filter((estado) => keptStates.has(estado?.id)),
        });
      });
      setTrackerData((prev) => ({
        ...prev,
        companions: (prev.companions || []).map((companion) => ({
          ...companion,
          vida: companion.vidaMax ?? companion.vida,
          estados: (companion.estados || []).filter((estado) => keptStates.has(estado?.id || estado)),
          estadosAlterados: (companion.estadosAlterados || []).filter((estado) => keptStates.has(estado?.id)),
        })),
      }));
      refreshHeroExtras();
      if (scene.deactivateHostMonster) desactivaHuesped();
    }

    if (scene.returnActiveNodes) {
      nodosOscuridad
        .filter((nodo) => nodo.estado === 'activa')
        .forEach((nodo) => placeTilesFromNodoOscuridadToTrack(nodo.id));
    }
    if (scene.clearRunes) resetPlacedRunes();

    // En el enfrentamiento final el jefe limpia runas y monstruos al colocarse;
    // por eso su preparación se hace después de invocar a los enemigos.
    if (scene.setupAfterEnemies) {
      await spawnSceneEnemies(scene, randomFilters);

      const runeCard = resolveSceneRuneCard(scene);
      if (runeCard) {
        handleAddRuneCard(runeCard, false, scene.timeTokens || 0, scenarioMonster, {
          specialMechanicTokens: scene.specialMechanicTokens || 0,
          preventTurnFlip: scene.preventTurnFlip,
        });
      }

      const prepared = ensureSceneNodeCount(
        scene,
        placeSceneRunes(scene.runesPerColor || 0, scene.nodes || 0, { fresh: forceSceneCards }),
      );
      if (scene.controlAreas) initializeControlPoints(needsSceneReset);

      if (scene.incursionId || scene.incursionCard) {
        const incursion = resolveSceneIncursion(scene);
        if (incursion) {
          const sceneMonster = scene.scenarioMonsterId
            ? ENEMIES.find((entry) => entry.id === scene.scenarioMonsterId && entry.cara !== 'B')
            : null;
          const incursionMonster = incursion.monsterId
            ? ENEMIES.find((entry) => (
              entry.id === incursion.monsterId
              && entry.cara !== 'B'
              && (entry.scenario === 'escenario' || entry.color === 'escenario')
            ))
            : null;
          handleAddRuneCard(incursion, false, 0, incursionMonster || sceneMonster || scenarioMonster, {
            preventTurnFlip: scene.preventTurnFlip,
          });
        }
      }
      if (scene.scenarioMonsterId) {
        const monster = ENEMIES.find((entry) => entry.id === scene.scenarioMonsterId && entry.cara !== 'B');
        if (monster) setScenarioMonster(monster);
      }
      (scene.generationColors || []).forEach((color) => {
        addGenerationPoint(color);
        if (scene.magicCannons) {
          const existing = magicCannons.find((cannon) => cannon.color === color);
          if (existing) setMagicCannonLoaded(existing.id, false);
          else addMagicCannon(color, false);
        }
      });
      (scene.cannonColors || []).forEach((color) => {
        const existing = magicCannons.find((cannon) => cannon.color === color);
        if (existing) setMagicCannonLoaded(existing.id, true);
        else addMagicCannon(color, true);
      });
      applySceneMechanicActivations(scene);

      const title = scene.titleKey ? (ti[scene.titleKey] || scene.titleEn) : scene.titleEn;
      showScenarioToast(`🎬 ${title}${prepared.placed.length ? ` · ${prepared.placed.length} runas en el track` : ''}${prepared.nodes.length ? ` · ${prepared.nodes.length} Nodos activos` : ''}`);
      return;
    }

    const runeCard = resolveSceneRuneCard(scene);
    if (runeCard && (forceSceneCards || !placedRunes.some((entry) => entry.rune.id === runeCard.id))) {
      handleAddRuneCard(runeCard, false, scene.timeTokens || 0, scenarioMonster, {
        specialMechanicTokens: scene.specialMechanicTokens || 0,
        preventTurnFlip: scene.preventTurnFlip,
      });
    }

    // Las runas se colocan primero y los Nodos se forman después con las runas
    // que ya están en el track.
    const prepared = sequentialHandled && !(scene.runesPerColor || scene.nodes)
      ? { placed: [], nodes: [], remaining: [] }
      : ensureSceneNodeCount(
        scene,
        placeSceneRunes(scene.runesPerColor || 0, scene.nodes || 0, { fresh: needsSceneReset }),
      );
    if (scene.controlAreas) initializeControlPoints(needsSceneReset);
    if (scene.controlAreaSpawn) initializeSpawnPoints('runa', needsSceneReset, prepared.remaining);
    if (scene.controlAreaKeys) initializeRuneKeys(needsSceneReset);
    if (scene.darknessPiles) initializeDarknessPiles(scene.darknessPiles, scene.activeDarknessPiles || 0, needsSceneReset, true);
    if (scene.addBuriedSurpriseDeck) addSorpresaEvent();
    if (scene.defenseCard) {
      const defense = DEFENSA.find((card) => card.cara === 'A');
      if (defense) handleAddRuneCard(defense, false, scene.defenseTimeTokens || 0);
    }

    if (scene.clearHeroStatesPreserving) {
      const keptStates = new Set(getAdventurePreservedStateIds(mainBox || 'core'));
      (trackerData.heroes || []).forEach((heroId) => {
        const extras = getHeroExtras(heroId);
        if (!extras) return;
        updateHeroExtras(heroId, {
          estados: (extras.estados || []).filter((estado) => keptStates.has(estado?.id || estado)),
          estadosAlterados: (extras.estadosAlterados || []).filter((estado) => keptStates.has(estado?.id)),
        });
      });
      refreshHeroExtras();
    }

    if (scene.addFogNode) addActiveFogNode(Boolean(scene.preserveBoard));

    if (scene.eternalDarkness) {
      eternalDarknessRef.current = true;
      sceneEternalDarknessRef.current = true;
      setEternalDarknessActive(true);
    }

    if (scene.activateHostMonster) activaHuesped();

    if (scene.finalBoss) {
      await handleManualEnemyAdd('undead_king_boss_2', 'jefe', 'jefe', 'NoShow');
    }

    let sceneCommanderUuid = null;
    if (scene.commanderWithPc) {
      sceneCommanderUuid = await handleManualEnemyAdd(
        scene.commanderWithPc.id,
        'estandar',
        'comandante',
        'NoShow',
        null,
        null,
        {
          pc: scene.commanderWithPc.pc ?? 1,
          multiplier: scene.commanderWithPc.multiplier ?? 1,
        },
      );
    }

    if (scene.askRuidoForCommander) {
      const hasRuido = await appConfirm(
        ti.ruidoQuestion || '¿Algún Héroe tiene el estado Ruido?',
        {
          title: ti.ruidoTitle || 'Ruido',
          confirmLabel: ti.si || 'Sí',
          cancelLabel: ti.no || 'No',
        },
      );
      if (hasRuido && sceneCommanderUuid) addExtraTurn(sceneCommanderUuid);
    }

    if (scene.acechoBoss) {
      activaAcecho();
      if (!placedEnemies.some((entry) => entry.enemy.id === 'undead_king_boss_Acecho_1')) {
        await handleManualEnemyAdd('undead_king_boss_Acecho_1', 'jefe', 'jefe', 'NoShow');
      }
    }

    if (scene.removeAllCompanions) {
      setTrackerData((prev) => ({
        ...prev,
        companions: [],
        followers: (prev.followers || []).filter((follower) => !isCohortFollower(follower.id)),
      }));
    }

    const companionIds = scene.addCompanionIds || (scene.addCompanionId ? [scene.addCompanionId] : []);
    const variantGroups = [
      ['tharmagar_leal', 'tharmagar_resentido'],
      ['janina', 'janina_desarmada'],
    ];
    const requestedCompanionIds = new Set(companionIds);
    const unrequestedSpecialIds = variantGroups
      .flat()
      .filter((id) => !requestedCompanionIds.has(id));
    if (unrequestedSpecialIds.length > 0) {
      setTrackerData((prev) => ({
        ...prev,
        companions: (prev.companions || []).filter((entry) => !unrequestedSpecialIds.includes(entry.id)),
      }));
    }
    for (const companionId of companionIds) {
      const companion = getCompanion(companionId);
      const variantGroup = variantGroups.find((group) => group.includes(companionId)) || [];
      const removeIds = [
        ...(scene.removeCompanionIds || []),
        ...variantGroup.filter((id) => id !== companionId),
      ];
      const currentCompanions = trackerData.companions || [];
      const existingTarget = currentCompanions.find((entry) => entry.id === companion?.id);
      const displaced = currentCompanions.find((entry) => removeIds.includes(entry.id));
      let heroId = existingTarget?.heroId || displaced?.heroId || null;
      if (companion && !existingTarget && !heroId) {
        heroId = await chooseSceneCompanionHero(companion);
      }
      if (companion) {
        setTrackerData((prev) => {
          const filtered = (prev.companions || []).filter((entry) => !removeIds.includes(entry.id));
          if (filtered.some((entry) => entry.id === companion.id)) {
            return { ...prev, companions: filtered };
          }
          if (!heroId) return { ...prev, companions: filtered };
          return {
            ...prev,
            companions: [
              ...filtered,
              createCompanionEntry(companion, heroId, displaced?.order || 0),
            ],
          };
        });
      }
    }

    if (scene.incursionId || scene.incursionCard) {
      const incursion = resolveSceneIncursion(scene);
      if (incursion && (forceSceneCards || !placedRunes.some((entry) => entry.rune.id === incursion.id))) {
        const sceneMonster = scene.scenarioMonsterId
          ? ENEMIES.find((entry) => entry.id === scene.scenarioMonsterId && entry.cara !== 'B')
          : null;
        const incursionMonster = incursion.monsterId
          ? ENEMIES.find((entry) => (
            entry.id === incursion.monsterId
            && entry.cara !== 'B'
            && (entry.scenario === 'escenario' || entry.color === 'escenario')
          ))
          : null;
        handleAddRuneCard(incursion, false, 0, incursionMonster || sceneMonster || scenarioMonster, {
          preventTurnFlip: scene.preventTurnFlip,
        });
        if (incursion.monsterId) {
          const monster = ENEMIES.find((entry) => (
            entry.id === incursion.monsterId
            && entry.cara !== 'B'
            && (entry.scenario === 'escenario' || entry.color === 'escenario')
          ));
          if (monster) setScenarioMonster(monster);
        }
      }
    }
    if (scene.scenarioMonsterId) {
      const monster = ENEMIES.find((entry) => entry.id === scene.scenarioMonsterId && entry.cara !== 'B');
      if (monster) setScenarioMonster(monster);
    }
    if (scene.erraden) addErradenEvent();
    if (scene.siege) addSiegeEvent();
    if (scene.paleDeath) addPaleDeathEvent();
    if (scene.deathCloud) setDeathCloudActive(true);
    if (scene.boar) {
      await handleManualEnemyAdd(
        'flickering_boar',
        undefined,
        'escenario',
        'NoShow',
        null,
        null,
        null,
        true,
      );
    }
    (scene.generationColors || []).forEach((color) => {
      addGenerationPoint(color);
      if (scene.magicCannons) {
        const existing = magicCannons.find((cannon) => cannon.color === color);
        if (existing) setMagicCannonLoaded(existing.id, false);
        else addMagicCannon(color, false);
      }
    });
    (scene.cannonColors || []).forEach((color) => {
      const existing = magicCannons.find((cannon) => cannon.color === color);
      if (existing) setMagicCannonLoaded(existing.id, true);
      else addMagicCannon(color, true);
    });
    if (scene.corruptShip) addCorruptShipEvent();
    if (scene.swanShip) addSwanShipEvent();

    if (scene.recoverParty) {
      const keptStates = new Set(getAdventurePreservedStateIds(mainBox || 'core'));
      (trackerData.heroes || []).forEach((heroId) => {
        const extras = getHeroExtras(heroId);
        if (!extras) return;
        updateHeroExtras(heroId, {
          vida: extras.vidaMax ?? extras.vida,
          estados: (extras.estados || []).filter((estado) => keptStates.has(estado?.id || estado)),
          estadosAlterados: (extras.estadosAlterados || []).filter((estado) => keptStates.has(estado?.id)),
          cubos: { ...(extras.cubosMax || {}) },
        });
      });
      refreshHeroExtras();
    }

    await spawnSceneEnemies(scene, randomFilters);

    if (scene.finalBossId) {
      await handleManualEnemyAdd(scene.finalBossId, 'jefe', 'jefe', 'NoShow');
    }

    if (scene.eternalDarkness) {
      await new Promise((resolve) => { window.setTimeout(resolve, 100); });
      setPlacedEnemies((prev) => prev.map((entry) => ({
        ...entry,
        enemy: { ...entry.enemy, ataqueOscuridad: 2 },
      })));
    }
    if (scene.bagRunesPerColor) reduceRuneBagTo(scene.bagRunesPerColor);
    if (scene.advanceToNextHero) advanceSceneToNextHero();

    // Los jefes limpian las cartas al colocarse; la escena conserva su carta
    // de Runa de apoyo (incluida la que se resuelve desde runeId).
    const finalRuneCard = resolveSceneRuneCard(scene);
    if (finalRuneCard) {
      const finalScenarioMonster = scene.scenarioMonsterId
        ? ENEMIES.find((entry) => entry.id === scene.scenarioMonsterId && entry.cara !== 'B')
        : null;
      handleAddRuneCard(
        finalRuneCard,
        false,
        scene.timeTokens || 0,
        finalScenarioMonster || scenarioMonster,
        {
          specialMechanicTokens: scene.specialMechanicTokens || 0,
          preventTurnFlip: scene.preventTurnFlip,
        },
      );
    }

    applySceneMechanicActivations(scene);
    if (scene.famineAct3Cutscene) {
      await runFamineAct3Cutscene(scene);
    }

    if (scene.resetInitiative) {
      endRoundAfterCannonShot();
      appendGameLog('event', `🎯 Iniciativa al primer turno · fin de ronda`, {
        round: roundRef.current,
        turn: 0,
      });
    }

    const placedCount = prepared.placed.length;
    const nodeCount = prepared.nodes.length;
    const title = scene.titleKey ? (ti[scene.titleKey] || scene.titleEn) : scene.titleEn;
    showScenarioToast(`🎬 ${title}${placedCount ? ` · ${placedCount} runas en el track` : ''}${nodeCount ? ` · ${nodeCount} Nodos activos` : ''}`);
  };

  const handleWakenedCommanderDefeat = () => {
    const kingEntry = placedEnemies.find((entry) => entry.enemy?.id === 'wakened_king_boss');
    const desesperacion = placedEnemies.find((entry) => (
      entry.enemy?.id === 'boss_26'
      && entry.enemy?.cara === 'B'
    ));
    if (!kingEntry || !desesperacion) return;
    if (wakenedDefeatHandledRef.current === desesperacion.enemy.uuid) return;
    wakenedDefeatHandledRef.current = desesperacion.enemy.uuid;
    setPlacedEnemies((prev) => prev
      .filter((entry) => entry.enemy.uuid !== desesperacion.enemy.uuid)
      .map((entry) => {
        if (entry.enemy.sourceEnemyUUID !== kingEntry.enemy.uuid || entry.enemy.id === 'boss_27') return entry;
        const hasBack = CARTAS_JEFE.some((item) => item.id === entry.enemy.id && item.cara === 'B');
        return hasBack
          ? { ...entry, enemy: { ...entry.enemy, cara: entry.enemy.cara === 'A' ? 'B' : 'A', bocaAbajo: false } }
          : { ...entry, enemy: { ...entry.enemy, bocaAbajo: !entry.enemy.bocaAbajo } };
      }));
    setPlacedEnemies((prev) => prev.map((entry) => (
      entry.enemy.uuid === kingEntry.enemy.uuid
        ? {
          ...entry,
          enemy: {
            ...entry.enemy,
            kingInvulnerable: false,
            kingStateImmune: false,
            kingCriticalAttacks: true,
          },
        }
        : entry
    )));
    addActiveNodeFromTrack();
    appendGameLog('event', '📖 Lee la ESCENA: SIGUIENTE EN LA FILA. Los ataques con Arma, Hechizo y Purga son críticos si golpean.', {
      round: roundRef.current,
      turn: turnIndex,
    });
  };

  useEffect(() => {
    const commanderAlive = placedEnemies.some((entry) => entry.enemy.id === 'soul_harvester');
    const desesperacionB = placedEnemies.some((entry) => (
      entry.enemy.id === 'boss_26'
      && entry.enemy.cara === 'B'
    ));
    if (wakenedCommanderRef.current && !commanderAlive && desesperacionB) {
      handleWakenedCommanderDefeat();
    }
    wakenedCommanderRef.current = commanderAlive;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placedEnemies]);

  const onRemove = (uuid) => {
    const removed = placedEnemies.find((entry) => entry.enemy.uuid === uuid)?.enemy;
    const hiloCard = placedEnemies.find(
      (entry) => entry.enemy.id === 'cmd_18' && entry.enemy.tipo === 'especial',
    );
    const sourceUuid = hiloCard?.enemy.sourceEnemyUUID;
    const sourceAlive = sourceUuid
      && placedEnemies.some((entry) => entry.enemy.uuid === sourceUuid);

    removeEnemyByUUID(uuid);
    releaseColor(uuid);

    if (hiloCard && sourceAlive && removed && removed.tipo !== 'especial' && removed.uuid !== sourceUuid) {
      const heal = getRuneCount('verde');
      if (heal > 0) {
        // Después de retirar al enemigo, curamos a los que siguen en el tablero.
        setPlacedEnemies((prev) => healSurvivors(prev, uuid, heal));
        showScenarioToast(`💚 Hilo de Vida: +${heal} vida a los monstruos restantes`);
      }
    }
  };
  
  const openEnemyModal = (uuid) => {
    setSelectedEnemyUuid(uuid);
  };
  const openCommanderAttackModal = (uuid) => {
    setSelectedCommanderAttackUuid(uuid);
  };

  const updateEnemyVida = (uuid, nuevaVida, nuevoMax) => {
    setPlacedEnemies(prev =>
      prev.map(e => {
        if (e.enemy.uuid === uuid) {
          if (e.enemy.kingInvulnerable && nuevaVida < e.enemy.vida) return e;
          const actualMax = e.enemy.vidaMax;
          const nuevoVidaMax = nuevoMax !== undefined && nuevoMax !== null
            ? nuevoMax
            : Math.max(nuevaVida, actualMax); // 👈 si nueva vida > actualMax, lo eleva

          return {
            ...e,
            enemy: {
              ...e.enemy,
              vida: nuevaVida,
              vidaMax: nuevoVidaMax
            }
          };
        }
        return e;
      })
    );
  };

  const flipBoarFace = (uuid) => {
    setPlacedEnemies(prev => prev.map(entry => (
      entry.enemy.uuid === uuid && isFlickeringBoar(entry.enemy)
        ? { ...entry, enemy: { ...entry.enemy, cara: entry.enemy.cara === 'B' ? 'A' : 'B' } }
        : entry
    )));
    setFlippedCards(prev => (prev.includes(uuid) ? prev : [...prev, uuid]));
    window.setTimeout(() => {
      setFlippedCards(prev => prev.filter(id => id !== uuid));
    }, 650);
  };

  const handleDrawBoarCard = () => {
    if (!selectedEnemyUuid) return;
    const drawnId = drawFlickeringBoarCardNow();
    const drawnCard = FLICKERING_BOAR_CARDS.find((card) => card.id === drawnId);
    if (!drawnCard) {
      showScenarioToast(`🐗 ${ti.boarDeckEmpty || 'No hay cartas disponibles en el mazo del Jabalí.'}`);
      return;
    }
    const selectedEntry = placedEnemies.find((entry) => entry.uuid === selectedEnemyUuid);
    setPendingBoarCard({
      card: drawnCard,
      enemyUuid: selectedEnemyUuid,
      movement: Number(selectedEntry?.enemy?.movimiento) || 3,
    });
  };

  const handleResetBoarDeck = () => {
    const targetUuid = selectedEnemyUuid || flickeringBoarDeck.enemyUuid;
    if (!targetUuid) return;
    resetFlickeringBoarDeckFull(targetUuid);
    setPendingBoarCard(null);
  };

  const resolvePendingBoarCard = () => {
    const pending = pendingBoarCard;
    if (!pending) return;
    if (pending.card.fury) {
      setEnemyEvolutions(prev => {
        const existing = prev.find((entry) => entry.uuid === pending.enemyUuid);
        return existing
          ? prev.map((entry) => entry.uuid === pending.enemyUuid ? { ...entry, count: entry.count + 1 } : entry)
          : [...prev, { uuid: pending.enemyUuid, count: 1 }];
      });
      setPlacedEnemies(prev => prev.map(entry => (
        entry.enemy.uuid === pending.enemyUuid
          ? {
            ...entry,
            enemy: {
              ...entry.enemy,
              ataque: Number(entry.enemy.ataque || 0) + 2,
              movimiento: Number(entry.enemy.movimiento || 0) + 1,
            },
          }
          : entry
      )));
      showScenarioToast(`🧬 ${ti.boarEvolution || 'EVOLUCIÓN: +2 Ataque y +1 Movimiento'}`);
    }
    showScenarioToast(`⚡ ${ti.boarActivate || 'El Jabalí Parpadeante se ACTIVA y ataca'}`);
    setPendingBoarCard(null);
  };

  const handleDrawPolymorphCard = (enemyUuid = null) => {
    const drawnId = drawPolymorphMonsterCardNow();
    const drawnCard = POLYMORPH_MONSTER_CARDS.find((card) => card.id === drawnId);
    if (!drawnCard) {
      showScenarioToast(`🌀 ${ti.unawareDeckEmpty || 'No hay cartas disponibles en el mazo de Monstruos Polimorfos.'}`);
      return;
    }
    setPendingPolymorphCard({ card: drawnCard, enemyUuid });
  };

  const resolvePendingPolymorphCard = () => {
    const pending = pendingPolymorphCard;
    if (!pending) return;
    if (pending.enemyUuid && pending.card.fury) {
      setEnemyEvolutions(prev => {
        const existing = prev.find((entry) => entry.uuid === pending.enemyUuid);
        return existing
          ? prev.map((entry) => entry.uuid === pending.enemyUuid ? { ...entry, count: entry.count + 1 } : entry)
          : [...prev, { uuid: pending.enemyUuid, count: 1 }];
      });
      setPlacedEnemies(prev => prev.map(entry => (
        entry.enemy.uuid === pending.enemyUuid
          ? {
            ...entry,
            enemy: {
              ...entry.enemy,
              ataque: Number(entry.enemy.ataque || 0) + 2,
              movimiento: Number(entry.enemy.movimiento || 0) + 1,
            },
          }
          : entry
      )));
      showScenarioToast(`🧬 ${ti.polymorphMonsterEvolution || 'EVOLUCIÓN: +2 Ataque y +1 Movimiento'}`);
    }
    if (pending.enemyUuid) {
      showScenarioToast(`⚡ ${ti.polymorphMonsterActivate || 'El Monstruo se ACTIVA y ataca'}`);
    }
    setPendingPolymorphCard(null);
  };

  const resolveSiegeCard = async () => {
    const card = pendingSiegeCard;
    if (!card || siegeResolving) return;
    setSiegeResolving(true);

    const heroCount = trackerData.placedHeroes?.length || trackerData.heroes?.length || 0;
    const spawns = (card.spawns || []).filter((spawn) => heroCount >= (spawn.minHeroes || 1));
    let totalMonsters = placedEnemies.filter((entry) => entry.enemy.tipo !== 'especial').length;
    const sameCounts = {};
    const failedTypes = new Set();
    const simulatedSmall = [...usedColors];
    const simulatedBig = [...usedColorsBig];

    for (const spawn of spawns) {
      const sameMonster = sameCounts[spawn.enemyId]
        ?? placedEnemies.filter((entry) => entry.enemy.id === spawn.enemyId).length;
      const enemy = ENEMIES.find((entry) => entry.id === spawn.enemyId && entry.cara !== 'B');
      const name = tee?.[spawn.enemyId] || enemy?.nombre || spawn.enemyId;

      if (totalMonsters >= 12 || sameMonster >= 4) {
        showScenarioToast(`⚠️ ${ti.siegeNoCapacity || 'No hay espacio para invocar más monstruos'}`);
        failedTypes.add(spawn.enemyId);
        continue;
      }
      const generation = generationPoints.find((point) => point.color === spawn.color);
      if (!generation) {
        showScenarioToast(`⚠️ ${ti.siegeNoPoint || 'No hay Ficha de Generación de ese color'}`);
        failedTypes.add(spawn.enemyId);
        continue;
      }
      const colorLabel = ti.colores?.[spawn.color] || spawn.color;
      const confirmed = await appConfirm(
        (ti.siegeConfirmSpawn || '¿Colocar {name} en la Ficha de Generación {color}?')
          .replace('{name}', name)
          .replace('{color}', colorLabel),
        {
          title: ti.siegeTitle || 'Asedio de Limiternia',
          confirmLabel: ti.si || 'Sí',
          cancelLabel: ti.no || 'No',
        },
      );
      if (!confirmed) {
        failedTypes.add(spawn.enemyId);
        continue;
      }
      const isBig = enemy?.size === 'grande';
      const ringColor = getNextAvailableColorSimulated(isBig, simulatedSmall, simulatedBig) || 'noColor';
      if (ringColor !== 'noColor') (isBig ? simulatedBig : simulatedSmall).push(ringColor);
      await handleManualEnemyAdd(
        spawn.enemyId,
        enemy?.comportamiento,
        'escenario',
        'NoShow',
        ringColor,
      );
      totalMonsters += 1;
      sameCounts[spawn.enemyId] = sameMonster + 1;
      showScenarioToast(`🐾 ${name} · ${colorLabel}`);
    }

    failedTypes.forEach((enemyId) => {
      const enemy = ENEMIES.find((entry) => entry.id === enemyId);
      const name = tee?.[enemyId] || enemy?.nombre || enemyId;
      setSiegeAlertQueue(prev => [...prev, `Activar ${name}`]);
      appendGameLog('event', `Activar ${name}`, { round: roundRef.current, turn: turnIndex });
      const existing = placedEnemies.find((entry) => entry.enemy.id === enemyId);
      if (existing) addExtraTurn(existing.enemy.uuid);
    });

    if (card.traps) {
      showScenarioToast(`🪤 ${ti.siegeTrap || 'Coloca 2 trampas defensivas'}`);
      appendGameLog('event', ti.siegeTrap || 'Coloca 2 trampas defensivas', { round: roundRef.current, turn: turnIndex });
    }
    if (card.activateViolent) {
      showScenarioToast(`⚔️ ${ti.siegeActivate || 'Todos los Matones Violentos se activan'}`);
      appendGameLog('event', ti.siegeActivate || 'Todos los Matones Violentos se activan', { round: roundRef.current, turn: turnIndex });
    }
    if (card.adventureEnd) {
      showScenarioToast(`🏁 ${ti.siegeAdventureEnd || 'Fin de la aventura: Se disipa el humo (página 105)'}`);
      appendGameLog('event', ti.siegeAdventureEnd || 'Fin de la aventura: Se disipa el humo', { round: roundRef.current, turn: turnIndex });
    }

    setSiegeResolving(false);
    setPendingSiegeCard(null);
  };

  const updateEnemyEstados = (uuid, updatedStates) => {    setPlacedEnemies(prev =>
      prev.map(e =>
        e.enemy?.uuid === uuid
          ? { ...e, enemy: { ...e.enemy, estadosAlterados: updatedStates } }
          : e
      )
    );
  };

  const getEnemyEffectiveStats = (enemyUUID) => {
    const enemyData = placedEnemies.find(e => e.enemy.uuid === enemyUUID)?.enemy;
    if (!enemyData) return null;
  
    let ataqueModificado = 0;
    const countAtaque = getRuneCount(enemyData.rune); // Obtenemos el valor base una vez
    
    if (enemyData.ataque === "X") {
      ataqueModificado = countAtaque;
    } else if (typeof enemyData.ataque === "string" && enemyData.ataque.startsWith("X+")) {
      const extra = parseInt(enemyData.ataque.slice(2), 10) || 0;
      ataqueModificado = countAtaque + extra;
    } else {
      ataqueModificado = parseInt(enemyData.ataque, 10) || 0;
    }

    let inmunidadesExtra = [];
    let cartaId = null;
    // Buscar cartas especiales asociadas a este enemigo
    const cartasEspeciales = placedEnemies
      //.filter(e => (e.enemy.tipo === 'especial' || e.enemy.tipo === 'fallenHero' ) && e.enemy.sourceEnemyUUID === enemyUUID)
      .filter(e => 
        (e.enemy.tipo === 'especial' || e.enemy.tipo === 'fallenHero') &&
        e.enemy.sourceEnemyUUID === enemyUUID &&
        !(
          Array.isArray(e.enemy.estadosAlterados) &&
          e.enemy.estadosAlterados.some(est => est.id === "TIEMPO" && est.count > 0)
        )
      )
      .map(e => e.enemy);
  
    cartasEspeciales.forEach(carta => {
      if (Array.isArray(carta.lista_capacidad) && carta.lista_capacidad.includes("PASIVA")) {
        cartaId = carta.id;
        const idx = carta.lista_capacidad.indexOf("PASIVA");
        const efecto = carta.lista_capacidad[idx + 2]; // Ej: "DAÑO_BASICO_X" o "CONDICION_I"
        if (efecto?.startsWith("DAÑO_BASICO")) {
          const partes = efecto.split("_");
          const multiplicador = partes[2] === "X" ? getRuneCount(carta.rune) : parseInt(partes[2], 10);
          ataqueModificado += multiplicador;
        } else if (efecto?.endsWith("_I")) {
          inmunidadesExtra.push(efecto);
        }
      }
    });
  
    ataqueModificado += Number(enemyData.bonusAtaqueTemporal) || 0;
    return {
      ...enemyData,
      idCartaEspecial: cartaId,
      ataqueModificado,
      inmunidades: [...(enemyData.inmunidad || []), ...inmunidadesExtra],
    };
  };

  
  // Estados alterados de enemigos y héroes (motor común en useStatusEffects).
  const { applyEnemyStatus: aplicarEfectosEstados, applyHeroStatus: aplicarEfectosHeroe } = useStatusEffects({
    labels: tea,
    texts: {
      consume: ti.consume,
      shields: ti.escudos,
      inflicts: ti.inflige,
      damage: ti.daño_i,
      ignoresShields: ti.ignoraEscudos,
      reduce: ti.reduce,
      death: ti.muere_2,
    },
    getHeroExtras,
    updateHeroExtras,
    // Se llama en diferido: showScenarioToast se define más abajo.
    showScenarioToast: (...args) => showScenarioToast(...args),
    getHeroLabel: (heroId) => translations.heroes?.[heroId] || heroId,
  });
  const aplicarCapacidadesActivadas = (enemy, placedEnemies) => {
    let vida = enemy.vida;
    let estados = [...(enemy.estadosAlterados || [])];
    const logs = [];
  
    // ⚡ Obtenemos las capacidades ajustadas
    const capacidades = adjustCapabilitiesByRunes(enemy.capacidadesOriginales || [], enemy.rune, getRuneCount);
    capacidades.forEach(cap => {
      // ✅ REGENERACIÓN X
      if (cap.startsWith("REGENERACION")) {
        const partes = cap.split(" ");
        const cantidad = parseInt(partes[1]) || 0;
  
        if (cantidad > 0) {
          const vidaAntes = vida;
          const vidaNueva = Math.min(enemy.vidaMax, vida + cantidad);
  
          if (vidaNueva > vidaAntes) {
            vida = vidaNueva;
            logs.push(`${ti.regenera} ${vidaNueva - vidaAntes} ${ti.vida_i}`);
          }
        }
      }
  
      // ✅ ESCUDO X
      if (cap.startsWith("ESCUDO")) {
        const partes = cap.split(" ");
        const cantidad = parseInt(partes[1]) || 0;
  
        if (cantidad > 0) {
          // buscamos el estado ESCUDO
          let nuevosEstados = [...estados];
          const idx = nuevosEstados.findIndex(e => e.id === "ESCUDO");
          const configEscudo = ESTADOS_ALTERADOS.find(e => e.id === "ESCUDO");
          const maxEscudo = configEscudo?.max || Infinity;
  
          if (idx >= 0) {
            const actual = nuevosEstados[idx].count;
            const nuevo = Math.min(maxEscudo, actual + cantidad);
  
            if (nuevo > actual) {
              nuevosEstados[idx] = { ...nuevosEstados[idx], count: nuevo };
              logs.push(`${ti.gana} ${nuevo - actual} ${ti.escudos}`);
            }
          } else {
            const nuevo = Math.min(maxEscudo, cantidad);
            nuevosEstados.push({ id: "ESCUDO", count: nuevo });
            if (nuevo > 0) logs.push(`${ti.gana} ${nuevo} ${ti.escudos}`);
          }
          estados = nuevosEstados; // ✅ Actualizamos con la copia
        }
      }

      // ✅ EVOLUCIÓN
      if (cap === "EVOLUCION") {
        setEnemyEvolutions(prev => {
          const existing = prev.find(e => e.uuid === enemy.uuid);
          if (existing) {
            // Si ya existe → incrementamos el contador
            return prev.map(e =>
              e.uuid === enemy.uuid ? { ...e, count: e.count + 1 } : e
            );
          } else {
            // Si no existe → lo añadimos con 1 evolución
            return [...prev, { uuid: enemy.uuid, count: 1 }];
          }
        });
      
        logs.push(`${ti.evoluciona}: ${ti.fuerzaAumenta}`);
      }
      
      // ✅ MANIFESTAR
      if (cap === "MANIFESTAR") {
        const tile = manifestTile();
        if (tile) {
          // ✅ IRA
          if (capacidades.includes("IRA")) { 
            const iraResult = handleIraEffect([tile], enemy);
            if (iraResult?.estados) {
              estados = iraResult.estados;
            }
            if (iraResult?.logs) {
              logs.push(...iraResult.logs);
            }
          } else {
            logs.push(`${ti.Manifiesta} ${ti.colores[tile.runa]}`);
          }
        }
      }

      
      // ✅ HASTA + SANAR
      if (cap.startsWith("HASTA")) {
        
        const partes = cap.split(" ");
        const cantidadObjetivos = parseInt(partes[1]) || 0;
      
        // 🔍 Buscamos la siguiente capacidad que empiece por SANAR
        const idxCap = capacidades.indexOf(cap);
        const capSanar = capacidades[idxCap + 2] || "";
        if (capSanar.startsWith("SANAR")) {
          const sanarPartes = capSanar.split(" ");
          const cantidadSanar = parseInt(sanarPartes[1]) || 0;
      
          if (cantidadObjetivos > 0 && cantidadSanar > 0) {
            // ✅ Localizamos TODOS los enemigos (incluyendo al actual)
            const todosEnemigos = placedEnemies
              .map(e => e.enemy)
              .filter(e => e.vida > 0);
           
            // Ordenamos por vida ascendente
            const ordenados = [...todosEnemigos].sort((a, b) => a.vida - b.vida);
      
            // Tomamos los N más débiles
            const objetivos = ordenados.slice(0, cantidadObjetivos);
      
            objetivos.forEach(objetivo => {
              const vidaAntes = objetivo.vida;
              const vidaNueva = Math.min(objetivo.vidaMax, vidaAntes + cantidadSanar);
      
              if (vidaNueva > vidaAntes) {
                logs.push(
                  `${ti.sanaA} ${tee[objetivo.id]} ${vidaNueva - vidaAntes} ${ti.vida_i}`
                );
      
                // ✅ Actualizamos vida del objetivo en placedEnemies
                if (objetivo.uuid != enemy.uuid){
                  updateEnemyVida(objetivo.uuid, vidaNueva, objetivo.vidaMax);
                } else {
                  vida = vidaNueva;
                }

              }
            });
          }
        }
      }

      
    });
    
    return {
      vida,
      estados: Array.isArray(estados) ? [...estados] : [],
      logs: logs.length > 0 ? logs : []
    };
  };

  const addActiveNodeFromTrack = () => {
    const node = addNewNodoOscuridad();
    if (node) activarNodoOscuridad(node.id);
  };

  const resolveWakenedKingCard = async (cartaEspecial) => {
    const kingEntry = placedEnemies.find((entry) => entry.enemy?.id === 'wakened_king_boss');
    if (!kingEntry || cartaEspecial.sourceEnemyUUID !== kingEntry.enemy.uuid) return null;

    const cardEntry = placedEnemies.find((entry) => entry.enemy.uuid === cartaEspecial.uuid);
    const card = { ...(cardEntry?.enemy || {}), ...cartaEspecial };
    const time = (card.estadosAlterados || []).find((estado) => estado.id === 'TIEMPO')?.count || 0;
    const runeCount = getRuneCount(card.rune);
    const logs = [];

    const setKing = (patch) => setPlacedEnemies((prev) => prev.map((entry) => (
      entry.enemy.uuid === kingEntry.enemy.uuid
        ? { ...entry, enemy: { ...entry.enemy, ...patch } }
        : entry
    )));

    const flipCard = (entry, face) => {
      const definition = CARTAS_JEFE.find((item) => item.id === entry.enemy.id && item.cara === face);
      if (!definition) return { ...entry, enemy: { ...entry.enemy, bocaAbajo: true } };
      return {
        ...entry,
        enemy: {
          ...entry.enemy,
          cara: face,
          capacidades: definition.capacidades,
          bocaAbajo: false,
          estadosAlterados: (entry.enemy.estadosAlterados || []).map((estado) => (
            estado.id === 'TIEMPO' && face === 'B' && entry.enemy.id === 'boss_26'
              ? { ...estado, count: 2 }
              : estado
          )),
        },
      };
    };

    const flipDeck = (exceptId) => setPlacedEnemies((prev) => prev.map((entry) => {
      if (entry.enemy.sourceEnemyUUID !== kingEntry.enemy.uuid || entry.enemy.id === exceptId) return entry;
      const hasBack = CARTAS_JEFE.some((item) => item.id === entry.enemy.id && item.cara === 'B');
      if (!hasBack) return { ...entry, enemy: { ...entry.enemy, bocaAbajo: !entry.enemy.bocaAbajo } };
      return flipCard(entry, entry.enemy.cara === 'A' ? 'B' : 'A');
    }));

    const addNode = () => {
      addActiveNodeFromTrack();
      logs.push('🌑 Se coloca 1 Nodo de Oscuridad activo.');
    };

    const summonNightmares = (count) => {
      const existing = placedEnemies.filter((entry) => entry.enemy.id === 'nightmare').length;
      const totalMonsters = placedEnemies.filter((entry) => entry.enemy.tipo !== 'especial').length;
      const capacity = Math.max(0, Math.min(4 - existing, 12 - totalMonsters));
      const actual = Math.min(count, capacity);
      if (actual < count) {
        showIncursionFailure(count - actual);
      }
      let small = [...usedColors];
      for (let index = 0; index < actual; index += 1) {
        const ring = getNextAvailableColorSimulated(false, small, []) || 'noColor';
        if (ring !== 'noColor') small.push(ring);
        handleManualEnemyAdd('nightmare', undefined, 'esbirro', 'NoShow', ring);
      }
      logs.push(`🐾 Se generan ${actual} Pesadillas${actual < count ? ` (${count - actual} sin espacio)` : ''}.`);
      return actual;
    };

    const summonCommander = async () => {
      await handleManualEnemyAdd(
        'soul_harvester',
        undefined,
        'comandante',
        'NoShow',
        null,
        null,
        3,
      );
      logs.push('☠ Se invoca al Comandante Cosechador de Almas con PC 3.');
    };

    if (card.id === 'boss_26') {
      if (card.cara === 'B') {
        if (time > 0) {
          logs.push(`⏳ Desesperación (B): quedan ${time} Fichas de Tiempo.`);
          return { logs };
        }
        const commander = placedEnemies.find((entry) => entry.enemy.id === 'soul_harvester')?.enemy;
        if (commander) {
          const nextVida = Math.min(
            kingEntry.enemy.vidaMax || kingEntry.enemy.vida,
            (kingEntry.enemy.vida || 0) + (commander.vida || 0),
          );
          removeEnemyByUUID(commander.uuid);
          setKing({ vida: nextVida });
          logs.push(`❤️ El Rey Avivado absorbe ${commander.vida} de vida del Comandante (${nextVida}).`);
        }
        setKing({ kingInvulnerable: false, kingStateImmune: false });
        setPlacedEnemies((prev) => prev.filter((entry) => entry.enemy.uuid !== card.uuid));
        flipDeck('boss_27');
        return { logs: [...logs, '📖 Lee la ESCENA: INDEMNE (página 128).'] };
      }

      if (time > 0) {
        logs.push(`⏳ Desesperación (A): quedan ${time} Fichas de Tiempo.`);
        return { logs };
      }
      await summonCommander();
      setKing({
        kingInvulnerable: true,
        kingStateImmune: false,
        estadosAlterados: (kingEntry.enemy.estadosAlterados || []).map((estado) => ({ ...estado, count: 0 })),
      });
      flipDeck('boss_27');
      processedCardsRef.current.delete(card.uuid);
      addNode();
      logs.push('📖 Lee la ESCENA: EL PODER DE LA OSCURIDAD (página 127).');
      logs.push('🛡 El Rey Avivado es inmune temporalmente a estados y daño.');
      return { logs };
    }

    if (card.id === 'boss_27') {
      if (card.cara === 'A') {
        const count = numHeroes <= 2 ? 1 : numHeroes <= 4 ? 2 : 3;
        summonNightmares(count);
        setPlacedEnemies((prev) => prev.map((entry) => (
          entry.enemy.uuid === card.uuid ? flipCard(entry, 'B') : entry
        )));
        processedCardsRef.current.delete(card.uuid);
        logs.push('🃏 La carta se voltea a Sabotaje de Cadáveres.');
      } else {
        logs.push(`💥 Sabotaje de Cadáveres: activa al esbirro más débil, inflige ${runeCount} de DAÑO a cada héroe adyacente y retíralo del tablero.`);
        setPlacedEnemies((prev) => prev.map((entry) => (
          entry.enemy.uuid === card.uuid ? flipCard(entry, 'A') : entry
        )));
        processedCardsRef.current.delete(card.uuid);
      }
      return { logs };
    }

    if (card.id === 'boss_28') {
      const input = parseInt(await appPrompt(
        ti.wakenedKingDamagedHeroes || '¿Cuántos héroes han perdido salud por Extenuar?',
        '0',
        { title: 'Extenuar' },
      ), 10) || 0;
      const count = Math.max(0, Math.min(numHeroes, input));
      const summoned = summonNightmares(count);
      logs.push(`⚡ Extenuar: ${runeCount} de DAÑO y FATIGA 2 a todos los héroes. Se generan ${summoned} Pesadillas.`);
      return { logs };
    }

    if (card.id === 'boss_29') {
      const conditionTarget = kingEntry.enemy;
      if (conditionTarget) {
        const { enemy: withStates, logs: stateLogs } = aplicarEfectosEstados(conditionTarget, 'inicio');
        const { vida, estados, logs: capacityLogs } = aplicarCapacidadesActivadas(withStates, placedEnemies);
        setPlacedEnemies((prev) => prev.map((entry) => (
          entry.enemy.uuid === conditionTarget.uuid
            ? { ...entry, enemy: { ...withStates, vida, estadosAlterados: estados } }
            : entry
        )));
        logs.push(...stateLogs, ...capacityLogs);
      }
      logs.push(`🌑 La Oscuridad se Extiende: activa CONDICIONES del Rey Avivado, asalta al héroe más corrompido e inflige ${runeCount} de DAÑO y AURA SOMBRÍA a los héroes apartados.`);
      return { logs };
    }

    if (card.id === 'boss_30') {
      logs.push(`🌱 Esparce las Semillas: ataca a los personajes del área del héroe menos corrompido e inflige ${runeCount} de DAÑO y MALDICIÓN 2.`);
      return { logs };
    }

    return null;
  };

  const aplicarCapacidadesCartaEspecial = async (cartaEspecial, options = {}) => {
    const { applyConditional = true } = options;
    const logs = [];
    if (cartaEspecial.bocaAbajo) {
      logs.push('La carta está boca abajo y no se resuelve.');
      return { logs };
    }
    const wakenedResult = await resolveWakenedKingCard(cartaEspecial);
    if (wakenedResult) return { logs: wakenedResult.logs };
    const capacidades = cartaEspecial.lista_capacidad || [];
    const runeColor = cartaEspecial.id === 'cmd_12' ? 'azul' : cartaEspecial.rune;
    const runeCount = getRuneCount(runeColor);
    const heroCount = numHeroes;
    let tile = null;
    const targetUUID = cartaEspecial.sourceEnemyUUID;
    const entry = placedEnemies.find(e => e.enemy.uuid === targetUUID);
    let enemigo = entry?.enemy;

    let curacionTotal = 0;
    let hemorragiaAplicada = false;
    
    if (!enemigo) return { logs }; // Nada que hacer si no hay enemigo vinculado
  
    for (const cap of capacidades) {
      // Curación condicional de FURIA HEMORRÁGICA: solo si no sufrió la hemorragia.
      if (cap === "SANA_X_SI_NO_HEMORRAGIA") {
        if (hemorragiaAplicada) return;
        const nuevaVida = enemigo.vida + runeCount;
        const nuevoMax = Math.max(enemigo.vidaMax, nuevaVida);
        updateEnemyVida(targetUUID, nuevaVida, nuevoMax);
        const nombreCarta = ta?.nombre?.[cartaEspecial.id] || cartaEspecial.nombre || cartaEspecial.id;
        logs.push(`💚 ${nombreCarta} ${ti.sana} ${runeCount}`);
        return;
      }

      // ✅ --- SANA ---
      if (cap.startsWith("SANA")) {
        const partes = cap.split("_");
        const tieneCondicion = partes.includes("?");
        const puedeSobrepasar = partes.includes("SI");
        const condicionCasillas = partes.includes("CASILLAS");
        
        // Multiplicador
        let multiplicador = 1;
        const idxNumero = partes.findIndex(p => !isNaN(p));
        if (idxNumero !== -1) multiplicador = parseInt(partes[idxNumero], 10);

        // 🔹 Determinar valor base
        let baseValor = runeCount;
        if (condicionCasillas) {
          const confirmarCasillas = await appConfirm(`${ti.numCasillas1}`, { title: ti.numCasillas1 || 'Confirmar casillas' });
          if (!confirmarCasillas) return;
          
          const input = parseInt(await appPrompt(`${ti.numCasillas2}`, '0', { title: ti.numCasillas2 || 'Número de casillas' }), 10);
          if (!isNaN(input) && input > 0) {
            baseValor = input * heroCount;
          } else {
            baseValor = 0; // si meten algo inválido, no cura nada
          }
        }
        
        const curacion = multiplicador * baseValor;
        if (curacion <= 0) return;
  
        let nuevaVida = enemigo.vida + curacion;
        let nuevoMax = enemigo.vidaMax;
  
        if (puedeSobrepasar && !cartaEspecial.maxHeal && nuevaVida > enemigo.vidaMax) {
          nuevoMax = nuevaVida;
        } else {
          nuevaVida = Math.min(nuevaVida, enemigo.vidaMax);
        }
        
        const curacionReal = nuevaVida - enemigo.vida
        
        if (tieneCondicion && curacion > 0 && !applyConditional) {
          return;
        }
        
        updateEnemyVida(targetUUID, nuevaVida, nuevoMax);
        curacionTotal += curacionReal;
        const nombreCarta = ta?.nombre?.[cartaEspecial.id] || cartaEspecial.nombre || cartaEspecial.id;
        logs.push(`💚 ${nombreCarta} ${ti.sana} ${curacionReal}`);
      }
  
      // ✅ --- ESCUDO POR CARTA DE ATAQUE ---
      else if (cap === "ESCUDO_POR_CARTA") {
        const cartasOverlord = placedEnemies.filter(e =>
          e.enemy.tipo === 'especial' && e.enemy.sourceEnemyUUID === targetUUID
        );
        const escudos = Math.min(4, cartasOverlord.length);
        if (escudos <= 0) return;

        const estados = [...(enemigo.estadosAlterados || [])];
        const idx = estados.findIndex((estado) => estado.id === "ESCUDO");
        if (idx >= 0) {
          estados[idx] = { ...estados[idx], count: Math.min(4, estados[idx].count + escudos) };
        } else {
          estados.push({ id: "ESCUDO", count: escudos });
        }
        updateEnemyEstados(targetUUID, estados);

        const nombreCarta = ta?.nombre?.[cartaEspecial.id] || cartaEspecial.nombre || cartaEspecial.id;
        logs.push(`🛡 ${nombreCarta} ${ti.gana || 'gana'} ${escudos} ${ti.escudos || 'escudos'} (${cartasOverlord.length} cartas)`);
      }

      // ✅ --- PIERDE VIDA ---
      else if (cap === "PIERDE_X") {
        const nuevaVida = Math.max(0, enemigo.vida - runeCount);
        updateEnemyVida(targetUUID, nuevaVida, enemigo.vidaMax);
        const nombreCarta = ta?.nombre?.[cartaEspecial.id] || cartaEspecial.nombre || cartaEspecial.id;
        logs.push(`💔 ${nombreCarta} ${ti.pierde || 'pierde'} ${runeCount} ${ti.vida_i || 'vida'}`);
      }

      // ✅ --- ESCUDO ---
      else if (cap.startsWith("ESCUDO")) {
        const partes = cap.split("_");
        const tieneCondicion = partes.includes("?");
        const puedeSobrepasar = partes.includes("SI");
        const configEscudo = ESTADOS_ALTERADOS.find(e => e.id === "ESCUDO");
        const maxEscudo = configEscudo?.max || Infinity;
  
        let escudosAgregar = 0;
        const idxNumero = partes.findIndex(p => !isNaN(p));
        const multiplicador = idxNumero !== -1 ? parseInt(partes[idxNumero], 10) : 1;
  
        if (partes.includes("X")) {
          escudosAgregar = runeCount * multiplicador;
        } else if (tieneCondicion) {
          const cantidad = parseInt(prompt(ti.cuantosEscudos), 10);
          if (!isNaN(cantidad) && cantidad > 0) escudosAgregar = cantidad;
        }
  
        if (escudosAgregar <= 0) return;
  
        const puedeSobrepasarMax = puedeSobrepasar || Boolean(cartaEspecial.shieldOverMax);
        const estados = [...enemigo.estadosAlterados];
        const idx = estados.findIndex(e => e.id === "ESCUDO");
  
        if (idx >= 0) {
          let actual = estados[idx].count;
          let nuevo = actual + escudosAgregar;
          if (!puedeSobrepasarMax) nuevo = Math.min(nuevo, maxEscudo);
          estados[idx] = { ...estados[idx], count: nuevo };
        } else {
          let nuevo = escudosAgregar;
          if (!puedeSobrepasarMax) nuevo = Math.min(nuevo, maxEscudo);
          estados.push({ id: "ESCUDO", count: nuevo });
        }
  
        updateEnemyEstados(targetUUID, estados);
  
        const nombreCarta = ta?.nombre?.[cartaEspecial.id] || cartaEspecial.nombre || cartaEspecial.id;
        logs.push(`🛡 ${nombreCarta} ${ti.gana} ${escudosAgregar} ${ti.escudos}`);
      }
  
      // ✅ --- ESTADOS QUE SUFRE EL PROPIO SEÑOR SUPREMO ---
      else if (/^(HEMORRAGIA|VENENO|QUEMADURA)_(\d+)$/.test(cap)) {
        // En las cartas de comandante estos estados se aplican a los héroes objetivo,
        // nunca al propio comandante.
        if (String(cartaEspecial.id).startsWith('cmd_')) return;
        const [, tipo, cantidad] = cap.match(/^(HEMORRAGIA|VENENO|QUEMADURA)_(\d+)$/);
        const estadoId = `${tipo}_I`;
        const nombreCarta = ta?.nombre?.[cartaEspecial.id] || cartaEspecial.nombre || cartaEspecial.id;
        const inmune = (enemigo.inmunidad || []).includes(estadoId);

        if (inmune) {
          logs.push(`🛡 ${nombreCarta} ${ti.inmuneA || 'es inmune a'} ${ttr[tipo] || tipo}`);
          return;
        }

        if (tipo === 'HEMORRAGIA') {
          hemorragiaAplicada = true;
        }

        const estados = [...(enemigo.estadosAlterados || [])];
        const idx = estados.findIndex((estado) => estado.id === estadoId);
        if (idx >= 0) {
          estados[idx] = { ...estados[idx], count: estados[idx].count + Number(cantidad) };
        } else {
          estados.push({ id: estadoId, count: Number(cantidad) });
        }
        updateEnemyEstados(targetUUID, estados);
        logs.push(`☠ ${nombreCarta} ${ti.sufre || 'sufre'} ${cantidad} ${ttr[tipo] || tipo}`);
      }

      // ✅ --- EVOLUCIONA ---
      else if (cap === "EVOLUCIONA") {
        setPlacedEnemies(prev =>
          prev.map(e => {
            if (e.enemy.uuid !== targetUUID) return e;
            return {
              ...e,
              enemy: {
                ...e.enemy,
                movimiento: (Number(e.enemy.movimiento) || 0) + 1,
                ataque: (Number(e.enemy.ataque) || 0) + 2,
              },
            };
          })
        );
        const nombreCarta = ta?.nombre?.[cartaEspecial.id] || cartaEspecial.nombre || cartaEspecial.id;
        logs.push(`🧬 ${nombreCarta} ${ti.evoluciona || 'evoluciona'}: +1 movimiento, +2 daño`);
      }

      // ✅ --- BONIFICACIÓN DE DAÑO BÁSICO TEMPORAL ---
      else if (cap === "DANO_BASICO_X") {
        const bonus = runeCount;
        setPlacedEnemies(prev =>
          prev.map(e => {
            if (e.enemy.uuid !== targetUUID) return e;
            return {
              ...e,
              enemy: {
                ...e.enemy,
                bonusAtaqueTemporal: (Number(e.enemy.bonusAtaqueTemporal) || 0) + bonus,
              },
            };
          })
        );
        const nombreCarta = ta?.nombre?.[cartaEspecial.id] || cartaEspecial.nombre || cartaEspecial.id;
        logs.push(`⚔ ${nombreCarta} +${bonus} ${ti.ataque || 'ataque'} ${ti.temporal || 'temporal'}`);
      }

      // ✅ --- MATAR DE HAMBRE: recursos descartados a alcance 1 ---
      else if (cap === "RECUPERA_2_RECURSO_DESCARTADO") {
        const cantidadRecurso = parseInt(await appPrompt(
          ti.famineDiscardQuestion || '¿Cuántas Fichas de Recurso se han descartado a alcance 1 del Jinete del Hambre?',
          '0',
          { title: ti.famineDiscardTitle || 'Matar de Hambre' },
        ), 10);
        if (!Number.isFinite(cantidadRecurso) || cantidadRecurso <= 0) return;

        const vidaActual = Number(enemigo.vida) || 0;
        const curacion = cantidadRecurso * 2;
        const nuevaVida = vidaActual + curacion;
        const nuevoMax = Math.max(Number(enemigo.vidaMax) || 0, nuevaVida);
        enemigo = { ...enemigo, vida: nuevaVida, vidaMax: nuevoMax };
        updateEnemyVida(targetUUID, nuevaVida, nuevoMax);
        curacionTotal += nuevaVida - vidaActual;
        const nombreCarta = ta?.nombre?.[cartaEspecial.id] || cartaEspecial.nombre || cartaEspecial.id;
        logs.push(`💚 ${nombreCarta} ${ti.regenera} ${nuevaVida - vidaActual} ${ti.vida_i}`);
      }

      // ✅ --- RECUPERA ---
      else if (cap.startsWith("RECUPERA")) {
        const partes = cap.split("_"); // ["RECUPERA", "2", "MALDICION", "SI"]
        const puedeSobrepasar = partes.includes("SI");
  
        // Multiplicador
        let multiplicador = 1;
        const idxNumero = partes.findIndex(p => !isNaN(p));
        if (idxNumero !== -1) multiplicador = parseInt(partes[idxNumero], 10);
  
        const recurso = partes.find(p => isNaN(p) && p !== "RECUPERA" && p !== "SI");
        if (!recurso) return;
  
        const cantidadRecurso = parseInt(prompt(`${ti.cuantosRecursos} ${ttr[recurso]} ${ti.sonAb}?`), 10);
        if (isNaN(cantidadRecurso) || cantidadRecurso <= 0) return;
  
        const curacion = cantidadRecurso * multiplicador;
        if (curacion <= 0) return;
  
        let nuevaVida = enemigo.vida + curacion;
        let nuevoMax = enemigo.vidaMax;
  
        if (puedeSobrepasar && !cartaEspecial.maxHeal && nuevaVida > enemigo.vidaMax) {
          nuevoMax = nuevaVida;
        } else {
          nuevaVida = Math.min(nuevaVida, enemigo.vidaMax);
        }
  
        const curacionReal = nuevaVida - enemigo.vida;
        updateEnemyVida(targetUUID, nuevaVida, nuevoMax);
        curacionTotal += curacionReal;
        const nombreCarta = ta?.nombre?.[cartaEspecial.id] || cartaEspecial.nombre || cartaEspecial.id;
        logs.push(`💚 ${nombreCarta} ${ti.regenera} ${curacionReal} ${ti.vida_i}`);
      }
  
      // ✅ --- MANIFESTAR ---
      else if (cap.startsWith("MANIFIESTA")) {
        // Aquí invocaríamos manifestTile() o lógica similar
        tile = manifestTile();
        if (tile) {
          logs.push(`🔮 ${ti.runaManifestada} ${ti.colores[tile.runa]}`);
          
        }
      }

      // ✅ --- ROBA RUNA ---
      else if (cap.startsWith("ROBA")) {
        // Aluvión Caótico roba del mazo de comandante desde la ventana de la carta.
        if (cartaEspecial.id === 'cmd_19') return;
        const partes = cap.split("_");
        const cantidad = parseInt(partes[1], 10) || 0;
        if (cantidad <= 0) return;
        const tiles = drawMultipleTiles(cantidad);
        tiles?.forEach(tile_0 => handleTileDraw(tile_0));
      }

      // ✅ --- CONDICIONES ---
      else if (cap.startsWith("CONDICIONES")) {
        const boss = placedEnemies.find(e => e.enemy.uuid === cartaEspecial.sourceEnemyUUID)?.enemy;
        if (!boss) return;
      
        // 🔹 Efectos de estados (fase inicio)
        const { enemy: actualizadoEstados, logs: logsEstados } = aplicarEfectosEstados(boss, "inicio");
      
        // ✅ Aplicar efectos de capacidades activadas
        const { vida, estados, logs: logsCapacidades } = aplicarCapacidadesActivadas(actualizadoEstados, placedEnemies);
      
        // 🔹 Actualizamos enemigo con ambos cambios
        const enemigoFinal = { ...actualizadoEstados, vida, estadosAlterados: estados };
      
        // ☠️ Si ya está muerto aquí → eliminar y cortar
        if (enemigoFinal.vida <= 0) {
          finalizeEnemyDeath(enemigoFinal, `☠ ${tee[enemigoFinal.id]} ${ti.muere_1}`);
          return;
        }
      
        // 🔹 Efectos de estados (fase fin)
        const { enemy: actualizado, logs } = aplicarEfectosEstados(enemigoFinal, "fin");
      
        // ✅ Mostrar logs (estados + capacidades)
        [...logsEstados, ...logsCapacidades, ...logs].forEach(log =>
          showScenarioToast(`🌀 ${tee[actualizado.id]}: ${log}`)
        );
      
        // Guardar cambios en placedEnemies
        setPlacedEnemies(prev =>
          prev.map(e =>
            e.enemy.uuid === actualizado.uuid ? { ...e, enemy: actualizado } : e
          )
        );
        enemigo = actualizado;
      }
      
      // ✅ --- TIEMPO ---
      else if (cap.startsWith("TIEMPO")) {
        const partes = cap.split("_");
        const cantidad = parseInt(partes[1], 10) || 0;
        if (cantidad <= 0) return;
      
        // 🔍 Necesitamos tile del paso anterior (MANIFIESTA)
        if (!tile) return; 
        
        const runeColor = tile.runa;
      
        // Recorremos todos los enemigos en esa runa
        placedEnemies.forEach(e => {
          const enemigo = e.enemy;
      
          // Excluir la propia carta y el enemigo asociado
          if (enemigo.uuid === cartaEspecial.uuid) return;
          if (enemigo.uuid === cartaEspecial.sourceEnemyUUID) return;
      
          if (enemigo.rune === runeColor) {
            const estados = [...(enemigo.estadosAlterados || [])];
            const idx = estados.findIndex(est => est.id === "TIEMPO");
      
            if (idx >= 0) {
              estados[idx] = { ...estados[idx], count: estados[idx].count + cantidad };
            } else {
              estados.push({ id: "TIEMPO", count: cantidad });
            }
      
            // ✅ Actualizamos el enemigo con updateEnemyEstados
            updateEnemyEstados(enemigo.uuid, estados);
      
            // Log
            logs.push(`⏳ ${tee[enemigo.id] || ta.nombre[enemigo.id]} ${ti.gana} ${cantidad} ${ti.tiempo}`);
          }
        });
      }

        
      // ✅ --- ACTIVA ---
      else if (cap.startsWith("ACTIVA")) {
        const partes = cap.split("_"); // ["ACTIVA", "5", "RUNA"] o ["ACTIVA", "10", "SANA"]
        let activaUUID = cartaEspecial.sourceEnemyUUID;
        const nombreCarta = ta?.nombre?.[cartaEspecial.id] || cartaEspecial.nombre || cartaEspecial.id;
        //const numero = parseInt(partes[1], 10) || 0;
        const numero = partes[1] !== undefined ? parseInt(partes[1], 10) : null;
        const condicion = partes[2] || null;
        let activar = false;
      
        if (numero === 0) {
          activar = true; // ACTIVA_0
        } else if (condicion === "RUNA") {
          const totalRunas = getRuneCount(cartaEspecial.rune);
          if (totalRunas >= numero) activar = true;
        } else if (condicion === "SANA") {
          if (curacionTotal >= numero) activar = true; // Necesitamos acumular curacionTotal
        } else if (condicion === "ESBIRROS") {
          // AÑADIR TURNO DE ESBIRROS
          const esbirros = placedEnemies.filter(e => e.enemy.categoria === "esbirro")
          esbirros.forEach(e => addExtraTurn(e.enemy.uuid));
          logs.push(`⚡ ${nombreCarta} ${ti.activaTurnoEsbirros}`);
        } else if (condicion === "CARTA") {
          // AÑADIR TURNO DE CARTA
          addExtraTurn(cartaEspecial.uuid);
          logs.push(`⚡ ${nombreCarta} ${ti.activaTurnoCarta}`);
        }
      
        if (activar && activaUUID) {
          addExtraTurn(activaUUID);
          const nombreCarta = ta?.nombre?.[cartaEspecial.id] || cartaEspecial.nombre || cartaEspecial.id;
          logs.push(`⚡ ${nombreCarta} ${ti.activaTurno}`);
        }
      }

      // ✅ --- INVOCA ---
      else if (cap.startsWith("INVOCA")) {
        const idxCap = capacidades.indexOf(cap);
        const partes = cap.split("_");
        
        let numRaw = partes[1];
        let numInvocar = 1;
        if (numRaw === "X") {
          numInvocar = heroCount; // número de héroes
        } else {
          numInvocar = parseInt(numRaw, 10) || 1;
        }

        // --- Límite máximo ---
        let maxRaw = partes[3]; // "4" o "NO"
        let maxPermitido = Infinity;
        if (maxRaw !== "NO") {
          maxPermitido = parseInt(maxRaw, 10) || Infinity;
        }

        const enemyId = capacidades[idxCap + 1];
        const categoria = capacidades[idxCap + 2];

        if (enemyId && categoria) {
          // 🔍 Cuántos ya están en juego
          const yaInvocados = placedEnemies.filter(e => e.enemy.id === enemyId && e.enemy.categoria === categoria).length;
      
          // 🔹 Hueco disponible
          const huecoDisponible = maxPermitido === Infinity ? numInvocar : Math.max(0, maxPermitido - yaInvocados);
      
          // 🔹 Cantidad final a invocar
          const cantidadAInvocar = Math.min(numInvocar, huecoDisponible);
      
          if (cantidadAInvocar <= 0) {
            showScenarioToast(`${ti.noMasInvocar}`);
            return;
          }
        
          let simulatedUsedSmall = [...usedColors];
          let simulatedUsedBig = [...usedColorsBig];
          const generatedColors = [];
          let warnedNoColors = false;
      
         for (let i = 0; i < cantidadAInvocar; i++) {
          // 🔍 Buscar candidatos
          const candidatos = ENEMIES.filter(
            e => enemies.includes(e.id) && e.id === enemyId && e.categoria === categoria
          );
    
          if (candidatos.length > 0) {
            const elegido = candidatos[Math.floor(Math.random() * candidatos.length)];
            const isBig = elegido.size === 'grande';
            let nextColorId = getNextAvailableColorSimulated(isBig, simulatedUsedSmall, simulatedUsedBig);
    
            if (!nextColorId) {
              if (!warnedNoColors) {
                appNotify(ti.noColorsAvailable || "No hay más colores disponibles para asignar");
                warnedNoColors = true;
              }
              nextColorId = 'noColor';
            } else {
              if (isBig) simulatedUsedBig.push(nextColorId);
              else simulatedUsedSmall.push(nextColorId);
              generatedColors.push(nextColorId);
            }
    
            // ✅ Añadir enemigo manualmente
            handleManualEnemyAdd(elegido.id, elegido.comportamiento, elegido.categoria, 'NoShow', nextColorId);
            showScenarioToast(`${ti.invoca} ${tee[elegido.id]}`);
          }
        }
      }
    }
      
 
    }
  
    return { logs };
  };


  const checkTiempoSkip = (entity) => {
    if (!entity?.estadosAlterados) return null;
    const idx = entity.estadosAlterados.findIndex(e => e.id === "TIEMPO");
    if (idx === -1) return null;
  
    const estado = entity.estadosAlterados[idx];
    if (estado.count <= 0) return null;
  
    const config = ESTADOS_ALTERADOS.find(e => e.id === "TIEMPO");
    const reduce = config?.numReduce || 1;
    let nuevoCount = estado.count;
    const countOri = estado.count;
    
    if (config?.reduce === "si") {
      nuevoCount = Math.max(0, estado.count - reduce);
    }
  
    const nuevosEstados = [...entity.estadosAlterados];
    nuevosEstados[idx] = { ...estado, count: nuevoCount };
    const finished = nuevoCount === 0 && countOri > 0;
  
    return {
      skipped: shouldSkipTimeTurn({
        reachedZero: finished,
        skipTurnOnTimeZero: entity.skipTurnOnTimeZero,
      }),
      nuevosEstados,
      finished,
    };
  };

  const notifyTimeReduction = (name, skippedData) => {
    showScenarioToast(`⏳ ${name}: ${ti.tiempoReducido || 'Se reduce 1 Ficha de Tiempo'}`);
    if (skippedData?.finished) {
      const template = ti.contadorCartaTerminado || 'El contador sobre la carta {carta} ha terminado.';
      showScenarioToast(`⏳ ${template.replace('{carta}', name)}`);
    }
  };

  const interpretarTexto = (textoOriginal, runeColor, traductor) => {
    const numRunasColor = getRuneCount(runeColor);
    let texto = textoOriginal;
  
    if (texto) {
      texto = texto
        .replaceAll('{X}', numRunasColor)
        .replaceAll('{2*X}', numRunasColor * 2)
        .replaceAll('{3*X}', numRunasColor * 3)
        .replaceAll('{4*X}', numRunasColor * 4);
  
      // 🔹 Reemplazar {clave} por traducción
      texto = texto.replace(/\{([^}]+)\}/g, (_, key) => traductor[key] || key);
  
      // 🔹 Colorear palabras entre [corchetes]
      texto = texto.replace(/\[([^\]]+)\]/g, (_, word) => {
        return `<span style="color: #3B82F6; font-weight: bold;">${traductor[word] || word}</span>`;
      });
  
      return texto;
    }
  
    return '';
  };

  const interpretarCapacidades = async (capacidades, runeColor) => {
    if (!Array.isArray(capacidades) || capacidades.length === 0) return;
   
    capacidades.forEach(cap => {
      // 🔹 Caso: INVOCA_X
      if (cap.startsWith("INVOCA_")) {
        const idxCap = capacidades.indexOf(cap);
        let numRaw = cap.split("_")[1]; // puede ser "2" o "X"
        let num = 1;
        
        let simulatedUsedSmall = [...usedColors];
        let simulatedUsedBig = [...usedColorsBig];
        const generatedColors = [];

        if (numRaw === "X") {
          num = getRuneCount(runeColor); // usamos el color de la runa
        } else {
          num = parseInt(numRaw, 10) || 1;
        }
        
        const enemyId = capacidades[idxCap + 1];
        const categoria = capacidades[idxCap + 2];

        let warnedNoColors = false;
        
        if (enemyId && categoria) {
          for (let i = 0; i < num; i++) {
            
            // 🔍 Filtramos enemigos disponibles que coincidan con ID y categoría
            const candidatos = ENEMIES.filter( e => enemies.includes(e.id) && e.id === enemyId && e.categoria === categoria );

            if (candidatos.length > 0) {
              const elegido = candidatos[Math.floor(Math.random() * candidatos.length)];
              const isBig = elegido.size === 'grande';
              let nextColorId = getNextAvailableColorSimulated(isBig, simulatedUsedSmall, simulatedUsedBig);
              if (!nextColorId) {
                if (!warnedNoColors) {
                  appNotify(ti.noColorsAvailable || "No hay más colores disponibles para asignar");
                  warnedNoColors = true;
                }
                nextColorId = 'noColor';
              } else {
                if (isBig) simulatedUsedBig.push(nextColorId);
                else simulatedUsedSmall.push(nextColorId);
                generatedColors.push(nextColorId);
              }
              // ✅ Añadir enemigo manualmente
    
              handleManualEnemyAdd(elegido.id, elegido.comportamiento, elegido.categoria, 'NoShow', nextColorId);
              showScenarioToast(`${ti.invoca} ${tee[elegido.id]}`);
            }
          }
        }
      }
  
      // 🔹 Caso: ROBA_X
      if (cap.startsWith("ROBA_")) {
        const numRune = parseInt(cap.split("_")[1], 10) || 1;
        const tiles = drawMultipleTiles(numRune);
        tiles?.forEach((tile) => handleTileDraw(tile));
        if (!tiles) setTileWarning(ti.aviso);
        showScenarioToast(`${ti.Roba} ${numRune} ${ti.rune}`);
        discardTileByColor(runeColor);
        handleAcechoEffect(tiles);
      }

    });
    
  };

  const applyBossMarchSummon = (enemy, allEnemies) => {
    if (enemy?.id !== 'boss_22') return;
    const boss = allEnemies.find((entry) => entry.enemy.uuid === enemy.sourceEnemyUUID)?.enemy;
    const minionId = boss?.invoca || 'fallen_woodcutter';
    const hasMinion = allEnemies.some((entry) => entry.enemy.id === minionId);
    if (hasMinion) return;
    const totalHeroes = trackerData.placedHeroes?.length || trackerData.heroes?.length || 0;
    const quantity = totalHeroes <= 2 ? 1 : totalHeroes <= 4 ? 2 : 3;
    const minion = ENEMIES.find((entry) => entry.id === minionId && entry.cara !== 'B');
    const isBig = minion?.size === 'grande';
    const simulatedSmall = [...usedColors];
    const simulatedBig = [...usedColorsBig];
    for (let i = 0; i < quantity; i += 1) {
      const ringColor = getNextAvailableColorSimulated(isBig, simulatedSmall, simulatedBig) || 'noColor';
      if (ringColor !== 'noColor') (isBig ? simulatedBig : simulatedSmall).push(ringColor);
      handleManualEnemyAdd(minionId, undefined, 'esbirro', 'NoShow', ringColor);
    }
    showScenarioToast(`🐾 ${quantity} × ${tee?.[minionId] || minionId}`);
  };

  const logSoulTimeZero = (result) => {
    if (!result?.triggered) return;
    const name = getEnemyName('soul_harvester_boss');
    const statesText = result.states.length > 0
      ? result.states.map((estado) => `${formatEstadoAlterado(estado.id, translations.estadosAlterados)} ×${estado.count}`).join(', ')
      : 'sin estados alterados';
    appendGameLog(
      'event',
      `⏳ ${name}: Ficha de Tiempo a 0. Estados: ${statesText}. Pierde ${result.damage} de vida (${result.vidaAntes} → ${result.vidaDespues}). Se selecciona la runa gris: recupera ARMADURA e inmunidades y elimina los estados.`,
      { round: roundRef.current, turn: turnIndex },
    );
  };

  const reduceSoulHarvesterTime = () => {
    const bossEntry = placedEnemies.find((entry) => entry.enemy?.id === 'soul_harvester_boss');
    if (!bossEntry || getSoulHarvesterTime(bossEntry.enemy) <= 0) return;
    const estados = [...(bossEntry.enemy.estadosAlterados || [])];
    const index = estados.findIndex((estado) => estado.id === 'TIEMPO');
    if (index === -1) estados.push({ id: 'TIEMPO', count: 0 });
    else estados[index] = { ...estados[index], count: Math.max(0, (estados[index].count || 0) - 1) };
    const decremented = { ...bossEntry.enemy, estadosAlterados: estados };
    const result = getSoulHarvesterTime(decremented) === 0
      ? resolveSoulHarvesterTimeZero(decremented)
      : { enemy: decremented, triggered: false };
    setPlacedEnemies((prev) => prev.map((entry) => (
      entry.enemy?.uuid === bossEntry.enemy.uuid ? { ...entry, enemy: result.enemy } : entry
    )));
    logSoulTimeZero(result);
  };

  const procesarInicioTurnoEnemy = (enemy) => {
    // ✅ Control de TIEMPO
    if (!processedTiempoRef.current.has(enemy.uuid)) {
      processedTiempoRef.current.add(enemy.uuid);
      const skippedData = checkTiempoSkip(enemy);
      if (skippedData) {
        const timeZero = enemy.id === 'soul_harvester_boss' && skippedData.finished
          ? resolveSoulHarvesterTimeZero({ ...enemy, estadosAlterados: skippedData.nuevosEstados })
          : null;
        setPlacedEnemies(prev =>
          prev.map(e =>
            e.enemy.uuid === enemy.uuid
              ? { ...e, enemy: timeZero?.enemy || { ...e.enemy, estadosAlterados: skippedData.nuevosEstados } }
              : e
          )
        );
        if (timeZero) logSoulTimeZero(timeZero);
        const nombreEnemy = enemy.tipo === 'especial' || enemy.tipo === 'fallenHero'
          ? ta.nombre?.[enemy.capacidades]
            || ta.nombre?.[`${enemy.id}_${enemy.cara}`]
            || ta.nombre?.[enemy.id]
            || enemy.nombreEnemy
            || enemy.nombre
            || enemy.id
          : tee?.[enemy.id] || enemy.nombre || enemy.id;
        notifyTimeReduction(nombreEnemy, skippedData);
        if (skippedData.skipped) return;
      }
    }
  
    // ✅ Inicio de turno normal
    if (!processedStartEffectsRef.current.has(enemy.uuid)) {
      processedStartEffectsRef.current.add(enemy.uuid);
  
      if (enemy.vida <= 0) {
        finalizeEnemyDeath(enemy, `☠ ${tee[enemy.id]} ${ti.muere_1}`);
        return false;
      }

      // Marcha del Corrompido: si no hay esbirros del tipo que invoca el jefe,
      // genera el grupo de asalto según el número de héroes.
      applyBossMarchSummon(enemy, placedEnemies);
  
      // Estados (fase inicio)
      const { enemy: actualizadoEstados, logs: logsEstados } = aplicarEfectosEstados(enemy, "inicio");
  
      // Capacidades
      const { vida, estados, logs: logsCapacidades } = aplicarCapacidadesActivadas(actualizadoEstados, placedEnemies);
  
      const enemigoFinal = { ...actualizadoEstados, vida, estadosAlterados: estados };
  
      [...logsEstados, ...logsCapacidades].forEach(log =>
        showScenarioToast(`🌀 ${tee[enemigoFinal.id]}: ${log}`)
      );
  
      // Guardar
      setPlacedEnemies(prev =>
        prev.map(e =>
          e.enemy.uuid === enemigoFinal.uuid ? { ...e, enemy: enemigoFinal } : e
        )
      );
  
      if (enemigoFinal.vida <= 0) {
        finalizeEnemyDeath(enemigoFinal, `☠ ${tee[enemigoFinal.id]} ${ti.muere_1}`);
        return false;
      }
    }
  
    return true; // turno válido
  };
  
    

  useEffect(() => {
    const initialHeroes = (Array.isArray(trackerData.heroes) ? trackerData.heroes : [])
      .map((id) => {
        const hero = HEROES.find((entry) => entry.id === id);
        if (!hero) return null;
        const role = trackerData.roles?.[id];
        return { id, role, image: hero.image, position: rolesPositionMap[role] };
      })
      .filter(Boolean);
    setTrackerData(prev => ({ ...prev, placedHeroes: initialHeroes }));
    // Solo al montar: inicializa posiciones desde la configuración guardada.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  // Al iniciar partida, coloca los seguidores guardados en el campamento.
  useEffect(() => {
    const camp = readCampFollowers().filter((blueprint) => !isCohortFollower(blueprint.id));
    if (camp.length === 0) return;
    setTrackerData((prev) => {
      if ((prev.followers || []).length > 0) return prev;
      const entries = camp.map((blueprint) => {
        const follower = getFollower(blueprint.id);
        if (!follower) return null;
        const state = getFollowerState(blueprint.id, blueprint.stateId) || follower.states[0];
        return {
          uid: crypto.randomUUID(),
          id: follower.id,
          name: follower.name,
          epithet: follower.epithet,
          role: follower.role,
          cohort: Boolean(follower.cohort),
          position: ROLE_POSITIONS[follower.role] ?? blueprint.position ?? 0,
          stateId: state.id,
          vida: state.vida,
          vidaMax: state.vida,
          estadosAlterados: [],
          background: blueprint.background || getCompanionBackground(follower.id),
          image: null,
        };
      }).filter(Boolean);
      return { ...prev, followers: entries };
    });
  }, [setTrackerData]);

  // Cursor del turno e historial de deshacer (H8 2/3).
  const {
    turnIndex,
    setTurnIndex,
    roundNumber,
    setRoundNumber,
    previousTurnIndex,
    setPreviousTurnIndex,
    groupTurnTracker,
    setGroupTurnTracker,
    extraTurnsQueue,
    setExtraTurnsQueue,
    extraTurnIndex,
    setExtraTurnIndex,
    extraTurnTotal,
    setExtraTurnTotal,
    extraTurnActive,
    setExtraTurnActive,
    undoCount,
    pushHistory,
    popHistory,
    restoreCursor,
    resetCursor,
  } = useTurnCursor(persistedSession);
  const [currentTurnEntity, setCurrentTurnEntity] = useState(null);
  const processedVoragineRef = useRef(toSet(persistedSession?.processed?.voragine));
  const processedDefenseTurnRef = useRef(toSet(persistedSession?.processed?.defenseTurn));
  const [lastRealTurnIndex, setLastRealTurnIndex] = useState(() => persistedSession.lastRealTurnIndex ?? null);
  const roundRef = useRef(roundNumber);
  const previousTurnIndexRef = useRef(persistedSession.previousTurnIndex ?? null);
  const processedStartEffectsRef = useRef(toSet(persistedSession?.processed?.start));
  const processedEndEffectsRef = useRef(toSet(persistedSession?.processed?.end));
  const processedHeroEffectsRef = useRef(toSet(persistedSession?.processed?.hero));
  const processedCompanionEffectsRef = useRef(toSet(persistedSession?.processed?.companion));
  const lastHeroTurnRef = useRef(persistedSession?.processed?.lastHeroTurn || null);
  const processedCardsRef = useRef(toSet(persistedSession?.processed?.cards));
  const processedBoarTurnRef = useRef(new Set());
  const processedTiempoRef = useRef(toSet(persistedSession?.processed?.tiempo));
  const warriorFaceBInitPromisesRef = useRef(new Map());
  const [presentation, setPresentation] = useState(false);
  const [panelsBelow, setPanelsBelow] = useState(false);
  const [simplified, setSimplified] = useState(false);
  // En móvil la bolsa arranca cerrada: libera altura para el tablero.
  const [bagOpen, setBagOpen] = useState(() => (
    typeof window === 'undefined' ? true : window.innerWidth >= 1024
  ));
  const [historyOpen, setHistoryOpen] = useState(false);
  const [carouselVisibleCount, setCarouselVisibleCount] = useState(3);
  // Rastro de los últimos turnos para el carrusel (anterior / actual / siguiente).
  const turnTrailRef = useRef([]);
  // Cronómetro: segundos del turno actual y marca de inicio del turno.
  const [turnSeconds, setTurnSeconds] = useState(0);
  const turnTimerRef = useRef({ entity: null, startedAt: Date.now() });
  // Densidad del tablero, persistida entre sesiones.
  const [density, setDensity] = useState(() => {
    const stored = readJsonStorage('trackDensity', 'normal');
    return stored === 'compact' ? 'compact' : 'normal';
  });
  const toggleDensity = () => {
    setDensity((prev) => {
      const next = prev === 'compact' ? 'normal' : 'compact';
      writeJsonStorage('trackDensity', next);
      return next;
    });
  };

  // Solape de cartas: normal o más superpuestas para compactar las pilas.
  const [overlap, setOverlap] = useState(() => {
    const stored = readJsonStorage('trackOverlap', 'normal');
    return stored === 'compact' ? 'compact' : 'normal';
  });
  const toggleOverlap = () => {
    setOverlap((prev) => {
      const next = prev === 'compact' ? 'normal' : 'compact';
      writeJsonStorage('trackOverlap', next);
      return next;
    });
  };

  // Carrusel de turnos: oculto por defecto en móvil, visible en escritorio.
  const [carouselOpen, setCarouselOpen] = useState(() => (
    typeof window === 'undefined' ? true : window.innerWidth >= 1024
  ));

  // Guarda los conjuntos de efectos ya procesados para no repetirlos al restaurar la partida.
  const compactSessionEvolutions = (list) => (
    Array.isArray(list)
      ? list.slice(-200).map((entry) => ({
        uuid: entry?.uuid,
        count: Number(entry?.count) || 0,
      }))
      : []
  );

  const compactSessionGroup = (tracker) => ({
    index: Number(tracker?.index) || 0,
    group: Array.isArray(tracker?.group)
      ? tracker.group.slice(0, 40).map((entry) => ({
        uuid: entry?.uuid,
        id: entry?.id,
        type: entry?.type,
        name: entry?.name,
      }))
      : [],
  });

  const compactExtraTurns = (list) => (
    Array.isArray(list) ? list.filter((item) => typeof item === 'string').slice(-50) : []
  );

  const persistProcessed = () => {
    const tail = (values) => [...values].slice(-600);
    writeJsonStorage('trackerSession', {
      schemaVersion: 1,
      enemyEvolutions: compactSessionEvolutions(enemyEvolutions),
      turnIndex,
      lastRealTurnIndex,
      roundNumber,
      previousTurnIndex,
      groupTurnTracker: compactSessionGroup(groupTurnTracker),
      extraTurnsQueue: compactExtraTurns(extraTurnsQueue),
      extraTurnIndex,
      extraTurnTotal,
      processed: {
        voragine: tail(processedVoragineRef.current),
        defenseTurn: tail(processedDefenseTurnRef.current),
        start: tail(processedStartEffectsRef.current),
        end: tail(processedEndEffectsRef.current),
        cards: tail(processedCardsRef.current),
        tiempo: tail(processedTiempoRef.current),
        hero: tail(processedHeroEffectsRef.current),
        companion: tail(processedCompanionEffectsRef.current),
        lastHeroTurn: lastHeroTurnRef.current
          ? String(lastHeroTurnRef.current).slice(0, 200)
          : null,
      },
    });
  };

  useEffect(() => {
    writeJsonStorage('trackerSession', {
      schemaVersion: 1,
      enemyEvolutions: compactSessionEvolutions(enemyEvolutions),
      turnIndex,
      lastRealTurnIndex,
      roundNumber,
      previousTurnIndex,
      groupTurnTracker: compactSessionGroup(groupTurnTracker),
      extraTurnsQueue: compactExtraTurns(extraTurnsQueue),
      extraTurnIndex,
      extraTurnTotal,
    });
  }, [
    enemyEvolutions, turnIndex, lastRealTurnIndex, roundNumber, previousTurnIndex,
    groupTurnTracker, extraTurnsQueue, extraTurnIndex, extraTurnTotal,
  ]);
  
  // Registro del turno activo: quién actúa y en qué ronda.
  // Se declara antes de los efectos del turno para que el historial abra el
  // grupo de la carta antes de registrar sus avisos de runa o incursión.
  const loggedTurnHeaderRef = useRef(null);
  const logCurrentTurnHeader = (entity = currentTurnEntity) => {
    if (!entity) return;
    const entityId = entity.uuid || entity.id;
    const signature = `${roundRef.current}-${turnIndex}-${entityId}`;
    if (loggedTurnHeaderRef.current === signature) return;
    loggedTurnHeaderRef.current = signature;
    const label = resolveEntityLabel({ id: entity.id, name: entity.name, capacidades: entity.capacidades, cara: entity.cara, translations });
    appendGameLog('turn', `Turno de ${label}`, {
      round: roundRef.current,
      turn: turnIndex,
      type: entity.type,
      entityId,
    });
  };

  useEffect(() => {
    if (!currentTurnEntity) return;
    const id = currentTurnEntity.id || currentTurnEntity.uuid;

    // Rastro para el carrusel: solo cuando cambia la entidad.
    const trail = turnTrailRef.current;
    if (trail[trail.length - 1]?.id !== id) {
      trail.push({ id, name: resolveEntityLabel({ id: currentTurnEntity.id, name: currentTurnEntity.name, capacidades: currentTurnEntity.capacidades, cara: currentTurnEntity.cara, translations }), type: currentTurnEntity.type });
      if (trail.length > 6) trail.shift();
    }

    logCurrentTurnHeader(currentTurnEntity);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTurnEntity?.uuid, currentTurnEntity?.id]);

  const applyAllyTurnStart = (entry, abilitiesText) => {
    const { enemy: withStatus, logs } = aplicarEfectosEstados(entry, 'inicio');
    const { entry: withShields, shields } = applyCompanionTurnEffects(withStatus, { abilities: abilitiesText });
    return { entry: withShields, logs, shields };
  };

  useEffect(() => {
    // Un turno adicional no ocupa un hueco propio del orden normal. Mientras
    // esté activo, este efecto no debe volver a imponer la entidad del turno base.
    if (extraTurnActive) return;

    if (turnIndex < 0 || turnIndex >= effectiveTurnOrder.length) return;
    const step = effectiveTurnOrder[turnIndex];

    if (visionClaraActive) {
      const visionStepIndex = effectiveTurnOrder.findIndex((entry) => (
        entry.type === 'enemy' && entry.rune === 'gris' && entry.position === 'abajo'
      ));
      const previousIndex = previousTurnIndexRef.current;
      const atVisionTurn = step.type === 'enemy' && step.rune === 'gris' && step.position === 'abajo';
      // Aunque el hueco de Gris Abajo esté vacío, el medidor lo atraviesa y la
      // ficha debe retirarse igualmente.
      const crossedVisionTurn = previousIndex !== null && visionStepIndex !== -1 && (
        (turnIndex > previousIndex && visionStepIndex > previousIndex && visionStepIndex <= turnIndex) ||
        (turnIndex <= previousIndex && (visionStepIndex > previousIndex || visionStepIndex <= turnIndex))
      );
      if (atVisionTurn || crossedVisionTurn) {
        deactivateVisionClara();
        showScenarioToast('Visión Clara ha terminado: Visión Reducida vuelve a estar activa.');
      }
    }

    // ✅ Mostrar toast inicial solo una vez
    if (previousTurnIndexRef.current === null && roundRef.current === 0) {
      roundRef.current = 1;
      setRoundNumber(1);
      showScenarioToast(`🔁 ${ti.rondaInicial}`);
    }
    
    // 🔁 Detectar nueva ronda
    if (
      previousTurnIndexRef.current !== null &&
      turnIndex !== -1 &&
      turnIndex < previousTurnIndexRef.current
    ) {
      // Solo cuando damos la vuelta al ciclo completo
      processedVoragineRef.current = new Set();
      processedDefenseTurnRef.current = new Set();
      processedStartEffectsRef.current.clear();
      processedEndEffectsRef.current.clear();
      processedCardsRef.current.clear();
      processedBoarTurnRef.current.clear();
      processedTiempoRef.current = new Set();
      processedHeroEffectsRef.current = new Set();
      processedCompanionEffectsRef.current = new Set();
      lastHeroTurnRef.current = null;
      setExecutedRunes([]);
      roundRef.current += 1;
      setRoundNumber(roundRef.current);
      showScenarioToast(`🔁 ${ti.ronda}: ${roundRef.current}`);
    }

    previousTurnIndexRef.current = turnIndex;
    setPreviousTurnIndex(turnIndex);
    
    let hasEntities = false;
    if (step.type === "enemy") {
      hasEntities = placedEnemies.some(
        e =>
          e.enemy.rune === step.rune &&
          e.enemy.position === step.index &&
          e.enemy.runePosition === step.position
      );
    } else if (step.type === "rune") {
      hasEntities = placedRunes.some(
        r =>
          r.rune.colorIndex === step.index &&
          r.rune.posicion === step.position
      );
    } else if (step.type === "hero") {
      hasEntities = trackerData.placedHeroes?.some(
        h => h.role === step.role && h.position === step.index
          && (!step.position || step.position === getRoleSide(h.role))
      );
    } else if (step.type === "companion") {
      hasEntities = (trackerData.companions || []).some((companion) => companion.uid === step.uid);
    } else if (step.type === "follower") {
      hasEntities = (trackerData.followers || []).some((follower) => follower.uid === step.uid);
    }
    
    if (!hasEntities) {
      //console.log("⚠ No hay entidades en el paso actual, avanzamos...");
      setTimeout(() => {
        handleNextTurn();
      }, 800); 
      return;
    }

    if (step.type === 'follower') {
      const follower = (trackerData.followers || []).find((entry) => entry.uid === step.uid);
      if (follower) {
        const data = getFollower(follower.id);
        const name = data?.name || follower.name || follower.id;
        const effectKey = `seguidor-${roundNumber}-${turnIndex}-${follower.uid}`;
        let effective = follower;
        if (!processedCompanionEffectsRef.current.has(effectKey)) {
          processedCompanionEffectsRef.current.add(effectKey);
          const { entry: updated, logs, shields } = applyAllyTurnStart(
            follower,
            (data?.capabilities || []).join('; '),
          );
          effective = updated;
          if ((updated.vida ?? 0) <= 0) {
            setTrackerData((prev) => ({
              ...prev,
              followers: (prev.followers || []).filter((item) => item.uid !== follower.uid),
            }));
            showScenarioToast(`☠ ${name}: ${ti.cae || 'cae'}`);
            setTimeout(() => handleNextTurn(), 800);
            return;
          }
          if (updated !== follower) {
            setTrackerData((prev) => ({
              ...prev,
              followers: (prev.followers || []).map((item) => (
                item.uid === follower.uid ? updated : item
              )),
            }));
          }
          logs.forEach((log) => showScenarioToast(`🌀 ${name}: ${log}`));
          if (shields > 0) {
            showScenarioToast(`🎭 ${name}: ${ti.gana || 'gana'} ${shields} ${ti.escudos || 'escudos'}`);
          }
        }
        setCurrentTurnEntity({ ...effective, type: 'follower', name });
        setGroupTurnTracker({ group: [], index: 0 });
      }
      return;
    }

    if (step.type === 'companion') {
      const companion = (trackerData.companions || []).find((entry) => entry.uid === step.uid);
      if (companion) {
        const name = getCompanionName(companion.id);
        const effectKey = `${roundNumber}-${turnIndex}-${companion.uid}`;
        let effective = companion;
        if (!processedCompanionEffectsRef.current.has(effectKey)) {
          processedCompanionEffectsRef.current.add(effectKey);
          const { entry: updated, logs, shields } = applyAllyTurnStart(
            companion,
            getCompanion(companion.id)?.abilities || '',
          );
          effective = updated;
          if ((updated.vida ?? 0) <= 0) {
            setTrackerData((prev) => ({
              ...prev,
              companions: (prev.companions || []).filter((item) => item.uid !== companion.uid),
            }));
            showScenarioToast(`☠ ${name}: ${ti.cae || 'cae'}`);
            setTimeout(() => handleNextTurn(), 800);
            return;
          }
          if (updated !== companion) {
            setTrackerData((prev) => ({
              ...prev,
              companions: (prev.companions || []).map((item) => (
                item.uid === companion.uid ? updated : item
              )),
            }));
          }
          logs.forEach((log) => showScenarioToast(`🌀 ${name}: ${log}`));
          if (shields > 0) {
            showScenarioToast(`🐾 ${name}: ${ti.gana || 'gana'} ${shields} ${ti.escudos || 'escudos'}`);
          }
        }
        setCurrentTurnEntity({ ...effective, type: 'companion', name });
        setGroupTurnTracker({ group: [], index: 0 });
      }
      return;
    }
    
    // 🔍 ENEMIES
    if (step.type === 'event' && step.id === 'siege') {
      setCurrentTurnEntity({ type: 'event', id: 'siege', name: ti.siegeTitle || 'Asedio de Limiternia' });
      if (!siegeActiveRef.current) return;
      const key = `siege-${roundRef.current}-${turnIndex}`;
      if (processedSiegeTurnRef.current.has(key)) return;
      processedSiegeTurnRef.current.add(key);
      const number = drawSiegeCard();
      const card = SIEGE_CARDS.find((entry) => entry.number === number);
      if (!card) {
        showScenarioToast(`🎴 ${ti.siegeExhausted || 'La baraja de Asedio está agotada'}`);
        return;
      }
      setPendingSiegeCard(card);
      return;
    }

    if (step.type === 'event' && step.id === 'pale_death') {
      setCurrentTurnEntity({ type: 'event', id: 'pale_death', name: ti.paleDeathTitle || 'La Muerte se Acerca' });
      if (!paleDeathActiveRef.current) return;
      const key = `pale-death-${roundRef.current}-${turnIndex}`;
      if (processedPaleDeathTurnRef.current.has(key)) return;
      processedPaleDeathTurnRef.current.add(key);
      const number = drawPaleDeathCard();
      if (number === null || number === undefined) {
        showScenarioToast(`💀 ${ti.paleDeathExhausted || 'El mazo de La Muerte se Acerca está agotado'}`);
        return;
      }
      setPaleDeathCardNumber(number);
      appendGameLog('event', `${ti.paleDeathTitle || 'La Muerte se Acerca'}: ${getPaleDeathCardLabel(number, ti)}`, {
        round: roundRef.current,
        turn: turnIndex,
      });
      return;
    }

    if (step.type === 'enemy') {
       // 🔹 Cogemos los enemigos de este paso normalmente
      let group = placedEnemies
        .filter(e =>
          e.enemy.rune === step.rune &&
          e.enemy.position === step.index &&
          e.enemy.runePosition === step.position
        )
        .map(e => e.enemy);
    
    
          
      if (group.length > 0) {
        const current = group[groupTurnTracker.index];
        if (!current) {
          setTimeout(() => {
            handleNextTurn();
          }, 1500); 
          return;
        }
        setCurrentTurnEntity({ ...current, type: 'enemy', group });
        setGroupTurnTracker({ group, index: groupTurnTracker.index });

        if (isFlickeringBoar(current)) {
          if (processedBoarTurnRef.current.has(current.uuid)) return;
          processedBoarTurnRef.current.add(current.uuid);

          if (current.cara === 'B') {
            const tile = manifestTile();
            const activePiles = [
              ...pilas.filter((pila) => pila.estado === 'activa'),
              ...pilasConcentrada.filter((pila) => pila.estado === 'activa'),
              ...nodosOscuridad.filter((nodo) => nodo.estado === 'activa'),
            ];
            const canPlace = Boolean(tile) && activePiles.some((pila) => (
              pila.tiles?.some((entry) => entry.runa === tile.runa)
            ));
            showScenarioToast(`🐗 ${ti.boarManifest || 'Manifiesta 1 Runa'}${tile ? `: ${ti.colores?.[tile.runa] || tile.runa}` : ''}`);
            if (!canPlace) {
              showScenarioToast(`⚠️ ${ti.boarNoPile || 'No hay una Pila de Runas activa con ese color'}`);
              return;
            }
            showScenarioToast(`🐗 ${ti.boarPlaced || 'Coloca al Jabalí adyacente a una Pila de Runas con ese color'}`);
            setPlacedEnemies(prev => prev.map(entry => (
              entry.enemy.uuid === current.uuid
                ? { ...entry, enemy: { ...entry.enemy, cara: 'A' } }
                : entry
            )));
            setFlippedCards(prev => (prev.includes(current.uuid) ? prev : [...prev, current.uuid]));
            window.setTimeout(() => {
              setFlippedCards(prev => prev.filter(id => id !== current.uuid));
            }, 650);
            return;
          }

          const drawnId = drawFlickeringBoarCardNow();
          const drawnCard = FLICKERING_BOAR_CARDS.find((card) => card.id === drawnId);
          if (!drawnCard) {
            showScenarioToast('🐗 La baraja del Jabalí está vacía.');
            return;
          }
          setPendingBoarCard({
            card: drawnCard,
            enemyUuid: current.uuid,
            movement: Number(current.movimiento) || 3,
          });
          return;
        }
        
        // ✅ Controlar TIEMPO solo si no está procesado este turno
        let currentForResolution = current;
        if (!processedTiempoRef.current.has(current.uuid)) {
          processedTiempoRef.current.add(current.uuid);
          const skippedData = checkTiempoSkip(current);
          if (skippedData) {
            currentForResolution = { ...current, estadosAlterados: skippedData.nuevosEstados };
            const timeZero = current.id === 'soul_harvester_boss' && skippedData.finished
              ? resolveSoulHarvesterTimeZero({ ...current, estadosAlterados: skippedData.nuevosEstados })
              : null;
            setPlacedEnemies(prev => {
              const updated = prev.map(e =>
                e.enemy.uuid === current.uuid
                  ? { ...e, enemy: timeZero?.enemy || { ...e.enemy, estadosAlterados: skippedData.nuevosEstados } }
                  : e
              );
              return updated;
            });
            if (timeZero) logSoulTimeZero(timeZero);
            const nombreEnemy =
              current.tipo === "especial" || current.tipo === "fallenHero"
                ? ta.nombre?.[current.capacidades]
                  || ta.nombre?.[`${current.id}_${current.cara}`]
                  || ta.nombre?.[current.id]
                  || current.nombreEnemy
                  || current.nombre
                  || current.id
                : tee?.[current.id] || current.nombre || current.id;
              notifyTimeReduction(nombreEnemy, skippedData);
          }

          // ✅ Si es carta especial → ejecutar lógica y salir
          if (current.tipo === 'especial' || current.tipo === 'fallenHero') {
            if (currentForResolution.bocaAbajo) return;
            if (!processedCardsRef.current.has(current.uuid)) {
              processedCardsRef.current.add(current.uuid);
              if (current.id === 'cmd_17') {
                setPendingResolutionCard(current);
                setPendingResolutionQuestion(true);
                return;
              }
              applyBossMarchSummon(currentForResolution, placedEnemies);
              const cardRound = roundRef.current;
              const cardTurn = turnIndex;
              aplicarCapacidadesCartaEspecial(currentForResolution).then((result) => {
                const logs = result?.logs || [];
                const cardLabel = ta.nombre?.[currentForResolution.capacidades]
                  || ta.nombre?.[`${currentForResolution.id}_${currentForResolution.cara}`]
                  || ta.nombre?.[currentForResolution.id]
                  || currentForResolution.nombreEnemy
                  || currentForResolution.nombre;
                logs.forEach(log =>
                  showScenarioToast(`🃏 ${cardLabel}: ${log}`, null, null, null, {
                    round: cardRound,
                    turn: cardTurn,
                    type: 'enemy',
                    entityId: currentForResolution.uuid || currentForResolution.id,
                  })
                );
              }).catch((error) => {
                console.error('No se pudo resolver la carta especial:', error);
              });
        
              return;
            }
          }
              
          // ✅ Aplicar efectos al inicio
          if (!processedStartEffectsRef.current.has(current.uuid)) {
            processedStartEffectsRef.current.add(current.uuid);

            if (current.vida <= 0) {
              //setPlacedEnemies(prev => prev.filter(e => e.enemy.uuid !== current.uuid));
              finalizeEnemyDeath(current, `☠ ${tee[current.id]} ${ti.muere_1}`);
              setTimeout(() => {
                //handleNextTurn();
              }, 900); 
              return;
            }

            applyBossMarchSummon(current, placedEnemies);
            
            // 🔹 Efectos de estados (fase inicio)
            const { enemy: actualizadoEstados, logs: logsEstados } = aplicarEfectosEstados(current, "inicio");
  
            // ✅ Aplicar efectos de capacidades activadas
            const { vida, estados, logs: logsCapacidades } = aplicarCapacidadesActivadas(actualizadoEstados, placedEnemies);
            
            // 🔹 Actualizamos enemigo con ambos cambios
            const enemigoFinal = { ...actualizadoEstados, vida, estadosAlterados: estados };


            // ✅ Mostrar logs (estados + capacidades)
            [...logsEstados, ...logsCapacidades].forEach(log => showScenarioToast(`🌀 ${tee[enemigoFinal.id]}: ${log}`));
          
            // 🔹 Guardar en placedEnemies
            setPlacedEnemies(prev =>
              prev.map(e =>
                e.enemy.uuid === enemigoFinal.uuid ? { ...e, enemy: enemigoFinal } : e
              )
            );
          
            // ❌ Si muere tras aplicar efectos → saltar turno
            if (enemigoFinal.vida <= 0) {
              //setPlacedEnemies(prev => prev.filter(e => e.enemy.uuid !== enemigoFinal.uuid));
              finalizeEnemyDeath(enemigoFinal, `☠ ${tee[enemigoFinal.id]} ${ti.muere_1}`);
              setTimeout(() => {
                //handleNextTurn();
              }, 900); 
              return;
            }
          }
          
      
          // ✅ Ejecutar VORÁGINE solo si no está ya procesado
          if (
            Array.isArray(current.capacidades) &&
            current.capacidades.includes('VORAGINE') &&
            !processedVoragineRef.current.has(current.uuid)
          ) {
            // 🔁 Marcar como procesado
            processedVoragineRef.current.add(current.uuid);
            if (current.categoria === 'overlord') {
              setPlacedEnemies(prev => prev.filter(e => !(e.enemy.tipo === 'especial' && e.enemy.sourceEnemyUUID === current.uuid)));
              placeOverlordCards(current, current.uuid, true);
            } else if (['comandante', 'hero'].includes(current.categoria)) {
              setPlacedEnemies(prev => prev.filter(e => !(e.enemy.tipo === 'especial' && e.enemy.sourceEnemyUUID === current.uuid)));
              placeCommanderCards(current, current.uuid, true);
            }
          }
        }
    
        return;
      }
    }
  
    // 🔍 RUNES
    if (step.type === 'rune') {
      const runes = placedRunes
        .filter(r => r.rune.colorIndex === step.index && r.rune.posicion === step.position)
        .map(r => r.rune);
  
      if (runes.length > 0) {
        const currentRune = runes[groupTurnTracker.index];
        if (!currentRune) {
          setTimeout(() => {
              handleNextTurn();
          }, 1500); 
          return;
        }

        setCurrentTurnEntity({ ...currentRune, type: 'rune', group: runes });
        setGroupTurnTracker({ group: runes, index: groupTurnTracker.index });

        if (
          shouldSkipAtrozTurn(currentRune, unawareMonsters)
          && !executedRunes.includes(currentRune.uuid)
        ) {
          skippedRuneFlipsRef.current.add(currentRune.uuid);
          setExecutedRunes(prev => (
            prev.includes(currentRune.uuid) ? prev : [...prev, currentRune.uuid]
          ));
          const message = ti.unawareAtrozSkip
            || '⏭️ Incursión Atroz: no se activa en modo Distraído. Salta su turno.';
          showScenarioToast(message);
          appendGameLog('event', message, { round: roundRef.current, turn: turnIndex });
          setTimeout(() => handleNextTurn(), 1500);
          return;
        }
        
        // ✅ Controlar TIEMPO solo si no está procesado este turno
        if (!processedTiempoRef.current.has(currentRune.uuid)) {
          processedTiempoRef.current.add(currentRune.uuid);
          const skippedData = checkTiempoSkip({ ...currentRune, type: step.type });
    
          if (skippedData) {
            setPlacedRunes(prev => {
                const updated = prev.map(e =>
                  e.rune.uuid === currentRune.uuid
                    ? { ...e, rune: { ...e.rune, estadosAlterados: skippedData.nuevosEstados } }
                    : e
                );
                return updated;
            });
            const runeName = translations.scenarioCard?.[currentRune.id] || currentRune.nombre || currentRune.id;
            if (currentRune.id === 'runa_despertar_furia') {
              reduceSoulHarvesterTime();
              if (skippedData.finished) {
                const unloaded = magicCannons.filter((cannon) => !cannon.loaded);
                unloaded.forEach((cannon) => setMagicCannonLoaded(cannon.id, true));
                if (unloaded.length > 0) {
                  appendGameLog(
                    'event',
                    `🔥 ${runeName}: se recargan ${unloaded.length} cañones mágicos.`,
                    { round: roundRef.current, turn: turnIndex },
                  );
                }
              }
            }
            notifyTimeReduction(runeName, skippedData);
          }

          if (mainBox === 'apocalypse') {
            const specialUpdate = decrementSpecialMechanicTokens(currentRune.estadosAlterados || []);
            if (specialUpdate.previous > 0) {
              setPlacedRunes((prev) => prev.map((entry) => {
                if (entry.rune.uuid !== currentRune.uuid) return entry;
                const updated = decrementSpecialMechanicTokens(entry.rune.estadosAlterados || []);
                return { ...entry, rune: { ...entry.rune, estadosAlterados: updated.estados } };
              }));
              if (specialUpdate.finished) {
                const specialRuneName = translations.scenarioCard?.[currentRune.id] || currentRune.nombre || currentRune.id;
                const template = ti.mecanicaEspecialAgotada || 'La Ficha de Mecánica Especial de la carta {carta} se ha agotado.';
                const message = template.replace('{carta}', specialRuneName);
                showScenarioToast(`✨ ${message}`);
                appendGameLog('event', `✨ ${message}`, { round: roundRef.current, turn: turnIndex });
              }
            }
          }

          if (skippedData?.skipped) return;

          if (currentRune.timeStartsOnTurn && !currentRune.timeStarted) {
            setPlacedRunes((prev) => prev.map((entry) => {
              if (entry.rune.uuid !== currentRune.uuid) return entry;
              const states = [...(entry.rune.estadosAlterados || [])];
              const index = states.findIndex((state) => state.id === 'TIEMPO');
              if (index === -1) states.push({ id: 'TIEMPO', count: 1 });
              else states[index] = { ...states[index], count: Math.max(1, states[index].count || 0) };
              return {
                ...entry,
                rune: { ...entry.rune, estadosAlterados: states, timeStarted: true },
              };
            }));
            appendGameLog(
              'event',
              `🌊 ${translations.scenarioCard?.[currentRune.id] || currentRune.nombre || currentRune.id}: recibe su primera ficha de tiempo.`,
              { round: roundRef.current, turn: turnIndex },
            );
          }
          
         
          if (currentRune.tipo === "defensa" && !currentRune.applyEffect) {
            if (!processedDefenseTurnRef.current.has(currentRune.uuid)) {
            // esto habra que borrarlo
              processedDefenseTurnRef.current.add(currentRune.uuid);
            }
            //return; // no ejecutamos el efecto todavía
          }
           // ✅ Evitar ejecución duplicada
          if (currentRune.applyEffect !== false && !executedRunes.includes(currentRune.uuid)) {
      
            if (currentRune.tipo === 'runa') {
              const warriorOutcomesPromise = currentRune.id === 'runa_apocalipsis_guarida_guerrera'
                && currentRune.cara === 'B'
                ? ensureWarriorFaceBConsequences(currentRune.uuid)
                : null;
              if (currentRune.id === 'runa_despertar_caza') {
                const draws = currentRune.cara === 'B' ? 2 : 1;
                const drawnByColor = {};
                const drawnTilesForGilGaroth = [];
                for (let i = 0; i < draws; i += 1) {
                  const drawnTiles = drawMultipleTiles(1);
                  const tile = drawnTiles?.[0];
                  if (!tile) {
                    setTileWarning(ti.aviso);
                    break;
                  }
                  handleTileDraw(tile);
                  drawnTilesForGilGaroth.push(tile);
                  drawnByColor[tile.runa] = (drawnByColor[tile.runa] || 0) + 1;
                  const x = getRuneCount(tile.runa) + drawnByColor[tile.runa];
                  const message = `🩸 Caza del Cosechador (${currentRune.cara}, ${i + 1}/${draws}): ${ti.colores?.[tile.runa] || tile.runa} → X = ${x}`;
                  showScenarioToast(message);
                }
                void handleGilGarothRuneDraw(drawnTilesForGilGaroth);
              } else if (currentRune.numRunas) {
                // 🔹 Lógica clásica de runa: roba fichas de runa
                const isCaraB = currentRune.cara === 'B';
                const tiles = drawMultipleTiles(currentRune.numRunas);
                tiles?.forEach(tile => handleTileDraw(tile));
                if (!tiles) setTileWarning(ti.aviso);
                handleAcechoEffect(tiles);
                if (currentRune.id === 'runa_apocalipsis_guarida_guerrera' && Array.isArray(tiles)) {
                  const drawnColors = tiles.map((tile) => tile.runa);
                  setPlacedRunes((prev) => prev.map((entry) => (
                    entry.rune.uuid === currentRune.uuid
                      ? { ...entry, rune: { ...entry.rune, lastDrawnColors: drawnColors } }
                      : entry
                  )));
                  void autoResolveWarriorRune(currentRune, drawnColors, warriorOutcomesPromise);
                }
                if (invadidosActivo && isCaraB){
                  handleInvadidosEffect();
                }
                if (currentRune.id === 'runa_despertar_naval' && !isCaraB && tiles?.length) {
                  const tile = tiles[0];
                  const point = generationPoints.find((entry) => entry.color === tile.runa);
                  if (!point) {
                    showIncursionFailure(1, ti.generationNoPoint || 'No hay una Ficha de Generación activa del color de la runa robada.');
                  } else {
                    const target = ENEMIES.find((enemy) => enemy.id === 'infamous_striker');
                    const existing = placedEnemies.filter((entry) => entry.enemy.id === target?.id).length;
                    const totalMonsters = placedEnemies.filter((entry) => entry.enemy.tipo !== 'especial').length;
                    const capacity = Math.max(0, Math.min(4 - existing, 12 - totalMonsters));
                    if (target && capacity > 0) {
                      spawnBatchEnemies(1, target);
                      showScenarioToast(`${ti.added} 1 ${ti.Enemies}: ${ti.colores[tile.runa]}`);
                    } else {
                      showIncursionFailure(1);
                    }
                  }
                }
                if (currentRune.id === 'runa_despertar_naval' && isCaraB && tiles?.length) {
                  const plan = planNavalCannonLoads(magicCannons, tiles);
                  plan.autoLoadedIds.forEach((id) => setMagicCannonLoaded(id, true));

                  const loadedColors = plan.autoLoadedIds
                    .map((id) => magicCannons.find((cannon) => cannon.id === id)?.color)
                    .filter(Boolean);
                  if (loadedColors.length > 0) {
                    showScenarioToast(`Carga de cañones mágicos: ${loadedColors.map((color) => ti.colores?.[color] || color).join(', ')}`);
                  }

                  plan.failures.forEach(({ rune, reason }) => {
                    const color = ti.colores?.[rune] || rune;
                    if (reason === 'no-cannon') {
                      showScenarioToast(`${ti.noMagicCannon || 'No hay Cañón Mágico de color'} ${color}.`);
                    } else {
                      showScenarioToast(`${ti.noUnloadedCannon || 'No hay cañones descargados disponibles para la runa'} ${color}.`);
                    }
                  });

                  if (plan.pending.length > 0) {
                    setNavalCannonQueue(plan.pending);
                  }
                }
                void handleGilGarothRuneDraw(tiles);
              }
      
            } else if (currentRune.tipo === 'asalto') {
              if (currentRune.numRunas) {
                const tiles = drawMultipleTiles(currentRune.numRunas);
                
                if (!tiles) {
                  setTileWarning(ti.aviso);
                } else {
                  tiles.forEach(tile => {
                    handleTileDraw(tile);
                    showScenarioToast(`${ti.interpretaRuna}`);
                    // 🎯 Buscar entrada en ASALTO_GUSANO según color de la runa
                    const gusanoData = ASALTO_GUSANO.find(g => g.rune === tile.runa);
                    if (!gusanoData) return;
                    // 🔹 Traducciones
                    const nombreTrad = tw.nombre[gusanoData.nombre];
                    let textoTrad = tw.texto[gusanoData.texto];
                    // 🔹 Interpretar texto (sustituciones dinámicas)
                    textoTrad = interpretarTexto(textoTrad, tile.runa, ttr);
                    // ✅ Mostrar Toast
                    showScenarioToast(`🪱 ${nombreTrad}: ${textoTrad}`);
                    // 🔹 Procesar lista_capacidad
                    interpretarCapacidades(gusanoData.lista_capacidad, tile.runa);

                  });
                  
                }
                handleAcechoEffect(tiles);
                void handleGilGarothRuneDraw(tiles);
              }
            } else if (currentRune.tipo === 'defensa') {
              // 🔹 Defensa → roba cartas de aldeano o errantes
              const numCartas = currentRune.numRunas || 1;
              const mazo = currentRune.carta; // "aldeano" o "errantes"
      
              for (let i = 0; i < numCartas; i++) {
                // TODO: Lógica para robar del mazo correspondiente (cuando tengamos datos)
                const cartaRobada = drawCardFromDeck(mazo);
                if (cartaRobada) {
                  addAldeano(cartaRobada.id);
                  showCardToast(cartaRobada, mazo); 
                } else {
                  console.warn(`${ti.mazo_1} ${mazo}`);
                }
              }
      
            } else if (currentRune.tipo === 'incursion') {
              if (currentRune.incursion) {
                const config = currentRune.incursion;
                const monsterOnBoard = placedEnemies.some((entry) => entry.enemy.tipo !== 'especial');
                if (config.requiresNoMonsters && monsterOnBoard) {
                  showScenarioToast(`${currentRune.nombre}: sin efecto: hay monstruos en el tablero.`);
                } else {
                  const totalHeroes = trackerData.placedHeroes?.length || 0;
                  const counts = config.counts?.[currentRune.cara] || config.counts?.A || [1, 1, 1];
                  const requested = totalHeroes <= 2 ? counts[0] : totalHeroes <= 4 ? counts[1] : counts[2];
                  const assignedScenarioMonster = currentRune.scenarioMonsterId
                    ? ENEMIES.find((enemy) => (
                      enemy.id === currentRune.scenarioMonsterId && enemy.cara !== 'B'
                    )) || null
                    : scenarioMonster;
                  let target = config.fixedMonsterId
                    ? ENEMIES.find((enemy) => enemy.id === config.fixedMonsterId)
                    : assignedScenarioMonster;
                  if (config.randomMonsterFilter) {
                    const pool = enemiesInSelectedExpansions.filter((enemy) => (
                      enemy.color === config.randomMonsterFilter.color
                      && enemy.categoria === config.randomMonsterFilter.categoria
                      && (!config.randomMonsterFilter.comportamiento
                        || enemy.comportamiento === config.randomMonsterFilter.comportamiento)
                    ));
                    target = pool.length > 0 ? pool[Math.floor(Math.random() * pool.length)] : null;
                  }
                  const tile = manifestTile();
                  if (!tile) {
                    showScenarioToast(ti.aviso4 || 'No se ha podido manifestar la runa.');
                  } else if (requested === 0) {
                    showScenarioToast(`${currentRune.nombre}: 0 esbirros (${totalHeroes} héroes).`);
                  } else if (!target) {
                    showScenarioToast(ti.incursionNoTarget || 'Selecciona un monstruo de escenario antes de resolver esta incursión.');
                  } else {
                    const usesCannons = config.spawnSource === 'cannon';
                    const usesGeneration = config.spawnSource === 'generation';
                    const usesPiles = config.spawnSource === 'pile';
                    const cannonOptions = usesCannons
                      ? (tile.runa === 'azul'
                        ? magicCannons
                        : magicCannons.filter((cannon) => cannon.color === tile.runa))
                      : [];
                    const generationOptions = usesGeneration
                      ? (tile.runa === 'azul'
                        ? generationPoints
                        : generationPoints.filter((point) => point.color === tile.runa))
                      : [];
                    const pileOptions = usesPiles ? getActiveRunePilesForCard() : [];
                    let canSpawn = false;
                    if (usesCannons) {
                      canSpawn = cannonOptions.length > 0;
                    } else if (usesGeneration) {
                      canSpawn = generationOptions.length > 0;
                    } else if (usesPiles) {
                      canSpawn = config.pileChoice
                        ? pileOptions.length > 0
                        : pileOptions.some((pila) => (
                          pila.tiles.some((tileEntry) => tileEntry.runa === tile.runa)
                        ));
                    }
                    if (!canSpawn) {
                      showIncursionFailure(requested);
                    } else {
                      const existing = placedEnemies.filter((entry) => entry.enemy.id === target.id).length;
                      const totalMonsters = placedEnemies.filter((entry) => entry.enemy.tipo !== 'especial').length;
                      const capacity = Math.max(0, Math.min(4 - existing, 12 - totalMonsters));
                      if (capacity <= 0) {
                        showIncursionFailure(requested);
                      } else {
                        setIncursionPlacement({
                          target,
                          requested,
                          remaining: Math.min(requested, capacity),
                          placed: 0,
                          color: tile.runa,
                          usesCannons,
                          usesGeneration,
                          usesPiles,
                          cannonOptions,
                          cannonId: cannonOptions[0]?.id || null,
                          generationOptions,
                          generationId: generationOptions[0]?.id || null,
                          pileOptions,
                          pileId: pileOptions[0]?.id || null,
                        });
                      }
                    }
                  }
                }
              } else {
              const isCaraB = currentRune.cara === 'B';
              const noEnemies = placedEnemies.length === 0;
              const totalHeroes = trackerData.placedHeroes?.length || 0;
              const maxMonstruos = totalHeroes <= 2 ? 2 : totalHeroes <= 4 ? 3 : 4;
              const cardScenarioMonster = currentRune.scenarioMonsterId
                ? ENEMIES.find((enemy) => (
                  enemy.id === currentRune.scenarioMonsterId && enemy.cara !== 'B'
                )) || null
                : scenarioMonster;
              const placedScenarioMonsters = placedEnemies.filter(e => e.enemy.id === cardScenarioMonster?.id);
              const alreadyPlaced = placedScenarioMonsters.length;
              const faltan = Math.max(0, maxMonstruos - alreadyPlaced);
              const totalFinal = alreadyPlaced + maxMonstruos;
              // ✅ Se ejecuta si es cara B o si es cara A y no hay enemigos
              if (isCaraB || (!isCaraB && noEnemies)) {
                const tile = manifestTile();
                if (tile){
                  // ✅ Comprobar spawnPoints
                  const tieneEvento = spawnPoints.some(sp => sp.runa === "evento");
                  const spawnExists = tieneEvento || spawnPoints.some(sp => sp.runa === tile.runa);
                  
                  // ✅ Buscar pilas activas con esa loseta
                  const pilasActivas = getActiveRunePilesForCard();
                  
                  const pilasQueContienen = pilasActivas.filter(pila =>
                    pila.tiles.some(t => t.runa === tile.runa)
                  );
                                
                  if (!spawnExists && pilasQueContienen.length === 0) {
                    // ❌ No hay punto de aparición para ese color
                    showScenarioToast(
                      `${ti.incursionFail} ${ti.colores[tile.runa]} ${ti.noExiste}`
                    );
                    return; // No seguimos con la invocación
                  }
    
                  // ✅ Si hay pilas que la contienen → avisar
                  if (pilasQueContienen.length > 0) {
                     const nombresPilas = pilasQueContienen
                        .map(p => `Nº ${p.numPila}  `)
                        .join(', ');
                     showScenarioToast(`${ti.encontradaEn} -> ${ti.colores[tile.runa]}. ${ti.enPilas}: ${nombresPilas}`);
                  }
                  
                  if (faltan > 0 && cardScenarioMonster) {
                    spawnBatchEnemies(faltan, cardScenarioMonster);
                    if (tieneEvento) {
                      showScenarioToast(`${ti.added} ${faltan} ${ti.Enemies} ${ti.invocaran}: ${ti.enFichaEvento}`);
                    } else {
                      showScenarioToast(`${ti.added} ${faltan} ${ti.Enemies} ${ti.invocaran}: ${ti.colores[tile.runa]}`);
                    }
                  }
                  if (totalFinal > 4) {
                    const exceso = totalFinal - 4;
                    const damage = 3;
                    showScenarioToast(`${ti.excesoIncursion} ${exceso} ${ti.attackes} ${damage} ${ti.daño}.`);
                  }
                } else {
                  showScenarioToast(`${ti.aviso4}`);
                }
              } else {
                showScenarioToast(`${ti.noManifestamos}`);
              }
            }
            }
      
            // ✅ Marcar como ejecutada
            setExecutedRunes(prev => [...prev, currentRune.uuid]);
          }
        }
        
        //return;
      }
    }

    // 🧩 Fallback
    const entity = getNextActiveEntity(turnIndex);
    setCurrentTurnEntity(entity);
    setGroupTurnTracker({ group: [], index: 0 });
    // Efecto de turno: depende del cursor y de las pilas, no de cada callback.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turnIndex, placedEnemies, placedRunes, effectiveTurnOrder, trackerData.companions, extraTurnActive]);

  // Se declara después del efecto de turno para leer los conjuntos ya actualizados.
  useEffect(() => {
    persistProcessed();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turnIndex]);

  const endRoundAfterCannonShot = () => {
    setExtraTurnsQueue([]);
    setExtraTurnIndex(0);
    setExtraTurnTotal(0);
    setExtraTurnActive(false);
    setGroupTurnTracker({ group: [], index: 0 });
    const next = getNextActiveEntity(0);
    const idx = next ? indexOfEntityInOrder(effectiveTurnOrder, next) : -1;
    if (idx === -1) {
      showScenarioToast(ti.noNextTurn || 'No hay siguiente turno disponible');
      return;
    }
    // Fuerza la detección de nueva ronda al pasar al primer turno disponible.
    previousTurnIndexRef.current = effectiveTurnOrder.length - 1;
    setTurnIndex(idx);
    setLastRealTurnIndex(idx);
  };

  const addExtraTurn = (enemyUUID) => {
    setExtraTurnsQueue(prev => {
      const updated = [...prev, enemyUUID];
      setExtraTurnTotal(updated.length);
      return updated;
    });
  };

  const handleAddEnemyActivation = (enemyUUID) => {
    if (!placedEnemies.some((entry) => entry.enemy.uuid === enemyUUID)) return;
    addExtraTurn(enemyUUID);
  };

  const manifestAuraDebilitada = (heroId = null) => {
    const tile = manifestTile();
    if (!tile) {
      showScenarioToast(ti.aviso4 || 'No se ha podido manifestar la runa.');
      return null;
    }
    const message = heroId
      ? (ti.auraDebilitadaManifest || 'Aura Debilitada: {name} manifiesta 1 runa.')
        .replace('{name}', getHeroName(heroId))
      : (ti.auraDebilitadaManifestManual || 'Aura Debilitada: se manifiesta 1 runa.');
    showScenarioToast(message);
    return tile;
  };

  const handleManifestAura = (auraId) => {
    if (auraId !== AURA_DEBILITADA_ID) return;
    manifestAuraDebilitada();
  };

  const handleHeroRecover = async (heroId) => {
    if (hasActiveEnemyAura(placedEnemies, AURA_DEBILITADA_ID)) {
      manifestAuraDebilitada(heroId);
    }
    if (!hasActiveEnemyAura(placedEnemies, AURA_IMPONENTE_ID)) return;
    const candidates = getStrongestMinionCandidates(placedEnemies);
    if (candidates.length === 0) return;

    let selected = candidates[0];
    if (candidates.length > 1) {
      const nameCounts = new Map();
      const candidateNames = candidates.map((entry) => {
        const name = getEnemyName(entry.enemy.id, entry.enemy.color, entry.enemy.nombre);
        nameCounts.set(name, (nameCounts.get(name) || 0) + 1);
        return name;
      });
      const seenNames = new Map();
      const choices = candidates.map((entry, index) => {
        const name = candidateNames[index];
        let label = name;
        if ((nameCounts.get(name) || 0) > 1) {
          const occurrence = (seenNames.get(name) || 0) + 1;
          seenNames.set(name, occurrence);
          label = `${name} #${occurrence}`;
        }
        return { value: entry.enemy.uuid, label, tone: 'amber' };
      });
      const chosenUuid = await appConfirm(
        ti.auraImponenteTie || 'Hay un empate entre los Esbirros con más salud. El Líder del Grupo decide cuál se Activa.',
        {
          title: ti.auraImponenteTieTitle || 'Aura Imponente',
          choices,
        },
      );
      const chosen = candidates.find((entry) => entry.enemy.uuid === chosenUuid);
      if (!chosen) return;
      selected = chosen;
    }

    addExtraTurn(selected.enemy.uuid);
    const name = getEnemyName(selected.enemy.id, selected.enemy.color, selected.enemy.nombre);
    showScenarioToast(
      (ti.auraImponenteActivated || '⚡ Aura Imponente: {name} se Activa.')
        .replace('{name}', name),
    );
  };
  
  /** Siguiente entidad activa en el orden de iniciativa (utilidad pura). */
  const getNextActiveEntity = (startIndex) => findNextActiveEntity({
    order: effectiveTurnOrder,
    startIndex,
    heroes: trackerData.placedHeroes || [],
    enemies: placedEnemies,
    runes: placedRunes,
    companions: trackerData.companions || [],
    followers: trackerData.followers || [],
    events: [
      ...(siegeEvent.active ? ['siege'] : []),
      ...(paleDeathEvent.active && paleDeathEvent.deck.length > 0 ? ['pale_death'] : []),
    ],
  });
  const flipRuneAtTurnEnd = (runeCard) => {
    if (!runeCard?.flipAtTurnEnd) return;
    if (runeCard?.preventTurnFlip) return;
    const nextCard = findOppositeRuneCardFace(runeCard);
    if (!nextCard) return;
    const nextFace = nextCard.cara;
    setPlacedRunes((prev) => prev.map((entry) => (
      entry.rune.uuid === runeCard.uuid
        ? {
          ...entry,
          rune: { ...entry.rune, ...nextCard, cara: nextFace, lastDrawnColors: [] },
        }
        : entry
    )));
    appendGameLog(
      'event',
      `🔄 ${translations.scenarioCard?.[runeCard.id] || runeCard.nombre || runeCard.id}: se voltea a la cara ${nextFace}.`,
      { round: roundRef.current, turn: turnIndex },
    );
  };

  const handleNextTurn = () => {
    if (pendingSiegeCard || siegeAlertQueue.length > 0 || paleDeathCardNumber !== null) return;
    if (currentTurnEntity?.type === 'rune') {
      flipRuneAtTurnEnd(currentTurnEntity);
    }
    // Guardamos el cursor de turno para poder deshacer el último avance.
    if (currentTurnEntity?.bonusAtaqueTemporal) {
      setPlacedEnemies(prev =>
        prev.map(e => {
          if (e.enemy.uuid !== currentTurnEntity.uuid) return e;
          return { ...e, enemy: { ...e.enemy, bonusAtaqueTemporal: 0 } };
        })
      );
    }
    pushHistory({ currentTurnEntity });

    if (extraTurnsQueue.length > 0) {
      const [nextUUID, ...rest] = extraTurnsQueue;
      setExtraTurnsQueue(rest);
      setExtraTurnIndex(extraTurnIndex + 1);
    
      const enemyEntry = placedEnemies.find(e => e.enemy.uuid === nextUUID);
      if (enemyEntry) {
        showScenarioToast(`${ti.activandoTurnoAdicional} ${extraTurnIndex + 1}/${extraTurnTotal}`);
        
        const ok = procesarInicioTurnoEnemy(enemyEntry.enemy);
        if (!ok) {
          setTimeout(() => handleNextTurn(), 800);
          return;
        }
        
        setExtraTurnActive(true);
        setCurrentTurnEntity({ ...enemyEntry.enemy, type: 'enemy', group: [enemyEntry.enemy] });

        // Si la cola queda vacía, reiniciamos índices
        if (rest.length === 0) {
          setExtraTurnIndex(0);
          setExtraTurnTotal(0);
        }
        return;
      }
    } else if (extraTurnsQueue.length === 0){
        setExtraTurnIndex(0);
        setExtraTurnTotal(0);
    }
    setExtraTurnActive(false);

    if (turnIndex === -1) {
      const next = getNextActiveEntity(0);
      if (next) {
        const idx = indexOfEntityInOrder(effectiveTurnOrder, next);
        if (idx !== -1) {
          setTurnIndex(idx);
          setLastRealTurnIndex(idx);
        }
      }
      return;
    }

    // Efectos de fin de turno del héroe (estados alterados), igual que en enemigos.
    // Se aplican al abandonar su turno, una sola vez por turno (firma ronda+índice).
    if (heroManagementEnabled && currentTurnEntity?.type === 'hero' && currentTurnEntity?.id) {
      const heroEndKey = `fin-${roundNumber}-${turnIndex}-${currentTurnEntity.id}`;
      if (!processedHeroEffectsRef.current.has(heroEndKey)) {
        processedHeroEffectsRef.current.add(heroEndKey);
        aplicarEfectosHeroe(currentTurnEntity.id, 'fin');
      }
    }

    if (currentTurnEntity?.type === 'companion' || currentTurnEntity?.type === 'follower') {
      const uid = currentTurnEntity.uid;
      const endKey = `fin-${roundNumber}-${turnIndex}-${uid}`;
      if (!processedCompanionEffectsRef.current.has(endKey)) {
        processedCompanionEffectsRef.current.add(endKey);
        const isCompanion = currentTurnEntity.type === 'companion';
        const field = isCompanion ? 'companions' : 'followers';
        const entry = (trackerData[field] || []).find((item) => item.uid === uid);
        if (entry) {
          const { enemy: updated, logs } = aplicarEfectosEstados(entry, 'fin');
          const name = isCompanion
            ? getCompanionName(entry.id)
            : (getFollower(entry.id)?.name || entry.name || entry.id);
          if ((updated.vida ?? 0) <= 0) {
            setTrackerData((prev) => ({
              ...prev,
              [field]: (prev[field] || []).filter((item) => item.uid !== uid),
            }));
            showScenarioToast(`☠ ${name}: ${ti.cae || 'cae'}`);
          } else {
            if (updated !== entry) {
              setTrackerData((prev) => ({
                ...prev,
                [field]: (prev[field] || []).map((item) => (item.uid === uid ? updated : item)),
              }));
            }
            logs.forEach((log) => showScenarioToast(`🌀 ${name}: ${log}`));
          }
        }
      }
    }

    if (currentTurnEntity?.type === "enemy" && !processedEndEffectsRef.current.has(currentTurnEntity.uuid)) {
      processedEndEffectsRef.current.add(currentTurnEntity.uuid);
    
      const { enemy: actualizado, logs } = aplicarEfectosEstados(currentTurnEntity, "fin");
    
      if (logs.length > 0) {
        logs.forEach(log => showScenarioToast(`🌀 ${tee[actualizado.id]}: ${log}`));
      }
    
      setPlacedEnemies(prev => prev.map(e =>
        e.enemy.uuid === actualizado.uuid ? { ...e, enemy: actualizado } : e
      ));
    
      if (actualizado.vida <= 0) {
        finalizeEnemyDeath(actualizado, `☠ ${tee[actualizado.id]} ${ti.muere_2}`);
      }
    }
        
    // 🔄 Si hay carta con cara, rotarla
    if (currentTurnEntity?.cara) {
      if (currentTurnEntity.type === 'enemy' && !isFlickeringBoar(currentTurnEntity)) {
        // La cara actual se lee del tablero: la entidad puede venir de un turno
        // anterior y quedarse con la cara antigua.
        const enTablero = placedEnemies.find(e => e.enemy.uuid === currentTurnEntity.uuid)?.enemy;
        const caraActual = enTablero?.cara || currentTurnEntity.cara;
        const caraDestino = caraActual === 'A' ? 'B' : 'A';
        // El catálogo repite id/cara por categoría y comportamiento.
        const candidatos = ENEMIES.filter(e => e.id === currentTurnEntity.id && e.cara === caraDestino);
        const nuevo = candidatos.find(e => (
          e.categoria === (enTablero?.categoria ?? currentTurnEntity.categoria)
          && (e.comportamiento || 'estandar') === (enTablero?.comportamiento ?? currentTurnEntity.comportamiento ?? 'estandar')
        )) || candidatos[0];
        if (nuevo) {
          setPlacedEnemies(prev => prev.map(item => {
            if (item.enemy.uuid !== currentTurnEntity.uuid) return item;

            // Las caras B no repiten vida ni estadísticas: se guarda una copia
            // de la cara A para restaurarla exactamente al volver.
            if (caraDestino === 'B') {
              // Se respalda también cuando el guardado antiguo no traía `cara`.
              const respaldoA = item.enemy.respaldoA || (caraActual === 'A' ? {
                vida: item.enemy.vida,
                vidaMax: item.enemy.vidaMax,
                movimiento: item.enemy.movimiento,
                ataque: item.enemy.ataque,
                capacidades: item.enemy.capacidades,
                capacidadesOriginales: item.enemy.capacidadesOriginales,
                inmunidad: item.enemy.inmunidad,
                tipo_ataque: item.enemy.tipo_ataque,
              } : undefined);

              const nuevasProps = {};
              for (const key of PROPIEDADES_ACTUALIZABLES) {
                if (nuevo[key] !== undefined) nuevasProps[key] = nuevo[key];
              }

              return {
                ...item,
                enemy: {
                  ...item.enemy,
                  ...nuevasProps,
                  cara: 'B',
                  respaldoA,
                  capacidades: adjustCapabilitiesByRunes(nuevo.capacidades, nuevo.rune, getRuneCount),
                  capacidadesOriginales: nuevo.capacidades,
                },
              };
            }

            // Vuelta a la cara A: se recupera el respaldo si existe.
            const respaldo = item.enemy.respaldoA;
            let updatedEnemy = respaldo
              ? {
                ...item.enemy,
                ...respaldo,
                cara: 'A',
                capacidades: adjustCapabilitiesByRunes(
                  respaldo.capacidadesOriginales || respaldo.capacidades || [],
                  nuevo.rune || item.enemy.rune,
                  getRuneCount,
                ),
              }
              : {
                ...item.enemy,
                ...Object.fromEntries(
                  PROPIEDADES_ACTUALIZABLES
                    .filter((key) => nuevo[key] !== undefined)
                    .map((key) => [key, nuevo[key]]),
                ),
                cara: 'A',
                capacidades: adjustCapabilitiesByRunes(nuevo.capacidades, nuevo.rune, getRuneCount),
                capacidadesOriginales: nuevo.capacidades,
              };

            // ⚡️ Si pasa a cara A y tiene evolución activa, aplicar bonificación
            const evo = enemyEvolutions.find(e => e.uuid === item.enemy.uuid);
            if (evo && evo.count > 0 && !isFlickeringBoar(item.enemy)) {
              updatedEnemy = {
                ...updatedEnemy,
                ataque: (updatedEnemy.ataque || 0) + (2 * evo.count),
                movimiento: (updatedEnemy.movimiento || 0) + (1 * evo.count),
              };
            }

            return { ...item, enemy: updatedEnemy };
          }));
          setFlippedCards(prev => (prev.includes(currentTurnEntity.uuid) ? prev : [...prev, currentTurnEntity.uuid]));
          setTimeout(() => {
            setFlippedCards(prev => prev.filter(id => id !== currentTurnEntity.uuid));
          }, 650);
        }
      }
  
      if (currentTurnEntity.type === 'rune') {
        // Detectamos la lista de origen según su tipo
        let dataSource = null;
        if (currentTurnEntity.tipo === 'defensa') dataSource = DEFENSA;
        if (currentTurnEntity.tipo === 'incursion') dataSource = [...INCURSION, ...INCURSION_DESPERTAR, ...INCURSION_APOCALIPSIS];
        if (currentTurnEntity.tipo === 'asalto') dataSource = ASALTO;
        // La cara actual se toma del tablero para no repetir siempre la misma.
        const runaEnTablero = placedRunes.find(r => r.rune.uuid === currentTurnEntity.uuid)?.rune;
        // Una runa omitida por Monstruos Distraídos no debe voltearse al saltar su turno.
        if (skippedRuneFlipsRef.current.has(currentTurnEntity.uuid)) {
          skippedRuneFlipsRef.current.delete(currentTurnEntity.uuid);
        // La carta puede bloquear el volteo automático al llegar su turno.
        } else if (!runaEnTablero?.preventTurnFlip && !runaEnTablero?.flipAtTurnEnd) {
          const caraRuna = runaEnTablero?.cara || currentTurnEntity.cara;
          const caraDestinoRuna = caraRuna === 'A' ? 'B' : 'A';
          // Buscar la misma carta pero en la cara opuesta
          const nueva = currentTurnEntity.tipo === 'runa'
            ? findTurnRuneCardFace(runaEnTablero || currentTurnEntity, caraDestinoRuna)
            : dataSource.find(r => r.id === currentTurnEntity.id && r.cara === caraDestinoRuna);

          if (nueva) {
            setPlacedRunes(prev => prev.map(item =>
              item.rune.uuid === currentTurnEntity.uuid
                ? { rune: { ...item.rune, ...nueva, cara: caraDestinoRuna, lastDrawnColors: [] } }
                : item
            ));
            setFlippedCards(prev => (prev.includes(currentTurnEntity.uuid) ? prev : [...prev, currentTurnEntity.uuid]));
            setTimeout(() => {
              setFlippedCards(prev => prev.filter(id => id !== currentTurnEntity.uuid));
            }, 650);
          }
        }
      }
    }
  
   // ➡️ Avanzar dentro del grupo si hay más
    if (
      currentTurnEntity?.group?.length > 1 &&
      groupTurnTracker.index < currentTurnEntity.group.length - 1
    ) {
      const nextIndex = groupTurnTracker.index + 1;
      const nextEntity = currentTurnEntity.group[nextIndex];
      setGroupTurnTracker({ group: currentTurnEntity.group, index: nextIndex });
      setCurrentTurnEntity({ ...nextEntity, type: currentTurnEntity.type, group: currentTurnEntity.group });
      return;
    }
  
    // 🔁 Buscar siguiente entidad
    for (let i = 1; i <= effectiveTurnOrder.length; i++) {
      const idx = (turnIndex + i) % effectiveTurnOrder.length;
      const step = effectiveTurnOrder[idx];
  
      if (step.type === 'companion') {
        const companion = (trackerData.companions || []).find((entry) => entry.uid === step.uid);
        if (companion) {
          setTurnIndex(idx);
          setLastRealTurnIndex(idx);
          setCurrentTurnEntity({ ...companion, type: 'companion', name: getCompanionName(companion.id) });
          setGroupTurnTracker({ group: [], index: 0 });
          return;
        }
      } else if (step.type === 'follower') {
        const follower = (trackerData.followers || []).find((entry) => entry.uid === step.uid);
        if (follower) {
          setTurnIndex(idx);
          setLastRealTurnIndex(idx);
          setCurrentTurnEntity({
            ...follower,
            type: 'follower',
            name: getFollower(follower.id)?.name || follower.name || follower.id,
          });
          setGroupTurnTracker({ group: [], index: 0 });
          return;
        }
      } else if (step.type === 'hero') {
        const hero = trackerData.placedHeroes?.find(h =>
          h.role === step.role && h.position === step.index
            && (!step.position || step.position === getRoleSide(h.role)));
        if (hero) {
          if (!processedTiempoRef.current.has(hero.id)) {
            processedTiempoRef.current.add(hero.id);
            const heroExtras = getHeroExtras(hero.id);
            const skippedData = checkTiempoSkip({ ...hero, estadosAlterados: heroExtras.estadosAlterados || [] });
            if (skippedData) {
              updateHeroExtras(hero.id, { estadosAlterados: skippedData.nuevosEstados });
              notifyTimeReduction(getHeroName(hero.id), skippedData);
            }
          }
          setTurnIndex(idx);
          setLastRealTurnIndex(idx);
          setCurrentTurnEntity({ ...hero, type: 'hero' });
          setGroupTurnTracker({ group: [], index: 0 });
          return;
        }
      } else if (step.type === 'enemy') {
        let enemies = placedEnemies
          .filter(e =>
            e.enemy.rune === step.rune &&
            e.enemy.position === step.index &&
            e.enemy.runePosition === step.position
          )
          .map(e => e.enemy);
      
        
        if (enemies.length > 0) {
          setTurnIndex(idx);
          setLastRealTurnIndex(idx);
          setCurrentTurnEntity({ ...enemies[0], type: 'enemy', group: enemies });
          setGroupTurnTracker({ group: enemies, index: 0 });
          return;
        }
      } else if (step.type === 'event' && step.id === 'siege') {
        if (siegeActiveRef.current) {
          setTurnIndex(idx);
          setLastRealTurnIndex(idx);
          setCurrentTurnEntity({ type: 'event', id: 'siege', name: ti.siegeTitle || 'Asedio de Limiternia' });
          setGroupTurnTracker({ group: [], index: 0 });
          const key = `siege-${roundRef.current}-${idx}`;
          if (!processedSiegeTurnRef.current.has(key)) {
            processedSiegeTurnRef.current.add(key);
            const number = drawSiegeCard();
            const card = SIEGE_CARDS.find((entry) => entry.number === number);
            if (card) setPendingSiegeCard(card);
            else showScenarioToast(`🎴 ${ti.siegeExhausted || 'La baraja de Asedio está agotada'}`);
          }
          return;
        }
      } else if (step.type === 'event' && step.id === 'pale_death') {
        if (paleDeathActiveRef.current) {
          setTurnIndex(idx);
          setLastRealTurnIndex(idx);
          setCurrentTurnEntity({ type: 'event', id: 'pale_death', name: ti.paleDeathTitle || 'La Muerte se Acerca' });
          setGroupTurnTracker({ group: [], index: 0 });
          const key = `pale-death-${roundRef.current}-${idx}`;
          if (!processedPaleDeathTurnRef.current.has(key)) {
            processedPaleDeathTurnRef.current.add(key);
            const number = drawPaleDeathCard();
            if (number === null || number === undefined) {
              showScenarioToast(`💀 ${ti.paleDeathExhausted || 'El mazo de La Muerte se Acerca está agotado'}`);
            } else {
              setPaleDeathCardNumber(number);
            }
          }
          return;
        }
      } else if (step.type === 'rune') {
        const runes = placedRunes
          .filter(r => r.rune.colorIndex === step.index && r.rune.posicion === step.position)
          .map(r => r.rune);
  
        if (runes.length > 0) {
          setTurnIndex(idx);
          setLastRealTurnIndex(idx);
          setCurrentTurnEntity({ ...runes[0], type: 'rune', group: runes });
          setGroupTurnTracker({ group: runes, index: 0 });
          return;
        }
      }
    }
  
    console.warn("No se encontró siguiente entidad disponible para el turno.");
  };

  const undoTurn = () => {
    const snapshot = popHistory();
    if (!snapshot) {
      showScenarioToast(ti.noUndo || 'No hay turnos que deshacer');
      return;
    }
    restoreCursor(snapshot);
    roundRef.current = snapshot.roundNumber;
    previousTurnIndexRef.current = snapshot.previousTurnIndex;
    setCurrentTurnEntity(snapshot.currentTurnEntity);
    if (Array.isArray(snapshot.enemies)) setPlacedEnemies(snapshot.enemies);
    showScenarioToast(ti.undoDone || 'Turno anterior restaurado');
  };

  const handleDrawCommanderCard = (commanderUUID) => {
    const next = drawCommanderCard(placedEnemies, commanderUUID);
    if (next === placedEnemies) return;
    const commander = next.find((entry) => entry.enemy.uuid === commanderUUID)?.enemy;
    if (!commander) return;
    pushHistory({ currentTurnEntity, enemies: placedEnemies });
    setPlacedEnemies(next);
    const count = commander.commanderDeck?.length ?? 0;
    const name = getEnemyName(commander.id, commander.color);
    const message = (ti.commanderDeckDrawLog || 'roba una carta de comandante. Quedan {count}.')
      .replace('{count}', String(count));
    appendGameLog('summon', `${name} ${message}`, { round: roundRef.current, turn: turnIndex });
  };

  const handleShuffleCommanderDeck = (commanderUUID) => {
    const drawCount = Math.min(5, Math.max(1, numHeroes));
    const next = reshuffleCommanderDeck(placedEnemies, commanderUUID, drawCount);
    if (next === placedEnemies) return;
    const commander = next.find((entry) => entry.enemy.uuid === commanderUUID)?.enemy;
    if (!commander) return;
    pushHistory({ currentTurnEntity, enemies: placedEnemies });
    setPlacedEnemies(next);
    const count = commander.commanderDeck?.length ?? 0;
    const name = getEnemyName(commander.id, commander.color);
    const message = (ti.commanderDeckShuffleLog || 'baraja su mazo y roba {draw} cartas. Quedan {count}.')
      .replace('{draw}', String(drawCount))
      .replace('{count}', String(count));
    appendGameLog('summon', `${name} ${message}`, { round: roundRef.current, turn: turnIndex });
  };
  const resetTurnAndHistory = () => {
    resetCursor();
    previousTurnIndexRef.current = null;
    roundRef.current = 1;
    setCurrentTurnEntity(null);
    setLastRealTurnIndex(null);
    setExecutedRunes([]);
    setMistsSofocantesActive(false);
    sceneEternalDarknessRef.current = false;
    processedVoragineRef.current = new Set();
    processedDefenseTurnRef.current = new Set();
    processedStartEffectsRef.current.clear();
    processedEndEffectsRef.current.clear();
    processedCardsRef.current.clear();
    processedTiempoRef.current = new Set();
    processedHeroEffectsRef.current = new Set();
    processedCompanionEffectsRef.current = new Set();
    processedBoarTurnRef.current = new Set();
    processedSiegeTurnRef.current.clear();
    processedPaleDeathTurnRef.current.clear();
    lastHeroTurnRef.current = null;
    turnTrailRef.current = [];
    turnTimerRef.current = { entity: null, startedAt: Date.now() };
    setTurnSeconds(0);
  };

  const restartTurnOrder = () => {
    resetTurnAndHistory();
    showScenarioToast(`🔁 ${ti.rondaInicial}`);
  };
  
  const showToast = (enemyData) => {
  
    toast(
      <AnimatedEnemyToast
        enemyData={enemyData}
        t={translations}

      />,
      {
        position: "top-center",
        autoClose: 5000,
        hideProgressBar: true,
        closeOnClick: true,
        pauseOnHover: false,
        draggable: false,
        progress: undefined,
        toastClassName: '!max-w-[800px] w-auto overflow-visible',
        bodyClassName: '!p-0 !m-0',
      }
    );
  };

  // Cronómetro por turno y tiempo acumulado por héroe.
  useEffect(() => {
    const now = Date.now();
    const previo = turnTimerRef.current;

    // Cierra el turno anterior: si era de un héroe, suma su tiempo.
    if (heroManagementEnabled && previo.entity?.type === 'hero' && previo.entity.id) {
      const transcurrido = Math.round((now - previo.startedAt) / 1000);
      if (transcurrido > 0) {
        const total = addHeroTurnTime(previo.entity.id, transcurrido);
        const nombre = translations.heroes?.[previo.entity.id] || previo.entity.id;
        appendGameLog('turn', `⏱ ${nombre}: ${formatClock(transcurrido)} · total ${formatClock(total)}`, {
          round: roundRef.current,
          turn: turnIndex,
          type: 'hero',
          entityId: previo.entity.id,
        });
        refreshHeroExtras();
      }
    }

    turnTimerRef.current = {
      entity: currentTurnEntity
        ? { type: currentTurnEntity.type, id: currentTurnEntity.id || currentTurnEntity.uuid }
        : null,
      startedAt: now,
    };
    setTurnSeconds(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTurnEntity?.uuid, currentTurnEntity?.id]);

  // Tick de un segundo mientras haya turno activo.
  useEffect(() => {
    if (!currentTurnEntity) return undefined;
    const interval = window.setInterval(() => {
      setTurnSeconds(Math.max(0, Math.floor((Date.now() - turnTimerRef.current.startedAt) / 1000)));
    }, 1000);
    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTurnEntity?.uuid, currentTurnEntity?.id]);

  // Firma única del turno (ronda + índice + entidad): permite aplicar los
  // efectos de inicio aunque el mismo héroe repita turno en rondas distintas.
  const turnSignature = `${roundNumber}-${turnIndex}-${currentTurnEntity?.type || ''}-${currentTurnEntity?.id || currentTurnEntity?.uuid || ''}`;

  // Efectos de INICIO del turno del héroe (estados alterados), igual que en enemigos.
  // La firma del turno se persiste para que recargar la página no vuelva a aplicarlos.
  useEffect(() => {
    if (!heroManagementEnabled) return;
    if (currentTurnEntity?.type !== 'hero' || !currentTurnEntity.id) return;
    if (lastHeroTurnRef.current === turnSignature) return;
    lastHeroTurnRef.current = turnSignature;
    aplicarEfectosHeroe(currentTurnEntity.id, 'inicio');
    persistProcessed();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turnSignature]);

  const showScenarioToast = (message, action = null, action2 = null, extra = null, context = null) => {
    logCurrentTurnHeader();
    const id = createId();
    // Máximo 5 avisos visibles y cierre automático para no tapar el tablero.
    setScenarioToasts(prev => [...prev, { id, message, action, action2, extra }].slice(-5));
    window.setTimeout(() => {
      setScenarioToasts(prev => prev.filter(item => item.id !== id));
    }, 9000);
    // Historial exportable: registra el evento junto al guardado de la partida.
    appendGameLog('event', [message, action, action2].filter(Boolean).join(' · '), {
      round: context?.round ?? roundRef.current,
      turn: context?.turn ?? turnIndex,
      type: context?.type,
      entityId: context?.entityId ?? (currentTurnEntity?.uuid || currentTurnEntity?.id),
    });
  };

  const finalizeEnemyDeath = (enemy, defeatMessage) => {
    if (!enemy?.uuid) return false;
    if (
      isSharedLifelineMarked(enemy.uuid, sharedLifeline)
      && isSharedLifelineMonster(enemy)
    ) {
      // Un enemigo marcado nunca se elimina por una comprobación individual
      // (inicio/fin de turno, estados o daño). Queda retenido a 0 hasta que el
      // efecto colectivo de Hilo de Vida Compartido retire a todos los marcados.
      setPlacedEnemies((prev) => prev.map((entry) => (
        entry.enemy.uuid === enemy.uuid ? { ...entry, enemy } : entry
      )));
      if (!areAllMarkedSharedLifelineEnemiesAtZero(placedEnemies, sharedLifeline)) {
        const name = tee?.[enemy.id] || enemy.nombre || enemy.id;
        const holdMessage = ti.sharedLifelineHoldToast
          || '☠ {name} llega a 0 de Vida, pero el Hilo de Vida Compartido lo mantiene en el track hasta que todos los marcados lleguen a 0.';
        showScenarioToast(holdMessage.replace('{name}', name));
      }
      return false;
    }
    showScenarioToast(defeatMessage);
    removeEnemyByUUID(enemy.uuid);
    return true;
  };

  useEffect(() => {
    if (!terribleCannonNotice) return;
    showScenarioToast(terribleCannonNotice);
    clearTerribleCannonNotice();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [terribleCannonNotice, clearTerribleCannonNotice]);

  useEffect(() => {
    if (roundNumber <= 0 || !swanShipEvent.active) return;
    tickTerribleCannons();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roundNumber, swanShipEvent.active]);

  useEffect(() => {
    if (!rompenodoNotice) return;
    showScenarioToast(rompenodoNotice.message || rompenodoNotice);
    clearRompenodoNotice();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rompenodoNotice, clearRompenodoNotice]);

  // Alturas de carta y separación desde la barra central (ver trackLayout.js).

  // Altura única para TODO el tablero: así todas las etiquetas comparten la misma
  // línea central aunque una posición acumule muchas cartas.
  // Se pasan NÚMEROS DE CARTAS (no alturas): boardSlotHeightFrom aplica stackHeight.
  const countsPerSlot = Array.from({ length: 11 }, (_, i) => {
    const isRuneSlot = Object.values(runesColorMap).includes(i);
    const isRuneText = i === 10;
    const heroesAbove = (trackerData.placedHeroes || []).filter((h) => h.position === i && rolesOnTop.includes(h.role));
    const heroesBelow = (trackerData.placedHeroes || []).filter((h) => h.position === i && rolesOnBottom.includes(h.role));
    const companionsAbove = (trackerData.companions || []).filter((c) => heroesAbove.some((h) => h.id === c.heroId)).length;
    const companionsBelow = (trackerData.companions || []).filter((c) => heroesBelow.some((h) => h.id === c.heroId)).length;
    // Los seguidores se colocan en el lado contrario al de su rol.
    const followersAbove = (trackerData.followers || []).filter((f) => f.position === i && rolesOnBottom.includes(f.role)).length;
    const followersBelow = (trackerData.followers || []).filter((f) => f.position === i && rolesOnTop.includes(f.role)).length;
    const enemiesAbove = isRuneSlot
      ? placedEnemies.filter((e) => e.enemy.position === i && e.enemy.runePosition === 'arriba')
      : [];
    const enemiesBelow = isRuneSlot
      ? placedEnemies.filter((e) => e.enemy.position === i && e.enemy.runePosition === 'abajo')
      : [];
    const compactAbove = simplified ? enemiesAbove.length : 0;
    const compactBelow = simplified ? enemiesBelow.length : 0;
    const normalAbove =
      heroesAbove.length + companionsAbove + followersAbove +
      enemiesAbove.length - compactAbove +
      (isRuneText ? placedRunes.filter((r) => r.rune.colorIndex === i && r.rune.posicion === 'arriba').length : 0);
    const normalBelow =
      heroesBelow.length + companionsBelow + followersBelow +
      enemiesBelow.length - compactBelow +
      (isRuneText ? placedRunes.filter((r) => r.rune.colorIndex === i && r.rune.posicion === 'abajo').length : 0);
    return {
      normal: Math.max(normalAbove, normalBelow),
      compact: Math.max(compactAbove, compactBelow),
    };
  });
  // La densidad compacta reduce cartas y separaciones un 15 %; el solape
  // compacto acerca las cartas entre sí dentro de cada pila.
  const densityFactor = density === 'compact' ? 0.85 : 1;
  const overlapFactor = overlap === 'compact' ? 0.72 : 1;
  const normalCounts = countsPerSlot.map((counts) => counts.normal);
  const compactCounts = countsPerSlot.map((counts) => counts.compact);
  const fallbackBoardSlotHeight = (
    simplified
      ? simplifiedSlotHeightFrom(normalCounts, compactCounts)
      : boardSlotHeightFrom(normalCounts)
  ) * densityFactor * overlapFactor;
  const measuredTop = Object.values(slotExtents).reduce((max, extents) => Math.max(max, extents.top || 0), 0);
  const measuredBottom = Object.values(slotExtents).reduce((max, extents) => Math.max(max, extents.bottom || 0), 0);
  const hasMeasuredStacks = Object.keys(slotExtents).length > 0;
  const SLOT_EDGE_PADDING = 30;
  const SLOT_MIN_HALF = 280 * densityFactor;
  const slotTopHeight = hasMeasuredStacks
    ? Math.max(SLOT_MIN_HALF, measuredTop + SLOT_EDGE_PADDING)
    : fallbackBoardSlotHeight / 2;
  const slotBottomHeight = hasMeasuredStacks
    ? Math.max(SLOT_MIN_HALF, measuredBottom + SLOT_EDGE_PADDING)
    : fallbackBoardSlotHeight / 2;
  const boardSlotHeight = slotTopHeight + slotBottomHeight;
  const centerOffset = slotTopHeight;

  const currentSlotIndex = (() => {
    if (!currentTurnEntity) return -1;
    if (currentTurnEntity.type === 'rune') return currentTurnEntity.colorIndex ?? -1;
    if (currentTurnEntity.type === 'companion') {
      const hero = (trackerData.placedHeroes || []).find((entry) => entry.id === currentTurnEntity.heroId);
      return hero?.position ?? -1;
    }
    return typeof currentTurnEntity.position === 'number' ? currentTurnEntity.position : -1;
  })();

  // Cada posición del tablero se renderiza en su propio componente.
  const activeCampaign = mainBox || 'core';
  const badgeNamesByHero = (() => {
    const record = normalizeCampRecord(trackerData.campRecord);
    const allowedConsequences = new Set(
      getConsecuenciasForCampaign(activeCampaign, selectedExpansions).map((item) => item.id),
    );
    const leaderEntry = (trackerData.placedHeroes || []).find((hero) => isLeaderRole(hero.role));
    const leaderExtras = leaderEntry ? getHeroExtras(leaderEntry.id) : null;
    const consequenceNames = record.consecuencias
      .filter((id) => allowedConsequences.has(id))
      .map((id) => getConsecuenciaLabel(id, language, leaderEntry ? getHeroName(leaderEntry.id) : ''));

    const partyAuras = (trackerData.placedHeroes || []).flatMap((hero) => {
      const aura = getAura((getHeroExtras(hero.id).auras || [])[0]);
      const active = aura
        && aura.campaign === activeCampaign
        && (!aura.expansionId || selectedExpansions.includes(aura.expansionId))
        && aura.visibility === 'party';
      return active ? [{ heroId: hero.id, aura }] : [];
    });

    const allowedStatuses = new Set(
      getEstadosForCampaign(activeCampaign, selectedExpansions).map((item) => item.id),
    );
    const sharedStatusNames = (() => {
      const counts = new Map();
      record.estadosCompartidos
        .filter((id) => allowedStatuses.has(id))
        .forEach((id) => counts.set(id, (counts.get(id) || 0) + 1));
      return [...counts.entries()].map(([id, count]) => (
        `${getEstadoName(id, language)}${count > 1 ? ` ×${count}` : ''}`
      ));
    })();
    const statusName = (entry) => {
      const id = typeof entry === 'string' ? entry : entry?.id;
      const estado = getEstado(id);
      if (estado && !allowedStatuses.has(estado.id)) return null;
      const count = Math.max(1, Number(entry?.count) || 1);
      const base = typeof entry === 'object' && entry
        ? entry.name?.[language] || entry.name?.es || entry.nombre || getEstadoName(id, language)
        : getEstadoName(id, language);
      return `${base}${count > 1 ? ` ×${count}` : ''}`;
    };

    const leaderPartyStatuses = (leaderExtras?.estados || []).filter((entry) => {
      const estado = getEstado(typeof entry === 'string' ? entry : entry?.id);
      return estado?.campaign === activeCampaign
        && (!estado.expansionId || selectedExpansions.includes(estado.expansionId))
        && estado.visibility === 'party';
    });

    return Object.fromEntries((trackerData.placedHeroes || []).map((hero) => {
      const extras = getHeroExtras(hero.id);
      const aura = getAura((extras?.auras || [])[0]);
      const auraNames = [];
      if (
        aura?.campaign === activeCampaign
        && (!aura.expansionId || selectedExpansions.includes(aura.expansionId))
      ) {
        auraNames.push(getAuraName(aura.id, language));
      }
      partyAuras
        .filter((entry) => entry.heroId !== hero.id)
        .forEach(({ aura: partyAura }) => {
          const name = getAuraName(partyAura.id, language);
          if (!auraNames.includes(name)) auraNames.push(name);
        });

      const localConsequenceNames = (extras?.consecuencias || [])
        .filter((id) => allowedConsequences.has(id))
        .map((id) => getConsecuenciaLabel(id, language, hero.id === leaderEntry?.id ? getHeroName(hero.id) : ''));

      const statusNames = [
        ...sharedStatusNames,
        ...(extras?.estados || []).map(statusName).filter(Boolean),
      ];
      if (hero.id !== leaderEntry?.id) {
        leaderPartyStatuses.map(statusName).filter(Boolean).forEach((name) => {
          if (!statusNames.includes(name)) statusNames.push(name);
        });
      }

      return [hero.id, {
        aura: [...new Set(auraNames)],
        consequences: [...new Set([...consequenceNames, ...localConsequenceNames])],
        statuses: [...new Set(statusNames)],
      }];
    }));
  })();

  const handleSummonWarRevenants = async (requested) => {
    const amount = Math.max(0, Math.floor(Number(requested) || 0));
    if (amount <= 0) return 0;
    const colorSim = { small: [...usedColors], big: [...usedColorsBig] };
    const limits = createGilGarothSummonLimits();
    return summonGilGarothMinionGroup('garothian_revenant', amount, colorSim, limits);
  };

  const slotDeps = {
    runesColorMap,
    getRuneColorFromIndex,
    COLOR_RUNAS,
    runes,
    tr,
    ti,
    tea,
    ta: translations.cartas_ataque || {},
    placedHeroes: trackerData.placedHeroes || [],
    placedEnemies,
    placedRunes,
    placedFollowers: trackerData.followers || [],
    openFollower: setSelectedFollowerUid,
    siegeEvent,
    openSiegeDeck: () => setSiegeDeckOpen(true),
    paleDeathEvent,
    openPaleDeathDeck: () => {
      if (paleDeathEvent.current !== null) setPaleDeathCardNumber(paleDeathEvent.current);
    },
    onCannonShotEndRound: endRoundAfterCannonShot,
    rolesOnTop,
    rolesOnBottom,
    currentTurnEntity,
    currentSlotIndex,
    flippedCards,
    boardSlotHeight,
    centerOffset,
    bottomOffset: slotBottomHeight,
    onStackExtents: handleSlotExtents,
    getHeroName,
    getHeroProf,
    getHeroExtras,
    getEnemyName,
    getEffectiveStats: getEnemyEffectiveStats,
    heroManagementEnabled,
    onRemove,
    openEnemyModal,
    openCommanderAttackModal,
    unawareMonsters,
    onDrawPolymorphCard: handleDrawPolymorphCard,
    removeRuneByUUID,
    onSummonEnemy: (enemyId) => handleManualEnemyAdd(enemyId, 'estandar', 'esbirro', 'NoShow'),
    onSummonWarRevenants: handleSummonWarRevenants,
    onWarriorSummon: (runeUuid, kind) => handleWarriorRuneSummon(runeUuid, kind),
    setSelectedHeroId,
    companions: trackerData.companions || [],
    onOpenCompanion: setSelectedCompanionUid,
    RuneCard,
    campaign: activeCampaign,
    badgeNamesByHero,
    statusLabels: ti,
  };

  const renderSlot = (index, options = {}) => (
    <TrackSlot
      index={index}
      compact={Boolean(options.compact)}
      density={options.density || density}
      overlap={options.overlap || overlap}
      simplified={Boolean(options.simplified)}
      deps={slotDeps}
    />
  );

  const currentEntityName = (() => {
    const entity = currentTurnEntity;
    if (!entity) return '';
    return resolveEntityLabel({ id: entity.id, name: entity.name, capacidades: entity.capacidades, cara: entity.cara, translations });
  })();

  const resolveTurnVisual = (entity) => {
    if (!entity) return {};
    if (entity.type === 'hero') {
      const hero = (trackerData.placedHeroes || []).find((item) => item.id === entity.id);
      return {
        heroId: entity.heroId || entity.id,
        image: entity.image || hero?.image,
        color: entity.color || getHeroClass(entity.id)?.color,
      };
    }
    if (entity.type === 'enemy') {
      const entry = placedEnemies.find((item) => (
        (entity.uuid && item.enemy.uuid === entity.uuid)
        || item.enemy.uuid === entity.id
        || item.enemy.id === entity.id
      ));
      return {
        image: entry?.enemy?.image || entity.image,
        color: entry?.enemy?.color || entity.color,
      };
    }
    if (entity.type === 'companion') {
      const companion = (trackerData.companions || []).find((item) => (
        item.uid === entity.id || item.id === entity.id
      ));
      return { image: companion?.image || entity.image, color: entity.color };
    }
    if (entity.type === 'follower') {
      const follower = (trackerData.followers || []).find((item) => (
        item.uid === entity.id || item.id === entity.id
      ));
      return { image: follower?.image || entity.image, color: entity.color };
    }
    return { image: entity.image, color: entity.color };
  };

  const withTurnVisual = (entity) => (
    entity ? { ...entity, ...resolveTurnVisual(entity) } : null
  );

  // Carrusel: anterior (rastro), actual y próximos turnos (adicionales + orden normal).
  const carouselPrev = (() => {
    const trail = turnTrailRef.current;
    return withTurnVisual(trail.length >= 2 ? trail[trail.length - 2] : null);
  })();
  const carouselCurrent = currentTurnEntity
    ? withTurnVisual({
      id: currentTurnEntity.id || currentTurnEntity.uuid,
      uuid: currentTurnEntity.uuid,
      name: currentEntityName,
      type: currentTurnEntity.type,
    })
    : null;
  const carouselRequestedFutureCount = Math.max(0, carouselVisibleCount - 2);
  const carouselExtraTurns = extraTurnsQueue
    .map((enemyUUID) => {
      const entry = placedEnemies.find((item) => item.enemy.uuid === enemyUUID);
      if (!entry) return null;
      const enemy = entry.enemy;
      const name = resolveEntityLabel({
        id: enemy.id,
        name: enemy.name,
        capacidades: enemy.capacidades,
        cara: enemy.cara,
        translations,
      });
      return withTurnVisual({
        ...enemy,
        type: 'enemy',
        id: enemy.id,
        uuid: enemy.uuid,
        name,
        group: [enemy],
        isExtraTurn: true,
      });
    })
    .filter(Boolean);
  const carouselFutureSlotCount = Math.max(carouselRequestedFutureCount, carouselExtraTurns.length);
  const carouselNormalFutureCount = Math.max(0, carouselFutureSlotCount - carouselExtraTurns.length);
  const carouselFuture = (() => {
    if (turnIndex < 0 || carouselNormalFutureCount === 0) return carouselExtraTurns;
    const upcoming = findUpcomingActiveEntities({
      order: effectiveTurnOrder,
      startIndex: turnIndex + 1,
      count: carouselNormalFutureCount,
      heroes: trackerData.placedHeroes || [],
      enemies: placedEnemies,
      runes: placedRunes,
      companions: trackerData.companions || [],
      followers: trackerData.followers || [],
      events: [
        ...(siegeEvent.active ? ['siege'] : []),
        ...(paleDeathEvent.active && paleDeathEvent.deck.length > 0 ? ['pale_death'] : []),
      ],
    }).map((next) => {
      const name = resolveEntityLabel({
        id: next.id,
        name: next.name,
        capacidades: next.capacidades,
        cara: next.cara,
        translations,
      });
      return withTurnVisual({
        name,
        type: next.type,
        id: next.id,
        uuid: next.uuid,
        image: next.image,
        color: next.color,
      });
    });
    return [...carouselExtraTurns, ...upcoming];
  })();
  const carouselExpandedForExtras = carouselExtraTurns.length > carouselRequestedFutureCount;
  const handleCarouselVisibleCountChange = (next) => {
    setCarouselVisibleCount(Math.min(8, Math.max(3, Number(next) || 3)));
  };

  const turnTypeLabels = {
    hero: ti.typeHero || 'Héroe',
    companion: ti.typeCompanion || 'Compañero',
    follower: ti.typeFollower || 'Seguidor',
    enemy: ti.typeEnemy || 'Enemigo',
    rune: ti.typeRune || 'Runa',
    event: ti.typeEvent || 'Evento',
  };

  const RUNE_HEX = { gris: '#94a3b8', rojo: '#ef4444', verde: '#22c55e', naranja: '#f97316', azul: '#3b82f6' };
  const slotSummaries = Array.from({ length: 11 }, (_, index) => {
    const runeColorId = Object.keys(runesColorMap).find((key) => runesColorMap[key] === index);
    const label =
      index === 0 ? (tr.defensor || 'Defensor') :
      index === 2 ? (tr.apoyo || 'Apoyo') :
      index === 4 ? (tr.lider || 'Líder') :
      index === 6 ? (tr.agresor || 'Agresor') :
      index === 8 ? (tr.controlador || 'Controlador') :
      index === 10 ? (ti.rune || 'Runa') :
      `${ti.rune || 'Runa'} ${ti.colores?.[runeColorId] || ''}`.trim();

    const heroEntities = (trackerData.placedHeroes || [])
      .filter((hero) => hero.position === index)
      .map((hero) => ({
        kind: 'hero',
        heroId: hero.id,
        name: getHeroName(hero.id),
        image: hero.image,
        color: getHeroClass(hero.id)?.color || '#5e1f2a',
      }));
    const enemyEntities = placedEnemies
      .filter((entry) => entry.enemy.position === index)
      .map((entry) => {
        const source = entry.enemy.sourceEnemyUUID
          ? placedEnemies.find((candidate) => candidate.enemy.uuid === entry.enemy.sourceEnemyUUID)?.enemy
          : null;
        const cardName = translations.cartas_ataque?.nombre?.[entry.enemy.capacidades]
          || translations.cartas_ataque?.nombre?.[entry.enemy.id]
          || entry.enemy.nombre
          || entry.enemy.id;
        return {
          kind: 'enemy',
          name: entry.enemy.tipo === 'especial'
            ? cardName
            : (getEnemyName(entry.enemy.id, entry.enemy.color) || cardName),
          image: entry.enemy.imagen || source?.imagen,
          color: source?.categoria === 'jefe' || entry.enemy.categoria === 'jefe'
            ? '#a21caf'
            : (entry.enemy.tipo === 'especial' ? '#b45309' : '#b91c1c'),
        };
      });
    const runeEntities = placedRunes
      .filter((entry) => entry.rune.colorIndex === index)
      .map((entry) => {
        const colorName = getRuneColorFromIndex(entry.rune.colorIndex);
        const runeColor = COLOR_RUNAS.find((color) => color.id === colorName);
        return {
          kind: 'rune',
          name: translations.scenarioCard?.[entry.rune.id] || entry.rune.nombre || entry.rune.id,
          image: runeColor?.imagenSin,
          color: RUNE_HEX[colorName] || '#94a3b8',
        };
      });

    const entities = [...heroEntities, ...enemyEntities, ...runeEntities];
    const names = entities.map((entity) => entity.name);
    const slotColor = index % 2 === 1 ? (RUNE_HEX[getRuneColorFromIndex(index)] || null) : null;

    return { index, label, count: entities.length, names: names.join(' · '), entities, slotColor };
  });

  const handleCampPhase = async () => {
    resetEnemySession();
    resetPlacedRunes();
    resetGameState();
    resetNodeMechanics();
    resetSiegeEvent();
    resetFlickeringBoarDeck();
    resetGenerationPoints();
    resetMagicCannons();

    (trackerData.heroes || []).forEach((heroId) => resetHeroForNewGame(heroId));
    setTrackerData((prev) => ({
      ...prev,
      campRecord: {
        ...normalizeCampRecord(prev.campRecord),
        estadosCompartidos: [],
      },
      companions: (prev.companions || [])
        .filter((companion) => companion.type !== 'mascota')
        .map((companion) => ({
          ...companion,
          vida: companion.vidaMax ?? companion.vida,
          estadosAlterados: [],
          estados: [],
        })),
      followers: (prev.followers || []).map((follower) => ({
        ...follower,
        vida: follower.vidaMax ?? follower.vida,
        estadosAlterados: [],
        estados: [],
      })),
    }));
    refreshHeroExtras();
    setIsCampPhaseOpen(false);
    resetTurnAndHistory();

    await new Promise((resolve) => { window.setTimeout(resolve, 250); });

    try {
      const now = new Date();
      const name = `Campamento ${now.toLocaleDateString('es-ES')} ${now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`;
      saveGame({ name, snapshot: createStorageSnapshot('full') });
      toast.success(ti.campPhaseSaved || 'Fase de Campamento completada y partida guardada.');
    } catch (error) {
      toast.error(error?.message || ti.campPhaseSaveError || 'No se pudo guardar la partida del campamento.');
    }
  };

  const handleSequentialAdventure = async () => {
    const runeSequence = runSequentialCleanup();
    setIsSequentialAdventureOpen(false);
    resetTurnAndHistory();

    const randomize = await appConfirm(
      ti.sequentialAdventureRuneQuestion || '¿Cómo quieres colocar las runas contadas?',
      {
        title: ti.sequentialAdventureTitle || 'Aventura Secuencial',
        confirmLabel: ti.sequentialAdventureRandom || 'Aleatorio',
        cancelLabel: ti.sequentialAdventureSame || 'Misma distribución',
      },
    );
    restoreRunesFromSequence(runeSequence, randomize);

    await new Promise((resolve) => { window.setTimeout(resolve, 250); });

    try {
      const now = new Date();
      const name = `Aventura Secuencial ${now.toLocaleDateString('es-ES')} ${now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`;
      saveGame({ name, snapshot: createStorageSnapshot('full') });
      toast.success(ti.sequentialAdventureSaved || 'Aventura Secuencial completada y partida guardada.');
    } catch (error) {
      toast.error(error?.message || ti.sequentialAdventureSaveError || 'No se pudo guardar la partida de la aventura secuencial.');
    }
  };

  const chooseSceneCompanionHero = (companion) => {
    const activeHeroes = (trackerData.placedHeroes || [])
      .map((hero) => hero.id)
      .filter(Boolean);
    if (activeHeroes.length === 0) return Promise.resolve(null);
    if (activeHeroes.length === 1) return Promise.resolve(activeHeroes[0]);
    return new Promise((resolve) => {
      setSceneCompanionChoice({ companion, heroes: activeHeroes, resolve });
    });
  };

  const resolveSceneCompanionHero = (heroId) => {
    const choice = sceneCompanionChoice;
    if (!choice) return;
    setSceneCompanionChoice(null);
    choice.resolve(heroId || null);
  };

  const chooseDuoDarenCompanion = (options) => new Promise((resolve) => {
    setDuoDarenChoice({ options, resolve });
  });

  const resolveDuoDarenCompanion = (companion) => {
    const choice = duoDarenChoice;
    if (!choice) return;
    setDuoDarenChoice(null);
    choice.resolve(companion || null);
  };

  const resolveGilGarothGenerationColor = async (runeColor) => {
    if (runeColor !== 'azul') {
      if (!runeColor) return null;
      if (generationPoints.some((point) => point.color === runeColor)) return runeColor;
      appNotify(ti.gilGarothNoGeneration || 'No hay ficha de generación disponible del color de la runa.');
      return null;
    }
    const colors = [...new Set(generationPoints.map((point) => point.color).filter(Boolean))];
    if (colors.length === 0) {
      appNotify(ti.gilGarothNoGeneration || 'No hay ficha de generación disponible del color de la runa.');
      return null;
    }
    if (colors.length === 1) return colors[0];
    return new Promise((resolve) => {
      setGilGarothGenerationChoice({
        title: ti.gilGarothChooseGeneration || 'Elige la ficha de generación',
        options: colors.map((color) => ({ id: color, color })),
        resolve,
      });
    });
  };

  const resolveGilGarothGenerationChoice = (option) => {
    const choice = gilGarothGenerationChoice;
    if (!choice) return;
    setGilGarothGenerationChoice(null);
    choice.resolve(choice.resolveOption ? (option || null) : (option?.color || null));
  };

  const pickGilGarothChampion = (color) => {
    const seen = new Set();
    const pool = enemiesInSelectedExpansions.filter((enemy) => {
      if (enemy.tipo !== 'enemigo' || enemy.cara === 'B') return false;
      if (enemy.scenario === 'escenario') return false;
      if (enemy.color !== color || enemy.categoria !== 'campeon') return false;
      const key = `${enemy.id}|${enemy.comportamiento || 'estandar'}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    if (pool.length === 0) return null;
    return pool[Math.floor(Math.random() * pool.length)];
  };

  const createGilGarothSummonLimits = () => {
    const byId = {};
    placedEnemies.forEach((entry) => {
      const id = entry.enemy?.id;
      if (!id) return;
      byId[id] = (byId[id] || 0) + 1;
    });
    return {
      byId,
      total: placedEnemies.filter((entry) => entry.enemy.tipo !== 'especial').length,
    };
  };

  const summonGilGarothEnemy = async (enemy, requested, colorSim, limits) => {
    if (!enemy || requested <= 0) return 0;
    const existing = limits.byId[enemy.id] || 0;
    const capacity = Math.max(0, Math.min(4 - existing, 12 - limits.total));
    const toPlace = Math.min(requested, capacity);
    if (toPlace < requested) showIncursionFailure(requested - toPlace);
    const isBig = enemy.size === 'grande';
    let warnedNoColors = false;
    for (let i = 0; i < toPlace; i += 1) {
      let ringColor = getNextAvailableColorSimulated(isBig, colorSim.small, colorSim.big);
      if (!ringColor) {
        if (!warnedNoColors) {
          appNotify(ti.noColorsAvailable);
          warnedNoColors = true;
        }
        ringColor = 'noColor';
      } else if (isBig) {
        colorSim.big.push(ringColor);
      } else {
        colorSim.small.push(ringColor);
      }
      await handleManualEnemyAdd(enemy.id, enemy.comportamiento, enemy.categoria, 'NoShow', ringColor);
      limits.byId[enemy.id] = (limits.byId[enemy.id] || 0) + 1;
      limits.total += 1;
    }
    return toPlace;
  };

  const summonGilGarothMinionGroup = async (enemyId, requested, colorSim, limits) => {
    const target = ENEMIES.find((enemy) => enemy.id === enemyId && enemy.cara !== 'B');
    return summonGilGarothEnemy(target, requested, colorSim, limits);
  };

  const handleGilGarothRuneDraw = async (tiles = []) => {
    if (!gilGaroth?.active) return;
    const drawnTiles = Array.isArray(tiles) ? tiles.filter(Boolean) : [];
    if (drawnTiles.length === 0) return;
    const cardNumber = advanceGilGarothCard();
    if (!cardNumber) return;
    setGilGarothCardNumber(cardNumber);
    appendGameLog(
      'event',
      `🎴 ${ti.gilGarothTitle || 'Batalla por Gil Garoth'}: ${getGilGarothCardLabel(cardNumber, ti)}`,
      { round: roundRef.current, turn: turnIndex },
    );
    if (cardNumber === 1) return;
    if ([2, 4, 6, 8].includes(cardNumber)) {
      for (let i = 0; i < Math.min(2, drawnTiles.length); i += 1) {
        const color = await resolveGilGarothGenerationColor(drawnTiles[i]?.runa);
        if (!color) continue;
        addGilGarothPnj(i === 0 ? 'surcadora' : 'condotiero', color);
      }
      return;
    }
    if ([3, 5, 7].includes(cardNumber)) {
      const generationColor = await resolveGilGarothGenerationColor(drawnTiles[0]?.runa);
      if (!generationColor) return;
      const heroCount = Math.max(1, Math.min(5, selectedHeroes.length || numHeroes || 1));
      const battalion = getGilGarothBattalion(cardNumber, heroCount);
      const colorSim = { small: [...usedColors], big: [...usedColorsBig] };
      const limits = createGilGarothSummonLimits();
      for (const member of battalion) {
        let enemy = member;
        if (member.randomColor) {
          enemy = pickGilGarothChampion(member.randomColor);
          if (!enemy) {
            const colorLabel = ti.colores?.[member.randomColor] || member.randomColor;
            showIncursionFailure(1, (ti.gilGarothNoChampion || 'No hay Campeón de color {color} disponible en las expansiones seleccionadas.').replace('{color}', colorLabel));
            continue;
          }
        }
        await summonGilGarothEnemy(enemy, 1, colorSim, limits);
      }
      return;
    }
    if (cardNumber === 9) {
      const heroCount = Math.max(1, Math.min(5, selectedHeroes.length || numHeroes || 1));
      const groupSize = getGilGarothMinionGroupSize(heroCount);
      const colorSim = { small: [...usedColors], big: [...usedColorsBig] };
      const limits = createGilGarothSummonLimits();
      const firstColor = await resolveGilGarothGenerationColor(drawnTiles[0]?.runa);
      if (firstColor) {
        await summonGilGarothMinionGroup('garothian_marksman', groupSize, colorSim, limits);
      }
      if (drawnTiles.length >= 2) {
        const secondColor = await resolveGilGarothGenerationColor(drawnTiles[1]?.runa);
        if (secondColor) {
          await summonGilGarothMinionGroup('garothian_revenant', groupSize, colorSim, limits);
        }
      }
    }
  };

  const rescueWoundedPnj = async ({ pnj, pnjData, removePnj, labels = {} }) => {
    if (!pnj || !pnjData) return;
    const record = normalizeCampRecord(trackerData.campRecord);
    const hasConsequence = record.consecuencias.includes(pnjData.consequenceId);
    let canRescue = hasConsequence;
    if (!hasConsequence) {
      const consequenceName = getConsecuenciaLabel(pnjData.consequenceId, language);
      const question = labels.question
        || ti.gilGarothRescueQuestion
        || '¿El grupo tiene la Consecuencia «{name}»?';
      const confirmed = await appConfirm(
        question.replace('{name}', consequenceName),
        { title: labels.title || ti.gilGarothRescueTitle || 'Rescatar PNJ' },
      );
      if (confirmed) {
        canRescue = true;
        setTrackerData((prev) => ({
          ...prev,
          campRecord: withConsecuencia(
            normalizeCampRecord(prev.campRecord),
            pnjData.consequenceId,
            true,
          ),
        }));
      }
    }
    removePnj(pnj.id);
    if (!canRescue) return;
    const follower = getFollower(pnjData.followerId);
    if (!follower) return;
    const state = getFollowerState(follower.id) || follower.states[0];
    const name = language === 'en' ? (follower.nameEn || follower.name) : follower.name;
    const epithet = language === 'en' ? (follower.epithetEn || follower.epithet) : follower.epithet;
    const entry = {
      uid: createId(),
      id: follower.id,
      name,
      epithet,
      role: follower.role,
      cohort: Boolean(follower.cohort),
      position: ROLE_POSITIONS[follower.role] ?? 0,
      stateId: state.id,
      vida: state.vida,
      vidaMax: state.vida,
      estadosAlterados: [],
      background: getInteractionBackgroundAt((trackerData.followers || []).length),
      image: null,
    };
    setTrackerData((prev) => ({
      ...prev,
      followers: [...(prev.followers || []), entry],
    }));
    showScenarioToast(`${labels.rescue || ti.gilGarothRescue || 'Rescatar'}: ${name}`);
  };

  const handleRescueGilGarothPnj = async (pnj) => {
    await rescueWoundedPnj({
      pnj,
      pnjData: getGilGarothPnj(pnj?.kind),
      removePnj: removeGilGarothPnj,
      labels: {
        question: ti.gilGarothRescueQuestion,
        title: ti.gilGarothRescueTitle,
        rescue: ti.gilGarothRescue,
      },
    });
  };

  const handleRescueCallToArmsPnj = async (pnj) => {
    await rescueWoundedPnj({
      pnj,
      pnjData: getCallToArmsPnj(pnj?.kind),
      removePnj: removeCallToArmsPnj,
      labels: {
        question: ti.callToArmsRescueQuestion,
        title: ti.callToArmsRescueTitle,
        rescue: ti.callToArmsRescue,
      },
    });
  };

  const addWarriorCohortFollower = (followerId) => {
    const follower = getFollower(followerId);
    if (!follower) return null;
    const state = getFollowerState(follower.id) || follower.states?.[0];
    if (!state) return null;
    const name = language === 'en' ? (follower.nameEn || follower.name) : follower.name;
    const epithet = language === 'en' ? (follower.epithetEn || follower.epithet) : follower.epithet;
    const entry = {
      uid: createId(),
      id: follower.id,
      name,
      epithet,
      role: follower.role,
      cohort: Boolean(follower.cohort),
      position: ROLE_POSITIONS[follower.role] ?? 0,
      stateId: state.id,
      vida: state.vida,
      vidaMax: state.vida,
      estadosAlterados: [],
      background: getInteractionBackgroundAt((trackerData.followers || []).length),
      image: null,
    };
    setTrackerData((prev) => ({
      ...prev,
      followers: [...(prev.followers || []), entry],
    }));
    showScenarioToast(`${ti.warriorFollowerSummon || (language === 'en' ? 'Cohort summoned' : 'Acompañante invocado')}: ${name}`);
    return entry;
  };

  const ensureWarriorFaceBConsequences = async (runeUuid) => {
    const rune = placedRunes.find((entry) => entry.rune.uuid === runeUuid)?.rune;
    const empty = { avernal: null, umbralian: null };
    if (!rune) return empty;
    const activePromise = warriorFaceBInitPromisesRef.current.get(runeUuid);
    if (activePromise) return activePromise;
    const promise = (async () => {
      let record = normalizeCampRecord(trackerData.campRecord);
      const currentKey = (enemyId, allyId) => {
        if (record.consecuencias.includes(enemyId)) return enemyId;
        if (record.consecuencias.includes(allyId)) return allyId;
        return null;
      };
      let avernalKey = currentKey('enemiga_avernal', 'aliada_avernal');
      let umbralianKey = currentKey('enemigo_umbraliano', 'aliado_umbraliano');
      if (!rune.warriorFaceBInitialized) {
        const askPair = async (enemyId, allyId, current) => {
          if (current) return current;
          const questionTemplate = ti.warriorConsequenceQuestion
            || (language === 'en'
              ? 'Does the party have the Outcome “{name}”?'
              : '¿El grupo tiene la Consecuencia «{name}»?');
          const title = ti.warriorConsequencesTitle
            || (language === 'en' ? 'Warrior’s Den' : 'Guarida de la Guerrera');
          const enemyName = getConsecuenciaLabel(enemyId, language);
          const hasEnemy = await appConfirm(questionTemplate.replace('{name}', enemyName), {
            title,
            confirmLabel: ti.si,
            cancelLabel: ti.no,
          });
          if (hasEnemy) {
            setTrackerData((prev) => ({
              ...prev,
              campRecord: withConsecuencia(normalizeCampRecord(prev.campRecord), enemyId, true),
            }));
            return enemyId;
          }
          const allyName = getConsecuenciaLabel(allyId, language);
          const hasAlly = await appConfirm(questionTemplate.replace('{name}', allyName), {
            title,
            confirmLabel: ti.si,
            cancelLabel: ti.no,
          });
          if (hasAlly) {
            setTrackerData((prev) => ({
              ...prev,
              campRecord: withConsecuencia(normalizeCampRecord(prev.campRecord), allyId, true),
            }));
            return allyId;
          }
          return null;
        };
        avernalKey = await askPair('enemiga_avernal', 'aliada_avernal', avernalKey);
        umbralianKey = await askPair('enemigo_umbraliano', 'aliado_umbraliano', umbralianKey);
        setPlacedRunes((prev) => prev.map((entry) => (
          entry.rune.uuid === runeUuid
            ? { ...entry, rune: { ...entry.rune, warriorFaceBInitialized: true } }
            : entry
        )));
      }
      record = normalizeCampRecord(trackerData.campRecord);
      const outcomeFor = (enemyId, allyId, key) => {
        if (key === enemyId) return 'enemy';
        if (key === allyId) return 'ally';
        return null;
      };
      return {
        avernal: outcomeFor('enemiga_avernal', 'aliada_avernal', avernalKey),
        umbralian: outcomeFor('enemigo_umbraliano', 'aliado_umbraliano', umbralianKey),
      };
    })();
    warriorFaceBInitPromisesRef.current.set(runeUuid, promise);
    try {
      return await promise;
    } finally {
      warriorFaceBInitPromisesRef.current.delete(runeUuid);
    }
  };

  const chooseWarriorGenerationPoint = async (runeColor) => {
    if (!runeColor) return null;
    const points = (generationPoints || []).filter((point) => (
      runeColor === 'azul' ? Boolean(point.color) : point.color === runeColor
    ));
    if (points.length === 0) {
      appNotify(ti.gilGarothNoGeneration || 'No hay ficha de generación disponible del color de la runa.');
      return null;
    }
    if (points.length === 1) return points[0];
    const colorCounts = {};
    points.forEach((point) => {
      colorCounts[point.color] = (colorCounts[point.color] || 0) + 1;
    });
    const colorIndexes = {};
    const options = points.map((point) => {
      const index = (colorIndexes[point.color] || 0) + 1;
      colorIndexes[point.color] = index;
      const baseLabel = ti.colores?.[point.color] || point.color;
      const duplicate = colorCounts[point.color] > 1;
      return {
        id: point.id,
        color: point.color,
        label: duplicate ? `${baseLabel} ${index}` : baseLabel,
        testId: duplicate
          ? `warrior-generation-${point.color}-${index}`
          : `warrior-generation-${point.color}`,
      };
    });
    return new Promise((resolve) => {
      setGilGarothGenerationChoice({
        title: ti.gilGarothChooseGeneration || 'Elige la ficha de generación',
        options,
        resolveOption: true,
        resolve,
      });
    });
  };

  const handleWarriorRuneSummon = async (runeUuid, kind, options = {}) => {
    const rune = options.rune
      || placedRunes.find((entry) => entry.rune.uuid === runeUuid)?.rune;
    if (!rune || rune.id !== 'runa_apocalipsis_guarida_guerrera') return;
    const drawnColors = Array.isArray(options.drawnColors)
      ? options.drawnColors
      : (Array.isArray(rune.lastDrawnColors) ? rune.lastDrawnColors : []);
    if (kind === 'revenants' || rune.cara === 'A') {
      const color = drawnColors[0];
      if (!color) {
        showScenarioToast(ti.warriorNoDrawnRune || 'Primero hay que robar las runas de esta carta.');
        return;
      }
      const point = await chooseWarriorGenerationPoint(color);
      if (!point) return;
      const heroCount = Math.max(1, Math.min(5, trackerData.placedHeroes?.length || 0));
      const count = heroCount <= 2 ? 1 : heroCount <= 4 ? 2 : 3;
      const colorSim = { small: [...usedColors], big: [...usedColorsBig] };
      const limits = createGilGarothSummonLimits();
      const placed = await summonGilGarothMinionGroup('garothian_revenant', count, colorSim, limits);
      if (placed > 0) {
        showScenarioToast(`${ti.added || (language === 'en' ? 'Added' : 'Añadido')}: ${placed} ${ti.colores?.[color] || color}`);
      }
      return;
    }
    if (rune.cara !== 'B') return;
    const outcomes = options.outcomes || await ensureWarriorFaceBConsequences(runeUuid);
    const isDunedancer = kind === 'dunedancer';
    const outcome = isDunedancer ? outcomes.avernal : outcomes.umbralian;
    if (!outcome) {
      showScenarioToast(ti.warriorNoConsequence || (language === 'en'
        ? 'The party has no faction Outcome for this summon.'
        : 'El grupo no tiene ninguna consecuencia de facción para esta invocación.'));
      return;
    }
    const color = drawnColors[isDunedancer ? 0 : 1] || drawnColors[0];
    if (!color) {
      showScenarioToast(ti.warriorNoDrawnRune || 'Primero hay que robar las runas de esta carta.');
      return;
    }
    const point = await chooseWarriorGenerationPoint(color);
    if (!point) return;
    if (outcome === 'enemy') {
      const enemyId = isDunedancer ? 'hellscar_dunedancer' : 'umbral_condottieri';
      const colorSim = { small: [...usedColors], big: [...usedColorsBig] };
      const limits = createGilGarothSummonLimits();
      await summonGilGarothMinionGroup(enemyId, 1, colorSim, limits);
      return;
    }
    addWarriorCohortFollower(isDunedancer ? 'surcadora' : 'condotierro');
  };

  const autoResolveWarriorRune = async (rune, drawnColors, outcomesPromise = null) => {
    if (!rune || rune.id !== 'runa_apocalipsis_guarida_guerrera') return;
    if (rune.cara === 'A') {
      await handleWarriorRuneSummon(rune.uuid, 'revenants', { rune, drawnColors });
      return;
    }
    if (rune.cara !== 'B') return;
    const outcomes = await (outcomesPromise || ensureWarriorFaceBConsequences(rune.uuid));
    if (!outcomes) return;
    if (outcomes.avernal) {
      await handleWarriorRuneSummon(rune.uuid, 'dunedancer', { rune, drawnColors, outcomes });
    }
    if (outcomes.umbralian) {
      await handleWarriorRuneSummon(rune.uuid, 'condottieri', { rune, drawnColors, outcomes });
    }
  };

  const handleDeathHorsemanFinalConsequences = async () => {
    const groups = [
      { id: 'ojo_herido', colors: ['azul', 'verde'] },
      { id: 'pata_herida', colors: ['naranja', 'rojo'] },
    ];

    for (const group of groups) {
      const consequenceName = getConsecuenciaLabel(group.id, language);
      const currentRecord = normalizeCampRecord(trackerData?.campRecord);
      const hasConsequence = currentRecord.consecuencias.includes(group.id);
      let confirmed = hasConsequence;

      if (!hasConsequence) {
        confirmed = await appConfirm(
          `${ti.horsemanFinalConsequenceQuestion || '¿El grupo tiene la Consecuencia «{name}»?'}`
            .replace('{name}', consequenceName),
          {
            title: ti.horsemanFinalConsequencesTitle || 'Jinete de la Guerra - Encuentro Final',
            confirmLabel: ti.si || 'Sí',
            cancelLabel: ti.no || 'No',
          },
        );
        if (!confirmed) continue;
        setTrackerData((prev) => ({
          ...prev,
          campRecord: withConsecuencia(normalizeCampRecord(prev.campRecord), group.id, true),
        }));
      }

      const colorChoices = group.colors.map((color) => ({
        value: color,
        label: ti.colores?.[color] || color,
        tone: {
          azul: 'blue',
          verde: 'green',
          naranja: 'orange',
          rojo: 'red',
          gris: 'slate',
        }[color] || 'slate',
      }));
      colorChoices.push({
        value: null,
        label: ti.horsemanFinalReturnCancel || 'No hacerlo',
        tone: 'slate',
      });
      const chosenColor = await appConfirm(
        `${ti.horsemanFinalChooseColor || '«{name}»: ¿De qué color quieres devolver las runas del medidor a la bolsa? Solo se retirarán las de ese color y se eliminará la Consecuencia.'}`
          .replace('{name}', consequenceName),
        {
          title: ti.horsemanFinalConsequencesTitle || 'Jinete de la Guerra - Encuentro Final',
          choices: colorChoices,
        },
      );
      if (!chosenColor) continue;

      const colorsLabel = ti.colores?.[chosenColor] || chosenColor;
      const returned = returnRunesToBag([chosenColor]);
      setTrackerData((prev) => ({
        ...prev,
        campRecord: withConsecuencia(normalizeCampRecord(prev.campRecord), group.id, false),
      }));
      const message = returned > 0
        ? `${ti.horsemanFinalReturned || 'Se devolvieron {count} runas {colors} a la bolsa y se eliminó «{name}».'}`
          .replace('{count}', String(returned))
          .replace('{colors}', colorsLabel)
          .replace('{name}', consequenceName)
        : `${ti.horsemanFinalNoRunes || 'No había runas {colors} en el medidor; se eliminó «{name}».'}`
          .replace('{colors}', colorsLabel)
          .replace('{name}', consequenceName);
      appNotify(message);
    }
  };

  const advanceSceneToNextHero = () => {
    const order = effectiveTurnOrder || [];
    if (order.length === 0) return;
    const start = Number.isInteger(turnIndex) && turnIndex >= 0 ? turnIndex : -1;
    const heroes = trackerData.placedHeroes || [];
    for (let offset = 1; offset <= order.length; offset += 1) {
      const index = (start + offset + order.length) % order.length;
      const step = order[index];
      if (step?.type !== 'hero') continue;
      const hero = heroes.find((entry) => (
        entry.role === step.role
        && entry.position === step.index
        && (!step.position || step.position === getRoleSide(entry.role))
      ));
      if (hero) {
        previousTurnIndexRef.current = turnIndex;
        setPreviousTurnIndex(turnIndex);
        setTurnIndex(index);
        setLastRealTurnIndex(index);
        setCurrentTurnEntity({ ...hero, type: 'hero' });
        setGroupTurnTracker({ group: [], index: 0 });
        return;
      }
    }
  };

  const runFamineAct3Cutscene = async (scene) => {
    if (!scene?.famineAct3Cutscene) return;
    const cutsceneTitle = scene.titleKey
      ? (ti[scene.titleKey] || scene.titleEn)
      : scene.titleEn;
    const ask = (question, confirmLabel, cancelLabel) => appConfirm(question, {
      title: cutsceneTitle,
      confirmLabel,
      cancelLabel,
    });
    const addSharedEstado = (estadoId) => {
      setTrackerData((prev) => {
        const record = normalizeCampRecord(prev.campRecord);
        if (record.estadosCompartidos.includes(estadoId)) return prev;
        return {
          ...prev,
          campRecord: withEstadoCompartido(record, estadoId, true),
        };
      });
    };
    const hitFamineFinal = (damagePerHero, { hemorrhage = false } = {}) => {
      const targetEntry = placedEnemies.find((entry) => entry.enemy?.id === 'famine_horsemen_final');
      if (!targetEntry) {
        showScenarioToast(ti.famineAct3FinalBossNotInPlay || 'El Jinete del Hambre - Encuentro Final no está en el track.');
        return;
      }
      const enemy = targetEntry.enemy;
      const enemyName = getEnemyName(enemy.id, enemy.color, enemy.nombre);
      const heroCount = Math.max(1, numHeroes || 1);
      const damage = damagePerHero * heroCount;
      setPlacedEnemies((prev) => prev.map((entry) => {
        if (entry.enemy.uuid !== enemy.uuid) return entry;
        let estadosAlterados = entry.enemy.estadosAlterados || [];
        if (hemorrhage) {
          const hemorragiaConfig = ESTADOS_ALTERADOS.find((estado) => estado.id === 'HEMORRAGIA_I');
          const hemorragiaPermanente = {
            id: 'HEMORRAGIA_I',
            count: hemorragiaConfig?.max ?? 4,
            max: hemorragiaConfig?.max ?? 4,
            texto: hemorragiaConfig?.texto || 'hemorragia',
            permanent: true,
          };
          estadosAlterados = [
            ...estadosAlterados.filter((estado) => estado.id !== 'HEMORRAGIA_I'),
            hemorragiaPermanente,
          ];
        }
        return {
          ...entry,
          enemy: {
            ...entry.enemy,
            vida: Math.max(0, (Number(entry.enemy.vida) || 0) - damage),
            estadosAlterados,
          },
        };
      }));
      showScenarioToast(
        (ti.famineAct3BossDamage || '{name} sufre {damage} de daño ({perHero} por Héroe).')
          .replace('{name}', enemyName)
          .replace('{damage}', String(damage))
          .replace('{perHero}', String(damagePerHero)),
      );
      if (hemorrhage) {
        showScenarioToast(
          (ti.famineAct3BossPermanentHemorrhage || '{name} recibe HEMORRAGIA 4 permanente.')
            .replace('{name}', enemyName),
        );
      }
    };

    if (scene.famineAct3Cutscene === 'spoiledSurprise') {
      const removableEnemies = placedEnemies.filter((entry) => (
        entry.enemy
        && entry.enemy.tipo !== 'especial'
        && entry.enemy.tipo !== 'fallenHero'
      ));
      const uuidsToRemove = [];
      for (const entry of removableEnemies) {
        const enemy = entry.enemy;
        const enemyName = getEnemyName(enemy.id, enemy.color, enemy.nombre);
        const shouldRemove = await ask(
          (ti.famineAct3RemoveEnemyQuestion || '¿Quieres retirar a {name} del track?')
            .replace('{name}', enemyName),
          ti.famineAct3RemoveEnemyConfirm || 'Retirar',
          ti.famineAct3RemoveEnemyCancel || 'Conservar',
        );
        if (shouldRemove) uuidsToRemove.push(enemy.uuid);
      }
      if (uuidsToRemove.length > 0) {
        removeEnemiesByUUIDs(uuidsToRemove);
        uuidsToRemove.forEach((uuid) => releaseColor(uuid));
      }

      const activeNodes = nodosOscuridad.filter((nodo) => nodo.estado === 'activa');
      for (const nodo of activeNodes) {
        const shouldRetire = await ask(
          ti.famineAct3RetireNodeQuestion || '¿Quieres retirar este Nodo de Oscuridad activo? Las fichas que queden volverán al track.',
          ti.famineAct3RetireNodeConfirm || 'Retirar',
          ti.famineAct3RetireNodeCancel || 'Conservar',
        );
        if (shouldRetire) {
          placeTilesFromNodoOscuridadToTrack(nodo.id);
        }
      }

      await handleManualEnemyAdd(
        'famine_horsemen',
        'jefe',
        'jefe',
        'NoShow',
        null,
        null,
        null,
        false,
        { preserveEnemyTrack: true, skipTurnRestart: true, askFamineVentaja: true },
      );
      advanceSceneToNextHero();
      return;
    }

    if (scene.famineAct3Cutscene === 'finalAscent') {
      resetPlacedRunes();
      resetEnemySession();
      resetSpecialMechanics();
      const commanderUuid = await handleManualEnemyAdd(
        'hero_lorennor',
        'estandar',
        'comandante',
        'NoShow',
        null,
        null,
        null,
        false,
        { awaitPC: true },
      );
      if (!commanderUuid) return;

      const hasGhosts = await ask(
        ti.famineAct3GhostsQuestion || '¿El grupo tiene el estado «Fantasmas de Vidas Pasadas»?',
        ti.si || 'Sí',
        ti.no || 'No',
      );
      if (!hasGhosts) {
        const activateGhosts = await ask(
          ti.famineAct3GhostsActivateQuestion || '¿Quieres activar el estado «Fantasmas de Vidas Pasadas» para el grupo?',
          ti.si || 'Sí',
          ti.no || 'No',
        );
        if (activateGhosts) {
          addSharedEstado('fantasmas_de_vidas_pasadas');
          showScenarioToast(ti.famineAct3GhostsActivated || 'Se ha activado «Fantasmas de Vidas Pasadas» para el grupo.');
        }
      }
      return;
    }

    if (scene.famineAct3Cutscene === 'plotTwist') {
      hitFamineFinal(15, { hemorrhage: true });
      return;
    }

    if (scene.famineAct3Cutscene === 'swallowedPride') {
      addSharedEstado('tragarse_el_orgullo');
      showScenarioToast(ti.famineAct3SwallowedPrideActivated || 'Se ha anotado «Tragarse el Orgullo» para el grupo.');
      return;
    }

    if (scene.famineAct3Cutscene === 'lastStand') {
      hitFamineFinal(30);
    }
  };

  const handleRestartGame = ({ runas = false, heroes = false, enemies = true, events = false, effects = true } = {}) => {
    setTrackerData((prev) => ({
      ...prev,
      followers: (prev.followers || []).filter((follower) => !isCohortFollower(follower.id)),
    }));
    resetTurnAndHistory();
    clearGameLog();
    removeStorage('trackerSession');
    resetGenerationPoints();
    resetMagicCannons();
    resetFlickeringBoarDeck();
    resetSiegeEvent();

    if (enemies) {
      resetEnemySession();
      setScenarioMonster(null);
      removeBarredDoor();
    }

    if (runas) {
      resetPlacedRunes();
      resetGameState();
      desactivaAcecho();
      desactivaHuesped();
      desactivaOscuridad();
      desactivaAsalto();
      desactivaInvadidos();
    }

    if (heroes) {
      (trackerData.heroes || []).forEach((heroId) => (
        resetHeroForNewGame(heroId, { resetEffects: effects })
      ));
      setTrackerData((prev) => ({
        ...prev,
        companions: (prev.companions || []).map((companion) => ({
          ...companion,
          vida: companion.vidaMax ?? companion.vida,
          estados: [],
          estadosAlterados: [],
        })),
        followers: (prev.followers || []).map((follower) => ({
          ...follower,
          vida: follower.vidaMax ?? follower.vida,
          estados: [],
          estadosAlterados: [],
        })),
      }));
      refreshHeroExtras();
    }

    if (effects) {
      (trackerData.heroes || []).forEach((heroId) => (
        updateHeroExtras(heroId, { auras: [], estados: [] })
      ));
      setTrackerData((prev) => ({
        ...prev,
        campRecord: {
          ...normalizeCampRecord(prev.campRecord),
          consecuencias: [],
          estadosCompartidos: [],
        },
      }));
      refreshHeroExtras();
    }

    if (events) {
      resetErradenEvent();
      resetSorpresaEvent();
      resetCorruptShipEvent();
      resetSwanShipEvent();
      resetGilGaroth();
      setGilGarothCardNumber(null);
      resetCallToArms();
      resetTerribleCannons();
      setEternalDarknessActive(false);
      setDeathCloudActive(false);
      deactivateVisionClara();
      resetAldeanos();
    }

    setIsRestartOpen(false);
    toast.success(ti.restartDone || 'Partida reiniciada.');
  };

  const passiveCards = placedEnemies
    .filter((entry) => entry.enemy.lista_capacidad?.includes('PASIVA'))
    .filter((entry) => placedEnemies.some(
      (other) => other.enemy.uuid === entry.enemy.sourceEnemyUUID,
    ))
    .map((entry) => entry.enemy);

  // Auras activas del turno: la propia y, si son de grupo, las del líder.
  const auraNotices = useMemo(() => {
    // La versión obliga a releer las auras cuando cambia cualquier ficha.
    void heroExtrasVersion;
    if (currentTurnEntity?.type !== 'hero' || !currentTurnEntity.id) return [];
    const currentId = currentTurnEntity.id;
    const heroes = trackerData.placedHeroes || [];
    const seen = new Set();
    const result = [];
    const add = (heroId) => {
      if (!heroId || seen.has(heroId)) return;
      const aura = getAura((getHeroExtras(heroId).auras || [])[0]);
      if (!aura || aura.campaign !== (mainBox || 'core')) return;
      if (aura.expansionId && !selectedExpansions.includes(aura.expansionId)) return;
      if (heroId !== currentId && aura.scope !== 'party') return;
      seen.add(heroId);
      result.push({ heroId, aura });
    };
    add(currentId);
    heroes.forEach((hero) => add(hero.id));
    return result;
  }, [currentTurnEntity?.id, currentTurnEntity?.type, trackerData.placedHeroes, mainBox, selectedExpansions, heroExtrasVersion, getHeroExtras]);

  const statusNotices = useMemo(() => {
    void heroExtrasVersion;
    if (currentTurnEntity?.type !== 'hero' || !currentTurnEntity.id) return [];
    const currentId = currentTurnEntity.id;
    const heroes = trackerData.placedHeroes || [];
    const campaign = mainBox || 'core';
    const sharedRecord = normalizeCampRecord(trackerData.campRecord);
    const sharedCounts = new Map();
    sharedRecord.estadosCompartidos.forEach((id) => {
      const estado = getEstado(id);
      if (!estado || estado.campaign !== campaign) return;
      if (estado.expansionId && !selectedExpansions.includes(estado.expansionId)) return;
      sharedCounts.set(id, (sharedCounts.get(id) || 0) + 1);
    });
    const sharedStatuses = [...sharedCounts.entries()].map(([id, count]) => ({
      id,
      name: getEstadoName(id, language),
      effect: getEstadoEffect(id, language),
      ownerName: '',
      count,
    }));
    const readStatuses = (heroId, ownerName = '') => {
      const extras = getHeroExtras(heroId);
      const counts = new Map();
      (extras?.estados || []).forEach((entry) => {
        const id = typeof entry === 'string' ? entry : entry?.id;
        if (!id) return;
        const estado = getEstado(id);
        if (estado && estado.campaign !== campaign) return;
        if (estado?.expansionId && !selectedExpansions.includes(estado.expansionId)) return;
        if (!estado && entry?.manual !== true) return;
        counts.set(id, (counts.get(id) || 0) + Math.max(1, Number(entry?.count) || 1));
      });
      return [...counts.entries()].map(([id, count]) => {
        const estado = getEstado(id);
        const entry = (extras?.estados || []).find((item) => (
          (typeof item === 'string' ? item : item?.id) === id
        ));
        const name = estado
          ? getEstadoName(id, language)
          : (entry?.name?.[language] || entry?.name?.es || entry?.nombre || id);
        return {
          id,
          name,
          effect: estado ? getEstadoEffect(id, language) : '',
          ownerName,
          count,
        };
      });
    };

    const own = [...sharedStatuses, ...readStatuses(currentId)];
    const leader = heroes.find((hero) => isLeaderRole(hero.role));
    const leaderName = leader ? (translations.heroes?.[leader.id] || leader.id) : '';
    const party = leader && leader.id !== currentId
      ? readStatuses(leader.id, leaderName)
        .filter((entry) => getEstado(entry.id)?.visibility === 'party')
      : [];
    const seen = new Set();
    const statuses = [...own, ...party].filter((entry) => {
      const key = `${entry.ownerName}:${entry.id}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    return statuses.length > 0 ? [{ heroId: currentId, statuses }] : [];
  }, [currentTurnEntity?.id, currentTurnEntity?.type, trackerData.placedHeroes, trackerData.campRecord, mainBox, selectedExpansions, language, heroExtrasVersion, getHeroExtras, translations.heroes]);

  return ( 
      <PageTransition>
       
        <div className="min-w-0">
          <div className={`flex min-h-[100dvh] flex-col overflow-x-hidden bg-slate-950 p-3 pt-20 text-slate-200 sm:p-4 sm:pt-20 md:pb-4 ${presentation ? 'text-lg' : ''}`}>
            {!presentation && (
              <TopMenu
                onAddEnemy={openCategorySelector}
                onSelectCommander={handleRandomCommander}
                onSelectBoss={openManualBoss}
                onAddManual={openManualSelector}
                behaviors={behaviors}
                onSelectRuneCard={handleAddRuneCard}
                onTileDraw={handleTileDraw}
                onOpenRestart={() => setIsRestartOpen(true)}
                onOpenCamp={() => setIsCampOpen(true)}
                onOpenCampPhase={() => setIsCampPhaseOpen(true)}
                onOpenSequentialAdventure={() => setIsSequentialAdventureOpen(true)}
                onOpenCompanion={(uid) => setSelectedCompanionUid(uid)}
                onOpenFollower={(uid) => setSelectedFollowerUid(uid)}
                onActivateScene={activateScene}
              />
            )}

            <div className={`mt-3 flex min-h-0 flex-1 flex-col gap-3 pt-32 sm:pt-16 ${panelsBelow ? '' : 'lg:flex-row'}`}>
              <div className="flex min-h-0 min-w-0 flex-1 flex-col">
                <div className="mb-2 space-y-2" data-testid="track-notice-stack">
                  {auraNotices.map(({ heroId, aura }) => (
                    <AuraNoticeBanner
                      key={`${heroId}-${aura.id}`}
                      heroName={getHeroName(heroId)}
                      aura={aura}
                      language={language}
                      labels={{
                        title: ti.auraNoticeTitle || 'Aura activa',
                        party: ti.auraPartyLabel || 'Grupo',
                        details: ti.details || 'Detalles',
                      }}
                    />
                  ))}
                  {statusNotices.map(({ heroId, statuses }) => (
                    <StatusNoticePanel
                      key={`status-${heroId}`}
                      heroName={getHeroName(heroId)}
                      statuses={statuses}
                      labels={{
                        title: ti.statusNoticeTitle || 'Estados activos',
                        details: ti.details || 'Detalles',
                      }}
                    />
                  ))}
                  {showCoreContent && huespedActivo && (
                    <TrackWarningBanner
                      title={ti.hostMonsterTitle || 'Monstruo Huésped'}
                      summary={ti.hostMonsterSummary || 'Cuando un monstruo es derrotado se robará 1 Runa para monstruos pequeños y 2 Runas para Grandes.'}
                      details={ti.hostMonsterDetails || 'Cuando un monstruo es derrotado se robará 1 Runa para monstruos pequeños y 2 Runas para Grandes, luego se colocará la loseta de Oscuridad desde donde ha sido derrotado como si fuera el punto de generación, luego coloca la runa en el medidor.'}
                      labels={{ details: ti.details || 'Detalles' }}
                    />
                  )}
                  {showCoreContent && acechoActivo && (
                    <TrackWarningBanner
                      title={ti.acechoNoticeTitle || 'El Rey Redivivo Acecha'}
                      summary={ti.acechoNoticeSummary || 'La mecánica de Acecho está activa.'}
                      labels={{ details: ti.details || 'Detalles' }}
                    />
                  )}
                  {showCoreContent && invadidosActivo && (
                    <TrackWarningBanner
                      title={ti.invadidosNoticeTitle || 'Invadidos'}
                      summary={ti.invadidosNoticeSummary || 'La mecánica de Invadidos está activa.'}
                      labels={{ details: ti.details || 'Detalles' }}
                    />
                  )}
                  {showAwakeningsContent && visionClaraActive && (
                    <TrackWarningBanner
                      title={ti.visionClaraTitle || 'Visión Clara'}
                      summary={ti.visionClaraSummary || 'Visión Reducida desactivada hasta que el medidor alcance Gris Abajo.'}
                      details={ti.visionClaraDetails || 'La regla especial de Visión Reducida está suspendida mientras la ficha permanezca en la carta de escenario del Artillero Infame. Se retira cuando el medidor de iniciativa vuelva a alcanzar esa carta en la siguiente ronda.'}
                      labels={{ details: ti.details || 'Detalles' }}
                    />
                  )}
                  {showCoreContent && eternalDarknessActive && (
                    <TrackWarningBanner
                      title={ti.eternalDarknessTitle || 'Ocuridad Eterna'}
                      summary={ti.eternalDarknessSummary || 'Todas las casillas están bajo Oscuridad. Los enemigos invocados ganan +2 al Ataque.'}
                      details={ti.eternalDarknessDetails || 'Todas las casillas se encuentran bajo los efectos de la Oscuridad. Los enemigos invocados mientras este aviso esté activo ganan +2 al Ataque.'}
                      labels={{ details: ti.details || 'Detalles' }}
                    />
                  )}
                  {mainBox === 'apocalypse' && deathCloudActive && (
                    <div data-testid="death-cloud-notice">
                      <TrackWarningBanner
                        title={ti.deathCloudTitle || 'Nube Letal'}
                        summary={ti.deathCloudSummary || 'Todos los personajes pierden la inmunidad a VENENO.'}
                        details={ti.deathCloudDetails || 'Mientras Nube Letal esté activa, cualquier inmunidad a VENENO queda anulada, independientemente de su origen.'}
                        labels={{ details: ti.details || 'Detalles' }}
                      />
                    </div>
                  )}
                  {bodyBlockActive && (
                    <div data-testid="body-block-notice">
                      <TrackWarningBanner
                        title={ti.bodyBlockTitle || 'Bloqueo'}
                        summary={ti.bodyBlockNoticeSummary || 'No se pueden invocar Arqueros Esqueleto.'}
                      />
                    </div>
                  )}
                  {showCoreContent && mistsSofocantesActive && (
                    <TrackWarningBanner
                      title={translations.cartas_sorpresa?.nombre?.sorpresa_3 || ti.buriedSurpriseMists || 'Nieblas Sofocantes'}
                      summary={ti.mistsSummary || 'Alcance máximo de 1 área para habilidades de Agilidad, Sabiduría y Concentración (salvo ataques con arma y consumibles).'}
                      details={translations.cartas_sorpresa?.texto?.sorpresa_3 || ''}
                      labels={{ details: ti.details || 'Detalles' }}
                    />
                  )}
                  <SharedLifelineNotice getEnemyName={getEnemyName} />
                </div>
                <PassiveCardsPanel
                  cards={passiveCards}
                  labels={{ title: ti.activePassives || 'Pasivas activas' }}
                  getCardName={(card) => translations.cartas_ataque?.nombre?.[card.id] || card.nombre}
                  getCardDescription={(card) => formatCardText(
                    translations.cartas_ataque?.capacidad?.[card.id] || '',
                    {
                      x: getRuneCount(card.rune),
                      heroes: numHeroes,
                      ttr: translations.defensaCard?.cartas_trad,
                    },
                  )}
                />
                <TurnTrackBoard
                  turnPanel={(
                    <TurnControlPanel
                      embedded
                      round={roundNumber || 0}
                      current={carouselCurrent}
                      timer={formatClock(turnSeconds)}
                      timerAlert={turnSeconds >= 300}
                      canUndo={undoCount > 0}
                      onUndo={undoTurn}
                      onNext={() => setTimeout(() => handleNextTurn(), 300)}
                      labels={{
                        panel: ti.turnPanel || 'Control del turno',
                        round: ti.roundShort || 'Ronda',
                        current: ti.currentTurn || 'Turno actual',
                        timer: ti.turnTimer || 'Tiempo del turno',
                        undo: ti.undoTurn || 'Deshacer',
                        next: ti.nextTurn || 'Siguiente turno',
                        types: turnTypeLabels,
                      }}
                    />
                  )}
                  renderSlot={renderSlot}
                  summaries={slotSummaries}
                  currentSlotIndex={currentSlotIndex}
                  presentation={presentation}
                  simplified={simplified}
                  onToggleSimplified={() => setSimplified((prev) => !prev)}
                  panelsBelow={panelsBelow}
                  onTogglePanelsBelow={() => setPanelsBelow((prev) => !prev)}
                  onTogglePresentation={() => setPresentation((prev) => !prev)}
                  density={density}
                  onToggleDensity={toggleDensity}
                  overlap={overlap}
                  onToggleOverlap={toggleOverlap}
                  carouselOpen={carouselOpen}
                  onToggleCarousel={() => setCarouselOpen((prev) => !prev)}
                  bossBanner={(
                    <>
                      <BossBanner
                        enemies={placedEnemies}
                        getEnemyName={getEnemyName}
                        getEffectiveStats={getEnemyEffectiveStats}
                        onOpen={(uuid) => openEnemyModal?.(uuid)}
                        labels={{
                          boss: ti.jefe || 'Jefe',
                          open: ti.abrirFicha || 'Abrir ficha',
                          compactBoss: ti.compactBoss || 'Compactar jefe',
                          expandBoss: ti.expandBoss || 'Expandir jefe',
                          kingInvulnerable: ti.kingInvulnerable || 'El Rey Avivado es inmune a estados y daño.',
                          kingStateImmune: ti.kingStateImmune || 'El Rey Avivado es inmune a estados.',
                          kingCriticalAttacks: ti.kingCriticalAttacks || 'Todos los Ataques con Arma, Hechizo y Purga son críticos si golpean.',
                        }}
                      />
                      <BossAurasPanel
                        enemies={placedEnemies}
                        getEnemyName={getEnemyName}
                        labels={{
                          title: ti.bossAuras || 'Auras de jefes',
                          manifest: ti.manifestar || 'Manifestar',
                        }}
                        onManifestAura={handleManifestAura}
                      />
                      <FamineHorsemanPanel />
                    </>
                  )}
                  carousel={(
                    <TurnCarousel
                      prev={carouselPrev}
                      current={carouselCurrent}
                      future={carouselFuture}
                      visibleCount={carouselVisibleCount}
                      expandedForExtras={carouselExpandedForExtras}
                      onVisibleCountChange={handleCarouselVisibleCountChange}
                      labels={{
                        title: ti.carousel || 'Turnos',
                        prev: ti.previousTurn || 'Anterior',
                        current: ti.currentTurn || 'Turno actual',
                        next: ti.nextTurnShort || 'Siguiente',
                        extraTurn: ti.extraTurnShort || 'Adicional',
                        visibleCount: ti.carouselVisibleCount || 'Turnos visibles',
                        expandedByExtras: ti.carouselExpandedByExtras || 'Ampliado por turnos adicionales',
                        none: ti.noTurn || '—',
                        types: turnTypeLabels,
                      }}
                    />
                  )}
                  bagOpen={bagOpen}
                  onToggleBag={() => setBagOpen((prev) => !prev)}
                  historyOpen={historyOpen}
                  onToggleHistory={() => setHistoryOpen((prev) => !prev)}
                  diceOpen={diceOpen}
                  onToggleDice={() => setDiceOpen((prev) => !prev)}
                  labels={{
                    section: ti.track || 'Orden de iniciativa',
                    track: ti.track || 'Orden de iniciativa',
                    board: ti.viewBoard || 'Tablero',
                    list: ti.viewList || 'Lista',
                    switchToList: ti.switchToList || 'Cambiar a Lista',
                    switchToBoard: ti.switchToBoard || 'Cambiar a Tablero',
                    zoomIn: ti.zoomIn || 'Aumentar zoom',
                    zoomOut: ti.zoomOut || 'Reducir zoom',
                    fit: ti.fitWidth || 'Ajustar',
                    presentation: ti.presentation || 'Modo presentación',
                    exitPresentation: ti.exitPresentation || 'Salir de presentación',
                    panelsBelow: ti.panelsBelow || 'Paneles debajo',
                    panelsBeside: ti.panelsBeside || 'Paneles al lado',
                    controls: ti.controls || 'Controles del track',
                    controlsShow: ti.controlsShow || 'Mostrar controles',
                    controlsHide: ti.controlsHide || 'Ocultar controles',
                    current: ti.currentTurn || 'Turno actual',
                    empty: ti.noCharacters || 'Sin personajes',
                    undoTurn: ti.undoTurn || 'Deshacer',
                    nextTurn: ti.nextTurn || 'Siguiente turno',
                    bag: ti.estadoBolsa || 'Bolsa de runas',
                    density: ti.density || 'Densidad',
                    densityCompact: ti.densityCompact || 'Densidad compacta',
                    densityNormal: ti.densityNormal || 'Densidad normal',
                    overlap: ti.overlap || 'Solape',
                    overlapCompact: ti.overlapCompact || 'Superponer más las cartas',
                    overlapNormal: ti.overlapNormal || 'Separar cartas',
                    carousel: ti.carousel || 'Turnos',
                    panels: ti.panels || 'Paneles',
                    boardGroup: ti.boardGroup || 'Vista del tablero',
                    resizeTrack: ti.resizeTrack || 'Ajustar altura del tablero',
                    resizeTrackHint: ti.resizeTrackHint || 'Arrastra para ampliar. Doble clic para ajustar.',
                  }}
                />
              </div>

              {(diceOpen || bagOpen || historyOpen || barredDoor?.active || pilas.length > 0 || pilasConcentrada.length > 0
                || generationPoints.length > 0 || magicCannons.length > 0
                || spawnPoints.length > 0 || controlPoints.length > 0 || runeKeys.length > 0 || rescue.length > 0
                || aldeanos.length > 0 || aldeanosRescatados > 0
                || corruptShipEvent?.active || swanShipEvent.active || erradenEvent?.active || sorpresaEvent?.active
                || gilGaroth?.active || callToArms?.active
                || unawareMonsters?.active || polymorphDeckMechanicActive) && (
                <aside className={panelsBelow
                  ? 'grid w-full grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3'
                  : 'flex min-h-0 w-full max-h-[70dvh] flex-col gap-3 overflow-y-auto lg:max-h-none lg:w-64 lg:shrink-0'}>
                {diceOpen && (
                    <DiceRoller
                      inline
                      open
                      onClose={() => setDiceOpen(false)}
                      heroes={(trackerData.placedHeroes || []).map((hero) => ({ id: hero.id, name: getHeroName(hero.id) }))}
                      currentEntity={currentTurnEntity}
                      labels={{
                        title: ti.dados || 'Dados',
                        roll: ti.tirarD20 || 'Tirar d20',
                        rollTrap: ti.tirarTrampa || 'Tirar dado de trampa',
                        trapDie: ti.dadoTrampa || 'Trampa',
                        applyTo: ti.aplicarTurno || 'Aplicar al turno actual',
                        noActiveTurn: ti.sinTurno || 'No hay un turno activo',
                        addModifier: ti.sumarModificador || 'Sumar modificador de',
                        noModifier: ti.sinModificador || 'Ninguno (tirada genérica)',
                        close: ti.close || 'Cerrar',
                      }}
                      onApplyEstado={(estadoId, count) => {
                        if (currentTurnEntity?.type === 'hero' && currentTurnEntity.id) {
                          stepHeroEstadoAlterado(currentTurnEntity.id, estadoId, count);
                          refreshHeroExtras();
                        } else if (currentTurnEntity?.type === 'enemy' && currentTurnEntity.uuid) {
                          setPlacedEnemies((prev) => prev.map((entry) => {
                            if (entry.enemy.uuid !== currentTurnEntity.uuid) return entry;
                            const estados = [...(entry.enemy.estadosAlterados || [])];
                            const index = estados.findIndex((item) => item.id === estadoId);
                            if (index === -1) estados.push({ id: estadoId, count });
                            else estados[index] = { ...estados[index], count: estados[index].count + count };
                            return { ...entry, enemy: { ...entry.enemy, estadosAlterados: estados } };
                          }));
                        }
                      }}
                    />
                  )}

                  {bagOpen && (
                    <BagStatusPanel
                      usedTiles={usedTiles}
                      availableTiles={availableTiles}
                      labels={{
                        title: ti.bag || 'Bolsa de runas',
                        drawn: ti.extraidas || 'Extraídas',
                        total: ti.total || 'Total',
                      }}
                      colors={ti.colores || {}}
                    />
                  )}

                  <GilGarothBar
                    event={gilGaroth}
                    labels={ti}
                    onOpen={() => setGilGarothCardNumber(gilGaroth?.current ?? null)}
                  />
                  <CallToArmsPanel onRescuePnj={handleRescueCallToArmsPnj} />
                  <UnawareMonstersPanel onDrawCard={handleDrawPolymorphCard} />
                  <PolymorphDeckPanel onDrawCard={handleDrawPolymorphCard} />

                  <BarredDoorPanel />

                  <AreaControlPanels />
                  <VillagersPanel />

                  <GenerationPointsBar onRescuePnj={handleRescueGilGarothPnj} />
                  <MagicCannonsBar />
                  <TerribleCannonsBar />

                  <SpecialEventBar onDraw={handleDrawErradenCard} />
                  <BuriedSurpriseBar onDraw={handleDrawSorpresaCard} />
                  <div className="mb-2 grid grid-cols-1 gap-2">
                    <StoryDeckBar
                      title={ti.corruptShipDeck || 'PS del Navío Corrupto'}
                      event={corruptShipEvent}
                      onDraw={() => drawStoryDeck('corrupt')}
                      accent="amber"
                    />
                    <StoryDeckBar
                      title={ti.swanShipDeck || 'PS del Buque Cisne'}
                      event={swanShipEvent}
                      onDraw={() => drawStoryDeck('swan')}
                      accent="cyan"
                    />
                  </div>

                  <PaleDeathBar
                    event={paleDeathEvent}
                    labels={ti}
                    onOpen={() => setPaleDeathCardNumber(paleDeathEvent.current)}
                  />

                  <PilaStatusPanel />

                  {historyOpen && (
                    <HistoryPanel
                      limit={60}
                      refreshKey={scenarioToasts.length + turnIndex + roundNumber}
                      labels={{
                        title: ti.history || 'Historial',
                        empty: ti.historyEmpty || 'Sin eventos todavía.',
                        noMatches: ti.historyNoMatches || 'Sin resultados.',
                        search: ti.historySearch || 'Buscar…',
                        filters: ti.historyFilters || 'Filtrar historial',
                      }}
                    />
                  )}
                </aside>
              )}
            </div>
            
            {categorySelector.open && (
              <div className="layer-modal fixed inset-0 flex items-center justify-center bg-black/60 p-4" role="presentation">
                <div role="dialog" aria-modal="true" aria-label={ti.selectCategory || 'Seleccionar categoría'} className="track-surface p-4 text-center text-white shadow-2xl">
                  <h2 className="mb-4 text-lg font-bold">{ti.selectCategory}</h2>
                    {allowedCategories.map(cat => (
                      <button key={cat} type="button" onClick={() => handleCategorySelect(cat)} className="m-1 min-h-11 rounded-lg bg-blue-700 px-4 py-2 text-white hover:bg-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300">
                        {tc[cat] || cat}
                      </button>
                    ))}
                  <div className="mt-4 text-center">
                    <button
                      type="button"
                      className="min-h-11 rounded-lg state-btn-remove px-4 py-2 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-200"
                      onClick={() => setCategorySelector({ open: false, color: null })}
                    >
                      {ti.close || 'Cerrar'}
                    </button>
                  </div>
                </div>
              </div>
            )}
            
            {/* Manual Selector Modal */}
            {manualSelector.open && (
              <div className="layer-modal fixed inset-0 flex flex-col items-center justify-center bg-black/75 p-4">
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-label={ti.manualTitle || 'Seleccionar enemigo manualmente'}
                  className="manual-dialog flex max-h-[80vh] w-full max-w-3xl flex-col rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl"
                >
                  <div className="manual-dialog__header flex shrink-0 items-center gap-2 border-b border-slate-700 px-4 py-3">
                    <span aria-hidden="true" className="text-lg">👾</span>
                    <h2 className="min-w-0 flex-1 truncate text-base font-bold text-yellow-300" title={ti.manualTitle || 'Seleccionar enemigo manualmente'}>
                      {ti.manualTitle || 'Seleccionar enemigo manualmente'}
                    </h2>
                    <span
                      role="status"
                      aria-live="polite"
                      className="shrink-0 rounded-full border border-slate-600 bg-slate-800 px-2 py-0.5 text-xs font-semibold tabular-nums text-slate-200"
                    >
                      {Object.keys(manualGroups).length} {ti.manualOf || 'de'} {manualTotalGroups}
                    </span>
                    <button
                      type="button"
                      onClick={() => setManualSelector({ open: false, color: null })}
                      aria-label={translations.trackerInit?.close || 'Cerrar'}
                      className="min-h-9 shrink-0 rounded-lg bg-slate-700 px-3 text-sm font-bold text-white hover:bg-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="manual-dialog__filters shrink-0 space-y-2 border-b border-slate-700 px-4 py-2">
                    <label htmlFor="manual-enemy-search" className="sr-only">{ti.search || 'Buscar enemigo'}</label>
                    <input
                      id="manual-enemy-search"
                      type="search"
                      value={manualQuery}
                      onChange={(event) => setManualQuery(event.target.value)}
                      placeholder={ti.search || 'Buscar enemigo…'}
                      className="h-9 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 text-sm text-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                    />

                    <div className="flex items-start gap-2">
                      <span className="w-14 shrink-0 pt-1 text-[0.65rem] font-semibold uppercase tracking-wide text-slate-400">
                        {ti.manualCampaign || 'Campaña'}
                      </span>
                      <div
                        role="group"
                        aria-label={ti.manualCampaign || 'Filtrar por campaña'}
                        className="flex min-w-0 flex-1 flex-wrap gap-1"
                      >
                        <button
                          type="button"
                          aria-pressed={manualCampaign === 'all'}
                          onClick={() => setManualCampaign('all')}
                          className={`min-h-7 rounded-full border px-2 py-0.5 text-[0.65rem] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${
                            manualCampaign === 'all'
                              ? 'border-cyan-300 bg-cyan-700 text-white'
                              : 'border-slate-600 bg-slate-800 text-slate-300 hover:border-slate-400'
                          }`}
                        >
                          {ti.manualAllCampaigns || 'Todas'}
                        </button>
                        {campaignOrder.map((campaignId) => (
                          <button
                            key={campaignId}
                            type="button"
                            aria-pressed={manualCampaign === campaignId}
                            onClick={() => setManualCampaign(manualCampaign === campaignId ? 'all' : campaignId)}
                            className={`min-h-7 rounded-full border px-2 py-0.5 text-[0.65rem] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${
                              manualCampaign === campaignId
                                ? 'border-cyan-300 bg-cyan-700 text-white'
                                : 'border-slate-600 bg-slate-800 text-slate-300 hover:border-slate-400'
                            }`}
                          >
                            {translations.config?.[`box_${campaignId}`] || campaignId}
                          </button>
                        ))}
                      </div>
                    </div>

                    {manualSelector.color === 'escenario' && manualScenarioTypeOptions.length > 0 && (
                      <div className="flex items-start gap-2">
                        <span className="w-14 shrink-0 pt-1 text-[0.65rem] font-semibold uppercase tracking-wide text-slate-400">
                          {ti.manualType || 'Tipo'}
                        </span>
                        <div
                          role="group"
                          aria-label={ti.manualType || 'Filtrar por tipo'}
                          className="flex min-w-0 flex-1 flex-wrap gap-1"
                          data-testid="manual-scenario-type-filter"
                        >
                          <button
                            type="button"
                            aria-pressed={manualScenarioType === 'all'}
                            onClick={() => setManualScenarioType('all')}
                            className={`min-h-7 rounded-full border px-2 py-0.5 text-[0.65rem] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${
                              manualScenarioType === 'all'
                                ? 'border-cyan-300 bg-cyan-700 text-white'
                                : 'border-slate-600 bg-slate-800 text-slate-300 hover:border-slate-400'
                            }`}
                          >
                            {ti.manualAllTypes || 'Todos'}
                          </button>
                          {manualScenarioTypeOptions.map((type) => (
                            <button
                              key={type}
                              type="button"
                              aria-pressed={manualScenarioType === type}
                              onClick={() => setManualScenarioType(manualScenarioType === type ? 'all' : type)}
                              className={`min-h-7 rounded-full border px-2 py-0.5 text-[0.65rem] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${
                                manualScenarioType === type
                                  ? 'border-cyan-300 bg-cyan-700 text-white'
                                  : 'border-slate-600 bg-slate-800 text-slate-300 hover:border-slate-400'
                              }`}
                            >
                              {tc[type] || type}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {manualSelector.color === 'escenario' && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-cyan-800/60 bg-cyan-950/30 px-2 py-1">
                        <span className="text-[0.65rem] font-semibold text-cyan-100">
                          {ti.manualScenarioBox || 'Escenario de la campaña'}: {translations.config?.[`box_${mainBox}`] || mainBox}
                        </span>
                        <button
                          type="button"
                          aria-pressed={showAllScenario}
                          onClick={() => setShowAllScenario((value) => !value)}
                          className={`min-h-8 shrink-0 rounded-lg border px-2 text-[0.65rem] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${
                            showAllScenario
                              ? 'border-cyan-300 bg-cyan-700 text-white'
                              : 'border-slate-600 bg-slate-800 text-slate-200 hover:border-cyan-400'
                          }`}
                        >
                          {showAllScenario
                            ? (ti.manualOnlyBox || 'Solo la campaña')
                            : (ti.manualSeeAll || 'Ver todos')}
                        </button>
                      </div>
                    )}

                  </div>

                  <div className="grid flex-1 grid-cols-1 gap-2 overflow-y-auto p-3 sm:grid-cols-2 lg:grid-cols-3">
                    {Object.keys(manualGroups).length === 0 ? (
                      <p className="col-span-full self-start rounded-xl border border-slate-700 bg-slate-950 p-6 text-center text-sm text-slate-400">
                        {ti.manualNoMatches || 'Sin resultados con los filtros actuales.'}
                      </p>
                    ) : Object.entries(manualGroups).map(([enemyId, categories]) => {
                      const sampleEnemy = Object.values(categories)[0][0]; // Para imagen y nombre
                    
                      return (
                        <div key={enemyId} className="state-chip flex flex-col gap-1.5 rounded-xl border p-2">
                          <div className="flex items-center gap-2">
                            <EnemyPortraitBackdrop
                              color={sampleEnemy.color}
                              categoria={sampleEnemy.categoria}
                              subtle
                              className="h-16 w-12 shrink-0 rounded border border-slate-600"
                            >
                              <ResponsiveImage
                                src={sampleEnemy.imagen}
                                alt=""
                                sizes="60px"
                                className="h-full w-full object-contain object-bottom p-0.5"
                                loading="lazy"
                                decoding="async"
                              />
                            </EnemyPortraitBackdrop>
                            <span className="flex min-w-0 flex-1 flex-col">
                              <span className="break-words text-sm font-bold leading-tight text-white" title={getEnemyName(enemyId, sampleEnemy.color)}>
                                {getEnemyName(enemyId, sampleEnemy.color)}
                              </span>
                              {categoryBadgeCategories.includes(sampleEnemy.categoria) && (
                                <span
                                  data-category={sampleEnemy.categoria}
                                  className={`mt-0.5 w-fit rounded-full border px-1.5 py-0.5 text-[0.55rem] font-bold uppercase tracking-wide ${categoryBadgeTones[sampleEnemy.categoria] || 'border-sky-700/70 bg-sky-950/70 text-sky-200'}`}
                                >
                                  {tc[sampleEnemy.categoria] || sampleEnemy.categoria}
                                </span>
                              )}
                            </span>
                          </div>

                          {enemyId === 'ravenous_abomination' && (
                            <p
                              data-testid="manual-ravenous-abomination-hint"
                              className="rounded-lg border border-amber-500/60 bg-amber-950/40 px-2 py-1 text-[0.62rem] leading-snug text-amber-100"
                            >
                              {ti.manualRavenousAbominationHint}
                            </p>
                          )}
                    
                          {Object.entries(categories).map(([categoria, variants]) => (
                            <div key={categoria} className="w-full mb-2">
                              {specialCategories.includes(categoria) ? (
                                <div className="flex flex-wrap justify-center gap-1">
                                  {variants
                                    .filter((variant, index, self) =>
                                      index === self.findIndex(v =>
                                        v.id === variant.id &&
                                        v.categoria === variant.categoria &&
                                        v.comportamiento === variant.comportamiento &&
                                        (v.cara === 'A' || !v.cara)
                                      )
                                    )
                                    .filter(v => v.cara === 'A' || !v.cara)
                                    .map(variant => (
                                      <button
                                        key={`${variant.id}-${variant.categoria}-${variant.comportamiento}`}
                                        className="text-xs bg-blue-600 hover:bg-blue-500 text-white px-2 py-1 rounded"
                                        onClick={() => handleManualEnemyAdd(variant.id, variant.comportamiento, variant.categoria)}
                                      >
                                        {ti.addEnemy}
                                        {categoryBadgeCategories.includes(variant.categoria)
                                          ? ` · ${tc?.[variant.categoria] || variant.categoria}`
                                          : ''}
                                      </button>
                                    ))}
                                </div>
                              ) : (
                                <ManualEnemyBehaviorPicker
                  variants={variants
                    .filter((variant, index, self) =>
                      index === self.findIndex(v =>
                        v.id === variant.id &&
                        v.categoria === variant.categoria &&
                        (v.comportamiento || 'estandar') === (variant.comportamiento || 'estandar') &&
                        (v.cara === 'A' || !v.cara)
                      )
                    )
                    .filter(v => v.cara === 'A' || !v.cara)}
                  excludedRandomIds={scenarioLinkedEnemyIds}
                                  labels={tb}
                                  categoryLabel={tc?.[categoria] || categoria}
                                  categoryTone={categoryTextTones[categoria] || 'text-yellow-300'}
                                  addLabel={ti.addEnemy || 'Añadir'}
                                  randomLabel={ti.randomBehavior || 'Aleatorio'}
                                  behaviorLabel={ti.behavior || 'Comportamiento'}
                                  getVariantName={(variant) => getEnemyName(variant.id, variant.color, variant.nombre)}
                                  onAdd={(variant) => handleManualEnemyAdd(
                                    variant.id,
                                    variant.comportamiento,
                                    variant.categoria,
                                  )}
                                />
                              )}
                            </div>
                          ))}
                        </div>
                      );
                    })}

                  </div>
                  <div className="manual-dialog__footer shrink-0 border-t border-slate-700 px-4 py-3 text-center">
                    <button
                      className="state-btn-remove text-white px-4 py-2 rounded"
                      onClick={() => setManualSelector({ open: false, color: null })}
                    >
                      {ti.close || 'Cerrar'}
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
        <ToastContainer toastClassName="toast-expand" bodyClassName="" />
        {pendingResolutionCard && (
          <CommanderCardModal
            carta={pendingResolutionCard}
            onSummonRevenants={handleSummonWarRevenants}
            onClose={() => {
              setPendingResolutionCard(null);
              setPendingResolutionQuestion(false);
            }}
          />
        )}
        {pendingResolutionCard && pendingResolutionQuestion && (
          <div className="layer-dialog fixed inset-0 z-[130] flex items-center justify-center bg-black/80 p-4" role="dialog" aria-modal="true" aria-labelledby="brebaje-question-title">
            <div className="w-full max-w-sm rounded-2xl border border-emerald-700/70 bg-slate-900 p-4 text-slate-100 shadow-2xl">
              <h3 id="brebaje-question-title" className="text-base font-black text-emerald-200">Brebaje Esmeralda</h3>
              <p className="mt-2 text-sm text-slate-200">¿Aplicar el efecto de la carta?</p>
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPendingResolutionCard(null);
                    setPendingResolutionQuestion(false);
                  }}
                  className="min-h-9 rounded-lg border border-slate-600 bg-slate-800 px-3 text-sm font-semibold text-slate-100"
                >
                  No aplicar
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const { logs } = await aplicarCapacidadesCartaEspecial(pendingResolutionCard, { applyConditional: true });
                    logs.forEach((log) => showScenarioToast(`🃏 ${pendingResolutionCard.nombreEnemy || pendingResolutionCard.nombre}: ${log}`));
                    setPendingResolutionCard(null);
                    setPendingResolutionQuestion(false);
                  }}
                  className="min-h-9 rounded-lg bg-emerald-600 px-3 text-sm font-bold text-white"
                >
                  Sí, aplicar
                </button>
              </div>
            </div>
          </div>
        )}
        <ConfirmDialog
          open={Boolean(incursionPlacement)}
          title={ti.incursionPlacementTitle || 'Invocar monstruo'}
          description={incursionPlacement ? `${ti.incursionConfirm || '¿Colocar'} ${getEnemyName(incursionPlacement.target.id, incursionPlacement.target.color)}? Quedan ${incursionPlacement.remaining} por resolver en ${ti.colores?.[incursionPlacement.color] || incursionPlacement.color}.` : ''}
          confirmLabel={ti.incursionPlace || 'Colocar'}
          cancelLabel={ti.incursionSkip || 'No colocar'}
          onConfirm={confirmIncursionPlacement}
          onCancel={cancelIncursionPlacement}
        >
          {incursionPlacement?.cannonOptions?.length > 1 && (
            <label className="flex items-center gap-2 text-xs text-slate-200">
              {ti.magicCannon || 'Cañón'}:
              <select
                value={incursionPlacement.cannonId || ''}
                onChange={(event) => selectIncursionCannon(event.target.value)}
                className="rounded border border-slate-600 bg-slate-900 px-2 py-1 text-xs text-white"
              >
                {incursionPlacement.cannonOptions.map((cannon) => (
                  <option key={cannon.id} value={cannon.id}>
                    {ti.colores?.[cannon.color] || cannon.color}
                  </option>
                ))}
              </select>
            </label>
          )}
          {incursionPlacement?.generationOptions?.length > 1 && (
            <label className="flex items-center gap-2 text-xs text-slate-200">
              {ti.generationPoint || 'Ficha de Generación'}:
              <select
                value={incursionPlacement.generationId || ''}
                onChange={(event) => selectIncursionGeneration(event.target.value)}
                className="rounded border border-slate-600 bg-slate-900 px-2 py-1 text-xs text-white"
              >
                {incursionPlacement.generationOptions.map((point) => (
                  <option key={point.id} value={point.id}>
                    {ti.colores?.[point.color] || point.color}
                  </option>
                ))}
              </select>
            </label>
          )}
          {incursionPlacement?.pileOptions?.length > 1 && (
            <label className="flex items-center gap-2 text-xs text-slate-200">
              {ti.runePile || 'Pila de Runas'}:
              <select
                value={incursionPlacement.pileId || ''}
                onChange={(event) => selectIncursionPile(event.target.value)}
                className="rounded border border-slate-600 bg-slate-900 px-2 py-1 text-xs text-white"
              >
                {incursionPlacement.pileOptions.map((pile, index) => (
                  <option key={pile.id} value={pile.id}>
                    {pile.codigo || `${ti.runePile || 'Pila'} ${index + 1}`}
                  </option>
                ))}
              </select>
            </label>
          )}
        </ConfirmDialog>
        {selectedEnemyUuid && (
          <ModalEnemyCard
            key={selectedEnemyUuid}
            uuid={selectedEnemyUuid}
            enemy={placedEnemies.find(e => e.enemy.uuid === selectedEnemyUuid)?.enemy}
            onClose={() => setSelectedEnemyUuid(null)}
            onDelete={onRemove}
            onVidaChange={updateEnemyVida}
            overhealedEnemies={overhealedEnemies}
            setOverhealedEnemies={setOverhealedEnemies}
            onEstadoChange={updateEnemyEstados}
            onFlip={flipBoarFace}
            getEffectiveStats={getEnemyEffectiveStats}
            commanderDrawCount={Math.min(5, Math.max(1, numHeroes))}
            onDrawCommanderCard={handleDrawCommanderCard}
            onShuffleCommanderDeck={handleShuffleCommanderDeck}
            boarDeck={flickeringBoarDeck}
            onDrawBoarCard={handleDrawBoarCard}
            onShuffleBoarDeck={shuffleFlickeringBoarDeckNow}
            onResetBoarDeck={handleResetBoarDeck}
            onDrawPolymorphCard={handleDrawPolymorphCard}
            onAddActivation={handleAddEnemyActivation}
          />
          )}
        {selectedCommanderAttackUuid && (() => {
          const entry = placedEnemies.find(e => e.enemy.uuid === selectedCommanderAttackUuid);
          if (!entry) return null;
          return (
            <CommanderCardModal
              key={entry.enemy.uuid}
              carta={entry.enemy}
              onSummonRevenants={handleSummonWarRevenants}
              onDrawPolymorphCard={handleDrawPolymorphCard}
              onClose={() => setSelectedCommanderAttackUuid(null)}
              onDelete={() => {
                const targetUuid = entry.enemy.uuid;
                setSelectedCommanderAttackUuid(null);
                onRemove(targetUuid);
              }}
            />
          );
        })()}
        {selectedHeroId && (
          <ModalHeroCard
            key={selectedHeroId}
            heroId={selectedHeroId}
            role={trackerData.roles?.[selectedHeroId]}
            onClose={() => setSelectedHeroId(null)}
            onChanged={refreshHeroExtras}
            onCannonShotEndRound={endRoundAfterCannonShot}
            onRecover={handleHeroRecover}
            onOpenCompanion={(uid) => {
              setSelectedHeroId(null);
              setSelectedCompanionUid(uid);
            }}
          />
        )}
        {selectedCompanionUid && (
          <ModalCompanionCard
            uid={selectedCompanionUid}
            onClose={() => setSelectedCompanionUid(null)}
          />
        )}
        {selectedFollowerUid && (
          <FollowerModal
            uid={selectedFollowerUid}
            onClose={() => setSelectedFollowerUid(null)}
          />
        )}
        <ConfirmDialog
          open={isCampPhaseOpen}
          title={ti.campPhaseTitle || 'Fase de Campamento'}
          description={ti.campPhaseDescription || 'Se limpiará el track, se recuperarán los personajes y se guardará la partida sin salir de la pantalla del track.'}
          confirmLabel={ti.campPhaseAction || 'Iniciar Fase de Campamento'}
          cancelLabel={ti.cancel || 'Cancelar'}
          onConfirm={handleCampPhase}
          onCancel={() => setIsCampPhaseOpen(false)}
        >
          <ul className="list-disc space-y-1 pl-5 text-xs text-slate-200">
            <li>{ti.campPhaseEnemies || 'Eliminar todos los enemigos.'}</li>
            <li>{ti.campPhaseRunes || 'Retirar cartas de runa e incursión.'}</li>
            <li>{ti.campPhaseResetRunes || 'Reiniciar las runas.'}</li>
            <li>{ti.campPhaseNodes || 'Resetear Nodos y áreas.'}</li>
            <li>{ti.campPhaseStates || 'Quitar estados alterados de los héroes.'}</li>
            <li>{ti.campPhaseCubes || 'Recobrar los cubos de acción.'}</li>
            <li>{ti.campPhaseTrauma || 'Eliminar cubos de trauma y maldición.'}</li>
            <li>{ti.campPhaseHealth || 'Recuperar la salud máxima de héroes, compañeros, mascotas y seguidores.'}</li>
            <li>{ti.campPhasePets || 'Eliminar a las mascotas.'}</li>
            <li>{ti.campPhaseResetTurn || 'Reiniciar el turno.'}</li>
            <li>{ti.campPhaseConfig || 'Permanecer en el track; la configuración de héroes y roles sigue disponible en el menú de juego.'}</li>
            <li>{ti.campPhaseSave || 'Guardar la partida con fecha y hora.'}</li>
          </ul>
        </ConfirmDialog>
        <ConfirmDialog
          open={isSequentialAdventureOpen}
          title={ti.sequentialAdventureTitle || 'Aventura Secuencial'}
          description={ti.sequentialAdventureDescription || 'Se limpiará el track y se conservarán los recursos indicados. Después se preguntará cómo recolocar las runas contadas.'}
          confirmLabel={ti.sequentialAdventureAction || 'Iniciar Aventura Secuencial'}
          cancelLabel={ti.cancel || 'Cancelar'}
          onConfirm={handleSequentialAdventure}
          onCancel={() => setIsSequentialAdventureOpen(false)}
        >
          <ul className="list-disc space-y-1 pl-5 text-xs text-slate-200">
            <li>{ti.sequentialAdventureEnemies || 'Eliminar todos los enemigos.'}</li>
            <li>{ti.sequentialAdventureRunes || 'Retirar cartas de runa e incursión.'}</li>
            <li>{ti.sequentialAdventureCount || 'Contar las runas del track por color.'}</li>
            <li>{ti.sequentialAdventureResetRunes || 'Reiniciar las runas.'}</li>
            <li>{ti.sequentialAdventureNodes || 'Resetear Nodos y áreas.'}</li>
            <li>{ti.sequentialAdventurePets || 'Eliminar mascotas.'}</li>
            <li>{ti.sequentialAdventureHealth || 'Recuperar la salud máxima de héroes, compañeros y seguidores.'}</li>
            <li>{ti.sequentialAdventureCubes || 'Recobrar los cubos de acción.'}</li>
            <li>
              {mainBox === 'apocalypse'
                ? (ti.sequentialAdventureStatesApocalypse || 'Quitar todos los estados excepto Fragmento de Alma.')
                : (ti.sequentialAdventureStates || 'Quitar estados salvo Escudo, Ki, Concentración, Fruto de Vida, Furia y Entropía.')}
            </li>
            <li>{ti.sequentialAdventureTurn || 'Reiniciar el turno.'}</li>
            <li>{ti.sequentialAdventurePlaceRunes || 'Recolocar las runas contadas.'}</li>
          </ul>
        </ConfirmDialog>
        <RestartGameDialog
          open={isRestartOpen}
          onClose={() => setIsRestartOpen(false)}
          onConfirm={handleRestartGame}
        />
        <CampDialog open={isCampOpen} onClose={() => setIsCampOpen(false)} />
        {sceneCompanionChoice && (
          <div className="layer-modal fixed inset-0 z-[95] flex items-center justify-center bg-black/70 p-4" role="presentation">
            <div
              role="dialog"
              aria-modal="true"
              aria-label={ti.chooseCompanionHero || 'Elegir héroe para el compañero'}
              className="w-full max-w-md rounded-2xl border border-slate-600 bg-slate-900 p-4 text-white shadow-2xl"
            >
              <h2 className="text-base font-bold">
                {ti.chooseCompanionHero || 'Elegir héroe para el compañero'}
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                {translations.companions?.[sceneCompanionChoice.companion.id] || sceneCompanionChoice.companion.name || sceneCompanionChoice.companion.id}
                {' · '}
                {ti.companionHeroQuestion || '¿Con qué héroe activo estará asociado para el turno?'}
              </p>
              <div className="mt-3 grid gap-1.5">
                {sceneCompanionChoice.heroes.map((heroId) => (
                  <button
                    key={heroId}
                    type="button"
                    onClick={() => resolveSceneCompanionHero(heroId)}
                    className="min-h-10 rounded-lg border border-slate-600 bg-slate-800 px-3 text-left text-sm font-semibold text-white hover:border-sky-400 hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                  >
                    {getHeroName(heroId)}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => resolveSceneCompanionHero(null)}
                className="mt-3 min-h-9 w-full rounded-lg bg-slate-700 px-3 text-xs font-semibold text-slate-200 hover:bg-slate-600"
              >
                {ti.cancel || 'Cancelar'}
              </button>
            </div>
          </div>
        )}
        {duoDarenChoice && (
          <div className="layer-modal fixed inset-0 z-[95] flex items-center justify-center bg-black/70 p-4" role="presentation">
            <div
              role="dialog"
              aria-modal="true"
              aria-label={ti.duoDarenTitle || 'Dúo Dinámico: Héroe de Dárem'}
              className="w-full max-w-md rounded-2xl border border-slate-600 bg-slate-900 p-4 text-white shadow-2xl"
            >
              <h2 className="text-base font-bold">
                {ti.duoDarenTitle || 'Dúo Dinámico: Héroe de Dárem'}
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                {ti.duoDarenQuestion || 'Elige un Héroe de Dárem para invocarlo y añadirlo al héroe con el rol de Líder.'}
              </p>
              <div className="mt-3 grid gap-1.5">
                {duoDarenChoice.options.map((companion) => (
                  <button
                    key={companion.id}
                    type="button"
                    onClick={() => resolveDuoDarenCompanion(companion)}
                    className="min-h-10 rounded-lg border border-slate-600 bg-slate-800 px-3 text-left text-sm font-semibold text-white hover:border-emerald-400 hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                  >
                    {getCompanionName(companion.id)}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => resolveDuoDarenCompanion(null)}
                className="mt-3 min-h-9 w-full rounded-lg bg-slate-700 px-3 text-xs font-semibold text-slate-200 hover:bg-slate-600"
              >
                {ti.cancel || 'Cancelar'}
              </button>
            </div>
          </div>
        )}
        <AppDialogHost onNotify={showScenarioToast} />
        <FlickeringBoarCardModal
          open={Boolean(pendingBoarCard)}
          card={pendingBoarCard?.card}
          movement={pendingBoarCard?.movement || 3}
          labels={{
            ...ti,
            boarResolve: ti.boarResolve || 'Aceptar',
          }}
          onResolve={resolvePendingBoarCard}
        />
        <PolymorphMonsterCardModal
          open={Boolean(pendingPolymorphCard)}
          card={pendingPolymorphCard?.card || null}
          labels={ti}
          onResolve={resolvePendingPolymorphCard}
        />
        <SiegeCardModal
          card={pendingSiegeCard}
          labels={ti}
          resolving={siegeResolving}
          onResolve={resolveSiegeCard}
        />
        <AppAlertDialog
          open={siegeAlertQueue.length > 0}
          message={siegeAlertQueue[0] || ''}
          onClose={() => setSiegeAlertQueue(prev => prev.slice(1))}
          confirmLabel={ti.aceptar || 'Aceptar'}
        />
        <SiegeDeckModal
          open={siegeDeckOpen}
          event={siegeEvent}
          labels={ti}
          onRemove={() => {
            resetSiegeEvent();
            setSiegeDeckOpen(false);
          }}
          onReset={() => addSiegeEvent()}
          onClose={() => setSiegeDeckOpen(false)}
        />
        <PaleDeathCardModal
          cardNumber={paleDeathCardNumber}
          labels={ti}
          onClose={() => setPaleDeathCardNumber(null)}
        />
        <GilGarothCardModal
          cardNumber={gilGarothCardNumber}
          labels={ti}
          onClose={() => setGilGarothCardNumber(null)}
        />
        <GilGarothGenerationChoice
          choice={gilGarothGenerationChoice}
          labels={ti}
          onSelect={resolveGilGarothGenerationChoice}
          onCancel={() => resolveGilGarothGenerationChoice(null)}
        />
        <EventCardModal
          card={drawnSorpresaCard}
          onClose={() => setDrawnSorpresaCard(null)}
          summonLabel={{ close: ti.close || 'Cerrar' }}
        />
        <EventCardModal
          card={drawnEventCard}
          onClose={() => setDrawnEventCard(null)}
          onSummon={handleSummonErradenMonster}
          summonLabel={{ invoke: ti.invokeEventMonster || 'Invocar', close: ti.close || 'Cerrar' }}
        />
        <EventCardModal
          card={storyCard?.card}
          onClose={() => setStoryCard(null)}
          onAction={handleStoryCardAction}
          actionLabel={storyCard?.card?.actionLabel}
          summonLabel={{ close: ti.close || 'Cerrar' }}
        />
        <TerribleCannonDialog
          open={terribleCannonChoice}
          cannons={terribleCannons}
          onSelect={handleTerribleCannonSelect}
          onCancel={() => setTerribleCannonChoice(false)}
          labels={{
            title: ti.terribleCannonTitle || 'Elegir Cañón Terrorífico',
            description: ti.terribleCannonDescription || 'Elige a qué cañón se le añade la ficha de tiempo.',
            cannon: ti.terribleCannon || 'Cañón',
            damaged: ti.damaged || 'Dañado',
            cancel: ti.close || 'Cancelar',
          }}
        />
        <CannonLoadDialog
          open={Boolean(fuegoCannonChoice)}
          runeColor={fuegoCannonChoice?.tile?.runa}
          reason={fuegoCannonChoice?.reason || 'blue'}
          options={fuegoCannonChoice?.options || []}
          onSelect={handleFuegoCannonSelect}
          onSkip={() => setFuegoCannonChoice(null)}
          labels={{
            title: ti.reloadMagicCannon || 'Recargar cañón mágico',
            rune: ti.rune || 'Runa',
            colors: ti.colores,
            bluePrompt: ti.blueCannonPrompt || 'La runa azul no tiene cañón propio. Elige un cañón descargado.',
            none: ti.noCannonOptions || 'No hay cañones descargados disponibles.',
            skip: ti.skipCannon || 'No cargar',
          }}
        />
        <CannonLoadDialog
          open={navalCannonQueue.length > 0}
          runeColor={navalCannonQueue[0]?.rune}
          reason={navalCannonQueue[0]?.reason}
          options={magicCannons.filter((cannon) => !cannon.loaded)}
          onSelect={selectNavalCannon}
          onSkip={skipNavalCannon}
          labels={{
            title: ti.loadMagicCannon || 'Cargar cañón mágico',
            rune: ti.rune || 'Runa',
            colors: ti.colores,
            bluePrompt: ti.blueCannonPrompt || 'La runa azul no tiene cañón propio. Elige un cañón descargado para cargarlo.',
            loadedPrompt: ti.loadedCannonPrompt || 'El cañón de ese color ya está cargado. Elige otro cañón descargado o no cargues ninguno.',
            none: ti.noCannonOptions || 'No hay cañones descargados disponibles.',
            skip: ti.skipCannon || 'No cargar',
          }}
        />
        {showPCModal && (
          <ModalCommanderPC
              commander={pcCommander}
              onConfirm={(result) => {
                onPCConfirm?.(result);
                closePCModal();
              }}
              onCancel={closePCModal}
            />
        )}
       
        <TileWarningModal
          message={tileWarning}
          onClose={() => setTileWarning(null)}
        />
        {warningMessage && (
          <div role="alert" className="layer-toast fixed left-1/2 top-20 -translate-x-1/2 items-center rounded bg-red-600 px-4 py-2 text-white shadow-lg">
            {warningMessage}
          </div>
        )}
        
        <AnimatePresence>
          <div
            className="layer-toast fixed left-1/2 top-16 flex -translate-x-1/2 flex-col items-center gap-2"
            aria-live="polite"
            aria-atomic="false"
          >

            
            {tileToasts.map(tile => (
              <motion.div
                key={tile.uuid}
                initial={{ opacity: 0, scale: 0.95, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 8 }}
                transition={{ duration: 0.22 }}
              >
                <TileToast
                  tile={tile}
                  tipo={tile.tipo}
                  onClose={() => handleCloseToast(tile)}
                />
              </motion.div>
            ))}
            
            {avisos.map((aviso) => (
              <div
                key={aviso.id}
                className="bg-black/80 text-white px-3 py-2 rounded shadow flex items-center gap-2"
              >
                <span>{aviso.mensaje}</span>
                <button
                  onClick={() => removeAviso(aviso.id)}
                  className="ml-auto text-red-400 hover:text-red-600 font-bold"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </AnimatePresence>

        {/* Avisos de escenario: pila lateral para no tapar el tablero */}
        <AnimatePresence>
          {scenarioToasts.length > 0 && (
            <div
              className="layer-toast fixed bottom-3 left-3 flex max-h-[62dvh] w-[min(92vw,26rem)] flex-col gap-2 overflow-y-auto pr-1"
              role="status"
              aria-live="polite"
              aria-atomic="false"
            >
              {scenarioToasts.map((toast) => {
                const { icon, tone } = classifyScenarioToast(toast.message);
                // El icono ya se muestra aparte: se quita el emoji inicial del texto.
                const cleanMessage = toast.message
                  ? String(toast.message).replace(/^[^\p{L}\p{N}]+/u, '').trim()
                  : '';
                return (
                  <motion.div
                    key={toast.id}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.2 }}
                    className={`relative rounded-xl border-l-4 ${tone} px-3 py-2 text-sm text-white shadow-xl backdrop-blur`}
                  >
                    <div className="flex items-start gap-2">
                      <span aria-hidden="true" className="mt-0.5 text-base leading-none">{icon}</span>
                      <div className="min-w-0 flex-1">
                        {cleanMessage && (
                          <p className="font-semibold uppercase tracking-wide text-yellow-300">{cleanMessage}</p>
                        )}
                        {toast.action && <p className="mt-1 whitespace-pre-line">{toast.action}</p>}
                        {toast.action2 && <p className="mt-1 whitespace-pre-line">{toast.action2}</p>}
                        {toast.extra && <p className="mt-1 whitespace-pre-line text-xs text-slate-300">{toast.extra}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => setScenarioToasts((prev) => prev.filter((item) => item.id !== toast.id))}
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-800/80 text-xs hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        aria-label={ti.close || 'Cerrar aviso'}
                      >
                        ✕
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </AnimatePresence>
      </PageTransition>
  );
};

export default InitTracker;

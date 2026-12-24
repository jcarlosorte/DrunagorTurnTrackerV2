import {
  GiBlackKnightHelm,
  GiBrute,
  GiBullyMinion,
  GiCarnivoreMouth,
  GiClaws,
  GiCrabClaw,
  GiCrownedSkull,
  GiCultist,
  GiDreadSkull,
  GiExecutionerHood,
  GiFarmer,
  GiFleshyMass,
  GiGhost,
  GiGrimReaper,
  GiHood,
  GiHoodedAssassin,
  GiHoodedFigure,
  GiKnightBanner,
  GiMonsterGrasp,
  GiMountedKnight,
  GiPlagueDoctorProfile,
  GiReaperScythe,
  GiShamblingZombie,
  GiShadowFollower,
  GiShadowGrasp,
  GiSkeleton,
  GiSpiderWeb,
  GiTentaclesSkull,
  GiTerror,
  GiVampireDracula,
  GiWarlockHood,
  GiWitchFace,
  GiWoodAxe,
} from 'react-icons/gi';

// Iconos para los enemigos que una escena invoca de forma fija. Los tipos
// aleatorios siguen usando las insignias por color del historial.
const FIXED_ENEMY_ICONS = {
  abomination: GiFleshyMass,
  corrupted_farmer: GiFarmer,
  dark_vampire: GiVampireDracula,
  dark_vampire_scenario: GiHoodedAssassin,
  executioner: GiExecutionerHood,
  executioner_scenario1: GiHoodedFigure,
  executioner_scenario2: GiHood,
  faceless_conjurer: GiWarlockHood,
  fallen_woodcutter: GiWoodAxe,
  famine_horsemen_final: GiGrimReaper,
  hellish_flayer: GiClaws,
  infamous_monster: GiTentaclesSkull,
  lady_claw: GiCrabClaw,
  nightmare: GiGhost,
  plague_horsemen: GiPlagueDoctorProfile,
  plague_horsemen_final: GiPlagueDoctorProfile,
  ravager: GiBrute,
  rotten_flesh: GiShamblingZombie,
  shadow_cultist: GiShadowFollower,
  shadow_guardian: GiBlackKnightHelm,
  shadow_knight: GiKnightBanner,
  shadow_knight_scenario: GiShadowGrasp,
  shadow_pain: GiTerror,
  shadow_witch: GiWitchFace,
  skeleton_archer: GiSkeleton,
  soul_harvester_boss: GiReaperScythe,
  sower_cultist: GiCultist,
  tangled_witch: GiSpiderWeb,
  undead_king_boss_1: GiCrownedSkull,
  unstable_devourer: GiCarnivoreMouth,
  violent_bully: GiBullyMinion,
  wakened_king_boss: GiDreadSkull,
  war_horsemen: GiMountedKnight,
  war_horsemen_final: GiMountedKnight,
};

const FALLBACK_ICON = GiMonsterGrasp;

export const FIXED_ENEMY_IDS = Object.keys(FIXED_ENEMY_ICONS).sort();

const FIXED_ENEMY_VISUALS = Object.fromEntries(
  FIXED_ENEMY_IDS.map((enemyId, index) => [
    enemyId,
    {
      Icon: FIXED_ENEMY_ICONS[enemyId],
      hue: Math.round((index * 360) / FIXED_ENEMY_IDS.length),
    },
  ]),
);

function hashString(value) {
  return [...String(value || '')].reduce((hash, character) => (
    ((hash * 31) + character.charCodeAt(0)) >>> 0
  ), 0);
}

export function getFixedEnemyVisual(enemyId) {
  if (enemyId && FIXED_ENEMY_VISUALS[enemyId]) {
    return FIXED_ENEMY_VISUALS[enemyId];
  }
  return { Icon: FALLBACK_ICON, hue: hashString(enemyId) % 360 };
}

// src/data/expansions.js
import baseImg from '@/assets/expansions/base.avif';
import luccanorImg from '@/assets/expansions/luccanor.avif';
import dragonImg from '@/assets/expansions/dragon.avif';
import desiertoImg from '@/assets/expansions/desierto.avif';
import mundoImg from '@/assets/expansions/mundo-sombrio.avif';
import handurielImg from '@/assets/expansions/handuriel.avif';
import iraImg from '@/assets/expansions/ira.avif';
import monstruos1Img from '@/assets/expansions/monstruos1.avif';
import botinesImg from '@/assets/expansions/botines.avif';
import apocalypseImg from '@/assets/expansions/apocalypse.webp';
import heroPackImg from '@/assets/expansions/hero-pack.avif';
import lorienImg from '@/assets/expansions/lorien.avif';
import awakeningsImg from '@/assets/expansions/awakenings.avif';
import sistersImg from '@/assets/expansions/sisters.avif';
import genconImg from '@/assets/expansions/gencon.avif';
import dicetowerImg from '@/assets/expansions/dicetower.avif';

export const EXPANSIONS = [
  {
    id: "base",
    imagen: baseImg,
    heroes: ["lorelai", "elros", "jaheen", "maya", "vorn"],
    enemies: [
      "undead_king_boss", "skeleton_archer", "dark_vampire", "rotten_flesh",
      "shadow_cultist", "executioner", "shadow_knight", "abomination"
    ],
    companions: [
      "capitan_conner", "conner_desarmado", "lorelai_companion", "elros_companion",
      "jaheen_companion", "janina", "janina_desarmada", "maya_companion",
      "neil_mesick", "oliver_twist", "ronald_keinz", "simon_kiblisch",
      "tharmagar_leal", "tharmagar_resentido", "heroe_renacido", "vorn_companion"
    ],
    pets: ["drumm", "bronx", "dewey_guss", "jokull", "luma", "monroe", "jinx"],
    roles: ['tank', 'support', 'dps', 'healer', 'control'],
    // Campos vacíos para otras expansiones o datos adicionales
    dungeonRoles: [],
    language: { en: '', es: '' },
    active: "on"
  },
  {
    id: "luccanor",
    imagen: luccanorImg,
    heroes: [],
    enemies: ["ravager", "lady_claw"],
    companions: [],
    pets: [],
    roles: [],
    dungeonRoles: [],
    language: { en: '', es: '' },
    active: "on"
  },
  {
    id: "undead_dragon",
    imagen: dragonImg,
    heroes: ["drasek", "jade"],
    enemies: ["corrupted_farmer", "aralhezec"],
    companions: [],
    pets: [],
    roles: [],
    dungeonRoles: [],
    language: { en: '', es: '' },
    active: "on"
  },
  {
    id: "infernal_desert",
    imagen: desiertoImg,
    heroes: ["katarina", "tork"],
    enemies: ["wermunggdir", "corrupted_worm"],
    companions: [],
    pets: [],
    roles: [],
    dungeonRoles: [],
    language: { en: '', es: '' },
    active: "on"
  },
  {
    id: "dark_world",
    imagen: mundoImg,
    heroes: [],
    enemies: ["shadow_pain", "shadow_guardian"],
    companions: [],
    pets: [],
    roles: [],
    dungeonRoles: [],
    language: { en: '', es: '' },
    active: "on"
  },
  {
    id: "handuriel",
    imagen: handurielImg,
    heroes: ["handuriel"],
    enemies: [],
    companions: [],
    pets: [],
    roles: [],
    dungeonRoles: [],
    language: { en: '', es: '' },
    active: "on"
  },
  {
    id: "lord_of_wrath",
    imagen: iraImg,
    heroes: ["lord_of_wrath"],
    enemies: [],
    companions: [],
    pets: [],
    roles: [],
    dungeonRoles: [],
    language: { en: '', es: '' },
    active: "on"
  },
  {
    id: "monsters_pack_1",
    imagen: monstruos1Img,
    heroes: [],
    enemies: ["scout_of_darkness", "death_messenger", "demon_lord"],
    companions: [],
    pets: [],
    roles: [],
    dungeonRoles: [],
    language: { en: '', es: '' },
    active: "on"
  },
  {
    id: "war_loot",
    imagen: botinesImg,
    heroes: [
      "arkanos", "barak", "devron", "duncan", "flavian", "kellam",
      "pietro", "savran", "shadow", "sskar", "sun", "willow"
    ],
    enemies: ["shadow_mistress", "walking_horror", "bone_reaper", "commander_twins", "commander_thern"],
    companions: [],
    pets: ["wog"],
    roles: [],
    dungeonRoles: [],
    language: { en: '', es: '' },
    active: "on"
  },
  {
    id: "gencon",
    imagen: genconImg,
    heroes: [],
    enemies: [],
    companions: [],
    pets: [],
    roles: ['asistente'],
    dungeonRoles: [],
    language: { en: '', es: '' },
    active: "on"
  },
  {
    id: "dicetower",
    imagen: dicetowerImg,
    heroes: [],
    enemies: [],
    companions: [],
    pets: [],
    roles: ['lanza_dados'],
    dungeonRoles: [],
    language: { en: '', es: '' },
    active: "on"
  },
  {
    id: "apocalypse_adventures",
    imagen: apocalypseImg,
    heroes: [],
    enemies: [
      "dream_titan", "hellish_flayer", "faceless_conjurer", "shadow_witch",
      "skeleton_knight", "war_horsemen", "war_horsemen_final", "death_horsemen_final",
      "plague_horsemen", "plague_horsemen_final",
      "famine_horsemen", "famine_horsemen_final", "famine_horsemen_rematch",
      "hellscar_dunedancer", "umbral_condottieri", "mindless_reaver",
      "garothian_marksman", "garothian_revenant", "plague_carrier",
      "ravenous_stalker", "unstable_devourer", "ravenous_abomination",
      "sower_cultist", "scavenger_com", "commander_golem", "lovers",
      "hero_lorennor", "hero_uldannor", "black_prince", "fallen_maiden",
      "undead_king_com", "radoslaw_radek", "underworld_flayer", "grand_betrayer"
    ],
    companions: [],
    pets: [],
    roles: [],
    dungeonRoles: [],
    language: { en: '', es: '' },
    active: "on"
  },
  {
    id: "apocalypse_heroes_1",
    imagen: heroPackImg,
    heroes: ["mordred", "siff", "sahara", "gramosh", "diana", "azriel", "brigitte", "drixx"],
    enemies: [],
    companions: [],
    pets: ["neva", "hakkon"],
    roles: [],
    dungeonRoles: [],
    language: { en: '', es: '' },
    active: "on"
  },
  {
    id: "apocalypse_lorien",
    imagen: lorienImg,
    heroes: ["lorien"],
    enemies: [],
    companions: [],
    pets: [],
    roles: [],
    dungeonRoles: [],
    language: { en: '', es: '' },
    active: "on"
  },
  {
    id: "apocalypse_awakenings",
    imagen: awakeningsImg,
    heroes: ["vacrem", "andreas", "nyx", "catharina", "vacrem_guerrero", "andreas_clerigo", "nyx_asesino", "catharina_maga"],
    enemies: [
      "soul_harvester", "gorgon_hexer", "gremlin_horde", "gorgoness_witch",
      "grim_doctor", "fell_asteris", "nagian_hunter", "hellspawn_brute", "night_stalker"
    ],
    companions: [],
    pets: [],
    roles: ["sanador", "maton", "asesino", "embaucador", "guardian"],
    dungeonRoles: ["sanador", "maton", "asesino", "embaucador", "guardian"],
    language: { en: '', es: '' },
    active: "on"
  },
  {
    id: "apocalypse_sisters",
    imagen: sistersImg,
    heroes: [],
    enemies: ["fallen_sisters"],
    companions: [],
    pets: [],
    roles: [],
    dungeonRoles: [],
    language: { en: '', es: '' },
    active: "on"
  }
];

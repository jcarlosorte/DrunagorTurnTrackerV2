import lorelai from "@/assets/hero/hero-lorelai-mage.avif";
import elros from "@/assets/hero/hero-elros-assasin.avif";
import jaheen from "@/assets/hero/hero-jaheen-cleric.avif";
import maya from "@/assets/hero/hero-maya-ranger.avif";
import vorn from "@/assets/hero/hero-vorn-warrior.avif";
import drasek from "@/assets/hero/hero-drasek-paladin.avif";
import jade from "@/assets/hero/hero-jade-paladin.avif";
import katarina from "@/assets/hero/hero-katarina-barbarian.avif";
import tork from "@/assets/hero/hero-tork-barbarian.avif";
import handuriel from "@/assets/hero/hero-handuriel-ranger.avif";
import lord_of_wrath from "@/assets/hero/hero-lordwrath-shadowknight.avif";
import arkhanos from "@/assets/hero/hero-arkhanos-mage.avif";
import barak from "@/assets/hero/hero-barak-sorcerer.avif";
import devron from "@/assets/hero/hero-devron-shadowknight.avif";
import duncan from "@/assets/hero/hero-duncan-warrior.avif";
import flavian from "@/assets/hero/hero-flavian-bard.avif";
import kellam from "@/assets/hero/hero-kellam-bard.avif";
import pietro from "@/assets/hero/hero-pietro-cleric.avif";
import savran from "@/assets/hero/hero-savran-druid.avif";
import shadow from "@/assets/hero/hero-shadow-assasin.avif";
import sskar from "@/assets/hero/hero-sskar-sorcerer.avif";
import sun from "@/assets/hero/hero-sun-monk.avif";
import willow from "@/assets/hero/hero-willow-druid.avif";
import mordred from "@/assets/hero/hero-mordred-necromancer.avif";
import siff from "@/assets/hero/hero-siff-necromancer.avif";
import sahara from "@/assets/hero/hero-sahara-shaman.avif";
import garamond from "@/assets/hero/hero-gramosh-shaman.avif";
import diana from "@/assets/hero/hero-diana-swordmage.avif";
import azriel from "@/assets/hero/hero-azriel-swordmage.avif";
import brigitte from "@/assets/hero/hero-brihitte-warlord.avif";
import drixx from "@/assets/hero/hero-drixx-warlod.avif";
import lorien from "@/assets/hero/hero-lorien-mage.avif";
import vacrem from "@/assets/hero/hero-vacren-warlord.avif";
import andreas from "@/assets/hero/hero-andreas-necromancer.avif";
import nyx from "@/assets/hero/hero-nyx-swordmage.avif";
import catharina from "@/assets/hero/hero-catharina-shaman.avif";
import vacrem_guerrero from "@/assets/hero/hero-vacron-warrior.avif";
import andreas_clerigo from "@/assets/hero/hero-andreas-cleric-1.avif";
import nyx_asesino from "@/assets/hero/hero-nyx-assasin.avif";
import catharina_maga from "@/assets/hero/hero-catharina-mage.avif";
import { getHeroBaseCubes } from "@/data/heroCubes";

export const HEROES = [
  { id: "lorelai", expansionId: "base", baseLife: 10, baseMove: 2, type: "hero", profession: "Maga", image: lorelai },
  { id: "elros", expansionId: "base", baseLife: 10, baseMove: 2, type: "hero", profession: "Asesino", image: elros },
  { id: "jaheen", expansionId: "base", baseLife: 10, baseMove: 2, type: "hero", profession: "Clerigo", image: jaheen },
  { id: "maya", expansionId: "base", baseLife: 10, baseMove: 2, type: "hero", profession: "Arquera", image: maya },
  { id: "vorn", expansionId: "base", baseLife: 10, baseMove: 2, type: "hero", profession: "Guerrero", image: vorn },
  { id: "drasek", expansionId: "undead_dragon", baseLife: 10, baseMove: 2, type: "hero", profession: "Paladin", image: drasek },
  { id: "jade", expansionId: "undead_dragon", baseLife: 10, baseMove: 2, type: "hero", profession: "Paladina", image: jade },
  { id: "katarina", expansionId: "infernal_desert", baseLife: 10, baseMove: 2, type: "hero", profession: "Bárbara", image: katarina },
  { id: "tork", expansionId: "infernal_desert", baseLife: 10, baseMove: 2, type: "hero", profession: "Bárbaro", image: tork },
  { id: "handuriel", expansionId: "handuriel", baseLife: 10, baseMove: 2, type: "hero", profession: "Arquero", image: handuriel },
  { id: "lord-of-wrath", expansionId: "lord_of_wrath", baseLife: 10, baseMove: 2, type: "hero", profession: "Guerrero_Sombrio", image: lord_of_wrath },
  { id: "arkanos", expansionId: "war_loot", baseLife: 10, baseMove: 2, type: "hero", profession: "Mago", image: arkhanos },
  { id: "barak", expansionId: "war_loot", baseLife: 10, baseMove: 2, type: "hero", profession: "Hechicero", image: barak },
  { id: "devron", expansionId: "war_loot", baseLife: 10, baseMove: 2, type: "hero", profession: "Guerrero_Sombrio", image: devron },
  { id: "duncan", expansionId: "war_loot", baseLife: 10, baseMove: 2, type: "hero", profession: "Guerrero", image: duncan },
  { id: "flavian", expansionId: "war_loot", baseLife: 10, baseMove: 2, type: "hero", profession: "Bardo", image: flavian },
  { id: "kellam", expansionId: "war_loot", baseLife: 10, baseMove: 2, type: "hero", profession: "Bardo", image: kellam },
  { id: "pietro", expansionId: "war_loot", baseLife: 10, baseMove: 2, type: "hero", profession: "Clérigo", image: pietro },
  { id: "savran", expansionId: "war_loot", baseLife: 10, baseMove: 2, type: "hero", profession: "Druida", image: savran },
  { id: "shadow", expansionId: "war_loot", baseLife: 10, baseMove: 2, type: "hero", profession: "Asesino", image: shadow },
  { id: "sskar", expansionId: "war_loot", baseLife: 10, baseMove: 2, type: "hero", profession: "Hechicero", image: sskar },
  { id: "sun", expansionId: "war_loot", baseLife: 10, baseMove: 2, type: "hero", profession: "Monje", image: sun },
  { id: "willow", expansionId: "war_loot", baseLife: 10, baseMove: 2, type: "hero", profession: "Druida", image: willow },
  { id: "mordred", expansionId: "apocalypse_heroes_1", baseLife: 10, baseMove: 2, type: "hero", profession: "Necromante", image: mordred },
  { id: "siff", expansionId: "apocalypse_heroes_1", baseLife: 10, baseMove: 2, type: "hero", profession: "Necromante", image: siff },
  { id: "sahara", expansionId: "apocalypse_heroes_1", baseLife: 10, baseMove: 2, type: "hero", profession: "Chamana", image: sahara },
  { id: "gramosh", expansionId: "apocalypse_heroes_1", baseLife: 10, baseMove: 2, type: "hero", profession: "Chamán", image: garamond },
  { id: "diana", expansionId: "apocalypse_heroes_1", baseLife: 10, baseMove: 2, type: "hero", profession: "Maga_Espadachina", image: diana },
  { id: "azriel", expansionId: "apocalypse_heroes_1", baseLife: 10, baseMove: 2, type: "hero", profession: "Mago_Espadachin", image: azriel },
  { id: "brigitte", expansionId: "apocalypse_heroes_1", baseLife: 10, baseMove: 2, type: "hero", profession: "Adalid", image: brigitte },
  { id: "drixx", expansionId: "apocalypse_heroes_1", baseLife: 10, baseMove: 2, type: "hero", profession: "Adalid", image: drixx },
  { id: "lorien", expansionId: "apocalypse_lorien", baseLife: 10, baseMove: 2, type: "hero", profession: "Maga", image: lorien },
  { id: "vacrem", expansionId: "apocalypse_awakenings", baseLife: 10, baseMove: 2, type: "hero", profession: "Adalid", image: vacrem },
  { id: "andreas", expansionId: "apocalypse_awakenings", baseLife: 8, baseMove: 2, type: "hero", profession: "Necromante", image: andreas },
  { id: "nyx", expansionId: "apocalypse_awakenings", baseLife: 10, baseMove: 2, type: "hero", profession: "Mago_Espadachin", image: nyx },
  { id: "catharina", expansionId: "apocalypse_awakenings", baseLife: 10, baseMove: 2, type: "hero", profession: "Chamana", image: catharina },
  { id: "vacrem_guerrero", expansionId: "apocalypse_awakenings", baseLife: 12, baseMove: 2, type: "hero", profession: "Guerrero", image: vacrem_guerrero },
  { id: "andreas_clerigo", expansionId: "apocalypse_awakenings", baseLife: 10, baseMove: 2, type: "hero", profession: "Clérigo", image: andreas_clerigo },
  { id: "nyx_asesino", expansionId: "apocalypse_awakenings", baseLife: 10, baseMove: 2, type: "hero", profession: "Asesino", image: nyx_asesino },
  { id: "catharina_maga", expansionId: "apocalypse_awakenings", baseLife: 8, baseMove: 2, type: "hero", profession: "Maga", image: catharina_maga },
];

/**
 * Cubos de acción base: 5 por héroe (1 de cada color + 1 del color de su clase).
 * Se calcula aquí para no repetir el dato en cada entrada y poder ajustarlo en
 * un único sitio cuando lleguen los valores definitivos.
 */
HEROES.forEach((hero) => {
  if (!hero.cubos) hero.cubos = getHeroBaseCubes(hero);
});

export { getHeroBaseCubes, getClassCubeColor, CUBE_COLORS } from '@/data/heroCubes';

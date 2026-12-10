// Consecuencias (Outcomes) compartidas por todo el grupo.
// Son un registro de historia: no tienen efecto mecánico en la ficha.

import { APOCALIPSIS_CONSECUENCIAS } from './consecuenciasApocalipsis';

export const CONSECUENCIAS = [
  {
    id: 'humillacion',
    name: { es: 'Humillación', en: 'Humbled' },
    campaign: 'core',
  },
  {
    id: 'inquebrantable',
    name: { es: 'Inquebrantable', en: 'Unbroken' },
    campaign: 'core',
  },
  {
    id: 'maldicion_del_guardian',
    name: { es: 'Maldición del guardián', en: 'Guardian’s Curse' },
    campaign: 'core',
  },
  {
    id: 'sembrando_vientos',
    name: { es: 'Sembrando vientos', en: 'Sowing Winds' },
    campaign: 'core',
  },
  {
    id: 'inflexible',
    name: { es: 'Inflexible', en: 'Adamant' },
    campaign: 'core',
  },
  {
    id: 'acto_repulsivo',
    name: { es: 'Un acto repulsivo', en: 'A Hideous Act' },
    campaign: 'core',
  },
  {
    id: 'trabajo_de_mensajero',
    name: { es: 'Trabajo de mensajero', en: 'A Courier’s Job' },
    campaign: 'core',
  },
  {
    id: 'rompemaldiciones',
    name: { es: 'Rompemaldiciones', en: 'Cursebreaker' },
    campaign: 'core',
  },
  {
    id: 'peticion_de_un_enamorado',
    name: { es: 'La petición de un enamorado', en: 'A Lover’s Request' },
    campaign: 'core',
  },
  {
    id: 'cuentacuentos',
    name: { es: 'Cuentacuentos', en: 'Storyteller' },
    campaign: 'core',
  },
  {
    id: 'heroe_corrupto',
    name: { es: 'Héroe corrupto', en: 'Corrupted Hero' },
    specialName: { es: 'Héroe Corrupto', en: 'Corrupted Hero' },
    campaign: 'core',
    special: true,
  },
  {
    id: 'relevo',
    name: { es: 'Relevo', en: 'Gentle Dismiss' },
    campaign: 'core',
  },
  {
    id: 'romperreliquias',
    name: { es: 'Romperreliquias', en: 'Relic Breaker' },
    campaign: 'core',
  },
  {
    id: 'amantes_reunidos',
    name: { es: 'Amantes reunidos', en: 'Lovebirds Reunited' },
    campaign: 'core',
  },
  {
    id: 'duo_dinamico',
    name: { es: 'Dúo Dinámico', en: 'Dynamic Duo' },
    campaign: 'core',
  },
  // Despertar (Awakenings)
  {
    id: 'recuento_de_gatitos',
    name: { es: 'Recuento de Gatitos', en: 'Counting Kittens' },
    campaign: 'awakenings',
    expansionId: 'apocalypse_awakenings',
  },
  {
    id: 'al_completo',
    name: { es: 'Al completo', en: 'Full House' },
    campaign: 'awakenings',
    expansionId: 'apocalypse_awakenings',
  },
  {
    id: 'recompensa_prometida',
    name: { es: 'Recompensa prometida', en: 'Promised Reward' },
    campaign: 'awakenings',
    expansionId: 'apocalypse_awakenings',
  },
  {
    id: 'libro_antiguo',
    name: { es: 'Libro antiguo', en: 'Ancient Book' },
    campaign: 'awakenings',
    expansionId: 'apocalypse_awakenings',
  },
  {
    id: 'diario_de_minerva',
    name: { es: 'Diario de Minerva', en: "Minerva's Diary" },
    campaign: 'awakenings',
    expansionId: 'apocalypse_awakenings',
  },
  {
    id: 'despedida',
    name: { es: 'Despedida', en: 'Farewell' },
    campaign: 'awakenings',
    expansionId: 'apocalypse_awakenings',
  },
  {
    id: 'destino_del_defensor',
    name: { es: 'Destino del Defensor', en: "Defender's Fate" },
    campaign: 'awakenings',
    expansionId: 'apocalypse_awakenings',
  },
  {
    id: 'reunidos',
    name: { es: 'Reunidos', en: 'Reunited' },
    campaign: 'awakenings',
    expansionId: 'apocalypse_awakenings',
  },
  {
    id: 'reto_o_trato',
    name: { es: 'Reto o trato', en: 'Threats or Treats' },
    campaign: 'awakenings',
    expansionId: 'apocalypse_awakenings',
  },
  {
    id: 'companero_de_juergas',
    name: { es: 'Compañero de juergas', en: 'Drinking Pal' },
    campaign: 'awakenings',
    expansionId: 'apocalypse_awakenings',
  },
  {
    id: 'espectador',
    name: { es: 'Espectador', en: 'Watcher' },
    campaign: 'awakenings',
    expansionId: 'apocalypse_awakenings',
  },
  {
    id: 'altruista',
    name: { es: 'Altruista', en: 'Selfless' },
    campaign: 'awakenings',
    expansionId: 'apocalypse_awakenings',
  },
  {
    id: 'egoista',
    name: { es: 'Egoísta', en: 'Selfish' },
    campaign: 'awakenings',
    expansionId: 'apocalypse_awakenings',
  },
  {
    id: 'desenredado',
    name: { es: 'Desenredado', en: 'Untangled' },
    campaign: 'awakenings',
    expansionId: 'apocalypse_awakenings',
  },
];

export default [...CONSECUENCIAS, ...APOCALIPSIS_CONSECUENCIAS];

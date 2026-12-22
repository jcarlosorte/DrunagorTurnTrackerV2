// Auras pasivas de los enemigos jefes.
//
// A diferencia de las auras de héroe (que el jugador elige y gestiona),
// estas auras son definiciones estáticas del enemigo que se muestran
// encima del track con su descripción.
export const ENEMY_AURAS = [
  {
    id: 'aura_enfermiza',
    name: { es: 'Aura Enfermiza', en: 'Sickly Aura' },
    campaign: 'apocalypse',
    expansionId: 'apocalypse_adventures',
    description: {
      es: 'Los demás Personajes pierden la Inmunidad a VENENO sin importar el origen de esta.',
      en: 'Other Characters lose Immunity to Poison regardless of its origin.',
    },
  },
  {
    id: 'aura_imponente',
    name: { es: 'Aura Imponente', en: 'Imposing Aura' },
    campaign: 'apocalypse',
    expansionId: 'apocalypse_adventures',
    description: {
      es: 'Cada vez que un Héroe realice una Acción de Recobrar, ACTIVA al Esbirro más Fuerte (el que tenga más salud), si hay Esbirros en juego. Si 2 Esbirros empatan, el Líder del Grupo decide cuál se Activará.',
      en: 'Every time a Hero performs a Recover action, ACTIVATE the Strongest Minion (the one with the most health), if there are Minions in play. If 2 Minions tie, the party Leader decides which one is activated.',
    },
  },
  {
    id: 'aura_debilitada',
    name: { es: 'Aura Debilitada', en: 'Debilitating Aura' },
    campaign: 'apocalypse',
    expansionId: 'apocalypse_adventures',
    description: {
      es: 'Cada vez que un héroe realice una acción de recobrar, manifiesta 1 runa. Ese héroe genera la loseta de oscuridad revelada como si él fuese el punto de generación. Consulta la página 38 del libro de reglas e interacciones para más detalles.',
      en: 'Every time a Hero performs a Recover action, manifest 1 Rune. That Hero generates the revealed Darkness tile as if they were the generation point. See page 38 of the Rules and Interactions book for more details.',
    },
  },
];

const ENEMY_AURAS_BY_ID = new Map(ENEMY_AURAS.map((aura) => [aura.id, aura]));

export const getEnemyAura = (id) => ENEMY_AURAS_BY_ID.get(id) || null;

export const getEnemyAuraName = (id, language = 'es') => {
  const aura = ENEMY_AURAS_BY_ID.get(id);
  if (!aura) return id;
  return aura.name[language] || aura.name.es || id;
};

export const getEnemyAuraDescription = (id, language = 'es') => {
  const aura = ENEMY_AURAS_BY_ID.get(id);
  if (!aura?.description) return '';
  return aura.description[language] || aura.description.es || '';
};

export const getEnemyAurasForCampaign = (campaign = 'core', expansionIds = []) => (
  ENEMY_AURAS.filter((aura) => (
    aura.campaign === (campaign || 'core')
    && (!aura.expansionId || expansionIds.includes(aura.expansionId))
  ))
);

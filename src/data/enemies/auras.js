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

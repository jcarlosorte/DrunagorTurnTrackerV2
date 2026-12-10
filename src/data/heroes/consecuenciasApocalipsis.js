const apocalypse = (consecuencia) => ({
  ...consecuencia,
  campaign: 'apocalypse',
  expansionId: 'apocalypse_adventures',
});

const shared = (id, nameEs, nameEn, effectEs = null, effectEn = null) => apocalypse({
  id,
  name: { es: nameEs, en: nameEn },
  group: 'shared',
  eligibility: 'any',
  visibility: 'party',
  scope: 'party',
  effect: effectEs ? { es: effectEs, en: effectEn } : null,
});

const leader = (id, nameEs, nameEn, effectEs = null, effectEn = null) => apocalypse({
  id,
  name: { es: nameEs, en: nameEn },
  group: 'leader-private',
  eligibility: 'leader',
  visibility: 'owner',
  scope: 'self',
  effect: effectEs ? { es: effectEs, en: effectEn } : null,
});

const hero = (id, nameEs, nameEn, effectEs = null, effectEn = null) => apocalypse({
  id,
  name: { es: nameEs, en: nameEn },
  group: 'hero-private',
  eligibility: 'any',
  visibility: 'owner',
  scope: 'self',
  effect: effectEs ? { es: effectEs, en: effectEn } : null,
});

export const APOCALIPSIS_CONSECUENCIAS = [
  shared('suenos_rotos', 'Sueños Rotos', 'Shattered Dreams'),
  shared('traicion_del_duque', 'La Traición del Duque', "The Duke's Betrayal"),
  shared('redencion_de_luccanor', 'Redención de Luccanor', "Luccanor's Redemption"),
  shared('sin_sufrimiento', 'Sin Sufrimiento', 'Misery Ended'),
  shared('justicia_callejera', 'Justicia Callejera', 'Mob Justice'),
  shared('ultimos_invitados', 'Últimos Invitados', 'Late Guests'),
  shared('destino_de_la_chica', 'Destino de la Chica', "Gal's Fate"),
  shared('aliada_avernal', 'Aliada Avernal', 'Hellscarian Ally'),
  shared('aliado_umbraliano', 'Aliado Umbraliano', 'Umbralian Ally'),
  shared('escarmentado', 'Escarmentado', 'Humbled'),
  shared('invicto', 'Invicto', 'Unbroken'),
  shared('pata_herida', 'Pata Herida', 'Wounded Paw'),
  shared('ojo_herido', 'Ojo Herido', 'Wounded Eye'),
  shared('abatido', 'Abatido', 'Broken'),
  shared('triunfante', 'Triunfante', 'Triumphant'),
  shared('enemiga_avernal', 'Enemiga Avernal', 'Hellscarian Enemy'),
  shared('enemigo_umbraliano', 'Enemigo Umbraliano', 'Umbralian Enemy'),
  shared('viaje_del_heroe', 'Viaje del Héroe', "Hero's Journey"),
  shared(
    'honrado',
    'Honrado',
    'Truthful',
    'Mientras esté anotada, los Héroes infligen Ataque con Armas y tienen éxito en los retos de Habilidad cada vez que saquen 1 al lanzar el dado d20. Cada Héroe que tenga una Capacidad de Clase que cambie el resultado 1 a infligir Ataque con Armas también obtiene un Crítico con estos ataques.',
    'As long as your party has it, Heroes hit with Weapon Attack and succeed on Skill Challenges whenever they roll 1 on the d20. Each Hero that also has a Class Ability that turns their natural 1 rolls into Weapon Attack hits also scores a Critical Hit on these attacks.',
  ),
  shared(
    'impostor',
    'Impostor',
    'Impostor',
    'Mientras esté anotada, cada vez que un Héroe sea noqueado, también recibe 1 cubo de Maldición. Este efecto ignora cualquier inmunidad que pueda tener.',
    'As long as your party has it (Outcomes are removed only when instructed), whenever a Hero is Knocked Out, they also receive 1 Curse Cube. This Curse effect pierces any kind of immunity your Hero might have.',
  ),
  shared('buenos_amigos', 'Buenos Amigos', 'Exquisite Friends'),
  shared('un_buen_trato', 'Un Buen Trato', 'A Good Deal'),
  shared('viva', '¡Viva!', 'Long Live!'),
  shared('conde_de_rionegro', 'El Conde de Rionegro', 'The Earl of Blackriver'),
  shared('vinculos_fuertes', 'Vínculos Fuertes', 'Strong Bonds'),
  shared('sin_cuartel', 'Sin Cuartel', 'No Quarter Given'),
  shared('viaje_asegurado', 'Viaje Asegurado', 'Insured Trip'),
  shared('viaje_incierto', 'Viaje Incierto', 'Uncertain Journey'),
  shared('suministros_escasos', 'Suministros Escasos', 'Scarce Provisions'),
  shared('hermosa_mentira', 'Hermosa Mentira', 'Beautiful Lie'),
  shared('consejo_de_amigos', 'Consejo de Amigos', 'Friendly Advice'),
  leader(
    'herida_profunda',
    'Herida Profunda',
    'Deep Wound',
    'Mientras esté anotada, la cantidad de cubos de Trauma que puedes tener se reduce en 1.',
    'As long as they have it, they can hold one less Trauma Cube.',
  ),
  hero(
    'mordido',
    'Mordido',
    'Bitten',
    'Mientras esté anotada, cada vez que realices una acción de Recobrar, sufres ATURDIMIENTO. Este ATURDIMIENTO ignora cualquier tipo de inmunidad, ya que representa lo difícil que te resulta realizar acciones tras haber recibido una herida grave y no un trastorno mental a causa de un trauma físico.',
    'As long as you have it (Outcomes remain until the end of the Campaign) whenever you take a Recall Action, you suffer STUN. This STUN pierces any kind of immunity you have, since it represents your difficulty in handling your actions after sustaining such a serious injury and not a mental disorder due to physical trauma.',
  ),
];

export default APOCALIPSIS_CONSECUENCIAS;

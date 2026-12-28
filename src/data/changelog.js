/**
 * Registro de los cambios importantes de la aplicación, en español e inglés.
 *
 * Se muestran en el modal «Registro de cambios» del pie de la portada. Las
 * entradas se ordenan de la versión más reciente a la más antigua. Solo se
 * incluyen hitos relevantes para quien usa la aplicación, no ajustes menores.
 */
export const CHANGELOG_ENTRIES = [
  {
    version: '1.1.0',
    title: {
      es: 'Monstruos Distraídos, Mazo de Monstruos Polimorfos y Hilo de Vida Compartido',
      en: 'Unaware Monsters, Polymorph Monster Deck and Shared Lifeline',
    },
    groups: [
      {
        heading: {
          es: 'Monstruos Distraídos',
          en: 'Unaware Monsters',
        },
        items: [
          {
            es: 'Nueva mecánica de Apocalipsis con panel propio y un icono de dos caras, Distraído y Alerta, que se puede cambiar pulsando el icono o el botón del panel. Cada tarjeta de enemigo indica su cara actual.',
            en: 'New Apocalypse mechanic with its own panel and a two-sided icon, Unaware and Aware, which can be switched by clicking the icon or the panel button. Every enemy card shows its current face.',
          },
          {
            es: 'En Distraído los enemigos ocultan sus capacidades especiales y muestran el botón para robar una carta de comportamiento del mazo de Monstruos Polimorfos. En Alerta recuperan su ficha habitual. Si no queda ningún enemigo en el track, la mecánica vuelve automáticamente a Distraído.',
            en: 'While Unaware, enemies hide their special abilities and show a button to draw a behavior card from the Polymorph Monster Deck. While Aware, their usual card returns. If no enemies remain on the track, the mechanic automatically returns to Unaware.',
          },
          {
            es: 'Incluye la opción Abatir, desactivada por defecto, con su explicación completa disponible desde un icono de información para eliminar Monstruos Distraídos y resolver el Comportamiento Errático de los monstruos cercanos.',
            en: 'Includes the optional Take Down toggle, disabled by default, with its full explanation available from an information icon for slaying Unaware Monsters and resolving the Erratic Behavior of nearby monsters.',
          },
          {
            es: 'En Distraído, las cartas de ataque de los comandantes presentes en el track se ocultan y se revelan robando una carta del mazo de Comportamiento Errático; las cartas de jefe no se ven afectadas. La Incursión Atroz no se activa en Distraído: salta su turno sin voltearse y en Alerta se juega con normalidad. Al invocar un jefe, la mecánica pasa automáticamente a Alerta.',
            en: 'While Unaware, attack cards of commanders on the track are hidden and can be revealed by drawing from the Erratic Behavior deck; boss cards are unaffected. Dreadful Raid does not activate while Unaware: its turn is skipped without flipping, and while Aware it resolves normally. Summoning a boss automatically switches the mechanic to Aware.',
          },
        ],
      },
      {
        heading: {
          es: 'Mazo de Monstruos Polimorfos',
          en: 'Polymorph Monster Deck',
        },
        items: [
          {
            es: 'Mazo de ocho cartas de comportamiento con barajado automático al agotarse. Se puede activar como mecánica independiente desde Eventos y, si coincide con Monstruos Distraídos, ambas comparten el mismo mazo.',
            en: 'An eight-card behavior deck that automatically reshuffles when exhausted. It can be enabled as a standalone mechanic from Events and shares the same deck when Monstruos Distraídos is also active.',
          },
        ],
      },
      {
        heading: {
          es: 'Hilo de Vida Compartido',
          en: 'Shared Lifeline',
        },
        items: [
          {
            es: 'Nueva pasiva sobre el track: al activarla se marcan los monstruos con Vida presentes en ese momento; las cartas especiales sin Vida y los héroes caídos quedan fuera. Los marcados no son derrotados al bajar a 0 de Vida, tampoco al llegar su turno, hasta que todos los marcados presentes llegan a 0. Entonces se eliminan todos a la vez. Al desactivarla vuelven las reglas normales.',
            en: 'New passive shown above the track: activating it marks the monsters with Health present at that moment; special cards without Health and fallen heroes are excluded. Marked enemies are not defeated at 0 Health, including when their turn arrives, until all marked enemies present reach 0. They are then all defeated together. Deactivating it restores the normal rules.',
          },
        ],
      },
      {
        heading: {
          es: 'Hermanos Lorennor y Uldannor',
          en: 'Lorennor and Uldannor Brothers',
        },
        items: [
          {
            es: 'Los comandantes de escenario Héroe Lorennor y Héroe Uldannor se invocan juntos con un único valor de PC. Comparten una sola baraja de ataque: las cartas de la mitad superior pertenecen a Lorennor y las de la inferior a Uldannor, de modo que las consecuencias y efectos de cada carta se aplican al Hermano de esa mitad. Si uno ya está en el track, no se vuelven a añadir.',
            en: 'The scenario commanders Hero Lorennor and Hero Uldannor are summoned together with a single PC value. They share one attack deck: cards on the upper half belong to Lorennor and those on the lower half to Uldannor, so the consequences and effects of each card apply to the brother on that side. If either is already on the track, they are not added again.',
          },
          {
            es: 'Al invocarlos se activa automáticamente el Hilo de Vida Compartido y ambos quedan marcados; si la mecánica ya está activa, se añaden a los marcados existentes sin sustituirlos.',
            en: 'Summoning them automatically activates Shared Lifeline and marks both; if the mechanic is already active, they are added to the existing marked enemies without replacing them.',
          },
        ],
      },
      {
        heading: {
          es: 'Jinete del Hambre',
          en: 'Famine Horseman',
        },
        items: [
          {
            es: 'Las variantes del Jinete del Hambre muestran el aura Aura Debilitada en el panel de auras del jefe, con un botón Manifestar para manifestar 1 runa; además, cada vez que un héroe Recobra, el aura manifiesta 1 runa y avisa en el track.',
            en: 'The Famine Horseman variants show the Debilitating Aura in the boss auras panel, with a Manifest button to manifest 1 Rune; in addition, whenever a hero Recovers, the aura manifests 1 Rune and a notice appears on the track.',
          },
          {
            es: 'El Jinete del Hambre - Herido muestra un panel para contar las maniobras evasivas del grupo durante el encuentro mientras esté en juego; el contador se guarda con la partida. La pregunta sobre el estado compartido Ventaja solo aparece al activar la escena Una Sorpresa Arruinada del capítulo 10.',
            en: 'The Famine Horsemen - Injured shows a panel counting the group evasive maneuvers during the encounter while it is in play; the counter is saved with the game. The question about the shared Head Start status appears only when activating the A Spoiled Surprise scene of Chapter 10.',
          },
          {
            es: 'Su mazo de cinco cartas (Subyugación, Mal de Ojo, Carga Torrencial, Golpe Demoledor y Matar de Hambre) usa la ilustración del Jinete del Hambre como fondo en el track, resalta las palabras clave, calcula las X según las runas y reutiliza Absorber Nodo en Subyugación y Carga Torrencial; Matar de Hambre resuelve las condiciones del jefe y permite indicar las Fichas de Recurso descartadas a Alcance 1 para ganar 2 de Salud por ficha.',
            en: 'Its five-card deck (Subjugation, Evil Eye, Torrential Charge, Crushing Blow and Starve to Death) uses the Famine Horseman artwork as the card background on the track, highlights keywords, calculates X from the runes and reuses Absorb Node on Subjugation and Torrential Charge; Starve to Death resolves the boss conditions and lets you report the Resource Tokens discarded at Range 1 to gain 2 Health per token.',
          },
        ],
      },
      {
        heading: {
          es: 'Acto 3: Hambre',
          en: 'Act 3: Famine',
        },
        items: [
          {
            es: 'Se añade el Acto 3: Hambre con los capítulos 10 «Sorpresa Arruinada», 11 «La Fortaleza Hambrienta» y 12 «La Liberación de Rionegro», incluidas las escenas especiales Una Sorpresa Arruinada, El Ascenso Final, Un Giro de los Acontecimientos, Tragarse el Orgullo y Los Últimos en Pie. El capítulo 10 activa Monstruos Distraídos, el 11 la runa Ola Devoradora y el 12 la runa Guarida del Hambre y el enfrentamiento contra el Jinete del Hambre - Encuentro Final.',
            en: 'Act 3: Famine is added with Chapters 10 “Spoiled Surprise”, 11 “The Hungry Fortress” and 12 “Blackriver’s Liberation”, including the special scenes A Spoiled Surprise, The Final Ascent, Plot Twist, Swallowed Pride and The Last Stand. Chapter 10 activates Unaware Monsters, Chapter 11 the Consuming Tide rune, and Chapter 12 the Famine’s Den rune and the encounter against the Famine Horsemen - Final Encounter.',
          },
          {
            es: 'La escena de la Sorpresa Arruinada pregunta por cada enemigo y cada Nodo de Oscuridad activo si se retiran, devuelve al track las runas restantes y añade al Jinete del Hambre - Herido conservando el medidor. El Acontecimiento del capítulo 12 hace sufrir 15 de daño por Héroe al Jinete del Hambre - Encuentro Final y le aplica HEMORRAGIA 4 permanente.',
            en: 'The Spoiled Surprise scene asks whether each enemy and each active Darkness Node is removed, returns remaining runes to the track and adds the Famine Horsemen - Injured while preserving the meter. The Chapter 12 event makes the Famine Horsemen - Final Encounter suffer 15 damage per Hero and applies permanent BLEED 4.',
          },
        ],
      },
      {
        heading: {
          es: 'Turnos adicionales y carrusel',
          en: 'Extra Turns and Carousel',
        },
        items: [
          {
            es: 'La ficha ampliada de un enemigo incorpora el botón «Añadir Activación» para encolar una activación adicional de ese monstruo, como las de la carta Aceleración. Cada pulsación añade una activación al final de la cola y la ficha permanece abierta.',
            en: 'The expanded enemy sheet includes an “Add Activation” button to queue an extra activation for that monster, like those of the Acceleration card. Each click adds an activation to the end of the queue and the sheet stays open.',
          },
          {
            es: 'El carrusel inferior permite elegir cuántos turnos futuros se muestran (3 por defecto, de 3 a 8), se amplía automáticamente cuando hay turnos adicionales en cola y los marca como «Adicional», respetando el orden en que se añadieron.',
            en: 'The bottom carousel lets you choose how many future turns are shown (3 by default, from 3 to 8), expands automatically when extra turns are queued and marks them as “Additional”, preserving the order in which they were added.',
          },
        ],
      },
      {
        heading: {
          es: 'Capítulos secuenciales y menú de escenas',
          en: 'Sequential chapters and scene menu',
        },
        items: [
          {
            es: 'Los capítulos 5, 11, 12 y 13 del juego base y el capítulo 2 de La Ruina de Luccanor aplican ahora las reglas de capítulo secuencial: preguntan por la distribución de runas y preparan la aventura secuencial.',
            en: 'Chapters 5, 11, 12 and 13 of the base game and Chapter 2 of La Ruina de Luccanor now apply the sequential chapter rules: they ask about the rune distribution and prepare the sequential adventure.',
          },
          {
            es: 'El capítulo no secuencial inmediatamente anterior al inicio de una sucesión secuencial muestra el sello rojo con un halo dorado y una explicación que indica que el siguiente capítulo inicia la sucesión. Las escenas hijas del menú Capítulos usan un tono de color más claro que su capítulo.',
            en: 'The non-sequential chapter immediately before the start of a sequential succession shows the red seal with a golden halo and a tooltip explaining that the following chapter starts the succession. Nested cutscenes in the Chapters menu use a lighter color tone than their chapter.',
          },
        ],
      },
      {
        heading: {
          es: 'Correcciones',
          en: 'Fixes',
        },
        items: [
          {
            es: 'El primer turno adicional de un monstruo ya no termina al comenzar: los efectos de inicio de turno no devuelven el turno actual al héroe o entidad anterior. El turno adicional permanece hasta que se pulsa Siguiente Turno.',
            en: 'A monster’s first extra turn no longer ends as soon as it begins: start-of-turn effects no longer switch the current turn back to the previous hero or entity. The extra turn remains until Next Turn is pressed.',
          },
          {
            es: 'Las inmunidades ganadas con cartas de ataque con capacidad PASIVA, como la inmunidad a Quemadura de Infierno, se muestran ahora también en la carta del track y en el banner del jefe.',
            en: 'Immunities gained from attack cards with a PASSIVE ability, such as immunity to Burn from Inferno, are now also shown on the track card and in the boss banner.',
          },
          {
            es: 'Las cartas de runa añadidas desde escenas y capítulos se voltean entre sus caras A y B; los enemigos aleatorios de un capítulo respetan las expansiones y los comportamientos elegidos en el menú de enemigos aleatorios; el anillo de color coincide entre el track y la ficha ampliada; y el historial numera las invocaciones aleatorias por color (N1, G1) en lugar de usar un contador global.',
            en: 'Rune cards added from scenes and chapters flip between faces A and B; chapter random enemies respect the expansions and behaviors selected in the random enemies menu; the ring color matches between the track and the expanded enemy sheet; and the history numbers random summons per color (N1, G1) instead of using a global counter.',
          },
          {
            es: 'La ficha ampliada del enemigo usa fondo oscuro y textos con contraste, también en los enemigos de facción clara; las tarjetas del track muestran el comportamiento debajo del nombre con una tipografía sencilla y más pequeña, conservan en blanco el nombre de los enemigos blancos y presentan una barra de vida más alta con un número más grande y legible; y las selecciones de expansiones y versiones del menú de enemigos aleatorios se conservan entre partidas respetando los enemigos configurados en la partida.',
            en: 'The expanded enemy sheet uses a dark background and high-contrast text, including for light-faction enemies; track cards show the behavior below the name in simple, smaller type, keep white the names of white enemies, and feature a taller health bar with a larger, clearer health number; and the expansion and behavior selections in the random enemy menu persist between games while respecting the enemies configured for the game.',
          },
          {
            es: 'El historial de las escenas muestra el nombre del enemigo invocado sobre el color de fondo de su anillo en lugar de «orden N»; la insignia por color (N1, G1) se mantiene en las invocaciones aleatorias.',
            en: 'The scene history shows the summoned enemy’s name on the background color of its ring instead of “order N”; the per-color badge (N1, G1) is preserved for random summons.',
          },
          {
            es: 'Las invocaciones de enemigos fijos de las escenas muestran en el historial una insignia de color con solo el número, un icono por tipo de enemigo seguido de su contador, con un icono y un color distintivos para cada tipo (y un icono genérico para los tipos sin icono propio), además del nombre del enemigo sobre el color de fondo de su anillo; las invocaciones aleatorias conservan la insignia por color (N1, G1) y el nombre.',
            en: 'Fixed enemy summons from scenes now show in the history a per-color badge with only the number, a per-enemy-type icon followed by its counter, with a distinctive icon and color for each type (and a generic icon for types without a dedicated one), in addition to the enemy’s name on the background color of its ring; random summons keep their per-color badge (N1, G1) and name.',
          },
          {
            es: 'Todas las cartas del track usan texto interior blanco, también en los enemigos de escenario, comandantes, esbirros y blancos; un sombreado oscuro mejora la lectura sobre fondos claros.',
            en: 'All track cards use white inner text, including scenario, commander, minion and white enemies; a dark shadow improves readability on light backgrounds.',
          },
          {
            es: 'La barra superior de menús se puede desplazar horizontalmente en pantallas estrechas, de modo que todos los botones (incluido el último) quedan accesibles sin quedar tapados por el botón del menú de juego.',
            en: 'The top menu bar can be scrolled horizontally on narrow screens, so all buttons (including the last one) remain reachable without being covered by the game menu button.',
          },
          {
            es: 'La pregunta sobre si el grupo tiene anotado el estado «Ventaja» del Jinete del Hambre solo aparece al activar la escena Una Sorpresa Arruinada del capítulo 10, que es la que añade al Jinete del Hambre - Herido; al invocar a ese monstruo por otras vías ya no se pregunta. El panel de maniobras evasivas se muestra solo con el Jinete del Hambre - Herido en juego, aunque no conste Ventaja.',
            en: 'The question about whether the group has the “Head Start” status recorded for the Famine Horsemen now appears only when activating the A Spoiled Surprise scene of Chapter 10, the one that adds the Famine Horsemen - Injured; summoning that monster in other ways no longer asks. The evasive maneuvers panel appears only while the Famine Horsemen - Injured is in play, even if Head Start is not recorded.',
          },
          {
            es: 'El jefe Jinete del Hambre - Encuentro Inicial pasa a llamarse Jinete del Hambre - Herido. En inglés, las cartas de runa Ola Devoradora, Caída del Dominio, Corriente, Guarida de la Guerrera y Guarida del Hambre se llaman Consuming Tide, Fell Dominance, Flowing, Warrior’s Den y Famine\'s Den, respectivamente.',
            en: 'Rune card English names are updated: Devouring Wave → Consuming Tide, Fall of the Dominion → Fell Dominance, Current → Flowing, Den of the Warrior → Warrior’s Den and Den of Hunger → Famine\'s Den; the Famine Horsemen - Initial Encounter boss is now Famine Horsemen - Injured.',
          },
          {
            es: 'El contador de daño de la Guarida del Hambre (cara B) se suma a la X de las cartas de ataque del Jinete del Hambre en el track, excepto en Matar de Hambre, que queda exenta; las cartas afectadas muestran una insignia informativa con el bonificador. Los datos del jefe de las cartas de ataque, incluido el fondo, se conservan al recargar la partida.',
            en: 'The damage bonus counter from Famine\'s Den (side B) is added to X on the Famine Horseman attack cards on the track, except Starve to Death, which is exempt; affected cards show an informative badge with the bonus. Boss metadata on attack cards, including their artwork background, is preserved after reloading the game.',
          },
        ],
      },
      {
        heading: {
          es: 'Versión y registro de cambios',
          en: 'Version and changelog',
        },
        items: [
          {
            es: 'El pie de la portada muestra la versión y el commit actuales y abre este registro de cambios, bilingüe, con los hitos más importantes desde el origen de la aplicación.',
            en: 'The home page footer now shows the current version and commit and opens this bilingual changelog with the most important milestones since the beginning of the application.',
          },
        ],
      },
    ],
  },
  {
    version: '1.0.0',
    title: {
      es: 'Base del control de turnos',
      en: 'Turn tracker foundation',
    },
    groups: [
      {
        heading: {
          es: 'Tablero y partida',
          en: 'Board and session',
        },
        items: [
          {
            es: 'Tablero de iniciativa con vista de tablero o lista, zoom, ajuste al ancho, modo presentación y densidad de cartas. Turnos de héroes, enemigos y runas con ronda, cronómetro, acciones Siguiente/Deshacer y carrusel de turnos.',
            en: 'Initiative board with board and list views, zoom, fit-to-width, presentation mode and configurable card density. Hero, enemy and rune turns with round, timer, Next/Undo actions and a turn carousel.',
          },
          {
            es: 'Historial de eventos y tiempo por héroe, guardado local-first de partidas, exportación e importación de JSON y reinicio total de la partida.',
            en: 'Event history and per-hero time, local-first session saving, JSON export/import and full session reset.',
          },
        ],
      },
      {
        heading: {
          es: 'Héroes, runas y estados',
          en: 'Heroes, runes and statuses',
        },
        items: [
          {
            es: 'Gestión de héroes, clases, cubos de acción de trauma y maldición, bolsa de runas, estados alterados, auras, consecuencias compartidas, compañeros y aliados.',
            en: 'Heroes, classes, action, trauma and curse cubes, rune bag, statuses, auras, shared consequences, companions and allies.',
          },
          {
            es: 'Consecuencias del grupo, medidores de campaña, habilidades de héroe y seguimiento de recursos durante la partida.',
            en: 'Party consequences, campaign meters, hero abilities and resource tracking during play.',
          },
        ],
      },
      {
        heading: {
          es: 'Enemigos y combate',
          en: 'Enemies and combat',
        },
        items: [
          {
            es: 'Alta aleatoria y manual de enemigos con filtros por campaña, color y expansión; jefes, comandantes, esbirros, monstruos de escenario y variantes; inmunidades, estados, auras pasivas y ficha ampliada con estadísticas.',
            en: 'Random and manual enemy placement with filters by campaign, color and expansion; bosses, commanders, minions, scenario monsters and variants; immunities, statuses, passive auras and an expanded stats card.',
          },
          {
            es: 'Mazos de ataque de comandantes y jefes, vida con botones de ±10 en jefes, medidor de iniciativa de enemigos y gestión de cartas de comandante.',
            en: 'Commander and boss attack decks, ±10 health buttons on bosses, enemy initiative meter and commander card management.',
          },
        ],
      },
      {
        heading: {
          es: 'Campañas, escenas y mecánicas especiales',
          en: 'Campaigns, scenes and special mechanics',
        },
        items: [
          {
            es: 'Contenido de las expansiones y campañas, escenas organizadas por actos y capítulos secuenciales, con invocación de enemigos y limpieza entre escenas.',
            en: 'Expansion and campaign content, scenes organized by acts and sequential chapters, with enemy summoning and cleanup between scenes.',
          },
          {
            es: 'Mecánicas especiales de Apocalipsis y Despertar: Nube Letal, La Muerte se Acerca, La Oscuridad se Extiende, Incursión Atroz, Batalla por Gil Garoth, Llamada a las Armas, Jinete de la Guerra Final, Jinete de la Peste, Jinete de la Guerra, Bloqueo, Puerta con Rejas y fichas de mecánica especial.',
            en: 'Apocalypse and Awakening special mechanics: Lethal Cloud, Death Approaches, Darkness Spreads, Atrocious Incursion, Battle for Gil Garoth, Call to Arms, Final War Rider, Pestilence Rider, War Rider, Blockade, Barred Door and special mechanic sheets.',
          },
          {
            es: 'Zona de riesgo para consultar y retirar mecánicas activas, y controles para reiniciar cada una desde Eventos.',
            en: 'Risk zone to review and remove active mechanics, with controls to reset each one from Events.',
          },
        ],
      },
      {
        heading: {
          es: 'Contenido y utilidades',
          en: 'Content and tools',
        },
        items: [
          {
            es: 'Aplicación bilingüe español/inglés, tutorial completo, compendio de palabras clave, glosario y reglamento integrados.',
            en: 'Bilingual Spanish/English application with a full tutorial, keyword compendium, glossary and integrated rulebook.',
          },
          {
            es: 'Portada renovada, vista previa social, iconos y fuentes propios de las expansiones, y diseño adaptable a móvil y escritorio.',
            en: 'Updated home page, social preview, expansion icons and fonts, and a responsive design for mobile and desktop.',
          },
        ],
      },
    ],
  },
];

/**
 * Devuelve las entradas del registro en el idioma indicado.
 */
export function getChangelogEntries(language) {
  const key = language === 'en' ? 'en' : 'es';
  return CHANGELOG_ENTRIES.map((entry) => ({
    version: entry.version,
    title: entry.title[key] || entry.title.es,
    groups: entry.groups.map((group) => ({
      heading: group.heading[key] || group.heading.es,
      items: group.items.map((item) => item[key] || item.es),
    })),
  }));
}

# Drunagor Turn Tracker V2

AplicaciÃ³n web para dirigir las partidas de **Chronicles of Drunagor**: iniciativa,
turnos, runas, estados alterados, enemigos y escenario en una sola pantalla.

> **En producciÃ³n:** <https://jcarlosorte.github.io/DrunagorTurnTrackerV2/>

Es una SPA local-first: funciona sin cuenta y sin conexiÃ³n una vez cargada. Las
partidas se guardan en el navegador y se pueden exportar como JSON.

## CaracterÃ­sticas

- **Tablero de iniciativa** con vista de tablero o lista, zoom, ajuste al ancho,
  modo presentaciÃ³n y densidad de cartas configurable.
- **Turnos** de hÃ©roes, enemigos y runas: panel compacto integrado en la barra
  superior con ronda, miniatura, tipo y nombre de la entidad, cronÃ³metro y acciones
  Siguiente/Deshacer. El selector Tablero/Lista es un Ãºnico icono dentro de los
  controles, junto a mostrar/ocultar y la bolsa; el carrusel inferior muestra
  anterior, actual y siguiente con miniatura. El selector de turnos visibles
  permite configurar cuántos turnos futuros se muestran (3 por defecto, hasta 8) y
  el carrusel se amplía automáticamente para mostrar los turnos adicionales, que
  se marcan como «Adicional».
- **Turnos adicionales** desde la ficha ampliada de un enemigo con el botón
  **Añadir Activación**, que encola una activación adicional del monstruo como
  las de la carta **Aceleración**; la ficha permanece abierta y el orden de la
  cola respeta el de las pulsaciones.
- **CronÃ³metro** por turno (`mm:ss`, en rojo a partir de 5:00) y tiempo total por
  hÃ©roe, consultable en el historial.
- **Historial** de hasta 300 eventos con filtros por tipo y bÃºsqueda.
- **Enemigos**: alta aleatoria por color respetando las expansiones y versiones
  incluidas (los monstruos de escenario quedan fuera del listado y del sorteo),
  comandantes aleatorios con vida calculada por PC y multiplicador, alta manual con buscador,
  filtro de campaÃ±a y acceso filtrado por color (sin selectores de color/categorÃ­a),
  bolsa de colores, jefes con inmunidades y ficha ampliada con **EstadÃ­sticas** y
  **Estados** sin scroll, imagen adaptable, inmunidades con icono y anillo desplegable.
  La vida de los **Jefes** incluye botones **−10 / +10** además de **−5 / −1 / +1 / +5**.
- **Alta manual de Jefes**: al añadir un Jefe desde el menú se pregunta si se limpia el **Medidor de Iniciativa de Enemigos** (retirando también las runas colocadas) o se conserva el estado actual. Los jefes invocados por una escena mantienen la limpieza automática.
- **Mazos de ataque**: panel bajo la imagen del comandante o del JabalÃ­, a la izquierda de la vida, con cartas restantes y robar 1; los comandantes aÃ±aden barajar y robar segÃºn hÃ©roes. El estado se guarda con la partida y se puede deshacer; respeta la baraja manual o aleatoria elegida al invocar.
- **La Muerte se Acerca**: mazo de 6 cartas de Apocalipsis que se revela en orden al final de la ronda, tras la Carta de Runa, con su texto completo en espaÃ±ol e inglÃ©s y panel lateral con el arte de la carta como fondo para consultar la carta actual.
- **Batalla por Gil Garoth** (Apocalipsis): mazo de 9 cartas propio de una carta de runa activa. Se activa desde **Eventos** solo si hay runas activas y se desactiva automáticamente al retirarlas. Cada carta de runa resuelve la siguiente carta del mazo; las cartas 2/4/6/8 colocan PNJ heridos en columna bajo su ficha de generación (con acción **Rescatar** ligada a las consecuencias Aliada Avernal / Aliado Umbraliano), las cartas 3/5/7 invocan batallones de Campeones y la carta 9 permanece activa invocando Tiradores y Espectros de Garoth. Todas las invocaciones del mazo respetan los límites de 4 por enemigo y 12 en total. Sus dos esbirros de escenario excluyen del aleatorio a los Arqueros y Caballeros Esqueleto base, aviso que también se muestra en el menú **Escenario**.
- **Llamada a las Armas** (Apocalipsis): mecánica especial activable desde **Eventos** que abre un panel lateral con fondo de barricada y dos columnas, **PNJ Herido Avernal** y **PNJ Herido Umbraliano**. Cada columna tiene su icono y botón de añadir PNJ, que se apilan debajo. El botón **Rescatar** elimina el PNJ y comprueba la consecuencia compartida correspondiente (**Aliada Avernal** / **Aliado Umbraliano**); si no consta, pregunta si el grupo la tiene y, al confirmarla, invoca el acompañante Cohort (Surcadora Avernal / Condotierro Umbraliano) y añade la consecuencia. Si se rechaza, solo se retira el PNJ.
- **Monstruos Distraídos** (Apocalipsis): mecánica activable desde **Eventos** con un panel lateral, dos caras con sus iconos (**Distraído** y **Alerta**) y botón para voltearlas. En **Distraído** los enemigos ocultan sus capacidades en la ficha ampliada y ofrecen robar una carta del mazo de **Comportamiento Errático**; en **Alerta** muestran sus capacidades con normalidad. Las cartas de ataque de los comandantes del track se muestran boca abajo en Distraído y se revelan robando una carta; las de jefe no cambian. La **Incursión Atroz** no se activa en Distraído (salta su turno sin voltearse) y se juega normal en Alerta. Invocar un jefe pasa la mecánica a Alerta. Si estando en Alerta no quedan enemigos en el track, vuelve automáticamente a Distraído. Incluye la opción interna **Abatir** (desactivada por defecto), cuya explicación se muestra desde un icono de información, y el mazo se baraja de nuevo al agotarse.
- **Mazo Monstruos Polimorfos** (Apocalipsis): mecánica independiente activable desde **Eventos** que comparte el mazo de 8 cartas con Monstruos Distraídos. Si la carta robada desde la ficha de un enemigo es FURIA, ese Monstruo se activa y gana +2 de Ataque y +1 de Movimiento; desde el panel lateral la carta se muestra sin objetivo asociado. Permite barajar, reiniciar y quitar el mazo.
- **Hilo de Vida Compartido** (Apocalipsis): marca a los monstruos con Vida presentes en el track al activarse; las cartas especiales sin Vida y los héroes caídos quedan fuera. Mientras quede alguno de ellos con vida, los marcados que lleguen a 0 de Vida permanecen en el track, incluso al llegar su turno; cuando todos los marcados presentes están a 0, se retiran simultáneamente. Los enemigos invocados después no se marcan. Al desactivar la mecánica, los marcados retenidos a 0 se retiran y vuelven las reglas normales; los eliminados por otras causas pueden desaparecer antes.
- **Mazo del Jinete de la Peste**: las cartas Enlazar/Desenlazar y Carga con Montura muestran el nodo activo como *Nodo 1, Nodo 2…*, curan al jefe al desenlazar o absorber y resuelven los estados alterados del jefe cuando llega su turno.
- **Mazo del Jinete de la Guerra**: sus cinco cartas resaltan las palabras clave, calculan las X según las runas de su color, reutilizan Enlazar/Desenlazar Nodo y Absorber Nodo en las cartas correspondientes y permiten invocar los Espectros de Garoth de *Orden de la Señora de la Guerra* con los límites habituales de invocación. El Encuentro Final comparte el mismo mazo.
- **Hermanos Lorennor y Uldannor** (Apocalipsis): dos comandantes de escenario que se invocan a la vez y comparten una única baraja de ataque. Al seleccionar a uno se añade también al otro; si alguno ya está en el track, no se vuelven a colocar. Las cartas que se colocan en la parte superior quedan asociadas al Héroe Lorennor y las de la parte inferior al Héroe Uldannor, de modo que sus consecuencias y efectos se aplican al dueño de esa mitad. Al invocarlos se activa el Hilo de Vida Compartido y ambos entran como marcados; si la mecánica ya está activa, se incorporan a los marcados existentes sin sustituirlos.
- **Jinete del Hambre** (Apocalipsis): sus variantes muestran el aura **Aura Debilitada** en el panel de auras, con un botón **Manifestar** para manifestar 1 runa; además, cada vez que un héroe Recobra, el aura manifiesta 1 runa y avisa en el track. La pregunta sobre el estado compartido **Ventaja** solo aparece al activar la escena Una Sorpresa Arruinada del capítulo 10; el panel para contar las maniobras evasivas del encuentro se muestra solo con el Jinete del Hambre - Herido en juego. Su mazo de cinco cartas usa la ilustración del Jinete del Hambre como fondo en el track, resalta las palabras clave, calcula las X según las runas y reutiliza Absorber Nodo en Subyugación y Carga Torrencial; Matar de Hambre resuelve las condiciones del jefe y pregunta cuántas Fichas de Recurso se descartan a Alcance 1 para ganar 2 de Salud por ficha. El contador de daño de la Guarida del Hambre (cara B) se suma a la X de sus cartas de ataque, excepto Matar de Hambre, y las cartas afectadas muestran una insignia informativa; los datos del jefe de las cartas se conservan y reconstruyen al recargar la partida.
- **Jefes de los jinetes de Apocalipsis**: incluye los Encuentros Iniciales y Finales del Jinete de la Guerra y del Jinete de la Peste, las variantes Herido, Final y La Revancha del Jinete del Hambre y el Encuentro Final del Jinete de la Muerte, con sus retratos, auras, vida y tema de acto correspondientes. La bandera de su acto se usa también como fondo estilizado de la imagen del jefe en el banner, el track y la ficha ampliada.
- **Inmunidades efectivas en el track**: las inmunidades otorgadas por cartas de ataque con capacidad PASIVA, como la inmunidad a Quemadura de Infierno, se muestran tanto en la carta del track como en la ficha ampliada y en el banner del jefe.
- **Jinete de la Guerra - Encuentro Final** (Apocalipsis): al invocarlo comprueba las consecuencias compartidas **Ojo Herido** y **Pata Herida** (preguntando si no constan). Si se confirman, deja elegir un color para devolver a la bolsa sus runas del medidor: azul o verde por Ojo Herido, o naranja o rojo por Pata Herida. Solo se retiran las runas del color elegido y se elimina la consecuencia; cada opción es independiente y se puede rechazar.
- **Escenas de Apocalipsis**: las escenas de la campaña Apocalipsis se agrupan por **actos** con la bandera de cada Jinete como icono y tema del jefe correspondiente. Incluye el **Acto 1: Peste** completo (capítulos 1, 2, 3, 4A, 4B y 5), el **Acto 2: Guerra** completo (capítulos 6 a 9 y sus cutscenes 7B y 8B) y el **Acto 3: Hambre** completo (capítulos 10 a 12 y sus cutscenes 10B, 11B, 12B, 12C y 12D), con runas de Oscuridad de Caza o Influencia Creciente, 5 o 6 runas de cada color, Nodos de Oscuridad activos, Incursión Atroz, Batalla por Gil Garoth, Llamada a las Armas, enemigos acumulativos por número de héroes y capítulos secuenciales. El Acto 3 añade además la retirada de enemigos y Nodos de Oscuridad en la cutscene 10B, los Hermanos Uldannor y Lorennor, el estado Fantasmas de Vidas Pasadas, HEMORRAGIA permanente y los estados compartidos «Tragarse el Orgullo».
- **Jerarquía de capítulos y escenas**: el menú **Capítulos** organiza **Acto → Capítulo → Escena**. Solo Apocalipsis usa actos; en el resto, las escenas con letra (02b, 02c, 08b...) se anidan bajo su capítulo numérico. El capítulo principal y sus escenas hijas se activan por separado. Los capítulos secuenciales (5, 11, 12 y 13 del juego base; 2 de La Ruina de Luccanor; y los indicados en Apocalipsis) muestran un sello rojo con su explicación al pasar el ratón; el capítulo no secuencial inmediatamente anterior al inicio de una sucesión secuencial muestra el mismo sello con un halo dorado que indica que el siguiente capítulo inicia la sucesión. Las escenas hijas no muestran sello y usan un tono de color más claro que su capítulo para distinguirse.
- **Puerta con Rejas**: enemigo especial de Despertar con vida 6 × héroes, panel lateral bajo la bolsa de runas e inmune a todos los estados alterados.
- **Menú Aliados**: el antiguo menú Compañeros se llama ahora **Aliados / Allies** y usa un icono de grupo para distinguirlo del tipo de unidad Compañero; reúne compañeros, mascotas, héroes de Daren, seguidores y Acompañantes (Cohort).
- **Runas**: cartas de runa (oscuridad, asalto, rey redivivo, huÃ©sped, invadidos),
  estado de la bolsa, manifestar, fichas, Oscuridad Inquieta (+1 a +6 por color) y zona
  de riesgo con confirmaciones.
- **Fichas de Mecánica Especial**: en las cartas de runa e incursión de Apocalipsis, un panel morado con el icono de Mecánica Especial permite añadir, quitar o reiniciar fichas. Al llegar el turno de la carta se retira una ficha y, al agotarse el contador, se muestra un aviso; no incluye opción de saltar turno.
- **Guarida de la Guerrera**: la carta añadida desde el menú se voltea correctamente al terminar su turno. Al resolver su turno invoca automáticamente: la cara A trae Espectros de Garoth (1/2/3 según héroes) con los límites habituales de invocación; la cara B usa las consecuencias Enemiga/Aliada Avernal y Enemigo/Aliado Umbraliano para invocar enemigo o Acompañante. La comprobación de consecuencias se hace al empezar el turno de la cara B por primera vez; además se mantienen los botones manuales. Si la runa robada es azul, el Líder elige una Ficha de Generación.
- **Nodos y Ã¡reas**: pilas de runas, nodos de niebla, barricadas, puntos de
  apariciÃ³n, llaves rÃºnicas y rescate.
- **Escenario**: monstruo de escenario, su monstruo base equivalente y cartas de incursiÃ³n y defensa. El monstruo base queda excluido del sorteo aleatorio mientras haya un escenario seleccionado.
- **HÃ©roes**: vista ampliada con vida, estados alterados, cubos de acciÃ³n y equipo;
  ediciÃ³n de estados, vida y dados, y reinicio de la ficha (vida, estados, recursos y cubos).
- **SelecciÃ³n de hÃ©roes**: agrupada por clase con su icono y color, bÃºsqueda y orden
  por clase (agrupado) o por nombre (lista plana).
- **Recursos por clase**: ConcentraciÃ³n para todos, Ki del monje, Furia del bÃ¡rbaro y
  Fruto de vida del druida, con un mÃ¡ximo de 4 fichas cada uno.
- **Habilidades y capacidades**: los rombos de cada habilidad viven dentro de su cubo de
  acciÃ³n y el rol de mazmorra debajo de los cuatro, con color elegido al marcarlo; tres
  capacidades de clase de tres rombos cada una, con nombre libre, y almacÃ©n de objetos.
- **Seguimiento de Historia** (menÃº **Historia**): objetos compartidos (hasta 30), medidor
  de runas, seguidores reclutados y registro de Apocalipsis (Ruta del Legado en 2Ã—2,
  rasgos del HÃ©roe de Darem y Repercusiones por actos).
- **Ficha de hÃ©roe en dos zonas**: la vida y lo anterior se mantienen; debajo, el
  **Diario de CampaÃ±a** agrupa cubos, habilidades, compaÃ±eros, equipo, almacÃ©n, auras,
  consecuencias, estados y tiempo total con un fondo diferenciado.
- **Auras por campaÃ±a y expansiÃ³n**: 20 auras base, DeterminaciÃ³n en Un Mundo SombrÃ­o, 32
  de Despertar (Hechizo Antiguo puede elegirlo cualquier hÃ©roe y afecta a todo el grupo) y 13
  de Apocalipsis (3 de lÃ­der y 10 individuales).
  Solo hay una activa por hÃ©roe; se pierde al recibir Trauma o al elegir otra. Las de lÃ­der
  pueden ser privadas o visibles para todo el grupo, y el track muestra el aura y su
  capacidad durante el turno correspondiente. El selector separa las auras base, las de cada
  expansiÃ³n y las de la campaÃ±a activa.
- **Auras pasivas de enemigos**: los jefes con aura, como el Jinete de la Peste
  (**Aura Enfermiza**) o el Jinete de la Guerra (**Aura Imponente**), la muestran en un
  panel compacto entre el banner del jefe y el track (resumen de una o dos líneas y
  detalles desplegables), y en su ficha ampliada debajo de Inmunidades. **Aura Imponente**
  activa al Esbirro con más salud cuando un Héroe realiza la acción de Recobrar; si hay
  empate, el Líder del Grupo elige cuál se Activa.
- **Avisos en la carta del track**: la carta del hÃ©roe muestra iconos flotantes para
  auras, consecuencias compartidas y estados. Al pasar el cursor o enfocar el aviso se
  despliega la lista de nombres de cada categorÃ­a, con un color propio. Al pasar el ratÃ³n
  sobre una carta apilada, esta se agranda y pasa al frente de su columna para verse
  completa; al salir recupera su posiciÃ³n.
- **Consecuencias compartidas (Outcomes) por campaÃ±a**: las 15 del juego base y las 14 de
  Despertar se guardan en el **Seguimiento de Historia**, sin lÃ­mite y una sola vez cada una.
  El panel es comÃºn: se edita desde el Seguimiento o desde el Diario de CampaÃ±a de cualquier
  hÃ©roe. **HÃ©roe corrupto** se marca como especial y se completa con el hÃ©roe que ocupa el
  rol de LÃ­der (Â«HÃ©roe Corrupto - VornÂ»). El selector agrupa base y expansiones activas.
- **Estados (Status) por campaÃ±a y expansiÃ³n**: 58 base, 7 de las expansiones del juego base
  (Llamas azules, ProtecciÃ³n de la Ciudadela, Llave, MaldiciÃ³n, Ruido, Pasaje secreto y
  Fragmento de llave) y 33 de Despertar, incluidos 25 estados compartidos del grupo. Sin
  lÃ­mite, pudiendo repetir el mismo estado con contador; todos se retiran al iniciar la
  siguiente **Fase de Campamento**.
  El selector agrupa los estados base, cada expansiÃ³n y los compartidos. El lÃ­der elige los
  suyos y los de grupo; el resto solo los individuales. Los de grupo del lÃ­der y los
  compartidos se ven en la ficha de todos. Algunos no tienen capacidad y se muestran solo
  con su nombre.
- **Contenido compartido de Apocalipsis**: reutiliza la carta base de Oscuridad de Caza,
  el panel de Nodos de Oscuridad de Despertar y la incursión atroz, sin abrir el resto
  del contenido de otras campañas. En el panel lateral del track, cada Nodo de Oscuridad
  activo muestra ➕ Runa, Rompenodo y Retirar Nodo apilados en ese orden.
- **Varias incursiones en Apocalipsis**: pueden convivir cartas de incursión distintas
  (hasta 3 cartas de escenario), cada una con su monstruo de escenario asignado y editable
  desde el panel de la carta; al cambiarlo se libera el monstruo anterior. El menú Escenario lista los monstruos seleccionados, sus
  enemigos base y las cartas asociadas; todos los enemigos base vinculados quedan excluidos
  del sorteo aleatorio mientras sigan asignados (pero pueden invocarse manualmente).
- **Enemigos de Apocalipsis**: 21 nuevas variantes (10 de escenario y 11 comandantes),
  con retratos propios para las ocho incorporaciones y nombres/capacidades en ES/EN.
- **CompaÃ±eros y mascotas**: 23 criaturas que se aÃ±aden desde el menÃº **CompaÃ±eros** de
  la barra superior, sin lÃ­mite por hÃ©roe, con tarjeta propia tras su hÃ©roe en el track
  (vida y estados), turno en orden de apariciÃ³n y ficha ampliada con capacidades. El
  menÃº y las fichas estÃ¡n traducidos al inglÃ©s, incluidos tipos, alias y subtipos.
- **Seguidores por campaÃ±a**: seis en Despertar y diez en Apocalipsis (seis seguidores
  y cuatro AcompaÃ±antes), con perfiles, nombres y capacidades localizados; Robin
  Rising tiene dos perfiles (Herido/Sano). Los AcompaÃ±antes no se guardan en el campamento ni
  se restauran: se eliminan al reiniciar la partida. Los AcompaÃ±antes pueden invocarse
  repetidamente y cada copia tiene su propio turno.
- **GenCon Exclusive**: expansiÃ³n con el rol **Asistente**, alternativa a Apoyo en el
  mismo hueco del track (no pueden convivir).
- **Dice Tower Exclusive**: expansiÃ³n con el rol **Lanza Dados**, alternativa a LÃ­der en
  el mismo hueco del track (no pueden convivir).
- **Reinicio de partida por capas**: turno e historial siempre; por defecto se marcan
  runas, enemigos y **MecÃ¡nicas Especiales**. HÃ©roes y **auras, consecuencias y estados**
  quedan desmarcados. La limpieza de efectos tambiÃ©n se aplica al reiniciar un hÃ©roe
  desde su ficha, incluidos los efectos compartidos del grupo.
- **Guardados**: autoguardado, hasta 10 partidas con nombre, exportaciÃ³n e
  importaciÃ³n JSON (partida completa, solo configuraciÃ³n o solo track).
- **BilingÃ¼e** espaÃ±ol/inglÃ©s, con detecciÃ³n y selector de idioma.
- **Portada renovada** con el tÃ­tulo en dos lÃ­neas y los accesos Configurar, Partidas y
  Tutorial en una sola fila.
- **Vista previa para enlaces** con tarjeta social 1200Ã—630, metadatos Open Graph y
  Twitter/X, y URL absoluta de producciÃ³n.
- **Tutorial integrado** con el manual completo, capturas y diagramas en ambos idiomas.
- **Registro de cambios**: botón en el pie de la portada que abre un modal bilingüe con
  los hitos importantes de cada versión.
- **MenÃº Efectos**: reÃºne auras, consecuencias y estados activos con detalles, altas y
  bajas, catÃ¡logos por campaÃ±a/expansiÃ³n y reinicio propio en la zona de riesgo.
- **Compendio de palabras clave** con 187 tÃ©rminos bilingÃ¼es, bÃºsqueda, filtros, iconos y descripciones.
- **Tipografía Drunagor e iconos de daño**: la interfaz usa la fuente Drunagor y los textos de reglas muestran los iconos de Daño de Ataque y Daño de Hechizo junto a sus términos.

## Stack

| Ãrea | TecnologÃ­a |
|---|---|
| UI | React 18, Vite 6, Tailwind CSS 3 |
| Rutas | React Router 7 (`basename` configurable) |
| AnimaciÃ³n | framer-motion |
| Iconos y avisos | react-icons, react-toastify |
| Pruebas | Vitest (unidad), Playwright (E2E) |
| Calidad | ESLint flat config |
| ImÃ¡genes | WebP/AVIF + `srcset` en miniaturas |

Requiere **Node.js 22** y **npm 10** (vÃ©ase `.nvmrc`).

## Inicio rÃ¡pido

```bash
npm ci
npm run dev
```

Para probar el artefacto de producciÃ³n:

```bash
npm run build
npm run preview
```

El build genera `dist/404.html` para que GitHub Pages sirva la SPA al recargar
rutas profundas.

## Scripts

| Comando | QuÃ© hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producciÃ³n + fallback SPA |
| `npm run preview` | Sirve `dist` en local |
| `npm run lint` | ESLint (0 errores y 0 avisos como objetivo) |
| `npm run test` | Tests unitarios (Vitest) |
| `npm run test:e2e` | Tests E2E (Playwright; usa `vite preview` en el puerto 4173) |
| `npm run visual:check` | Capturas y comprobaciones visuales |
| `npm run images:webp` | PNG/JPG â†’ WebP |
| `npm run images:avif` | WebP/PNG â†’ AVIF y actualizaciÃ³n de imports |
| `npm run images:variants` | Variantes 320/640 para miniaturas + manifiesto |

## Estructura

```text
src/
  pages/            Inicio, configuraciÃ³n, selecciÃ³n y tablero
  components/       UI general, track, escenario y guardados
  context/          Estado global (partida, enemigos, runas, idiomaâ€¦)
  hooks/            Cursor de turno, estados, foco
  utils/            LÃ³gica pura y persistencia
  data/             CatÃ¡logos: hÃ©roes, enemigos, runas, cartasâ€¦
  i18n/             Textos es/en
  assets/           Ilustraciones y variantes optimizadas
    companions/     Cartas de compaÃ±eros y mascotas (WebP)
tests/e2e/          Pruebas Playwright
docs/               Arquitectura y seguridad
scripts/            Build, imÃ¡genes y verificaciÃ³n visual
```

## Rutas

| Ruta | Pantalla |
|---|---|
| `/` | Inicio: continuar, nueva partida, contenido y partidas |
| `/tracker` | ConfiguraciÃ³n de la partida: hÃ©roes, roles y enemigos |
| `/init` | Partida activa (protegida: exige hÃ©roes) |
| `/config` | ConfiguraciÃ³n: idioma, expansiones, versiÃ³n de reglas y panel de partidas |
| `/tutorial` | GuÃ­a de uso de la aplicaciÃ³n |
| `/saves` | Partidas guardadas: guardar, cargar, exportar, importar |

## Datos y contenido

- Los catÃ¡logos viven en `src/data/` (hÃ©roes, enemigos, runas, incursiÃ³n, defensa,
  estados, roles, fichas, cubos por claseâ€¦).
- Los textos y descripciones estÃ¡n en `src/i18n/es.json` y `src/i18n/en.json`.
  Si se aÃ±aden estados o cartas, hay que actualizar ambos idiomas.
- Las expansiones activas filtran el contenido disponible y la selecciÃ³n manual.

## Partidas y persistencia

- Autoguardado en `localStorage` (runas, fichas, pilas, enemigos, turno, ronda,
  hÃ©roes y su estado, nombre del grupo, registro de historia del campamento y
  seguidores reclutados).
- Hasta **10 partidas** con nombre en el dispositivo, con carga y borrado.
- **ExportaciÃ³n/importaciÃ³n JSON** con tres alcances: `configuration`, `track` y
  `full`. Los datos importados se validan y sanean contra los catÃ¡logos actuales;
  las entradas desconocidas se descartan.
- La partida completa incluye el roster de seguidores (`campFollowers`); la
  exportaciÃ³n de solo configuraciÃ³n conserva nombre de grupo y registro de historia,
  pero no ese roster.
- `schemaVersion` actual: **3**, con migraciones desde versiones anteriores. Los
  guardados antiguos sin seguidores siguen cargando.
- Indicador de cuota: avisa al superar el 80 % del espacio disponible y compacta
  los datos antes de fallar.
- La sincronizaciÃ³n multi-dispositivo **no estÃ¡ implementada** (vÃ©ase el roadmap).

## Seguridad

- Sin backend, sin cuentas y sin telemetrÃ­a.
- **CSP por `<meta>`** en el build (GitHub Pages no permite cabeceras propias):
  `script-src 'self'`, `script-src-attr 'none'`, `frame-src 'none'`,
  `object-src 'none'`, `base-uri 'self'`, `form-action 'none'` y
  `upgrade-insecure-requests`.
- `referrer=no-referrer`, `color-scheme=dark` y sin sourcemaps en producciÃ³n.
- LÃ­mites del hosting y riesgo residual de clickjacking documentados en
  [docs/SEGURIDAD.md](docs/SEGURIDAD.md).

## Calidad

Suite esperada antes de cada entrega:

```text
lint      0 errores / 0 avisos
unit      434 tests
e2e       351 tests
build     OK
```

Las pruebas E2E cubren tablero, estados, guardados (incluidos los seguidores del
campamento), hÃ©roes, seguidores de Apocalipsis, seguridad, menÃºs de
enemigos/runas/nodos/escenario, volteo de cartas y CSP.

## Despliegue

El workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) publica
`main` en GitHub Pages.

1. **Settings â†’ Pages â†’ Source: GitHub Actions**.
2. Push a `main` y esperar los jobs de build y deploy.
3. Comprobar que la barra de portada muestra el commit desplegado
   (`v1.1.0 Â· <hash>`); si no cambia, el deploy no se aplicÃ³.
4. Verificar `/`, `/tracker`, `/init` y una recarga directa.

`VITE_BASE_PATH` se normaliza en `vite.config.js` y se comparte con el router y el
`index.html`, asÃ­ que no hay que editar tres rutas al cambiar de subruta.

### Variables de entorno

```dotenv
VITE_BASE_PATH=/DrunagorTurnTrackerV2/
VITE_SOURCEMAP=false
```

Vite solo publica variables `VITE_*`; no colocar secretos en ellas.

## Limitaciones conocidas

- `localStorage` es por navegador y dispositivo: no sincroniza partidas.
- Sin cuentas ni permisos; cualquiera con acceso al navegador ve las partidas.
- El borrado del almacenamiento del navegador elimina las partidas no exportadas.
- GitHub Pages no permite `frame-ancestors` ni cabeceras de seguridad propias.

## DocumentaciÃ³n

- [Tutorial completo para nuevos usuarios](docs/TUTORIAL.md)
- [Complete tutorial for new users](docs/TUTORIAL.en.md)
- [Arquitectura y decisiones](docs/REVISION-ARQUITECTURA.md)
- [Seguridad y lÃ­mites de Pages](docs/SEGURIDAD.md)

## Roadmap

- **Ampliar la cobertura de Apocalipsis** para las reglas 2.0 con nuevas cartas y
  escenarios.
- **SincronizaciÃ³n multi-dispositivo** opcional (requiere backend).

## Autor

Proyecto personal de **jcarlosorte** (DaRkFiDoDiDo).

- GitHub: <https://github.com/jcarlosorte>
- Instagram: <https://www.instagram.com/carl_el_mazmorrero/>

Chronicles of Drunagor es una marca de sus respectivos propietarios. Este proyecto
es una herramienta no oficial para uso personal.

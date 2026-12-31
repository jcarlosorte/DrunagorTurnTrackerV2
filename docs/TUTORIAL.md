# Manual completo de Crónicas de Drunagor Turn Tracker

> **Guía para nuevos usuarios · Edición 2026**  
> Esta guía explica cómo usar la aplicación, no sustituye al reglamento de *Chronicles of Drunagor*. La app registra el estado de la partida y automatiza parte de la preparación; las reglas, decisiones y excepciones siguen siendo responsabilidad de la mesa.

> **English:** [Read the English tutorial](TUTORIAL.en.md)

---

## 1. Qué es esta aplicación

**Crónicas de Drunagor Turn Tracker** es un compañero digital para dirigir partidas de *Chronicles of Drunagor*. Reúne en una sola pantalla:

- El **orden de iniciativa**.
- El **turno actual**, la ronda y el cronómetro.
- Héroes, compañeros, mascotas y seguidores.
- Enemigos, comandantes, señores supremos, jefes y héroes caídos.
- Runas, bolsa, medidor, pilas, nodos y áreas.
- El monstruo de escenario y sus cartas de incursión y defensa.
- Estados alterados, inmunidades, vida y cubos de acción.
- Escenas de campaña y preparación automática de capítulos.
- Guardados locales, exportación e importación.

### Lo que debes saber desde el primer minuto

| Concepto | Significado |
|---|---|
| **Local-first** | Todo se guarda en el navegador. No hay cuenta ni servidor. |
| **Sin instalación** | Funciona como página web; puede usarse en móvil, tablet u ordenador. |
| **No oficial** | Es una herramienta personal, no un producto oficial del juego. |
| **Datos privados** | Las partidas no se sincronizan entre dispositivos salvo que exportes e importes el JSON. |
| **La app no decide por ti** | No valida todas las reglas del juego; registra y ayuda a preparar la mesa. |

> **Consejo:** antes de una sesión importante, exporta la partida. El almacenamiento del navegador puede borrarse al limpiar datos o cambiar de dispositivo.

---

## 2. Mapa general del flujo

```mermaid
%%{init: {'theme':'base','themeVariables':{'fontFamily':'ui-sans-serif, system-ui, sans-serif','primaryColor':'#052e2b','primaryTextColor':'#ecfdf5','primaryBorderColor':'#34d399','lineColor':'#fbbf24','secondaryColor':'#1e1b4b','tertiaryColor':'#0f172a'}}}%%
flowchart TD
    subgraph PREP["⚙️ PREPARACIÓN"]
      direction LR
      A["🏠 Inicio"] --> B{"¿Primera vez?"}
      B -->|Sí| C["🛠️ Configurar entorno"]
      B -->|No| D["📂 Continuar partida"]
      C --> E["⚔️ Crear partida"]
      D --> E
      E --> F["📜 Campaña"]
      F --> G["🦸 Héroes"]
      G --> H["🎯 Roles"]
      H --> I["👹 Enemigos"]
    end
    subgraph PLAY["🎲 AVENTURA"]
      direction LR
      J["🗺️ Tablero de iniciativa"] --> K["⏳ Bucle de turnos"]
      K --> L["🧰 Menús de apoyo"]
      L --> K
      K --> M["🔥 Eventos y efectos"]
      M --> K
    end
    subgraph CAMP["🏕️ CAMPAÑA"]
      direction LR
      N["📖 Historia y campamento"] --> O["💾 Guardados"]
      O --> P["📤 Exportar / importar"]
    end
    I --> J
    J --> N
    K --> N
    classDef prep fill:#0f2a2a,stroke:#34d399,color:#ecfdf5,stroke-width:1px
    classDef play fill:#1e1b4b,stroke:#a78bfa,color:#f5f3ff,stroke-width:1px
    classDef meta fill:#3b1f0b,stroke:#fbbf24,color:#fffbeb,stroke-width:1px
    class A,B,C,D,E,F,G,H,I prep
    class J,K,L,M play
    class N,O,P meta
```

### Ruta recomendada para empezar

1. **Configurar entorno**: idioma, campaña, expansiones y reglas.
2. **Crear partida**: héroes y roles.
3. **Preparar la mesa**: enemigos, runas, escenario y escenas.
4. **Jugar los turnos** con el tablero.
5. **Guardar o exportar** antes de cerrar.

---

## 3. Conceptos que debes conocer antes de tocar el tablero

### 3.1 Campaña, caja y expansión

La aplicación distingue tres niveles:

| Nivel | Qué es | Dónde se elige |
|---|---|---|
| **Campaña / caja** | Juego base, Despertar o Apocalipsis | Configuración y primer paso de la partida |
| **Expansión** | Contenido adicional dentro de una campaña | Configuración |
| **Escena / capítulo** | Preparación concreta de una aventura | Menú **Capítulos** |

Las expansiones activas filtran héroes, enemigos, cartas y escenas. Si falta una expansión, su contenido no aparece en los selectores normales.

> **Ver contenido de otras campañas** permite mirar contenido de otra caja sin cambiar la partida. No convierte esa campaña en la activa.

### 3.2 Reglas 1.5 y 2.0

En **Configuración → Versión de reglas** puedes elegir:

- **Automático**: usa 2.0 si hay expansiones de Apocalipsis activas; si no, 1.5.
- **1.5**: reglamento original.
- **2.0**: preparado para Apocalipsis.

Si fuerzas 1.5 con expansiones de Apocalipsis activas, la app muestra un aviso.

### 3.3 El track de iniciativa

El track es el corazón de la app. Tiene **11 posiciones**:

- Posiciones de rol: Defensor, Apoyo, Líder, Agresor y Controlador.
- Posiciones de runa: una por cada color.
- Una posición final para la runa genérica.

Las cartas se apilan **por encima y por debajo** de la barra central. La línea central se ajusta de forma independiente según el espacio real que necesitan las pilas de arriba y de abajo.

### 3.4 Códigos visuales

| Código / icono | Significado |
|---|---|
| **MB** | Monstruo Blanco |
| **MG** | Monstruo Gris |
| **MN** | Monstruo Negro |
| **Comandante** | Enemigo con baraja propia y valor de PC |
| **Jefe** | Enemigo destacado; aparece en el banner superior |
| **Señor Supremo** | Enemigo especial con cartas propias |
| **Héroe caído** | Carta especial de héroe derrotado |
| **Corona / calavera** | Jefe o mecánica de jefe |
| **Escudo circular** | Inmunidad |
| **Ficha de tiempo** | Contador de tiempo de una carta o defensa |
| **Punto de color** | Color de runa o generación |
| **Icono de arma** | Daño de Ataque |
| **Icono de hechizo** | Daño de Hechizo |

> No dependas solo del color: la app añade iniciales, iconos y etiquetas para que el mismo estado se reconozca también sin distinguir colores.
> La interfaz usa la tipografía **Drunagor**; en los textos de reglas, los términos de Daño de Ataque y Daño de Hechizo se acompañan de su icono.

---

## 4. Primer inicio

![Pantalla de inicio](tutorial/assets/01-inicio.webp)

### Qué ves

- **Continuar partida**: solo aparece si hay una sesión guardada en este navegador.
- **Iniciar / Nueva partida**: reinicia el track y conserva tu configuración.
- **Configurar**: idioma, campaña, expansiones y reglas.
- **Partidas**: guardar, cargar, exportar e importar.
- **Tutorial**: guía breve integrada.
- **Selector de idioma** en la esquina superior derecha.
- **Registro de cambios**: botón en el pie de la portada que abre los hitos importantes de cada versión en tu idioma.

### Qué hacer la primera vez

1. Pulsa **Configurar**.
2. Activa las expansiones que tengas.
3. Elige la versión de reglas.
4. Vuelve al inicio.
5. Pulsa **Iniciar**.
6. Elige campaña, héroes, roles y enemigos.
7. Confirma para entrar al tablero.

> **Captura sugerida:** la pantalla de inicio con flechas sobre “Configurar”, “Partidas”, “Tutorial” y el selector de idioma.

---

## 5. Configurar el entorno

![Configuración de campaña y expansiones](tutorial/assets/02-configuracion.webp)

### 5.1 Idioma y gestión de héroes

- El idioma se cambia desde la barra superior.
- **Gestión de héroes** permite activar o desactivar la edición avanzada de héroes.
- La configuración se recuerda en este dispositivo.

### 5.2 Expansiones

Cada expansión aparece como una tarjeta con imagen, icono y nombre:

- **Borde verde y marca ✓**: activa.
- **Borde gris**: inactiva.
- **Tarjeta atenuada**: expansión no disponible.

Las expansiones activas determinan:

- Héroes disponibles.
- Enemigos y comandantes disponibles.
- Cartas de runa e incursión.
- Escenas hijas visibles.
- Mazos especiales.

### 5.3 Versión de reglas

Puedes escoger una versión concreta o dejar **Automático**. Si hay una incoherencia entre Apocalipsis y 1.5, aparece un aviso.

### 5.4 Partidas desde configuración

El desplegable **Partidas** abre el mismo panel de guardados que la pantalla `/saves`, sin salir de la configuración.

> **Captura sugerida:** una expansión activa y otra inactiva, con una llamada a la marca verde y al aviso de reglas.

---

## 6. Crear una partida paso a paso

![Asistente de configuración de partida](tutorial/assets/03-seleccion.webp)

La creación de partida tiene **cuatro pasos**:

```mermaid
flowchart LR
    A[1. Campaña] --> B[2. Héroes]
    B --> C[3. Roles]
    C --> D[4. Enemigos]
    D --> E[Confirmar y jugar]
```

### Paso 1 — Campaña

Elige la caja con la que vas a jugar:

- Crónicas de Drunagor (juego base).
- Crónicas de Drunagor - Despertar.
- Crónicas de Drunagor - Apocalipsis, si está disponible.

Solo se pueden elegir campañas desbloqueadas.

### Paso 2 — Héroes

- Puedes seleccionar **hasta 5 héroes**.
- La búsqueda filtra por nombre.
- Puedes ordenar por **clase** o por **nombre**.
- Los héroes se agrupan por clase con su icono y color.
- Un héroe seleccionado queda marcado con borde verde.

Si intentas añadir un sexto héroe, la app avisa y no lo añade.

### Paso 3 — Roles

Cada héroe debe tener un rol de mazmorra antes de continuar.

- Los roles que comparten la misma posición del track son incompatibles.
- Al asignar uno, se libera el rol opuesto si estaba ocupado.
- Puedes dejar un héroe sin rol mientras editas, pero no podrás confirmar.

### Paso 4 — Enemigos

Puedes configurar:

- Enemigos concretos.
- Selección rápida por expansión.
- Enemigos aleatorios.
- Colores permitidos.
- Comportamientos permitidos: Estándar, Alternativo, Complejo.

La selección de enemigos sirve como **bolsa de candidatos** para las invocaciones aleatorias; no significa que todos estén ya en el tablero.

### Confirmar

El botón **Confirmar** valida:

- Al menos un héroe.
- Todos los héroes con rol.
- Enemigos y comportamientos válidos.

Si falta algo, la app te lleva al paso correspondiente y muestra un mensaje.

> **Captura sugerida:** los cuatro pasos de la cabecera, con el paso activo resaltado y el resumen inferior.

---

## 7. Anatomía del tablero

![Tablero de iniciativa](tutorial/assets/04-tablero.webp)

### 7.1 Barra superior de menús

De izquierda a derecha:

| Menú | Para qué sirve |
|---|---|
| **Enemigos** | Añadir enemigos aleatorios o manuales, comandantes, jefes y señores supremos |
| **Runas** | Cartas de runa, bolsa, medidor, manifestar y mecánicas |
| **Nodos** | Pilas, nodos, áreas, puntos de generación, llaves y rescate |
| **Escenario** | Monstruo de escenario, incursión y defensa |
| **Aliados** | Compañeros, mascotas, seguidores y Acompañantes (Cohort) |
| **Eventos** | Sorpresas, mazos especiales y mecánicas |
| **Capítulos** | Actos, capítulos y escenas agrupados por expansión |
| **Menú de juego** | Guardados, configuración, campamento, aventura secuencial y reinicio |

En pantallas estrechas, los botones de la barra superior se pueden desplazar horizontalmente dentro de su propio contenedor, de modo que todos los menús siguen accesibles sin quedar tapados por el **Menú de juego**.

### 7.2 Barra del tablero

- **Panel de turno**: centrado con el track, con ronda, miniatura, tipo, nombre, cronómetro y acciones.
- **Tablero / Lista**: un único icono dentro de los controles de la derecha, entre mostrar/ocultar controles y la bolsa; cambia de forma según la vista activa.
- **Densidad**: cartas más compactas.
- **Vista simplificada**: enemigos como fichas compactas.
- **Solape**: reduce la separación entre cartas.
- **Zoom**: acerca o aleja el tablero.
- **Modo presentación**: oculta parte del interfaz para mostrar la mesa.
- **Paneles debajo**: mueve los paneles laterales.
- **Controles del track**: muestra u oculta controles.
- **Bolsa de runas**: acceso rápido al estado de la bolsa.
- **Historial / Turnos / Dados**: herramientas de consulta.

### 7.3 Panel de turno

- Panel compacto integrado en la barra superior y centrado con el track, no con la barra completa: al abrir o cerrar menús no se desplaza.
- Ocupa como máximo la mitad del ancho y mantiene todos sus elementos en una sola línea; los botones **Deshacer turno** y **Siguiente Turno** van dentro del panel.
- Muestra la **ronda**, una **miniatura** y el **nombre** de la entidad activa (héroe, enemigo, compañero, seguidor, runa o evento), el **cronómetro** y los botones de acción.
- No muestra el número interno del turno: el nombre y el tipo identifican la activación.

### 7.4 Zona central

- La **barra central** marca la línea de iniciativa.
- Las cartas de héroe y enemigo se apilan arriba o abajo según su posición.
- El **turno activo** se señala con una flecha y un borde destacado.
- Las pilas se ajustan de forma independiente arriba y abajo.
- El **banner del jefe** aparece encima del track cuando hay un jefe activo.
- Los **avisos de mecánicas** se apilan justo encima del track.
- La carta de cada héroe muestra **avisos flotantes** para auras, consecuencias compartidas y estados. Al pasar el cursor o enfocar el aviso se despliega la lista de nombres de cada categoría; solo aparecen las que tienen contenido.
- Al pasar el ratón sobre cualquier carta apilada, esta se agranda y pasa al frente de su columna para verse completa. Al salir o entrar en otra carta, recupera su posición original.

### 7.5 Panel lateral

- **Bolsa de runas**: extraídas, total y colores disponibles.
- Contadores y controles de áreas.
- Accesos a historial y demás paneles.

### 7.6 Zona inferior

- Carrusel con **Anterior**, **Turno actual** y **Siguiente**.
- Cada tarjeta muestra la **miniatura**, el tipo de entidad y su nombre.
- El carrusel puede ocultarse desde **Controles del track**.
- El selector **Turnos visibles** permite mostrar de 3 a 8 tarjetas (anterior, actual y futuras).
- Si hay turnos adicionales en cola, el carrusel se amplía automáticamente para mostrarlos todos y los etiqueta como **Adicional**.
- Desde la ficha ampliada de un enemigo, el botón **Añadir Activación** encola una activación adicional de ese monstruo, como las de la carta **Aceleración**, en el orden en que pulses el botón; la ficha permanece abierta.

> **Captura sugerida:** tablero con un héroe, dos enemigos, una runa y el banner del jefe; numerar menús, barra, pilas, bolsa y carrusel.

---

## 8. El bucle de juego

```mermaid
stateDiagram-v2
    [*] --> Ronda
    Ronda --> TurnoActual
    TurnoActual --> ResolverAcciones
    ResolverAcciones --> SiguienteTurno
    SiguienteTurno --> TurnoActual
    SiguienteTurno --> FinDeRonda
    FinDeRonda --> Ronda
```

### 8.1 Iniciar una ronda

Al entrar en el tablero:

- La ronda comienza en la primera posición válida.
- El cronómetro empieza a contar cuando hay un turno activo.
- El panel superior muestra quién tiene el turno; el carrusel inferior añade anterior y siguiente con sus miniaturas.

### 8.2 Resolver el turno

Durante el turno:

1. Identifica el **turno actual** en el carrusel o en la flecha del track.
2. Aplica las acciones y estados que correspondan en la mesa.
3. Usa los menús para añadir enemigos, runas, cartas o cambios.
4. Modifica vida, estados y cubos desde las fichas.
5. Comprueba los avisos activos antes de pasar.

La app **no resuelve combates ni tiradas**; registra el estado para que la mesa no pierda el hilo.

### 8.3 Pasar al siguiente turno

Pulsa **Siguiente Turno**:

- El marcador avanza a la siguiente entidad activa.
- Si hay turnos extra en cola, se respetan.
- El botón **Añadir Activación** de la ficha del enemigo encola esos turnos extra; el carrusel los muestra marcados como **Adicional** y respeta el orden en que se añadieron.
- Al terminar la vuelta, comienza una nueva ronda.

### 8.4 Deshacer

**Deshacer turno** vuelve al estado anterior del cursor de iniciativa. Es útil para corregir un “siguiente” pulsado por error.

### 8.5 Cronómetro

- El tiempo del turno se muestra en `mm:ss`.
- Cambia a rojo a partir de **5:00**.
- El historial permite consultar tiempos acumulados por héroe.

### 8.6 Historial

El historial guarda hasta **300 eventos**:

- Aparición de enemigos.
- Cartas y runas.
- Cambios relevantes.
- Eventos de escenario.

Las invocaciones de enemigos fijos muestran su icono por tipo, su contador y el nombre del enemigo sobre el color de su anillo, sin insignia de color; no consumen el contador por color (N1, G1) de las invocaciones aleatorias, que conservan su insignia y nombre.

Puedes filtrar por tipo o buscar texto.

> **Captura sugerida:** secuencia de tres capturas: turno actual, siguiente turno y ronda nueva. Añadir flechas al cursor del track y al cronómetro.

---

## 9. Menús de apoyo

### 9.1 Enemigos

![Menú de enemigos](tutorial/assets/08-enemigos.webp)

Dos zonas principales:

#### Enemigos aleatorios

- Elige color y comportamiento.
- La app escoge un enemigo de las expansiones y versiones marcadas en **Expansiones incluidas** y **Versiones incluidas**; el resto no entra en el sorteo.
- Los **monstruos de escenario** (apariciones especiales, esbirros y comandantes de escenario) no aparecen en **Ver enemigos incluidos** ni entran en el sorteo aleatorio.
- Si hay un monstruo de escenario seleccionado, su **monstruo base** equivalente tampoco entra en el sorteo. Sin escenario seleccionado vuelve a estar disponible.
- Los enemigos aleatorios se usan como bolsa de candidatos.

#### Enemigos manuales

Permite buscar y filtrar por:

- Campaña.
- Tipo de monstruo de escenario (comandante, escenario, esbirro, etc.), solo al abrir el selector desde **Escenario**.
- Nombre.

El botón de acceso conserva su color como filtro implícito: **Jefe** muestra jefes, **Señor Supremo** sus cartas, etc. Las etiquetas de categoría bajo el nombre solo aparecen para esbirro, comandante y escenario, y usan el color de ese tipo.

Al añadir un enemigo:

- Se coloca en una posición libre del track.
- Recibe un anillo de color.
- Se registra en el historial.

#### Comandantes

Al añadir un comandante, la app pregunta por el **valor de PC** y el **multiplicador** de vida. La vida resultante se calcula como **(PC + multiplicador × número de héroes) × vida base**. También permite escoger la baraja manual o aleatoria; si se creó con una baraja propia, el panel de la ficha usa esa misma baraja.

La ficha del comandante incluye el panel **Mazo de ataque**:
- **Robar 1** añade una carta de ataque al track, en la posición de runa del comandante.
- **Barajar y robar** devuelve al mazo las cartas de ataque de ese comandante que ya están en el track y las descartadas, las baraja y reparte tantas como héroes haya.
- Muestra solo el número de cartas restantes.
- El estado del mazo, las descartadas y la baraja elegida se guardan con la partida.

El mismo panel se reutiliza en **señores supremos**, **héroes caídos** y **jefes**. En los jefes aparece debajo de la imagen, dentro de la columna izquierda; la vida queda en una fila inferior común.

#### Jefes

Los jefes pueden pedir:

- **Cubos de trauma**.
- **Cubos de maldición**.

La vida resultante se calcula con los valores propios del jefe. Algunos jefes tienen preguntas adicionales de consecuencias.

Los jinetes de Apocalipsis con mazo de ataque muestran sus cartas en la ficha del jefe. Las palabras clave aparecen resaltadas y las **X** se calculan con las runas del color de la carta. Las cartas equivalentes a Enlazar/Desenlazar Nodo y Carga con Montura actúan sobre los Nodos de Oscuridad activos, y **Orden de la Señora de la Guerra** permite invocar Espectros de Garoth respetando los límites habituales de 4 por enemigo y 12 en total.

#### Cartas de doble cara

Algunos enemigos tienen cara A y B. Haz clic en la carta para abrir la ficha y voltearla. La cara B puede cambiar valores y capacidades.

#### Zona de riesgo

Al final del menú hay acciones destructivas con confirmación:

- Resetear enemigos.
- Limpiar el track de enemigos.

---

### 9.2 Runas

![Menú de runas](tutorial/assets/06-runas.webp)

El menú se divide en:

1. **Cartas de runa**.
2. **Estado de la bolsa**.
3. **Añadir al medidor / manifestar / Oscuridad Inquieta**.
4. **Zona de riesgo**.

#### Cartas de runa

Incluye cartas como:

- Oscuridad de Caza.
- Asalto de Wermunggdir.
- Acecho del Rey Redivivo.
- Invadidos.
- Runas de Despertar.

Cada carta puede añadirse por cara A o B si existe. La app evita duplicados incompatibles cuando corresponde.

#### Bolsa y medidor

- **Extraídas**: fichas que ya han salido de la bolsa.
- **Total**: total inicial disponible.
- Cada color muestra sus fichas restantes.

#### Añadir runa al medidor

Puedes añadir una ficha de un color concreto o una ficha aleatoria.

#### Oscuridad Inquieta

Añade X runas de cada color al medidor de una vez. Puedes elegir entre 1 y 6; si un color no tiene suficientes fichas en la bolsa, se añaden las disponibles.

#### Manifestar

Coloca una runa manifestada según el flujo de la app.

#### Mecánicas de runas

- **Acecho**: activa la mecánica del Rey Redivivo.
- **Invadidos**: activa la mecánica de invasión.
- **Monstruo Huésped**: pasiva de robo de runas al derrotar enemigos.

Estas mecánicas muestran un aviso sobre el track y solo aparecen en la campaña a la que pertenecen.

#### Zona de riesgo

- Eliminar runa del medidor.
- Eliminar runa de la bolsa.
- Resetear runas.

Las acciones destructivas piden confirmación.

---

### 9.3 Nodos y áreas

El menú **Nodos** agrupa:

- **Pilas de runas**.
- **Pilas concentradas / niebla**.
- **Nodos de Oscuridad**.
- **Control de áreas**:
  - Barricadas.
  - Puntos de aparición.
  - Llaves rúnicas.
  - Rescate de aldeanos.

Cada panel permite añadir, activar, retirar o resolver. La zona de riesgo final permite resetear las mecánicas del menú.

---

### 9.4 Escenario

El menú **Escenario** contiene:

- **Monstruo de escenario**: elige uno de los disponibles para la campaña.
- **Incursión de Monstruos**: añade la carta y sus efectos.
- **Defensa**: añade la carta de defensa con marcador de tiempo.

La selección del monstruo condiciona algunas cartas de incursión. Si una carta necesita un monstruo y no hay ninguno seleccionado, el botón queda deshabilitado.

En Apocalipsis pueden estar activas varias cartas de incursión distintas (hasta 3 cartas de escenario). Cada carta que necesita un monstruo de escenario guarda el suyo, y puede cambiarse a otro de los permitidos desde la vista ampliada de la carta, bajo el panel de Fichas de Tiempo; al cambiarlo se libera el monstruo anterior si ya no lo usa otra carta. El menú **Escenario** muestra la lista de monstruos seleccionados, las cartas de incursión asociadas y los enemigos base que quedan excluidos del sorteo aleatorio.

Debajo de **Seleccionado** se muestra también su **monstruo base** y la indicación de que no se invocará. Mientras ese escenario siga activo, el monstruo base queda excluido del sorteo aleatorio; al quitarlo, vuelve a la bolsa.

En **Apocalipsis** aparecen además **Incursión Final** e **Incursión de Empírea**. Final necesita una **Ficha de Generación** activa del color manifestado; Empírea necesita una **pila de runas** y deja elegir cuál. La cara A de Empírea invoca un blanco Bisoño al azar. Si no hay ficha o pila disponible, no se invoca nada, pero la carta se voltea igualmente.

Las **pilas de runas** válidas incluyen tanto las pilas de Oscuridad como los **Nodos de Oscuridad activos**. Por eso cartas como **Incursión Atroz** cuentan un Nodo de Oscuridad activo que contenga la runa manifestada.

La carta **Guarida de la Guerrera** se voltea al terminar su turno, también cuando se añade desde el menú. Al resolver su turno invoca automáticamente: la cara A trae Espectros de Garoth según el número de héroes (1–2: 1, 3–4: 2, 5: 3) respetando los límites de 4 por enemigo y 12 en total; la cara B usa las consecuencias Enemiga/Aliada Avernal y Enemigo/Aliado Umbraliano para invocar un enemigo o un Acompañante. La comprobación de consecuencias se realiza al empezar el turno de la cara B por primera vez, no al voltear la carta; si faltan, se preguntan una sola vez y se guardan las respuestas afirmativas. Las parejas Enemigo/Aliado son excluyentes. Además se mantienen los botones manuales de invocación. Si la runa robada para esa invocación es azul, el Líder elige una de las Fichas de Generación disponibles.

Al final hay una **zona de riesgo** para quitar:

- El monstruo de escenario.
- Las cartas de incursión.
- Las cartas de defensa.

> **Captura sugerida:** menú Escenario con un monstruo seleccionado, la carta de incursión habilitada y la zona de riesgo al final.

---

### 9.5 Aliados

El menú **Aliados** permite:

- Añadir compañeros.
- Añadir mascotas.
- Añadir seguidores.
- Añadir Acompañantes (Cohort).
- Elegir el héroe activo al que se asocian.
- Abrir su ficha para vida, estados y capacidades.
- Resetear vida y estados.

En el track, el compañero aparece **detrás de su héroe** y participa en el orden de iniciativa. Las mascotas usan el mismo sistema de tarjeta.

---

### 9.6 Eventos y mecánicas especiales

Aquí se activan las mecánicas que no pertenecen a una escena concreta:

- **Sorpresa Enterrada**.
- **Monstruo Huésped**.
- **Ocuridad Eterna**.
- **Nube Letal** (Apocalipsis).
- **Mazos especiales** de Despertar:
  - PS del Navío Corrupto.
  - PS del Buque Cisne.
  - Asedio de Limiternia.
  - Sorpresa de Eradren.
- **La Muerte se Acerca** de Apocalipsis: mazo de 6 cartas formado por 1 evento y 5 cartas de Muerte Pálida, que se revela en orden al final de cada ronda, después de la Carta de Runa. La carta del track se titula “Muerte Pálida” y no muestra contador; la barra lateral usa el arte de la carta como fondo, cuenta solo las 5 cartas de muerte y muestra el nombre de la carta actual (“Evento”, “Muerte Pálida - 1”, etc.).
- **Batalla por Gil Garoth** de Apocalipsis: mazo de 9 cartas que se activa desde Eventos solo mientras haya al menos una carta de runa activa (se retira automáticamente si no quedan). Cada vez que una carta de runa roba runas se revela la siguiente carta y se aplica su efecto: la carta 1 solo muestra su texto; las cartas 2/4/6/8 colocan PNJ heridos en columna bajo su ficha de generación; las cartas 3/5/7 invocan batallones de Campeones; y la carta 9 permanece activa invocando Tiradores y Espectros de Garoth. Todas las invocaciones del mazo respetan los límites de 4 por enemigo y 12 en total. Los PNJ tienen el botón **Rescatar**, que comprueba la consecuencia correspondiente (Aliada Avernal o Aliado Umbraliano) e invoca al seguidor o retira el PNJ. La mecánica muestra la última carta en el panel lateral bajo la bolsa de runas y excluye a los Arqueros y Caballeros Esqueleto base del aleatorio mientras esté activa; el menú Escenario muestra ese aviso con su monstruo base.
- **Llamada a las Armas** de Apocalipsis: se activa desde **Eventos** y añade un panel lateral a la derecha del track con fondo de barricada. Tiene dos columnas, **PNJ Herido Avernal** y **PNJ Herido Umbraliano**, cada una con su icono y botón de añadir; los PNJ nuevos se apilan de arriba abajo. Al pulsar **Rescatar**, el PNJ se elimina y la app comprueba la consecuencia compartida correspondiente: Aliada Avernal para el PNJ Herido Avernal y Aliado Umbraliano para el PNJ Herido Umbraliano. Si no consta, pregunta si el grupo la tiene; al confirmarla (o si ya estaba activa), añade la consecuencia e invoca la Acompañante Cohort Surcadora Avernal o Condotierro Umbraliano. Si se rechaza, solo se elimina el PNJ. La mecánica se puede quitar desde la Zona de riesgo de Eventos.
- **Monstruos Distraídos** de Apocalipsis: se activa desde **Eventos** y añade un panel lateral con las caras **Distraído** y **Alerta**, sus iconos, un botón para voltear la cara y la opción interna **Abatir**, desactivada por defecto, cuya explicación se muestra desde un icono de información. En **Distraído** los enemigos ocultan sus capacidades en la ficha ampliada y ofrecen robar una carta del mazo de **Comportamiento Errático**; en **Alerta** se muestran con normalidad. Las cartas de ataque de comandante del track aparecen ocultas en Distraído y se revelan robando una carta; las de jefe no se ocultan. La **Incursión Atroz** no se activa en Distraído: salta su turno sin voltearse y se juega normal en Alerta. Invocar un jefe pasa la mecánica a Alerta. Si estando en Alerta no quedan enemigos en el track, la cara vuelve automáticamente a Distraído. El mazo se baraja de nuevo al agotarse.
- **Mazo Monstruos Polimorfos** de Apocalipsis: mecánica independiente que se activa desde **Eventos** y comparte el mazo de 8 cartas con Monstruos Distraídos. Al robar desde la ficha de un enemigo, si la carta es FURIA, ese Monstruo se activa y gana +2 de Ataque y +1 de Movimiento; desde el panel lateral la carta se muestra sin objetivo asociado. El mazo se puede barajar, reiniciar y quitar desde Eventos.
- **Hilo de Vida Compartido** de Apocalipsis: al activarse marca a los monstruos con Vida que ya están en el track; las cartas especiales sin Vida y los héroes caídos no se marcan, y los invocados después tampoco. Los marcados que lleguen a 0 de Vida permanecen en el track, incluso al llegar su turno, mientras alguno de los marcados siga vivo; cuando todos los marcados presentes están a 0, se retiran simultáneamente. Los eliminados por otras causas pueden desaparecer antes. Si se desactiva la mecánica, los marcados retenidos a 0 se retiran y vuelven las reglas normales.
- **Jinete del Hambre** de Apocalipsis: sus variantes muestran el aura **Aura Debilitada** en el panel de auras, con un botón **Manifestar** para manifestar 1 runa; además, cada vez que un héroe Recobra, el aura manifiesta 1 runa y avisa en el track. Al activar la escena Una Sorpresa Arruinada del capítulo 10 se comprueba el estado compartido **Ventaja** y se pregunta por él si no consta; al invocar al Jinete por otras vías no se pregunta. El panel para contar las maniobras evasivas del encuentro aparece solo con el Jinete del Hambre - Herido en juego, aunque no conste **Ventaja**. Su mazo de cinco cartas usa la ilustración del Jinete del Hambre como fondo en el track, resalta las palabras clave, calcula las X según las runas y reutiliza Absorber Nodo en Subyugación y Carga Torrencial; Matar de Hambre resuelve las condiciones del jefe y pregunta cuántas Fichas de Recurso se descartan a Alcance 1 para ganar 2 de Salud por ficha. El contador de daño de la Guarida del Hambre (cara B) se suma a la X de sus cartas de ataque, excepto Matar de Hambre, y las cartas afectadas muestran una insignia informativa; los datos del jefe de las cartas se conservan al recargar la partida.
- **Hermanos Lorennor y Uldannor** de Apocalipsis: son dos comandantes de escenario que se invocan a la vez; al añadir a uno se añade también al otro, y si alguno ya está en el track no se vuelven a colocar. Comparten una única baraja de ataque: las cartas de la mitad superior pertenecen al Héroe Lorennor y las de la mitad inferior al Héroe Uldannor, de modo que las consecuencias y efectos de cada carta recaen en el Hermano de esa mitad. Su invocación activa automáticamente el Hilo de Vida Compartido y marca a ambos; si ya estaba activo, se añaden a los marcados existentes sin sustituirlos.
- **Jinete de la Guerra - Encuentro Final** de Apocalipsis: al invocarlo, la app comprueba las consecuencias compartidas **Ojo Herido** y **Pata Herida**. Si no constan, pregunta si el grupo las tiene; si constan o se confirman, deja elegir un color para devolver a la bolsa sus runas del medidor: azul o verde por Ojo Herido, o naranja o rojo por Pata Herida. Solo se retiran las runas del color elegido y se elimina la consecuencia. Ambas opciones son independientes y se puede rechazar.
- Al activarlo, la mecánica aparece como **carta en el track**, en la posición de Runa de la línea inferior. Muestra el título, las cartas restantes y la carta actual; al pulsarla abre la carta revelada. Cuando llega su turno, recibe el borde y el indicador de turno como cualquier otra entidad, y el carrusel la muestra como **Evento · Turno actual**.

Las mecánicas muestran un aviso persistente sobre el track. Algunas solo están disponibles en su campaña; por ejemplo, Ocuridad Eterna pertenece al juego base.

> **Captura sugerida:** menú Eventos con el aviso de Ocuridad Eterna activo y el aviso correspondiente sobre el track.

---

### 9.7 Capítulos y escenas

![Menú de capítulos agrupado por expansión](tutorial/assets/05-escenas.webp)

El menú se llama **Capítulos**. La jerarquía es **Acto → Capítulo → Escena**: solo Apocalipsis usa actos; en el resto cada grupo muestra capítulos y, si procede, escenas anidadas bajo su capítulo. Los grupos están separados por **juego o expansión**:

- Juego base.
- Despertar.
- Luccanor.
- El Mundo Sombrío.
- Desierto Avernal.
- El Ascenso del Dragón No Muerto.
- Futuras expansiones.
- Apocalipsis, agrupado por **actos** (Acto 1: Peste, etc.) y con la bandera de cada Jinete como icono del grupo.

El **Acto 2: Guerra** incluye los capítulos 6 (El León y El Cordero), 7 (La Caída) con la cutscene 7B (Sepultura Desenterrada), 8 (Asaltando el Hogar de la Jinete) con la cutscene 8B (Un Momento Liberador) y 9 (El Festival Nefasto). Los capítulos 8 y 9 son secuenciales.

El **Acto 3: Hambre** incluye los capítulos 10 (Sorpresa Arruinada) con la cutscene 10B (Una Sorpresa Arruinada), 11 (La Fortaleza Hambrienta) con la cutscene 11B (El Ascenso Final) y 12 (La Liberación de Rionegro) con las cutscenes 12B (Un Giro de los Acontecimientos), 12C (Tragarse el Orgullo) y 12D (Los Últimos en Pie). Los capítulos 11 y 12 son secuenciales. El capítulo 10 activa **Monstruos Distraídos** en Distraído y el capítulo 11 lo mantiene en Alerta. La cutscene 10B permite retirar enemigos y Nodos de Oscuridad, añade al Jinete del Hambre - Herido conservando el medidor y pasa el turno al siguiente Héroe; la 11B invoca a los Hermanos Uldannor y Lorennor y pregunta por «Fantasmas de Vidas Pasadas»; la 12B y la 12D aplican daño por Héroe al jefe y la 12C anota «Tragarse el Orgullo».

Cada grupo:

- Está **plegado por defecto**.
- Muestra imagen, nombre y resumen de capítulos/escenas.
- Se despliega al pulsar la cabecera.
- Ordena sus capítulos por número. Las escenas con letra (`02b`, `02c`, `08b`…) aparecen anidadas debajo de su capítulo numérico, que también se puede activar por separado.
- En Apocalipsis los capítulos `4A`, `4B` y `5` son capítulos independientes del acto, no escenas hijas.

#### Activar un capítulo o una escena

Pulsa un capítulo o una escena hija para aplicar su preparación. Según el caso, la app puede:

- Reiniciar enemigos, runas y tablero.
- Conservar las runas del track.
- Eliminar compañeros no permitidos.
- Añadir enemigos según el número de héroes.
- Añadir cartas de runa o incursión.
- Activar un Nodo de Niebla.
- Activar un jefe.
- Preguntar por estados, trauma o maldición.

#### Capítulos secuenciales

Algunos capítulos están pensados para jugarse seguidos:

- Conservan las runas del track.
- Limpian estados no permitidos.
- Mantienen trauma y maldición.
- Reinician enemigos u otros elementos.

La app muestra un aviso/resumen cuando aplica la escena.

En **Apocalipsis**, los capítulos secuenciales aplican las reglas de aventura secuencial: retiran nodos y pilas, recuperan cubos de acción y vida, conservan solo **Inspiración** y **Fragmento de Alma** entre los estados alterados, descartan mascotas y Acompañantes (Cohort), curan seguidores y compañeros que quedan, retiran cartas y mecánicas especiales, reinician el turno y permiten recolocar las runas del medidor. Las escenas de Apocalipsis solo aparecen al jugar esa campaña con la expansión activa.

Los capítulos secuenciales son el 5, 11, 12 y 13 del juego base, el 2 de La Ruina de Luccanor y los capítulos secuenciales de Apocalipsis (4A, 4B, 5, 8, 9, 11 y 12).

Los capítulos secuenciales de cualquier expansión llevan un **sello rojo** junto al título. Al pasar el ratón sobre el icono se muestra un resumen de lo que hace el capítulo. El capítulo no secuencial inmediatamente anterior al inicio de una sucesión secuencial muestra el mismo sello con un **halo dorado** y una explicación que indica que el siguiente capítulo inicia la sucesión. Las escenas hijas no llevan este sello y aparecen en el menú con un tono de color más claro que su capítulo.

#### Escenas anidadas con letra

Las escenas con letra (`01b`, `02b`, `02c`…) suelen ser continuaciones y aparecen debajo de su capítulo numérico. Su comportamiento puede variar: algunas no reinician el tablero, otras sí. Comprueba siempre el resumen y las confirmaciones.

> **Importante:** activa una escena solo cuando vayas a empezar ese capítulo. La preparación modifica el estado actual.

---

### 9.8 Menú de Efectos

El botón **Efectos**, situado justo antes de **Compendio**, reúne todo lo que está activo en la partida:

![Menú de Efectos con auras, consecuencias y estados](tutorial/assets/11-efectos.webp)

- **Auras** (ámbar): el aura de cada héroe, con su capacidad y efecto.
- **Consecuencias** (rosa): las compartidas del grupo, incluida la marca **Especial** de *Héroe corrupto*.
- **Estados** (azul): los compartidos y los de cada héroe, con sus contadores `×N`.

Desde cada columna puedes añadir un efecto, desplegar sus detalles o retirarlo. Los selectores respetan la campaña, las expansiones activas y el rol del héroe. Al final, la **zona de riesgo** permite **Reiniciar efectos**, que borra todas las auras, consecuencias y estados de la partida.

> **Consejo:** usa este menú para revisar el estado completo del grupo antes de una fase de campamento o de cambiar de capítulo.

### 9.9 Menú de juego

El botón **Menú de juego** reúne:

| Opción | Uso |
|---|---|
| **Partidas** | Guardar, cargar, exportar e importar |
| **Música** | Control de música, si está disponible |
| **Ver contenido de otras campañas** | Muestra contenido de otra caja sin cambiar la partida |
| **Inicio** | Vuelve a la portada |
| **Volver a configuración** | Cambia idioma, expansiones o reglas |
| **Historia** | Abre el Seguimiento de Historia: objetos compartidos y registro de campaña |
| **Fase de Campamento** | Limpia el track, cura al grupo y guarda |
| **Aventura Secuencial** | Prepara el siguiente capítulo conservando recursos |
| **Reiniciar partida** | Reinicio por grupos |

El menú **Efectos** no está dentro de este desplegable: es el botón teal de la barra superior, situado justo antes de **Compendio**.

---

## 10. Héroes, estados y recursos

![Ficha ampliada de héroe](tutorial/assets/09-ficha-heroe.webp)

Haz clic en la tarjeta de un héroe para abrir su ficha ampliada. Desde ella puedes consultar y modificar:

- **Vida actual y máxima**.
- **Estados alterados**.
- **Cubos de acción**.
- **Trauma y maldición**.
- **Habilidades y capacidades**.
- **Equipo y objetos**.
- **Recursos de clase**: Concentración, Ki, Furia, Fruto de Vida.

### Estados más habituales

| Estado | Para qué sirve |
|---|---|
| **Escudo** | Protección acumulable |
| **Ki** | Recurso de monje |
| **Concentración** | Recurso general |
| **Fruto de Vida** | Recurso de druida |
| **Furia** | Recurso de bárbaro |
| **Entropía** | Recurso especial |
| **Veneno, Quemadura, Hemorragia** | Condiciones de daño |
| **Derribo, Aturdimiento, Lentitud** | Condiciones de control |
| **Sigilo, Fragilidad, Restricción** | Estados defensivos o limitantes |

Los estados alterados se muestran junto a la vida del héroe y en la ficha ampliada. La ficha se divide en dos zonas: todo lo que hay hasta la gestión de la vida y, debajo, el **Diario de Campaña**, que agrupa cubos, habilidades, compañeros, equipo, almacén, auras, consecuencias, estados y tiempo total con un fondo diferenciado.

Cada campaña y expansión tiene su propio catálogo de **auras**. Cada héroe puede tener **una sola**: al recibir un cubo de Trauma o al elegir otra, la anterior se elimina. El líder escoge las suyas y las de grupo; el resto solo las individuales. Algunas auras del líder son privadas y otras se muestran a todo el grupo. Durante el turno del héroe, el track muestra un aviso con su nombre, el aura y la capacidad; las auras de grupo aparecen también en los turnos de los demás héroes. El juego base incluye 20; Un Mundo Sombrío aporta **Determinación**; Despertar añade 32, entre ellas **Hechizo Antiguo**, que puede elegir cualquier héroe y afecta a todo el grupo; Apocalipsis aporta 13 (3 de líder y 10 individuales), como **Justiciar** y **Último en Pie**. El selector separa el contenido por campaña y expansión.

Los jefes también pueden tener **auras pasivas**: aparecen en un panel bajo su banner y en su ficha ampliada. El **Jinete de la Peste** tiene **Aura Enfermiza**; el **Jinete de la Guerra** tiene **Aura Imponente**, que **Activa al Esbirro con más salud** cada vez que un Héroe realiza **Recobrar**. Si hay empate entre Esbirros, el Líder del Grupo elige cuál se Activa.

En Apocalipsis, los jinetes usan la **bandera de su acto** como fondo estilizado de su imagen, tanto en el banner como en el track y en la ficha ampliada. El fondo se adapta a la silueta horizontal del jefe con un degradado y el color del acto para que la figura quede integrada.

Las **consecuencias (Outcomes)** compartidas se anotan sin límite, no se repiten y viven en el **Seguimiento de Historia**. La mayoría aparecen en el Diario de Campaña de todos los héroes; las marcadas como individuales se gestionan solo en la ficha de su líder o de su héroe. El juego base incluye 15, Despertar 14 y Apocalipsis 33; de estas últimas, *Herida Profunda* es solo del líder y *Mordido* es individual. *Héroe corrupto* es especial: al seleccionarla se completa con el héroe que ocupa el rol de Líder («Héroe Corrupto - Vorn»). Cada campaña usa su propio catálogo y el selector agrupa las expansiones activas.

Los **estados (Status)** son independientes de los estados alterados. Se pueden acumular sin límite y se puede repetir el mismo estado varias veces, con un contador; todos se retiran al iniciar la siguiente **Fase de Campamento**. Hay 58 base, 7 de las expansiones del juego base, 33 de Despertar y 89 de Apocalipsis. El líder puede elegir los suyos y los de grupo; el resto solo los individuales; los de grupo del líder y los estados compartidos se ven en la ficha de todos. Apocalipsis aporta 67 compartidos y 22 individuales. Algunos no tienen capacidad y se muestran únicamente con su nombre. Durante el turno del héroe, sus estados activos aparecen sobre el track con sus nombres y un desplegable de detalles. El selector agrupa el contenido base, cada expansión activa y los compartidos de cada campaña.

### Cubos de acción

Los cubos se recobran y se gastan durante la partida. La app permite marcarlos y consultarlos. En el campamento o al reiniciar héroes se recuperan al máximo.

### Compañeros y seguidores

- Se añaden desde **Aliados**.
- Se colocan detrás de su héroe.
- Tienen vida, estados y ficha propia.
- Los seguidores se gestionan con el mismo flujo.
- El menú y las fichas están disponibles en español e inglés: tipos, alias, estados, avisos y botones se traducen.
- El roster se filtra por campaña: el juego base no muestra seguidores; **Despertar** tiene seis y **Apocalipsis** diez (seis seguidores y cuatro **Acompañantes**). La vista previa de otras campañas permite consultar los dieciséis.
- En Apocalipsis, **Robin Rising** permite elegir entre los perfiles **Herido** y **Sano**; el resto tiene un perfil único.
- Los **Acompañantes** funcionan igual que los seguidores en el track y en el turno, pero no se guardan entre aventuras: no se añaden al campamento, no se restauran con la partida y se eliminan al reiniciar. Pueden invocarse repetidamente y cada copia tiene su propio turno.
- Nombres, epítetos, perfiles y capacidades cambian con el idioma de la interfaz.
- Los estados alterados de la ficha se gestionan con iconos, contador y botones ±, igual que en héroes y enemigos.

---

## 11. Enemigos, comandantes y jefes

Haz clic en una carta de enemigo para abrir su ficha. Desde ella puedes:

- Consultar vida, ataque, movimiento e inmunidades.
- Cambiar vida (los **Jefes** incluyen botones **−10** y **+10** adicionales).
- Añadir o quitar estados.
- Voltear cartas de doble cara.
- Eliminar el enemigo del track.

La ficha ampliada coloca a la derecha de la imagen el panel **Estadísticas** (vida, ataque, movimiento, inmunidades y capacidades) y, debajo, **Estados**. Los estados no tienen scroll interno: se muestran todos y la imagen crece hasta igualar el alto de los paneles. Las inmunidades van en chips oscuros con su icono y descripción, las capacidades se compactan en una columna y la vida usa botones más pequeños. El **Anillo del enemigo** es desplegable: su cabecera muestra el anillo actual y, al pulsarla, aparecen los colores, quitar e intercambiar. En inglés se muestran como **Stats** y **Statuses**.

Las inmunidades ganadas mediante cartas de ataque con capacidad **PASIVA** (por ejemplo, la inmunidad a Quemadura de **Infierno**) se muestran también en la carta del track y en el banner del jefe, no solo en la ficha ampliada.

### Diferencia entre categorías

| Categoría | Comportamiento en la app |
|---|---|
| **Bisoño / Soldado / Veterano / Campeón** | Enemigos normales; se apilan en el track |
| **Comandante** | Pregunta PC y coloca cartas de ataque |
| **Señor Supremo** | Usa baraja propia |
| **Jefe** | Banner destacado, preguntas de trauma/maldición y cartas de jefe |
| **Héroe caído** | Carta especial de héroe derrotado |
| **Escenario** | Se coloca desde el menú Escenario o una escena |

### Jefes con preguntas

Al añadir un **Jefe** manualmente desde el menú, la app pregunta si se limpia el **Medidor de Iniciativa de Enemigos** o se conserva el estado actual. **Limpiar** retira los enemigos y las runas colocadas; **Dejar actual** mantiene ambos. Los jefes invocados por una escena conservan la limpieza automática.

Al invocar un jefe, la app puede preguntar por cubos retirados:

- **Trauma**: aumenta la vida según el valor del jefe.
- **Maldición**: aumenta la vida según el valor del jefe.

Ejemplos implementados:

- **Wermunggdir**: +10 por trauma, +2 por maldición.
- **Aral’hezec**: +5 por trauma, +1 por maldición.

### Banner del jefe

Si hay un jefe activo, aparece una ficha grande sobre el track con:

- Retrato ajustado al marco.
- Nombre.
- Vida y barra.
- Inmunidades.
- Acceso a su ficha.
- Botón para compactar/expandir.

### Ataques encadenados

Algunas cartas de jefe incluyen “ejecuta todos los ataques”. La app muestra debajo los ataques calculados según la runa de la carta, por ejemplo:

- Aliento de Dragón.
- Golpe de Alas.
- Golpe de Cola.

El valor de X se calcula automáticamente.

> **Captura sugerida:** ficha de un jefe con el retrato, la barra de vida, las inmunidades y el desplegable de ataques.

---

## 12. Runas, oscuridad y economía de fichas

La app distingue tres zonas:

1. **Bolsa**: fichas disponibles.
2. **Track/medidor**: fichas extraídas o colocadas.
3. **Pilas, nodos y áreas**: fichas agrupadas para mecánicas concretas.

### Reglas de uso

- Añadir una runa al medidor descuenta una ficha de la bolsa.
- Algunas acciones devuelven fichas, otras las descartan.
- Las runas del track pueden conservarse entre capítulos secuenciales.
- Las cartas de runa no siempre vuelven a la bolsa al retirarse.
- La bolsa muestra el total por color para detectar desajustes.

### Fichas de Tiempo

- Al inicio del turno de una carta con Fichas de Tiempo se retira una ficha y se avisa.
- En héroes, enemigos y runas la mecánica se resuelve con normalidad.
- En las runas e incursiones puedes activar **Saltar turno al llegar a 0** desde su panel de Fichas de Tiempo.
- En **Incursión Atroz**, la vista ampliada ofrece **No voltear al llegar su turno** para mantener la cara actual cuando le toque actuar; el botón Voltear sigue funcionando manualmente.
- Por defecto la opción está desactivada y el turno no se salta.

### Fichas de Mecánica Especial

- En las cartas de runa e incursión de **Apocalipsis** aparece un segundo panel morado, con el icono de **Mecánica Especial**, para añadir, quitar o reiniciar sus fichas.
- Al llegar el turno de la carta se retira una ficha automáticamente. Cuando el contador llega a 0 se muestra un aviso.
- No tiene casilla para saltar el turno: la carta sigue resolviendo su mecánica con normalidad.
- El contador también se muestra como insignia sobre la carta en el track.

### Pilas y nodos

- **Pila de runas**: agrupación de runas que se puede activar, devolver o usar en combate estrecho.
- **Pila concentrada / niebla**: nodo con runas y efectos de área.
- **Nodo de Oscuridad**: mecánica de campaña posterior.

### Ocuridad Eterna

Cuando está activa:

- Todas las casillas están bajo Oscuridad.
- Los enemigos invocados ganan **+2 al ataque**.
- El ataque se muestra como valor original/modificado, por ejemplo `5/7`.

Solo aparece en el juego base.

### Nube Letal

Mecánica especial de Apocalipsis. Mientras está activa:

- Todos los personajes pierden la inmunidad a **VENENO**, sin importar su origen.
- La inmunidad desaparece también de la ficha del enemigo y de sus estados disponibles.
- Se muestra un aviso persistente sobre el track.
- El estado se guarda con la partida y se desactiva al reiniciar.

---

## 13. Guardados, exportación e importación

![Pantalla de partidas guardadas](tutorial/assets/07-guardados.webp)

### Autoguardado

La app guarda automáticamente el estado en `localStorage`:

- Track.
- Turno y ronda.
- Enemigos.
- Runas y fichas.
- Héroes y estados.
- Campamento: objetos, nombre del grupo, registro de historia, consecuencias compartidas y estados.
- Seguidores reclutados en el campamento. Los **Acompañantes** quedan fuera a propósito: no se guardan ni se restauran.

### Partidas manuales

- Puedes guardar hasta **10 partidas** con nombre.
- Cada guardado completo incluye la configuración, el estado del track, el registro de historia y los seguidores reclutados.
- El alcance **solo configuración** conserva el nombre del grupo y el registro de historia (viven dentro de la configuración), pero no el roster de seguidores.
- El indicador superior muestra el espacio usado.

### Exportar

Tres alcances:

| Exportación | Contenido |
|---|---|
| **Partida completa** | Configuración + track + estado + seguidores reclutados |
| **Solo configuración** | Campaña, expansiones, héroes, roles, enemigos, nombre del grupo y registro de historia |
| **Solo track** | Estado actual de la partida, incluidos los seguidores reclutados |

### Importar

1. Pulsa **Importar JSON**.
2. Selecciona el archivo.
3. La app valida y sanea los datos contra los catálogos actuales.
4. Las entradas desconocidas se descartan.
5. Los guardados de versiones 1–3 siguen siendo compatibles; si son antiguos y no traen seguidores, se cargan sin ellos.
6. Se aplica el guardado. Una partida completa restaura también el campamento de seguidores.

### Limitaciones

- No hay sincronización entre dispositivos.
- Limpiar los datos del navegador borra las partidas no exportadas.
- El espacio es limitado; la app avisa al acercarse al límite.
- El alcance **solo configuración** no incluye los seguidores reclutados: usa **partida completa** si quieres viajar con todo.

> **Consejo:** exporta una copia antes de un jefe, un cambio de campaña o una actualización importante.

---

## 14. Reiniciar partida

El reinicio está agrupado para evitar opciones excesivas:

| Opción | Qué reinicia |
|---|---|
| **Reiniciar runas** | Runas, fichas, pilas, nodos y mecánicas activas. Activado por defecto |
| **Héroes, compañeros, mascotas y seguidores** | Vida, estados, recursos y cubos. Desactivado por defecto |
| **Reiniciar enemigos** | Enemigos, cartas de ataque y monstruo de escenario. Activado por defecto |
| **Mecánicas Especiales** | Sorpresas, mazos, cañones, Visión Clara y aldeanos. Activado por defecto |
| **Auras, consecuencias y estados** | Efectos de todos los héroes y los compartidos del grupo. Desactivado por defecto |

Por defecto se marcan **Reiniciar runas**, **Reiniciar enemigos** y **Mecánicas Especiales**; héroes y efectos quedan desmarcados.

Siempre se reinician:

- Turno.
- Historial.
- Sesión de turno.
- Puntos de generación.
- Cañones mágicos.
- Asedio y Jabalí Parpadeante.

**Reiniciar héroe** desde su ficha también elimina sus auras, estados, estados alterados, trauma y maldición, y borra las consecuencias y los estados compartidos del grupo. Si quieres conservar los efectos al reiniciar la partida, desmarca **Auras, consecuencias y estados**.

---

## 15. Historia y aventura secuencial

### Seguimiento de Historia

![Seguimiento de Historia con el registro de Apocalipsis](tutorial/assets/10-campamento.webp)

El **Seguimiento de Historia** guarda objetos compartidos del grupo y el registro de la campaña. Es un almacén común, no una tienda.

El diálogo se organiza de arriba abajo: nombre del grupo centrado; seguimiento de historia de la campaña, medidor de runas y seguidores reclutados; panel compartido de consecuencias (solo juego base) junto a los estados (Status) del héroe; y, al final, los objetos. En **Apocalipsis** aparecen además la **Ruta del Legado** (cuatro caminos en 2 columnas × 2 filas, con tres niveles cada uno), los rasgos del **Héroe de Darem** (Héroe Popular y Caballero de Amira son excluyentes) y las **Repercusiones**, con una columna por acto para escribir líneas propias.

La fila superior se adapta a la campaña: **Despertar** y **Apocalipsis** muestran **Seguidores Reclutados**; Apocalipsis lo hace siempre, aunque todavía esté vacío, porque los seguidores se introducirán más adelante. El juego base oculta ese bloque.

### Fase de Campamento

La fase de campamento:

- Limpia el track.
- Cura al grupo.
- Guarda la partida.
- Deja la configuración de héroes y roles disponible.

### Aventura Secuencial

La aventura secuencial:

- Conserva recursos.
- Recoloca runas.
- Guarda el estado.
- Permite continuar con el siguiente capítulo.

En Apocalipsis, la limpieza de estados elimina todos los estados alterados salvo **Fragmento de Alma** (estado de héroe de uso único, máximo 1). En el resto de campañas se conservan Escudo, Ki, Concentración, Fruto de Vida, Furia y Entropía.

Usa esta opción entre capítulos cuando quieras mantener la progresión sin empezar de cero.

---

## 16. Visualización, accesibilidad y rendimiento

### Vistas

- **Tablero**: cartas apiladas alrededor de la barra.
- **Lista**: filas compactas con desplegables.
- **Vista simplificada**: enemigos como fichas pequeñas.
- **Modo presentación**: oculta controles secundarios.
- **Cartas apiladas**: al pasar el ratón, la carta crece y pasa al frente de su columna; al salir recupera su posición.
- **Insignias del héroe**: tres indicadores flotantes muestran aura, consecuencias y estados; al enfocarlos se despliega el listado completo.

### Ajustes visuales

- **Zoom**: cambia el tamaño del tablero.
- **Densidad**: reduce cartas y separaciones.
- **Solape**: acerca las cartas de una pila.
- **Paneles debajo**: reorganiza la pantalla en pantallas estrechas.
- **Controles del track**: oculta la barra de herramientas.

### Accesibilidad

- La app usa texto además de color.
- Los menús tienen etiquetas ARIA.
- Los botones tienen estados `aria-pressed` o `aria-expanded`.
- El foco se mantiene visible.
- El idioma se puede cambiar en caliente.

> **Captura sugerida:** comparativa lado a lado de vista normal, compacta y simplificada.

---

## 17. Estrategias de uso recomendadas

Estas son estrategias para sacar partido a la app, no tácticas del juego:

1. **Configura una vez** las expansiones y la versión de reglas.
2. **Exporta** antes de un jefe o de un cambio de capítulo.
3. **Usa guardados con nombre** para “antes del boss”, “campamento” y “final de sesión”.
4. **Activa la escena** solo al empezar el capítulo.
5. **Añade el jefe al final** de la preparación de la escena.
6. **Usa enemigos manuales** para criaturas concretas que no quieras sortear.
7. **Revisa la bolsa** después de cada escena secuencial.
8. **Usa la vista simplificada** cuando haya muchos enemigos.
9. **Usa modo presentación** si juegas con una pantalla compartida.
10. **Exporta el historial** si quieres conservar la crónica de la sesión.

---

## 18. Problemas frecuentes

### “No me deja entrar al tablero”

La ruta `/init` exige al menos un héroe. Si no hay héroes, la app redirige a la configuración.

### “He perdido la partida”

Comprueba:

1. Que estás en el mismo navegador y dispositivo.
2. Que no has limpiado los datos del sitio.
3. Si tienes un JSON exportado, impórtalo.

### “No veo una carta o un enemigo”

- Revisa las expansiones activas.
- Revisa la campaña seleccionada.
- Comprueba los filtros del selector manual.
- En escenas, despliega el grupo de la expansión correcta.

### “Un aviso no se ve”

Los avisos persistentes se apilan encima del track. Si hay varios, se muestran en vertical. Desplázate al inicio del track si hay mucho contenido.

### “La bolsa no cuadra”

- Revisa las fichas extraídas.
- Comprueba si una escena consumió runas para pilas o puntos de aparición.
- Usa la zona de riesgo de Runas solo si quieres reiniciar la economía.

### “El guardado importado no carga”

La app valida los datos. Un archivo de otra versión puede tener entradas desconocidas; se descartan. Exporta de nuevo desde la versión actual.

### “La app va lenta con muchas cartas”

- Activa la vista simplificada.
- Reduce la densidad.
- Baja el zoom.
- Cierra menús abiertos.
- En móvil, usa la vista Lista.

---

## 19. Lista de comprobación rápida

### Antes de la sesión

- [ ] Expansiones correctas.
- [ ] Versión de reglas correcta.
- [ ] Héroes y roles asignados.
- [ ] Enemigos y comportamientos configurados.
- [ ] Guardado/exportación reciente.

### Al empezar un capítulo

- [ ] Escena correcta.
- [ ] Confirmar el resumen de preparación.
- [ ] Revisar runas del track.
- [ ] Revisar enemigos y jefe.
- [ ] Revisar avisos activos.

### Durante el turno

- [ ] Turno actual identificado.
- [ ] Vida y estados actualizados.
- [ ] Cubos y recursos actualizados.
- [ ] Cronómetro visible.
- [ ] Siguiente turno solo cuando la mesa haya terminado.

### Al terminar

- [ ] Guardar con nombre.
- [ ] Exportar copia.
- [ ] Anotar incidencias en el historial.
- [ ] Cerrar sesión o dejar el estado preparado para continuar.

---

## 20. Guía de figuras y capturas para la ayuda

| Figura | Archivo | Qué debe mostrar | Anotaciones recomendadas |
|---|---|---|---|
| 1 | `tutorial/assets/01-inicio.webp` | Portada | Continuar, Configurar, Partidas, Tutorial, idioma |
| 2 | `tutorial/assets/02-configuracion.webp` | Expansiones | Activa/inactiva, versión de reglas, guardado |
| 3 | `tutorial/assets/03-seleccion.webp` | Asistente | Pasos, campaña, héroes, roles, enemigos |
| 4 | `tutorial/assets/04-tablero.webp` | Tablero | Menús, barra, pilas, bolsa, carrusel |
| 5 | `tutorial/assets/05-escenas.webp` | Capítulos | Grupos con jerarquía de actos, capítulos y escenas |
| 6 | `tutorial/assets/06-runas.webp` | Runas | Cartas, bolsa, medidor, masa, zona de riesgo |
| 7 | `tutorial/assets/07-guardados.webp` | Partidas | Guardar, exportar, importar, historial |
| 8 | `tutorial/assets/08-enemigos.webp` | Enemigos | Aleatorios, manuales, filtros, zona de riesgo |
| 9 | `tutorial/assets/09-ficha-heroe.webp` | Ficha de héroe | Vida, estados, cubos, trauma, maldición |
| 10 | `tutorial/assets/10-campamento.webp` | Campamento | Nombre, historia, runas, seguidores, Ruta, Daren, Repercusiones |

### Capturas adicionales recomendadas

- Ficha de enemigo con inmunidades y botón de volteo.
- Banner de jefe con retrato e inmunidades.
- Menú de Escenario con monstruo, incursión y defensa.
- Diálogo de reinicio de partida con sus cinco grupos y sus valores por defecto.
- Fase de Campamento.

### Diagramas recomendados

- Flujo de inicio y configuración.
- Bucle de turno.
- Árbol de decisión de escenas (normal, secuencial, evento con letra).
- Mapa de menús del track.
- Leyenda de colores e iconos.

---

## 21. Glosario

| Término | Definición |
|---|---|
| **Track** | Tablero de iniciativa con 11 posiciones |
| **Slot** | Posición del track |
| **Ronda** | Una vuelta completa al orden de iniciativa |
| **Turno** | Activación de una entidad |
| **Iniciativa** | Orden en el que actúan héroes, enemigos y runas |
| **Runa** | Ficha de color que se extrae de la bolsa |
| **Bolsa** | Fichas disponibles |
| **Medidor** | Runas colocadas en el track |
| **Pila** | Conjunto de runas agrupadas |
| **Nodo** | Agrupación de oscuridad/niebla con efecto de área |
| **Compañero** | Criatura asociada a un héroe |
| **Mascota** | Compañero de tipo mascota |
| **Seguidor** | Aliado que sigue a un héroe |
| **PC** | Valor de poder de un comandante |
| **Escena** | Preparación automática de un capítulo |
| **Campaña** | Caja principal: base, Despertar o Apocalipsis |
| **Expansión** | Contenido adicional de una campaña |

---

## 22. Cierre

Ya conoces el flujo completo:

1. Configurar.
2. Crear la partida.
3. Preparar la mesa.
4. Jugar los turnos.
5. Gestionar runas, enemigos, héroes y escenario.
6. Guardar y exportar.

La mejor forma de aprender es hacer una partida de prueba con un héroe, un enemigo y una runa. Cuando domines ese ciclo, añade compañeros, jefes y escenas.

> **Regla de oro:** si algo no cuadra, revisa el estado antes de reiniciar. La app conserva mucho contexto y casi siempre es más rápido corregir que empezar de cero.

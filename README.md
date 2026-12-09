# Drunagor Turn Tracker V2

Aplicación web para dirigir las partidas de **Chronicles of Drunagor**: iniciativa,
turnos, runas, estados alterados, enemigos y escenario en una sola pantalla.

> **En producción:** <https://jcarlosorte.github.io/DrunagorTurnTrackerV2/>

Es una SPA local-first: funciona sin cuenta y sin conexión una vez cargada. Las
partidas se guardan en el navegador y se pueden exportar como JSON.

## Características

- **Tablero de iniciativa** con vista de tablero o lista, zoom, ajuste al ancho,
  modo presentación y densidad de cartas configurable.
- **Turnos** de héroes, enemigos y runas: panel compacto integrado en la barra
  superior con ronda, miniatura, tipo y nombre de la entidad, cronómetro y acciones
  Siguiente/Deshacer. El selector Tablero/Lista es un único icono dentro de los
  controles, junto a mostrar/ocultar y la bolsa; el carrusel inferior muestra
  anterior, actual y siguiente con miniatura.
- **Cronómetro** por turno (`mm:ss`, en rojo a partir de 5:00) y tiempo total por
  héroe, consultable en el historial.
- **Historial** de hasta 300 eventos con filtros por tipo y búsqueda.
- **Enemigos**: alta aleatoria por color respetando las expansiones y versiones
  incluidas (los monstruos de escenario quedan fuera del listado y del sorteo),
  comandantes aleatorios con vida calculada por PC y multiplicador, alta manual con buscador,
  filtro de campaña y acceso filtrado por color (sin selectores de color/categoría),
  bolsa de colores, jefes con inmunidades y ficha ampliada con **Estadísticas** y
  **Estados** sin scroll, imagen adaptable, inmunidades con icono y anillo desplegable.
- **Mazos de ataque**: panel bajo la imagen del comandante o del Jabalí, a la izquierda de la vida, con cartas restantes y robar 1; los comandantes añaden barajar y robar según héroes. El estado se guarda con la partida y se puede deshacer; respeta la baraja manual o aleatoria elegida al invocar.
- **La Muerte se Acerca**: mazo de 6 cartas de Apocalipsis que se revela en orden al final de la ronda, tras la Carta de Runa, con su texto completo en español e inglés y panel lateral para consultar la carta actual.
- **Runas**: cartas de runa (oscuridad, asalto, rey redivivo, huésped, invadidos),
  estado de la bolsa, manifestar, fichas, Oscuridad Inquieta (+1 a +6 por color) y zona
  de riesgo con confirmaciones.
- **Nodos y áreas**: pilas de runas, nodos de niebla, barricadas, puntos de
  aparición, llaves rúnicas y rescate.
- **Escenario**: monstruo de escenario, su monstruo base equivalente y cartas de incursión y defensa. El monstruo base queda excluido del sorteo aleatorio mientras haya un escenario seleccionado.
- **Héroes**: vista ampliada con vida, estados alterados, cubos de acción y equipo;
  edición de estados, vida y dados, y reinicio de la ficha (vida, estados, recursos y cubos).
- **Selección de héroes**: agrupada por clase con su icono y color, búsqueda y orden
  por clase (agrupado) o por nombre (lista plana).
- **Recursos por clase**: Concentración para todos, Ki del monje, Furia del bárbaro y
  Fruto de vida del druida, con un máximo de 4 fichas cada uno.
- **Habilidades y capacidades**: los rombos de cada habilidad viven dentro de su cubo de
  acción y el rol de mazmorra debajo de los cuatro, con color elegido al marcarlo; tres
  capacidades de clase de tres rombos cada una, con nombre libre, y almacén de objetos.
- **Seguimiento de Historia** (menú **Historia**): objetos compartidos (hasta 30), medidor
  de runas, seguidores reclutados y registro de Apocalipsis (Ruta del Legado en 2×2,
  rasgos del Héroe de Darem y Repercusiones por actos).
- **Ficha de héroe en dos zonas**: la vida y lo anterior se mantienen; debajo, el
  **Diario de Campaña** agrupa cubos, habilidades, compañeros, equipo, almacén, auras,
  consecuencias, estados y tiempo total con un fondo diferenciado.
- **Auras por campaña y expansión**: 20 auras base, Determinación en Un Mundo Sombrío, 32
  de Despertar (Hechizo Antiguo puede elegirlo cualquier héroe y afecta a todo el grupo) y 13
  de Apocalipsis (3 de líder y 10 individuales).
  Solo hay una activa por héroe; se pierde al recibir Trauma o al elegir otra. Las de líder
  pueden ser privadas o visibles para todo el grupo, y el track muestra el aura y su
  capacidad durante el turno correspondiente. El selector separa las auras base, las de cada
  expansión y las de la campaña activa.
- **Avisos en la carta del track**: la carta del héroe muestra iconos flotantes para
  auras, consecuencias compartidas y estados. Al pasar el cursor o enfocar el aviso se
  despliega la lista de nombres de cada categoría, con un color propio. Al pasar el ratón
  sobre una carta apilada, esta se agranda y pasa al frente de su columna para verse
  completa; al salir recupera su posición.
- **Consecuencias compartidas (Outcomes) por campaña**: las 15 del juego base y las 14 de
  Despertar se guardan en el **Seguimiento de Historia**, sin límite y una sola vez cada una.
  El panel es común: se edita desde el Seguimiento o desde el Diario de Campaña de cualquier
  héroe. **Héroe corrupto** se marca como especial y se completa con el héroe que ocupa el
  rol de Líder («Héroe Corrupto - Vorn»). El selector agrupa base y expansiones activas.
- **Estados (Status) por campaña y expansión**: 58 base, 7 de las expansiones del juego base
  (Llamas azules, Protección de la Ciudadela, Llave, Maldición, Ruido, Pasaje secreto y
  Fragmento de llave) y 33 de Despertar, incluidos 25 estados compartidos del grupo. Sin
  límite, pudiendo repetir el mismo estado con contador; todos se retiran al iniciar la
  siguiente **Fase de Campamento**.
  El selector agrupa los estados base, cada expansión y los compartidos. El líder elige los
  suyos y los de grupo; el resto solo los individuales. Los de grupo del líder y los
  compartidos se ven en la ficha de todos. Algunos no tienen capacidad y se muestran solo
  con su nombre.
- **Contenido compartido de Apocalipsis**: reutiliza la carta base de Oscuridad de Caza,
  el panel de Nodos de Oscuridad de Despertar y la incursión atroz, sin abrir el resto
  del contenido de otras campañas.
- **Enemigos de Apocalipsis**: 21 nuevas variantes (10 de escenario y 11 comandantes),
  con retratos propios para las ocho incorporaciones y nombres/capacidades en ES/EN.
- **Compañeros y mascotas**: 23 criaturas que se añaden desde el menú **Compañeros** de
  la barra superior, sin límite por héroe, con tarjeta propia tras su héroe en el track
  (vida y estados), turno en orden de aparición y ficha ampliada con capacidades. El
  menú y las fichas están traducidos al inglés, incluidos tipos, alias y subtipos.
- **Seguidores por campaña**: seis en Despertar y diez en Apocalipsis (seis seguidores
  y cuatro Acompañantes), con perfiles, nombres y capacidades localizados; Robin
  Rising tiene dos perfiles (Herido/Sano). Los Acompañantes no se guardan en el campamento ni
  se restauran: se eliminan al reiniciar la partida.
- **GenCon Exclusive**: expansión con el rol **Asistente**, alternativa a Apoyo en el
  mismo hueco del track (no pueden convivir).
- **Dice Tower Exclusive**: expansión con el rol **Lanza Dados**, alternativa a Líder en
  el mismo hueco del track (no pueden convivir).
- **Reinicio de partida por capas**: turno e historial siempre; por defecto se marcan
  runas, enemigos y **Mecánicas Especiales**. Héroes y **auras, consecuencias y estados**
  quedan desmarcados. La limpieza de efectos también se aplica al reiniciar un héroe
  desde su ficha, incluidos los efectos compartidos del grupo.
- **Guardados**: autoguardado, hasta 10 partidas con nombre, exportación e
  importación JSON (partida completa, solo configuración o solo track).
- **Bilingüe** español/inglés, con detección y selector de idioma.
- **Portada renovada** con el título en dos líneas y los accesos Configurar, Partidas y
  Tutorial en una sola fila.
- **Vista previa para enlaces** con tarjeta social 1200×630, metadatos Open Graph y
  Twitter/X, y URL absoluta de producción.
- **Tutorial integrado** con el manual completo, capturas y diagramas en ambos idiomas.
- **Menú Efectos**: reúne auras, consecuencias y estados activos con detalles, altas y
  bajas, catálogos por campaña/expansión y reinicio propio en la zona de riesgo.
- **Compendio de palabras clave** con 187 términos bilingües, búsqueda, filtros, iconos y descripciones.

## Stack

| Área | Tecnología |
|---|---|
| UI | React 18, Vite 6, Tailwind CSS 3 |
| Rutas | React Router 7 (`basename` configurable) |
| Animación | framer-motion |
| Iconos y avisos | react-icons, react-toastify |
| Pruebas | Vitest (unidad), Playwright (E2E) |
| Calidad | ESLint flat config |
| Imágenes | WebP/AVIF + `srcset` en miniaturas |

Requiere **Node.js 22** y **npm 10** (véase `.nvmrc`).

## Inicio rápido

```bash
npm ci
npm run dev
```

Para probar el artefacto de producción:

```bash
npm run build
npm run preview
```

El build genera `dist/404.html` para que GitHub Pages sirva la SPA al recargar
rutas profundas.

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción + fallback SPA |
| `npm run preview` | Sirve `dist` en local |
| `npm run lint` | ESLint (0 errores y 0 avisos como objetivo) |
| `npm run test` | Tests unitarios (Vitest) |
| `npm run test:e2e` | Tests E2E (Playwright; usa `vite preview` en el puerto 4173) |
| `npm run visual:check` | Capturas y comprobaciones visuales |
| `npm run images:webp` | PNG/JPG → WebP |
| `npm run images:avif` | WebP/PNG → AVIF y actualización de imports |
| `npm run images:variants` | Variantes 320/640 para miniaturas + manifiesto |

## Estructura

```text
src/
  pages/            Inicio, configuración, selección y tablero
  components/       UI general, track, escenario y guardados
  context/          Estado global (partida, enemigos, runas, idioma…)
  hooks/            Cursor de turno, estados, foco
  utils/            Lógica pura y persistencia
  data/             Catálogos: héroes, enemigos, runas, cartas…
  i18n/             Textos es/en
  assets/           Ilustraciones y variantes optimizadas
    companions/     Cartas de compañeros y mascotas (WebP)
tests/e2e/          Pruebas Playwright
docs/               Arquitectura y seguridad
scripts/            Build, imágenes y verificación visual
```

## Rutas

| Ruta | Pantalla |
|---|---|
| `/` | Inicio: continuar, nueva partida, contenido y partidas |
| `/tracker` | Configuración de la partida: héroes, roles y enemigos |
| `/init` | Partida activa (protegida: exige héroes) |
| `/config` | Configuración: idioma, expansiones, versión de reglas y panel de partidas |
| `/tutorial` | Guía de uso de la aplicación |
| `/saves` | Partidas guardadas: guardar, cargar, exportar, importar |

## Datos y contenido

- Los catálogos viven en `src/data/` (héroes, enemigos, runas, incursión, defensa,
  estados, roles, fichas, cubos por clase…).
- Los textos y descripciones están en `src/i18n/es.json` y `src/i18n/en.json`.
  Si se añaden estados o cartas, hay que actualizar ambos idiomas.
- Las expansiones activas filtran el contenido disponible y la selección manual.

## Partidas y persistencia

- Autoguardado en `localStorage` (runas, fichas, pilas, enemigos, turno, ronda,
  héroes y su estado, nombre del grupo, registro de historia del campamento y
  seguidores reclutados).
- Hasta **10 partidas** con nombre en el dispositivo, con carga y borrado.
- **Exportación/importación JSON** con tres alcances: `configuration`, `track` y
  `full`. Los datos importados se validan y sanean contra los catálogos actuales;
  las entradas desconocidas se descartan.
- La partida completa incluye el roster de seguidores (`campFollowers`); la
  exportación de solo configuración conserva nombre de grupo y registro de historia,
  pero no ese roster.
- `schemaVersion` actual: **3**, con migraciones desde versiones anteriores. Los
  guardados antiguos sin seguidores siguen cargando.
- Indicador de cuota: avisa al superar el 80 % del espacio disponible y compacta
  los datos antes de fallar.
- La sincronización multi-dispositivo **no está implementada** (véase el roadmap).

## Seguridad

- Sin backend, sin cuentas y sin telemetría.
- **CSP por `<meta>`** en el build (GitHub Pages no permite cabeceras propias):
  `script-src 'self'`, `script-src-attr 'none'`, `frame-src 'none'`,
  `object-src 'none'`, `base-uri 'self'`, `form-action 'none'` y
  `upgrade-insecure-requests`.
- `referrer=no-referrer`, `color-scheme=dark` y sin sourcemaps en producción.
- Límites del hosting y riesgo residual de clickjacking documentados en
  [docs/SEGURIDAD.md](docs/SEGURIDAD.md).

## Calidad

Suite esperada antes de cada entrega:

```text
lint      0 errores / 0 avisos
unit      317 tests
e2e       224 tests
build     OK
```

Las pruebas E2E cubren tablero, estados, guardados (incluidos los seguidores del
campamento), héroes, seguidores de Apocalipsis, seguridad, menús de
enemigos/runas/nodos/escenario, volteo de cartas y CSP.

## Despliegue

El workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) publica
`main` en GitHub Pages.

1. **Settings → Pages → Source: GitHub Actions**.
2. Push a `main` y esperar los jobs de build y deploy.
3. Comprobar que la barra de portada muestra el commit desplegado
   (`v1.0.0 · <hash>`); si no cambia, el deploy no se aplicó.
4. Verificar `/`, `/tracker`, `/init` y una recarga directa.

`VITE_BASE_PATH` se normaliza en `vite.config.js` y se comparte con el router y el
`index.html`, así que no hay que editar tres rutas al cambiar de subruta.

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

## Documentación

- [Tutorial completo para nuevos usuarios](docs/TUTORIAL.md)
- [Complete tutorial for new users](docs/TUTORIAL.en.md)
- [Arquitectura y decisiones](docs/REVISION-ARQUITECTURA.md)
- [Seguridad y límites de Pages](docs/SEGURIDAD.md)

## Roadmap

- **Ampliar la cobertura de Apocalipsis** para las reglas 2.0 con nuevas cartas y
  escenarios.
- **Sincronización multi-dispositivo** opcional (requiere backend).

## Autor

Proyecto personal de **jcarlosorte** (DaRkFiDoDiDo).

- GitHub: <https://github.com/jcarlosorte>
- Instagram: <https://www.instagram.com/carl_el_mazmorrero/>

Chronicles of Drunagor es una marca de sus respectivos propietarios. Este proyecto
es una herramienta no oficial para uso personal.

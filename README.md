# Drunagor Turn Tracker V2

AplicaciÃƒÂ³n web para dirigir las partidas de **Chronicles of Drunagor**: iniciativa,
turnos, runas, estados alterados, enemigos y escenario en una sola pantalla.

> **En producciÃƒÂ³n:** <https://jcarlosorte.github.io/DrunagorTurnTrackerV2/>

Es una SPA local-first: funciona sin cuenta y sin conexiÃƒÂ³n una vez cargada. Las
partidas se guardan en el navegador y se pueden exportar como JSON.

## CaracterÃƒÂ­sticas

- **Tablero de iniciativa** con vista de tablero o lista, zoom, ajuste al ancho,
  modo presentaciÃƒÂ³n y densidad de cartas configurable.
- **Turnos** de hÃƒÂ©roes, enemigos y runas: panel compacto integrado en la barra
  superior con ronda, miniatura, tipo y nombre de la entidad, cronÃƒÂ³metro y acciones
  Siguiente/Deshacer. El selector Tablero/Lista es un ÃƒÂºnico icono dentro de los
  controles, junto a mostrar/ocultar y la bolsa; el carrusel inferior muestra
  anterior, actual y siguiente con miniatura.
- **CronÃƒÂ³metro** por turno (`mm:ss`, en rojo a partir de 5:00) y tiempo total por
  hÃƒÂ©roe, consultable en el historial.
- **Historial** de hasta 300 eventos con filtros por tipo y bÃƒÂºsqueda.
- **Enemigos**: alta aleatoria por color respetando las expansiones y versiones
  incluidas (los monstruos de escenario quedan fuera del listado y del sorteo),
  comandantes aleatorios con vida calculada por PC y multiplicador, alta manual con buscador,
  filtro de campaÃƒÂ±a y acceso filtrado por color (sin selectores de color/categorÃƒÂ­a),
  bolsa de colores, jefes con inmunidades y ficha ampliada con **EstadÃƒÂ­sticas** y
  **Estados** sin scroll, imagen adaptable, inmunidades con icono y anillo desplegable.
- **Mazos de ataque**: panel bajo la imagen del comandante o del JabalÃƒÂ­, a la izquierda de la vida, con cartas restantes y robar 1; los comandantes aÃƒÂ±aden barajar y robar segÃƒÂºn hÃƒÂ©roes. El estado se guarda con la partida y se puede deshacer; respeta la baraja manual o aleatoria elegida al invocar.
- **La Muerte se Acerca**: mazo de 6 cartas de Apocalipsis que se revela en orden al final de la ronda, tras la Carta de Runa, con su texto completo en espaÃƒÂ±ol e inglÃƒÂ©s y panel lateral para consultar la carta actual.
- **Puerta con Rejas**: enemigo especial de Despertar con vida 6 × héroes, panel lateral bajo la bolsa de runas e inmune a todos los estados alterados.
- **Runas**: cartas de runa (oscuridad, asalto, rey redivivo, huÃƒÂ©sped, invadidos),
  estado de la bolsa, manifestar, fichas, Oscuridad Inquieta (+1 a +6 por color) y zona
  de riesgo con confirmaciones.
- **Nodos y ÃƒÂ¡reas**: pilas de runas, nodos de niebla, barricadas, puntos de
  apariciÃƒÂ³n, llaves rÃƒÂºnicas y rescate.
- **Escenario**: monstruo de escenario, su monstruo base equivalente y cartas de incursiÃƒÂ³n y defensa. El monstruo base queda excluido del sorteo aleatorio mientras haya un escenario seleccionado.
- **HÃƒÂ©roes**: vista ampliada con vida, estados alterados, cubos de acciÃƒÂ³n y equipo;
  ediciÃƒÂ³n de estados, vida y dados, y reinicio de la ficha (vida, estados, recursos y cubos).
- **SelecciÃƒÂ³n de hÃƒÂ©roes**: agrupada por clase con su icono y color, bÃƒÂºsqueda y orden
  por clase (agrupado) o por nombre (lista plana).
- **Recursos por clase**: ConcentraciÃƒÂ³n para todos, Ki del monje, Furia del bÃƒÂ¡rbaro y
  Fruto de vida del druida, con un mÃƒÂ¡ximo de 4 fichas cada uno.
- **Habilidades y capacidades**: los rombos de cada habilidad viven dentro de su cubo de
  acciÃƒÂ³n y el rol de mazmorra debajo de los cuatro, con color elegido al marcarlo; tres
  capacidades de clase de tres rombos cada una, con nombre libre, y almacÃƒÂ©n de objetos.
- **Seguimiento de Historia** (menÃƒÂº **Historia**): objetos compartidos (hasta 30), medidor
  de runas, seguidores reclutados y registro de Apocalipsis (Ruta del Legado en 2Ãƒâ€”2,
  rasgos del HÃƒÂ©roe de Darem y Repercusiones por actos).
- **Ficha de hÃƒÂ©roe en dos zonas**: la vida y lo anterior se mantienen; debajo, el
  **Diario de CampaÃƒÂ±a** agrupa cubos, habilidades, compaÃƒÂ±eros, equipo, almacÃƒÂ©n, auras,
  consecuencias, estados y tiempo total con un fondo diferenciado.
- **Auras por campaÃƒÂ±a y expansiÃƒÂ³n**: 20 auras base, DeterminaciÃƒÂ³n en Un Mundo SombrÃƒÂ­o, 32
  de Despertar (Hechizo Antiguo puede elegirlo cualquier hÃƒÂ©roe y afecta a todo el grupo) y 13
  de Apocalipsis (3 de lÃƒÂ­der y 10 individuales).
  Solo hay una activa por hÃƒÂ©roe; se pierde al recibir Trauma o al elegir otra. Las de lÃƒÂ­der
  pueden ser privadas o visibles para todo el grupo, y el track muestra el aura y su
  capacidad durante el turno correspondiente. El selector separa las auras base, las de cada
  expansiÃƒÂ³n y las de la campaÃƒÂ±a activa.
- **Avisos en la carta del track**: la carta del hÃƒÂ©roe muestra iconos flotantes para
  auras, consecuencias compartidas y estados. Al pasar el cursor o enfocar el aviso se
  despliega la lista de nombres de cada categorÃƒÂ­a, con un color propio. Al pasar el ratÃƒÂ³n
  sobre una carta apilada, esta se agranda y pasa al frente de su columna para verse
  completa; al salir recupera su posiciÃƒÂ³n.
- **Consecuencias compartidas (Outcomes) por campaÃƒÂ±a**: las 15 del juego base y las 14 de
  Despertar se guardan en el **Seguimiento de Historia**, sin lÃƒÂ­mite y una sola vez cada una.
  El panel es comÃƒÂºn: se edita desde el Seguimiento o desde el Diario de CampaÃƒÂ±a de cualquier
  hÃƒÂ©roe. **HÃƒÂ©roe corrupto** se marca como especial y se completa con el hÃƒÂ©roe que ocupa el
  rol de LÃƒÂ­der (Ã‚Â«HÃƒÂ©roe Corrupto - VornÃ‚Â»). El selector agrupa base y expansiones activas.
- **Estados (Status) por campaÃƒÂ±a y expansiÃƒÂ³n**: 58 base, 7 de las expansiones del juego base
  (Llamas azules, ProtecciÃƒÂ³n de la Ciudadela, Llave, MaldiciÃƒÂ³n, Ruido, Pasaje secreto y
  Fragmento de llave) y 33 de Despertar, incluidos 25 estados compartidos del grupo. Sin
  lÃƒÂ­mite, pudiendo repetir el mismo estado con contador; todos se retiran al iniciar la
  siguiente **Fase de Campamento**.
  El selector agrupa los estados base, cada expansiÃƒÂ³n y los compartidos. El lÃƒÂ­der elige los
  suyos y los de grupo; el resto solo los individuales. Los de grupo del lÃƒÂ­der y los
  compartidos se ven en la ficha de todos. Algunos no tienen capacidad y se muestran solo
  con su nombre.
- **Contenido compartido de Apocalipsis**: reutiliza la carta base de Oscuridad de Caza,
  el panel de Nodos de Oscuridad de Despertar y la incursiÃƒÂ³n atroz, sin abrir el resto
  del contenido de otras campaÃƒÂ±as.
- **Enemigos de Apocalipsis**: 21 nuevas variantes (10 de escenario y 11 comandantes),
  con retratos propios para las ocho incorporaciones y nombres/capacidades en ES/EN.
- **CompaÃƒÂ±eros y mascotas**: 23 criaturas que se aÃƒÂ±aden desde el menÃƒÂº **CompaÃƒÂ±eros** de
  la barra superior, sin lÃƒÂ­mite por hÃƒÂ©roe, con tarjeta propia tras su hÃƒÂ©roe en el track
  (vida y estados), turno en orden de apariciÃƒÂ³n y ficha ampliada con capacidades. El
  menÃƒÂº y las fichas estÃƒÂ¡n traducidos al inglÃƒÂ©s, incluidos tipos, alias y subtipos.
- **Seguidores por campaÃƒÂ±a**: seis en Despertar y diez en Apocalipsis (seis seguidores
  y cuatro AcompaÃƒÂ±antes), con perfiles, nombres y capacidades localizados; Robin
  Rising tiene dos perfiles (Herido/Sano). Los AcompaÃƒÂ±antes no se guardan en el campamento ni
  se restauran: se eliminan al reiniciar la partida.
- **GenCon Exclusive**: expansiÃƒÂ³n con el rol **Asistente**, alternativa a Apoyo en el
  mismo hueco del track (no pueden convivir).
- **Dice Tower Exclusive**: expansiÃƒÂ³n con el rol **Lanza Dados**, alternativa a LÃƒÂ­der en
  el mismo hueco del track (no pueden convivir).
- **Reinicio de partida por capas**: turno e historial siempre; por defecto se marcan
  runas, enemigos y **MecÃƒÂ¡nicas Especiales**. HÃƒÂ©roes y **auras, consecuencias y estados**
  quedan desmarcados. La limpieza de efectos tambiÃƒÂ©n se aplica al reiniciar un hÃƒÂ©roe
  desde su ficha, incluidos los efectos compartidos del grupo.
- **Guardados**: autoguardado, hasta 10 partidas con nombre, exportaciÃƒÂ³n e
  importaciÃƒÂ³n JSON (partida completa, solo configuraciÃƒÂ³n o solo track).
- **BilingÃƒÂ¼e** espaÃƒÂ±ol/inglÃƒÂ©s, con detecciÃƒÂ³n y selector de idioma.
- **Portada renovada** con el tÃƒÂ­tulo en dos lÃƒÂ­neas y los accesos Configurar, Partidas y
  Tutorial en una sola fila.
- **Vista previa para enlaces** con tarjeta social 1200Ãƒâ€”630, metadatos Open Graph y
  Twitter/X, y URL absoluta de producciÃƒÂ³n.
- **Tutorial integrado** con el manual completo, capturas y diagramas en ambos idiomas.
- **MenÃƒÂº Efectos**: reÃƒÂºne auras, consecuencias y estados activos con detalles, altas y
  bajas, catÃƒÂ¡logos por campaÃƒÂ±a/expansiÃƒÂ³n y reinicio propio en la zona de riesgo.
- **Compendio de palabras clave** con 187 tÃƒÂ©rminos bilingÃƒÂ¼es, bÃƒÂºsqueda, filtros, iconos y descripciones.

## Stack

| ÃƒÂrea | TecnologÃƒÂ­a |
|---|---|
| UI | React 18, Vite 6, Tailwind CSS 3 |
| Rutas | React Router 7 (`basename` configurable) |
| AnimaciÃƒÂ³n | framer-motion |
| Iconos y avisos | react-icons, react-toastify |
| Pruebas | Vitest (unidad), Playwright (E2E) |
| Calidad | ESLint flat config |
| ImÃƒÂ¡genes | WebP/AVIF + `srcset` en miniaturas |

Requiere **Node.js 22** y **npm 10** (vÃƒÂ©ase `.nvmrc`).

## Inicio rÃƒÂ¡pido

```bash
npm ci
npm run dev
```

Para probar el artefacto de producciÃƒÂ³n:

```bash
npm run build
npm run preview
```

El build genera `dist/404.html` para que GitHub Pages sirva la SPA al recargar
rutas profundas.

## Scripts

| Comando | QuÃƒÂ© hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producciÃƒÂ³n + fallback SPA |
| `npm run preview` | Sirve `dist` en local |
| `npm run lint` | ESLint (0 errores y 0 avisos como objetivo) |
| `npm run test` | Tests unitarios (Vitest) |
| `npm run test:e2e` | Tests E2E (Playwright; usa `vite preview` en el puerto 4173) |
| `npm run visual:check` | Capturas y comprobaciones visuales |
| `npm run images:webp` | PNG/JPG Ã¢â€ â€™ WebP |
| `npm run images:avif` | WebP/PNG Ã¢â€ â€™ AVIF y actualizaciÃƒÂ³n de imports |
| `npm run images:variants` | Variantes 320/640 para miniaturas + manifiesto |

## Estructura

```text
src/
  pages/            Inicio, configuraciÃƒÂ³n, selecciÃƒÂ³n y tablero
  components/       UI general, track, escenario y guardados
  context/          Estado global (partida, enemigos, runas, idiomaÃ¢â‚¬Â¦)
  hooks/            Cursor de turno, estados, foco
  utils/            LÃƒÂ³gica pura y persistencia
  data/             CatÃƒÂ¡logos: hÃƒÂ©roes, enemigos, runas, cartasÃ¢â‚¬Â¦
  i18n/             Textos es/en
  assets/           Ilustraciones y variantes optimizadas
    companions/     Cartas de compaÃƒÂ±eros y mascotas (WebP)
tests/e2e/          Pruebas Playwright
docs/               Arquitectura y seguridad
scripts/            Build, imÃƒÂ¡genes y verificaciÃƒÂ³n visual
```

## Rutas

| Ruta | Pantalla |
|---|---|
| `/` | Inicio: continuar, nueva partida, contenido y partidas |
| `/tracker` | ConfiguraciÃƒÂ³n de la partida: hÃƒÂ©roes, roles y enemigos |
| `/init` | Partida activa (protegida: exige hÃƒÂ©roes) |
| `/config` | ConfiguraciÃƒÂ³n: idioma, expansiones, versiÃƒÂ³n de reglas y panel de partidas |
| `/tutorial` | GuÃƒÂ­a de uso de la aplicaciÃƒÂ³n |
| `/saves` | Partidas guardadas: guardar, cargar, exportar, importar |

## Datos y contenido

- Los catÃƒÂ¡logos viven en `src/data/` (hÃƒÂ©roes, enemigos, runas, incursiÃƒÂ³n, defensa,
  estados, roles, fichas, cubos por claseÃ¢â‚¬Â¦).
- Los textos y descripciones estÃƒÂ¡n en `src/i18n/es.json` y `src/i18n/en.json`.
  Si se aÃƒÂ±aden estados o cartas, hay que actualizar ambos idiomas.
- Las expansiones activas filtran el contenido disponible y la selecciÃƒÂ³n manual.

## Partidas y persistencia

- Autoguardado en `localStorage` (runas, fichas, pilas, enemigos, turno, ronda,
  hÃƒÂ©roes y su estado, nombre del grupo, registro de historia del campamento y
  seguidores reclutados).
- Hasta **10 partidas** con nombre en el dispositivo, con carga y borrado.
- **ExportaciÃƒÂ³n/importaciÃƒÂ³n JSON** con tres alcances: `configuration`, `track` y
  `full`. Los datos importados se validan y sanean contra los catÃƒÂ¡logos actuales;
  las entradas desconocidas se descartan.
- La partida completa incluye el roster de seguidores (`campFollowers`); la
  exportaciÃƒÂ³n de solo configuraciÃƒÂ³n conserva nombre de grupo y registro de historia,
  pero no ese roster.
- `schemaVersion` actual: **3**, con migraciones desde versiones anteriores. Los
  guardados antiguos sin seguidores siguen cargando.
- Indicador de cuota: avisa al superar el 80 % del espacio disponible y compacta
  los datos antes de fallar.
- La sincronizaciÃƒÂ³n multi-dispositivo **no estÃƒÂ¡ implementada** (vÃƒÂ©ase el roadmap).

## Seguridad

- Sin backend, sin cuentas y sin telemetrÃƒÂ­a.
- **CSP por `<meta>`** en el build (GitHub Pages no permite cabeceras propias):
  `script-src 'self'`, `script-src-attr 'none'`, `frame-src 'none'`,
  `object-src 'none'`, `base-uri 'self'`, `form-action 'none'` y
  `upgrade-insecure-requests`.
- `referrer=no-referrer`, `color-scheme=dark` y sin sourcemaps en producciÃƒÂ³n.
- LÃƒÂ­mites del hosting y riesgo residual de clickjacking documentados en
  [docs/SEGURIDAD.md](docs/SEGURIDAD.md).

## Calidad

Suite esperada antes de cada entrega:

```text
lint      0 errores / 0 avisos
unit      327 tests
e2e       243 tests
build     OK
```

Las pruebas E2E cubren tablero, estados, guardados (incluidos los seguidores del
campamento), hÃƒÂ©roes, seguidores de Apocalipsis, seguridad, menÃƒÂºs de
enemigos/runas/nodos/escenario, volteo de cartas y CSP.

## Despliegue

El workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) publica
`main` en GitHub Pages.

1. **Settings Ã¢â€ â€™ Pages Ã¢â€ â€™ Source: GitHub Actions**.
2. Push a `main` y esperar los jobs de build y deploy.
3. Comprobar que la barra de portada muestra el commit desplegado
   (`v1.0.0 Ã‚Â· <hash>`); si no cambia, el deploy no se aplicÃƒÂ³.
4. Verificar `/`, `/tracker`, `/init` y una recarga directa.

`VITE_BASE_PATH` se normaliza en `vite.config.js` y se comparte con el router y el
`index.html`, asÃƒÂ­ que no hay que editar tres rutas al cambiar de subruta.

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

## DocumentaciÃƒÂ³n

- [Tutorial completo para nuevos usuarios](docs/TUTORIAL.md)
- [Complete tutorial for new users](docs/TUTORIAL.en.md)
- [Arquitectura y decisiones](docs/REVISION-ARQUITECTURA.md)
- [Seguridad y lÃƒÂ­mites de Pages](docs/SEGURIDAD.md)

## Roadmap

- **Ampliar la cobertura de Apocalipsis** para las reglas 2.0 con nuevas cartas y
  escenarios.
- **SincronizaciÃƒÂ³n multi-dispositivo** opcional (requiere backend).

## Autor

Proyecto personal de **jcarlosorte** (DaRkFiDoDiDo).

- GitHub: <https://github.com/jcarlosorte>
- Instagram: <https://www.instagram.com/carl_el_mazmorrero/>

Chronicles of Drunagor es una marca de sus respectivos propietarios. Este proyecto
es una herramienta no oficial para uso personal.

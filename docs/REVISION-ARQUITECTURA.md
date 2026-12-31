# Revisión de arquitectura y calidad — Drunagor Turn Tracker V2

> Documento de propuesta. **Nada de este documento se ha aplicado todavía**: cada punto es una decisión independiente que puedes **aceptar** o **posponer**.
> Fecha de revisión: 2026-10-27 · Rama: `main` · Build verificado: OK

---

## 1. Resumen ejecutivo

| Métrica | Valor actual | Objetivo propuesto |
|---|---|---|
| Tamaño de `dist/` | **32,15 MB** (147 archivos) | < 8 MB |
| Imagen más pesada | **2,3 MB** PNG | < 250 KB WebP |
| Archivo más grande | `InitTracker.jsx` **4.090 líneas** | < 500 por archivo |
| `<img>` totales / con `lazy` | 25 / **5** | 25 / 25 |
| Tests automatizados | **0** | Smoke E2E + unit de utilidades |
| Linter / formato | **ninguno** | ESLint + Prettier en CI |
| Backend / API | **no existe** (local-first) | Decisión explícita documentada |
| CI/CD | Deploy a GitHub Pages | + calidad y tests como *gates* |

**Fortalezas actuales** (no tocar): arquitectura por contextos, validación de snapshots, `ErrorBoundary`, code-splitting por ruta con `lazy`, `prefers-reduced-motion`, sin `dangerouslySetInnerHTML`, `noopener` en enlaces externos, persistencia versionada.

**Riesgos principales**: imágenes sin optimizar, monolito `InitTracker`, ausencia de tests, restauración de guardados que deja residuos, y datos de héroe sin validación al importar.

---

## 2. Sugerencias de diseño (UI/UX)

### D1 · Vista de eventos: historial cronológico con agrupación por ronda
- **Qué**: agrupar las entradas del historial por ronda/turno con cabeceras colapsables y contador por tipo.
- **Por qué**: hoy es una lista plana de 10 entradas; con 300 entradas el usuario pierde el hilo.
- **Cómo**: `groupBy(round)` en `HistoryPanel`, `<details>` por ronda, chips de recuento (`turnos`, `daño`, `runas`, `invocaciones`).
- **Impacto**: alto en legibilidad · **Esfuerzo**: M.

### D2 · Vista de eventos: línea temporal visual del turno
- **Qué**: una franja superior con el turno actual, el anterior y el siguiente (tarjetas mini), como un “carrusel” del orden de iniciativa.
- **Por qué**: el usuario sabe el número de turno, pero no ve de un vistazo el contexto.
- **Cómo**: derivar de `TURN_ORDER` + `turnIndex`; reutilizar `EnemyCard`/`CharacterCard` en tamaño reducido.
- **Impacto**: alto en orientación · **Esfuerzo**: M.

### D3 · Vista de eventos: filtros por tipo y búsqueda
- **Qué**: chips `Todos / Turnos / Daño / Runas / Invocaciones / Eventos` + caja de búsqueda.
- **Cómo**: `useMemo` sobre `readGameLog()`, filtro por `kind` y `message.toLowerCase().includes(q)`.
- **Impacto**: medio · **Esfuerzo**: S.

### D4 · Toasts de escenario: pila lateral con iconos y color por tipo
- **Qué**: mover los avisos de escenario a una columna inferior-izquierda, con icono por tipo (daño, runa, invocación, muerte) y barra de vida del afectado.
- **Por qué**: hoy son 5 toasts centrados que tapan el tablero en el móvil.
- **Cómo**: contenedor `fixed bottom-3 left-3`, `role="status"`, animación de entrada/salida respetando `reduced-motion`.
- **Impacto**: alto en móvil · **Esfuerzo**: S-M.

### D5 · Vista ampliada de héroe: cabecera fija con “chips” de estado
- **Qué**: al hacer scroll, mantener la cabecera con nombre, vida resumida y hasta 6 iconos de estado.
- **Cómo**: `sticky top-0` en el header del modal + `backdrop-blur`.
- **Impacto**: medio · **Esfuerzo**: S.

### D6 · Tablero: resaltado del slot activo y flecha de siguiente
- **Qué**: halo esmeralda en el slot en curso y flecha hacia el siguiente slot (útil en modo presentación).
- **Cómo**: `turn-active` ya existe en `index.css`; aplicarlo al `track-slot` cuyo `index === currentSlotIndex`.
- **Impacto**: alto en mesas grandes · **Esfuerzo**: S.

### D7 · Tablero: densidad conmutable (compacta / normal)
- **Qué**: botón que reduzca altura de slot y tamaño de carta un 15 % para mesas con muchos enemigos.
- **Cómo**: variable CSS `--track-density` en `.track-slot`.
- **Impacto**: medio · **Esfuerzo**: S-M.

### D8 · Accesibilidad de diálogos
- **Qué**: *focus trap* y devolución del foco al elemento que abrió el modal; `aria-describedby` en los campos.
- **Por qué**: hoy solo se enfoca el botón Cerrar y se escucha `Escape` (0 *focus traps* en el repo).
- **Cómo**: hook `useFocusTrap(ref)` reutilizable (~40 líneas) aplicado a los 4 modales.
- **Impacto**: alto (WCAG 2.4.3) · **Esfuerzo**: S.

### D9 · Sistema visual: tokens de color y tipografía
- **Qué**: centralizar en `index.css` los colores de facción, estados y tipos de evento hoy dispersos (`bgColorMap`, `KIND_STYLES`, `colorMap`).
- **Cómo**: variables CSS `--faction-white`, `--event-turn`, `--state-burn`… consumidas por las clases.
- **Impacto**: medio (coherencia y tema claro futuro) · **Esfuerzo**: M.

---

## 3. Arquitectura y refactor

### A1 · Dividir `InitTracker.jsx` (4.090 líneas)
Extraer en este orden (menor riesgo → mayor):

| Extracción | Destino | Líneas aprox. |
|---|---|---|
| Motor de turnos + refs | `src/hooks/useTurnEngine.js` | ~600 |
| Efectos de estados (enemigo/héroe) | `src/hooks/useStatusEffects.js` | ~250 |
| Tablero y slots | `src/components/track/TrackBoardSlots.jsx` | ~400 |
| Paneles de pilas/spawn | `src/components/track/ScenarioPanels.jsx` | ~350 |

- **Impacto**: alto (mantenibilidad, testabilidad) · **Esfuerzo**: L · **Riesgo**: medio (requiere verificación visual tras cada extracción).

### A2 · Caché de `getHeroExtras`
- **Problema**: hoy se llama en el render de cada carta y **parsea `localStorage` + normaliza** en cada render.
- **Solución**: memoizar por `heroId` e invalidar con un contador de versión.
- **Impacto**: medio (rendimiento con 5 héroes y muchos re-renders) · **Esfuerzo**: S.

### A3 · Escritura diferida de `heroExtras`
- **Problema**: cada clic `+`/`−` hace `JSON.stringify` + escritura síncrona.
- **Solución**: *debounce* de 250 ms con *flush* al cerrar el modal.
- **Impacto**: medio (jank en móvil) · **Esfuerzo**: S.

### A4 · Contexto único de “extras de héroe”
- **Problema**: el modal escribe en `localStorage` y el tablero lo relee; no hay fuente de verdad reactiva.
- **Solución**: `HeroExtrasContext` con `state` + `dispatch`, persistencia en el proveedor.
- **Impacto**: alto (elimina la clase de bugs de desincronización) · **Esfuerzo**: M.

### A5 · Unificar constantes de UI
`BASE_GAP`, `CARD_HEIGHT`, `MAX_STACK_HEIGHT` viven dentro del componente; moverlos a `src/components/track/constants.js`.
- **Impacto**: bajo · **Esfuerzo**: S.

### A6 · Tests mínimos
- Unit: `storage.js`, `saves.js`, `heroExtras.js`, `heroStatus.js` (Vitest).
- E2E: turno avanza, guardados contienen héroes, importación no deja residuos (Playwright).
- **Impacto**: alto (protege refactors) · **Esfuerzo**: M.

---

## 4. API y puntos finales

**Situación actual:** la aplicación es **local-first**; no hay backend ni llamadas HTTP (confirmado en `.env.example`: *“Reservada para una futura API; actualmente la app no realiza llamadas HTTP”*).

### P1 · Decisión explícita: mantener local-first (recomendado)
- Documentar en `README` que no hay API y que la persistencia es `localStorage`.
- **Impacto**: evita trabajo innecesario y costes de servidor · **Esfuerzo**: S.

### P2 · Contrato opcional si se añade sincronización multi-dispositivo

Si en el futuro quieres compartir partidas entre dispositivos, este sería el contrato mínimo (no implementado):

| Método | Ruta | Cuerpo | Respuesta |
|---|---|---|---|
| `POST` | `/api/v1/sessions` | `{ snapshot, name }` | `201 { id, createdAt }` |
| `GET` | `/api/v1/sessions/:id` | — | `200 { snapshot }` |
| `PUT` | `/api/v1/sessions/:id` | `{ snapshot }` | `200 { updatedAt }` |
| `DELETE` | `/api/v1/sessions/:id` | — | `204` |
| `GET` | `/api/v1/health` | — | `200 { status: "ok" }` |

Reglas: `snapshot` validado con el mismo `extractSnapshotData`, `schemaVersion` obligatorio, límite de 1 MB por sesión, `ETag`/`If-Match` para evitar sobrescrituras, y token anónimo por dispositivo (`X-Device-Id`).

### P3 · Versionado de datos
Cualquier API futura debe rechazar `schemaVersion` desconocido con `409` y devolver el `schemaVersion` soportado.

---

## 5. Variables de entorno

| Variable | Uso actual | Valor | Notas |
|---|---|---|---|
| `VITE_BASE_PATH` | base de Vite y `BrowserRouter` | `/DrunagorTurnTrackerV2/` | Cambiar a `/` con dominio propio |
| `VITE_SOURCEMAP` | mapas de producción | `false` | Nunca `true` en producción |
| `VITE_API_BASE_URL` | reservada | vacío | Solo si se acepta P2 |
| `VITE_APP_VERSION` | **propuesta** | `1.0.0` | Mostrar en “Acerca de” y en los guardados |
| `VITE_ENABLE_DEVTOOLS` | **propuesta** | `false` | Evita exponer paneles internos |

### E1 · Validar variables en build
Fallar el build si `VITE_BASE_PATH` no empieza y termina en `/`.
- **Impacto**: evita despliegues rotos · **Esfuerzo**: S.

### E2 · `.env.example` con codificación correcta
Detectado texto corrupto (`raÃ­z`, `producciÃ³n`) en el archivo actual.
- **Solución**: reescribir en UTF-8 sin BOM.

### E3 · Incluir la versión en el snapshot
`schemaVersion: 2` + `appVersion`, para diagnosticar guardados antiguos.

---

## 6. Dependencias

| Paquete | Versión | Acción | Motivo |
|---|---|---|---|
| `react` / `react-dom` | 18.2 | **Mantener** (o planificar 19) | React 19 exige revisar `framer-motion` y `react-toastify` |
| `react-router-dom` | 7.18 | Mantener | Correcto |
| `framer-motion` | 12.10 | Mantener | Usado en menús y rutas |
| `lucide-react` | 0.503 | **Revisar uso** | Conviven dos librerías de iconos (`react-icons` + `lucide`); unificar reduce bundle |
| `uuid` | 11.1 | **Sustituir por `crypto.randomUUID()`** | Ya usado en `saves.js`; elimina dependencia |
| `classnames` | 2.5 | Mantener | Uso extendido |
| `tailwindcss` | 3.4 | **No migrar a 4 todavía** | Requiere cambios de configuración y plugins |
| `vite` | 6.3 | Mantener | Correcto para Node 22 |
| `@playwright/test` | 1.64 | Mantener + CI | Base para los tests E2E |

### X1 · Unificar iconos
- **Impacto**: −30/60 KB de bundle · **Esfuerzo**: M.

### X2 · Eliminar `uuid`
- **Impacto**: −1 dependencia · **Esfuerzo**: S (`globalThis.crypto.randomUUID()`).

### X3 · Añadir `vitest` + `@testing-library/react` (dev)
- **Impacto**: permite A6 · **Esfuerzo**: S.

### X4 · Añadir `eslint` + `prettier` (dev)
- **Impacto**: evita bugs (hooks, imports) · **Esfuerzo**: S.

---

## 7. Configuración del framework

### F1 · `vite.config.js`: `manualChunks`
Separar `vendor-react`, `vendor-motion`, `vendor-icons` para caché de larga duración.
```js
build: {
  rollupOptions: {
    output: {
      manualChunks: {
        'vendor-react': ['react', 'react-dom', 'react-router-dom'],
        'vendor-motion': ['framer-motion'],
        'vendor-icons': ['react-icons', 'lucide-react'],
      },
    },
  },
}
```

### F2 · Compresión de imágenes en build
Plugin de imágenes (`vite-imagetools` o `sharp` en script previo) → WebP/AVIF con `srcset`.
- **Impacto**: el mayor ahorro del proyecto (32 MB → < 8 MB) · **Esfuerzo**: M.

### F3 · `tailwind.config`: `content` correcto y `safelist`
Verificar que solo escanea `index.html` y `src/**/*.{js,jsx}`; añadir `safelist` para clases dinámicas de facción/estado.

### F4 · Cabeceras de seguridad en el hosting
`Content-Security-Policy` con `default-src 'self'`, `img-src 'self' data:`, `style-src 'self' 'unsafe-inline'`.
- En GitHub Pages no se pueden definir cabeceras: usar `<meta http-equiv>` como mitigación parcial, o mover a Cloudflare Pages/Netlify si se acepta F4.

### F5 · `robots.txt` y metadatos
Añadir `public/robots.txt`, `theme-color`, y `og:` básicos.

---

## 8. Hoja de ruta de publicación

1. **Preparación local** — `npm ci` · `npm run build` · `npm run preview` · `npm run visual:check`.
2. **Control de calidad** (nuevo) — `npm run lint` · `npm run test` · `npm run test:e2e`.
3. **Build de producción** — `VITE_BASE_PATH=/ VITE_SOURCEMAP=false npm run build`; verificar `dist/index.html`, tamaños y `404.html`.
4. **Dominio y hosting**
   - **GitHub Pages (actual)**: `VITE_BASE_PATH=/DrunagorTurnTrackerV2/`; el workflow ya publica en `main`.
   - **Dominio propio**: crear `public/CNAME` con `tracker.tudominio.com`, DNS `CNAME → jcarlosorte.github.io`, y cambiar `VITE_BASE_PATH=/`.
   - **Cloudflare Pages / Netlify (recomendado si aceptas F4)**: build `npm run build`, salida `dist`, cabeceras y redirección SPA.
5. **CI/CD**
   - Job `quality`: `npm ci` → `lint` → `test` → `build`.
   - Job `deploy`: solo en `main` tras `quality`, con `actions/deploy-pages`.
   - Añadir `npm audit --omit=dev --audit-level=high` (hoy sin umbral, puede romper el deploy por avisos bajos).
6. **Cache busting** — Vite ya genera hash; configurar `Cache-Control: max-age=31536000, immutable` para `/assets/*` y `no-cache` para `index.html`.
7. **Observabilidad** — opcional: Sentry (o `window.onerror` a un endpoint propio) y un `healthcheck` estático.
8. **Rollback** — conservar los últimos artefactos de Pages; el `workflow_dispatch` permite republicar cualquier commit.

---

## 9. Hallazgos de código (impacto · explicación · solución)

> Cada hallazgo es independiente. Marca **Aceptar** o **Posponer**.

### H1 · Restauración de guardados deja residuos ⚠️ *confirmado empíricamente*
- **Impacto**: alto — mezcla de datos entre partidas.
- **Explicación**: `applyStorageData` solo escribe las claves presentes en el snapshot. Si cargas una partida antigua sin `heroExtras` (o sin `gameLog`), **se conservan** los de la partida actual. Verificado: tras eliminar `heroExtras` del guardado y cargarlo, `heroExtras.vorn` seguía existiendo con `vida: 7`.
- **Solución**: limpiar el ámbito antes de aplicar.
```js
export function applyStorageData(data, { scope = 'full' } = {}) {
  if (!isPlainObject(data)) throw new Error('Datos de partida no válidos');
  if (scope === 'full' || scope === 'track') clearTrackState();
  Object.entries(data).forEach(([key, value]) => {
    if (GAME_STORAGE_KEYS.includes(key)) writeJsonStorage(key, value);
  });
}
```
- **Decisión sugerida**: **Aceptar** (bug real, arreglo pequeño).

### H2 · `clearGameSession` no borra `heroExtras`
- **Impacto**: medio — “nueva partida” conserva la vida/equipo de los héroes.
- **Explicación**: la lista de claves está duplicada y desactualizada respecto a `TRACK_STORAGE_KEYS`.
- **Solución**: usar la constante compartida.
```js
export function clearGameSession() {
  if (!canUseStorage()) return;
  ['trackerData', ...TRACK_STORAGE_KEYS].forEach((key) => removeStorage(key));
}
```
- **Decisión sugerida**: **Aceptar**.

### H3 · Sin validación de datos de héroe al importar
- **Impacto**: alto — un JSON manipulado puede dejar `vida: -5`, `vidaMax: 0` o `cubos` con 99.
- **Explicación**: `validateStorageData` solo comprueba que `heroExtras` sea objeto plano.
- **Solución**: normalizador con topes.
```js
const HERO_LIMITS = { vidaMax: [1, 99], trauma: [0, 2], maldicion: [0, 5], impactoMod: [-20, 20] };
function clamp(value, [min, max]) { return Math.min(max, Math.max(min, Number(value) || 0)); }
export function sanitizeHeroExtras(raw) {
  /* recorre cada héroe, aplica clamp a vida/vidaMax/trauma/maldicion/impactoMod,
     valida cubos 0..cubosMax, estadosAlterados con max por estado y descarta ids desconocidos */
}
```
- **Decisión sugerida**: **Aceptar** (seguridad + integridad).

### H4 · `schemaVersion` no sube con las nuevas funciones
- **Impacto**: medio — no se puede distinguir un guardado previo a la gestión de héroes.
- **Solución**: `schemaVersion: 3` + migrador `migrateSnapshot(snapshot)` que rellene `heroExtras` con valores base y lo registre.
- **Decisión sugerida**: **Aceptar**.

### H5 · Cálculo de daño duplicado entre enemigos y héroes
- **Impacto**: medio — riesgo de divergencia (ya ocurrió: reducción no aplicada a héroes).
- **Solución**: una sola función `applyStatusEffects(entity, phase, { getConfig, labels })` usada por ambos; los héroes pasan un adaptador `extras → { vida, estadosAlterados }`.
- **Decisión sugerida**: **Aceptar** (evita la clase de bug que acabas de reportar).

### H6 · Modales sin *focus trap*
- **Impacto**: medio (accesibilidad).
- **Solución**: `useFocusTrap` y restaurar foco al abridor.
- **Decisión sugerida**: **Aceptar** (D8).

### H7 · Imágenes sin `lazy` ni formatos modernos
- **Impacto**: alto (32 MB de `dist`; 20 de 25 `<img>` sin `loading="lazy"`).
- **Solución**: `loading="lazy" decoding="async"` en las 20 restantes + conversión a WebP con `srcset`.
- **Decisión sugerida**: **Aceptar** (F2).

### H8 · `InitTracker.jsx` monolítico
- **Impacto**: alto (mantenibilidad y riesgo en cada cambio).
- **Solución**: ver A1, extracción por fases con verificación visual.
- **Decisión sugerida**: **Posponer** hasta cerrar funcionalidad; ejecutar A1.1 (motor de turnos) primero.

### H9 · Sin tests ni linter
- **Impacto**: alto (cada cambio se valida a mano).
- **Solución**: X3 + X4 + A6 y *gates* en CI.
- **Decisión sugerida**: **Aceptar** (empezar por `heroStatus` y `storage`).

### H10 · `npm audit` sin umbral en CI
- **Impacto**: medio — un aviso de severidad baja rompe el deploy.
- **Solución**: `npm audit --omit=dev --audit-level=high`.
- **Decisión sugerida**: **Aceptar**.

### H11 · Escritura síncrona por clic en `heroExtras`
- **Impacto**: medio-bajo (jank en móviles lentos).
- **Solución**: A3 (*debounce* 250 ms + flush al cerrar).
- **Decisión sugerida**: **Posponer** (medir antes).

### H12 · `getHeroExtras` en el render de cada carta
- **Impacto**: medio-bajo.
- **Solución**: A2 (caché por versión).
- **Decisión sugerida**: **Aceptar** (barato).

---

## 10. Guardados: verificación de datos de héroe

**Prueba realizada** (guardar partida con héroe configurado y leer el registro):

```text
trackKeys  = ["gameState","initEnemiesState","initRunesState","heroExtras"]
heroFields = [vida, vidaMax, trauma, maldicion, impactoMod, auras, consecuencias,
              estados, estadosAlterados, equipo, equipoMods, cubos, cubosMax, cubosVersion]
muestra    = { vida: 7, vidaMax: 12, impactoMod: 3,
               cubos: {amarillo:1,rojo:1,verde:1,azul:1},
               equipoMods: {arma:{value:2,stat:"ataque"}, amuleto:{value:1,stat:"movimiento"}},
               estadosAlterados: [{id:"VENENO_I",count:2}] }
```

**Conclusión**: el guardado **sí contiene toda la información nueva de los héroes**. Los problemas están en la **restauración** (H1), en la **limpieza** (H2) y en la **validación** (H3).

### G1 · Falta `heroManagement` en el snapshot
- **Impacto**: medio — el interruptor de gestión vive fuera de `GAME_STORAGE_KEYS`; al cargar una partida no se restaura.
- **Solución**: añadir `heroManagement` a `GAME_STORAGE_KEYS` y persistir como booleano.
- **Decisión sugerida**: **Aceptar**.

### G2 · Residuos al importar (ver H1)
### G3 · Sin validación de héroe al importar (ver H3)
### G4 · Añadir `appVersion` y `heroesVersion` al snapshot
- **Impacto**: bajo — facilita migraciones futuras.

---

## 11. Tabla de decisión

| ID | Tema | Impacto | Esfuerzo | Sugerencia |
|---|---|---|---|---|
| H1 | Residuos al cargar partidas | Alto | S | **Aceptar** |
| H2 | `clearGameSession` incompleto | Medio | S | **Aceptar** |
| H3 | Validación de `heroExtras` | Alto | M | **Aceptar** |
| G1 | Guardar `heroManagement` | Medio | S | **Aceptar** |
| H4 | `schemaVersion` 3 + migrador | Medio | S | **Aceptar** |
| H10 | Umbral de `npm audit` | Medio | S | **Aceptar** |
| H7 | Imágenes lazy + WebP | Alto | M | **Aceptar** |
| H12 | Caché `getHeroExtras` | Medio-bajo | S | **Aceptar** |
| H6 | Focus trap en modales | Medio | S | Aceptar |
| H9 | Linter + tests | Alto | M | Aceptar |
| H5 | Unificar motor de estados | Medio | M | Aceptar |
| D1 | Historial agrupado por ronda | Alto | M | Aceptar |
| D4 | Toasts laterales | Alto | S-M | Aceptar |
| D6 | Slot activo resaltado | Alto | S | Aceptar |
| D3 | Filtros de historial | Medio | S | Posponer |
| D2 | Carrusel de turnos | Alto | M | Posponer |
| D7 | Densidad del tablero | Medio | S-M | Posponer |
| D9 | Tokens de color | Medio | M | Posponer |
| A1 | Dividir `InitTracker` | Alto | L | Posponer |
| A4 | Contexto de extras | Alto | M | Posponer |
| H11 | Escritura diferida | Medio-bajo | S | Posponer |
| P2 | API de sincronización | — | L | Posponer |

**Orden recomendado si aceptas todo lo marcado**: H1 → H2 → G1 → H3 → H4 → H10 → H12 → D6 → D4 → D1 → H6 → H7 → H9 → H5.

---

## 12. Anexo: comandos

```bash
npm ci
npm run build
npm run preview
npm run visual:check

# Con las mejoras propuestas
npm run lint
npm run test
npm run test:e2e

# Imágenes (después de añadir ilustraciones nuevas)
npm run images:webp      # PNG/JPG → WebP
npm run images:avif      # WebP/PNG → AVIF (actualiza imports)
npm run images:variants  # 320/640 para miniaturas + manifiesto
```

---

## 13. Estado de implementación

### 1.ª tanda — guardados y sincronización de UI

| ID | Cambio | Archivos |
|---|---|---|
| H1 | Cargar partida limpia el track antes de aplicar (`applyStorageData(data, { scope })`) | `storage.js`, `SavesPanel.jsx` |
| H2 | `clearGameSession` usa `TRACK_STORAGE_KEYS` (incluye `heroExtras`) | `storage.js` |
| G1 | `heroManagement` viaja en el snapshot (configuración) | `storage.js` |
| H3 | `sanitizeHeroExtras`: topes de vida, cubos, trauma/maldición, impacto y estados válidos | `heroSanitize.js` |
| H4 | `schemaVersion: 3` + `migrateSnapshot` (v1/v2 → v3) | `storage.js`, `SavesPanel.jsx` |
| H10 | `npm audit --omit=dev --audit-level=high` | `deploy.yml` |
| H12 | Caché de `getHeroExtras` con invalidación en escritura y `storage` | `heroExtras.js` |
| D6 | Resaltado del slot activo (`.track-slot--active`) | `InitTracker.jsx`, `index.css` |
| D4 | Avisos de escenario en pila lateral con icono y color por tipo | `InitTracker.jsx`, `toastKind.js` |
| H13 | Los efectos de inicio de turno persisten (`processed.hero`, `lastHeroTurn`): recargar ya no los repite | `InitTracker.jsx` |

### 2.ª tanda — motor único, accesibilidad y calidad

| ID | Cambio | Archivos |
|---|---|---|
| H5 | Motor único `applyStatusEffects` para enemigos y héroes (daño, escudos, reducción, tope 4) | `statusEngine.js`, `heroStatus.js` |
| H6 | *Focus trap* reutilizable en héroes, enemigos, dados y confirmaciones | `useFocusTrap.js`, modales |
| H7 | `loading="lazy" decoding="async"` en 19 imágenes + optimización PNG en origen | varios, `optimize-images.mjs` |
| H9 | ESLint (flat config) + Vitest + *gates* en CI | `eslint.config.js`, `vitest.config.js`, `deploy.yml` |

**Resultados**: `dist` 32,15 MB → 14,83 MB · 26 tests · 3 bugs reales detectados por el linter (`setHeroStat` sin exportar, `useLanguage` condicional, `t.emptyPila` inexistente).

> `vite-plugin-image-optimizer` se descartó: duplicaba los archivos optimizados en la raíz del repositorio en cada build.

### 3.ª tanda — historial, cabecera de héroe y limpieza

| ID | Cambio | Archivos |
|---|---|---|
| D1 | Historial agrupado por turno con cabeceras colapsables y contadores | `HistoryPanel.jsx` |
| D3 | Filtros por tipo + búsqueda de texto | `HistoryPanel.jsx` |
| D5 | Cabecera fija del héroe con vida resumida e iconos de estado | `ModalHeroCard.jsx` |
| X1 | Eliminada `lucide-react` (0 usos) | `package.json` |
| X2 | Eliminada `uuid`: `createId()` usa `crypto.randomUUID()` | `id.js` |

### 4.ª tanda — bug de la paleta de estados y primera parte de A1

| Cambio | Detalle | Archivos |
|---|---|---|
| **Bug corregido** | Al consumirse un estado desaparecían todos los botones del panel; ahora la paleta sale del catálogo y siempre está visible | `ModalEnemyCard.jsx` |
| A1 (1/2) | Geometría del tablero extraída (`overlapFor`, `stepFor`, `stackHeight`, `boardSlotHeightFrom`, `compactSlotHeight`, `cardDistance`) | `trackLayout.js` |
| A1 (2/2) | `CharacterCard` y `TrackSlot` extraídos con dependencias explícitas | `CharacterCard.jsx`, `TrackSlot.jsx` |

`InitTracker.jsx`: 4.199 → 3.829 líneas (−370).

### 5.ª tanda — deuda pequeña y E2E en CI

| ID | Cambio | Archivos |
|---|---|---|
| E2 | `.env.example` en UTF-8 (tenía `raÃ­z`) + `VITE_APP_VERSION` | `.env.example` |
| E3 | `appVersion` en cada snapshot | `storage.js` |
| F5 | `robots.txt`, `theme-color`, descripción y Open Graph | `index.html`, `public/robots.txt` |
| H11 | Escrituras de `heroExtras` agrupadas (250 ms) con volcado al guardar/ocultar/cerrar | `heroExtras.js`, `storage.js` |
| F1 | `manualChunks` por paquete (`vendor-icons`, `vendor-router`) | `vite.config.js` |
| — | Suite **E2E Playwright** (10 pruebas) + job en CI con reporte en fallo | `tests/e2e/*`, `playwright.config.js`, `deploy.yml` |

**Cobertura E2E**: 11 posiciones · resaltado del turno · lista compacta · estados del enemigo que se consumen · paleta siempre disponible · snapshot con versión y datos de héroe · saneado al cargar · cabecera del héroe · *focus trap* · dado trampa.

### 6.ª tanda — correcciones visuales y C (WebP)

| Cambio | Detalle | Archivos |
|---|---|---|
| **Regresión corregida** | `countsPerSlot` devolvía alturas y `boardSlotHeightFrom` volvía a aplicar `stackHeight`: el tablero crecía al doble y había que hacer scroll para ver el track | `InitTracker.jsx`, `trackLayout.test.js` |
| **Resaltado del turno** | Haz vertical de 3 px sobre la línea + anillo esmeralda en la etiqueta; no tapa cartas y funciona en tablero y lista | `index.css` |
| Configuración · héroes | Ilustraciones con `object-contain`: ya no se recortan | `Tracker.jsx` |
| Configuración · enemigos | Selección rápida por expansión con `aria-pressed`, color activo, check, contador `n/total` y tooltip | `Tracker.jsx` |
| Vistas ampliadas | Paleta de estados con `flex-wrap`: en móvil se reparte en varias filas sin salirse | `ModalEnemyCard.jsx`, `ModalHeroCard.jsx` |
| **C · WebP** | 57 ilustraciones convertidas (calidad 82) e imports actualizados por script | `convert-to-webp.mjs`, `src/assets/**` |

**Resultados**

```text
dist        32,15 MB → 8,87 MB  (−72 %)
tablero     slot 457 px · viewport 718/718 (sin scroll vertical)
resaltado   haz 3×448 px contenido + anillo rgb(52,211,153)
móvil 390   fila de estados 300/300 y 312/312 → sin desbordar
E2E         10/10 · Unit 33/33 · Lint 0 errores
```

Scripts: `npm run images:webp` (conversión + imports) y `npm run images:optimize` (compresión PNG).

### 7.ª tanda — correcciones persistentes y nuevas vistas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Tablero más bajo** | `MIN_SLOT_HEIGHT` 448 → 340 y `compact` 360 → 300: el track sube ~55 px y desaparece el espacio muerto | `trackLayout.js` |
| **Anillo en la carta** | El resaltado del turno pasa de la etiqueta a **la carta activa** (`.track-card--active`, radio 12 px + halo) | `TrackSlot.jsx`, `index.css` |
| Config · héroes | Ilustraciones `object-contain` sobre fondo oscuro (sin recortes) | `Tracker.jsx` |
| Config · enemigos | Selección rápida con `data-state`, tres tonos, check/contador y texto “Todos añadidos / 8/10 añadidos / Sin añadir” | `Tracker.jsx` |
| Modales | Paleta de estados con `flex-wrap` y chips `w-8` en móvil: 320 px → fila 230/230 y 242/242 sin desbordar | ambos modales |
| Móvil | La bolsa de runas arranca cerrada por debajo de 1024 px | `InitTracker.jsx` |
| **D2 · Carrusel** | Franja anterior / actual / siguiente con icono por tipo y anillo en el turno actual | `TurnCarousel.jsx` |
| **D7 · Densidad** | Botón en la barra: escala cartas y pilas 0,85× y se guarda en `trackDensity` | `TurnTrackBoard.jsx`, `TrackSlot.jsx` |
| **D9 · Tokens (parcial)** | Paleta de eventos (`--event-*`) y clases `.history-kind-*` usadas por el historial | `index.css`, `HistoryPanel.jsx` |
| **A4 · Contexto de héroe** | `HeroExtrasProvider` como fuente de verdad reactiva; `InitTracker` y el modal dejan de llevar contadores manuales | `HeroExtrasContext.jsx`, `InitTracker.jsx`, `AnimatedRoutes.jsx` |
| **H8 (1/3)** | `useStatusEffects`: efectos de enemigo y héroe fuera de `InitTracker` | `useStatusEffects.js` |

**Verificación**

```text
Carrusel    prev=Vorn · current=Arquero Esqueleto · next=Jaheen
Densidad    slot 347 → 251 px · aria-pressed=true · trackDensity="compact"
Anillo      box-shadow rgba(52,211,153,0.95) sobre la carta (radio 12 px)
Móvil 320   paleta enemigo 230/230 · héroe 242/242
Suite       Lint 0 errores · Unit 33 · E2E 12/12 · dist 8,88 MB
```

### 7.ª tanda (ajustes)

| Cambio | Detalle | Archivos |
|---|---|---|
| **Halo eliminado** | Fuera el haz y el anillo delánime turno activo. Queda la flecha sobre la carta y `data-current-turn` como marca | `index.css`, `TrackSlot.jsx` |
| **Imágenes al ras** | Configuración de héroes y enemigos: `object-cover object-top`, de modo que el borde superior de la ilustración coincide con el marco | `Tracker.jsx` |
| **Arranque blindado** | `useHeroExtras` ya no lanza si falta el proveedor (caso de fragmentos antiguos en caché): usa las utilidades directamente | `HeroExtrasContext.jsx` |
| **ErrorBoundary útil** | Detecta fallos de *chunk* (“Hay una versión nueva…”), ofrece **Recargar** y muestra los detalles técnicos bajo demanda | `ErrorBoundary.jsx` |

**Verificación**

```text
Turno      ::before content = none · flecha presente · carta marcada
Tablero    slot 347 px · sin scroll de página
Héroe img  object-fit cover · object-position 50% 0% · borde superior alineado
Enemigo    object-fit cover · object-position 50% 0%
Suite      Lint 0 · Unit 33 · E2E 12/12 · dist 8,88 MB
```
### 8.ª tanda — reorganización de la barra del tablero

| Cambio | Detalle | Archivos |
|---|---|---|
| **Una sola fila** | Barra en tres zonas: izquierda (Tablero/Lista + ronda), centro (Deshacer/Siguiente) y derecha con dos cuadros: **Vista del tablero** y **Paneles** | `TurnTrackBoard.jsx` |
| **Cuadro Vista** | Densidad · solape de cartas · zoom (%) · modo presentación | `TurnTrackBoard.jsx` |
| **Cuadro Paneles** | Bolsa · historial · **turnos** · dados | `TurnTrackBoard.jsx` |
| **Carrusel abajo** | El panel anterior/actual/siguiente se mueve **debajo del tablero** y se muestra con su propio botón | `TurnTrackBoard.jsx`, `InitTracker.jsx` |
| **Solape de cartas** | Nuevo modo: acerca las cartas de cada pila al 72 % y reduce la altura del slot; se guarda en `trackOverlap` | `TrackSlot.jsx`, `initTracker` |
| Etiquetas | Botones de los cuadros solo con icono (tooltip y `aria-label`) para que quepa todo | `TurnTrackBoard.jsx` |

**Medición**

```text
1600×950   barra 64 px · una fila · grupos: Vista del tablero + Paneles
1280×800   barra 64 px · una fila
420×900    se apila en 3 filas (móvil) · carrusel oculto por defecto
Solape     separación 85 px → 61/53 px · slot 669 → 482 px · persistido
Carrusel   visible por defecto en escritorio · toggle 1 → 0
Suite      Lint 0 · Unit 33 · E2E 13/13
```
### 9.ª tanda — estados, portada y cronómetro

| Cambio | Detalle | Archivos |
|---|---|---|
| **Paleta de estados** | Chips flexibles (`flex-1 basis-0`, mínimo 2,1 rem y máximo 3,5 rem): ocupan **una sola fila** y se reparten todo el ancho, centrados; si no caben, pasan a varias filas | `ModalEnemyCard.jsx`, `ModalHeroCard.jsx` |
| **Portada animada** | Logo con latido (`homeLogoBeat`, 4,2 s) y esqueleto de fondo con deriva lenta (`SkeletonDrift`, 18 s, opacidad 7 %) | `HomeMenu.jsx`, `index.css` |
| **Cronómetro de turno** | `mm:ss` por turno, reiniciado al empezar cada uno; **rojo con anillo** a partir de 5:00 | `InitTracker.jsx`, `turnTimer.js` |
| **Tiempo por héroe** | Al cerrar el turno se suma a `tiempoTotal` del héroe y se registra en el historial: `⏱ Vorn: 00:04 · total 00:04` | `heroExtras.js`, `heroSanitize.js` |
| **Estadísticas** | El modal del héroe muestra **Tiempo total** al final, tras auras, consecuencias y estados | `ModalHeroCard.jsx` |
| **Versión visible** | `v1.0.0 · <commit>` en la barra superior para detectar builds antiguos | `BuildBadge.jsx`, `vite.config.js`, `TopMenu.jsx` |

**Medición**

```text
Cronómetro     00:01 → 00:03 (avanza 1 s)
Acumulado      vorn 4 s · historial "⏱ Vorn: 00:04 · total 00:04"
Modal héroe    Tiempo total 00:04
Paleta 1440    10 chips · 1 fila · 48 px cada uno · ocupa 518/518 px
Paleta 360     2 filas · 0 desbordamiento
Portada        logo homeLogoBeat · esqueleto homeSkeletonDrift (opacidad 0,07)
Suite          Lint 0 · Unit 36 · E2E 15/15 · dist 8,89 MB
```
### 10.ª tanda — seguridad, motor de turno y tokens

| Cambio | Detalle | Archivos |
|---|---|---|
| **F4 · CSP** | `<meta http-equiv="Content-Security-Policy">` inyectada solo en el build (GitHub Pages no permite cabeceras): `default-src 'self'`, `script-src 'self'`, `object-src 'none'`, `base-uri 'self'`, fuentes de Google permitidas | `vite.config.js` |
| **H8 2/3 · cursor** | `useTurnCursor` aísla índice, ronda, turnos extra y pila de deshacer (límite 10) | `hooks/useTurnCursor.js` |
| **H8 2/3 · orden** | `findNextActiveEntity` / `indexOfEntityInOrder` puros, con tests | `utils/turnOrder.js` |
| **H8 2/3 · historial** | `pushEntry` / `popEntry` con límite, con tests | `utils/turnHistory.js` |
| **D9 · facciones** | Tokens `--faction-*` y `--category-*`; clases `.faction-bg-*` y bordes tokenizados | `index.css` |
| **D9 · estados** | `--state-add`, `--state-remove`, `--state-chip-*` con `.state-btn-*` y `.state-chip` | `index.css`, `ModalEnemyCard.jsx` |
| **Avisos de lint** | **116 → 0**: imports muertos, variables sin usar, mapas obsoletos y 4 dependencias de hooks corregidas; los 2 efectos de turno intencionales quedan documentados con su `eslint-disable` | varios |
| **Tests** | +9 unitarios (`turnOrder`, `turnHistory`) y +1 E2E de CSP | `*.test.js`, `tests/e2e/seguridad.spec.js` |

**Medición**

```text
CSP            meta presente · 0 violaciones al cargar y al abrir modales
Facciones      borde rgb(255,255,255) desde --faction-blanco
Estados        chip rgba(30,41,59,.7) · + rgb(21,128,61) · − rgb(185,28,28)
InitTracker    4.087 → 4.000 líneas
Suite          Lint 0 errores/0 avisos · Unit 45 · E2E 16/16
```
### 11.ª tanda — volteo de cartas y fin de H8

| Cambio | Detalle | Archivos |
|---|---|---|
| **Volteo sin quedarse girado** | La carta ya no rota 180° de forma permanente: animación `cardFlipY` (0→90°→0) que la deja recta. El estado interno que se quedaba atascado desaparece | `index.css`, `EnemyCard.jsx`, `InitTracker.jsx` |
| **Alternancia A/B fiable** | La cara de partida se lee del tablero (no de la entidad, que puede estar desfasada) y la vuelta a A restaura un **respaldo** guardado en la propia carta | `InitTracker.jsx` |
| **Variante correcta** | Antes se copiaban estadísticas de otra categoría (`ataque 6 → 8`); ahora el respaldo conserva vida, ataque, movimiento y capacidades de la cara A, y la evolución se suma aparte | `InitTracker.jsx` |
| **Runas** | Mismo tratamiento: cara actual desde el tablero y animación sin giro persistente | `InitTracker.jsx` |
| **H8 3/3** | Paneles de escenario/pilas extraídos a `ScenarioPanels` (pilas, pila concentrada, barricadas, puntos de aparición, claves de runa y rescate): consume los contextos, sin props | `components/scenario/ScenarioPanels.jsx`, `TopMenu.jsx` |

**Medición**

```text
Animación   clase card-flip durante 0,6 s · al terminar transform:none
Caras       A → B → A → B alternando en turnos consecutivos
Estadísticas cara A  ataque 6 (+2 evolución) · movimiento 4 (+1) · vida 24
TopMenu     1.503 → 1.029 líneas · ScenarioPanels 540 líneas
Suite       Lint 0 · Unit 45 · E2E 18/18
```
### 12.ª tanda — historial acotado, versión y almacenamiento

| Cambio | Detalle | Archivos |
|---|---|---|
| **Historial acotado** | El panel ya no crece sin límite: `max-h-[55dvh]` en móvil y `max-h-[calc(100dvh-17rem)]` en escritorio, con scroll interno | `HistoryPanel.jsx`, `InitTracker.jsx` |
| **Sin arrastre** | Con el historial abierto la página vuelve a medir 900 px (antes 958): el tablero y la barra quedan fijos | `InitTracker.jsx` |
| **Versión solo en portada** | El badge `v1.0.0 · <commit>` sale del track y se coloca al pie de la página inicial | `TopMenu.jsx`, `HomeMenu.jsx` |
| **Rescate de cuota** | Si la escritura falla, se recorta el historial a 40 entradas y se reintenta; el aviso indica clave y tamaño | `storage.js`, `StorageWarning.jsx` |

**Medición**

```text
Historial   panel 628 px ≤ tablero 658 px · scroll interno activo
Página      900 px = ventana (sin arrastre)
Badge       track: ausente · portada: v1.0.0 · 1021a684
Suite       Lint 0 · Unit 45 · E2E 18/18
```
### 13.ª tanda — invocación de enemigos y cuota real

| Cambio | Detalle | Archivos |
|---|---|---|
| **Causa de la Plañidera** | `shadow_cultist_scenario` no declara `comportamiento` y no está en la lista configurable: el filtro exigía igualdad exacta y salía en silencio. Ahora se normaliza (`estandar`) y se aceptan las apariciones de escenario | `enemyVariant.js`, `InitTracker.jsx` |
| **Un solo criterio** | La selección de variante sale de una función pura usada por invocación manual, cartas y mecánicas; si no hay coincidencia se avisa, nunca se falla en silencio | `enemyVariant.js` |
| **Cuota acotada** | Al persistir se compacta cada enemigo (lista blanca de campos), se descartan estados a cero, se deduplica por `uuid` y se limita a 150 entradas | `enemySanitize.js`, `InitEnemiesContext.jsx` |
| **Barra móvil** | Botones de menú y grupo derecho con `shrink-0`: dejan de solaparse y el icono de Escenario queda pulsable | `TopMenu.jsx` |

**Medición**

```text
Datos de la Plañidera   categoría esbirro · color escenario · sin comportamiento · fuera de `enemies`
Antes                    filtro exacto → `selected = undefined` → return silencioso
Ahora                    findEnemyVariant la encuentra · toast si no hubiera coincidencia
Cuota                    payload de 1000 elementos descartado por la lista blanca (test)
Suite                    Lint 0 · Unit 59 · E2E 18/18
```
### 14.ª tanda — filtros del selector manual de enemigos

| Cambio | Detalle | Archivos |
|---|---|---|
| **Filtros en cabecera** | Chips de color y categoría (con «Todos/Todas»), contador `visibles de total` y el buscador existente; el color inicial es el del menú y se valida contra las expansiones activas | `InitTracker.jsx`, `manualEnemyFilter.js` |
| **Facetas reales** | Solo se ofrecen colores y categorías presentes; las categorías se recalculan al cambiar de color y se limpian si dejan de aplicar | `manualEnemyFilter.js` |
| **Búsqueda sin acentos** | La consulta normaliza mayúsculas y diacríticos y busca por nombre traducido o id | `manualEnemyFilter.js` |
| **Pantallas bajas** | En móvil horizontal el modal crece a 94 dvh, compacta cabecera/chips/pie y mantiene la lista con scroll propio; en vertical los chips pasan a varias líneas | `index.css`, `InitTracker.jsx` |
| **Limpieza** | Se elimina `getEnemiesByColor`, sin uso tras unificar el filtrado | `InitTracker.jsx` |

**Medición**

```text
Unit       72 tests (9 nuevos del filtro)
E2E        21/21 (3 nuevos: apertura por color, combinación con contador, añadir)
Lint       0 problemas
Build      OK
Modal 844×390   cabecera compacta · lista 154 px · sin desborde horizontal · pie visible
Modal 667×375   lista 140 px · pie visible
Modal 390×844   chips en 3 líneas · lista 288 px
Modal 1440×950  lista 322 px
```

### 15.ª tanda — rediseño de runas y escenario

| Cambio | Detalle | Archivos |
|---|---|---|
| **Runas con cabecera fija** | Cabecera sticky con runas colocadas y fichas en bolsa; rejilla responsive de tarjetas (cartas, bolsa, manifestar, fichas, cascada) | `TopMenu.jsx` |
| **Zona de riesgo** | Las acciones sin deshacer (retirar del medidor, eliminar de la bolsa, reset) se agrupan al final y piden confirmación indicando el color afectado | `TopMenu.jsx`, `es.json`, `en.json` |
| **Escenario por secciones** | Monstruo y cartas con contadores en la cabecera; los retratos pasan a botones con `aria-pressed` | `TopMenu.jsx` |
| **Nodos en Runas** | `ScenarioPanels` (pilas, nodos, áreas) se mantiene en Runas con sección y contador propios | `TopMenu.jsx` |
| **Diálogos en portal** | Pulsar dentro de un `ConfirmDialog` ya no cierra el menú que lo abrió | `TopMenu.jsx` |

**Medición**

```text
Unit       72 tests
E2E        24/24 (3 nuevos: runas, confirmación de retirada, escenario)
Lint       0 problemas
Build      OK
Cabecera   sticky verificada tras scroll (top constante)
Contadores Runas 0 · Fichas 36/36 · Nodos 0 · Monstruo 0/3 · Cartas 0/2
Anchos     sin overflow horizontal (844 y 1440)
```

### 16.ª tanda — nodos de vuelta a Runas y cierre de D9

| Cambio | Detalle | Archivos |
|---|---|---|
| **Nodos en Runas** | `ScenarioPanels` vuelve a Runas como sección «Nodos y áreas» con contador; Escenario queda en monstruo y cartas | `TopMenu.jsx`, `es.json`, `en.json`, `runas-escenario.spec.js` |
| **D9 · botones** | 30 pares verde/rojo (`green-700`/`red-700`) pasan a `.state-btn-add`/`.state-btn-remove`; mismos colores, sin cambio visual | `TopMenu.jsx`, `ScenarioPanels.jsx`, `InitTracker.jsx`, `ModalHeroCard.jsx` |
| **D9 · verificación** | El E2E comprueba la clase y el color computado del botón de activación | `runas-escenario.spec.js` |

**Medición**

```text
Unit       72 tests
E2E        24/24
Lint       0 problemas
Build      OK
Botones    30 sustituciones automáticas + 2 manuales
Color      Activa Invadidos → rgb(21, 128, 61) desde --state-add
Nodos      chip «Nodos 0» y sección con «Añadir Pila de Runas» en Runas
```

### 17.ª tanda — nueva disposición de los menús

| Cambio | Detalle | Archivos |
|---|---|---|
| **Enemigos en dos bloques** | Aleatorios 2×2 a la izquierda; manuales en dos filas (5+4) y botón genérico que abre el selector sin preselección; reset centrado debajo | `TopMenu.jsx`, `es.json`, `en.json` |
| **Runas en tres columnas** | Cartas \| bolsa \| añadir+manifestar en la primera fila; zona de riesgo en la segunda y nodos en la última | `TopMenu.jsx` |
| **Escenario lado a lado** | Monstruo y cartas en la misma fila desde `sm`; retratos limitados a 190 px con `srcset` | `TopMenu.jsx` |
| **Pruebas de estructura** | Cuatro E2E miden 2×2, dos filas, centrado del reset, tres columnas y fila de escenario | `enemigos-manual.spec.js`, `runas-escenario.spec.js` |

**Medición**

```text
E2E        28/28
Enemigos   aleatorios 2×2 · manuales 5+4 · reset centrado (±0 px)
Runas      3 columnas (y=123, 461 px) · riesgo antes que nodos
Escenario  2 columnas en 1440 y 844 · retratos 190 px (121 px en 844)
```

### 18.ª tanda — F2: AVIF y `srcset`

| Cambio | Detalle | Archivos |
|---|---|---|
| **AVIF** | 101 ilustraciones convertidas a AVIF q60; los imports pasan a `.avif` y los WebP/PNG quedan como respaldo sin importarse | `scripts/convert-to-avif.mjs`, `enemies.js`, `heroes.js`, `expansions.js`, `HomeMenu.jsx` |
| **Variantes 320/640** | 82 miniaturas con 91 variantes y manifiesto generado | `scripts/generate-image-variants.mjs`, `assets/imageVariants.js` |
| **`ResponsiveImage`** | Componente con `srcset`/`sizes` usado en cartas, héroes y retratos de escenario; cae al `src` normal si no hay variantes | `ResponsiveImage.jsx`, `EnemyCard.jsx`, `CharacterCard.jsx`, `TopMenu.jsx` |
| **Comandos** | `npm run images:avif` y `npm run images:variants` documentados | `package.json`, este documento |

**Medición**

```text
dist       8,9 MB → 8,36 MB (7,0 MB sin las variantes de srcset)
Imágenes   5,45 MB en dist (187 AVIF; los originales WebP/PNG no se importan)
Transfer   retrato de héroe 39 KB → 13 KB (−66 %) · tracker 269 KB → 196 KB (−27 %)
E2E        28/28 · Unit 72 · Lint 0
```

### 19.ª tanda — F4: CSP reforzada dentro de lo que permite Pages

| Cambio | Detalle | Archivos |
|---|---|---|
| **CSP endurecida** | `script-src-attr 'none'`, `worker-src 'none'`, `frame-src 'none'` y `upgrade-insecure-requests`; se mantiene `style-src 'unsafe-inline'` por los estilos de React/framer-motion | `vite.config.js` |
| **Metas de privacidad** | `referrer=no-referrer`, `color-scheme=dark` y `format-detection=telephone=no` | `index.html` |
| **Prueba de seguridad** | El E2E verifica las directivas nuevas, las metas y que `frame-ancestors` no se declara (se ignoraría en `<meta>`) | `seguridad.spec.js` |
| **Límites documentados** | `docs/SEGURIDAD.md`: cabeceras reales de Pages, clickjacking residual y qué haría falta para cerrarlo | `docs/SEGURIDAD.md` |

**Medición**

```text
CSP        14 directivas · 0 violaciones al cargar y al abrir un modal
HSTS       max-age=31556952, servido por GitHub Pages (curl -I)
Pages      sin frame-ancestors, report-to ni Permissions-Policy (documentado)
E2E        28/28 · Unit 72 · Lint 0
```

### 20.ª tanda — ajustes finos de menús y submenú Nodos

| Cambio | Detalle | Archivos |
|---|---|---|
| **Enemigos** | El botón «Manual» pasa a ser el 10.º de la rejilla, con el mismo icono de monstruo: dos filas de 5 | `TopMenu.jsx`, `es.json`, `en.json` |
| **Cartas de runa** | Tres filas: Oscuridad · Asalto · (Rey Redivivo + Huésped + Invadidos) | `TopMenu.jsx` |
| **Añadir y manifestar** | «Añadir Runas en Masa» y «Manifestar Runa» comparten fila en la tercera columna | `TopMenu.jsx` |
| **Zona de riesgo** | La frase va junto al título y las tarjetas se centran | `TopMenu.jsx` |
| **Submenú Nodos** | Sale de Runas: menú propio entre Runas y Escenario, icono `GiPositionMarker` y contador en la cabecera; desaparece el número suelto de la sección | `TopMenu.jsx`, i18n, specs |

**Medición**

```text
Enemigos   10 botones · 2 filas (5+5)
Runas      cartas y=164/214/264 · en masa y manifestar y=213
Riesgo     cabecera de 20 px (título + frase en una línea)
Nodos      menú entre Runas y Escenario · 1 sección · chip «Nodos 0»
E2E        29/29
```

### 21.ª tanda — Fase A: navegación, reglas y tutorial

| Cambio | Detalle | Archivos |
|---|---|---|
| **Portada** | Barra sin Partidas/Gestionar; botón Configurar con el texto correcto; accesos a Partidas y Tutorial en el contenido | `HomeMenu.jsx`, `TopMenuLanguage.jsx` |
| **Pie** | Marca DaRkFiDoDiDo (a la espera del logo definitivo), versión del build y enlaces a GitHub e Instagram | `SiteFooter.jsx` |
| **Tutorial** | Página `/tutorial` bilingüe con ocho secciones, ampliable con cada mejora | `pages/Tutorial.jsx`, `AnimatedRoutes.jsx`, i18n |
| **Versión de reglas** | `RulesProvider` con detección automática por Apocalipsis, forzado manual persistido y aviso de incoherencia | `utils/rulesVersion.js`, `context/RulesContext.jsx`, `Config.jsx` |
| **Partidas en Configuración** | Panel plegable con `SavesPanel`; desaparece el botón «Ir a Partidas» | `Config.jsx` |
| **Menú de juego** | Partidas, música, inicio, configuración e idioma bajo un desplegable en el track | `TopMenu.jsx` |
| **Estilos de configuración** | Títulos de paso con acento lateral, sin iconos; título principal en blanco | `Tracker.jsx` |

**Medición**

```text
E2E       34/34 (5 nuevos de Fase A)
Reglas    1.5 sin Apocalipsis · 2.0 con apocalypse_adventures · override 1.5 avisa
Menú      4 acciones + idioma · Escape cierra
Pie       GitHub, Instagram y v1.0.0 · hash visibles
```

### 22.ª tanda — Fase B: clases, recursos y reinicio de héroe

| Cambio | Detalle | Archivos |
|---|---|---|
| **Clases** | Mapa normalizado profesión → clase (Maga/Mago, Bárbara/Bárbaro, Paladina/Paladín…) con etiquetas bilingües | `data/heroClasses.js` |
| **Recursos** | Concentración (todos), Ki (monje), Furia (bárbaro) y Fruto de vida (druida), máximo 4, ligados a la clase y con icono propio | `data/estadosAlterados.js`, assets |
| **Enemigos** | Su paleta y su estado inicial excluyen los recursos de héroe | `ModalEnemyCard.jsx`, `InitTracker.jsx` |
| **Reinicio de héroe** | Botón con confirmación: quita estados y estados alterados, trauma/maldición a 0 y cubos al máximo; la vida no cambia | `ModalHeroCard.jsx`, `heroExtras.js` |
| **Guardado** | Los recursos entran en `heroExtras` y en el saneado de importación existente | `heroSanitize.js` |
| **Pruebas** | 8 unitarios nuevos (clases, catálogos, reinicio) y 3 E2E (Sun/Katarina, iconos en carta, reinicio) | tests |

**Medición**

```text
Unit       80 tests
E2E        37/37
Sun        Concentración + Ki · sin Furia ni Fruto
Katarina   Furia · sin Ki
Reinicio   estadosAlterados [] · trauma/maldición 0 · cubos = máximos · vida intacta
```

### 23.ª tanda — Fase C: habilidades, capacidades, equipo y almacén

| Cambio | Detalle | Archivos |
|---|---|---|
| **Logo** | La marca definitiva de DaRkFiDoDiDo se integra en el pie con fondo transparente | `SiteFooter.jsx`, `assets_logo/darkfidodido.png` |
| **Habilidades** | Cinco categorías con dos rombos de nivel; cada nivel añade un cubo del color de la categoría. El rol de mazmorra permite elegir entre los cuatro colores y mueve su cubo | `heroExtras.js`, `ModalHeroCard.jsx` |
| **Capacidades de clase** | Tres capacidades con nombre manual y dos rombos de estrella; el nivel 2 exige el 1 | `heroExtras.js`, `ModalHeroCard.jsx` |
| **Equipo** | Iconos de Game Icons en las seis ranuras (arma, mano torpe, armadura, amuleto, bolsas) | `ModalHeroCard.jsx` |
| **Almacén** | Objetos manuales por héroe (hasta 20) con alta, borrado y persistencia | `heroExtras.js`, `heroSanitize.js` |
| **Layout** | El modal pasa a `max-w-5xl` y las secciones se apilan en móvil | `ModalHeroCard.jsx` |
| **Pruebas** | 5 unitarios nuevos y 2 E2E (cubos por nivel, capacidades y almacén persistente) | tests |

**Medición**

```text
Unit       85 tests
E2E        39/39
Habilidad  nivel 1 → +1 cubo del color · nivel 2 exige el 1
Mazmorra   cambiar de color mueve el cubo
Almacén    persiste tras recargar
Modal      1024×920 · 11 secciones
```

### 24.ª tanda — Fase E: campamento del grupo y reinicio de partida

| Cambio | Detalle | Archivos |
|---|---|---|
| **Campamento** | Objetos compartidos del grupo (hasta 30) en un modal del menú de juego; viven en `gameState` y viajan en los guardados | `GameContext.jsx`, `CampDialog.jsx` |
| **Reinicio por capas** | Siempre reinicia turno, historial y enemigos; dos casillas opcionales para runas (cartas, fichas, pilas, mecánicas) y héroes (vida, estados, recursos, cubos) | `InitTracker.jsx`, `RestartGameDialog.jsx` |
| **Menú de juego** | Nuevas entradas «Campamento» y «Reiniciar partida» separadas de la navegación | `TopMenu.jsx` |
| **Pruebas** | Un unitario (`resetHeroForNewGame`) y dos E2E: persistencia del campamento y reinicio completo | tests |

**Medición**

```text
Unit       86 tests
E2E        41/41
Campamento persiste tras recargar
Reinicio   gameLog 0 · enemigos 0 · pilas/fichas 0 · vida al máximo · cubos al máximo
```

### 25.ª tanda — Ajustes de la ficha y orden por clase

| Cambio | Detalle | Archivos |
|---|---|---|
| **Habilidades** | Los dos rombos de cada habilidad viven dentro de su cubo de acción; el rol de mazmorra va debajo de los cuatro | `ModalHeroCard.jsx` |
| **Color de mazmorra** | Se elige al marcar el primer rombo y se puede cambiar después con el círculo de color; el cubo se mueve de color | `ModalHeroCard.jsx` |
| **Capacidades** | Tres rombos por capacidad; el 2 y el 3 exigen el 1 y son independientes entre sí | `heroExtras.js`, `heroSanitize.js` |
| **Reinicio** | El botón de reiniciar héroe deja también la vida al máximo | `heroExtras.js` |
| **Orden** | Selector Nombre/Clase en la selección de héroes, con orden alfabético dentro de cada clase | `Tracker.jsx` |
| **Compatibilidad** | Guardados con `nivel` 0-2 se migran a tres booleanos | `heroSanitize.js` |
| **Pruebas** | Un unitario nuevo y dos E2E (color de mazmorra y orden por clase) | tests |

**Medición**

```text
Unit       86 tests
E2E        43/43
Mazmorra   color elegido al marcar · cambio de color mueve el cubo
Capacidad  tres rombos · 2 y 3 bloqueados sin el 1
Orden      Clase: Maya, Elros, Jaheen, Vorn, Lorelai · Nombre: Elros, Jaheen, Lorelai, Maya, Vorn
```

### 26.ª tanda — Fase D: compañeros y mascotas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Catálogo** | 23 criaturas (7 mascotas y 16 compañeros) con alias, subtipo, ataque, movimiento, vida y capacidades | `data/companions.js` |
| **Asignación** | En la ficha del héroe, con selector por tipo y sin límite de compañeros ni mascotas | `ModalHeroCard.jsx` |
| **Ficha** | Modal con ataque, movimiento, vida editable y estados alterados propios | `ModalCompanionCard.jsx` |
| **Turno** | Se insertan tras su héroe en orden de aparición y actúan una vez por vuelta; el carrusel los muestra con icono propio | `utils/turnOrder.js`, `InitTracker.jsx` |
| **Persistencia** | `trackerData.companions` guarda asignación, vida y estados; el reinicio de partida los restaura | `TrackerContext.jsx` |
| **Pruebas** | 3 unitarios de orden y 2 E2E (asignación/persistencia y turno) | tests |

**Medición**

```text
Unit       89 tests
E2E        45/45
Catálogo   23 criaturas
Turno      Vorn → Drumm → Bronx (orden de aparición, una vez cada uno)
Persistencia vida 0/1 y 1 estado tras recargar
```

> El stub anterior de `companions.js` (Alyra, Koragg, Sir Thorend, Jorgen, Nereida y Renz, sin datos) se retiró; la tabla nueva es la fuente.

### 27.ª tanda — Assets de los PDF de compañeros y mascotas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Extracción** | 23 cartas recortadas de las fotos (16 compañeros en dos hojas y 7 mascotas), con coordenadas medidas sobre una rejilla | temporal |
| **Assets** | WebP de 480 px de alto, esquinas redondeadas y transparencia; 0,41 MB en total | `src/assets/companions/` |
| **Integración** | Imagen en la cabecera de la ficha y miniatura en la lista del héroe | `ModalCompanionCard.jsx`, `ModalHeroCard.jsx` |
| **Pruebas** | 89 unitarios y 45 E2E sin cambios | |

**Medición**

```text
Assets     23 WebP · 0,41 MB
Tamaño     480 px de alto · alfa
Build      24 WebP emitidos (23 + Apocalipsis)
```

> El recorte se hizo por coordenadas medidas (las fotos tienen perspectiva y sombras). `rembg` se probó para aislar la figura, pero dejaba restos del marco; se conserva la carta completa recortada, que es la que se usa en la app.

### 28.ª tanda — Compañeros ligados a expansiones

| Cambio | Detalle | Archivos |
|---|---|---|
| **Catálogo** | Las 23 criaturas declaran `expansionId: 'base'` | `data/companions.js` |
| **Expansiones** | `base` lista sus 16 compañeros y 7 mascotas; el resto queda vacío | `data/expansions.js` |
| **Selector** | `getCompanionsForExpansions` filtra por las expansiones activas y avisa si no hay criaturas | `ModalHeroCard.jsx` |
| **Futuro** | Una expansión nueva solo añade entradas con su `expansionId`; la UI no cambia | — |
| **Pruebas** | 3 unitarios del filtro | tests |

**Medición**

```text
Unit       92 tests
E2E        45/45
base       → 23 criaturas
luccanor   → 0
base+luccanor → 23
```

### 29.ª tanda — Compañeros: menú superior, track y capacidades

| Cambio | Detalle | Archivos |
|---|---|---|
| **Menú** | Botón «Compañeros» en la barra superior; selector con catálogo por expansión, asignación a héroes en juego y lista de asignados | `TopMenu.jsx`, `CompanionPicker.jsx` |
| **Track** | Tarjeta del compañero detrás de su héroe, con borde ámbar, vida, estados y resaltado de turno; al pulsarla abre su ficha | `TrackSlot.jsx`, `CompanionTrackCard.jsx` |
| **Ficha** | Capacidades separadas por `;`, `,` y `:`, con textos y descripciones del diccionario de condiciones | `companionAbilities.js`, `ModalCompanionCard.jsx` |
| **Imágenes** | PNG con alfa normalizados a WebP 480×640 y centrados | `assets/companions/` |
| **Héroe** | La ficha del héroe solo lista sus criaturas y remite al menú para añadir | `ModalHeroCard.jsx` |
| **Pruebas** | 5 unitarios del parser y 2 E2E del flujo completo | tests |

**Medición**

```text
Unit       97 tests
E2E        45/45
Criaturas  23 (16 compañeros + 7 mascotas)
```

> Las variantes «Conner (desarmado)», «Janina (desarmada)» y «Tharmagar (resentido)» comparten imagen con su versión normal porque los PNG recibidos son idénticos.

### 30.ª tanda — GenCon Exclusive y rol Asistente

| Cambio | Detalle | Archivos |
|---|---|---|
| **Expansión** | Nueva expansión «GenCon Exclusive» antes de las de Apocalipsis; solo aporta el rol Asistente | `expansions.js`, `gencon.avif` |
| **Rol** | Asistente/Attendant ligado a `gencon`; ocupa la posición de Apoyo (índice 2 abajo) | `roles.js`, `turnOrder.js` |
| **Exclusión** | Al asignar Asistente se libera Apoyo y viceversa; el track usa el mismo hueco | `Tracker.jsx` |
| **Disponibilidad** | Solo con la expansión activa; si se desactiva, el rol se descarta | `getRolesForExpansions` |
| **Pruebas** | 3 unitarios de roles y 2 E2E (exclusión y visibilidad) | tests |

**Medición**

```text
Unit       100 tests
E2E        47/47
Roles      base 5 · con GenCon 6
```

### 31.ª tanda — Dice Tower Exclusive y rol Lanza Dados

| Cambio | Detalle | Archivos |
|---|---|---|
| **Expansión** | «Dice Tower Exclusive» después de GenCon y antes de Apocalipsis; solo aporta el rol Lanza Dados | `expansions.js`, `dicetower.avif` |
| **Rol** | Lanza Dados/Dice Roller ligado a `dicetower`; ocupa la posición de Líder (índice 4 arriba) | `roles.js`, `turnOrder.js` |
| **Exclusión** | Al asignar Lanza Dados se libera Líder y viceversa | `Tracker.jsx` |
| **Track** | `rolesPositionMap` incluye Lanza Dados (4) y Asistente (2) | `InitTracker.jsx` |
| **Pruebas** | 2 unitarios y 2 E2E | tests |

**Medición**

```text
Unit       102 tests
E2E        49/49
Roles      base 5 · GenCon 6 · Dice Tower 6 · ambas 7
```

### 32.ª tanda — Selección de héroes agrupada por clase

| Cambio | Detalle | Archivos |
|---|---|---|
| **Agrupación** | Grupos por clase con cabecera, icono, color y contador; orden alfabético | `Tracker.jsx`, `heroClasses.js` |
| **Iconos** | 16 PNG de `assets/classes` mapeados a las 16 clases | `heroClasses.js` |
| **Orden** | Selector Clase (agrupado, por defecto) / Nombre (grid plano) | `Tracker.jsx` |
| **Pruebas** | 2 unitarios y 1 E2E de cabeceras, iconos y color | tests |

**Medición**

```text
Unit       104 tests
E2E        50/50
Clases     16 con icono y color
```

### 33.ª tanda — Selección compacta y compañeros con vida/escudo

| Cambio | Detalle | Archivos |
|---|---|---|
| **Selección** | Los grupos de clase se empaquetan en una rejilla de 6 columnas; varios grupos comparten fila | `Tracker.jsx`, `index.css` |
| **Compañeros** | Tarjeta circular con fondo claro, barra de vida y sin el icono de patitas | `CompanionTrackCard.jsx` |
| **Ficha** | Barra de vida y solo botones −1/+1 | `ModalCompanionCard.jsx` |
| **Capacidades** | `capacidades` normalizadas en la entry y ESCUDO X aplicado al inicio del turno, como los enemigos | `companionAbilities.js`, `InitTracker.jsx` |
| **Datos** | Excel de mascotas revisado; coincide con el catálogo actual | — |
| **Pruebas** | 4 unitarios de claves/escudo y E2E ampliado | tests |

**Medición**

```text
Unit       109 tests
E2E        50/50
Escudo     Bronx gana 2 al inicio de su turno (máx. 4)
```

### 34.ª tanda — Menú de compañeros: disponibilidad y tipos

| Cambio | Detalle | Archivos |
|---|---|---|
| **Disponibilidad** | Las criaturas asignadas desaparecen de «Disponibles» y vuelven al eliminarlas | `CompanionPicker.jsx` |
| **Agrupación** | «Disponibles» y «En juego» separados en Mascotas y Compañeros, con contadores por tipo | `CompanionPicker.jsx` |
| **Pruebas** | 1 E2E nuevo de asignación → no disponible → eliminación → disponible | tests |

**Medición**

```text
Unit       109 tests
E2E        51/51
```

### 35.ª tanda — Eliminar compañero y resetear el grupo

| Cambio | Detalle | Archivos |
|---|---|---|
| **Vista ampliada** | Botón «Eliminar» con confirmación; quita la criatura de `trackerData` y cierra la ficha | `ModalCompanionCard.jsx` |
| **Menú** | Botón «Resetear» con confirmación; restaura vida y quita estados de todas las criaturas asignadas | `CompanionPicker.jsx` |
| **Pruebas** | 2 E2E nuevos (reset y eliminación) | tests |

**Medición**

```text
Unit       109 tests
E2E        53/53
```

### 36.ª tanda — Héroes de Daren como grupo propio

| Cambio | Detalle | Archivos |
|---|---|---|
| **Agrupación** | Tercer grupo «Héroes de Daren» en Disponibles y En juego, separado de Compañeros | `CompanionPicker.jsx` |
| **Detección** | `getCompanionGroup` clasifica por tipo y alias normalizado («Héroe de Daren») | `data/companions.js` |
| **Pruebas** | 1 unitario de clasificación y 1 E2E de los tres grupos | tests |

**Medición**

```text
Unit       110 tests
E2E        54/54
Grupos     Mascotas 7 · Compañeros 10 · Héroes de Daren 6
```

### 37.ª tanda — Color de clase en carta y ficha

| Cambio | Detalle | Archivos |
|---|---|---|
| **Track** | Borde de la carta y banda del nombre con el color de la clase del héroe | `CharacterCard.jsx` |
| **Ficha** | Borde del modal, barra superior, cabecera, avatar y chip de clase con el mismo color | `ModalHeroCard.jsx` |
| **Pruebas** | 1 E2E de borde de carta, banda, modal y chip | tests |

**Medición**

```text
Unit       110 tests
E2E        55/55
```

### 38.ª tanda — Fondos de interacción y tarjeta circular

| Cambio | Detalle | Archivos |
|---|---|---|
| **Fondos** | 6 imágenes de interacción convertidas a AVIF y asignadas de forma estable por posición en el catálogo | `assets/interactions/`, `companions.js` |
| **Track** | Círculo centrado, nombre superpuesto abajo, barra de vida debajo y fondo de interacción | `CompanionTrackCard.jsx` |
| **Ficha** | Cabecera con el fondo de la criatura y retrato sobre él | `ModalCompanionCard.jsx` |
| **Menú** | Miniaturas y filas con el mismo fondo | `CompanionPicker.jsx` |
| **Pruebas** | 1 unitario del fondo y E2E ampliado (fondo y nombre dentro del círculo) | tests |

**Medición**

```text
Unit       112 tests
E2E        55/55
Fondos     6 (runic, seed, barricade, beer factory, altar, forge)
```

### 39.ª tanda — Fondo del track, desplegable inline y cabeceras

| Cambio | Detalle | Archivos |
|---|---|---|
| **Track** | Fondo de tentáculos con `cover` y overlay; se adapta al grid que crece con las cartas | `TurnTrackBoard.jsx`, `backgrounds/track.avif` |
| **Menú** | El panel de añadir aparece dentro de la tarjeta seleccionada, justo debajo | `CompanionPicker.jsx` |
| **Compañero** | Retrato sobre fondo claro y sin el botón ✕ superior duplicado | `ModalCompanionCard.jsx` |
| **Héroe** | Cabecera con imagen grande, nombre/rol/clase, fondo de interacción y fila Vida/Ataque/Movimiento/Impactar | `ModalHeroCard.jsx` |
| **Pruebas** | 13 E2E de compañeros, colores, habilidades y recursos verificados | tests |

**Medición**

```text
Unit       112 tests
E2E        55/55
Fondo      track.avif 1600×855 (0,1 MB)
```

### 40.ª tanda — Cuatro fondos más para criaturas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Fondos** | Añadidos `flood`, `ship`, `knight` y `portal` a la rotación, que pasa a 10 imágenes | `companions.js`, `assets/interactions/` |
| **Asignación** | Se mantiene estable por posición en el catálogo | `getCompanionBackground` |

**Medición**

```text
Unit       112 tests
E2E        55/55
Fondos     10 (6 previos + 4 nuevos)
```

### 41.ª tanda — Vista de lista con color e imagen

| Cambio | Detalle | Archivos |
|---|---|---|
| **Lista** | Cada turno usa el color de su entidad (clase del héroe, enemigo o runa) en borde, fondo y número | `TurnTrackBoard.jsx` |
| **Imágenes** | Miniaturas solapadas de hasta 4 entidades por turno, con borde de su color | `TurnTrackBoard.jsx` |
| **Datos** | `slotSummaries` añade `entities` (nombre, imagen y color) y `slotColor` para runas | `InitTracker.jsx` |
| **Pruebas** | 1 E2E de color de borde e imagen en la lista | tests |

**Medición**

```text
Unit       112 tests
E2E        56/56
```

### 42.ª tanda — Retratos de héroe en tres capas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Componente** | `HeroPortrait`: gradiente del color de clase, icono de clase como marca de agua y PNG sin fondo encima | `components/HeroPortrait.jsx` |
| **Datos** | `getHeroPortrait` indexa `assets/hero` y resuelve alias (`brihitte`, `lordwrath`, `vacren`/`vacron`) | `data/heroPortraits.js` |
| **Vistas** | Track, ficha ampliada, selección de héroes y miniaturas de la lista usan el retrato | `CharacterCard`, `ModalHeroCard`, `Tracker`, `TurnTrackBoard` |
| **Pruebas** | 1 unitario de retratos y E2E de color actualizados | tests |

**Medición**

```text
Unit       113 tests
E2E        56/56
Retratos   40 PNG sin fondo
```

### 43.ª tanda — Capacidades personales y ajuste del panel

| Cambio | Detalle | Archivos |
|---|---|---|
| **Capacidades** | Las capacidades usan la clave de enemigo `ESCUDO_2`; el parser acepta `ESCUDO_2` y `ESCUDO 2` y recupera número y descripción | `companionAbilities.js`, `companions.js` |
| **Panel** | El marco del track se ajusta al grid (374 px con una carta) en lugar de estirarse al alto de la columna | `TurnTrackBoard.jsx` |
| **Pruebas** | 2 unitarios de capacidades actualizados | tests |

**Medición**

```text
Unit       115 tests
E2E        56/56
```

### 44.ª tanda — Iconos de expansión

| Cambio | Detalle | Archivos |
|---|---|---|
| **Datos** | 14 símbolos de caja mapeados a las 16 expansiones, cada una con su color | `data/expansionIcons.js` |
| **Componente** | `ExpansionIcon` con `title`/`aria-label` del nombre y fondo del color de la expansión | `components/ExpansionIcon.jsx` |
| **Vistas** | Config, selección de héroes y enemigos, carta del track y fichas de héroe y enemigo | varios |
| **Pruebas** | 1 unitario de cobertura y E2E del icono en la tarjeta | tests |

**Medición**

```text
Unit       115 tests
E2E        56/56
Símbolos   14 para 16 expansiones
```

### 45.ª tanda — Retrato de Arkhanos y limpieza de recursos

| Cambio | Detalle | Archivos |
|---|---|---|
| **Alias** | `hero-arkhanos-mage.png` se asigna al héroe `arkanos` | `heroPortraits.js` |
| **Cobertura** | 35 de 36 héroes con retrato; solo falta Garamond (`hero-gramosh-shaman.png` no coincide con su id) | tests |
| **Limpieza** | Eliminadas 36 variantes `.webp`/`.png` no referenciadas de `assets/heroes` (2,16 MB) | assets |
| **Pruebas** | 1 unitario de cobertura (116 en total) | tests |

**Medición**

```text
Unit       116 tests
E2E        56/56
Retratos   35/36 (falta Garamond)
Liberado   2,16 MB
```

### 46.ª tanda — Iconos fuera del track, toolbar fijo y expansiones de Apocalipsis

| Cambio | Detalle | Archivos |
|---|---|---|
| **Iconos** | Se retiran de la carta del track y de las fichas de héroe y enemigo; se mantienen en selección y Config | `CharacterCard`, `ModalHeroCard`, `ModalEnemyCard` |
| **Toolbar** | El panel de turnos y opciones queda fijo bajo el menú superior al hacer scroll | `TurnTrackBoard.jsx` |
| **Expansiones** | Lorien y Pack de Héroes #1 pasan a activas; datos, imágenes y traducciones completos | `expansions.js` |
| **Faltante** | Retrato sin fondo de Garamond (no bloquea: usa la carta como respaldo) | assets |
| **Pruebas** | 2 unitarios de expansiones (118 en total) | tests |

**Medición**

```text
Unit       118 tests
E2E        56/56
```

### 47.ª tanda — Cubos y clases de Lorien y el Pack de Héroes

| Cambio | Detalle | Archivos |
|---|---|---|
| **Cubos** | Los 9 héroes usan sus valores oficiales: 1/2/1/1 o 2/1/1/1 según la carta | `heroCubes.js` |
| **Gramosh** | Garamond pasa a Gramosh, que coincide con su retrato; actualizados pack y traducciones | `heroes.js`, `expansions.js`, i18n |
| **Clases** | Necromante, Espadachín, Adalid, Chamán y Mago verificadas | datos |
| **Pruebas** | Cubos oficiales y cobertura completa de retratos | tests |

**Medición**

```text
Unit       119 tests
E2E        56/56
```

### 48.ª tanda — Neva, Hakkon y las claves NO MUERTO/DRAUGR

| Cambio | Detalle | Archivos |
|---|---|---|
| **Mascotas** | Neva y Hakkon añadidas al Pack de Héroes | `companions.js`, `expansions.js` |
| **Draugr** | Se permiten varias copias; Hakkon no desaparece de Disponibles | `CompanionPicker.jsx` |
| **Claves** | `NO_MUERTO` y `DRAUGR` con descripción en español e inglés; el parser asocia DRAUGR a la frase | i18n, `companionAbilities.js` |
| **Reglas** | Las expansiones de Apocalipsis ya activan el reglamento 2.0 | `rulesVersion.js` |
| **Imágenes** | Neva y Hakkon con retrato WebP (`neva.webp` y `hakkon.webp`) | assets |
| **Pruebas** | 1 unitario de mascotas, 1 de claves y 1 E2E de duplicado | tests |

**Medición**

```text
Unit       122 tests
E2E        57/57
```

### 49.ª tanda — Glosario 2.0, logos de estado y barra de turnos

| Cambio | Detalle | Archivos |
|---|---|---|
| **Glosario** | 182 descripciones 2.0 en español e inglés, superpuestas solo con reglas 2.0 | `glosario2.*.json`, `useGlossary` |
| **Logos** | 12 logos de estado 2.0 en las fichas, solo con reglas 2.0 | `estados2.js` |
| **Barra** | El panel de turnos sale del track y queda fijo bajo el menú superior; el contenido reserva su altura | `TurnTrackBoard`, `InitTracker` |
| **Pruebas** | 2 unitarios del glosario (124 en total) | tests |

**Medición**

```text
Unit       124 tests
E2E        57/57
Glosario   182 claves ES/EN
```

### 50.ª tanda — Discord en el pie

| Cambio | Detalle | Archivos |
|---|---|---|
| **Enlace** | Icono de Discord con el usuario `darkfidodido`; al pulsar abre Discord y copia el nombre | `SiteFooter.jsx` |

**Medición**

```text
Unit       124 tests
E2E        57/57
```

### 51.ª tanda — Glosario español corregido

| Cambio | Detalle | Archivos |
|---|---|---|
| **Codificación** | Reconstruido desde el TXT original leyendo bytes (`Ã±` → `ñ`, `Ã�` → `Í`) | `glosario2.es.json` |
| **Prefijos** | 62 términos iniciales que repetían la clave eliminados, igual que en inglés | `glosario2.es.json` |
| **Pruebas** | 1 unitario de acentos y prefijos (125 en total) | tests |

**Medición**

```text
Unit       125 tests
E2E        57/57
```

### 52.ª tanda — Estados alterados de la versión 2.0

| Cambio | Detalle | Archivos |
|---|---|---|
| **Estados** | Frágil, Polimorfismo y Restricción (máximo 1) solo con reglas 2.0 | `estadosAlterados.js` |
| **Semilla** | Semilla del caos (máximo 4) reservada para el héroe que la use; aún sin clase asignada | `estadosAlterados.js` |
| **Fichas** | Los catálogos de héroe, enemigo y compañero respetan la versión de reglas | `Modal*` |
| **Pruebas** | 2 unitarios de versión y límites (127 en total) | tests |

**Medición**

```text
Unit       127 tests
E2E        57/57
```

### 53.ª tanda — Recursos por clase, Draugr y tope de vida

| Cambio | Detalle | Archivos |
|---|---|---|
| **Recursos** | Entropía para Mago de la Espada, cuatro ídolos para Chamán y Semilla del caos general | `estadosAlterados.js` |
| **Clase** | «Mago de la Espada» en lugar de «Mago Espadachín» | `heroClasses.js`, i18n |
| **Draugr** | Solo se asigna a un Nigromante activo en el track; admite copias | `CompanionPicker.jsx` |
| **Vida** | Tope global de 17 en vida y vida máxima | `heroExtras.js`, `ModalHeroCard` |
| **Pruebas** | 1 unitario de vida y E2E de Draugr (128 en total) | tests |

**Medición**

```text
Unit       128 tests
E2E        57/57
```

### 54.ª tanda — Descripción de Semilla del Caos

| Cambio | Detalle | Archivos |
|---|---|---|
| **Glosario** | Descripción en español e inglés de la condición acumulable | `glosario2.*.json` |
| **Fichas** | El estado muestra la descripción al pasar por encima | `ModalCompanionCard`, `ModalHeroCard`, `ModalEnemyCard` |
| **Pruebas** | Clave incluida en el test del glosario (128 en total) | tests |

**Medición**

```text
Unit       128 tests
E2E        57/57
```

### 55.ª tanda — Explosión de la cuarta Semilla del Caos

| Cambio | Detalle | Archivos |
|---|---|---|
| **Mecánica** | Al recibir la cuarta semilla se descartan todas y sufre 4 de daño no prevenible | `chaosSeed.js`, `heroExtras.js`, `Modal*` |
| **Alcance** | Héroes, enemigos y compañeros; solo con reglas 2.0 | varios |
| **Pruebas** | 2 unitarios: regla de explosión y efecto en héroe (130 en total) | tests |

**Medición**

```text
Unit       130 tests
E2E        57/57
```

### 56.ª tanda — Semilla del Caos en enemigos

| Cambio | Detalle | Archivos |
|---|---|---|
| **Enemigos** | La explosión se aplica al persistir los estados del enemigo, cubriendo cualquier vía y no solo la ficha | `InitTracker.jsx` |
| **Pruebas** | 1 E2E: enemigo de 12 a 8 y sin semilla (58 en total) | tests |

**Medición**

```text
Unit       130 tests
E2E        58/58
```

### 57.ª tanda — Semilla del Caos solo para héroes y aliados

| Cambio | Detalle | Archivos |
|---|---|---|
| **Alcance** | Excluida de los enemigos; disponible en héroes y en compañeros/mascotas | `estadosAlterados.js` |
| **Catálogo** | `getAllyStatusCatalog` para las fichas de aliados | `estadosAlterados.js`, `ModalCompanionCard` |
| **Enemigos** | Retirada la lógica de explosión de la ficha de enemigo | `ModalEnemyCard`, `InitTracker` |
| **Pruebas** | E2E de la explosión en un héroe (130 unit · 58 E2E) | tests |

**Medición**

```text
Unit       130 tests
E2E        58/58
```

### 58.ª tanda — Nigromante y colores de capacidades 2.0

| Cambio | Detalle | Archivos |
|---|---|---|
| **Clase** | «Necromante» pasa a «Nigromante» en la clase y la profesión | `heroClasses.js`, i18n |
| **Colores** | Verde para EMBATE/ANDANADA y morado para SOBREPRESIÓN, solo con reglas 2.0; azul y rosa se mantienen | `enemyVisuals.js` |
| **Pruebas** | 2 unitarios de colores (132 en total) | tests |

**Medición**

```text
Unit       132 tests
E2E        58/58
```

### 59.ª tanda — Hermanas Fatídicas (Señor Supremo)

| Cambio | Detalle | Archivos |
|---|---|---|
| **Cartas** | 10 cartas `over_11`…`over_20` con nombre, descripción ES/EN, runa y posición | `cartasEspeciales.js`, i18n |
| **Carta principal** | `fallen_sisters`: vida 8 (× jugadores), runa roja, inmunidades y capacidades | `enemies.js` |
| **Expansión** | `apocalypse_sisters` disponible para activar | `expansions.js` |
| **Pruebas** | 3 unitarios: cartas, runas y expansión (135 en total) | tests |

**Medición**

```text
Unit       135 tests
E2E        58/58
```

### 60.ª tanda — Resolvedor de cartas de las Hermanas Fatídicas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Resolvedor** | Aplica al Señor Supremo `SANA X`, `ESCUDO X`, `ACTIVA`, `EVOLUCIONA` y estados (hemorragia, veneno, quemadura), respetando inmunidades | `InitTracker.jsx` |
| **Confirmación** | La hemorragia de FURIA HEMORRÁGICA se confirma antes de aplicarse; si no se sufre, se cura X | `InitTracker.jsx` |
| **Instrucciones** | Desequipar, objetivos, saltos y daños a héroes quedan como texto de la carta | cartas |
| **Pruebas** | 135 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       135 tests
E2E        58/58
```

### 61.ª tanda — Color de las cartas de Señor Supremo

| Cambio | Detalle | Archivos |
|---|---|---|
| **Cartas** | Las cartas de Señor Supremo usan el morado de su carta de enemigo: borde, anillo, fondo de fuego y título | `CommanderCard`, `CommanderCardModal` |
| **Resto** | Comandantes y jefes mantienen sus colores actuales | — |
| **Pruebas** | 135 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       135 tests
E2E        58/58
```

### 62.ª tanda — Correcciones de las Hermanas Fatídicas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Nombre** | «Hermanas Caídas» pasa a «Hermanas Fatídicas» | i18n |
| **Colocación** | Los señores supremos ignoran el comportamiento y pueden colocarse desde las expansiones activas | `enemyVariant`, `InitTracker` |
| **Pruebas** | 1 unitaria: los señores supremos ignoran el comportamiento (136 en total) | tests |

**Medición**

```text
Unit       136 tests
E2E        58/58
```

### 63.ª tanda — Barajas por Señor Supremo y nuevo Demon Lord

| Cambio | Detalle | Archivos |
|---|---|---|
| **Barajas** | Las Hermanas Fatídicas usan `over_11`…`over_20`; los demás señores supremos mantienen `over_1`…`over_10` | `cartasEspeciales`, `InitTracker` |
| **Imagen** | Demon Lord usa el nuevo archivo PNG | `enemies.js` |
| **Pruebas** | 1 unitaria de barajas por Señor Supremo (137 en total) | tests |

**Medición**

```text
Unit       137 tests
E2E        58/58
```

### 64.ª tanda — Nueva portada

| Cambio | Detalle | Archivos |
|---|---|---|
| **Fondo** | La portada usa la imagen de mazmorra en lugar del caballero esqueleto | `HomeMenu` |
| **Panel** | El Rey Redivivo preside los tres logos (base, Apocalipsis y Awakenings), que se mueven en bucle | `HomeMenu` |
| **Pruebas** | 137 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       137 tests
E2E        58/58
```

### 65.ª tanda — Ajustes de las cartas de Señor Supremo

| Cambio | Detalle | Archivos |
|---|---|---|
| **Histeria** | Añade +X al ataque durante la activación y se limpia al avanzar el turno | `InitTracker` |
| **Furia** | Sin diálogo del sistema: la hemorragia se aplica directamente | `InitTracker` |
| **Armazón** | Escudos según las cartas activas del Señor Supremo propietario, con tope de 4 | `InitTracker` |
| **Vista ampliada** | Tema actual de la app y botón «Eliminar carta» | `CommanderCard`, `CommanderCardModal` |
| **Pruebas** | 137 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       137 tests
E2E        58/58
```

### 66.ª tanda — Composición de la portada

| Cambio | Detalle | Archivos |
|---|---|---|
| **Panel** | El Rey Redivivo ocupa el panel y los tres logos palpitan en su borde inferior, cada uno con su tono | `HomeMenu` |
| **Botones** | Configurar y Partidas quedan en dos columnas | `HomeMenu` |
| **Pruebas** | 137 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       137 tests
E2E        58/58
```

### 67.ª tanda — Fondo de las cartas especiales

| Cambio | Detalle | Archivos |
|---|---|---|
| **Fondo** | Señores supremos, comandantes, jefes y héroes caídos usan un degradado difuminado con su tono, como las fichas de héroe | `CommanderCard`, `enemyVisuals` |
| **Tonos** | Morado para señores y jefes, dorado para comandantes, naranja para héroes caídos y cian para escenario | `enemyVisuals` |
| **Pruebas** | 1 unitaria de tonos (138 en total) | tests |

**Medición**

```text
Unit       138 tests
E2E        58/58
```

### 68.ª tanda — Logos transparentes y panel horizontal

| Cambio | Detalle | Archivos |
|---|---|---|
| **Logos** | Fondo transparente con tinte y borde del tono, dejando ver la imagen del panel | `HomeMenu`, assets |
| **Panel** | El panel del Rey Redivivo pasa a ser más horizontal en escritorio | `HomeMenu` |
| **Pruebas** | 138 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       138 tests
E2E        58/58
```

### 69.ª tanda — Roles, logos y capas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Roles** | Asistente (Apoyo) y Lanza Dados (Líder) indican a quién sustituyen | i18n |
| **Logos** | Ocupan todo el ancho disponible, sin borde y solo con el tinte translúcido | `HomeMenu` |
| **Capas** | El menú de juego y las ventanas de enemigos y runas quedan por encima de la barra del track | `TopMenu`, `TurnTrackBoard`, `PageTransition` |
| **Pruebas** | 138 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       138 tests
E2E        58/58
```

### 70.ª tanda — Cartas de runa compactas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Track** | La carta muestra solo el título y la cara cuando la usa | `InitTracker` |
| **Vista ampliada** | Mecánicas, estados, aplicar efecto y eliminar, con el tono del tipo | `InitTracker` |
| **Tonos** | Índigo para runa/asalto, verde para defensa, rojo para incursión y morado para acecho | `InitTracker` |
| **Pruebas** | 138 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       138 tests
E2E        58/58
```

### 71.ª tanda — Cartas de runa, cajas y correcciones

| Cambio | Detalle | Archivos |
|---|---|---|
| **Cartas de runa** | Fondo de bandera por tipo, título y acción arriba y cara en la banderola | `RuneCard`, assets |
| **Vista ampliada** | Componente fuera de `InitTracker` para que el modal no se cierre al iniciar los turnos | `RuneCard` |
| **Cajas** | Paso previo en Configuración con Core, Despertar y Apocalipsis; solo las desbloqueadas | `boxes`, `ExpansionContext`, `Config` |
| **Contenido** | Core: Asalto, Acecho, Monstruo Huésped, Invadidos, Defensa, Pila de runas y Control de áreas; previsualización si hay otra caja activa | `TopMenu` |
| **Pruebas** | 2 unitarias de cajas (140 en total) | tests |

**Medición**

```text
Unit       140 tests
E2E        58/58
```

### 72.ª tanda — Logos de la portada en carrusel

| Cambio | Detalle | Archivos |
|---|---|---|
| **Logos** | Los tres logos se superponen y aparece uno cada 3,2 s, más grandes y con su tono | `HomeMenu` |
| **Pruebas** | 140 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       140 tests
E2E        58/58
```

### 73.ª tanda — Portada: logos a la izquierda y fondo al borde superior

| Cambio | Detalle | Archivos |
|---|---|---|
| **Logos** | Conjunto a la izquierda y a la altura completa del panel, con el carrusel | `HomeMenu` |
| **Fondo** | La imagen del Rey Redivivo se alinea al borde superior | `HomeMenu` |
| **Pruebas** | 140 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       140 tests
E2E        58/58
```

### 74.ª tanda — Colores del carrusel a toda la portada

| Cambio | Detalle | Archivos |
|---|---|---|
| **Logos** | El tono del logo activo llena todo el panel y los logos se alinean al borde izquierdo | `HomeMenu` |
| **Pruebas** | 140 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       140 tests
E2E        58/58
```

### 75.ª tanda — Caja Despertar

| Cambio | Detalle | Archivos |
|---|---|---|
| **Roles** | Sanador, Matón, Asesino, Embaucador y Guardián con sustituto y logo | `roles`, `Tracker` |
| **Héroes** | Andreas, Catharina, Nyx y Vacrem con sus dos clases y cubos | `heroes`, `heroCubes` |
| **Caja** | Despertar desbloqueada; al elegirla se activa su expansión | `boxes`, `ExpansionContext` |
| **Pruebas** | 140 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       140 tests
E2E        58/58
```

### 76.ª tanda — Despertar, retratos y avisos

| Cambio | Detalle | Archivos |
|---|---|---|
| **Retratos** | Dos retratos por personaje (Andreas, Catharina, Nyx y Vacrem) | `heroPortraits` |
| **Vida** | 8/10/10/8/10/10/10/12 para las ocho variantes | `heroes` |
| **Caja** | El paso de caja principal pasa a la configuración de partida, antes de héroes | `Tracker`, `Config` |
| **Avisos** | Runas y enemigos con tarjetas acordes al tema | `TileToast`, `AnimatedEnemyToast` |
| **Pruebas** | 140 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       140 tests
E2E        58/58
```

### 77.ª tanda — Compañeros de Core y seguidores de Despertar

| Cambio | Detalle | Archivos |
|---|---|---|
| **Compañeros** | Compañeros y héroes de Daren se ocultan fuera de la caja Core | `CompanionPicker` |
| **Seguidores** | Seis seguidores con dos estados, colocados en la posición de su rol | `followers`, `FollowerCard` |
| **Track** | Los seguidores se apilan en el **lado contrario** al de su rol y permiten cambiar de estado | `TrackSlot`, `InitTracker` |
| **Datos** | Base de seguidores importada del Excel de referencia | `followers` |
| **Imágenes** | Retratos de los seis seguidores, compartidos por ambos estados | `followers`, `FollowerCard` |
| **Pruebas** | 142 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       142 tests
E2E        58/58
```

### 78.ª tanda — Vista de otras cajas en compañeros

| Cambio | Detalle | Archivos |
|---|---|---|
| **Compañeros** | Botón local «Ver otras cajas» en el selector de compañeros; no afecta al menú de juego | `CompanionPicker` |
| **Pruebas** | 142 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       142 tests
E2E        58/58
```

### 79.ª tanda — Retratos de los seguidores

| Cambio | Detalle | Archivos |
|---|---|---|
| **Seguidores** | Retratos de los seis seguidores, compartidos por ambos estados | `followers`, `FollowerCard` |
| **Pruebas** | 142 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       142 tests
E2E        58/58
```

### 80.ª tanda — Ficha ampliada de los seguidores

| Cambio | Detalle | Archivos |
|---|---|---|
| **Track** | Tarjeta compacta de seguidor con fondo y retrato, como los compañeros | `FollowerCard` |
| **Ficha** | Vista ampliada con estados, capacidades, tipo de ataque y retirada | `FollowerModal` |
| **Pruebas** | 142 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       142 tests
E2E        58/58
```

### 81.ª tanda — Perfiles y ficha completa de seguidores

| Cambio | Detalle | Archivos |
|---|---|---|
| **Perfiles** | Las versiones de los seguidores pasan a llamarse perfil | `followers`, `CompanionPicker` |
| **Track** | Tarjeta rectangular con fondo aleatorio, nombre con color y barra de vida; sin rol | `FollowerCard` |
| **Ficha** | Vida, estados alterados, ataque con icono y capacidades con descripciones | `FollowerModal`, `followerAbilities` |
| **2.0** | Ataque doble en verde como capacidad de las reglas 2.0 | `followerAbilities` |
| **Pruebas** | 142 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       142 tests
E2E        58/58
```

### 82.ª tanda — Tarjetas y fichas de aliados unificadas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Track** | Seguidor con ancho de héroe, fondo de interacciones y vida dentro del marco | `FollowerCard` |
| **Ficha** | Ficha común para mascotas, compañeros y seguidores: 4 paneles, firmeza, estados y pie de dos botones | `AllyDetailModal`, `ModalCompanionCard`, `FollowerModal` |
| **Pruebas** | 142 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       142 tests
E2E        58/58
```

### 83.ª tanda — Iconos de estados en aliados

| Cambio | Detalle | Archivos |
|---|---|---|
| **Track** | Iconos de estados en la tarjeta del seguidor y en compañeros, aceptando ids con o sin `_I` | `FollowerCard`, `CompanionTrackCard` |
| **Ficha** | Franja de estados activos en la vista ampliada, además del panel de gestión | `AllyDetailModal` |
| **Pruebas** | 142 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       142 tests
E2E        58/58
```

### 84.ª tanda — Tarjetas de aliados: vida, tipo e iconos

| Cambio | Detalle | Archivos |
|---|---|---|
| **Seguidores** | Vida bajo el nombre, dentro de su cuadro, y subtítulo «Seguidor» | `FollowerCard` |
| **Mascotas** | Sin barra de vida en el track | `CompanionTrackCard` |
| **Compañeros** | Nombre y vida subidos para ganar visibilidad | `CompanionTrackCard` |
| **Ficha** | Iconos de movimiento, ataque y firmeza iguales a los de los enemigos | `AllyDetailModal` |
| **Pruebas** | 142 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       142 tests
E2E        58/58
```

### 85.ª tanda — Turno y campamento de seguidores

| Cambio | Detalle | Archivos |
|---|---|---|
| **Turno** | Los seguidores ocupan el paso de su rol y el turno ya no se salta; el carrusel usa su icono | `turnOrder`, `InitTracker`, `TurnCarousel` |
| **Campamento** | Los seguidores se guardan y se colocan al iniciar cada partida | `campFollowers`, `CampDialog`, `InitTracker` |
| **Pruebas** | 147 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       147 tests
E2E        58/58
```

### 86.ª tanda — Orden de turno por líneas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Turno** | Primero la línea superior completa (roles, enemigos y runas de arriba) y después la inferior | `turnOrder` |
| **Roles** | Los roles de Despertar se añaden en la posición que les corresponde | `turnOrder` |
| **Pruebas** | 147 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       147 tests
E2E        58/58
```

### 87.ª tanda — Marcador de turno en seguidores

| Cambio | Detalle | Archivos |
|---|---|---|
| **Turno** | El marcador flotante aparece sobre el seguidor cuando es su turno | `TrackSlot` |
| **Pruebas** | 147 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       147 tests
E2E        58/58
```

### 88.ª tanda — Orden de turno de las dos líneas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Turno** | Ambas líneas recorren roles, enemigos y runas; héroes y seguidores actúan solo en su línea | `turnOrder`, `roles` |
| **Pruebas** | 147 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       147 tests
E2E        58/58
```

### 89.ª tanda — Estados alterados en mascotas, compañeros y seguidores

| Cambio | Detalle | Archivos |
|---|---|---|
| **Turno** | Aplica estados al inicio y al final del turno, con daño, escudos y reducción de fichas | `InitTracker` |
| **Capacidades** | ESCUDO X de las capacidades añade escudos al empezar el turno | `companionAbilities` |
| **Pruebas** | 147 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       147 tests
E2E        58/58
```

### 90.ª tanda — Nueva partida sin seguidores

| Cambio | Detalle | Archivos |
|---|---|---|
| **Guardado** | Al iniciar una nueva partida se vacían los seguidores del track y del campamento | `HomeMenu`, `Tracker`, `campFollowers` |
| **Pruebas** | 148 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       148 tests
E2E        58/58
```

### 91.ª tanda — Escenarios por caja en el selector manual

| Cambio | Detalle | Archivos |
|---|---|---|
| **Selector** | Los enemigos de escenario se filtran por la caja principal | `boxes`, `InitTracker` |
| **Botón** | «Ver todos» muestra los escenarios de las tres cajas | `InitTracker` |
| **Pruebas** | 149 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       149 tests
E2E        58/58
```

### 92.ª tanda — Colores independientes del rol de mazmorra

| Cambio | Detalle | Archivos |
|---|---|---|
| **Héroes** | Cada nivel del rol de mazmorra tiene su propio color y su propio cubo | `heroExtras`, `ModalHeroCard`, `heroSanitize` |
| **Pruebas** | 150 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       150 tests
E2E        58/58
```

### 93.ª tanda — Campañas y efectos de héroe por campaña

| Cambio | Detalle | Archivos |
|---|---|---|
| **UI** | Las cajas principales pasan a llamarse campañas en la selección y textos asociados | `Tracker`, i18n |
| **Héroes** | Auras, consecuencias y estados se filtran por la campaña; los actuales pertenecen a Core | `heroes/index`, `ModalHeroCard` |
| **Pruebas** | 152 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       152 tests
E2E        58/58
```

### 94.ª tanda — Fondo de los seguidores en el selector

| Cambio | Detalle | Archivos |
|---|---|---|
| **Compañeros** | Los seguidores del selector muestran un fondo de interacción; al colocarse conservan ese mismo fondo | `CompanionPicker`, `companions` |
| **Pruebas** | 152 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       152 tests
E2E        58/58
```

### 95.ª tanda — Rombos de mazmorra sin círculos extra

| Cambio | Detalle | Archivos |
|---|---|---|
| **Héroes** | El rol de mazmorra muestra solo los dos rombos; el color se cambia reabriendo el rombo | `ModalHeroCard` |
| **Pruebas** | 152 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       152 tests
E2E        58/58
```

### 96.ª tanda — Comandantes según enemigos y campaña

| Cambio | Detalle | Archivos |
|---|---|---|
| **Comandantes** | Aleatorio y manual solo usan comandantes seleccionados, de la campaña activa y que no sean de escenario | `commanderSelection`, `InitTracker` |
| **Pruebas** | 156 unitarios · 58 E2E | tests |

**Medición**

```text
Unit       156 tests
E2E        58/58
```

### 97.ª tanda — Campañas, expansiones por defecto y filtro manual

| Cambio | Detalle | Archivos |
|---|---|---|
| **Campañas** | Al iniciar partida se añaden las expansiones activas de la campaña | `ExpansionContext`, `boxes`, `Tracker` |
| **Comandantes** | Se retira el filtro de campaña; mandan los enemigos seleccionados | `commanderSelection` |
| **Manual** | Nuevo filtro por campaña y orden con la activa primero | `InitTracker` |
| **Pruebas** | 157 unitarios · 59 E2E | tests |

**Medición**

```text
Unit       157 tests
E2E        59/59
```

### 98.ª tanda — Colores de capacidades ampliados

| Cambio | Detalle | Archivos |
|---|---|---|
| **Enemigos** | Nuevas capacidades con color rosa, azul, verde y violeta; los colores se aplican en todas las reglas | `enemyVisuals` |
| **Pruebas** | 159 unitarios · 59 E2E | tests |

**Medición**

```text
Unit       159 tests
E2E        59/59
```

### 99.ª tanda — Escudo X con fórmula

| Cambio | Detalle | Archivos |
|---|---|---|
| **Enemigos** | `ESCUDO X±N` calcula X, aplica la fórmula y mantiene el mínimo 0; al aplicar el escudo se respeta el máximo de 4 | `adjustCapabilitiesByRunes`, `InitTracker` |
| **Pruebas** | 161 unitarios · 59 E2E | tests |

**Medición**

```text
Unit       161 tests
E2E        59/59
```

### 100.ª tanda — Aviso de héroes de la caja base en Despertar

| Cambio | Detalle | Archivos |
|---|---|---|
| **Héroes** | Los héroes de la caja base muestran «Se recomienda no usar» al configurar la campaña Despertar | `Tracker`, i18n |
| **Pruebas** | 161 unitarios · 60 E2E | tests |

**Medición**

```text
Unit       161 tests
E2E        60/60
```

### 101.ª tanda — Traducciones de enemigos de Despertar

| Cambio | Detalle | Archivos |
|---|---|---|
| **i18n** | Nombres de Gorgoness, Gremlin Horde, Grim Doctor y Nagian Hunter, y de sus comandantes | `es.json`, `en.json` |
| **Pruebas** | 163 unitarios · 60 E2E | tests |

**Medición**

```text
Unit       163 tests
E2E        60/60
```

### 102.ª tanda — Veneno X con fórmula y Carga en el glosario

| Cambio | Detalle | Archivos |
|---|---|---|
| **Enemigos** | `VENENO X±N` calcula X, aplica la fórmula y mantiene el mínimo 0 | `adjustCapabilitiesByRunes`, `constants` |
| **Glosario** | La capacidad 2.0 pasa de `CARGAR` a `CARGA` | `glosario2.es.json`, `glosario2.en.json` |
| **Pruebas** | 165 unitarios · 60 E2E | tests |

**Medición**

```text
Unit       165 tests
E2E        60/60
```

### 103.ª tanda — Fórmula de HEMORRAGIA

| Cambio | Detalle | Archivos |
|---|---|---|
| **Enemigos** | `HEMORRAGIA X±N` usa el mismo cálculo de runas que el resto de capacidades X, con mínimo 0 | `adjustCapabilitiesByRunes` |
| **Pruebas** | 166 unitarios · 60 E2E | tests |

**Medición**

```text
Unit       166 tests
E2E        60/60
```

### 104.ª tanda — ESPARCIR en el glosario 2.0

| Cambio | Detalle | Archivos |
|---|---|---|
| **Glosario** | Se añade ESPARCIR / SPREAD con su descripción en español e inglés | `glosario2.es.json`, `glosario2.en.json`, `es.json`, `en.json` |
| **Pruebas** | 167 unitarios · 60 E2E | tests |

**Medición**

```text
Unit       167 tests
E2E        60/60
```

### 105.ª tanda — Fórmulas de ABSORBER SALUD y QUEMADURA

| Cambio | Detalle | Archivos |
|---|---|---|
| **Enemigos** | `ABSORBER SALUD X±N` y `QUEMADURA X±N` calculan X, aplican la fórmula y mantienen el mínimo 0 | `adjustCapabilitiesByRunes`, `constants` |
| **Pruebas** | 168 unitarios · 60 E2E | tests |

**Medición**

```text
Unit       168 tests
E2E        60/60
```

### 106.ª tanda — Traducciones de Hellspawn y Fell Asteris

| Cambio | Detalle | Archivos |
|---|---|---|
| **i18n** | Hellspawn Brute → Bruto Infernal, Brute Commander → Comandante Vástago, Fell Asteris → Aestris Letal, Ox Commander → Comandante Buey | `es.json`, `en.json` |
| **Pruebas** | 168 unitarios · 60 E2E | tests |

**Medición**

```text
Unit       168 tests
E2E        60/60
```

### 107.ª tanda — Fórmula de FATIGA

| Cambio | Detalle | Archivos |
|---|---|---|
| **Enemigos** | `FATIGA X±N` calcula X, aplica la fórmula y mantiene el mínimo 0 | `adjustCapabilitiesByRunes` |
| **Pruebas** | 169 unitarios · 60 E2E | tests |

**Medición**

```text
Unit       169 tests
E2E        60/60
```

### 108.ª tanda — Fórmula de INTIMIDAR

| Cambio | Detalle | Archivos |
|---|---|---|
| **Enemigos** | `INTIMIDAR X±N` calcula X, aplica la fórmula y mantiene el mínimo 0 | `adjustCapabilitiesByRunes` |
| **Pruebas** | 170 unitarios · 60 E2E | tests |

**Medición**

```text
Unit       170 tests
E2E        60/60
```

### 109.ª tanda — Traducciones de Night Stalker y Gorgon Hexer

| Cambio | Detalle | Archivos |
|---|---|---|
| **i18n** | Night Stalker → Acechador Nocturno, Stalker Commander → Comandante Espantoso, Gorgon Hexer → Hechicero Gorgona, Hexer Commander → Comandante Hechicero | `es.json`, `en.json` |
| **Pruebas** | 170 unitarios · 60 E2E | tests |

**Medición**

```text
Unit       170 tests
E2E        60/60
```

### 110.ª tanda — Traducción de Maya, La Montaraz

| Cambio | Detalle | Archivos |
|---|---|---|
| **i18n** | Maya, The Ranger → Maya, La Montaraz | `es.json`, `en.json` |
| **Pruebas** | 170 unitarios · 60 E2E | tests |

**Medición**

```text
Unit       170 tests
E2E        60/60
```

### 111.ª tanda — Traducciones de esbirros de Despertar

| Cambio | Detalle | Archivos |
|---|---|---|
| **i18n** | Fallen Woodcutter → Leñador Caído, Nightmare → Pesadilla, Boatswain → Contramaestre, Tide Hunter → Cazamareas | `es.json`, `en.json` |
| **Pruebas** | 170 unitarios · 60 E2E | tests |

**Medición**

```text
Unit       170 tests
E2E        60/60
```

### 112.ª tanda — Traducciones de monstruos de escenario de Despertar

| Cambio | Detalle | Archivos |
|---|---|---|
| **i18n** | Skeleton Guard → Guardia Esqueleto, Violent Bully → Matón Violento, Tangled Witch → Bruja Enredada, Infamous Monster → Engendro Infame, Infamous Striker → Artillero Infame | `es.json`, `en.json` |
| **Pruebas** | 170 unitarios · 60 E2E | tests |

**Medición**

```text
Unit       170 tests
E2E        60/60
```

### 113.ª tanda — Capacidad del cañón terrorífico

| Cambio | Detalle | Archivos |
|---|---|---|
| **Enemigos** | Nueva capacidad «Este monstruo se mueve hacia el cañón terrorífico más cercano y lo dispara», en azul, con etiqueta y descripciones ES/EN | `enemyVisuals`, `es.json`, `en.json`, `glosario2` |
| **Pruebas** | 171 unitarios · 60 E2E | tests |

**Medición**

```text
Unit       171 tests
E2E        60/60
```

### 114.ª tanda — ARMADURA DE ASALTO / SIEGE ARMOR

| Cambio | Detalle | Archivos |
|---|---|---|
| **Glosario** | Se añade ARMADURA DE ASALTO / SIEGE ARMOR con su descripción en español e inglés | `glosario2.es.json`, `glosario2.en.json`, `es.json`, `en.json` |
| **Pruebas** | 172 unitarios · 60 E2E | tests |

**Medición**

```text
Unit       172 tests
E2E        60/60
```

### 115.ª tanda — Nombres ingleses de enemigos de Despertar

| Cambio | Detalle | Archivos |
|---|---|---|
| **i18n** | Maya, The Ranger → Commander Maya; Violent Bully → Vicious Mauler; Tangled Witch → Coiled Harridan; Infamous Monster → Vile Spawn; Infamous Striker → Foul Shooter; Tide Hunter → Tidehunter; Fallen Woodcutter → Fell Woodman | `en.json` |
| **Pruebas** | 172 unitarios · 60 E2E | tests |

**Medición**

```text
Unit       172 tests
E2E        60/60
```

### 116.ª tanda — GIGANTE / JUGGERNAUT

| Cambio | Detalle | Archivos |
|---|---|---|
| **Glosario** | Se añade GIGANTE / JUGGERNAUT con su descripción en español e inglés | `glosario2.es.json`, `glosario2.en.json`, `es.json`, `en.json` |
| **Pruebas** | 173 unitarios · 60 E2E | tests |

**Medición**

```text
Unit       173 tests
E2E        60/60
```

### 117.ª tanda — Traducción de Minerva Maldita

| Cambio | Detalle | Archivos |
|---|---|---|
| **i18n** | Crused Minerva → Minerva Maldita | `es.json`, `en.json` |
| **Pruebas** | 173 unitarios · 60 E2E | tests |

**Medición**

```text
Unit       173 tests
E2E        60/60
```

### 118.ª tanda — Nueva imagen de Soul Harvester

| Cambio | Detalle | Archivos |
|---|---|---|
| **Assets** | Nueva ilustración convertida a AVIF/WebP y variantes 320/640; el comandante usa la nueva imagen | `soul_harvester.png`, `soul_harvester.avif`, variantes |
| **i18n** | Cosechador de Almas añadido también al bloque de enemigos de escenario | `es.json`, `en.json` |
| **Pruebas** | 173 unitarios · 60 E2E | tests |

**Medición**

```text
Unit       173 tests
E2E        60/60
```

### 119.ª tanda — Traducciones de los nuevos enemigos de escenario

| Cambio | Detalle | Archivos |
|---|---|---|
| **i18n** | Los esbirros, comandantes y monstruos nuevos añadidos al bloque `enemies.escenario` para que los menús superiores los muestren traducidos | `es.json`, `en.json` |
| **Pruebas** | 174 unitarios · 60 E2E | tests |

**Medición**

```text
Unit       174 tests
E2E        60/60
```

### 120.ª tanda — Etiqueta Base en las cartas de comandante

| Cambio | Detalle | Archivos |
|---|---|---|
| **Comandantes** | Las 10 cartas actuales llevan `expansionId: 'base'` y muestran la etiqueta «Base» en la carta y en el detalle | `cartasEspeciales`, `InitTracker`, `CommanderCard`, `CommanderCardModal` |
| **Pruebas** | 175 unitarios · 60 E2E | tests |

**Medición**

```text
Unit       175 tests
E2E        60/60
```

### 121.ª tanda — Selector manual compacto y comportamiento aleatorio

| Cambio | Detalle | Archivos |
|---|---|---|
| **Manual** | Los enemigos blancos, grises y negros usan un selector compacto de comportamiento, con botón de comportamiento aleatorio | `InitTracker`, i18n |
| **Pruebas** | 175 unitarios · 61 E2E | tests |

**Medición**

```text
Unit       175 tests
E2E        61/61
```

### 122.ª tanda — Cartas de comandante de Despertar

| Cambio | Detalle | Archivos |
|---|---|---|
| **Comandantes** | 10 cartas nuevas (cmd_11–cmd_20), mazo según la expansión, etiquetas Despertar/Pasiva, notas y ayudas de resolución | `cartasEspeciales`, i18n, `CommanderCard`, `CommanderCardModal`, `InitTracker` |
| **Pruebas** | 176 unitarios · 61 E2E | tests |

**Medición**

```text
Unit       176 tests
E2E        61/61
```

### 123.ª tanda — SILENCIO con runa azul

| Cambio | Detalle | Archivos |
|---|---|---|
| **Comandantes** | La carta SILENCIO (`cmd_12`) pasa de runa Morado a runa Azul | `cartasEspeciales` |
| **Pruebas** | 176 unitarios · 61 E2E | tests |

**Medición**

```text
Unit       176 tests
E2E        61/61
```

### 124.ª tanda — Tablero adaptable y redimensionable

| Cambio | Detalle | Archivos |
|---|---|---|
| **Tablero** | Ajuste automático a ancho y alto de la ventana; panel ampliable arrastrando el tirador inferior y altura recordada | `TurnTrackBoard`, i18n |
| **Pruebas** | 176 unitarios · 62 E2E | tests |

**Medición**

```text
Unit       176 tests
E2E        62/62
```

### 125.ª tanda — Correcciones de las cartas de comandante

| Cambio | Detalle | Archivos |
|---|---|---|
| **Comandantes** | Calor Vital respeta el máximo; SILENCIO calcula X con runas azules; Aluvión roba del mazo de comandante; Brebaje pregunta con ventana propia; pasivas en panel superior; Hilo de Vida cura al derrotar monstruos | `CommanderCardModal`, `InitTracker`, `PassiveCardsPanel`, `hiloDeVida` |
| **Pruebas** | 178 unitarios · 62 E2E | tests |

**Medición**

```text
Unit       178 tests
E2E        62/62
```

### 126.ª tanda — Barajas de comandante y detalles del track

| Cambio | Detalle | Archivos |
|---|---|---|
| **Comandantes** | Ventana de PC con baraja estándar, aleatoria o manual (10 cartas, una por color y posición); textos de pasivas sin corchetes; Tirano muestra ataque normal y modificado; clic en toda la carta del enemigo; Hilo de Vida cura al retirar monstruos | `ModalCommanderPC`, `CommanderCardModal`, `CommanderCard`, `EnemyCard`, `InitTracker`, `commanderDeck`, `cardText` |
| **Pruebas** | 183 unitarios · 63 E2E | tests |

**Medición**

```text
Unit       183 tests
E2E        63/63
```

### 127.ª tanda — Etiquetas de capacidades de enemigo

| Cambio | Detalle | Archivos |
|---|---|---|
| **Traducciones** | Añadidas las etiquetas que faltaban para ENJAMBRE, CARGA, RETROCEDER, CÓLERA, ENCADENAR y otras capacidades presentes en el glosario | `es.json`, `en.json` |
| **Pruebas** | 184 unitarios · 63 E2E | tests |

**Medición**

```text
Unit       184 tests
E2E        63/63
```

### 128.ª tanda — Auditoría de etiquetas de capacidades

| Cambio | Detalle | Archivos |
|---|---|---|
| **Traducciones** | Resolución única para todas las capacidades de enemigo; cubiertas VUDÚ, ALIVIAR, CONTRAATAQUE y variantes `X-N`; prueba que exige etiqueta en español e inglés para todas las capacidades | `enemyCapability`, `ModalEnemyCard`, i18n |
| **Pruebas** | 187 unitarios · 63 E2E | tests |

**Medición**

```text
Unit       187 tests
E2E        63/63
```

### 129.ª tanda — Escenario filtrado por campaña

| Cambio | Detalle | Archivos |
|---|---|---|
| **Escenario** | «Oscuridad de Caza» e «Incursión» solo aparecen en la campaña Core; los monstruos de escenario se filtran por las expansiones de la campaña activa y se limpia la selección al cambiar de campaña | `TopMenu`, `scenarioCampaign` |
| **Pruebas** | 190 unitarios · 63 E2E | tests |

**Medición**

```text
Unit       190 tests
E2E        63/63
```

### 130.ª tanda — Runas e incursiones de Despertar

| Cambio | Detalle | Archivos |
|---|---|---|
| **Runas** | Añadidas las 5 cartas de runa de Despertar con caras A/B, textos y efecto guiado; añadidas las 3 incursiones con recuentos por héroes, chequeo previo y límites de invocación | `runasDespertar`, `incursionDespertar`, `TopMenu`, `RuneCard`, `InitTracker` |
| **Generación** | Fichas de Generación de los 5 colores, panel en Nodos, aviso sobre el track y comprobación en Batalla Naval | `GameContext`, `GenerationPointsBar`, assets |
| **Pruebas** | 192 unitarios · 64 E2E | tests |

**Medición**

```text
Unit       192 tests
E2E        64/64
```

### 131.ª tanda — Cartas de Despertar independientes

| Cambio | Detalle | Archivos |
|---|---|---|
| **Runas e incursiones** | Eliminada la colocación conjunta; cada carta tiene su propio apartado con descripción, aclaración y caras A/B; solo puede haber una carta de runa y una de incursión en juego | `TopMenu`, `runasDespertar`, `incursionDespertar`, `RuneCard` |
| **Pruebas** | 192 unitarios · 64 E2E | tests |

**Medición**

```text
Unit       192 tests
E2E        64/64
```

### 132.ª tanda — Pasos detallados en la vista ampliada

| Cambio | Detalle | Archivos |
|---|---|---|
| **Cartas** | La vista ampliada de las runas e incursiones de Despertar muestra una lista ordenada con todos los pasos de ejecución, además de la aclaración | `runasDespertar`, `incursionDespertar`, `RuneCard` |
| **Pruebas** | 192 unitarios · 64 E2E | tests |

**Medición**

```text
Unit       192 tests
E2E        64/64
```

### 133.ª tanda — Refinado de cartas y menú Nodos

| Cambio | Detalle | Archivos |
|---|---|---|
| **Cartas** | Los menús muestran solo el nombre y los botones; la vista ampliada muestra los pasos sin etiquetas y el pie con Eliminar, Aplicar efecto y Cerrar; se elimina el aspa superior | `TopMenu`, `RuneCard`, `runasDespertar`, `incursionDespertar` |
| **Nodos** | La sección de Nodos vuelve a mostrarse en todas las campañas, con pilas de runas y fichas de generación | `TopMenu` |
| **Pruebas** | 192 unitarios · 64 E2E | tests |

**Medición**

```text
Unit       192 tests
E2E        64/64
```

### 134.ª tanda — Fichas de generación y escenario

| Cambio | Detalle | Archivos |
|---|---|---|
| **Generación** | Las fichas se borran al reiniciar la partida y solo se permite una por color, con el botón deshabilitado | `GameContext`, `TopMenu`, `generationPoints` |
| **Escenario** | El panel muestra únicamente enemigos con `scenario: "escenario"`, filtrados por la campaña activa | `scenarioCampaign` |
| **Pruebas** | 193 unitarios · 64 E2E | tests |

**Medición**

```text
Unit       193 tests
E2E        64/64
```

### 135.ª tanda — Animación y compactación visual

| Cambio | Detalle | Archivos |
|---|---|---|
| **Visualización** | Volteo animado en cartas de runa e incursión; monstruos de escenario en 3/4/6 columnas; cartas de los menús en dos columnas; control de áreas solo en Core y paneles de pilas/áreas separados | `RuneCard`, `TopMenu`, `ScenarioPanels` |
| **Pruebas** | 193 unitarios · 64 E2E | tests |

**Medición**

```text
Unit       193 tests
E2E        64/64
```

### 136.ª tanda — Cañones mágicos y ajustes de cartas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Cañones** | Fichas de cañón por color, cargadas/descargadas, panel en Nodos, barra sobre el track y persistencia; carga automática en Batalla Naval B | `GameContext`, `TopMenu`, `MagicCannonsBar`, assets |
| **Cartas** | Caza del Cosechador calcula y registra X por cada robo; Batalla Naval A invoca sin confirmación y calcula la vida `4+j`; se elimina la ficha de generación azul | `InitTracker`, `GenerationPointsBar` |
| **Pruebas** | 193 unitarios · 64 E2E | tests |

**Medición**

```text
Unit       193 tests
E2E        64/64
```

### 137.ª tanda — Incursiones, cañones y confirmaciones

| Cambio | Detalle | Archivos |
|---|---|---|
| **Incursiones** | Configuración copiada al colocar la carta; Incursión Incansable sin chequeo de enemigos y con recuentos correctos; Incursión Naval comprueba cañones; confirmaciones propias por colocación y aviso final de fallos | `InitTracker`, `incursionDespertar` |
| **Invocaciones** | Los lotes se lanzan juntos para conservar anillos de color distintos; Batalla Naval A evita repetir la invocación y calcula la vida `4+j` | `InitTracker` |
| **Pruebas** | 193 unitarios · 64 E2E | tests |

**Medición**

```text
Unit       193 tests
E2E        64/64
```

### 138.ª tanda — Historial, nodos y previsualización

| Cambio | Detalle | Archivos |
|---|---|---|
| **Historial** | Eliminada la entrada duplicada de Caza del Cosechador; el aviso ya registra el evento | `InitTracker` |
| **Campañas** | La previsualización de otras cajas vuelve a mostrar contenido base, como el control de áreas y Oscuridad de Caza | `TopMenu`, `ScenarioPanels` |
| **Almacenamiento** | `trackerSession` se guarda solo con campos conocidos y colas limitadas; Batalla Naval evita repetir la invocación del Artillero | `InitTracker` |
| **Nodos** | Fichas y cañones en paralelo; panel compacto de pilas en el lateral, debajo de la bolsa y encima del historial | `TopMenu`, `PilaStatusPanel`, `InitTracker`, `CompanionPicker` |
| **Incursiones** | Confirmaciones propias, recuentos correctos, cañones y elección de cañón con runa azul; colores distintos por lote | `InitTracker` |
| **Pruebas** | 193 unitarios · 64 E2E | tests |

**Medición**

```text
Unit       193 tests
E2E        64/64
```

### 139.ª tanda — Menú de compañeros y pilas compactas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Compañeros** | El menú se abre como desplegable de la barra superior, integrado con el resto de menús | `TopMenu`, `CompanionPicker`, `InitTracker` |
| **Pilas** | Panel lateral con ladrillos por color, código editable, activar, añadir, devolver y combate estrecho | `PilaStatusPanel`, `GameContext` |
| **Pruebas** | 193 unitarios · 64 E2E | tests |

**Medición**

```text
Unit       193 tests
E2E        64/64
```

### 140.ª tanda — Recuento del aviso de invocación

| Cambio | Detalle | Archivos |
|---|---|---|
| **Incursiones** | El aviso de «El Monstruo no se ha podido invocar…» se muestra siempre con el número de veces, incluso si no hay punto de invocación o capacidad desde el principio | `InitTracker` |
| **Pruebas** | 193 unitarios · 64 E2E | tests |

**Medición**

```text
Unit       193 tests
E2E        64/64
```

### 141.ª tanda — Pilas compactas en dos columnas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Pilas** | Dos paneles por fila; runas ordenadas por color; en reserva solo se muestra el botón de activar; el panel activo mantiene código, ladrillos y gestión | `PilaStatusPanel` |
| **Pruebas** | 193 unitarios · 64 E2E | tests |

**Medición**

```text
Unit       193 tests
E2E        64/64
```

### 142.ª tanda — Dados en panel lateral

| Cambio | Detalle | Archivos |
|---|---|---|
| **Dados** | El botón de dados abre y cierra un panel encima de la Bolsa de Runas, en lugar de una ventana modal | `DiceRoller`, `InitTracker` |
| **Pruebas** | 193 unitarios · 64 E2E | tests |

**Medición**

```text
Unit       193 tests
E2E        64/64
```

### 143.ª tanda — Generación y cañones en paralelo

| Cambio | Detalle | Archivos |
|---|---|---|
| **Track** | Las barras de Fichas de Generación y Cañones Mágicos se muestran una al lado de la otra encima del track | `InitTracker` |
| **Pruebas** | 193 unitarios · 64 E2E | tests |

**Medición**

```text
Unit       193 tests
E2E        64/64
```

### 144.ª tanda — Gestión de turno en presentación

| Cambio | Detalle | Archivos |
|---|---|---|
| **Presentación** | El modo presentación conserva la barra de gestión de turno: vista, deshacer, siguiente, densidad, paneles, dados y salir | `TurnTrackBoard` |
| **Pruebas** | 193 unitarios · 64 E2E | tests |

**Medición**

```text
Unit       193 tests
E2E        64/64
```

### 145.ª tanda — Compañeros como panel integrado

| Cambio | Detalle | Archivos |
|---|---|---|
| **Compañeros** | Eliminado el contenedor central con borde, sombra y ancho máximo; el contenido ocupa el panel del menú superior | `CompanionPicker` |
| **Pruebas** | 193 unitarios · 64 E2E | tests |

**Medición**

```text
Unit       193 tests
E2E        64/64
```

### 146.ª tanda — Cierre automático de avisos de runas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Avisos** | Los avisos de runas se cierran solos a los 9 segundos, igual que el resto de avisos | `GameContext` |
| **Pruebas** | 193 unitarios · 64 E2E | tests |

**Medición**

```text
Unit       193 tests
E2E        64/64
```

### 147.ª tanda — Nombre traducido en confirmaciones

| Cambio | Detalle | Archivos |
|---|---|---|
| **Incursiones** | La ventana de confirmación muestra el nombre del enemigo traducido, no el nombre interno | `InitTracker` |
| **Pruebas** | 193 unitarios · 64 E2E | tests |

**Medición**

```text
Unit       193 tests
E2E        64/64
```

### 148.ª tanda — Orden del historial en cartas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Historial** | El turno de la carta se registra antes de sus avisos de runa/incursión; los eventos dejan de aparecer dentro del turno del jugador anterior | `InitTracker` |
| **Pruebas** | 193 unitarios · 64 E2E | tests |

**Medición**

```text
Unit       193 tests
E2E        64/64
```

### 149.ª tanda — Salir de presentación sin mover paneles

| Cambio | Detalle | Archivos |
|---|---|---|
| **Presentación** | El botón de salir pasa a posición fija en la esquina superior; la barra de gestión conserva su sitio | `TurnTrackBoard` |
| **Pruebas** | 193 unitarios · 64 E2E | tests |

**Medición**

```text
Unit       193 tests
E2E        64/64
```

### 150.ª tanda — Nodos de Oscuridad y Rompenodo

| Cambio | Detalle | Archivos |
|---|---|---|
| **Campañas** | Las pilas de runas base solo se muestran en la caja base; Despertar usa Nodos de Oscuridad con estado propio | `ScenarioPanels`, `NodosOscuridadPanel`, `GameContext` |
| **Rompenodo** | Devuelve `6 − héroes` runas, muestra el aviso de Concentración/Purificación y lo guarda en el historial | `ScenarioPanels`, `PilaStatusPanel`, `GameContext` |
| **Track** | Las pilas del lateral dejan solo Añadir Runa y Rompenodo | `PilaStatusPanel` |
| **Pruebas** | 193 unitarios · 64 E2E | tests |

**Medición**

```text
Unit       193 tests
E2E        64/64
```

### 151.ª tanda — Exclusión de enemigos de escenario en aleatorios

| Cambio | Detalle | Archivos |
|---|---|---|
| **Aleatorios** | Los enemigos de escenario nunca salen en selecciones aleatorias; al elegir uno, se excluyen las versiones normales que comparten su imagen | `scenarioEnemyRandom`, `InitTracker` |
| **Pruebas** | 197 unitarios · 64 E2E | tests |

**Medición**

```text
Unit       197 tests
E2E        64/64
```

### 152.ª tanda — Icono de pila de runas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Interfaz** | Nuevo icono de pila de runas en el menú Nodos, sus cabeceras y el panel lateral de pilas | `TopMenu`, `ScenarioPanels`, `NodosOscuridadPanel`, `PilaStatusPanel` |
| **Pruebas** | 197 unitarios · 64 E2E | tests |

**Medición**

```text
Unit       197 tests
E2E        64/64
```

### 153.ª tanda — Eventos especiales: Sorpresa de Eradren

| Cambio | Detalle | Archivos |
|---|---|---|
| **Menú** | Nuevo menú Eventos con botón para añadir Sorpresa de Eradren, estado del mazo y reinicio | `TopMenu` |
| **Mazo** | Seis cartas barajadas sin reemplazo, descartadas al salir y persistidas | `eventosEspeciales`, `GameContext` |
| **Track** | Icono `mecanica_especial` y botón para robar cartas | `SpecialEventBar` |
| **Cartas** | Modal con título, texto completo, fondo de `assets/interactions` e invocación de MG – Bisoño | `EventCardModal`, `InitTracker` |
| **Pruebas** | 201 unitarios · 65 E2E | tests |

**Medición**

```text
Unit       201 tests
E2E        65/65
```

### 154.ª tanda — Fichas de Tiempo en cartas de runa

| Cambio | Detalle | Archivos |
|---|---|---|
| **Vista ampliada** | Sección exclusiva para gestionar fichas de Tiempo con −/+, máximo 4 y badge en la carta | `RuneCard`, `initRunesContext` |
| **Turno** | Al llegar el turno de la carta se retira 1 ficha; al llegar a 0 se avisa de qué carta ha terminado el contador y queda en el historial | `InitTracker` |
| **Pruebas** | 201 unitarios · 65 E2E | tests |

**Medición**

```text
Unit       201 tests
E2E        65/65
```

### 155.ª tanda — MG significa Monstruo Gris

| Cambio | Detalle | Archivos |
|---|---|---|
| **Sorpresa de Eradren** | Las cartas de Asalto invocan un Monstruo Gris (color gris) de categoría Bisoño, no un monstruo grande | `eventosEspeciales`, `InitTracker` |
| **Pruebas** | 201 unitarios · 65 E2E | tests |

**Medición**

```text
Unit       201 tests
E2E        65/65
```

### 156.ª tanda — Fin del mazo Sorpresa de Eradren

| Cambio | Detalle | Archivos |
|---|---|---|
| **Evento** | Al robar la última carta, el evento desaparece de la vista principal y el mazo queda reiniciado para poder añadirse de nuevo | `GameContext`, `SpecialEventBar` |
| **Pruebas** | 201 unitarios · 65 E2E | tests |

**Medición**

```text
Unit       201 tests
E2E        65/65
```

### 157.ª tanda — Cargar partida y abrir el track

| Cambio | Detalle | Archivos |
|---|---|---|
| **Partidas** | Al pulsar Cargar se aplican los datos y se navega a `/init`, recargando la escena del track con la partida cargada | `SavesPanel` |
| **Pruebas** | 201 unitarios · 65 E2E | tests |

**Medición**

```text
Unit       201 tests
E2E        65/65
```

### 158.ª tanda — Exclusiones de Incursión Naval

| Cambio | Detalle | Archivos |
|---|---|---|
| **Incursión Naval** | Mientras la carta está en juego, no salen aleatoriamente Cazamareas (`nagian_hunter`) ni Executioner; se mantienen disponibles para añadirlos manualmente | `scenarioEnemyRandom`, `InitTracker` |
| **Pruebas** | 202 unitarios · 65 E2E | tests |

**Medición**

```text
Unit       202 tests
E2E        65/65
```

### 159.ª tanda — Artillero Infame excluido con Batalla Naval

| Cambio | Detalle | Archivos |
|---|---|---|
| **Runa Batalla Naval** | Mientras está en juego, Fell Asteris y sus versiones con la misma imagen no salen en selecciones aleatorias | `scenarioEnemyRandom`, `InitTracker` |
| **Pruebas** | 203 unitarios · 65 E2E | tests |

**Medición**

```text
Unit       203 tests
E2E        65/65
```

### 160.ª tanda — Carga de cañones de Batalla Naval

| Cambio | Detalle | Archivos |
|---|---|---|
| **Batalla Naval B** | Carga los cañones coincidentes; si ya están cargados ofrece elegir otro descargado; la runa azul elige un cañón descargado | `navalCannons`, `CannonLoadDialog`, `InitTracker` |
| **Fallos** | Se avisa por cada runa que no puede cargar ningún cañón, incluida la azul | `InitTracker` |
| **Pruebas** | 208 unitarios · 65 E2E | tests |

**Medición**

```text
Unit       208 tests
E2E        65/65
```

### 161.ª tanda — Incursión Naval B: Contramaestres y Fichas de Generación

| Cambio | Detalle | Archivos |
|---|---|---|
| **Incurción Naval B** | Invoca Contramaestres (`boatswain`) junto a una Ficha de Generación del color revelado; con runa azul se elige la ficha | `incursionDespertar`, `InitTracker` |
| **Aleatorios** | Se mantiene la exclusión de las versiones normales asociadas a Cazamareas/Executioner | `scenarioEnemyRandom` |
| **Pruebas** | 208 unitarios · 65 E2E | tests |

**Medición**

```text
Unit       208 tests
E2E        65/65
```

### 162.ª tanda — Repetición del Artillero Infame

| Cambio | Detalle | Archivos |
|---|---|---|
| **Batalla Naval A** | Cada vez que se resuelve la cara A vuelve a invocar 1 Artillero Infame, respetando el máximo de 4 copias o 12 enemigos totales | `InitTracker` |
| **Pruebas** | 208 unitarios · 65 E2E | tests |

**Medición**

```text
Unit       208 tests
E2E        65/65
```

### 163.ª tanda — Evitar el crecimiento de trackerSession

| Cambio | Detalle | Archivos |
|---|---|---|
| **Sesión** | `trackerSession` guarda solo estado compacto: evoluciones limitadas, grupo de turno resumido, cola de turnos y efectos acotados | `InitTracker` |
| **Pruebas** | 208 unitarios · 66 E2E; prueba específica de tamaño tras avanzar turnos | tests |

**Medición**

```text
Unit       208 tests
E2E        66/66
```

### 164.ª tanda — Estado INSPIRACIÓN

| Cambio | Detalle | Archivos |
|---|---|---|
| **INSPIRACIÓN** | Nuevo estado exclusivo de héroes, único, primero de la fila y con imagen `inspiracion.png` | `estadosAlterados`, i18n |
| **Orden** | Frágil, Polimorfismo y Restricción se colocan entre Lentitud y Hemorragia | `estadosAlterados` |
| **Pruebas** | 210 unitarios · 66 E2E | tests |

**Medición**

```text
Unit       210 tests
E2E        66/66
```

### 165.ª tanda — Barajas PS del Navío Corrupto y del Buque Cisne

| Cambio | Detalle | Archivos |
|---|---|---|
| **Barajas** | Dos mazos de 6 cartas, activables a la vez y visibles en paralelo; aviso al agotarse | `eventosEspeciales`, `GameContext`, `StoryDeckBar`, `TopMenu` |
| **Fuego / Refuerzos** | Manifestar runa, recargar cañón o elegir Ficha de Generación y resolver la invocación | `InitTracker` |
| **Visión Clara** | Aviso sobre el track y retirada al alcanzar Gris Abajo | `InitTracker`, `VisionClaraModal` |
| **Cañones Terroríficos** | Dos fichas con tiempo, selección al sacar la carta y anuncio de disponibilidad | `TerribleCannonsBar`, `TerribleCannonDialog` |
| **Pruebas** | 212 unitarios · 67 E2E | tests |

**Medición**

```text
Unit       212 tests
E2E        67/67
```

### 166.ª tanda — Descripciones correctas de estados alterados

| Cambio | Detalle | Archivos |
|---|---|---|
| **Tooltips** | Los estados alterados usan la descripción del estado (`DERRIBO`) y no la de su inmunidad (`DERRIBO_I`) | `ModalHeroCard` |
| **Pruebas** | 212 unitarios · 67 E2E | tests |

**Medición**

```text
Unit       212 tests
E2E        67/67
```

### 167.ª tanda — Menú Escenas: Capítulo 4

| Cambio | Detalle | Archivos |
|---|---|---|
| **Escenas** | Nuevo menú con activación conjunta de Capítulo 4: Batalla en Alta Mar | `TopMenu` |
| **Activación** | Añade runa e incursión naval, fichas de generación, cañones descargados y las dos barajas PS | `TopMenu` |
| **Seguidores** | Pregunta el estado de Vorn (Animado/Sediento) y Elros (Desanimado/Enérgico) antes de añadirlos | `SceneFollowerDialog` |
| **Pruebas** | 212 unitarios · 68 E2E | tests |

**Medición**

```text
Unit       212 tests
E2E        68/68
```

### 168.ª tanda — Cañones Terroríficos junto a los Mágicos

| Cambio | Detalle | Archivos |
|---|---|---|
| **Track** | El panel de Cañones Terroríficos se muestra junto a los Cañones Mágicos | `InitTracker`, `TerribleCannonsBar` |
| **Visibilidad** | Aparece al añadir la baraja PS del Navío Corrupto, sin esperar a robar una carta | `TerribleCannonsBar` |
| **Pruebas** | 212 unitarios · 68 E2E | tests |

**Medición**

```text
Unit       212 tests
E2E        68/68
```

### 169.ª tanda — Visión Clara se retira al pasar Gris Abajo

| Cambio | Detalle | Archivos |
|---|---|---|
| **Visión Clara** | La ficha se retira al alcanzar el hueco Gris Abajo, exista o no una entidad colocada | `InitTracker` |
| **Pruebas** | 212 unitarios · 69 E2E, incluyendo el caso de hueco vacío | tests |

**Medición**

```text
Unit       212 tests
E2E        69/69
```

### 170.ª tanda — Fuego de respuesta con cañón ya cargado

| Cambio | Detalle | Archivos |
|---|---|---|
| **PS del Navío Corrupto** | Si el cañón del color manifestado ya está cargado, se ofrece elegir otro cañón descargado antes de invocar a los Cazamareas | `InitTracker` |
| **Pruebas** | 212 unitarios · 69 E2E | tests |

**Medición**

```text
Unit       212 tests
E2E        69/69
```

### 171.ª tanda — Eventos y Escenas solo en Despertar

| Cambio | Detalle | Archivos |
|---|---|---|
| **Menús** | Los iconos de Eventos y Escenas se ocultan en campañas sin contenido asociado; solo aparecen en Despertar | `TopMenu` |
| **Pruebas** | 212 unitarios · 70 E2E, incluyendo visibilidad por campaña | tests |

**Medición**

```text
Unit       212 tests
E2E        70/70
```

### 173.ª tanda — Ventanas propias de la app

| Cambio | Detalle | Archivos |
|---|---|---|
| **Avisos** | Todos los `alert` se sustituyen por avisos integrados de la app con historial | `AppDialogHost`, `appDialogs` |
| **Confirmaciones** | Los `window.confirm` pasan a diálogos propios, incluidos vida excedida, estados y consecuencias | `ConfirmDialog`, `ModalEnemyCard`, `InitTracker` |
| **Entradas** | Los `window.prompt` pasan a un diálogo propio con campo de texto/numérico | `PromptDialog` |
| **Pruebas** | 212 unitarios · 70 E2E | tests |

**Medición**

```text
Unit       212 tests
E2E        70/70
```

### 174.ª tanda — Restaurar visibilidad de avisos

| Cambio | Detalle | Archivos |
|---|---|---|
| **Avisos** | Corregido el listener que impedía mostrar los avisos de `appNotify`; vuelven a verse y a registrarse | `AppDialogHost` |
| **Pruebas** | 212 unitarios · 71 E2E, incluyendo aviso al crear un Nodo sin runas | tests |

**Medición**

```text
Unit       212 tests
E2E        71/71
```

### 175.ª tanda — Elegir runa al aplicar Rompenodo

| Cambio | Detalle | Archivos |
|---|---|---|
| **Rompenodo** | Diálogo para elegir el color de cada runa retirada o dejar que sea aleatoria, manteniendo el total de `6 − héroes` | `useRompenodo`, `RompenodoDialog` |
| **Track y menú** | El diálogo está disponible tanto en el panel lateral del track como en el menú Nodos | `PilaStatusPanel`, `ScenarioPanels`, `NodosOscuridadPanel` |
| **Pruebas** | 212 unitarios · 72 E2E | tests |

**Medición**

```text
Unit       212 tests
E2E        72/72
```

### 176.ª tanda — Fichas de Tiempo en Despertar

| Cambio | Detalle | Archivos |
|---|---|---|
| **Fichas de Tiempo** | En Despertar ya no saltan el turno: solo reducen el contador y avisan; al llegar a 0 avisan del final | `InitTracker` |
| **Pruebas** | 212 unitarios · 72 E2E | tests |

**Medición**

```text
Unit       212 tests
E2E        72/72
```

### 177.ª tanda — Voltear cartas desde la vista ampliada

| Cambio | Detalle | Archivos |
|---|---|---|
| **Cartas de runa e incursión** | Botón **Voltear** en el pie de la vista ampliada para cambiar entre caras A y B | `RuneCard` |
| **Pruebas** | 212 unitarios · 72 E2E, con volteo real desde la vista ampliada | tests |

**Medición**

```text
Unit       212 tests
E2E        72/72
```

### 178.ª tanda — Escenas 1–4 de Despertar

| Cambio | Detalle | Archivos |
|---|---|---|
| **Escenas** | Añadidos Capítulos 1–3 y completado el 4 con runas en el track y enemigos por número de héroes | `scenes`, `TopMenu`, `InitTracker` |
| **Runa e incursión** | Capítulos 1–3 usan Influencia Creciente; el 2 añade Incursión Atroz y el 4 la incursión naval | `scenes` |
| **Invocaciones** | Los enemigos se añaden de forma acumulativa según los héroes, con casilla de color e inicial más orden en el historial | `InitTracker`, `HistoryPanel`, `gameLog` |
| **Nodos** | El Capítulo 2 crea 4 Nodos activos y el 3 crea 1, después de colocar las runas | `GameContext` |
| **Inglés** | Títulos de escena y «Dreadful Raid» corregidos | i18n |
| **Pruebas** | 212 unitarios · 76 E2E | tests |

**Medición**

```text
Unit       212 tests
E2E        76/76
```

### 179.ª tanda — Menú de escenas compacto y ordenado

| Cambio | Detalle | Archivos |
|---|---|---|
| **Escenas** | Capítulos ordenados 1–4 y tarjetas compactas en dos columnas con botón reducido | `TopMenu` |
| **Pruebas** | 212 unitarios · 76 E2E | tests |

**Medición**

```text
Unit       212 tests
E2E        76/76
```

### 180.ª tanda — Anillos distintos en invocaciones de escena

| Cambio | Detalle | Archivos |
|---|---|---|
| **Anillos** | Las invocaciones de una escena reservan un anillo distinto por enemigo y dejan libre el siguiente disponible | `InitTracker` |
| **Pruebas** | 212 unitarios · 76 E2E, verificando tres anillos únicos en el Capítulo 4 | tests |

**Medición**

```text
Unit       212 tests
E2E        76/76
```

### 181.ª tanda — Baraja del Jabalí Parpadeante

| Cambio | Detalle | Archivos |
|---|---|---|
| **Baraja** | 8 cartas con las acciones Adelante, Descanso, Viento del Oeste y Brisa del Este; las pares añaden FURIA | `flickeringBoarDeck` |
| **Ciclo** | Se baraja al inicializarse, descarta cada robo y recarga/baraja las 8 al agotarse | `flickeringBoarDeck` |
| **Enemigo** | Se inicializa automáticamente al colocar un enemigo con id `flickering_boar` y se retira al quitarlo | `InitTracker`, `GameContext` |
| **Pruebas** | 216 unitarios · 77 E2E | tests |

**Medición**

```text
Unit       216 tests
E2E        77/77
```

### 182.ª tanda — Enemigo Jabalí Parpadeante

| Cambio | Detalle | Archivos |
|---|---|---|
| **Enemigo** | Añadido `flickering_boar` como escenario de Despertar, con capacidad de desaparecer al recibir daño | `enemies`, i18n |
| **Cara de carta** | Botón Voltear con animación; la cara de carta muestra Manifestar 1 Runa y recolocación junto a una Pila de Runas activa | `ModalEnemyCard`, `InitTracker` |
| **Turno** | Cara carta: manifiesta, comprueba pila y vuelve al monstruo. Cara monstruo: roba de Comportamiento Jabalí Parpadeante | `InitTracker` |
| **FURIA** | Acumula +2 Ataque y +1 Movimiento; después avisa de la Activación | `InitTracker` |
| **Pruebas** | 216 unitarios · 78 E2E | tests |

**Medición**

```text
Unit       216 tests
E2E        78/78
```

### 183.ª tanda — Fichas y cañones solo con iconos

| Cambio | Detalle | Archivos |
|---|---|---|
| **Fichas de Generación** | Se retiran los nombres de color; solo queda el icono, manteniendo tooltip y etiqueta accesible | `GenerationPointsBar` |
| **Cañones Mágicos** | Se retiran los nombres de color; quedan el icono y el indicador de carga | `MagicCannonsBar` |
| **Pruebas** | 216 unitarios · 78 E2E | tests |

**Medición**

```text
Unit       216 tests
E2E        78/78
```

### 184.ª tanda — Comportamiento especial del Jabalí sin usar «comportamiento»

| Cambio | Detalle | Archivos |
|---|---|---|
| **Clave propia** | El Jabalí usa `specialBehavior: "flickering_boar"` en lugar de `comportamiento: "especial"` | `enemies`, `enemySanitize` |
| **Volteo y turno** | El volteo, la baraja y el comportamiento se detectan por `specialBehavior` o por id, nunca por `comportamiento` | `ModalEnemyCard`, `InitTracker` |
| **Pruebas** | 216 unitarios · 78 E2E | tests |

**Medición**

```text
Unit       216 tests
E2E        78/78
```

### 185.ª tanda — Ventana de comportamiento del Jabalí y turno único

| Cambio | Detalle | Archivos |
|---|---|---|
| **Daño** | El Jabalí ya no se elimina automáticamente al recibir daño | `InitTracker` |
| **Carta robada** | La carta y sus efectos se muestran en una ventana con fondo de interacción | `FlickeringBoarCardModal` |
| **Turno** | El comportamiento del Jabalí se procesa una sola vez por turno, aunque la carta se voltee durante ese turno | `InitTracker` |
| **Pruebas** | 216 unitarios · 78 E2E | tests |

**Medición**

```text
Unit       216 tests
E2E        78/78
```

### 186.ª tanda — Cara B del Jabalí en el tablero

| Cambio | Detalle | Archivos |
|---|---|---|
| **Cara B** | Se muestra como carta con fondo de interacción y título en el propio track, sin abrir la vista ampliada | `EnemyCard` |
| **Volteo** | Botón de volteo en la ficha del track; al pasar a Cara B no se abre ningún modal | `EnemyCard`, `TrackSlot` |
| **Mazo** | Eliminado el panel visual; se baraja al colocar y se recarga automáticamente al agotarse | `InitTracker`, `flickeringBoarDeck` |
| **FURIA** | Solo las cartas 2 y 4 tienen FURIA | `flickeringBoarDeck` |
| **Ventana** | El botón pasa a llamarse **Aceptar** | `FlickeringBoarCardModal`, i18n |
| **Pruebas** | 217 unitarios · 78 E2E | tests |

**Medición**

```text
Unit       217 tests
E2E        78/78
```

### 187.ª tanda — Nombre inglés de Furia del Cosechador

| Cambio | Detalle | Archivos |
|---|---|---|
| **Inglés** | La carta de runa pasa a llamarse **Harvester's Rage** | `i18n/en.json` |
| **Pruebas** | 217 unitarios · 78 E2E | tests |

**Medición**

```text
Unit       217 tests
E2E        78/78
```

### 188.ª tanda — Vista ampliada de ambas caras del Jabalí

| Cambio | Detalle | Archivos |
|---|---|---|
| **Cara B ampliada** | La Cara B muestra su carta con fondo, título y texto en la vista ampliada | `ModalEnemyCard` |
| **Volteo** | Botón de volteo disponible en las vistas ampliadas de ambas caras | `ModalEnemyCard` |
| **Pila** | Si no hay una Pila de Runas activa con el color manifestado, la carta no se voltea | `InitTracker` |
| **Pruebas** | 217 unitarios · 78 E2E | tests |

**Medición**

```text
Unit       217 tests
E2E        78/78
```

### 189.ª tanda — Escenas 5 y 6 de Despertar

| Cambio | Detalle | Archivos |
|---|---|---|
| **Capítulo 5** | Influencia Creciente, 6 runas por color, 3 Nodos activos, Incursión Atroz con Cazamareas, Jabalí silencioso y enemigos por héroes | `scenes`, `InitTracker` |
| **Capítulo 6** | Influencia Creciente, 5 runas por color y enemigos por héroes | `scenes` |
| **Historial** | El Jabalí del Capítulo 5 se coloca sin entrada de invocación | `InitEnemiesContext` |
| **Pruebas** | 217 unitarios · 80 E2E | tests |

**Medición**

```text
Unit       217 tests
E2E        80/80
```

### 190.ª tanda — Ficha de Generación azul

| Cambio | Detalle | Archivos |
|---|---|---|
| **Ficha azul** | Añadida al menú de Nodos y al panel del track | `GenerationPointsBar`, `TopMenu` |
| **Persistencia** | Las fichas azules se guardan y recuperan como el resto | `GameContext`, `generationPoints` |
| **Icono** | Nuevo `generacion-azul.png` | assets |
| **Pruebas** | 217 unitarios · 81 E2E | tests |

**Medición**

```text
Unit       217 tests
E2E        81/81
```

### 191.ª tanda — Volteo del Jabalí solo desde la vista ampliada

| Cambio | Detalle | Archivos |
|---|---|---|
| **Track** | Eliminados los botones de volteo de ambas caras en el tablero | `EnemyCard` |
| **Vista ampliada** | Al voltear desde la vista ampliada, esta se cierra automáticamente | `ModalEnemyCard` |
| **Sin pila** | El volteo automático de Cara B a Cara A solo ocurre si hay una Pila de Runas activa con el color manifestado | `InitTracker` |
| **Pruebas** | 217 unitarios · 81 E2E | tests |

**Medición**

```text
Unit       217 tests
E2E        81/81
```

### 192.ª tanda — Nodos de Oscuridad como pilas del Jabalí

| Cambio | Detalle | Archivos |
|---|---|---|
| **Pilas en Despertar** | La comprobación del Jabalí incluye los Nodos de Oscuridad activos, no solo las pilas del juego base | `InitTracker` |
| **Pruebas** | 217 unitarios · 81 E2E | tests |

**Medición**

```text
Unit       217 tests
E2E        81/81
```

### 193.ª tanda — Pilas de Despertar en runas e incursiones

| Cambio | Detalle | Archivos |
|---|---|---|
| **Despertar** | Las cartas de runa e incursión de Despertar comprueban los Nodos de Oscuridad activos | `InitTracker` |
| **Juego base** | Las cartas del juego base siguen comprobando sus pilas originales | `InitTracker` |
| **Pruebas** | 217 unitarios · 81 E2E | tests |

**Medición**

```text
Unit       217 tests
E2E        81/81
```

### 194.ª tanda — Baraja de evento Asedio de Limiternia

| Cambio | Detalle | Archivos |
|---|---|---|
| **Evento** | Nueva baraja ordenada 1–10 en el menú de Eventos, al final de la iniciativa | `siegeOfEveredge`, `GameContext`, `TURN_ORDER` |
| **Turno** | Al llegar al Asedio se roba la carta superior y se muestra en ventana | `InitTracker`, `SiegeCardModal` |
| **Efectos** | Invocaciones por fichas de generación con confirmación, Concentración 2, trampas y activación de Matones | `InitTracker` |
| **Pistas** | La baraja aparece en la ranura de runas del track con sus cartas restantes | `TrackSlot` |
| **Pruebas** | 217 unitarios · 82 E2E | tests |

**Medición**

```text
Unit       217 tests
E2E        82/82
```

### 195.ª tanda — Imagen y solape del Asedio en el track

| Cambio | Detalle | Archivos |
|---|---|---|
| **Imagen** | La baraja usa `assets/runes/card-indigo.webp`, una imagen que no estaba en uso | `TrackSlot` |
| **Solape** | La carta del Asedio forma parte de la misma pila inferior que las runas, usando las mismas distancias de solape | `TrackSlot` |
| **Pruebas** | 217 unitarios · 82 E2E | tests |

**Medición**

```text
Unit       217 tests
E2E        82/82
```

### 196.ª tanda — Ajustes finales del Asedio de Limiternia

| Cambio | Detalle | Archivos |
|---|---|---|
| **Concentración** | Las cartas ya no aplican Concentración a los héroes | `InitTracker` |
| **Confirmación** | Botones **Sí / No** al preguntar por una invocación | `InitTracker` |
| **Avisos** | Si no se puede colocar, se muestra «Activar [monstruo]» y se añade su turno extra una sola vez por tipo | `AppAlertDialog`, `InitTracker` |
| **Anillos** | Invocaciones con anillos distintos | `InitTracker` |
| **Turno** | El Asedio espera a resolver su ventana antes de avanzar | `InitTracker` |
| **Carta** | Saltos de línea, contador creciente y vista ampliada con eliminar/reiniciar/cerrar | `SiegeCardModal`, `SiegeDeckModal`, `TrackSlot` |
| **Pruebas** | 217 unitarios · 82 E2E | tests |

**Medición**

```text
Unit       217 tests
E2E        82/82
```

### 197.ª tanda — Presentación del Asedio en el track

| Cambio | Detalle | Archivos |
|---|---|---|
| **Icono** | Eliminado el icono de iniciativa sobre la carta del Asedio | `TrackSlot` |
| **Carta** | Título en la parte superior y contador centrado | `TrackSlot` |
| **Animación** | La carta se anima al robarse, tanto en el track como en su ventana | `TrackSlot`, `SiegeCardModal`, `index.css` |
| **Pruebas** | 217 unitarios · 82 E2E | tests |

**Medición**

```text
Unit       217 tests
E2E        82/82
```

### 198.ª tanda — Títulos largos en cartas del track

| Cambio | Detalle | Archivos |
|---|---|---|
| **Asedio** | El título se centra y divide por palabras; ya no se recorta | `TrackSlot` |
| **Runas e incursiones** | Los títulos del track y de la vista ampliada se centran y ajustan por palabras | `RuneCard` |
| **Pruebas** | 217 unitarios · 82 E2E | tests |

**Medición**

```text
Unit       217 tests
E2E        82/82
```

### 199.ª tanda — Escenas 7 y 8 de Despertar

| Cambio | Detalle | Archivos |
|---|---|---|
| **Capítulo 7** | Asedio de Limiternia, 5 Fichas de Generación, seguidores a elegir y enemigos de escenario | `scenes`, `TopMenu`, `InitTracker` |
| **Seguidores** | Se eligen 5 − número de héroes entre Elros, Lorelai, Maya y Vorn, con su estado fijo | `SceneFollowerSelectionDialog` |
| **Capítulo 8** | Influencia Creciente, 5 runas por color y enemigos campeones | `scenes` |
| **Pruebas** | 217 unitarios · 84 E2E | tests |

**Medición**

```text
Unit       217 tests
E2E        84/84
```

### 200.ª tanda — Reset completo del menú Nodos

| Cambio | Detalle | Archivos |
|---|---|---|
| **Reset** | Botón para reiniciar pilas, Nodos de Oscuridad, áreas, generación, cañones, llaves y rescate | `TopMenu`, `GameContext` |
| **Confirmación** | Se pide confirmación antes de borrar las mecánicas | `AppDialogHost` |
| **Pruebas** | 217 unitarios · 85 E2E | tests |

**Medición**

```text
Unit       217 tests
E2E        85/85
```

### 201.ª tanda — Separar Fichas de Generación y Cañones Mágicos

| Cambio | Detalle | Archivos |
|---|---|---|
| **Escenas** | Los cañones solo se añaden si la escena los declara explícitamente; las fichas de generación no los crean | `InitTracker` |
| **Pruebas** | 217 unitarios · 85 E2E, con el Capítulo 6 sin cañones | tests |

**Medición**

```text
Unit       217 tests
E2E        85/85
```

### 202.ª tanda — Menús de Despertar compactos

| Cambio | Detalle | Archivos |
|---|---|---|
| **Nodos** | Nodos de Oscuridad, Fichas de Generación y Cañones Mágicos en una sola fila de tres columnas | `TopMenu`, `ScenarioPanels` |
| **Eventos** | Las cuatro barajas de Despertar en una fila compacta de cuatro columnas | `TopMenu` |
| **Escenas** | Tarjetas más compactas en cuatro columnas y descripciones de una línea | `TopMenu` |
| **Pruebas** | 217 unitarios · 85 E2E | tests |

**Medición**

```text
Unit       217 tests
E2E        85/85
```

### 203.ª tanda — Enemigos aleatorios en una fila

| Cambio | Detalle | Archivos |
|---|---|---|
| **Enemigos** | Blancos, Grises, Negros y Comandantes en una sola fila compacta | `TopMenu` |
| **Pruebas** | 217 unitarios · 85 E2E | tests |

**Medición**

```text
Unit       217 tests
E2E        85/85
```

### 204.ª tanda — Jefes de Despertar y runas del Cosechador

| Cambio | Detalle | Archivos |
|---|---|---|
| **Cubos** | Los jefes de Despertar ya no preguntan por cubos de trauma/maldición; solo el juego base mantiene esas preguntas | `InitTracker` |
| **Runas de jefe** | El Cosechador de Almas muestra cinco rombos verticales (gris, naranja, rojo, verde y azul) con la runa gris seleccionada inicialmente | `BossBanner` |
| **Persistencia** | La runa de jefe seleccionada se conserva en la ficha | `enemySanitize` |
| **Mazo de jefe** | La infraestructura de mazos de jefe sigue activa, pero no hay cartas de Soul Harvester Boss en los datos | — |
| **Pruebas** | 217 unitarios · 85 E2E | tests |

**Medición**

```text
Unit       217 tests
E2E        85/85
```

### 205.ª tanda — Cosechador de Almas: nombre, tiempo y runas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Traducciones** | Jefe Cosechador de Almas / Soul Harvester Boss | i18n |
| **Ficha de Tiempo** | El jefe inicializa su estado TIEMPO para gestionarlo como el resto | `enemies`, `InitTracker` |
| **Runas de jefe** | Columna de cinco rombos a la derecha, con espacio para texto futuro | `BossRunesColumn`, `BossBanner` |
| **Vista ampliada** | La misma columna aparece en la ficha ampliada | `ModalEnemyCard` |
| **Pruebas** | 217 unitarios · 85 E2E | tests |

**Medición**

```text
Unit       217 tests
E2E        85/85
```

### 206.ª tanda — Mazo del Cosechador de Almas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Mazo** | Añadidas las cinco cartas de ataque del jefe, asociadas a `soul_harvester_boss` | `cartasEspeciales` |
| **Textos** | Nombres y descripciones en español e inglés | i18n |
| **Colocación** | Al invocar al jefe se colocan sus cinco cartas en las runas correspondientes | `InitTracker` |
| **Pruebas** | 218 unitarios · 85 E2E | tests |

**Medición**

```text
Unit       218 tests
E2E        85/85
```

### 207.ª tanda — Lazo de Alma y Ficha de Tiempo del jefe

| Cambio | Detalle | Archivos |
|---|---|---|
| **Lazo de Alma** | Nuevo estado de héroe con el icono `atadura.png` | `estadosAlterados`, i18n |
| **Ficha de Tiempo** | El jefe la inicia a 0 y se muestra en la ficha normal y ampliada como un estado más | `BossBanner`, `ModalEnemyCard` |
| **Esbirros** | La carta Marcha del Corrompido queda vinculada al `invoca` del jefe (`fallen_woodcutter`) | `cartasEspeciales` |
| **Resolución** | Daño, semillas y objetivos se aplican manualmente | — |
| **Pruebas** | 218 unitarios · 85 E2E | tests |

**Medición**

```text
Unit       218 tests
E2E        85/85
```

### 208.ª tanda — Estados e inmunidades del Cosechador

| Cambio | Detalle | Archivos |
|---|---|---|
| **Estados** | Los estados de los jefes se muestran sobre el retrato, incluida la Ficha de Tiempo a 0 | `BossBanner`, `ModalEnemyCard` |
| **Furia** | La runa Furia retira 1 Ficha de Tiempo a la carta y al Cosechador | `RuneCard` |
| **Marcha** | Comprueba el `invoca` del jefe y genera 1/2/3 esbirros si no hay ninguno | `InitTracker`, `cartasEspeciales` |
| **Semilla/Lazo** | Solo disponibles para héroes mientras el Cosechador esté en juego | `ModalHeroCard` |
| **Inmunidades** | ARMADURA descrita; GRANDE implica POLIMORFISMO en Despertar; inmunidades del Cosechador ampliadas | `enemies`, i18n |
| **Pruebas** | 218 unitarios · 85 E2E | tests |

**Medición**

```text
Unit       218 tests
E2E        85/85
```

### 209.ª tanda — Efectos de las runas del Cosechador

| Cambio | Detalle | Archivos |
|---|---|---|
| **Runa gris** | Mantiene ARMADURA y restaura todas las inmunidades perdidas | `bossRunes` |
| **Runa naranja** | Pierde ARMADURA y la inmunidad a QUEMADURA | `bossRunes` |
| **Runa roja** | Pierde ARMADURA y la inmunidad a HEMORRAGIA | `bossRunes` |
| **Runa verde** | Pierde ARMADURA y la inmunidad a VENENO | `bossRunes` |
| **Runa azul** | Pierde ARMADURA y gana ATURDIMIENTO | `bossRunes` |
| **Acumulación** | Las inmunidades perdidas se acumulan hasta volver a la runa gris | `bossRunes` |
| **Textos** | Cada runa muestra su efecto con el icono de la inmunidad | `BossRunesColumn`, i18n |
| **Pruebas** | 221 unitarios · 85 E2E | tests |

**Medición**

```text
Unit       221 tests
E2E        85/85
```

### 210.ª tanda — Ajustes visuales y Marcha del Corrompido

| Cambio | Detalle | Archivos |
|---|---|---|
| **Ficha de Tiempo** | En la vista principal solo aparece si su contador es mayor que 0 | `BossBanner` |
| **Inmunidades** | La vista principal muestra la lista completa; la ampliada usa una rejilla compacta con scroll | `BossBanner`, `ModalEnemyCard` |
| **Imagen** | Retrato ampliado y ajustado con `object-contain` para no recortar la parte superior | `ModalEnemyCard` |
| **Marcha** | La carta especial comprueba `invoca` y genera 1/2/3 esbirros si no hay ninguno | `InitTracker` |
| **Pruebas** | 221 unitarios · 85 E2E | tests |

**Medición**

```text
Unit       221 tests
E2E        85/85
```

### 211.ª tanda — Runas del Cosechador y Ficha de Tiempo

| Cambio | Detalle | Archivos |
|---|---|---|
| **Click de runa** | Seleccionar una runa no abre la ficha ampliada | `BossRunesColumn` |
| **Furia** | Al llegar su turno, la runa Furia también reduce 1 Ficha de Tiempo del Cosechador | `InitTracker` |
| **Pruebas** | 221 unitarios · 85 E2E | tests |

**Medición**

```text
Unit       221 tests
E2E        85/85
```

### 212.ª tanda — Aturdimiento visible en el Cosechador

| Cambio | Detalle | Archivos |
|---|---|---|
| **Estado** | La runa azul usa el identificador correcto de ATURDIMIENTO | `bossRunes`, `ModalEnemyCard` |
| **Icono** | El estado aparece sobre el retrato con su contador visible | `BossBanner`, `ModalEnemyCard` |
| **Pruebas** | 221 unitarios · 85 E2E | tests |

**Medición**

```text
Unit       221 tests
E2E        85/85
```

### 213.ª tanda — Limpieza de estados al restaurar ARMADURA

| Cambio | Detalle | Archivos |
|---|---|---|
| **Runa gris** | Restaura ARMADURA e inmunidades y elimina todos los estados alterados salvo TIEMPO | `bossRunes` |
| **Pruebas** | 222 unitarios · 85 E2E | tests |

**Medición**

```text
Unit       222 tests
E2E        85/85
```

### 214.ª tanda — Panel de runas junto a estados del Cosechador

| Cambio | Detalle | Archivos |
|---|---|---|
| **Distribución** | La columna de runas se coloca junto al panel de estados alterados | `ModalEnemyCard` |
| **Espacio** | Capacidades e inmunidades recuperan el ancho completo de la ficha ampliada | `ModalEnemyCard` |
| **Pruebas** | 222 unitarios · 85 E2E | tests |

**Medición**

```text
Unit       222 tests
E2E        85/85
```

### 215.ª tanda — Anillos de los esbirros de Marcha del Corrompido

| Cambio | Detalle | Archivos |
|---|---|---|
| **Anillos** | Los esbirros invocados por Marcha del Corrompido reciben anillos distintos entre sí | `InitTracker` |
| **Pruebas** | 222 unitarios · 85 E2E | tests |

**Medición**

```text
Unit       222 tests
E2E        85/85
```

### 216.ª tanda — Aturdimiento y Ficha de Tiempo en el Cosechador

| Cambio | Detalle | Archivos |
|---|---|---|
| **Inmunidad** | Se retira la inmunidad explícita a ATURDIMIENTO; queda implícita por GRANDE | `enemies` |
| **Estado** | La runa azul muestra ATURDIMIENTO sobre la imagen y lo limita a 1 | `bossRunes`, `ModalEnemyCard` |
| **Ficha de Tiempo** | A 0 no se muestra sobre la imagen de la vista ampliada | `ModalEnemyCard` |
| **Pruebas** | 222 unitarios · 85 E2E | tests |

**Medición**

```text
Unit       222 tests
E2E        85/85
```

### 217.ª tanda — Iconos de inmunidades de Despertar

| Cambio | Detalle | Archivos |
|---|---|---|
| **Iconos** | Añadidos POLIMORFISMO, MARCA DE MONTARAZ, FRÁGIL y RESTRICCIÓN a la lista de inmunidades | `estadosAlterados` |
| **Traducciones** | Nombres y descripciones «Inmune a …» en español e inglés | i18n |
| **Pruebas** | 223 unitarios · 85 E2E | tests |

**Medición**

```text
Unit       223 tests
E2E        85/85
```

### 218.ª tanda — Runa azul y Ficha de Tiempo a cero

| Cambio | Detalle | Archivos |
|---|---|---|
| **Runa azul** | Pierde ARMADURA y la inmunidad a ATURDIMIENTO; ya no añade el estado | `bossRunes`, `BossRunesColumn` |
| **Tiempo a 0** | Selecciona la runa gris, calcula el daño por estados (sin TIEMPO), lo aplica y limpia los estados | `soulHarvester`, `InitTracker` |
| **Historial** | Registra estados, daño, vida y cambio a runa gris | `InitTracker`, `RuneCard`, `ModalEnemyCard` |
| **Pruebas** | 225 unitarios · 85 E2E | tests |

**Medición**

```text
Unit       225 tests
E2E        85/85
```

### 219.ª tanda — Recarga de cañones con Furia del Cosechador

| Cambio | Detalle | Archivos |
|---|---|---|
| **Furia** | Al llegar su Ficha de Tiempo a 0, recarga todos los cañones mágicos descargados | `RuneCard`, `InitTracker` |
| **Historial** | Se registra cuántos cañones se recargan | `RuneCard`, `InitTracker` |
| **Pruebas** | 225 unitarios · 85 E2E | tests |

**Medición**

```text
Unit       225 tests
E2E        85/85
```

### 220.ª tanda — Disparo de Cañón

| Cambio | Detalle | Archivos |
|---|---|---|
| **Runa amarilla** | La antigua runa naranja de jefe pasa a amarilla | `BossRunesColumn`, `bossRunes` |
| **Botón** | Cada héroe muestra un botón de Disparo de Cañón sobre su imagen | `CannonShotControl`, `TrackSlot`, `ModalHeroCard` |
| **Disparo** | Consume cubo de color, descarga cañones, cambia la runa del jefe, aplica 5 de daño y el estado correspondiente | `CannonShotControl` |
| **Ronda** | Tras disparar se salta al primer turno disponible de la siguiente ronda | `InitTracker` |
| **Pruebas** | 225 unitarios · 85 E2E | tests |

**Medición**

```text
Unit       225 tests
E2E        85/85
```

### 221.ª tanda — Fichas de Tiempo tras el Disparo de Cañón

| Cambio | Detalle | Archivos |
|---|---|---|
| **Fichas** | Tras disparar se añaden fichas a Furia y al Cosechador según el número de héroes | `CannonShotControl` |
| **Cantidades** | 1–2 héroes: 4/3; 3 héroes: 3/2; 4–5 héroes: 2/1 | `soulHarvester` |
| **Historial** | Se registran las fichas añadidas | `CannonShotControl` |
| **Pruebas** | 226 unitarios · 85 E2E | tests |

**Medición**

```text
Unit       226 tests
E2E        85/85
```

### 222.ª tanda — Capítulo 8b: Enfrentamiento Final

| Cambio | Detalle | Archivos |
|---|---|---|
| **Escena** | Añadida la escena final con Nodos, Furia, Incursión Atroz, cañones y enemigos fijos | `scenes` |
| **Orden** | El jefe se coloca primero para que su limpieza no elimine lo preparado después | `InitTracker` |
| **Nodos** | Devuelve las runas de los Nodos activos y crea 2 Nodos nuevos | `InitTracker` |
| **Enemigos** | 2 Leñadores Caídos y el Jefe Cosechador de Almas | `scenes` |
| **Pruebas** | 226 unitarios · 86 E2E | tests |

**Medición**

```text
Unit       226 tests
E2E        86/86
```

### 223.ª tanda — Ventana de selección del Disparo de Cañón

| Cambio | Detalle | Archivos |
|---|---|---|
| **Portal** | La ventana se renderiza directamente en `document.body`, fuera del track transformado | `CannonShotControl` |
| **Estilo** | Ventana más ancha, con botones de color más grandes | `CannonShotControl` |
| **Pruebas** | 226 unitarios · 86 E2E | tests |

**Medición**

```text
Unit       226 tests
E2E        86/86
```

### 224.ª tanda — Eventos de incursión en su turno del historial

| Cambio | Detalle | Archivos |
|---|---|---|
| **Historial** | El encabezado del turno se registra antes de los avisos de runa/incursión y se evita duplicarlo | `InitTracker` |
| **Pruebas** | 226 unitarios · 86 E2E | tests |

**Medición**

```text
Unit       226 tests
E2E        86/86
```

### 225.ª tanda — Fichas y cañones bajo la bolsa de runas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Nodos** | Fichas de Generación, Cañones Mágicos y Cañones Terroríficos se mueven a la columna lateral | `InitTracker` |
| **Bolsa** | Se muestran debajo del panel de la bolsa de runas | `InitTracker` |
| **Track** | El track recupera el espacio superior que ocupaban las barras | `InitTracker` |
| **Pruebas** | 226 unitarios · 86 E2E | tests |

**Medición**

```text
Unit       226 tests
E2E        86/86
```

### 226.ª tanda — Barajas de Despertar bajo la bolsa

| Cambio | Detalle | Archivos |
|---|---|---|
| **Barajas** | Erradren, Navío Corrupto y Buque Cisne se muestran en la columna lateral | `InitTracker` |
| **Bolsa** | Quedan debajo de las Fichas de Generación y los cañones | `InitTracker` |
| **Scroll** | La columna lateral permite desplazamiento si acumula paneles | `InitTracker` |
| **Pruebas** | 226 unitarios · 86 E2E | tests |

**Medición**

```text
Unit       226 tests
E2E        86/86
```

### 227.ª tanda — Panel de jefe compacto

| Cambio | Detalle | Archivos |
|---|---|---|
| **Compacto** | Botón en la esquina del panel para mostrar solo retrato y barra de vida | `BossBanner` |
| **Alternancia** | El mismo botón expande de nuevo la ficha completa | `BossBanner` |
| **Pruebas** | 226 unitarios · 86 E2E | tests |

**Medición**

```text
Unit       226 tests
E2E        86/86
```

### 228.ª tanda — Nombres de estados en el historial

| Cambio | Detalle | Archivos |
|---|---|---|
| **Historial** | Los estados se muestran como Aturdimiento, Quemadura, Hemorragia o Veneno, no como claves de inmunidad | `soulHarvester`, `InitTracker`, `RuneCard`, `ModalEnemyCard`, `CannonShotControl` |
| **Pruebas** | 227 unitarios · 86 E2E | tests |

**Medición**

```text
Unit       227 tests
E2E        86/86
```

### 229.ª tanda — Reducción manual de Furia unificada

| Cambio | Detalle | Archivos |
|---|---|---|
| **Vista ampliada** | Reducir la Ficha de Tiempo desde el contador aplica también la reducción al Cosechador y la recarga de cañones al llegar a 0 | `RuneCard` |
| **Botón** | El botón específico de Furia usa la misma lógica | `RuneCard` |
| **Pruebas** | 227 unitarios · 86 E2E | tests |

**Medición**

```text
Unit       227 tests
E2E        86/86
```

### 230.ª tanda — Paneles laterales con título e iconos

| Cambio | Detalle | Archivos |
|---|---|---|
| **Fichas** | Título en una línea y fichas debajo | `GenerationPointsBar` |
| **Cañones** | Título en una línea y cañones debajo | `MagicCannonsBar`, `TerribleCannonsBar` |
| **Barajas** | Título en una línea y controles debajo | `SpecialEventBar`, `StoryDeckBar` |
| **Pruebas** | 227 unitarios · 86 E2E | tests |

**Medición**

```text
Unit       227 tests
E2E        86/86
```

### 231.ª tanda — Vista de lista de turnos

| Cambio | Detalle | Archivos |
|---|---|---|
| **Traducciones** | Runas, incursiones y cartas especiales usan su nombre traducido | `InitTracker` |
| **Imágenes** | Las cartas de jefe, comandante y Señor Supremo muestran la imagen del enemigo asociado | `InitTracker` |
| **Móvil** | El desplegable de cada turno deja de imponer un ancho fijo y el panel de jefe permite ajuste | `TurnTrackBoard`, `BossBanner` |
| **Pruebas** | 227 unitarios · 86 E2E | tests |

**Medición**

```text
Unit       227 tests
E2E        86/86
```

### 232.ª tanda — Bolsa de runas compacta

| Cambio | Detalle | Archivos |
|---|---|---|
| **Formato** | Cada color es un rombo con el icono de runa y su contador al lado | `BagStatusPanel` |
| **Una línea** | Los cinco colores caben en una sola fila sin nombres | `BagStatusPanel` |
| **Pruebas** | 227 unitarios · 86 E2E | tests |

**Medición**

```text
Unit       227 tests
E2E        86/86
```

### 233.ª tanda — Panel de Nodos de Oscuridad compacto

| Cambio | Detalle | Archivos |
|---|---|---|
| **Título** | El panel pasa a llamarse Nodos de Oscuridad | i18n |
| **Nodos** | Cada nodo se llama «Nodo {n}» | `NodosOscuridadPanel` |
| **Losetas** | «Pieza de tablero» cambia a «Loseta» en todas las pilas | i18n |
| **Compacto** | Eliminado el botón de añadir runa y se permite una fila de 3 Nodos | `NodosOscuridadPanel` |
| **Pruebas** | 227 unitarios · 86 E2E | tests |

**Medición**

```text
Unit       227 tests
E2E        86/86
```

### 234.ª tanda — Nodos compactos junto al track

| Cambio | Detalle | Archivos |
|---|---|---|
| **Menú** | El panel de gestión vuelve a su formato completo | `NodosOscuridadPanel` |
| **Track** | El panel lateral usa «Nodos de Oscuridad», «Nodo n» y hasta 3 por fila | `PilaStatusPanel` |
| **Nodos** | Sin botón de añadir runa y sin distintivo de activo | `PilaStatusPanel` |
| **Losetas** | Se mantiene «Loseta» en todas las pilas | i18n |
| **Pruebas** | 227 unitarios · 86 E2E | tests |

**Medición**

```text
Unit       227 tests
E2E        86/86
```

### 235.ª tanda — Jefe Rey Avivado

| Cambio | Detalle | Archivos |
|---|---|---|
| **Enemigo** | Añadido `wakened_king_boss`, jefe de Despertar que invoca Pesadillas | `enemies` |
| **Traducciones** | Rey Avivado / Awakened King | i18n |
| **Pruebas** | 227 unitarios · 86 E2E | tests |

**Medición**

```text
Unit       227 tests
E2E        86/86
```

### 236.ª tanda — Gestión de anillos de enemigos

| Cambio | Detalle | Archivos |
|---|---|---|
| **Cambio** | Permite cambiar el anillo por otro libre del mismo tamaño | `EnemyRingControl` |
| **Quitar** | Elimina el anillo y libera su color | `EnemyRingControl` |
| **Intercambio** | Intercambia anillos con otro enemigo del mismo tamaño | `EnemyRingControl` |
| **Vista** | El panel aparece al final de la ficha ampliada de los enemigos con anillo | `ModalEnemyCard` |
| **Pruebas** | 227 unitarios · 86 E2E | tests |

**Medición**

```text
Unit       227 tests
E2E        86/86
```

### 237.ª tanda — Mazo del Rey Avivado

| Cambio | Detalle | Archivos |
|---|---|---|
| **Cartas** | Añadidas las cinco cartas del jefe y los reversos de las dos cartas de doble cara | `cartasEspeciales` |
| **Anverso inicial** | Solo se colocan las caras A al invocar al jefe | `InitTracker` |
| **Traducciones** | Títulos y descripciones en español e inglés | i18n |
| **Mecánicas** | Pendientes de confirmación carta por carta | — |
| **Pruebas** | 228 unitarios · 86 E2E | tests |

**Medición**

```text
Unit       228 tests
E2E        86/86
```

### 238.ª tanda — Mecánicas del Rey Avivado

| Cambio | Detalle | Archivos |
|---|---|---|
| **Desesperación A** | 2 Fichas de Tiempo, invocación del Comandante PC 3, inmunidad, volteo del mazo y Nodo | `InitTracker`, `cartasEspeciales` |
| **Desesperación B** | Derrota o agotamiento del Comandante, absorción de vida, escenas y panel crítico | `InitTracker`, `BossBanner` |
| **Cartas dobles** | Anverso inicial, reversos, cartas boca abajo bloqueadas y volteo manual | `CommanderCard`, `InitTracker` |
| **Marcha/Sabotaje** | Invocación de Pesadillas y resolución manual del sabotaje | `InitTracker` |
| **Extenuar** | Aviso de daño/Fatiga y generación según héroes dañados | `InitTracker` |
| **Oscuridad/Semillas** | Condiciones del Comandante y avisos manuales | `InitTracker` |
| **Pruebas** | 228 unitarios · 86 E2E | tests |

**Medición**

```text
Unit       228 tests
E2E        86/86
```

### 239.ª tanda — Capítulo 9: La Resistencia

| Cambio | Detalle | Archivos |
|---|---|---|
| **Escena** | Añadido Capítulo 9 con Despertar de la Oscuridad y 6 runas por color | `scenes` |
| **Generación** | Fichas Gris, Verde, Roja y Naranja | `scenes` |
| **Enemigos** | 2 Pesadillas y el Jefe Rey Avivado | `scenes` |
| **Orden** | El jefe se coloca antes para no eliminar la preparación posterior | `InitTracker` |
| **Pruebas** | 228 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       228 tests
E2E        87/87
```

### 240.ª tanda — Ajustes de texto y presentación del Rey Avivado


| Cambio | Detalle | Archivos |
|---|---|---|
| **X calculada** | Las cartas muestran el valor de X según las runas | `CommanderCardModal` |
| **Resúmenes** | Los avisos usan el daño calculado y ya no dicen «resuelve manualmente» | `InitTracker` |
| **Invocaciones** | Las Pesadillas respetan máximo 4 por tipo y 12 totales, con aviso si no caben | `InitTracker` |
| **CONDICIONES** | La Oscuridad se Extiende resuelve las condiciones del Rey Avivado | `InitTracker` |
| **Palabras clave** | Términos principales en mayúscula en las cartas del mazo | `CommanderCardModal` |
| **Volteo** | Botón de voltear al pie de la ficha ampliada de estas cartas | `CommanderCardModal` |
| **Fichas de Tiempo** | Gestión manual en ambas caras de Desesperación | `CommanderCardModal` |
| **Pruebas** | 228 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       228 tests
E2E        87/87
```

### 241.ª tanda — Correcciones de interfaz del Rey Avivado

| Cambio | Detalle | Archivos |
|---|---|---|
| **Textos** | Las caras de Marcha/Sabotaje usan su clave `id_cara` si falta `capacidades` | `CommanderCardModal`, `CommanderCard` |
| **Nombres** | Los avisos muestran el nombre traducido de la carta | `InitTracker` |
| **Inmunidad** | Texto ajustado a «El Rey Avivado es inmune a estados y daño.» | `BossBanner`, i18n |
| **Comandante** | La derrota del Cosechador se detecta aunque se elimine fuera del track | `InitTracker` |
| **Pruebas** | 228 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       228 tests
E2E        87/87
```

### 242.ª tanda — Aviso de activación por esbirros no invocados

| Cambio | Detalle | Archivos |
|---|---|---|
| **Aviso** | Si no caben todas las Pesadillas, se usa el aviso de activación por jerarquía, una vez por cada una que no se pudo generar | `InitTracker` |
| **Pruebas** | 228 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       228 tests
E2E        87/87
```

### 243.ª tanda — Palabras clave resaltadas del Rey Avivado

| Cambio | Detalle | Archivos |
|---|---|---|
| **Palabras** | Añadidas héroe menos/más corrompido, héroes a cualquier alcance, ficha de tiempo y genera | `CommanderCardModal` |
| **Color** | Las palabras clave se muestran en mayúscula y azul | `CommanderCardModal` |
| **Pruebas** | 228 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       228 tests
E2E        87/87
```

### 244.ª tanda — Avisos de cartas en su turno correcto

| Cambio | Detalle | Archivos |
|---|---|---|
| **Historial** | Los avisos de una carta se agrupan por ronda y turno aunque se registren después de avanzar | `HistoryPanel` |
| **Contexto** | Los avisos de resolución conservan el turno de la carta que los originó | `InitTracker` |
| **Pruebas** | 228 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       228 tests
E2E        87/87
```

### 245.ª tanda — Nombres de cartas de jefe en el historial

| Cambio | Detalle | Archivos |
|---|---|---|
| **Nombres** | Las cartas de jefe se resuelven por `capacidades` y por `id_cara`, no por ID | `entityLabel` |
| **Historial** | Encabezados de turno, carrusel y nombres actuales usan el nombre traducido | `InitTracker` |
| **Pruebas** | 229 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       229 tests
E2E        87/87
```

### 246.ª tanda — Nodo de Oscuridad del Rey Avivado

| Cambio | Detalle | Archivos |
|---|---|---|
| **Nodo** | Al colocar el Nodo de Desesperación se consumen las runas del track y se reduce el contador | `InitTracker` |
| **Derrota** | La escena de derrota del Comandante usa el mismo consumo | `InitTracker` |
| **Pruebas** | 229 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       229 tests
E2E        87/87
```

### 247.ª tanda — Volteo de cartas y paneles del Rey Avivado

| Cambio | Detalle | Archivos |
|---|---|---|
| **Volteo** | Al desaparecer Desesperación B, las cartas boca abajo se voltean de nuevo y las de doble cara cambian de cara | `InitTracker` |
| **Panel** | Al activarse los ataques críticos se muestra solo la inmunidad a estados, no a daño | `BossBanner`, `ModalEnemyCard` |
| **Daño** | El Rey Avivado vuelve a poder recibir daño, pero sigue inmune a estados | `InitTracker` |
| **Pruebas** | 229 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       229 tests
E2E        87/87
```

### 248.ª tanda — Arte V2 y fondos de enemigos

| Cambio | Detalle | Archivos |
|---|---|---|
| **Arte V2** | Los enemigos usan su imagen V2 de formato alargado en track, selector, configuración y fichas | `enemyArt`, `enemies` |
| **Fondo** | Plantilla de calavera, color por tipo y halo difuminado | `EnemyPortraitBackdrop` |
| **Track** | Cartas más altas y contenedor ampliado, con pilas y separación adaptadas | `EnemyCard`, `trackLayout`, `TrackSlot`, `TurnTrackBoard` |
| **Configuración** | La selección de enemigos usa el nuevo arte y fondo | `Tracker` |
| **Jefes** | Banner y ficha ampliada con el nuevo tratamiento visual | `BossBanner`, `ModalEnemyCard` |
| **Pruebas** | 230 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       230 tests
E2E        87/87
```

### 249.ª tanda — Variantes ligeras del arte V2

| Cambio | Detalle | Archivos |
|---|---|---|
| **Variantes** | Generadas AVIF 320/640 para las 38 imágenes V2 | `generate-image-variants` |
| **Carga** | Track, selector, configuración, banner y ficha usan `ResponsiveImage` | `EnemyCard`, `Tracker`, `BossBanner`, `ModalEnemyCard` |
| **Peso** | Las miniaturas V2 pasan de ~1 MB a ~18-25 KB | assets |
| **Pendientes** | 16 enemigos sin archivo V2 | — |
| **Pruebas** | 230 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       230 tests
E2E        87/87
```

### 250.ª tanda — Tonos diferenciados blanco, gris y negro

| Cambio | Detalle | Archivos |
|---|---|---|
| **Blanco** | Fondo marfil muy claro | `enemyVisuals` |
| **Gris** | Fondo pizarra medio | `enemyVisuals` |
| **Negro** | Fondo carbón azulado oscuro | `enemyVisuals` |
| **Pruebas** | 230 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       230 tests
E2E        87/87
```

### 251.ª tanda — Quitar neblina en los selectores manuales

| Cambio | Detalle | Archivos |
|---|---|---|
| **Selector** | Las miniaturas manuales usan un fondo limpio sin plantilla ni halo | `EnemyPortraitBackdrop`, `Tracker`, `InitTracker` |
| **Imagen** | La imagen se coloca por encima del fondo | selector manual |
| **Pruebas** | 230 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       230 tests
E2E        87/87
```

### 252.ª tanda — Más altura para el track

| Cambio | Detalle | Archivos |
|---|---|---|
| **Altura** | El área del track tiene mínimo 560 px y las pilas compactas 500 px | `TurnTrackBoard`, `trackLayout` |
| **Fondo** | El fondo artístico cubre todo el contenedor, no solo la rejilla de cartas | `TurnTrackBoard` |
| **Pruebas** | 230 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       230 tests
E2E        87/87
```

### 253.ª tanda — Fondo del track más claro

| Cambio | Detalle | Archivos |
|---|---|---|
| **Fondo** | Se sustituye el oscurecido por una capa clara que deja ver mejor la textura | `TurnTrackBoard` |
| **Pruebas** | 230 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       230 tests
E2E        87/87
```

### 254.ª tanda — Fondo de track para los jefes

| Cambio | Detalle | Archivos |
|---|---|---|
| **Jefes** | Usan `track.avif` como fondo, teñido con su color magenta | `EnemyPortraitBackdrop` |
| **Resto** | Los demás enemigos conservan la plantilla de calavera | `EnemyPortraitBackdrop` |
| **Pruebas** | 230 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       230 tests
E2E        87/87
```

### 255.ª tanda — V2 de Lasse, Demon Lord y Cosechador

| Cambio | Detalle | Archivos |
|---|---|---|
| **Nuevos V2** | Lasse, Demon Lord, Cosechador, Cosechador Jefe y Jabalí usan su nueva imagen | assets, `enemies` |
| **Variantes** | Generadas AVIF 320/640 para las nuevas imágenes | `imageVariants` |
| **Jabalí** | Sustituida la imagen antigua `jabali.png` por `flickering_boarV2.png` | `enemies` |
| **Pruebas** | 230 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       230 tests
E2E        87/87
```

### 256.ª tanda — Archivo de arte antiguo

| Cambio | Detalle | Archivos |
|---|---|---|
| **Archivo** | Las imágenes sustituidas por V2 se mueven a `src/assets/enemies_old` | assets |
| **Manifiesto** | `imageVariants` se regenera solo con las imágenes que siguen en uso | `imageVariants` |
| **Conservadas** | Solo quedan las imágenes sin V2 que aún se usan (Jinetes) | assets |
| **Pruebas** | 230 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       230 tests
E2E        87/87
```

### 257.ª tanda — Centrar el track en el espacio disponible

| Cambio | Detalle | Archivos |
|---|---|---|
| **Centrado** | El tablero escalado se centra horizontalmente dentro del contenedor | `TurnTrackBoard` |
| **Fondo** | La imagen se mantiene centrada y cubriendo el contenedor | `TurnTrackBoard` |
| **Pruebas** | 230 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       230 tests
E2E        87/87
```

### 258.ª tanda — Alias de arte V2 para enemigos especiales

| Cambio | Detalle | Archivos |
|---|---|---|
| **Alias** | Guardia, Matón, Contramaestre, Reyes, Vampiros, comandantes y jefes usan su V2 aunque su ID no coincida | `enemyArt` |
| **Casos** | SkeletonArcher, Abomination, Executioner, Lich, ShadowVampire, Ravager, Dragon, Wurm, ScoutOfDarkness, Twin y Thern | `enemyArt` |
| **Pruebas** | 231 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        87/87
```

### 259.ª tanda — Fondos y líneas de enemigos más visibles

| Cambio | Detalle | Archivos |
|---|---|---|
| **Blanco** | Fondo blanco puro | `enemyVisuals` |
| **Negro** | Fondo negro puro y líneas invertidas en modo screen | `enemyVisuals`, `EnemyPortraitBackdrop` |
| **Líneas** | La plantilla usa multiply para hacerse visible sobre el color | `EnemyPortraitBackdrop` |
| **Escenario** | El menú de monstruos de escenario usa el nuevo fondo y formato alargado | `TopMenu` |
| **Pruebas** | 231 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        87/87
```

### 260.ª tanda — Etiquetas de tipo bajo el nombre

| Cambio | Detalle | Archivos |
|---|---|---|
| **Fuera de la imagen** | Eliminadas las etiquetas de tipo superpuestas en cartas y track | `EnemyPortraitBackdrop` |
| **Selector** | El tipo aparece bajo el nombre, junto a la imagen, en configuración y selector manual | `Tracker`, `InitTracker` |
| **Pruebas** | 231 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        87/87
```

### 261.ª tanda — Centrado vertical real del track

| Cambio | Detalle | Archivos |
|---|---|---|
| **Altura** | El contenedor exterior usa la altura escalada del tablero | `TurnTrackBoard` |
| **Centrado** | El tablero queda centrado vertical y horizontalmente, con sus márgenes automáticos | `TurnTrackBoard` |
| **Pruebas** | 231 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        87/87
```

### 262.ª tanda — Retratos de jefe más grandes

| Cambio | Detalle | Archivos |
|---|---|---|
| **Banner** | La imagen del jefe ocupa todo el retrato con recorte y escala | `BossBanner` |
| **Ficha** | Los jefes usan `object-cover` y escala para llenar el fondo | `ModalEnemyCard` |
| **Track** | La carta de jefe también amplía su imagen | `EnemyCard` |
| **Pruebas** | 231 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        87/87
```

### 263.ª tanda — Retirar las inmunidades temporales del Rey Avivado

| Cambio | Detalle | Archivos |
|---|---|---|
| **Cara A** | Al pasar a la cara B ya no deja inmunidad temporal | `InitTracker` |
| **Cara B** | Al agotarse las fichas desaparece la inmunidad y vuelve a recibir daño | `InitTracker` |
| **Derrota** | El aviso de críticos ya no mantiene la inmunidad a estados | `InitTracker` |
| **Pruebas** | 231 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        87/87
```

### 264.ª tanda — Evitar Nodos duplicados al derrotar al Comandante

| Cambio | Detalle | Archivos |
|---|---|---|
| **Duplicado** | La derrota del Comandante solo procesa una vez la desaparición de Desesperación B | `InitTracker` |
| **Nodo** | Se coloca un único Nodo de Oscuridad activo | `InitTracker` |
| **Pruebas** | 231 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        87/87
```

### 265.ª tanda — Marco de jefe a todo el ancho en la ficha

| Cambio | Detalle | Archivos |
|---|---|---|
| **Ficha** | El retrato del jefe ocupa todo el ancho disponible y los stats pasan debajo | `ModalEnemyCard` |
| **Track** | La carta de jefe amplía su marco a 220 px | `EnemyCard` |
| **Pruebas** | 231 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        87/87
```

### 266.ª tanda — Vista simplificada del track y fondo dinámico

| Cambio | Detalle | Archivos |
|---|---|---|
| **Vista simplificada** | Nuevo botón en la barra del track con tarjetas compactas de imagen y nombre | `TurnTrackBoard`, `TrackSlot` |
| **Sin solapes** | Las cartas adicionales se apilan en filas, sin taparse | `TrackSlot` |
| **Fondo** | El contenedor crece con la altura real del tablero y deja de recortar el hover | `TurnTrackBoard` |
| **Pruebas** | 231 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        87/87
```

### 267.ª tanda — Paneles debajo del track y scroll horizontal

| Cambio | Detalle | Archivos |
|---|---|---|
| **Paneles** | Nuevo botón junto a presentación para mover los paneles laterales debajo del track | `TurnTrackBoard`, `InitTracker` |
| **Scroll** | El tablero ancho queda desplazable horizontalmente sin perder el centrado | `TurnTrackBoard` |
| **Pruebas** | 231 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        87/87
```

### 268.ª tanda — Restaurar inmunidad A y absorber vida del Comandante

| Cambio | Detalle | Archivos |
|---|---|---|
| **Inmunidad A** | Al pasar a la cara B vuelve a activarse la inmunidad temporal | `InitTracker` |
| **Vida** | La absorción de vida se aplica después de retirar al Comandante, evitando que el estado anterior la sobrescriba | `InitTracker` |
| **Cara B** | La inmunidad se retira al agotar fichas o al derrotar al Comandante | `InitTracker` |
| **Pruebas** | 231 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        87/87
```

### 269.ª tanda — Imagen de enemigo a todo el ancho

| Cambio | Detalle | Archivos |
|---|---|---|
| **Ancho** | La imagen ocupa todo el ancho de la carta sin deformarse | `EnemyCard` |
| **Alineación** | La imagen queda pegada al borde superior | `EnemyCard` |
| **Pruebas** | 231 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        87/87
```

### 270.ª tanda — CSP de Firefox y resolución defensiva de cartas

| Cambio | Detalle | Archivos |
|---|---|---|
| **CSP** | Se permite el hash concreto del script inline que Firefox bloqueaba | `vite.config.js` |
| **TypeError** | La resolución de cartas especiales tolera resultados vacíos y captura errores | `InitTracker` |
| **Pruebas** | 231 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        87/87
```

### 271.ª tanda — Más espacio y solape para pilas de enemigos

| Cambio | Detalle | Archivos |
|---|---|---|
| **Espacio** | El tablero y las pilas reservan más margen superior e inferior | `trackLayout` |
| **Solape** | El paso máximo baja de 121 a 110 px para solapar un poco más | `trackLayout` |
| **Fondo** | El contenedor sigue creciendo con la altura resultante | `TurnTrackBoard` |
| **Pruebas** | 231 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        87/87
```

### 272.ª tanda — Vista simplificada solo para enemigos

| Cambio | Detalle | Archivos |
|---|---|---|
| **Alcance** | La vista simplificada solo compacta enemigos normales; héroes, runas y cartas especiales no cambian | `TrackSlot` |
| **Sin solape** | Los enemigos compactos se separan en filas | `TrackSlot` |
| **Botón** | Solo icono, con descripción al pasar por encima | `TurnTrackBoard` |
| **Nombres** | Los avisos de tiempo usan el nombre traducido de la carta, no su ID | `InitTracker` |
| **Pruebas** | 231 unitarios · 88 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        88/88
```

### 273.ª tanda — Derrota del Comandante y icono de tiempo

| Cambio | Detalle | Archivos |
|---|---|---|
| **Derrota** | La retirada del Comandante se procesa después de actualizar el estado, evitando que la carta B quede en el track | `InitTracker` |
| **Nodos** | Se mantiene un único Nodo y el volteo del mazo | `InitTracker` |
| **Tiempo** | Desesperación ya no muestra el icono de tiempo superior derecho | `CommanderCard` |
| **Pruebas** | 231 unitarios · 87 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        87/87
```

### 274.ª tanda — Botón de paneles solo con icono

| Cambio | Detalle | Archivos |
|---|---|---|
| **Botón** | «Paneles debajo» muestra solo el icono ⇩; la descripción aparece al pasar por encima | `TurnTrackBoard` |
| **Pruebas** | 231 unitarios · 88 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        88/88
```

### 275.ª tanda — Más solape en columnas de 3 enemigos

| Cambio | Detalle | Archivos |
|---|---|---|
| **Solape** | Las pilas de enemigos de 3 o más cartas reducen su separación un 22 % | `TrackSlot` |
| **Resto** | Héroes y demás cartas mantienen su separación normal | `TrackSlot` |
| **Pruebas** | 231 unitarios · 88 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        88/88
```

### 276.ª tanda — Sin Nodo al agotar Desesperación B

| Cambio | Detalle | Archivos |
|---|---|---|
| **Nodo** | Al agotar las fichas de tiempo de Desesperación B ya no se coloca un Nodo de Oscuridad | `InitTracker` |
| **Derrota** | La derrota del Comandante antes de agotar las fichas sigue colocando su Nodo | `InitTracker` |
| **Pruebas** | 231 unitarios · 88 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        88/88
```

### 277.ª tanda — Ficha de jefe compacta

| Cambio | Detalle | Archivos |
|---|---|---|
| **Formato** | Imagen a la izquierda y paneles de inmunidades/estados a la derecha | `ModalEnemyCard` |
| **Imagen** | Retrato de jefe algo más ancho y de menor altura | `ModalEnemyCard` |
| **Pruebas** | 231 unitarios · 88 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        88/88
```

### 278.ª tanda — Reinicio completo de turno e historial

| Cambio | Detalle | Archivos |
|---|---|---|
| **Turno** | Reinicia cursor, ronda, entidad actual, cola de turnos, cronómetro y rastro | `InitTracker` |
| **Historial** | Borra el historial, deshacer y la sesión persistida | `InitTracker` |
| **Mecánicas** | Reinicia también barajas activas, Asedio, escenario, generación y cañones | `InitTracker` |
| **Pruebas** | 231 unitarios · 88 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        88/88
```

### 279.ª tanda — Controles del track plegables

| Cambio | Detalle | Archivos |
|---|---|---|
| **Botón** | Añadido un botón junto a la bolsa para mostrar u ocultar los controles | `TurnTrackBoard` |
| **Contenido** | Oculta vista simplificada, densidad, solape, zoom, presentación, historial, turnos y dados | `TurnTrackBoard` |
| **Siempre visible** | La bolsa de runas y el propio botón permanecen visibles | `TurnTrackBoard` |
| **Pruebas** | 231 unitarios · 89 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        89/89
```

### 280.ª tanda — Anillos y altura en la vista simplificada

| Cambio | Detalle | Archivos |
|---|---|---|
| **Anillos** | Los enemigos compactos conservan el color de su anillo | `TrackSlot` |
| **Altura** | El tablero se adapta a las fichas compactas y reduce su altura | `InitTracker`, `trackLayout` |
| **Pruebas** | 231 unitarios · 89 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        89/89
```

### 281.ª tanda — Volver a reducir la altura del track

| Cambio | Detalle | Archivos |
|---|---|---|
| **Altura manual** | Al arrastrar el tirador se desactiva la altura mínima automática y se permite reducir | `TurnTrackBoard` |
| **Pruebas** | 231 unitarios · 90 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        90/90
```

### 282.ª tanda — Filtros de enemigos aleatorios

| Cambio | Detalle | Archivos |
|---|---|---|
| **Expansiones** | Botones para activar o desactivar las expansiones incluidas en el sorteo | `TopMenu` |
| **Listado** | Desplegable con los enemigos asociados a cada expansión activa | `TopMenu` |
| **Aleatorio** | Botón que elige un enemigo del grupo filtrado y lo coloca | `TopMenu`, `InitTracker` |
| **Pruebas** | 231 unitarios · 91 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        91/91
```

### 283.ª tanda — Quitar el botón de sorteo aleatorio

| Cambio | Detalle | Archivos |
|---|---|---|
| **Botón** | Eliminado el botón «Elegir enemigo aleatorio» del panel | `TopMenu` |
| **Filtros** | Se mantienen los botones de expansión y el desplegable de enemigos asociados | `TopMenu` |
| **Pruebas** | 231 unitarios · 91 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        91/91
```

### 284.ª tanda — Plegado solo de controles de visualización

| Cambio | Detalle | Archivos |
|---|---|---|
| **Botón** | Situado a la izquierda de la bolsa, con icono de ajustes de visualización | `TurnTrackBoard` |
| **Solo visualización** | Oculta densidad, vista simplificada, solape, zoom, presentación y paneles debajo | `TurnTrackBoard` |
| **Siempre visibles** | Bolsa, historial, turnos y dados permanecen como antes | `TurnTrackBoard` |
| **Pruebas** | 231 unitarios · 91 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        91/91
```

### 285.ª tanda — Vista simplificada con color y cartas de ataque

| Cambio | Detalle | Archivos |
|---|---|---|
| **Fondo** | Cada tarjeta compacta usa el color del enemigo | `TrackSlot` |
| **Vida** | Barra de vida bajo el nombre cuando hay vida máxima | `TrackSlot` |
| **Cartas de ataque** | También se compactan las cartas especiales de comandantes, señores supremos y jefes | `TrackSlot`, `InitTracker` |
| **Pruebas** | 231 unitarios · 91 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        91/91
```

### 286.ª tanda — Estados del jefe bajo las inmunidades

| Cambio | Detalle | Archivos |
|---|---|---|
| **Estados** | La rejilla de estados se coloca en la columna derecha, debajo de las inmunidades | `ModalEnemyCard` |
| **Imagen** | El retrato se mantiene a la izquierda y algo más ancho | `ModalEnemyCard` |
| **Pruebas** | 231 unitarios · 91 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        91/91
```

### 287.ª tanda — Solape del 75 % en pilas de enemigos

| Cambio | Detalle | Archivos |
|---|---|---|
| **Solape** | Las columnas de 3 o más enemigos separan sus cartas ~46 px, mostrando solo ~25 % de cada carta | `TrackSlot` |
| **Resto** | Héroes y demás cartas mantienen su separación | `TrackSlot` |
| **Pruebas** | 231 unitarios · 91 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        91/91
```

### 288.ª tanda — Versiones en el selector aleatorio

| Cambio | Detalle | Archivos |
|---|---|---|
| **Sin duplicados** | El listado y el contador agrupan cada enemigo por ID | `TopMenu` |
| **Versiones** | Botones para incluir estándar, alternativo y complejo | `TopMenu` |
| **Expansiones** | Se combinan con los filtros de expansión activos | `TopMenu` |
| **Pruebas** | 231 unitarios · 91 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        91/91
```

### 289.ª tanda — Inmunidades y estados separados del jefe

| Cambio | Detalle | Archivos |
|---|---|---|
| **Paneles** | Inmunidades y estados son paneles independientes, uno debajo del otro | `ModalEnemyCard` |
| **Inmunidades** | Sin truncado y con más altura para mostrar todos los textos | `ModalEnemyCard` |
| **Imagen** | El retrato se estira hasta igualar la altura de los dos paneles | `ModalEnemyCard` |
| **Pruebas** | 231 unitarios · 91 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        91/91
```

### 290.ª tanda — Historial separado por entidad

| Cambio | Detalle | Archivos |
|---|---|---|
| **Clave** | Cada turno se agrupa por ronda, turno y entidad, no solo por ronda/turno | `HistoryPanel`, `InitTracker` |
| **Avisos** | Los eventos de una carta conservan su entidad de origen | `InitTracker` |
| **Cronómetro** | El aviso de tiempo del héroe se agrupa con ese héroe | `InitTracker` |
| **Pruebas** | 231 unitarios · 91 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        91/91
```

### 291.ª tanda — Fase de Campamento

| Cambio | Detalle | Archivos |
|---|---|---|
| **Menú** | Nueva opción «Fase de Campamento» encima de Reiniciar partida | `TopMenu` |
| **Limpieza** | Elimina enemigos, cartas de runa/incursión, reinicia runas y Nodos/áreas | `InitTracker` |
| **Grupo** | Quita estados y recupera la salud máxima de héroes, compañeros, mascotas y seguidores | `InitTracker` |
| **Configuración** | Abre la configuración de héroes y roles | `InitTracker` |
| **Guardado** | Guarda automáticamente con fecha y hora | `InitTracker`, `saves` |
| **Pruebas** | 231 unitarios · 92 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        92/92
```

### 292.ª tanda — Recursos en la Fase de Campamento

| Cambio | Detalle | Archivos |
|---|---|---|
| **Cubos** | Se recobran todos los cubos de acción de los héroes | `InitTracker` |
| **Trauma** | Se eliminan los cubos de trauma | `InitTracker` |
| **Maldición** | Se eliminan los cubos de maldición | `InitTracker` |
| **Pruebas** | 231 unitarios · 92 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        92/92
```

### 293.ª tanda — Mascotas y reinicio de turno en Campamento

| Cambio | Detalle | Archivos |
|---|---|---|
| **Mascotas** | Se eliminan de la partida después de recuperar la salud del grupo | `InitTracker` |
| **Turno** | Como último paso se reinicia el cursor y el historial de turno | `InitTracker` |
| **Pruebas** | 231 unitarios · 92 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        92/92
```

### 294.ª tanda — Aventura Secuencial

| Cambio | Detalle | Archivos |
|---|---|---|
| **Menú** | Nueva opción «Aventura Secuencial» junto a la Fase de Campamento | `TopMenu` |
| **Limpieza** | Enemigos, cartas de runa/incursión, runas, Nodos/áreas, mascotas y turno | `InitTracker` |
| **Grupo** | Cura y recobra cubos; conserva Escudo, Ki, Concentración, Fruto de Vida, Furia y Entropía | `InitTracker` |
| **Runas** | Cuenta las runas por color y permite recolocarlas igual o de forma aleatoria | `GameContext`, `InitTracker` |
| **Guardado** | Guarda con fecha y hora antes de abrir la configuración | `InitTracker` |
| **Pruebas** | 231 unitarios · 93 E2E | tests |

**Medición**

```text
Unit       231 tests
E2E        93/93
```

### 295.ª tanda — Reinicio previo en escenas de capítulo

| Cambio | Detalle | Archivos |
|---|---|---|
| **Reinicio** | Antes de los pasos de una escena normal se limpian enemigos, runas, Nodos/áreas y cartas | `InitTracker` |
| **Excepción** | Las escenas con número y letra, como `chapter8b`, conservan el estado previo | `sceneReset` |
| **Runas** | La colocación de escena usa un tablero limpio y evita carreras con el reinicio | `GameContext`, `initRunesContext` |
| **Pruebas** | 233 unitarios · 94 E2E | tests |

**Medición**

```text
Unit       233 tests
E2E        94/94
```

### 296.ª tanda — Permanecer en el track tras Campamento y Aventura

| Cambio | Detalle | Archivos |
|---|---|---|
| **Navegación** | Fase de Campamento y Aventura Secuencial ya no salen al configurador | `InitTracker` |
| **Guardado** | La partida se guarda igualmente al terminar la fase | `InitTracker` |
| **Pruebas** | 233 unitarios · 94 E2E | tests |

**Medición**

```text
Unit       233 tests
E2E        94/94
```

### 297.ª tanda — Escenas del juego base

| Cambio | Detalle | Archivos |
|---|---|---|
| **Escenas** | Capítulos 01, 02 y 02b de la campaña Crónicas de Drunagor | `scenes` |
| **Menú** | Las escenas se filtran por campaña: base o Despertar | `TopMenu` |
| **Enemigos** | Capítulo 1 y 2 añaden enemigos según el número de héroes; el 5.º añade un Vástago de Vampiro | `scenes`, `enemies` |
| **Runa** | Oscuridad de Caza se añade en 02 y 02b | `scenes` |
| **02b** | Retira cartas, recupera cubos/salud/estados permitidos, reinicia ronda y coloca al Rey Redivivo al final | `InitTracker` |
| **Pruebas** | 233 unitarios · 98 E2E | tests |

**Medición**

```text
Unit       233 tests
E2E        98/98
```

### 298.ª tanda — Paneles de control de áreas bajo la bolsa

| Cambio | Detalle | Archivos |
|---|---|---|
| **Paneles** | Barricadas, Puntos de Aparición, Llaves Rúnicas y Rescate de Aldeanos | `AreaControlPanels` |
| **Visibilidad** | Solo aparecen cuando la mecánica tiene elementos activos | `InitTracker` |
| **Acciones** | Cada ficha muestra su color y permite retirarla | `AreaControlPanels` |
| **Pruebas** | 233 unitarios · 99 E2E | tests |

**Medición**

```text
Unit       233 tests
E2E        99/99
```

### 299.ª tanda — Escena del Capítulo 03 del juego base

| Cambio | Detalle | Archivos |
|---|---|---|
| **Escena** | La joya de los Pueblos Libres / The Jewel of the Free People | `scenes` |
| **Cartas** | Oscuridad de Caza y la incursión de Monstruos con el Vástago de Vampiro Sombrío | `scenes`, `InitTracker` |
| **Barricadas** | Se crean las cinco Barricadas del menú de Nodos | `GameContext`, `InitTracker` |
| **Enemigos** | Grupos acumulativos según el número de héroes | `scenes` |
| **Pruebas** | 233 unitarios · 100 E2E | tests |

**Medición**

```text
Unit       233 tests
E2E        100/100
```

### 300.ª tanda — Capítulo 02 sin invocaciones

| Cambio | Detalle | Archivos |
|---|---|---|
| **Enemigos** | El Capítulo 02 ya no invoca enemigos; solo coloca Oscuridad de Caza | `scenes` |
| **Pruebas** | 233 unitarios · 100 E2E | tests |

**Medición**

```text
Unit       233 tests
E2E        100/100
```

### 301.ª tanda — Recuento correcto del Capítulo 03

| Cambio | Detalle | Archivos |
|---|---|---|
| **Grupos** | Cada tramo de héroes contiene solo las invocaciones añadidas, sin acumularlas dos veces | `scenes` |
| **Totales** | Con 5 héroes: 4 MG bisoño, 2 MN bisoño y 4 MB soldado | `scenes` |
| **Pruebas** | 234 unitarios · 100 E2E | tests |

**Medición**

```text
Unit       234 tests
E2E        100/100
```

### 302.ª tanda — Limpieza de `vampire_spawn` y escenario del Capítulo 03

| Cambio | Detalle | Archivos |
|---|---|---|
| **Limpieza** | Eliminado `vampire_spawn`, creado solo para una versión anterior del Capítulo 02 | `enemies` |
| **Incursión** | La carta selecciona el monstruo de escenario `dark_vampire` (Vástago de Vampiro Sombrío) | `scenes`, `InitTracker` |
| **Pruebas** | 234 unitarios · 100 E2E | tests |

**Medición**

```text
Unit       234 tests
E2E        100/100
```

### 303.ª tanda — Escena del Capítulo 04 del juego base

| Cambio | Detalle | Archivos |
|---|---|---|
| **Escena** | El saqueo de Ignispyra / The Raid of Ignispyra | `scenes` |
| **Cartas** | Oscuridad de Caza e incursión con el Vástago de Vampiro Sombrío | `scenes`, `InitTracker` |
| **Compañero** | Añade a Tharmagar (Leal) si no está presente | `InitTracker` |
| **Runas** | 5 runas de cada color en el track | `scenes` |
| **Pilas** | Cinco pilas de Oscuridad Inquieta, una activa | `GameContext`, `InitTracker` |
| **Enemigos** | Grupos acumulativos según el número de héroes | `scenes` |
| **Pruebas** | 234 unitarios · 101 E2E | tests |

**Medición**

```text
Unit       234 tests
E2E        101/101
```

### 304.ª tanda — Renombrar la pila de Nieblas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Nombre** | «Nieblas» pasa a «Niebla/Oscuridad Concentrada» | `i18n` |
| **Pruebas** | 234 unitarios · 101 E2E | tests |

**Medición**

```text
Unit       234 tests
E2E        101/101
```

### 305.ª tanda — Escena del Capítulo 05 del juego base

| Cambio | Detalle | Archivos |
|---|---|---|
| **Escena** | El Cenáculo de los Antiguos / The Sanctum of the Ancients | `scenes` |
| **Carta** | Oscuridad de Caza cara A | `scenes` |
| **Compañero** | Añade a Tharmagar (Leal) si no está presente | `InitTracker` |
| **Enemigos** | Grupos acumulativos según el número de héroes | `scenes` |
| **Pruebas** | 234 unitarios · 102 E2E | tests |

**Medición**

```text
Unit       234 tests
E2E        102/102
```

### 306.ª tanda — Baraja Sorpresa Enterrada

| Cambio | Detalle | Archivos |
|---|---|---|
| **Baraja** | Implementada la baraja base Sorpresa Enterrada con sus 5 cartas | `GameContext`, `cartasEspeciales` |
| **Menú** | Opción para añadirla en Eventos y barra lateral para robar | `TopMenu`, `BuriedSurpriseBar` |
| **Cartas** | Muestra título y texto traducidos al robarlas | `InitTracker`, `EventCardModal` |
| **Pruebas** | 234 unitarios · 103 E2E | tests |

**Medición**

```text
Unit       234 tests
E2E        103/103
```

### 307.ª tanda — Efectos de Sorpresa Enterrada

| Cambio | Detalle | Archivos |
|---|---|---|
| **Incursión** | Invoca MG/MB soldado según el número de jugadores | `buriedSurprise`, `InitTracker` |
| **Nieblas** | Muestra el aviso de alcance reducido sobre el track | `InitTracker` |
| **Resto** | Nube Nociva, Monstruos Agitados y Tesoro de Reyes no aplican efectos automáticos | `InitTracker` |
| **Pruebas** | 237 unitarios · 104 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        104/104
```

### 308.ª tanda — Retirar Llaves Rúnicas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Comportamiento** | Al retirar una Llave Rúnica su ficha no vuelve a la bolsa ni se coloca en otro sitio | `GameContext` |
| **Pruebas** | 237 unitarios · 105 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        105/105
```

### 309.ª tanda — Escena del Capítulo 06 del juego base

| Cambio | Detalle | Archivos |
|---|---|---|
| **Escena** | Subterráneos dracónidos / The Draconian Dungeons | `scenes` |
| **Carta** | Oscuridad de Caza cara A | `scenes` |
| **Compañero** | Añade a Tharmagar (Leal) si falta | `InitTracker` |
| **Baraja** | Añade Sorpresa Enterrada | `InitTracker` |
| **Llaves** | Añade las Llaves Rúnicas del control de áreas | `GameContext`, `InitTracker` |
| **Bolsa** | Deja 3 runas de cada color al final | `GameContext`, `InitTracker` |
| **Pruebas** | 237 unitarios · 106 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        106/106
```

### 310.ª tanda — Elegir héroe para Tharmagar en escenas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Pregunta** | Si Tharmagar no está añadido y hay varios héroes, se pregunta a cuál asociarlo | `InitTracker` |
| **Un héroe** | Con un único héroe activo se asocia automáticamente | `InitTracker` |
| **Cancelar** | Se puede cancelar la asociación sin añadir al compañero | `InitTracker` |
| **Pruebas** | 237 unitarios · 107 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        107/107
```

### 311.ª tanda — Aviso persistente de Nieblas Sofocantes

| Cambio | Detalle | Archivos |
|---|---|---|
| **Aviso** | Al robar Nieblas Sofocantes aparece un panel sobre el track con resumen y detalles | `TrackWarningBanner`, `InitTracker` |
| **Duración** | Permanece hasta reiniciar la iniciativa o salir/reiniciar la partida | `InitTracker` |
| **Pruebas** | 237 unitarios · 108 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        108/108
```

### 312.ª tanda — Zona de riesgo en los submenús del track

| Cambio | Detalle | Archivos |
|---|---|---|
| **Enemigos** | El reseteo de enemigos pasa a la zona de riesgo final | `TopMenu`, `RiskZone` |
| **Nodos** | El reseteo de mecánicas pasa a la zona de riesgo final | `TopMenu` |
| **Eventos** | Los reinicios y retiradas de mazos pasan a la zona de riesgo final | `TopMenu` |
| **Compañeros** | El reseteo de criaturas pasa a la zona de riesgo final | `TopMenu`, `CompanionPicker` |
| **Runas** | Mantiene su zona de riesgo existente | `TopMenu` |
| **Pruebas** | 237 unitarios · 108 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        108/108
```

### 313.ª tanda — Paneles de control de áreas en una línea

| Cambio | Detalle | Archivos |
|---|---|---|
| **Disposición** | Pilas de runas y Control de áreas ocupan líneas completas; las cuatro mecánicas van en una fila en escritorio | `ScenarioPanels` |
| **Iconos** | Barricadas, aparición, llaves rúnicas y rescate usan iconos propios | `ScenarioPanels` |
| **Estilo** | Tarjetas uniformes, botones de añadir/quitar coherentes y zona de activos condicional | `ScenarioPanels` |
| **Pruebas** | 237 unitarios · 108 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        108/108
```

### 314.ª tanda — Escenas de los Capítulos 07 y 08 del juego base

| Cambio | Detalle | Archivos |
|---|---|---|
| **Capítulo 07** | Galerías bajo la montaña: Tharmagar Leal, Oscuridad de Caza, 3 runas por color y 3 pilas sin activar | `scenes`, `InitTracker` |
| **Capítulo 08** | La mansión del Rey enano: sustituye Tharmagar Leal por Resentido, 3 runas por color y enemigos | `scenes`, `InitTracker` |
| **Compañero** | La sustitución conserva el héroe asociado sin volver a preguntar | `InitTracker` |
| **Pruebas** | 237 unitarios · 110 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        110/110
```

### 315.ª tanda — Aldeanos en apuros

| Cambio | Detalle | Archivos |
|---|---|---|
| **Mazo** | Al robar cartas de aldeano se añaden al panel con su color y firmeza 4 | `GameContext`, `InitTracker` |
| **Panel** | Bajo la bolsa de runas, con vida, muerte y rescate | `VillagersPanel` |
| **Rescates** | Contador de aldeanos rescatados y aviso al llegar a 3 | `GameContext`, `VillagersPanel` |
| **Aviso** | «Fin de la aventura: Un nuevo amanecer» | `VillagersPanel` |
| **Pruebas** | 237 unitarios · 111 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        111/111
```

### 316.ª tanda — Escena del Capítulo 09 del juego base

| Cambio | Detalle | Archivos |
|---|---|---|
| **Escena** | La batalla de Hezechia / The Battle for Hezechia | `scenes` |
| **Carta** | Oscuridad de Caza, 4 runas de cada color, Puntos de Aparición y Defensa de la Aldea con 3 fichas de tiempo | `scenes`, `InitTracker` |
| **Enemigos** | Grupos acumulativos según el número de héroes | `scenes` |
| **Pruebas** | 237 unitarios · 112 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        112/112
```

### 317.ª tanda — Pilas y Control de áreas en paralelo

| Cambio | Detalle | Archivos |
|---|---|---|
| **Disposición** | Pilas de Runas y Control de Áreas vuelven a estar uno al lado del otro en escritorio | `ScenarioPanels` |
| **Opciones** | Las cuatro mecánicas de control siguen en una sola fila | `ScenarioPanels` |
| **Ancho** | La columna de Control de Áreas recibe algo más de espacio que la de Pilas | `ScenarioPanels` |
| **Pruebas** | 237 unitarios · 112 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        112/112
```

### 318.ª tanda — Escena del Capítulo 10 del juego base

| Cambio | Detalle | Archivos |
|---|---|---|
| **Escena** | Viaje a ninguna parte / The Journey to Nowhere | `scenes` |
| **Carta** | Oscuridad de Caza cara A | `scenes` |
| **Compañeros** | Elimina todos los compañeros y mascotas del grupo | `InitTracker` |
| **Runas** | Añade 3 runas de cada color en el track | `scenes` |
| **Pruebas** | 237 unitarios · 113 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        113/113
```

### 319.ª tanda — Escena del Capítulo 11 del juego base

| Cambio | Detalle | Archivos |
|---|---|---|
| **Escena** | Embrujo / The Haunting, secuencial | `scenes` |
| **Runas** | Conserva las runas del track tal como están | `InitTracker` |
| **Estados** | Elimina los estados no permitidos sin tocar trauma, maldición, salud ni cubos | `InitTracker` |
| **Acecho** | Activa El Rey Redivivo Acecha con Embrujo 0 y añade un Nodo de Niebla activo | `InitTracker`, `GameContext` |
| **Enemigos** | Apariciones Asesinas y Errantes según el número de héroes | `scenes` |
| **Pruebas** | 237 unitarios · 114 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        114/114
```

### 320.ª tanda — Corrección del Capítulo 04 del juego base

| Cambio | Detalle | Archivos |
|---|---|---|
| **Runas** | Coloca 1 runa de cada color en el track, no 5 | `scenes` |
| **Pilas** | Añade 4 pilas de Oscuridad Inquieta, 1 activa | `scenes` |
| **Pruebas** | 237 unitarios · 114 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        114/114
```

### 321.ª tanda — Escenas de los Capítulos 12 a 16 del juego base

| Cambio | Detalle | Archivos |
|---|---|---|
| **12** | El reencuentro: secuencial, incursión de la Aparición Plañidera y apariciones | `scenes` |
| **13** | Una verdad incómoda: secuencial, Nodo de Niebla activo y apariciones | `scenes` |
| **14** | El paso de Omekka: Tharmagar Leal, runas y enemigos | `scenes` |
| **15** | El principio del fin: Tharmagar, Janina, incursión, runas, 4 pilas y enemigos | `scenes` |
| **16** | La cripta real: Oscuridad de Caza especial cara B y runas | `scenes` |
| **Compañeros** | Soporte para añadir varios compañeros en una escena | `InitTracker` |
| **Enemigos** | Añadido el Verdugo Funesto de escenario | `enemies` |
| **Pruebas** | 237 unitarios · 119 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        119/119
```

### 322.ª tanda — Preguntas del Rey Redivivo con Sí/No

| Cambio | Detalle | Archivos |
|---|---|---|
| **Consecuencias** | Las tres preguntas del Encuentro Final usan Sí y No en vez de Aceptar/Cancelar | `InitTracker` |
| **Pruebas** | 237 unitarios · 119 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        119/119
```

### 323.ª tanda — Héroe de Dárem del Dúo Dinámico

| Cambio | Detalle | Archivos |
|---|---|---|
| **Dúo Dinámico** | Al responder Sí, permite elegir un Héroe de Dárem | `InitTracker` |
| **Asignación** | El compañero se añade al héroe con rol Líder (o Guardián en Despertar) | `InitTracker` |
| **Sin líder** | Se avisa si no existe un héroe con ese rol | `InitTracker` |
| **Pruebas** | 237 unitarios · 119 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        119/119
```

### 324.ª tanda — Escenas de los Capítulos 17 y 18 del juego base

| Cambio | Detalle | Archivos |
|---|---|---|
| **17** | El Héroe caído: incursión del Vástago, 3 pilas (1 activa) y campeones | `scenes` |
| **18** | El final de todo: 2 runas por color, 4 pilas sin activar y el Encuentro Final con sus mecánicas iniciales | `scenes`, `InitTracker` |
| **Pruebas** | 237 unitarios · 121 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        121/121
```

### 325.ª tanda — Versión correcta de Tharmagar en escenas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Leal/Resentido** | Si la escena pide una versión y está la otra, se elimina automáticamente | `InitTracker` |
| **Héroe** | La sustitución conserva el héroe asociado cuando ya estaba alguna versión | `InitTracker` |
| **Pruebas** | 237 unitarios · 122 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        122/122
```

### 326.ª tanda — Correcciones del Capítulo 09 del juego base

| Cambio | Detalle | Archivos |
|---|---|---|
| **Defensa** | La Defensa de la Aldea lleva 2 fichas de tiempo | `scenes` |
| **Bolsa** | Los Puntos de Aparición consumen fichas de la bolsa restante, sin reiniciar ni ampliar el máximo | `GameContext`, `InitTracker` |
| **Pruebas** | 237 unitarios · 122 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        122/122
```

### 327.ª tanda — Enemigos previos en capítulos secuenciales

| Cambio | Detalle | Archivos |
|---|---|---|
| **11, 12 y 13** | Eliminan todos los enemigos antes de colocar los nuevos, manteniendo las runas del track | `scenes`, `InitTracker` |
| **Pruebas** | 237 unitarios · 122 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        122/122
```

### 328.ª tanda — Tharmagar y Janina solo cuando el capítulo lo indica

| Cambio | Detalle | Archivos |
|---|---|---|
| **Compañeros especiales** | Tharmagar (Leal/Resentido) y Janina (normal/desarmada) se eliminan si la escena no los pide | `InitTracker` |
| **Compatibilidad** | Se conservan otros compañeros y mascotas | `InitTracker` |
| **Sustitución** | Si el capítulo pide una versión, se elimina la otra | `InitTracker` |
| **Pruebas** | 237 unitarios · 123 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        123/123
```

### 329.ª tanda — Grupos de reinicio de partida

| Cambio | Detalle | Archivos |
|---|---|---|
| **Compañeros** | Nuevo grupo para restablecer vida y estados de compañeros y mascotas | `RestartGameDialog`, `InitTracker` |
| **Seguidores** | Nuevo grupo para restablecer vida y estados de seguidores | `RestartGameDialog`, `InitTracker` |
| **Aldeanos** | Nuevo grupo para limpiar aldeanos y contador de rescatados | `RestartGameDialog`, `InitTracker` |
| **Eventos** | Nuevo grupo para sorpresas, mazos de escenario, cañones terribles y Visión Clara | `RestartGameDialog`, `InitTracker` |
| **Pruebas** | 237 unitarios · 124 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        124/124
```

### 330.ª tanda — Escenas de La Ruina de Luccanor

| Cambio | Detalle | Archivos |
|---|---|---|
| **Visibilidad** | Las escenas de Luccanor solo aparecen si su expansión está activa | `TopMenu` |
| **Orden** | Se insertan entre los capítulos 03 y 04 del juego base | `scenes` |
| **Capítulos** | Caos en el Muelle, La bienvenida, La ruina de Luccanor, Suelo Roto y De Vuelta a la Cubierta | `scenes` |
| **Secuencial 02** | Conserva las runas y reinicia el resto del tablero | `InitTracker` |
| **02c** | Avanza al siguiente Héroe, pregunta por Ruido, añade al Comandante con PC 1 y su activación extra | `InitTracker` |
| **Pruebas** | 237 unitarios · 128 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        128/128
```

### 331.ª tanda — Escenas de El Mundo Sombrío

| Cambio | Detalle | Archivos |
|---|---|---|
| **Visibilidad** | Las escenas solo aparecen si la expansión El Mundo Sombrío está activa | `TopMenu` |
| **Orden** | Se insertan entre los capítulos 09 y 10 del juego base | `scenes` |
| **Ocuridad Eterna** | Aviso persistente sobre el track y toggle en Eventos | `GameContext`, `TopMenu`, `InitTracker` |
| **Ataque** | Los enemigos invocados con el aviso activo muestran su ataque original/+2 | `InitTracker`, `ModalEnemyCard` |
| **Escenas** | Salto hacia las sombras, Un Gran Paso para La Humanidad y Ecos de Recuerdo | `scenes` |
| **Pruebas** | 237 unitarios · 132 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        132/132
```

### 332.ª tanda — Agrupación visual de escenas por juego y expansión

| Cambio | Detalle | Archivos |
|---|---|---|
| **Grupos** | Las escenas se agrupan por juego/expansión y mantienen el orden cronológico | `TopMenu` |
| **Colores** | Juego base ámbar, Despertar cian, Luccanor violeta, Mundo Sombrío rosa y expansiones futuras con color automático | `TopMenu` |
| **Visualización** | Secciones plegables, dos columnas y descripciones de dos líneas | `TopMenu` |
| **Futuras** | Cualquier expansión nueva se agrupa y colorea automáticamente | `TopMenu` |
| **Pruebas** | 237 unitarios · 133 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        133/133
```

### 333.ª tanda — Fondos de cartas de ataque especiales

| Cambio | Detalle | Archivos |
|---|---|---|
| **Fondos** | Comandantes, Señores Supremos, Jefes y Héroes Caídos usan fondos de carta con textura | assets |
| **Comandante** | Fondo ocre. | `CommanderCard` |
| **Señor Supremo** | Fondo violeta. | `CommanderCard` |
| **Jefe** | Fondo morado. | `CommanderCard` |
| **Héroe Caído** | Fondo verde azulado. | `CommanderCard` |
| **Pruebas** | 237 unitarios · 133 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        133/133
```

### 334.ª tanda — Cubos de trauma y maldición de Wermunggdir

| Cambio | Detalle | Archivos |
|---|---|---|
| **Invocación** | Wermunggdir pregunta por cubos de trauma y maldición al invocarse | `InitTracker` |
| **Vida** | +10 por cubo de trauma y +2 por cubo de maldición | `InitTracker` |
| **Pruebas** | 237 unitarios · 134 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        134/134
```

### 335.ª tanda — Piel Gruesa como inmunidad de Wermunggdir

| Cambio | Detalle | Archivos |
|---|---|---|
| **Datos** | PIEL GRUESA pasa de capacidad a inmunidad | `enemies` |
| **Token** | Nuevo token circular ocre con escudo y capas de piel | assets |
| **Etiquetas** | Nombre y descripción en español e inglés | i18n |
| **Pruebas** | 237 unitarios · 134 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        134/134
```

### 336.ª tanda — Menú de escenas compacto y secuencial

| Cambio | Detalle | Archivos |
|---|---|---|
| **Tarjetas** | Solo título, sin descripción; toda la tarjeta es el botón | `TopMenu` |
| **Secuencia** | Números de capítulo, rangos por sección y línea de secuencia | `TopMenu` |
| **Espacio** | Filas compactas en dos o tres columnas | `TopMenu` |
| **Grupos** | Colores por juego/expansión, cabeceras plegables y rangos | `TopMenu` |
| **Pruebas** | 237 unitarios · 134 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        134/134
```

### 337.ª tanda — Alto de carta para ataques especiales

| Cambio | Detalle | Archivos |
|---|---|---|
| **Formato** | Las cartas de ataque especiales usan la proporción vertical del fondo (756 × 1087) | `CommanderCard` |
| **Reverso** | La carta boca abajo mantiene el mismo alto | `CommanderCard` |
| **Pruebas** | 237 unitarios · 134 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        134/134
```

### 338.ª tanda — Escenas de Desierto Avernal

| Cambio | Detalle | Archivos |
|---|---|---|
| **Visibilidad** | Escenas solo con la expansión Desierto Avernal activa | `scenes` |
| **Orden** | Se añaden después del final del juego base | `scenes` |
| **Runas** | Asalto de Wermunggdir cara A en los capítulos 01, 02 y 03 | `scenes` |
| **Eventos** | Senda Norte (A), Senda Sur (B) y Senda Sur (C) | `scenes` |
| **3b** | Limpia enemigos y cartas, recupera héroes, mascotas y compañeros y añade a Wermunggdir al final | `scenes`, `InitTracker` |
| **Color** | Grupo propio naranja para Desierto Avernal | `TopMenu` |
| **Pruebas** | 237 unitarios · 137 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        137/137
```

### 339.ª tanda — Pasiva Monstruo Huésped

| Cambio | Detalle | Archivos |
|---|---|---|
| **Menú** | Monstruo Huésped disponible en Eventos y mecánicas especiales | `TopMenu` |
| **Aviso** | Aviso persistente sobre el track con el texto completo de la mecánica | `InitTracker` |
| **Robo** | 1 runa para enemigos normales y 2 para `size: "grande"` | `InitEnemiesContext` |
| **Pruebas** | 237 unitarios · 138 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        138/138
```

### 340.ª tanda — Contenedor del track para pilas de 4 y 5 cartas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Altura** | El tablero cuenta los enemigos normales al calcular la altura de los slots | `InitTracker` |
| **Margen** | Espacio adicional por cada carta a partir de la cuarta | `trackLayout` |
| **Vista lista** | También amplía los slots compactos con pilas grandes | `trackLayout` |
| **Pruebas** | 237 unitarios · 139 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        139/139
```

### 341.ª tanda — Mapa secuencial de escenas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Filas** | Seis escenas por fila en pantallas grandes | `TopMenu` |
| **Secuencia** | Flechas entre escenas y flecha de continuación al final de cada fila | `TopMenu` |
| **Mapa** | Las escenas se leen como un recorrido continuo dentro de cada grupo | `TopMenu` |
| **Pruebas** | 237 unitarios · 139 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        139/139
```

### 342.ª tanda — Opciones de reinicio agrupadas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Grupo de héroes** | Héroes, compañeros, mascotas y seguidores en una sola opción | `RestartGameDialog`, `InitTracker` |
| **Enemigos** | Nueva opción para reiniciar enemigos, activada por defecto | `RestartGameDialog`, `InitTracker` |
| **Eventos** | Eventos, mazos especiales y aldeanos en una sola opción | `RestartGameDialog`, `InitTracker` |
| **Pruebas** | 237 unitarios · 140 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        140/140
```

### 343.ª tanda — Zona de riesgo del menú Escenario

| Cambio | Detalle | Archivos |
|---|---|---|
| **Zona de riesgo** | Añadida al final del menú Escenario | `TopMenu` |
| **Reinicio** | Quita el monstruo seleccionado y las cartas de incursión y defensa | `TopMenu` |
| **Confirmación** | La acción pide confirmación antes de borrar | `TopMenu` |
| **Pruebas** | 237 unitarios · 141 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        141/141
```

### 344.ª tanda — Cubos de trauma y maldición de Aral’hezec

| Cambio | Detalle | Archivos |
|---|---|---|
| **Invocación** | Aral’hezec pregunta por cubos de trauma y maldición | `InitTracker` |
| **Vida** | +5 por cubo de trauma y +1 por cubo de maldición | `InitTracker` |
| **Pruebas** | 237 unitarios · 142 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        142/142
```

### 345.ª tanda — Escenas de El Ascenso del Dragón No Muerto

| Cambio | Detalle | Archivos |
|---|---|---|
| **Visibilidad** | Escenas solo con la expansión activa, tras Desierto Avernal | `scenes` |
| **Monstruo Huésped** | Se activa en los capítulos 01, 02 y 03; sigue activo en 01b | `scenes`, `InitTracker` |
| **Enemigos** | Granjeros Corruptos, Abominaciones, Carne Podrida, Caballeros Sombríos y Sectarios | `scenes` |
| **3b** | Limpia enemigos y cartas, desactiva Monstruo Huésped, recupera al grupo y añade a Aral’hezec al final | `scenes`, `InitTracker` |
| **Color** | Grupo propio esmeralda | `TopMenu` |
| **Pruebas** | 237 unitarios · 145 E2E | tests |

**Medición**

```text
Unit       237 tests
E2E        145/145
```

### 346.ª tanda — Ataques encadenados de Aral’hezec

| Cambio | Detalle | Archivos |
|---|---|---|
| **Cartas** | Las cartas de Aral que ejecutan todos los ataques muestran los tres ataques debajo | `CommanderCardModal` |
| **Cálculo** | X se calcula con las runas del color de la carta | `aralAttacks` |
| **Ataques** | Aliento de Dragón, Golpe de Alas y Golpe de Cola con su valor calculado | `CommanderCardModal` |
| **Pruebas** | 241 unitarios · 145 E2E | tests |

**Medición**

```text
Unit       241 tests
E2E        145/145
```

### 347.ª tanda — Favicon personalizado

| Cambio | Detalle | Archivos |
|---|---|---|
| **Icono** | Ojo de dragón dorado sobre rombo rúnico y fondo oscuro | `public/favicon.svg`, PNG e ICO |
| **Navegador** | SVG para navegadores modernos y PNG/ICO como respaldo | `index.html` |
| **PWA** | Iconos y colores actualizados en el manifiesto | `site.webmanifest` |
| **Pruebas** | 241 unitarios · 145 E2E | tests |

**Medición**

```text
Unit       241 tests
E2E        145/145
```

### 348.ª tanda — Altura independiente y medida de las pilas del track

| Cambio | Detalle | Archivos |
|---|---|---|
| **Medición** | Cada slot mide la extensión real de sus pilas superior e inferior | `TrackSlot` |
| **Centro** | La línea central se desplaza según el espacio necesario arriba y abajo | `InitTracker`, `TrackSlot` |
| **Responsive** | Se recalcula al añadir cartas, cambiar densidad u overlap y en la vista simplificada | `TrackSlot` |
| **Estabilidad** | Se evita el bucle de medición y se conserva un margen mínimo | `InitTracker` |
| **Pruebas** | 241 unitarios · 145 E2E | tests |

**Medición**

```text
Unit       241 tests
E2E        145/145
```

### 349.ª tanda — Escenas agrupadas por expansión

| Cambio | Detalle | Archivos |
|---|---|---|
| **Contenedores** | Cada juego/expansión tiene su propio contenedor plegable | `TopMenu` |
| **Imágenes** | Cabecera con la imagen de la expansión y su nombre | `TopMenu` |
| **Títulos** | Al desplegar se muestran en orden, con título completo y tipografía más legible | `TopMenu` |
| **Inicial** | Todos los grupos empiezan cerrados para reducir la información de golpe | `TopMenu` |
| **Pruebas** | 241 unitarios · 145 E2E | tests |

**Medición**

```text
Unit       241 tests
E2E        145/145
```

### 350.ª tanda — Agrupación de escenas para todas las campañas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Despertar** | También se agrupa en su propio contenedor plegable | `TopMenu` |
| **Futuras** | Cualquier escena nueva con `expansionId` se agrupa automáticamente | `TopMenu` |
| **Pruebas** | 241 unitarios · 146 E2E | tests |

**Medición**

```text
Unit       241 tests
E2E        146/146
```

### 351.ª tanda — Imagen del jefe ajustada al marco

| Cambio | Detalle | Archivos |
|---|---|---|
| **Imagen** | El retrato del jefe usa `object-contain` y conserva su proporción | `BossBanner` |
| **Marco** | La altura se mantiene y el ancho se adapta al de la imagen | `BossBanner` |
| **Pruebas** | 241 unitarios · 146 E2E | tests |

**Medición**

```text
Unit       241 tests
E2E        146/146
```

### 352.ª tanda — Avisos unificados encima del track

| Cambio | Detalle | Archivos |
|---|---|---|
| **Pila común** | Todos los avisos persistentes se apilan en el mismo lugar sobre el track | `InitTracker` |
| **Avisos** | Monstruo Huésped, Acecho, Invadidos, Visión Clara, Ocuridad Eterna y Nieblas usan el mismo componente | `InitTracker` |
| **Visibilidad** | La pila queda dentro del área del track, por debajo de los menús superiores | `InitTracker` |
| **Pruebas** | 241 unitarios · 147 E2E | tests |

**Medición**

```text
Unit       241 tests
E2E        147/147
```

### 353.ª tanda — Vista de contenido de otras campañas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Despertar** | Se muestran sus cartas y escenas al previsualizar desde el juego base | `TopMenu` |
| **Juego base** | También se muestra al previsualizar desde Despertar | `TopMenu` |
| **Escenas** | Los contenedores de ambas campañas aparecen durante la previsualización | `TopMenu` |
| **Escenario** | Los monstruos de escenario de ambas campañas quedan disponibles | `TopMenu` |
| **Pruebas** | 241 unitarios · 148 E2E | tests |

**Medición**

```text
Unit       241 tests
E2E        148/148
```

### 354.ª tanda — Estilo unificado en el menú de Runas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Runas de Despertar** | Usan la misma superficie, borde y jerarquía que las del juego base | `TopMenu` |
| **Iconos** | Cada carta muestra el icono `GiRuneStone` como las runas base | `TopMenu` |
| **Incursiones** | Las cartas de incursión de Despertar usan el mismo panel y botones | `TopMenu` |
| **Acciones** | Botones principales verdes y secundarios azules, iguales en ambas campañas | `TopMenu` |
| **Pruebas** | 241 unitarios · 148 E2E | tests |

**Medición**

```text
Unit       241 tests
E2E        148/148
```

### 355.ª tanda — Mecánicas limitadas a su campaña

| Cambio | Detalle | Archivos |
|---|---|---|
| **Ocuridad Eterna** | Solo aparece en el juego base y en su previsualización | `TopMenu`, `InitTracker` |
| **Avisos** | Monstruo Huésped, Acecho, Invadidos y Nieblas no se muestran en Despertar | `InitTracker` |
| **Visión Clara** | Solo se muestra en Despertar y su previsualización | `InitTracker` |
| **Pruebas** | 241 unitarios · 150 E2E | tests |

**Medición**

```text
Unit       241 tests
E2E        150/150
```

### 356.ª tanda — Imagen del contenedor de Despertar

| Cambio | Detalle | Archivos |
|---|---|---|
| **Imagen** | El contenedor de escenas de Despertar usa la imagen de su caja | `TopMenu` |
| **Pruebas** | 241 unitarios · 150 E2E | tests |

**Medición**

```text
Unit       241 tests
E2E        150/150
```

### 357.ª tanda — Tutorial completo y gráfico

| Cambio | Detalle | Archivos |
|---|---|---|
| **Manual** | Guía completa para nuevos usuarios con flujo, menús, turnos, guardado y solución de problemas | `docs/TUTORIAL.md` |
| **Capturas** | Nueve capturas reales de inicio, configuración, selección, tablero, escenas, runas, guardados, enemigos y héroe | `docs/tutorial/assets` |
| **Diagramas** | Mapas Mermaid del onboarding y del bucle de turno | `docs/TUTORIAL.md` |
| **Ayuda visual** | Tabla de figuras, anotaciones recomendadas y leyenda de iconos | `docs/TUTORIAL.md` |
| **Pruebas** | 241 unitarios · 150 E2E | tests |

**Medición**

```text
Unit       241 tests
E2E        150/150
```

### 358.ª tanda — Tutorial completo en inglés

| Cambio | Detalle | Archivos |
|---|---|---|
| **Manual** | Traducción completa del tutorial al inglés | `docs/TUTORIAL.en.md` |
| **Capturas** | Nueve capturas nuevas con la interfaz en inglés | `docs/tutorial/assets/en` |
| **Diagramas** | Flujo de inicio, bucle de turno y tablas de referencia | `docs/TUTORIAL.en.md` |
| **Navegación** | Enlaces cruzados español/inglés y acceso desde el README | `docs/TUTORIAL.md`, `README.md` |
| **Pruebas** | 241 unitarios · 150 E2E | tests |

**Medición**

```text
Unit       241 tests
E2E        150/150
```

### 359.ª tanda — Tutorial completo integrado en la web

| Cambio | Detalle | Archivos |
|---|---|---|
| **Ruta /tutorial** | Renderiza el manual completo en español o inglés | `Tutorial` |
| **Markdown** | El contenido se carga desde los manuales y se transforma con tablas, listas, avisos e imágenes | `Tutorial` |
| **Diagramas** | Los diagramas Mermaid se renderizan dentro de la página | `Tutorial` |
| **Navegación** | Índice lateral, selector ES/EN, impresión/PDF y vuelta al inicio | `Tutorial` |
| **Capturas** | Las imágenes se sirven desde `public/tutorial` | `public` |
| **Pruebas** | 241 unitarios · 151 E2E | tests |

**Medición**

```text
Unit       241 tests
E2E        151/151
```

### 360.ª tanda — Mazos de Despertar en una fila

| Cambio | Detalle | Archivos |
|---|---|---|
| **Eventos** | Los cuatro mazos de Despertar usan una rejilla adaptativa | `TopMenu` |
| **Ancho mínimo** | Cada tarjeta reserva 15rem; caben cuatro en línea cuando el panel lo permite | `TopMenu` |
| **Responsive** | En anchos menores pasan a tres, dos o una columna sin desbordarse | `TopMenu` |
| **Pruebas** | 241 unitarios · 152 E2E | tests |

**Medición**

```text
Unit       241 tests
E2E        152/152
```

### 361.ª tanda — Compendio de palabras clave

| Cambio | Detalle | Archivos |
|---|---|---|
| **Compendio** | 187 términos del glosario bilingüe con búsqueda por nombre, alias y descripción | `compendium`, `CompendiumPanel` |
| **Filtros** | Categorías de reglas, combate, movimiento, condiciones, recursos, turno y campaña | `CompendiumPanel` |
| **Iconos** | Iconos existentes de estados y recursos, con icono de categoría como respaldo | `compendium` |
| **Accesibilidad** | Combobox, navegación con teclado, `aria-live`, foco y cierre con Escape | `CompendiumPanel` |
| **Integración** | Botón en la barra superior sin cambiar la URL y cierre con retorno de foco | `TopMenu` |
| **Pruebas** | 246 unitarios · 154 E2E | tests |

**Medición**

```text
Unit       246 tests
E2E        154/154
```

### 362.ª tanda — Anillos de enemigos grandes

| Cambio | Detalle | Archivos |
|---|---|---|
| **Tamaño** | Los enemigos grandes conservan `size: "grande"` al colocarse y al guardarse | `InitTracker`, `enemies` |
| **Detección** | Los guardados antiguos reconocen el tamaño por el catálogo | `enemies`, `EnemyRingControl` |
| **Anillos** | La ficha muestra solo los cuatro anillos grandes y no los pequeños | `EnemyRingControl` |
| **Intercambio** | Solo permite intercambiar con enemigos del mismo tamaño | `EnemyRingControl` |
| **Invocaciones** | El Monstruo Huésped también reconoce los grandes antiguos | `InitEnemiesContext` |
| **Pruebas** | 248 unitarios · 155 E2E | tests |

**Medición**

```text
Unit       248 tests
E2E        155/155
```

### 363.ª tanda — Corrección de la carta «La Oscuridad se Extiende»

| Cambio | Detalle | Archivos |
|---|---|---|
| **Texto** | La activación de condiciones se atribuye al Rey Avivado, no al Cosechador de Almas | `es.json` |
| **Inglés** | La misma corrección en la versión inglesa | `en.json` |
| **Pruebas** | 249 unitarios · 155 E2E | tests |

**Medición**

```text
Unit       249 tests
E2E        155/155
```

### 364.ª tanda — Vida del Rey Avivado

| Cambio | Detalle | Archivos |
|---|---|---|
| **Vida** | La ficha del Rey Avivado pasa de 40 a 80 puntos de Vida | `enemies.js` |
| **Pruebas** | 250 unitarios · 155 E2E | tests |

**Medición**

```text
Unit       250 tests
E2E        155/155
```

### 365.ª tanda — Apocalipsis activo y enemigos alternativos

| Cambio | Detalle | Archivos |
|---|---|---|
| **Campaña** | Apocalipsis queda desbloqueada y su expansión principal activa | `expansions`, `boxes.test` |
| **Enemigos** | Se incorporan los cinco tipos de Apocalipsis con sus variantes estándar y alternativa | `enemies` |
| **Nombres** | Las variantes alternativas usan su propio nombre en español: Absorbejuicios, Vengador Encadenado, Llamaguerra Caído, Campeón Caído y Miedo Devorador | `enemies`, i18n |
| **Colores** | Se reconocen las capacidades numéricas `CONTRAATAQUE`, `EMBATE` y `HENDEDURA`, además de las existentes | `enemyVisuals` |
| **Pruebas** | 254 unitarios · 156 E2E | tests |

**Medición**

```text
Unit       254 tests
E2E        156/156
```

### 366.ª tanda — Campañas limitadas a expansiones activas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Desbloqueo** | Una campaña solo se puede seleccionar si su expansión está activa en Configuración | `boxes`, `ExpansionContext`, `Tracker` |
| **Cambio de configuración** | Si se desactiva la expansión de la campaña actual, se vuelve a una campaña disponible | `ExpansionContext` |
| **Previsualización** | Solo se ofrece contenido de campañas activas | `ExpansionContext` |
| **Pruebas** | 255 unitarios · 157 E2E | tests |

**Medición**

```text
Unit       255 tests
E2E        157/157
```

### 367.ª tanda — Campamento ampliado

| Cambio | Detalle | Archivos |
|---|---|---|
| **Nombre del grupo** | Editable en la selección de héroes y en el campamento | `Tracker`, `CampDialog` |
| **Efectos de héroe** | Consecuencias y estados visibles y editables por héroe | `CampDialog`, `heroExtras` |
| **Entradas manuales** | Se pueden escribir consecuencias y estados propios | `CampDialog`, `heroExtras` |
| **Medidor de runas** | Cinco recuadros con runas en el medidor y fichas extraídas/totales | `CampDialog` |
| **Campañas** | Los efectos se filtran por campaña y los seguidores solo aparecen en Despertar/Apocalipsis | `CampDialog` |
| **Pruebas** | 256 unitarios · 160 E2E | tests |

**Medición**

```text
Unit       256 tests
E2E        160/160
```

### 368.ª tanda — Nueva vista previa para enlaces

| Cambio | Detalle | Archivos |
|---|---|---|
| **Imagen social** | Nueva tarjeta 1200×630 con el estilo oscuro/esmeralda de la app, tablero, runas y retratos | `public/social-preview.jpg` |
| **Open Graph** | Título, descripción, URL canónica, dimensiones, tipo y texto alternativo | `index.html` |
| **Twitter/X** | Tarjeta `summary_large_image` con imagen y textos propios | `index.html` |
| **Compatibilidad** | URL absoluta de producción para que los rastreadores resuelvan la imagen | `index.html` |
| **Pruebas** | 258 unitarios · 161 E2E | tests |

**Medición**

```text
Unit       258 tests
E2E        161/161
Imagen     1200×630 · JPEG · 115 KB
```

### 369.ª tanda — Campamento con registro de historia

| Cambio | Detalle | Archivos |
|---|---|---|
| **Orden del campamento** | Nombre del grupo centrado; fila de historia, medidor de runas y seguidores; efectos del héroe; objetos al final | `CampDialog` |
| **Seguimiento de Historia** | Logo de la campaña activa y subtítulo del registro de historia | `CampDialog` |
| **Seguidores Reclutados** | Solo aparece en campañas con seguidores disponibles y conserva su retirada | `CampDialog`, `followers` |
| **Ruta del Legado** | Perseverancia, Desastre, Tragedia y Heroísmo con tres niveles seleccionables | `CampDialog`, `campRecord` |
| **Héroe de Darem** | Rasgos Héroe Popular, Redentor, Caballero de Amira y Vehemente; los dos orígenes son excluyentes | `CampDialog`, `campRecord` |
| **Repercusiones** | Cuatro actos con icono extraído de la referencia, líneas libres y límite de 8 por acto | `CampDialog`, `campRecord`, `assets/apocalypse` |
| **Pruebas** | 264 unitarios · 166 E2E | tests |

**Medición**

```text
Unit       264 tests
E2E        166/166
```

### 370.ª tanda — Cartas compartidas con Apocalipsis

| Cambio | Detalle | Archivos |
|---|---|---|
| **Oscuridad de Caza** | Apocalipsis muestra la carta base de runa sin abrir el resto del contenido de Core | `TopMenu` |
| **Nodos de Oscuridad** | Apocalipsis muestra el panel de nodos del Despertar sin activar fichas de generación ni cañones mágicos | `TopMenu` |
| **Incursión Atroz** | Apocalipsis muestra únicamente esta incursión del Despertar, no Incansable ni Naval | `TopMenu` |
| **Pruebas** | 264 unitarios · 167 E2E | tests |

**Medición**

```text
Unit       264 tests
E2E        167/167
```

### 371.ª tanda — Nueva portada y accesos en fila

| Cambio | Detalle | Archivos |
|---|---|---|
| **Título** | “Drunagor” en una línea y “Control de Turnos” debajo, con degradado esmeralda y sin el rótulo verde repetido | `HomeMenu`, i18n |
| **Texto** | La portada menciona “mecánicas especiales” en lugar de “niebla”, en español e inglés | i18n |
| **Accesos** | Configurar, Partidas y Tutorial comparten una sola fila; las pistas se ocultan en móvil para no romper la línea | `HomeMenu` |
| **Capturas** | Portadas ES/EN del tutorial actualizadas en documentación y web | `docs/tutorial/assets`, `public/tutorial/assets` |
| **Pruebas** | 264 unitarios · 168 E2E | tests |

**Medición**

```text
Unit       264 tests
E2E        168/168
```

### 372.ª tanda — Ruta del Legado en 2×2 y seguidores en Apocalipsis

- **Ruta del Legado**: Perseverancia, Desastre, Tragedia y Heroísmo pasan de cuatro filas a una rejilla de 2 columnas × 2 filas; cada camino conserva sus tres círculos y su contador.
- **Seguidores Reclutados**: Apocalipsis muestra siempre el bloque, aunque todavía no haya seguidores guardados, para poder incorporarlos cuando estén disponibles. Despertar mantiene sus seguidores y el juego base sigue sin el bloque.
- **Pruebas**: 264 unitarios · 168 E2E.

### 373.ª tanda — Guardado del campamento y manual al día

| Cambio | Detalle | Archivos |
|---|---|---|
| **Seguidores en el guardado** | `campFollowers` entra en las claves del juego y del track, viaja en la partida completa y se restaura al cargar; el alcance de configuración sigue sin incluir el roster | `storage`, `campFollowers`, `guardados.spec` |
| **Validación** | El snapshot comprueba que cada seguidor tenga `id`; `campRecord` se normaliza y `groupName` se recorta al importar | `storage`, `configValidation` |
| **Reinicio** | Reiniciar la configuración también vacía los seguidores del campamento | `Tracker` |
| **Tutorial** | Guardados y campamento explican roster, registro, 2×2 y seguidores de Apocalipsis; nueva captura del campamento en ES/EN | `TUTORIAL.md`, `TUTORIAL.en.md`, assets |
| **README** | Portada, cartas compartidas de Apocalipsis, guardado completo y roadmap actualizados | `README.md` |
| **Pruebas** | 268 unitarios · 169 E2E | tests |

**Medición**

```text
Unit       268 tests
E2E        169/169
```

### 374.ª tanda — Oscuridad Inquieta en el menú de runas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Nombre** | «Añadir Runas en Masa» pasa a llamarse «Oscuridad Inquieta» («Stirring Darkness» en inglés), con la aclaración «Añade X runas de cada color» | `TopMenu`, `i18n` |
| **Opciones** | La acción admite de 1 a 6 runas de cada color; si la bolsa no tiene suficientes fichas de un color, añade las disponibles | `GameContext`, `TopMenu` |
| **Accesibilidad** | Cada botón expone un nombre accesible del tipo «Añadir N runas de cada color» | `TopMenu` |
| **Tutorial** | Sección de runas y capturas ES/EN actualizadas con el nuevo nombre, la aclaración y los seis botones | `TUTORIAL.md`, `TUTORIAL.en.md`, assets |
| **Pruebas** | Nueva prueba E2E de nombre, aclaración, botones +1 a +6 y alta de 30 fichas | `runas-escenario.spec.js` |

**Medición**

```text
Unit       268 tests
E2E        170/170
```

### 375.ª tanda — Seguidores de Apocalipsis

| Cambio | Detalle | Archivos |
|---|---|---|
| **Roster** | Se añaden los seis seguidores de Apocalipsis con sus estadísticas, perfiles y capacidades; Robin Rising conserva Herido/Sano y el resto usa un perfil único | `followers` |
| **Imágenes** | Los PNG originales se convierten a WebP 880×1200 y se eliminan los originales pesados | assets |
| **Localización** | Nombres, epítetos, perfiles y capacidades tienen versión inglesa; se añaden las cuatro capacidades nuevas y se traducen las seis existentes | `followers`, `followerAbilities`, `i18n` |
| **Filtro por campaña** | El roster se limita a la campaña activa y la vista previa permite consultar los dos grupos; Apocalipsis ya muestra su sección de seguidores | `CompanionPicker` |
| **Fichas** | Tarjetas, ficha ampliada, selección de escena y campamento usan los nombres y perfiles localizados | `FollowerCard`, `FollowerModal`, `TopMenu`, `CampDialog` |
| **Pruebas** | Pruebas unitarias de catálogo/filtros y E2E de alta, ficha, capacidades y los dos perfiles de Robin | `followers.test`, `seguidores-apocalipsis.spec` |
| **Documentación** | Tutorial ES/EN y README describen el roster por campaña y los perfiles | `TUTORIAL*`, `README` |

**Medición**

```text
Unit       273 tests
E2E        172/172
```

### 376.ª tanda — Traducciones del menú de compañeros

| Cambio | Detalle | Archivos |
|---|---|---|
| **Secciones** | `Pets`, `Companions` y `Daren Heroes` sustituyen a los rótulos en español; también se traducen los subtítulos de tipo | `CompanionPicker`, `i18n` |
| **Datos** | Nombres, alias y subtipos de las 23 criaturas tienen versión inglesa (p. ej. `Captain Conner`, `the dragon hatchling`, `Dragon`) | `companions` |
| **Avisos** | Se traducen estados vacíos, “In play”, reset, confirmación y el recordatorio “Saved with the game” | `CompanionPicker`, `i18n` |
| **Fichas** | La ficha ampliada usa nombre, alias y subtipo localizados | `ModalCompanionCard` |
| **Pruebas** | Prueba unitaria de localización y E2E del menú completo en inglés, sin cadenas en español | `companions.test`, `companeros.spec` |
| **Documentación** | Tutorial ES/EN y README indican que el menú y las fichas están traducidos | `TUTORIAL*`, `README` |

**Medición**

```text
Unit       274 tests
E2E        173/173
```

### 377.ª tanda — Acompañantes

| Cambio | Detalle | Archivos |
|---|---|---|
| **Roster** | Se añaden Surcadora Avernal, Condotierro Umbraliano, Christi & Jeffrey y Carroñero como acompañantes de Apocalipsis, con sus estadísticas y capacidades | `followers` |
| **Imágenes** | Los PNG 880×1200 se convierten a WebP y se eliminan los originales | `assets/cohort` |
| **Sección propia** | El menú separa **Acompañantes** de los seguidores, con aviso de que no se conservan entre aventuras | `CompanionPicker`, `i18n` |
| **Persistencia** | Los Cohort no se guardan en `campFollowers`, no se restauran con la partida y se eliminan siempre al reiniciar | `campFollowers`, `InitTracker`, `TopMenu` |
| **Fichas** | Tarjetas y fichas ampliadas muestran el tipo Acompañante y sus capacidades localizadas | `FollowerCard`, `FollowerModal`, `followerAbilities` |
| **Pruebas** | Cobertura unitaria del catálogo y E2E de alta, ausencia en campamento y eliminación al reiniciar | `followers.test`, `campFollowers.test`, `seguidores-apocalipsis.spec` |
| **Documentación** | README y tutorial ES/EN explican la diferencia entre seguidores y Cohort | `README`, `TUTORIAL*` |
| **Traducciones** | La sección se titula **Acompañantes** en español y **Cohort** en inglés; “Música” pasa a **Music** en el menú de juego | `CompanionPicker`, `i18n` |

**Medición**

```text
Unit       276 tests
E2E        176/176
```

### 378.ª tanda — Estados de aliados solo con iconos

| Cambio | Detalle | Archivos |
|---|---|---|
| **Paleta compacta** | Las fichas de mascotas, compañeros y seguidores muestran los estados alterados con icono, contador y botones ±, sin el nombre visible | `AllyStatusGrid` |
| **Accesibilidad** | El nombre queda en `title` y en `aria-label` de los botones, igual que en enemigos y héroes | `AllyStatusGrid` |
| **Compatibilidad** | La rejilla mantiene los iconos de reglas 2.0 para compañeros y el catálogo de aliados | `FollowerModal`, `ModalCompanionCard` |
| **Pruebas** | E2E comprueba icono, botones accesibles y ausencia de texto del estado en la ficha | `seguidores-apocalipsis.spec` |

**Medición**

```text
Unit       276 tests
E2E        176/176
```

### 379.ª tanda — Historia y Diario de Campaña

| Cambio | Detalle | Archivos |
|---|---|---|
| **Menú Historia** | «Campamento» pasa a **Historia**; la vista ampliada se titula **Seguimiento de Historia** y usa el icono de libro | `TopMenu`, `CampDialog`, `i18n` |
| **Cabecera sin redundancia** | Se retira el título interno «Seguimiento de Historia» de la tarjeta del logo; queda solo la imagen de la campaña | `CampDialog` |
| **Diario de Campaña** | La ficha del héroe se divide tras la vida: todo lo inferior se agrupa bajo **Diario de Campaña**, con fondo verde diferenciado, sin tocar la zona superior | `ModalHeroCard`, `i18n` |
| **Pruebas** | E2E comprueba el nuevo nombre del menú/diálogo, la ausencia del título interno y el orden vida → diario | `campamento-*`, `fase-e`, `heroe.spec` |

**Medición**

```text
Unit       276 tests
E2E        178/178
```

### 380.ª tanda — Auras base

| Cambio | Detalle | Archivos |
|---|---|---|
| **20 auras base** | Catálogo bilingüe con grupos de líder privadas, líder de grupo y héroes; capacidad y efecto completos | `src/data/heroes/auras.js`, `index.js` |
| **Una sola aura** | Elegir otra sustituye la anterior; recibir un cubo de Trauma la elimina; la ficha y el guardado la normalizan | `heroExtras`, `heroSanitize`, `ModalHeroCard` |
| **Elegibilidad** | El líder puede elegir las 20; el resto solo las individuales; las de grupo del líder se ven en todas las fichas | `HeroAuraSection`, `auras.js` |
| **Aviso de turno** | El track muestra héroe, aura y capacidad; las de grupo aparecen en el turno de todos los héroes | `AuraNoticeBanner`, `InitTracker` |
| **Pruebas** | Unitarios de catálogo, sustitución y Trauma; E2E de elección, pérdida por Trauma y aviso de grupo | `auras.test`, `heroExtras.test`, `auras.spec` |

**Medición**

```text
Unit       284 tests
E2E        180/180
```

### 381.ª tanda — Consecuencias compartidas

| Cambio | Detalle | Archivos |
|---|---|---|
| **15 Outcomes base** | Catálogo bilingüe con identificadores estables; *Héroe corrupto* marcada como especial | `src/data/heroes/consecuencias.js`, `index.js` |
| **Panel compartido** | Las consecuencias viven en `campRecord`, sin límite y sin duplicados; se editan desde el Seguimiento y desde cualquier Diario | `SharedConsequencesPanel`, `campRecord.js` |
| **Integración** | El Seguimiento muestra el panel junto a los estados del héroe; la ficha lo sitúa después de Auras y antes de Estados | `CampDialog`, `ModalHeroCard` |
| **Guardado** | Entran en el snapshot completo y de track con `trackerData`; no dependen de `heroExtras` | `campRecord`, `storage` |
| **Pruebas** | Unitarios de catálogo y normalización; E2E de panel compartido, inglés, límite y persistencia | `consecuencias.test`, `campRecord.test`, `consecuencias.spec` |

**Medición**

```text
Unit       287 tests
E2E        183/183
```

### 382.ª tanda — Auras y consecuencias solo en el juego base

| Cambio | Detalle | Archivos |
|---|---|---|
| **Filtro por campaña** | `getAurasForCampaign` y `getConsecuenciasForCampaign` devuelven solo los efectos de la campaña activa; hoy únicamente el juego base tiene catálogo | `src/data/heroes/index.js` |
| **Ficha del héroe** | La sección de Auras y el panel de Consecuencias se ocultan fuera del juego base; los estados siguen disponibles | `HeroAuraSection`, `SharedConsequencesPanel`, `ModalHeroCard` |
| **Seguimiento** | Fuera del juego base desaparece el panel compartido y la cabecera pasa a “Efectos del héroe”; los estados ocupan el ancho completo | `CampDialog` |
| **Avisos del track** | El aviso de aura solo se genera si su campaña coincide con la partida | `InitTracker` |
| **Pruebas** | Unitarios de filtrado por campaña; E2E en Despertar y Apocalipsis sin auras, consecuencias ni avisos base | `auras.test`, `consecuencias.test`, `consecuencias.spec`, `campamento-apocalipsis.spec` |

**Medición**

```text
Unit       289 tests
E2E        185/185
```

### 383.ª tanda — Avisos flotantes en la carta del héroe

| Cambio | Detalle | Archivos |
|---|---|---|
| **Tres avisos** | La carta del track muestra iconos flotantes de aura, consecuencias compartidas y estados, cada uno con su contador | `CharacterCard` |
| **Solo si hay contenido** | Cada aviso aparece únicamente cuando su contador es mayor que cero; la carta sin datos queda limpia | `CharacterCard` |
| **Estilo por categoría** | Aura en ámbar, consecuencias en rosa y estados en azul cielo, con fondo oscuro y borde suave acorde al track | `CharacterCard` |
| **Datos compartidos** | El contador de consecuencias se calcula desde `campRecord` y el catálogo de la campaña activa; aura y estados salen de `heroExtras` | `InitTracker`, `TrackSlot` |
| **Compatibilidad** | Los iconos individuales de estados alterados se mantienen arriba a la izquierda; los avisos resumen aura, consecuencias y el panel de estados | `CharacterCard` |
| **Pruebas** | E2E de los tres contadores, carta sin avisos y ocultación de aura/consecuencias fuera del juego base | `hero-badges.spec` |

**Medición**

```text
Unit       289 tests
E2E        188/188
```

### 384.ª tanda — Héroe Corrupto con el nombre del líder

| Cambio | Detalle | Archivos |
|---|---|---|
| **Nombre contextual** | La consecuencia especial se muestra como «Héroe Corrupto - Nombre» usando el héroe que ocupa el rol de Líder | `consecuencias.js`, `heroes/index.js` |
| **Sin líder** | Si no hay ningún héroe con rol de Líder, se mantiene el nombre base «Héroe corrupto» | `getConsecuenciaLabel` |
| **Panel compartido** | El sufijo se aplica en el Seguimiento de Historia y en el Diario de Campaña de todos los héroes | `SharedConsequencesPanel`, `CampDialog`, `ModalHeroCard` |
| **Pruebas** | Unitario del nombre ES/EN con y sin líder; E2E del chip compartido con el líder de la partida | `consecuencias.test`, `consecuencias.spec` |

**Medición**

```text
Unit       290 tests
E2E        188/188
```

### 385.ª tanda — El foco del Seguimiento de Historia no salta al nombre

| Cambio | Detalle | Archivos |
|---|---|---|
| **Causa** | El efecto de apertura dependía de `onClose`; cada cambio de estado del padre creaba una función nueva y volvía a enfocar el nombre del grupo | `CampDialog` |
| **Separación** | El autocampo de apertura se ejecuta solo al abrir; el listener de Escape conserva su propia dependencia | `CampDialog` |
| **Resultado** | Se puede escribir, mover el foco y seleccionar controles sin que vuelva al nombre del grupo | `CampDialog` |
| **Pruebas** | E2E que comprueba el foco inicial, mantiene el foco al alternar un rasgo y no vuelve al nombre al añadir una línea | `campamento-apocalipsis.spec` |

**Medición**

```text
Unit       290 tests
E2E        189/189
```

### 386.ª tanda — Estados base y avisos con listado

| Cambio | Detalle | Archivos |
|---|---|---|
| **Catálogo** | 58 estados base en tres grupos: 9 privados del líder, 14 de grupo y 35 individuales; 41 con capacidad y 17 solo nombre | `estados.js`, `heroes/index.js` |
| **Reglas** | Sin límite ni duplicados; el líder elige todos, el resto solo individuales; los de grupo se ven en todas las fichas | `HeroStatusSection`, `CampDialog`, `ModalHeroCard` |
| **Persistencia** | Los estados viven en `heroExtras.estados`; la fase de campamento los retira con el reinicio de héroe | `heroExtras.js`, `heroSanitize.js` |
| **Avisos** | Los badges de la carta muestran la lista de nombres de auras, consecuencias y estados al enfocar o pasar el cursor | `CharacterCard`, `InitTracker` |
| **Pruebas** | Catálogo, filtrado por rol/campaña, estados sin capacidad, límite ilimitado, fase de campamento y lista de avisos | `estados.test.js`, `estados.spec.js`, `hero-badges.spec.js` |

**Medición**

```text
Unit       296 tests
E2E        193/193
```

### 387.ª tanda — Auras y estados de expansión

| Cambio | Detalle | Archivos |
|---|---|---|
| **Catálogo** | Determinación (Un Mundo Sombrío) y siete estados: Llamas azules, Protección de la Ciudadela, Llave, Maldición, Ruido, Pasaje secreto y Fragmento de llave | `auras.js`, `estados.js` |
| **Filtro** | Las auras y estados se incluyen solo si su `expansionId` está activo; el juego base conserva 20 auras y 58 estados | `heroes/index.js` |
| **UI** | Los selectores separan el contenido base de cada expansión con su nombre; las fichas y el campamento reciben las expansiones activas | `HeroAuraSection`, `HeroStatusSection`, `ModalHeroCard`, `CampDialog` |
| **Avisos** | Los badges y los paneles sobre el track ignoran auras/estados de expansiones no activas | `InitTracker` |
| **Pruebas** | Catálogos, filtros por expansión, agrupación visual y selección persistente | `auras.test.js`, `estados.test.js`, `efectos-expansion.spec.js` |

**Medición**

```text
Unit       297 tests
E2E        195/195
```

### 388.ª tanda — Contenido de Despertar

| Cambio | Detalle | Archivos |
|---|---|---|
| **Consecuencias** | 14 consecuencias compartidas de Despertar, agrupadas por expansión en el selector | `consecuencias.js`, `SharedConsequencesPanel` |
| **Auras** | 32 auras: Hechizo Antiguo para cualquier héroe y todo el grupo, 12 de líder y 19 individuales | `auras.js`, `HeroAuraSection` |
| **Estados** | 33 estados: 25 compartidos del grupo, 3 de líder y 5 individuales | `estados.js`, `HeroStatusSection` |
| **Compartidos** | Panel celeste en el Seguimiento y en cada Diario; se vacía al iniciar la Fase de Campamento | `SharedStatusesPanel`, `campRecord.js`, `InitTracker` |
| **Avisos** | Badges y paneles del track incluyen auras de grupo y estados compartidos, filtrados por expansión activa | `InitTracker`, `CharacterCard` |
| **Pruebas** | Catálogos, agrupación por expansión, persistencia, avisos y limpieza en campamento | `auras.test.js`, `estados.test.js`, `consecuencias.test.js`, `estados-heroe.spec.js`, `consecuencias.spec.js` |

**Medición**

```text
Unit       301 tests
E2E        196/196
```

### 389.ª tanda — Estados repetibles y auras de Apocalipsis

| Cambio | Detalle | Archivos |
|---|---|---|
| **Estados repetibles** | El mismo estado puede anotarse varias veces; se agrupa en una entrada con contador `×N`, también en los compartidos | `HeroStatusSection`, `SharedStatusesPanel`, `heroExtras.js`, `heroSanitize.js`, `campRecord.js` |
| **Persistencia** | El contador sobrevive al guardado/importación y a la normalización | `heroSanitize.js`, `setHeroEstados` |
| **Auras de Apocalipsis** | 13 auras: Justiciar, Agente de la Paz y Steadfast de líder; 10 individuales (Discreto, Serio, Servicial, Herida Grave, Lágrimas Secas, Peso de Culpa, Fuerza Bruta, Como el Agua, Poder Abrumador, Último en Pie) | `auras.js` |
| **Pruebas** | Repetición con contador en ficha y localStorage, auras de Apocalipsis por rol y catálogo | `estados-heroe.spec.js`, `auras.spec.js`, `auras.test.js` |

**Medición**

```text
Unit       302 tests
E2E        198/198
```

### 390.ª tanda — Reinicio de efectos y menú Efectos

| Cambio | Detalle | Archivos |
|---|---|---|
| **Reinicio de partida** | Nueva opción **Auras, consecuencias y estados**, marcada por defecto; limpia efectos de héroe y compartidos del grupo | `RestartGameDialog`, `InitTracker` |
| **Reinicio de héroe** | Limpia auras, estados, estados alterados, trauma y maldición, y también consecuencias/estados compartidos del grupo | `ModalHeroCard`, `heroExtras.js` |
| **Menú Efectos** | Nuevo menú antes de Compendio: tres columnas con activos, detalles, altas/bajas, catálogos y reinicio propio | `EffectsPanel.jsx`, `TopMenu.jsx`, `es.json`, `en.json` |
| **Pruebas** | Reinicio con y sin efectos, reinicio de héroe, alta/baja/reinicio del menú y estados compartidos | `efectos-menu.spec.js`, `heroExtras.test.js` |

**Medición**

```text
Unit       303 tests
E2E        203/203
```

### 391.ª tanda — Filtros de los enemigos aleatorios

| Cambio | Detalle | Archivos |
|---|---|---|
| **Expansiones** | El sorteo usa solo las expansiones marcadas en **Expansiones incluidas**, no todo el catálogo activo | `TopMenu.jsx`, `InitTracker.jsx` |
| **Versiones** | El sorteo respeta **Versiones incluidas** (Estándar, Alternativo, Complejo) | `TopMenu.jsx`, `InitTracker.jsx` |
| **Comandantes** | El comandante aleatorio también se limita a las expansiones incluidas | `InitTracker.jsx` |
| **Pruebas** | Regresión determinista con base desmarcada, solo Estándar y Awakening activo | `aleatorios-filtros.spec.js`, `tablero.spec.js` |

**Medición**

```text
Unit       303 tests
E2E        204/204
```

### 392.ª tanda — Ficha de enemigo con estadísticas laterales

| Cambio | Detalle | Archivos |
|---|---|---|
| **Panel con nombre** | El bloque derecho se titula **Estadísticas** / **Stats** | `ModalEnemyCard.jsx`, `es.json`, `en.json` |
| **Estados laterales** | La paleta de estados se mueve bajo Estadísticas, con `−` a la izquierda y `+` a la derecha | `ModalEnemyCard.jsx` |
| **Columnas adaptativas** | Las fichas se reparten en columnas según el ancho y el panel no supera el alto del retrato | `ModalEnemyCard.jsx`, `estados.spec.js` |
| **Jefes** | La rama de jefe conserva su retrato a sangre y añade el mismo título al panel | `ModalEnemyCard.jsx` |

**Medición**

```text
Unit       303 tests
E2E        205/205
```

### 393.ª tanda — Vida de los comandantes aleatorios

| Cambio | Detalle | Archivos |
|---|---|---|
| **Callback del PC** | El comandante aleatorio recibía el objeto `{pcValue, deck}` como número y calculaba `NaN`; ahora normaliza número/objeto | `InitTracker.jsx` |
| **Vida** | `vida` y `vidaMax` usan el PC confirmado y el número de héroes; si falta el PC se usa 0 en vez de `NaN` | `InitTracker.jsx` |
| **Sin PC** | Los comandantes de la lista sin PC se colocan directamente, igual que en el alta manual | `InitTracker.jsx` |
| **Baraja** | Se conserva la baraja elegida en el modal al colocar las cartas de ataque | `InitTracker.jsx` |
| **Pruebas** | Regresión determinista con `dark_vampire_com`, PC 2 y un héroe: vida 21 | `aleatorios-filtros.spec.js` |

**Medición**

```text
Unit       303 tests
E2E        206/206
```

### 394.ª tanda — DOMPurify actualizado por seguridad

| Cambio | Detalle | Archivos |
|---|---|---|
| **Dependencia** | `mermaid` usa `dompurify`; se actualiza de 3.4.18 a 3.5.1 para cubrir la vulnerabilidad alta de plantillas anidadas | `package-lock.json` |
| **Auditoría** | `npm audit --omit=dev --audit-level=high` vuelve a 0 vulnerabilidades; el workflow de Pages ya no falla en el paso de auditoría | `package-lock.json` |
| **Verificación** | Build, tutorial web y 303 pruebas unitarias correctos | `tutorial-web.spec.js` |

**Medición**

```text
Unit       303 tests
Audit      0 vulnerabilities
```

### 395.ª tanda — Cartas apiladas al frente

| Cambio | Detalle | Archivos |
|---|---|---|
| **Hover** | La carta bajo el ratón recibe `z-index: 80`, por encima de las demás de su columna y de la etiqueta del slot; conserva el aumento de escala existente | `TrackSlot.jsx` |
| **Restauración** | Al salir de la carta o entrar en otra se limpia el estado y cada carta vuelve a su orden normal | `TrackSlot.jsx` |
| **Cobertura** | Dos pruebas E2E: carta tapada pasa al frente y vuelve; el frente se mueve entre cartas | `hover-cartas.spec.js` |

**Medición**

```text
Unit       303 tests
E2E        208 tests
```

### 396.ª tanda — Escenario fuera del listado aleatorio

| Cambio | Detalle | Archivos |
|---|---|---|
| **Filtro** | El pool visible usa `esEnemigoDeEscenario()` antes del `Map` por id; así también desaparecen esbirros/comandantes de escenario y las variantes antiguas con `color:'escenario'` | `TopMenu.jsx` |
| **Duplicados** | Al filtrar antes de deduplicar, las variantes normales con id compartido (`dark_vampire`, `executioner`) recuperan su sitio en el listado | `TopMenu.jsx` |
| **Metadatos** | Documentadas las marcas `scenario`, `color:'escenario'`, `tipo:'especial'` y sus combinaciones con categoría | `enemyVariant.js` |
| **Cobertura** | E2E comprueba que el listado incluye al Vampiro Oscuro normal y excluye las apariciones de escenario | `aleatorios-filtros.spec.js` |

**Medición**

```text
Unit       303 tests
E2E        209 tests
```

### 397.ª tanda — Nombres de escenario por id

| Cambio | Detalle | Archivos |
|---|---|---|
| **Datos** | Las dos caras de `executioner_scenario1` llevan `scenario:'escenario'`, por lo que vuelven al selector | `enemies.js` |
| **Traducciones** | Corregida la clave anidada `executioner_scenario2` y separado `executioner` como “Verdugo” | `es.json` |
| **Resolución** | `getScenarioMonsterName()` busca siempre por id: anidado → nivel raíz → nombre base → id | `scenarioCampaign.js`, `TopMenu.jsx` |
| **Dos caras** | `getScenarioMonstersForCampaign()` deduplica por id conservando la cara A | `scenarioCampaign.js` |
| **Cobertura** | Unitarias de resolución/deduplicado y E2E del menú con nombres correctos | `scenarioCampaign.test.js`, `escenario-nombres.spec.js` |

**Medición**

```text
Unit       305 tests
E2E        210 tests
```

### 398.ª tanda — Selector manual más limpio

| Cambio | Detalle | Archivos |
|---|---|---|
| **Filtros** | Eliminados los selectores de color y categoría del panel manual; queda buscador + campaña, manteniendo el color del botón de acceso | `InitTracker.jsx` |
| **Campaña** | Chips compactos con `flex-wrap`, todas las opciones visibles sin scroll horizontal | `InitTracker.jsx` |
| **Etiquetas** | Categoría bajo el nombre solo para esbirro, comandante y escenario; también en los botones de comportamiento | `InitTracker.jsx` |
| **Pruebas** | Cobertura del panel sin facetas, con filtro implícito por botón de acceso y etiquetas selectivas | `enemigos-manual.spec.js` |

**Medición**

```text
Unit       305 tests
E2E        211 tests
```

### 399.ª tanda — Variantes Executioner y nombres por id

| Cambio | Detalle | Archivos |
|---|---|---|
| **Datos** | Se restaura `scenario:'escenario'` únicamente en `executioner_scenario2`, como estaba antes de `a182d5a3`; `executioner_scenario1` no lo llevaba | `enemies.js` |
| **Nombres** | `getEnemyName()` para color escenario resuelve id anidado → id raíz → nombre base → id | `InitTracker.jsx` |
| **Pruebas** | Unitarias: `scenario2` presente y `scenario1` ausente del selector de escenario; E2E del selector manual con “Aparición Errante” / “Verdugo Funesto” | `scenarioCampaign.test.js`, `escenario-nombres.spec.js` |

**Medición**

```text
Unit       305 tests
E2E        211 tests
```

### 400.ª tanda — Filtro por tipo de escenario

| Cambio | Detalle | Archivos |
|---|---|---|
| **Filtro** | El selector manual abierto desde Escenario añade chips de tipo: comandante, escenario, esbirro, etc., además de campaña | `InitTracker.jsx`, `es.json`, `en.json` |
| **Color** | Las etiquetas de categoría usan el color del tipo: comandante ocre, esbirro azul, escenario rojo | `InitTracker.jsx` |
| **Pruebas** | E2E del filtro por tipo, estado vacío entre tipos y color de la etiqueta | `enemigos-manual.spec.js` |

**Medición**

```text
Unit       305 tests
E2E        212 tests
```

### 401.ª tanda — Ficha de enemigo sin scroll y anillo plegable

| Cambio | Detalle | Archivos |
|---|---|---|
| **Sin scroll** | Estadísticas y Estados muestran todo su contenido; el retrato crece hasta igualar el alto de ambos paneles | `ModalEnemyCard.jsx` |
| **Inmunidades** | Chips oscuros con icono, texto legible y descripción; se mantienen legibles en escritorio y móvil | `ModalEnemyCard.jsx` |
| **Capacidades** | Tipografía y espaciado reducidos, en una sola columna | `ModalEnemyCard.jsx` |
| **Vida y anillo** | Botones de vida más compactos; el anillo se pliega desde su cabecera y muestra nombre, tamaño y color actuales | `ModalEnemyCard.jsx`, `EnemyRingControl.jsx` |
| **Pruebas** | Comprobación de paneles sin scroll, inmunidad con icono/fondo y anillo plegable | `estados.spec.js`, `anillos-grandes.spec.js` |

**Medición**

```text
Unit       305 tests
E2E        212 tests
```

### Pendiente / pospuesto

- **Enemigos (paso 3)**: cerrado (chips de color/categoría y contador en el selector manual).
- **Runas (paso 2)**: cerrado (cabecera con contadores, rejilla, zona de riesgo y nodos).
- **Escenario (paso 3)**: cerrado (monstruo y cartas con contadores; retratos accesibles).
- **H8**: cerrado en sus tres partes (cursor, orden/historial y paneles de escenario).
- **D9**: cerrado (eventos, facciones, estados y botones de acción tokenizados; los badges y rojos oscuros conservan su matiz propio).
- **F2**: cerrado (AVIF + `srcset` en miniaturas; los originales WebP/PNG se conservan como respaldo).
- **F4**: cerrado hasta el límite de GitHub Pages; clickjacking residual y cabeceras imposibles documentados en `docs/SEGURIDAD.md`.
- **P2**: API de sincronización (pospuesta por decisión de producto).

### 402.ª tanda — Panel de turno compacto y carrusel con miniaturas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Panel de turno** | Ronda, miniatura, tipo y nombre de la entidad, cronómetro y acciones Deshacer/Siguiente integrados a la izquierda de la barra superior | `TurnControlPanel.jsx`, `TurnTrackBoard.jsx`, `InitTracker.jsx` |
| **Sin número interno** | Se elimina el número de turno del panel superior y del carrusel; el turno se identifica por tipo y nombre | `TurnControlPanel.jsx`, `TurnCarousel.jsx` |
| **Miniaturas** | Anterior, actual y siguiente muestran retrato de héroe o imagen de enemigo/compañero/seguidor, con icono de respaldo | `TurnEntityThumb.jsx`, `TurnCarousel.jsx` |
| **Barra superior** | El panel ocupa la izquierda; Tablero/Lista pasa a un único icono dentro de los controles, entre mostrar/ocultar y la bolsa, cambiando de forma según la vista | `TurnTrackBoard.jsx` |
| **Pruebas** | Panel con nombre/miniatura/acciones, ausencia del número interno y barra de dos bloques | `tablero.spec.js` |

**Medición**

```text
Unit       305 tests
E2E        213 tests
```

### 403.ª tanda — Enemigos de Apocalipsis

| Cambio | Detalle | Archivos |
|---|---|---|
| **21 enemigos** | Nuevas variantes de Apocalipsis: 10 de escenario y 11 comandantes | `enemies.js`, `expansions.js` |
| **Retratos** | Ocho PNG convertidos a WebP 880×1200; el resto reutiliza arte existente | `src/assets/enemies/*.webp` |
| **Traducciones** | Nombres raíz y de escenario en ES/EN; capacidades DEVORAR y CEGUERA añadidas | `i18n/es.json`, `i18n/en.json` |
| **Pruebas** | Datos, variantes de escenario y alta manual de comandante | `enemiesNew.test.js`, `enemigos-nuevos.spec.js` |

**Medición**

```text
Unit       308 tests
E2E        215 tests
```
### 404.ª tanda — Mazo de ataque del comandante

| Cambio | Detalle | Archivos |
|---|---|---|
| **Panel de mazo** | Bajo el retrato y a la izquierda de la vida: cartas restantes, descartes, robar 1 y barajar/robar según héroes. También se muestra para el Jabalí, con su mazo propio | `CommanderDeckPanel.jsx`, `ModalEnemyCard.jsx` |
| **Estado persistente** | `commanderDeck`, `commanderDeckOrigin` y `commanderDiscard` viajan con la partida y se restauran al recargar | `InitTracker.jsx`, `enemySanitize.js` |
| **Baraja de origen** | Usa la baraja manual/aleatoria del PC; al barajar conserva el mazo elegido al invocar | `commanderDeck.js`, `InitTracker.jsx` |
| **Deshacer** | Robar, barajar y descartar guardan el estado del mazo en el historial de turno | `InitTracker.jsx`, `InitEnemiesContext.jsx` |
| **Pruebas** | Unidad de robar/barajar/descartar y E2E de persistencia, deshacer, recarga, baraja personalizada y mazo del Jabalí | `commanderDeck.test.js`, `comandante-mazo.spec.js`, `baraja-comandante.spec.js`, `jabali.spec.js` |

**Medición**

```text
Unit       309 tests
E2E        216 tests
```


### 405.ª tanda — Nodos de Oscuridad visibles en Apocalipsis

| Cambio | Detalle | Archivos |
|---|---|---|
| **Panel lateral** | `PilaStatusPanel` incluye los Nodos de Oscuridad cuando la campaña activa es Apocalipsis, aunque no sea Despertar | `PilaStatusPanel.jsx` |
| **Prueba** | Comprueba que el panel aparece con un nodo persistido en Apocalipsis | `apocalipsis.spec.js` |

**Medición**

```text
Unit       309 tests
E2E        217 tests
```

### 406.ª tanda — La Muerte se Acerca

| Cambio | Detalle | Archivos |
|---|---|---|
| **Mazo** | Seis cartas ES/EN, reveladas en orden al final de la ronda tras la Carta de Runa | `GameContext.jsx`, `paleDeath.js` |
| **Turno** | Evento `pale_death` en `TURN_ORDER`, dibujo automático y modal de carta | `InitTracker.jsx`, `turnOrder.js` |
| **Panel** | Barra lateral con cartas restantes, carta actual y acceso a la carta | `PaleDeathBar.jsx` |
| **Menú** | Eventos disponible en Apocalipsis y ficha para añadir, reiniciar o quitar | `TopMenu.jsx` |
| **Pruebas** | Datos, apertura, orden 0→1, persistencia y retirada | `paleDeath.test.js`, `muerte-se-acerca.spec.js` |

**Medición**

```text
Unit       311 tests
E2E        219 tests
```

### 407.ª tanda — Baraja de comandante con cinco héroes

| Cambio | Detalle | Archivos |
|---|---|---|
| **Robo** | El límite de cartas robadas al barajar sube de 4 a 5 héroes | `InitTracker.jsx` |
| **Etiqueta** | El botón “Barajar y robar N” usa el mismo límite | `CommanderDeckPanel.jsx` |
| **Cartas** | Los efectos que escalan por número de héroes también admiten 5 | `CommanderCardModal.jsx` |
| **Prueba** | Semilla con cinco héroes y comprobación de “Barajar y robar 5” | `baraja-comandante.spec.js` |

**Medición**

```text
Unit       311 tests
E2E        220 tests
```

### 408.ª tanda — Efecto de cartas de comandante

| Cambio | Detalle | Archivos |
|---|---|---|
| **Animación** | Se elimina `animate-pulse`, que bajaba la opacidad de toda la carta de comandante | `CommanderCard.jsx` |
| **Efecto** | Se sustituye por un halo estático del color de la categoría, sin transparencia | `CommanderCard.jsx` |
| **Prueba** | La carta de comandante no usa la animación de opacidad | `baraja-comandante.spec.js` |

**Medición**

```text
Unit       311 tests
E2E        220 tests
```
### 409.ª tanda — Multiplicador de vida del comandante

| Cambio | Detalle | Archivos |
|---|---|---|
| **Pregunta** | El modal de invocación muestra PC y multiplicador en dos columnas | `ModalCommanderPC.jsx` |
| **Fórmula** | La vida pasa a `(PC + multiplicador × héroes) × vida` | `InitTracker.jsx` |
| **Aleatorios** | La invocación aleatoria aplica el mismo multiplicador | `InitTracker.jsx` |
| **Prueba** | Cinco héroes, PC 2 y multiplicador 4 verifican la vida resultante | `baraja-comandante.spec.js` |

**Medición**

```text
Unit       311 tests
E2E        220 tests
```

### 410.ª tanda — Monstruo base de los escenarios

| Cambio | Detalle | Archivos |
|---|---|---|
| **Equivalencias** | Mapa de los 18 monstruos de escenario con su monstruo base | `scenarioCampaign.js` |
| **Ficha** | Bajo el monstruo seleccionado se muestra su base y que no se invocará | `TopMenu.jsx` |
| **Sorteo** | El monstruo base del escenario seleccionado se excluye del enemigo aleatorio | `TopMenu.jsx` |
| **Pruebas** | Datos del mapa, texto en el menú y exclusión del listado aleatorio | `scenarioCampaign.test.js`, `escenario-nombres.spec.js` |

**Medición**

```text
Unit       313 tests
E2E        221 tests
```

### 411.ª tanda — Indicador de turno de La Muerte se Acerca

| Cambio | Detalle | Archivos |
|---|---|---|
| **Causa** | La comparación de runas usaba `item.uuid === currentTurnEntity.uuid`; al no tener UUID ambos, `undefined === undefined` marcaba la carta como turno actual | `TrackSlot.jsx` |
| **Corrección** | Solo se compara un UUID de runa cuando existe | `TrackSlot.jsx` |
| **Prueba** | La carta no tiene el indicador antes de su turno y lo pierde al avanzar | `muerte-se-acerca.spec.js` |

**Medición**

```text
Unit       313 tests
E2E        221 tests
```

### 412.ª tanda — Nombres y recuento de las cartas de Muerte Pálida

| Cambio | Detalle | Archivos |
|---|---|---|
| **Carta del track** | Se titula “Muerte Pálida” y se elimina el contador visual | `TrackSlot.jsx` |
| **Recuento** | El evento 0 no cuenta: los paneles muestran 5 cartas de muerte | `paleDeath.js`, `PaleDeathBar.jsx`, `TopMenu.jsx` |
| **Nombres** | Carta 0 = “Evento”; cartas 1-5 = “Muerte Pálida - N” en mazo, barra y modal | `paleDeath.js`, `PaleDeathBar.jsx`, `TopMenu.jsx`, `PaleDeathCardModal.jsx` |
| **Pruebas** | Recuento sin evento y etiquetas ES/EN | `paleDeath.test.js`, `muerte-se-acerca.spec.js` |

**Medición**

```text
Unit       315 tests
E2E        221 tests
```

### 413.ª tanda — Valores por defecto del reinicio de partida

| Cambio | Detalle | Archivos |
|---|---|---|
| **Marcadas** | Runas, enemigos y Mecánicas Especiales | `RestartGameDialog.jsx` |
| **Desmarcadas** | Héroes y auras, consecuencias y estados | `RestartGameDialog.jsx` |
| **Etiqueta** | “Eventos, mazos especiales y aldeanos” pasa a “Mecánicas Especiales” | `RestartGameDialog.jsx`, `es.json`, `en.json` |
| **Pruebas** | Valores iniciales y conservación de efectos al no marcarlos | `efectos-menu.spec.js`, `fase-e.spec.js` |

**Medición**

```text
Unit       315 tests
E2E        221 tests
```

### 414.ª tanda — Panel de mazo para señores supremos, héroes caídos y jefes

| Cambio | Detalle | Archivos |
|---|---|---|
| **Panel reutilizado** | `CommanderDeckPanel` se muestra cuando existe `commanderDeckOrigin`, no solo en comandantes | `ModalEnemyCard.jsx` |
| **Señores supremos** | Al colocarlos se persiste su mazo, descartes y baraja original | `InitTracker.jsx` |
| **Jefes** | Se baraja su baraja de ataque, se roba una carta por héroe y se guarda el estado | `InitTracker.jsx` |
| **Layout de jefe** | Imagen y mazo en la columna izquierda; estadísticas y estados a la derecha; vida debajo | `ModalEnemyCard.jsx` |
| **Ancho** | La columna de imagen se limita al 50% del modal | `ModalEnemyCard.jsx` |
| **Pruebas** | Mazo persistido en jefe y señor supremo | `baraja-comandante.spec.js` |

**Medición**

```text
Unit       315 tests
E2E        223 tests
```

### 415.ª tanda — Fichas de Tiempo por tipo de carta

| Cambio | Detalle | Archivos |
|---|---|---|
| **Héroes y enemigos** | Reducen la ficha y muestran el aviso; no se saltan su mecánica | `InitTracker.jsx` |
| **Runas** | Reducen la ficha, muestran el aviso y resuelven su efecto normal | `InitTracker.jsx` |
| **Incursiones** | Solo se saltan la mecánica en el juego base; en Despertar y Apocalipsis se resuelven | `timeTokens.js`, `InitTracker.jsx` |
| **Runas e incursiones** | Gestión compacta de fichas en la ficha ampliada | `RuneCard.jsx`, `es.json`, `en.json` |
| **Pruebas** | Reglas por tipo y persistencia de fichas en una runa | `timeTokens.test.js`, `fichas-tiempo.spec.js` |

**Medición**

```text
Unit       317 tests
E2E        224 tests
```

### 416.ª tanda — Encuadre de textos en cartas de ataque

| Cambio | Detalle | Archivos |
|---|---|---|
| **Título** | Se limita al 82% del ancho interior y reduce el tamaño para no salir del área coloreada | `CommanderCard.jsx` |
| **Banda inferior** | La clase y el monstruo se sitúan dentro de la banderola colgante | `CommanderCard.jsx` |
| **Textos largos** | La clase usa una línea sin recorte y el nombre se trunca solo si no cabe | `CommanderCard.jsx` |
| **Pruebas** | Comprueba límites del título, posición del pie y ausencia de desbordamiento en el señor supremo | `baraja-comandante.spec.js` |

**Medición**

```text
Unit       317 tests
E2E        224 tests
```

### 417.ª tanda — Saltar turno al agotar Fichas de Tiempo

| Cambio | Detalle | Archivos |
|---|---|---|
| **Opción** | Casilla compacta en el panel de Fichas de Tiempo de runas e incursiones | `RuneCard.jsx` |
| **Por defecto** | Desactivada; el turno no se salta al llegar a 0 | `InitTracker.jsx` |
| **Persistencia** | La elección se guarda con la carta | `initRunesContext.jsx` |
| **Regla** | Solo salta si la ficha llega a 0 y la opción está activa | `timeTokens.js` |
| **Pruebas** | Estado inicial, persistencia y regla de salto | `fichas-tiempo.spec.js`, `timeTokens.test.js` |

**Medición**

```text
Unit       317 tests
E2E        224 tests
```

### 418.ª tanda — Encuadre de textos en runas e incursiones

| Cambio | Detalle | Archivos |
|---|---|---|
| **Título** | Limitado al 82% del ancho interior y dentro de la zona coloreada | `RuneCard.jsx` |
| **Acción** | Línea secundaria truncada bajo el título | `RuneCard.jsx` |
| **Banda inferior** | “Cara A/B” centrada dentro de la banderola | `RuneCard.jsx` |
| **Pruebas** | Límites del título y posición del pie en una runa real | `fichas-tiempo.spec.js` |

**Medición**

```text
Unit       317 tests
E2E        224 tests
```

### 419.ª tanda — Ajuste automático de títulos en cartas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Título** | Sin saltos de línea; parte de 13 px (ataque) o 12 px (runa) y baja de 1 en 1 hasta caber en el 82% | `FitText.jsx`, `CommanderCard.jsx`, `RuneCard.jsx` |
| **Banda inferior** | Subida al 17% para quedar centrada en la banderola | `CommanderCard.jsx`, `RuneCard.jsx` |
| **Pruebas** | Una sola línea, dentro del ancho y pie sobre la banderola | `baraja-comandante.spec.js`, `fichas-tiempo.spec.js` |

**Medición**

```text
Unit       317 tests
E2E        224 tests
```

### 420.ª tanda — Títulos multilínea con el mayor tamaño posible

| Cambio | Detalle | Archivos |
|---|---|---|
| **Título** | Parte de 13 px (ataque) o 12 px (runa) y permite hasta 2 líneas; solo baja de 1 en 1 si supera ese alto o una palabra no cabe | `FitText.jsx` |
| **Reparto** | `text-wrap: balance` para repartir mejor las palabras entre líneas | `FitText.jsx` |
| **Banda inferior** | Se mantiene al 17% | `CommanderCard.jsx`, `RuneCard.jsx` |
| **Pruebas** | Hasta dos líneas, sin desbordar el ancho ni la banda inferior | `baraja-comandante.spec.js`, `fichas-tiempo.spec.js` |

**Medición**

```text
Unit       317 tests
E2E        224 tests
```

### 421.ª tanda — Cambio de fase del Devorador Inestable

| Cambio | Detalle | Archivos |
|---|---|---|
| **Botón** | Solo en la ficha de `unstable_devourer`: transforma en `ravenous_abomination` | `ModalEnemyCard.jsx` |
| **Conservación** | Mantiene vida actual, estados alterados, uuid y color de anillo; sustituye el resto | `ModalEnemyCard.jsx` |
| **Estados inmunes** | Un estado conservado sigue visible aunque la nueva fase sea inmune a él | `ModalEnemyCard.jsx` |
| **Persistencia** | La transformación se guarda en `initEnemiesState` | `InitEnemiesContext.jsx` |
| **Prueba** | Vida 8/30, DERRIBO ×1 e inmunidad GRANDE tras el cambio | `fase-devorador.spec.js` |

**Medición**

```text
Unit       317 tests
E2E        225 tests
```

### 422.ª tanda — Auras pasivas de enemigos (Jinete de la Peste: Aura Enfermiza)

| Cambio | Detalle | Archivos |
|---|---|---|
| **Catálogo** | Nueva entrada `aura_enfermiza` (enfermedad del Jinete de la Peste): los demás personajes pierden la inmunidad a veneno sin importar el origen | `src/data/enemies/auras.js` |
| **Datos** | `auras: ["aura_enfermiza"]` en `plague_horsemen` y `plague_horsemen_final` | `src/data/enemies.js` |
| **Vista del track** | Chip ámbar "✦ <nombre>" debajo del nombre del jefe y encima de la barra de vida; `title` con la descripción | `src/components/track/BossBanner.jsx` |
| **Traducciones** | ES/EN del nombre y descripción de la aura | `es.json`, `en.json` |
| **Pruebas** | Catálogo, descripción (veneno/poison), filtro por campaña y aserciones `auras` en estándar/final | `enemiesApocalypse.test.js` |

**Medición**

```text
Unit       330 tests
E2E        246 tests
```

## Iteración 420 — Nube Letal

| Cambio | Detalle | Archivos |
|---|---|---|
| **Estado persistente** | `deathCloudActive` se guarda en `gameState` y se resetea al reiniciar | `GameContext.jsx` |
| **Menú Eventos** | Solo en Apocalipsis con `apocalypse_adventures`; activar/desactivar con `aria-pressed` | `TopMenu.jsx` |
| **Aviso** | Banner persistente sobre el track con título, resumen y detalles | `InitTracker.jsx` |
| **Inmunidad** | La ficha elimina `VENENO_I` al calcular inmunidades efectivas | `ModalEnemyCard.jsx` |
| **Traducciones** | ES/EN de títulos, descripción, resumen, detalles y botones | `es.json`, `en.json` |
| **Prueba** | Activa, comprueba aviso, elimina la inmunidad y persiste tras recargar | `nube-letal.spec.js` |

**Medición**

```text
Unit       317 tests
E2E        226 tests
```

## Iteración 421 — Palabra clave Reciclar

| Cambio | Detalle | Archivos |
|---|---|---|
| **Glosario ES** | Añadida `RECICLAR` con la regla completa de Despertar | `glosario2.es.json` |
| **Glosario EN** | Añadida `RECICLAR` como **Recycle** | `glosario2.en.json` |
| **Etiqueta** | Override ES/EN y categoría **Campaña** | `compendium.js` |
| **Pruebas** | Entrada, etiquetas, categoría y descripciones | `compendium.test.js`, `compendio.spec.js` |

**Medición**

```text
Unit       318 tests
E2E        227 tests
```

## Iteración 422 — Efectos de Apocalipsis

| Cambio | Detalle | Archivos |
|---|---|---|
| **Consecuencias** | 33 nuevas: 31 compartidas, 1 de líder y 1 individual; textos ES/EN cuando existen | `consecuenciasApocalipsis.js` |
| **Estados** | 89 nuevos: 67 compartidos y 22 individuales; 54 con efecto | `estadosApocalipsis.js` |
| **Catálogo** | Integrados en `CONSECUENCIAS` y `ESTADOS_HEROE`; 62 y 187 entradas totales | `consecuencias.js`, `estados.js` |
| **Consecuencias locales** | Panel individual en el Diario de Campaña para las consecuencias de líder/héroe | `HeroConsequenceSection.jsx`, `heroExtras.js` |
| **Separación** | El panel compartido solo muestra consecuencias de grupo | `SharedConsequencesPanel.jsx` |
| **Auras** | Las 13 auras de Apocalipsis ya estaban integradas; sin cambios | — |
| **Traducciones** | Capacidad `AURA_ENFERMIZA` añadida al diccionario de enemigos | `es.json`, `en.json` |
| **Pruebas** | Datos, grupos, filtros, gestión local y separación compartida/individual | `*.test.js`, `efectos-apocalipsis.spec.js` |

**Medición**

```text
Unit       320 tests
E2E        228 tests
```

## Iteración 423 — Identidad «Crónicas de Drunagor»

| Cambio | Detalle | Archivos |
|---|---|---|
| **Marca** | Portada, cabeceras, configuración, partidas, tutorial y pie usan el nombre completo | `HomeMenu.jsx`, `TopMenu.jsx`, `TopMenuLanguage.jsx`, páginas |
| **Tipografía** | Grenze Gotisch para la marca, con Uncial Antiqua como respaldo | `index.html`, `index.css` |
| **Metadatos** | Título, Open Graph, Twitter y manifiesto actualizados | `index.html`, `site.webmanifest` |
| **Pruebas** | Portada, título del documento y familia tipográfica | `fase-a.spec.js` |

## Iteración 424 — Limpieza de Acompañantes y mecánicas especiales

| Cambio | Detalle | Archivos |
|---|---|---|
| **Capítulos** | `removeAllCompanions` retira mascotas, seguidores normales y Acompañantes (Cohort) | `InitTracker.jsx` |
| **Aventura Secuencial** | Conserva seguidores normales y descarta los Cohort | `InitTracker.jsx` |
| **Mecánicas** | Un único `resetSpecialMechanics` limpia mazos, eventos, nodos, cañones y avisos | `InitTracker.jsx` |
| **Textos** | La confirmación indica que también se eliminan los Acompañantes | `es.json`, `en.json` |
| **Pruebas** | Capítulo 10 y Aventura Secuencial con Cohort; eventos y mazos persistidos | `limpieza-cohorts.spec.js` |

**Medición**

```text
Unit       320 tests
E2E        230 tests
```

## Iteración 425 — Influencia Creciente en Apocalipsis

| Cambio | Detalle | Archivos |
|---|---|---|
| **Runas** | Apocalipsis muestra Influencia Creciente y mantiene fuera las demás runas de Despertar | `TopMenu.jsx` |
| **Pruebas** | Apocalipsis comprueba Influencia visible y el resto oculto | `apocalipsis.spec.js` |

**Medición**

```text
Unit       320 tests
E2E        230 tests
```

## Iteracion 426 - Cinco runas nuevas de Apocalipsis

| Cambio | Detalle | Archivos |
|---|---|---|
| **Cartas** | Caida del Dominio, Guarida del Hambre, Guarida de la Guerrera, Ola Devoradora y Corriente con caras A/B | `runasApocalipsis.js` |
| **Robo y volteo** | Se reutiliza el flujo generico de runas: robo, volteo y fichas de tiempo | `TopMenu.jsx`, `RuneCard.jsx` |
| **Corriente B** | No empieza con ficha: la gana al llegar su primer turno y después se reduce normalmente | `runasApocalipsis.js`, `InitTracker.jsx` |
| **Textos** | Descripciones completas en espanol e ingles y subtitulos de cara | `es.json`, `en.json` |
| **Pruebas** | 5 cartas visibles en Apocalipsis; 10 caras y valores de robo | `runas-apocalipsis.spec.js`, `runasApocalipsis.test.js` |

**Medicion**

```text
Unit       323 tests
E2E        231 tests
```

## Iteración 427 — Ajustes de comportamiento de las runas de Apocalipsis

| Cambio | Detalle | Archivos |
|---|---|---|
| **Corriente** | La cara B no recibe ficha al aparecer: gana su primera ficha al llegar su primer turno y después se reduce con el flujo normal | `runasApocalipsis.js`, `InitTracker.jsx`, `RuneCard.jsx` |
| **Volteo** | Caída del Dominio, Guarida del Hambre y Guarida de la Guerrera se voltean al terminar su turno | `InitTracker.jsx`, `runasApocalipsis.js` |
| **Hambre** | Cara A: crear un nodo de oscuridad activado o rellenar los colores faltantes; cara B: +1 acumulable al daño del mazo del Jinete | `RuneCard.jsx`, `GameContext.jsx` |
| **Guerrera** | Cada cara invoca a sus enemigos correspondientes con posiciones libres del track | `RuneCard.jsx` |
| **Pruebas** | Corriente, volteo, bonificación del Hambre e invocación de la Guerrera | `runas-apocalipsis-ajustes.spec.js`, `runasApocalipsis.test.js` |

**Medición**

```text
Unit       324 tests
E2E        235 tests
```

## Iteración 428 — Incursiones Final y de Empírea en Apocalipsis

| Cambio | Detalle | Archivos |
|---|---|---|
| **Cartas** | Incursión Final e Incursión de Empírea, con caras A/B y recuentos por héroes | `incursionApocalipsis.js` |
| **Condiciones** | Final usa ficha de generación; Empírea exige pila de runas y permite elegirla; la cara A elige un blanco Bisoño al azar | `InitTracker.jsx` |
| **Menú** | Las dos incursiones se añaden desde Escenario y comparten el volteo automático | `TopMenu.jsx`, `RuneCard.jsx` |
| **Fichas de generación** | Se habilitan también en Apocalipsis y el líder elige cuando la runa es azul | `TopMenu.jsx`, `InitTracker.jsx` |
| **Pruebas** | Datos de las cuatro caras y visibilidad en el menú de Apocalipsis | `incursionApocalipsis.test.js`, `apocalipsis.spec.js` |

**Medición**

```text
Unit       326 tests
E2E        235 tests
```

## Iteración 429 — Invocaciones de Guarida de la Guerrera

| Cambio | Detalle | Archivos |
|---|---|---|
| **Invocación** | La carta delega cada enemigo en el mismo flujo manual que el resto de cartas | `RuneCard.jsx`, `TrackSlot.jsx`, `InitTracker.jsx` |
| **Recuentos** | La cara A invoca 3 Espectros de Garoth con 5 héroes y los coloca en la runa roja | `RuneCard.jsx` |
| **Pruebas** | Caso E2E con cinco héroes y verificación de los tres IDs | `runas-apocalipsis-ajustes.spec.js` |

**Medición**

```text
Unit       326 tests
E2E        236 tests
```

## Iteración 431 — Eventos en fila

| Cambio | Detalle | Archivos |
|---|---|---|
| **Cuadrícula** | El menú de Eventos distribuye sus tarjetas en columnas responsive en lugar de apilarlas verticalmente | `TopMenu.jsx` |
| **Mazos de Despertar** | Los cuatro mazos siguen compartiendo fila y ahora participan de la cuadrícula general | `TopMenu.jsx` |
| **Prueba** | Los eventos base comparten fila en escritorio | `eventos-especiales.spec.js` |

**Medición**

```text
Unit       326 tests
E2E        237 tests
```

## Iteración 432 — Reinicio total protegido

| Cambio | Detalle | Archivos |
|---|---|---|
| **Reiniciar TODO** | Botón rojo destacado que reinicia runas, héroes, enemigos, eventos y efectos | `RestartGameDialog.jsx` |
| **Confirmación** | Pide una segunda confirmación y avisa de que no se puede deshacer | `RestartGameDialog.jsx` |
| **Prueba** | Verifica el borrado de efectos, consecuencias compartidas y enemigos | `reinicio-todo.spec.js` |

**Medición**

```text
Unit       326 tests
E2E        238 tests
```

## Iteración 433 — Evolución de la Abominación Voraz

| Cambio | Detalle | Archivos |
|---|---|---|
| **Vida heredada** | La Abominación Voraz usa 18 de vida, la misma que el Devorador Inestable | `enemies.js` |
| **Aviso manual** | El selector explica que es una evolución y que debe cambiarse de fase desde el Devorador para conservar vida y estados | `InitTracker.jsx`, `es.json`, `en.json` |
| **Aviso al añadir** | También se muestra un aviso temporal si se coloca manualmente | `InitTracker.jsx` |
| **Pruebas** | Datos de vida y aviso visible solo para la Abominación | `enemiesNew.test.js`, `enemigos-nuevos.spec.js` |

**Medición**

```text
Unit       327 tests
E2E        239 tests
```

## Iteración 434 — Arte de los Cuatro Jinetes

| Cambio | Detalle | Archivos |
|---|---|---|
| **Nuevo arte** | Los cuatro jinetes usan las nuevas ilustraciones horizontales | `assets/enemies/*_horsemen.avif` |
| **Variantes** | Se regeneraron AVIF, WebP, 320 y 640 para las miniaturas responsive | `assets/enemies`, `imageVariants.js` |

**Medición**

```text
Unit       327 tests
E2E        239 tests
```

## Iteración 437 — Bloqueo (Body Block)

| Cambio | Detalle | Archivos |
|---|---|---|
| **Estado** | odyBlockActive persistente, se apaga al reiniciar runas | GameContext.jsx |
| **Escenario** | Guardia Esqueleto queda seleccionado como base y puede convivir con otro escenario | TopMenu.jsx, InitTracker.jsx |
| **Bloqueo** | Arqueros Esqueleto desaparecen del selector manual y no se pueden invocar; tampoco entran en aleatorios | TopMenu.jsx, InitTracker.jsx |
| **Pruebas** | Activación, convivencia con otro escenario, bloqueo manual y liberación al desactivar | loqueo.spec.js |

**Medición**

`	ext
Unit       327 tests
E2E        241 tests
`

## Iteración 436 — Retratos nuevos de héroes

| Cambio | Detalle | Archivos |
|---|---|---|
| **Assets** | Los 40 retratos de `assets/hero` (150×150) sustituyen a las variantes antiguas; convertidos a AVIF para el bundle | `assets/hero` |
| **Datos** | 36 héroes y 5 enemigos dejan de importar desde `assets/heroes`; las cuatro clases alternativas usan su retrato específico | `heroes.js`, `enemies.js` |
| **Variantes** | El generador procesa `assets/hero`; el manifiesto queda con las 48 miniaturas de enemigos | `generate-image-variants.mjs`, `imageVariants.js` |
| **Limpieza** | Eliminada la carpeta antigua tras comprobar que no tenía referencias | `assets/heroes` |

**Medición**

```text
Unit       327 tests
E2E        239 tests
```

## Iteración 435 — Zona de riesgo de Eventos en su propia fila

| Cambio | Detalle | Archivos |
|---|---|---|
| **Cuadrícula** | Las mecánicas siguen en fila, pero la zona de riesgo ocupa una fila completa debajo | `TopMenu.jsx` |
| **Prueba** | Comprueba que la zona de riesgo es más ancha que las tarjetas y empieza por debajo de ellas | `eventos-especiales.spec.js` |

**Medición**

```text
Unit       327 tests
E2E        239 tests
```

## Iteración 430 — Menús de runas e incursiones

| Cambio | Detalle | Archivos |
|---|---|---|
| **Runas** | Cada carta muestra un único botón con su nombre, añade la cara A y desaparece el subtítulo | `TopMenu.jsx` |
| **Desactivar** | Runas e incursiones activas muestran su botón de desactivar individual | `TopMenu.jsx` |
| **Empírea** | Exige monstruo de escenario en ambas caras, aunque la A use un esbirro aleatorio | `TopMenu.jsx` |
| **Pruebas** | Un botón sin cara B, desactivación visible y escenario obligatorio | `runas-despertar.spec.js`, `apocalipsis.spec.js` |

**Medición**

```text
Unit       326 tests
E2E        236 tests
```

## Iteración 438 — Puerta con Rejas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Alta** | Botón en Enemigos manuales visible solo en Despertar con su expansión | `TopMenu.jsx` |
| **Panel** | Panel lateral bajo la bolsa de runas con vida 6 × héroes, barra y botones ± | `BarredDoorPanel.jsx`, `GameContext.jsx` |
| **Reglas** | Enemigo especial inmune a estados alterados; no ocupa el track ni cuenta para el límite de monstruos | `barredDoor.js`, `TopMenu.jsx` |
| **Persistencia** | Estado guardado con la partida y eliminado desde el propio panel | `GameContext.jsx` |
| **Pruebas** | Alta, vida, persistencia, eliminación y ausencia fuera de Despertar | `puerta-rejas.spec.js` |

**Medición**

```text
Unit       327 tests
E2E        243 tests
```

## Iteración 439 — Botones de los Nodos de Oscuridad

| Cambio | Detalle | Archivos |
|---|---|---|
| **Orden** | `+ Runa`, `Rompenodo` y `Retirar Nodo` quedan en ese orden | `NodosOscuridadPanel.jsx` |
| **Nombre** | El antiguo `❌ Nodo` pasa a `Retirar Nodo` en Nodos de Oscuridad y nodos base | `NodosOscuridadPanel.jsx`, `ScenarioPanels.jsx` |
| **Pruebas** | Comprueba las tres etiquetas y su orden vertical | `nodos-oscuridad-botones.spec.js` |

**Medición**

```text
Unit       327 tests
E2E        244 tests
```

## Iteración 439 · Jinete de la Plaga

| Cambio | Detalle | Archivos |
|---|---|---|
| **Mazo** | Cinco cartas propias con runas, posiciones, nombres y descripciones ES/EN | `cartasEspeciales.js`, `es.json`, `en.json` |
| **Fondo** | Arte propio de la carta de ataque | `CommanderCard.jsx`, `card-plague-horsemen.webp` |
| **Acciones** | El panel del jefe permite enlazar un Nodo de Oscuridad, absorber uno activado y curar 5 por héroe y runa | `PlagueNodeActions.jsx`, `ModalEnemyCard.jsx` |
| **Palabras clave** | Resaltado ámbar de ENLAZA, DESENLAZA, VENENO, OSCURIDAD y Nodo de Oscuridad | `CommanderCard.jsx` |
| **Pruebas** | Datos de las cinco cartas y flujo E2E de mazo/nodos | `cartasEspeciales.test.js`, `mazo-jinete-peste.spec.js` |

```text
Unit       329 tests
E2E        245 tests
```

## Iteración 445 — Botones de los nodos activos en el panel lateral

| Cambio | Detalle | Archivos |
|---|---|---|
| **Acciones del nodo lateral** | Cada Nodo de Oscuridad activo del panel lateral muestra tres botones apilados: ➕ Runa arriba, Rompenodo en el centro y Retirar Nodo abajo | `PilaStatusPanel.jsx` |
| **Retirar Nodo** | Reutiliza `placeTilesFromNodoOscuridadToTrack`: devuelve las runas al medidor y elimina el nodo; avisa si está vacío | `PilaStatusPanel.jsx`, `GameContext.jsx` |
| **Pruebas** | Nueva E2E del panel lateral que comprueba los tres botones, su orden vertical y la retirada del nodo | `tests/e2e/nodos-oscuridad-botones.spec.js` |

```text
Unit       332 tests
E2E        248 tests
```

## Iteración 444 — Aviso de auras del jefe entre jefe y track

| Cambio | Detalle | Archivos |
|---|---|---|
| **Posición** | El panel de auras de jefes se renderiza entre el banner del jefe y el tablero, no encima del banner | `InitTracker.jsx` |
| **Estilo compacto** | Por defecto está plegado; la cabecera muestra título y resumen de aura/efecto en una o dos líneas (`line-clamp-2`), con el detalle completo desplegable | `BossAurasPanel.jsx` |
| **Pruebas** | La E2E de `mazo-jinete-peste` valida orden vertical jefe → auras → track, altura compacta y despliegue | `tests/e2e/mazo-jinete-peste.spec.js` |

```text
Unit       332 tests
E2E        247 tests
```

## Iteración 443 — Nacimiento del Jinete y auras de jefes

| Cambio | Detalle | Archivos |
|---|---|---|
| **Nombre de la primera versión** | `plague_horsemen` pasa a mostrarse como **Jinete de la Peste - Nacimiento** / *Plague Horseman - Birth* | `es.json`, `en.json`, `enemies.js` |
| **Panel de auras de jefes** | Las auras pasivas de los jefes colocados se muestran en un panel plegable propio encima del track, separado del banner del jefe | `BossAurasPanel.jsx`, `InitTracker.jsx` |
| **Ficha ampliada** | El aura aparece en la columna derecha del jefe, debajo de Inmunidades | `ModalEnemyCard.jsx` |
| **Nombres largos** | Los nombres del selector manual y de la selección de enemigos ocupan varias líneas en lugar de cortarse | `InitTracker.jsx`, `Tracker.jsx` |

```text
Unit       332 tests
E2E        247 tests
```

## Iteración 442 — Mazo del Jinete Final y auras de enemigos

| Cambio | Detalle | Archivos |
|---|---|---|
| **Mazo del Encuentro Final** | `plague_horsemen_final` usa el mazo de `plague_horsemen`, por lo que aparecen sus cartas de ataque y el panel de mazo | `InitTracker.jsx` |
| **Auras pasivas de enemigos** | Las auras del catálogo se copian al colocar la ficha y se conservan al guardar; se muestran con su descripción encima del track y bajo la imagen del jefe en la ficha ampliada | `enemies.js`, `enemySanitize.js`, `BossBanner.jsx`, `ModalEnemyCard.jsx` |
| **Pruebas** | Se comprueban aura en banner y ficha, y mazo/cartas del Encuentro Final | `mazo-jinete-peste.spec.js` |

```text
Unit       332 tests
E2E        247 tests
```

## Iteración 441 — Acompañantes repetibles

| Cambio | Detalle | Archivos |
|---|---|---|
| **Cohort ilimitados** | Los Acompañantes siguen disponibles aunque ya estén colocados; los seguidores normales siguen siendo únicos | `CompanionPicker.jsx` |
| **Turno propio** | Cada copia conserva su `uid` y ocupa su propio paso en el orden de iniciativa | `turnOrder.test.js`, `seguidores-apocalipsis.spec.js` |
| **Documentación** | Nota en tutorial ES/EN y README sobre invocación repetida | `TUTORIAL.md`, `TUTORIAL.en.md`, `README.md` |

```text
Unit       332 tests
E2E        247 tests
```

## Iteración 440 · Bloqueo visible y enemigos especiales

| Cambio | Detalle | Archivos |
|---|---|---|
| **Aviso de Bloqueo** | Se muestra sobre el track mientras la mecánica está activa | `InitTracker.jsx`, `es.json`, `en.json` |
| **Lay / Claim** | Título, descripción y controles en inglés del Jinete de la Plaga | `en.json`, `CommanderCardModal.jsx` |
| **Enemigos especiales** | La Puerta con Rejas pasa a una sección propia, con estado y vida cuando está activa | `TopMenu.jsx`, `es.json`, `en.json` |

```text
Unit       329 tests
E2E        245 tests
```


## Iteración 446 — Ajustes de las cartas del Jinete de la Peste

| Cambio | Detalle | Archivos |
|---|---|---|
| **Selector de nodos** | El desplegable de Nodo de Oscuridad deja de estar dentro de un `<label>` (evita que al abrirlo se seleccione el primero) y muestra las opciones como **Nodo 1, Nodo 2…** en lugar del identificador largo | `PlagueNodeActions.jsx` |
| **Curación al desenlazar** | Desenlazar Nodo ahora aumenta la vida del jefe con la misma fórmula que Absorber Nodo: héroes (máx. 5) × runas del nodo, sin superar la vida máxima | `PlagueNodeActions.jsx` |
| **Estados del jefe** | La carta Enlazar/Desenlazar incluye `CONDICIONES`, por lo que al llegar su turno resuelve los estados alterados del jefe igual que otras cartas de ataque | `cartasEspeciales.js` |
| **Pruebas** | E2E de numeración de nodos, selección persistente, curación al desenlazar/absorber y resolución de estados en el turno de la carta; prueba unitaria de `CONDICIONES` | `mazo-jinete-peste.spec.js`, `cartasEspeciales.test.js` |

```text
Unit       333 tests
E2E        249 tests
```

## Iteración 447 — Batalla por Gil Garoth

| Cambio | Detalle | Archivos |
|---|---|---|
| **Mazo de 9 cartas** | Nueva mecánica de Apocalipsis activable desde Eventos solo con cartas de runa activas; se retira automáticamente si no quedan runas. Revela cartas en orden al resolver cartas de runa. | `gilGaroth.js`, `GameContext.jsx`, `InitTracker.jsx`, `TopMenu.jsx` |
| **PNJ y rescate** | Las cartas 2/4/6/8 colocan Surcadora de dunas herida y Condotiero herido bajo su ficha de generación; el botón Rescatar comprueba Aliada Avernal / Aliado Umbraliano e invoca el seguidor o retira el PNJ. | `GenerationPointsBar.jsx`, `InitTracker.jsx`, `followers.js` |
| **Batallones y carta 9** | Las cartas 3/5/7 invocan batallones de Campeones según héroes; la carta 9 permanece activa e invoca Tiradores/Espectros de Garoth con sus límites de invocación. | `InitTracker.jsx`, `gilGaroth.js` |
| **Escenario y lateral** | Los dos esbirros de escenario excluyen sus monstruos base del aleatorio mientras la mecánica esté activa. El panel lateral muestra la última carta bajo la bolsa de runas. | `TopMenu.jsx`, `GilGarothBar.jsx`, `GilGarothCardModal.jsx`, `GilGarothGenerationChoice.jsx` |
| **Pruebas y documentación** | Pruebas unitarias del catálogo y E2E de activación, cartas 1–3, 9, PNJ y rescate; manuales ES/EN y README actualizados. | `gilGaroth.test.js`, `batalla-gil-garoth.spec.js`, `README.md`, `TUTORIAL*.md` |

```text
Unit       337 tests
E2E        254 tests
```

## Iteración 448 — Jinetes de la Guerra y consecuencias del Encuentro Final

| Cambio | Detalle | Archivos |
|---|---|---|
| **Renombres** | `plague_horsemen` pasa a “Jinete de la Peste - Encuentro Inicial”; `death_horsemen` a “Jinete de la Guerra - Encuentro Inicial”; nuevo `death_horsemen_final` como “Jinete de la Guerra - Encuentro Final”, con traducciones ES/EN. | `enemies.js`, `es.json`, `en.json` |
| **Consecuencias finales** | Al invocar al Jinete de la Guerra - Encuentro Final comprueba Ojo Herido y Pata Herida (pregunta si faltan). Si se confirman, ofrece devolver runas azul/verde o naranja/rojo del medidor y eliminar la consecuencia, de forma opcional e independiente. | `InitTracker.jsx`, `GameContext.jsx` |
| **Runas al medidor** | Nueva acción `returnRunesToBag(colors)` que mueve las fichas usadas del medidor a la bolsa y ajusta los contadores de runas. | `GameContext.jsx` |
| **Pruebas y documentación** | 3 pruebas E2E de pregunta/confirmación, devolución de runas y rechazo; README, tutorial ES/EN y esta revisión actualizados. | `jinete-guerra-final.spec.js`, `enemiesApocalypse.test.js` |

```text
Unit       337 tests
E2E        257 tests
```

## Iteración 449 — Control de volteo de Incursión Atroz y acciones de la ficha

| Cambio | Detalle | Archivos |
|---|---|---|
| **Evitar volteo automático** | Nuevo interruptor en la parte inferior de la vista ampliada de Incursión Atroz (“No voltear al llegar su turno”). El estado `preventTurnFlip` persiste con la carta e impide el volteo automático al activarse su turno; el botón Voltear manual sigue disponible. | `RuneCard.jsx`, `initRunesContext.jsx`, `InitTracker.jsx`, i18n |
| **Acciones compactas** | La barra inferior de la ficha se reorganizó en dos filas: Voltear y Aplicar efecto como botones de estado a dos columnas, la casilla de Atroz a ancho completo y Eliminar/Cerrar en la fila final. Todas las funciones actuales se mantienen. | `RuneCard.jsx` |
| **Pruebas y documentación** | Nueva prueba E2E de activación, persistencia tras recargar y volteo manual; README y tutorial ES/EN actualizados. | `incursion-atroz-volteo.spec.js` |

```text
Unit       337 tests
E2E        258 tests
```

## Iteración 450 — Fragmento de Alma y limpieza de estados en Apocalipsis

| Cambio | Detalle | Archivos |
|---|---|---|
| **Nuevo estado** | Añadido `FRAGMENTO_DE_ALMA` a los estados alterados, junto a Inspiración, con máximo 1, solo para héroes y el icono `fragmento_de_alma.png`. | `estadosAlterados.js`, i18n |
| **Limpieza por campaña** | La limpieza de aventura secuencial y los pasos de escena que conservan recursos ahora dependen de la campaña: en Apocalipsis solo conservan Fragmento de Alma; en el resto, Escudo, Ki, Concentración, Fruto de Vida, Furia y Entropía. | `InitTracker.jsx`, `estadosAlterados.js` |
| **Textos y pruebas** | Texto del diálogo de Aventura Secuencial actualizado para Apocalipsis; pruebas unitarias del catálogo/limpieza y prueba E2E de Aventura Secuencial en Apocalipsis. | `es.json`, `en.json`, `estadosAlterados.test.js`, `aventura-secuencial-apocalipsis.spec.js`, tutoriales ES/EN |

```text
Unit       339 tests
E2E        259 tests
```

## Iteración 451 — Varias incursiones y monstruo de escenario por carta

| Cambio | Detalle | Archivos |
|---|---|---|
| **Varias cartas de incursión** | En Apocalipsis pueden añadirse varias cartas de incursión distintas (hasta 3 cartas de escenario), cada una con su propio `scenarioMonsterId`. | `TopMenu.jsx`, `InitTracker.jsx` |
| **Monstruo por carta** | La vista ampliada de una incursión que necesita monstruo de escenario muestra un panel bajo las Fichas de Tiempo con imagen y selector para cambiar el monstruo asignado; persiste en `initRunesState`. | `RuneCard.jsx`, `initRunesContext.jsx` |
| **Exclusiones aleatorias** | El menú Escenario lista los monstruos seleccionados (global, asignados a cartas y guardia de Bloqueo), sus bases y cartas asociadas. Sus enemigos base y versiones con la misma imagen quedan excluidos del sorteo aleatorio; el selector manual sigue permitiendo invocarlos. | `scenarioEnemyRandom.js`, `TopMenu.jsx`, `InitTracker.jsx` |
| **Resolución** | Las incursiones usan el monstruo asignado a la carta (con respaldo en el monstruo global) al resolver/esbirros. | `InitTracker.jsx` |
| **Pruebas y textos** | 2 pruebas unitarias de exclusiones combinadas y 2 E2E de varias incursiones y cambio de monstruo; tutoriales ES/EN y README actualizados. | `scenarioEnemyRandom.test.js`, `incursiones-multiples.spec.js`, `es.json`, `en.json` |

```text
Unit       341 tests
E2E        261 tests
```

## Iteración 452 — Foco estable en las cartas del Jinete de la Peste

| Cambio | Detalle | Archivos |
|---|---|---|
| **Foco del modal** | Al abrirse la carta ampliada el foco solo se coloca una vez en el botón Cerrar; los re-renders del temporizador ya no lo roban al selector de nodos, por lo que el desplegable puede permanecer abierto y permite elegir otro nodo. | `CommanderCardModal.jsx` |
| **Prueba de regresión** | E2E que activa un turno, abre la carta `boss_34`, enfoca el selector de nodos, espera 1,5 s y comprueba que mantiene el foco, el modal sigue abierto y la selección cambia. | `mazo-jinete-peste.spec.js` |

```text
Unit       341 tests
E2E        262 tests
```

## Iteración 453 — Límites de Gil Garoth, PNJ en columna y aviso de escenario

| Cambio | Detalle | Archivos |
|---|---|---|
| **Panel de generación** | Las fichas de generación y las fichas PNJ de Gil Garoth quedan centradas; los PNJ se apilan en columna bajo su ficha de generación. | `GenerationPointsBar.jsx` |
| **Límites de invocación** | `createGilGarothSummonLimits` y `summonGilGarothEnemy` aplican 4 por enemigo y 12 en total a todas las cartas 3/5/7/9 del mazo, actualizando el recuento tras cada colocación. | `InitTracker.jsx` |
| **Aviso en Escenario** | Con Gil Garoth activo, el menú Escenario muestra los esbirros excluidos y sus monstruos base; nuevas claves `gilGarothScenarioExclusions` en ES/EN. | `TopMenu.jsx`, `es.json`, `en.json` |
| **Pruebas** | E2E ampliadas: geometría centrada y PNJ en columna, límites de las cartas 3/5/7 y aviso de esbirros excluidos en Escenario. | `batalla-gil-garoth.spec.js` |

```text
Unit       341 tests
E2E        264 tests
```

## Iteración 454 — Elección de color de runas para el Jinete de la Guerra

| Cambio | Detalle | Archivos |
|---|---|---|
| **Diálogo de opciones** | `appConfirm` acepta `choices`; `ConfirmDialog` muestra botones de opción y resuelve el valor elegido. | `appDialogs.js`, `AppDialogHost.jsx`, `ConfirmDialog.jsx` |
| **Runas del Encuentro Final** | Para Ojo Herido se elige entre azul y verde; para Pata Herida entre naranja y rojo. Solo se devuelve al medidor el color elegido; **No hacerlo** conserva la consecuencia y las runas. | `InitTracker.jsx`, `es.json`, `en.json` |
| **Pruebas** | E2E actualizadas con elección de color y prueba de cancelación. | `jinete-guerra-final.spec.js` |

```text
Unit       341 tests
E2E        265 tests
```

## Iteración 458 — Enemigos acumulativos por héroes en las escenas de Apocalipsis

| Cambio | Detalle | Archivos |
|---|---|---|
| **Líneas incrementales** | Las escenas del Acto 1 de Apocalipsis guardan en `enemiesByHeroes` solo las invocaciones añadidas en cada tramo; el motor suma las líneas 1..N al activar la escena, por lo que ya no se duplican enemigos. | `src/data/scenes.js` |
| **Pruebas** | La prueba unitaria acumula las líneas 1..héroes y comprueba capítulos 1, 2 y 3; el E2E añade un caso con 2 héroes que verifica 4 enemigos (3 tipos distintos). | `src/data/scenes.test.js`, `tests/e2e/escenas-apocalipsis.spec.js` |

```text
Unit       345 tests
E2E        270 tests
```

## Iteración 457 — Escenas del Acto 1 de Apocalipsis

| Cambio | Detalle | Archivos |
|---|---|---|
| **Actos y banderas** | Las escenas de Apocalipsis se agrupan por acto; las cuatro banderas (Peste, Guerra, Hambre, Muerte) son iconos de grupo y tema de fondo de los jefes correspondientes. | `apocalypseActs.js`, `TopMenu.jsx`, `BossBanner.jsx`, `ModalEnemyCard.jsx`, `assets/scenes/apocalypse-act-1..4.webp` |
| **Acto 1: Peste** | Capítulos 1, 2, 3, 4A, 4B y 5 con runas de Caza/Influencia Creciente, 5 runas de cada color, Nodos de Oscuridad activos, Incursión Atroz + Portador de Peste en escenario, La Muerte se Acerca, Nube Letal y enemigos acumulativos por héroes. | `scenes.js`, `es.json`, `en.json` |
| **Secuenciales de Apocalipsis** | `sequential` aplica la limpieza de aventura secuencial al activar la escena y conserva `INSPIRACION` + `FRAGMENTO_DE_ALMA`. | `InitTracker.jsx`, `estadosAlterados.js` |
| **Selector de enemigos** | Las escenas pueden fijar comportamiento (p. ej. Bruja Sombría Campeón estándar) y los enemigos por héroes son acumulativos. | `InitTracker.jsx`, `scenes.js` |
| **Pruebas** | 4 pruebas unitarias de escenas y 4 E2E del Acto 1, además de 4 E2E secuenciales actualizadas. | `scenes.test.js`, `escenas-apocalipsis.spec.js`, `aventura-secuencial-apocalipsis.spec.js` |

```text
Unit       345 tests
E2E        269 tests
```

## Iteración 455 — Liberar el monstruo de escenario anterior al cambiarlo

| Cambio | Detalle | Archivos |
|---|---|---|
| **Cambio de monstruo** | Al cambiar el monstruo asignado desde la vista ampliada de una incursión, si el monstruo global seleccionado era el anterior, se actualiza al nuevo; el anterior deja de aparecer como seleccionado cuando ninguna otra carta lo usa. | `RuneCard.jsx` |
| **Pruebas** | Prueba E2E ampliada: tras cambiar el monstruo de Atroz, el menú Escenario muestra solo el nuevo; al cambiarlo de nuevo se libera el intermedio y persiste tras recargar. | `incursiones-multiples.spec.js` |

```text
Unit       341 tests
E2E        265 tests
```

## Iteración 456 — Traducción inglesa de Fragmento de Alma

| Cambio | Detalle | Archivos |
|---|---|---|
| **Nombre inglés** | «Fragmento de Alma» pasa a mostrarse como **Soul Shard** en inglés, manteniendo «Fragmento de Alma» en español. | `en.json`, `compendium.js`, `TUTORIAL.en.md` |
| **Prueba** | Añadida comprobación unitaria del nombre inglés `SOUL SHARD`. | `estadosAlterados.test.js` |

```text
Unit       341 tests
E2E        265 tests
```

## Iteración 459 — La Incursión Atroz cuenta los Nodos de Oscuridad

| Cambio | Detalle | Archivos |
|---|---|---|
| **Pilas de runas** | `getActiveRunePilesForCard` devuelve la unión de las pilas de Oscuridad activas y los Nodos de Oscuridad activos, por lo que la Incursión Atroz encuentra la runa manifestada en un Nodo de Oscuridad. | `src/pages/InitTracker.jsx` |
| **Cartas de Despertar** | Incansable y Atroz declaran `spawnSource: 'pile'` para que resuelvan la comprobación de pilas de runas. | `src/data/incursionDespertar.js` |
| **Pruebas** | Nueva E2E de Incursión Atroz con un Nodo de Oscuridad activo; prueba unitaria de `spawnSource`; documentación actualizada. | `incursiones-multiples.spec.js`, `incursionDespertar.test.js`, `README.md`, `TUTORIAL*.md` |

```text
Unit       345 tests
E2E        271 tests
```

## Iteración 461 — Nombres de escenas especiales y menú sin número de capítulo

| Cambio | Detalle | Archivos |
|---|---|---|
| **Escenas del juego base** | El Capítulo 2b pasa a llamarse «Escena: Una Audiencia con su Majestad» / *Scene: An Audience With Your Majesty*. | `src/i18n/es.json`, `src/i18n/en.json`, `src/data/scenes.js` |
| **Escenas de Despertar** | El Capítulo 8b pasa a llamarse «Escena: Enfrentamiento Final» / *Scene: Final Showdown*. | `src/i18n/es.json`, `src/i18n/en.json`, `src/data/scenes.js` |
| **Eventos especiales** | Todas las escenas con nombre «Evento Especial:» pasan a «Escena:» en español y «Scene:» en inglés, incluidos sus `titleEn` de respaldo. | `src/i18n/es.json`, `src/i18n/en.json`, `src/data/scenes.js` |
| **Menú de escenas** | Se elimina la insignia numérica de capítulo que aparecía delante del nombre de cada escena. | `src/components/TopMenu.jsx` |
| **Pruebas** | Nueva E2E para el renombrado base y ausencia del número; comprobación del rótulo de la escena 8b. | `tests/e2e/escenas.spec.js`, `tests/e2e/escenas-nuevas.spec.js` |

```text
Unit       345 tests
E2E        272 tests
```

## Iteración 460 — Fondo de carta en el panel de La Muerte se Acerca

| Cambio | Detalle | Archivos |
|---|---|---|
| **Estilo del panel** | El panel lateral de La Muerte se Acerca usa el arte de la carta (`PALE_DEATH_ARTWORK`) como fondo con degradado oscuro, icono y controles con contraste adaptado. | `PaleDeathBar.jsx` |
| **Prueba** | La E2E existente comprueba que el panel aplica la imagen de fondo de la carta. | `muerte-se-acerca.spec.js` |

```text
Unit       345 tests
E2E        271 tests
```


## Iteración 462 — Jerarquía Acto → Capítulo → Escena

| Cambio | Detalle | Archivos |
|---|---|---|
| **Jerarquía de escenas** | Nueva utilidad que asocia las escenas con letra (02b, 02c, 08b, 1b, 3b…) como hijas de su capítulo numérico y deja los capítulos 4A, 4B y 5 de Apocalipsis como independientes. | `src/utils/sceneHierarchy.js`, `src/utils/sceneHierarchy.test.js` |
| **Menú Capítulos** | El menú «Escenas» pasa a llamarse **Capítulos / Chapters**. Cada grupo muestra Acto (solo Apocalipsis) → Capítulo → Escena; el capítulo principal y sus escenas hijas se activan por separado. | `src/components/TopMenu.jsx`, `src/i18n/es.json`, `src/i18n/en.json` |
| **Pruebas** | Nueva prueba unitaria de jerarquía (348 unitarias) y actualización de pruebas E2E para el nuevo nombre de menú y botones de capítulo/escena. | `tests/e2e/escenas*.spec.js` |
| **Documentación** | README y tutorial ES/EN actualizados con la jerarquía y el nuevo nombre del menú. | `README.md`, `docs/TUTORIAL.md`, `docs/TUTORIAL.en.md` |

```text
Unit       348 tests
E2E        272 tests
```

## Iteración 463 — Menú Aliados

| Cambio | Detalle | Archivos |
|---|---|---|
| **Menú** | El botón superior «Compañeros» pasa a llamarse **Aliados** (inglés **Allies**) y cambia el icono de huella a un grupo de aliados (`GiThreeFriends`) para distinguirlo del tipo de unidad Compañero. | `TopMenu.jsx`, `CompanionPicker.jsx`, `i18n` |
| **Textos** | El título del panel y las referencias al menú en la ficha de héroe usan «Aliados / Allies»; los nombres de los tipos (Compañeros, Mascotas, etc.) no cambian. | `es.json`, `en.json`, `ModalHeroCard.jsx` |
| **Documentación y pruebas** | Tutorial ES/EN y README actualizados; pruebas E2E de compañeros y seguidores ajustadas al nuevo nombre de menú y diálogo. | `docs/TUTORIAL*.md`, `README.md`, `tests/e2e/companeros.spec.js`, `tests/e2e/seguidores-apocalipsis.spec.js` |

```text
Unit       348 tests
E2E        272 tests
```

## Iteración 464 — Nueva vista previa social internacional

| Cambio | Detalle | Archivos |
|---|---|---|
| **Tarjeta social** | Nueva imagen 1200×630 con el estilo actual de la app: fondo esmeralda oscuro, tipografía Grenze Gotisch, marca **Chronicles of Drunagor · Turn Tracker**, lema en inglés, tablero mock con iniciativa, ficha de héroe, Jinete de la Peste y Acto 1: Peste. | `public/social-preview.jpg` |
| **Metadatos** | Open Graph y Twitter/X pasan a título, descripción, locale y texto alternativo en inglés (`en_US` con `es_ES` alternativo) para una vista previa más internacional. | `index.html`, `src/socialPreview.test.js` |
| **Pruebas** | Comprobación unitaria del título y sitio en inglés; la E2E previa valida que la imagen JPEG se sirve con las dimensiones 1200×630. | `src/socialPreview.test.js`, `tests/e2e/social-preview.spec.js` |

```text
Unit       348 tests
E2E        272 tests
```

## Iteración 465 — Favicon con la bandera esmeralda

| Cambio | Detalle | Archivos |
|---|---|---|
| **Favicon** | Nuevo icono vectorial inspirado en la bandera adjunta: fondo de bandera esmeralda oscura, emblema de calavera con espada y llamas laterales en verde menta, marco y resplandor suaves. | `public/favicon.svg` |
| **Iconos derivados** | Regenerados `favicon-16x16.png`, `favicon-32x32.png`, `favicon.ico` (16/32/48), `apple-touch-icon.png`, `android-chrome-192x192.png` y `android-chrome-512x512.png`. | `public/` |
| **Documentación** | Nueva iteración documentada; sin cambios de lógica ni de pruebas. | `docs/REVISION-ARQUITECTURA.md` |

```text
Unit       348 tests
E2E        272 tests
```

## Iteración 466 — Escenas en inglés como Cutscene

| Cambio | Detalle | Archivos |
|---|---|---|
| **Terminología** | Las escenas hijas de capítulo pasan de «Scene» a **Cutscene** en inglés: contadores (`cutscenes` / `cutscene`), acción (`Activate cutscene`), seguidores (`Cutscene followers`) y títulos (`Cutscene: …`). | `src/i18n/en.json`, `src/data/scenes.js` |
| **Descripciones** | Textos que hablaban de «scene enemies» o «normal scene» pasan a «cutscene enemies» y «normal cutscene». | `src/i18n/en.json` |
| **Documentación y pruebas** | Tutorial inglés actualizado a la jerarquía Act → Chapter → Cutscene; nueva prueba unitaria de terminología (349 unitarias). | `docs/TUTORIAL.en.md`, `src/data/scenes.test.js` |

```text
Unit       349 tests
E2E        272 tests
```

## Iteración 467 — Vida de jefes con ±10

| Cambio | Detalle | Archivos |
|---|---|---|
| **Botones de vida** | La ficha ampliada de los jefes añade **−10** y **+10** a los controles de vida existentes; en pantallas pequeñas se colocan en dos filas. El resto de enemigos mantiene solo −5/−1/+1/+5. | `src/components/ModalEnemyCard.jsx` |
| **Pruebas** | Nueva prueba E2E sobre la ficha de un jefe: botones visibles y ajuste 30 → 20 → 30. | `tests/e2e/vida-jefe.spec.js` |

```text
Unit       349 tests
E2E        273 tests
```

## Iteración 468 — Jefes de los jinetes actualizados

| Cambio | Detalle | Archivos |
|---|---|---|
| **Base de datos** | Catálogo actualizado con los jefes de los cuatro jinetes: `war_horsemen`, `war_horsemen_final`, `death_horsemen_final`, `plague_horsemen`, `plague_horsemen_final`, `famine_horsemen`, `famine_horsemen_final` y `famine_horsemen_rematch`. Corregidos el id duplicado de La Revancha y los retratos intercambiados de Guerra/Muerte. | `src/data/enemies.js`, `src/data/expansions.js`, `src/data/apocalypseActs.js` |
| **Traducciones y reglas** | Nombres ES/EN de los nuevos jefes y asignación a su acto. Los encuentros finales con cubos piden trauma y maldición; La Revancha no. Las consecuencias Ojo Herido/Pata Herida se activan en el Encuentro Final de Guerra. | `src/i18n/es.json`, `src/i18n/en.json`, `src/pages/InitTracker.jsx` |
| **Pruebas** | Unitarias de catálogo, duplicados y tema de acto; E2E del selector de Jefes, del Jinete de la Muerte Final y de La Revancha del Hambre. | `src/data/enemiesApocalypse.test.js`, `tests/e2e/jefes-jinetes.spec.js` |

```text
Unit       350 tests
E2E        276 tests
```

## Iteración 469 — Tipografía Drunagor e iconos de daño

| Cambio | Detalle | Archivos |
|---|---|---|
| **Tipografía** | La interfaz usa la fuente **Drunagor** (Lite 400 y Bold 700) como tipo de letra normal; la marca mantiene Grenze Gotisch. | `src/assets/fonts/`, `src/index.css` |
| **Iconos de daño** | Componente `RulesText` que inserta el icono de **Daño de Ataque** o **Daño de Hechizo** cuando se nombran en ES/EN y consume los huecos `( )` de KI/SIGILO. Aplicado a compendio, auras, consecuencias, estados, efectos, fichas de enemigo, runas y mazos. | `src/components/RulesText.jsx` y componentes de fichas/menús |
| **Pruebas** | 5 unitarias de `RulesText` y E2E de fuente cargada + iconos en el Compendio. | `src/components/RulesText.test.js`, `tests/e2e/fuentes-iconos.spec.js` |

```text
Unit       355 tests
E2E        277 tests
```

## Iteración 470 — Alta manual de Jefes y limpieza del medidor

| Cambio | Detalle | Archivos |
|---|---|---|
| **Pregunta al añadir Jefe** | Al añadir un Jefe manualmente desde el menú se pregunta si se limpia el **Medidor de Iniciativa de Enemigos** o se conserva el estado actual. **Limpiar** retira enemigos y runas colocadas; **Dejar actual** conserva ambos. Los jefes invocados por escenas mantienen la limpieza automática. | `src/pages/InitTracker.jsx`, `src/i18n/es.json`, `src/i18n/en.json` |
| **Pruebas** | Nueva E2E de conservación y limpieza del medidor; actualizadas las pruebas existentes de alta manual de jefes. | `tests/e2e/jefe-medidor.spec.js`, `tests/e2e/helpers.js` y pruebas de jefes |

```text
Unit       355 tests
E2E        278 tests
```

## Iteración 471 — Mazo de ataque del Jinete de la Guerra

| Cambio | Detalle | Archivos |
|---|---|---|
| **Cartas** | Añadidas las cinco cartas `boss_36`–`boss_40` con runas/posiciones y traducciones ES/EN: Nudo Místico (azul/arriba), Carga con Montura (naranja/arriba), Estampida de la Mantícora (gris/arriba), Orden de la Señora de la Guerra (rojo/abajo) y Cadenas Infernales (verde/abajo). | `src/data/cartasEspeciales.js`, `src/i18n/es.json`, `src/i18n/en.json` |
| **Presentación** | Arte propio `card-war-horseman.webp`; resaltado de palabras clave; cálculo de `{X+2}`, `{X+3}` y `{X_HALF}`; reutilización de Enlazar/Desenlazar y Absorber Nodo; botón de invocación de `floor(X/2)` Espectros de Garoth con límites de 4 por enemigo y 12 en total. | `src/components/CommanderCard.jsx`, `src/components/CommanderCardModal.jsx`, `src/components/track/TrackSlot.jsx`, `src/pages/InitTracker.jsx` |
| **Pruebas** | Unitarias de las cinco cartas y el Encuentro Final compartiendo mazo; E2E de mazo, nodos, valores X, invocación y ficha final. | `src/data/cartasEspeciales.test.js`, `tests/e2e/mazo-jinete-guerra.spec.js`, `tests/e2e/jinete-guerra-final.spec.js` |

```text
Unit       358 tests
E2E        280 tests
```

## Iteración 472 — Aura Imponente del Jinete de la Guerra

| Cambio | Detalle | Archivos |
|---|---|---|
| **Aura de jefe** | Añadida **Aura Imponente / Imposing Aura** al catálogo de auras pasivas de Apocalipsis y enlazada a los Encuentros Inicial y Final del Jinete de la Guerra. Se muestra en el panel de auras del jefe y en su ficha ampliada igual que **Aura Enfermiza**. | `src/data/enemies/auras.js`, `src/data/enemies.js`, `src/i18n/es.json`, `src/i18n/en.json` |
| **Activación al Recobrar** | Cada vez que un Héroe pulsa **Recobrar**, si hay un jefe con Aura Imponente y Esbirros en juego, se activa el Esbirro con más salud. En caso de empate, un diálogo deja que el Líder del Grupo elija el Esbirro; el turno extra queda encolado en el cursor de turno y se anuncia con un aviso. | `src/utils/enemyAuras.js`, `src/components/track/ModalHeroCard.jsx`, `src/pages/InitTracker.jsx` |
| **Pruebas** | Unitarias de detección del aura, selección del Esbirro más fuerte y empates; E2E de aviso, activación y elección en empate. | `src/utils/enemyAuras.test.js`, `src/data/enemiesApocalypse.test.js`, `tests/e2e/aura-imponente.spec.js` |

```text
Unit       361 tests
E2E        282 tests
```

## Iteración 473 — Fichas de Mecánica Especial en Apocalipsis

| Cambio | Detalle | Archivos |
|---|---|---|
| **Estado y contador** | Añadido el estado oculto `MECANICA_ESPECIAL` con el icono `mecanica_especial.png`, máximo 4 y reducción de 1 al inicio del turno de la carta; utilidades `getSpecialMechanicTokenCount` y `decrementSpecialMechanicTokens`. | `src/data/estadosAlterados.js`, `src/utils/specialMechanicTokens.js` |
| **Panel de carta** | Las cartas de runa e incursión de Apocalipsis muestran un panel morado para añadir, quitar o reiniciar fichas, sin opción de saltar turno; el contador aparece como insignia sobre la carta. Al agotarse se muestra un aviso y se registra en el historial. | `src/components/track/RuneCard.jsx`, `src/pages/InitTracker.jsx`, `src/i18n/es.json`, `src/i18n/en.json` |
| **Pruebas** | 3 unitarias del contador y 2 E2E de gestión, persistencia, aviso al agotarse y ocultación fuera de Apocalipsis. | `src/utils/specialMechanicTokens.test.js`, `tests/e2e/fichas-mecanica-especial.spec.js` |

```text
Unit       364 tests
E2E        284 tests
```

## Iteración 474 — Icono de capítulos secuenciales

| Cambio | Detalle | Archivos |
|---|---|---|
| **Icono y tooltip** | Los capítulos con `sequential: true` de cualquier expansión muestran el sello rojo junto al título, con `title`/`aria-label` explicando la limpieza y conservación de recursos; las escenas hijas y capítulos normales no lo muestran. | `src/components/TopMenu.jsx`, `src/assets/assets_logo/secuencial.webp`, `src/i18n/es.json`, `src/i18n/en.json` |
| **Pruebas** | E2E de presencia del icono y su explicación en los tres capítulos secuenciales de Apocalipsis y ausencia en un capítulo normal y una escena hija. | `tests/e2e/escenas-apocalipsis.spec.js` |

```text
Unit       364 tests
E2E        285 tests
```

## Iteración 475 — Llamada a las Armas

| Cambio | Detalle | Archivos |
|---|---|---|
| **Mecánica especial** | Nueva mecánica de Apocalipsis activable desde Eventos, con entorno `active/pnjs` persistido en `gameState`, dos columnas de PNJ heridos, fondo de barricada y panel lateral junto al track. | `src/data/callToArms.js`, `src/components/track/CallToArmsPanel.jsx`, `src/context/GameContext.jsx`, `src/components/TopMenu.jsx`, `src/pages/InitTracker.jsx` |
| **Rescatar** | Comprueba Aliada Avernal / Aliado Umbraliano, pregunta si no consta, añade la consecuencia e invoca la Acompañante Cohort correspondiente; si se rechaza, elimina solo el PNJ. Se reutiliza la lógica de rescate de Gil Garoth. | `src/pages/InitTracker.jsx`, `src/data/gilGaroth.js` |
| **Pruebas y manual** | Prueba unitaria del catálogo de PNJ, tres pruebas E2E (panel/columnas/quitado, rescatar con y sin consecuencia) y actualización de README y tutoriales ES/EN. | `src/data/callToArms.test.js`, `tests/e2e/llamada-armas.spec.js`, `README.md`, `docs/TUTORIAL.md`, `docs/TUTORIAL.en.md` |

```text
Unit       365 tests
E2E        288 tests
```

## Iteración 476 — Guarida de la Guerrera

| Cambio | Detalle | Archivos |
|---|---|---|
| **Volteo de la carta** | Al añadir una carta de runa desde el menú se conservan todos sus campos (`flipAtTurnEnd`, `timeStartsOnTurn`, etc.); la Guarida de la Guerrera se voltea correctamente al terminar su turno. | `src/pages/InitTracker.jsx` |
| **Invocaciones de la cara A y B** | La cara A invoca Espectros de Garoth (1/2/3 según héroes) con los límites de 4 por enemigo y 12 en total. La cara B muestra dos botones independientes (Surcadora Avernal y Condotiero Umbraliano) y consulta las consecuencias Enemiga/Aliada Avernal y Enemigo/Aliado Umbraliano para invocar un enemigo o un Acompañante Cohort; si faltan, pregunta una sola vez y guarda las respuestas afirmativas. | `src/components/track/RuneCard.jsx`, `src/pages/InitTracker.jsx`, `src/components/track/TrackSlot.jsx`, `src/i18n/es.json`, `src/i18n/en.json` |
| **Ficha de Generación** | Si la runa robada para una invocación es azul, el Líder elige una de las Fichas de Generación disponibles; el selector reutiliza el diálogo de elección de Gil Garoth. | `src/components/track/GilGarothGenerationChoice.jsx`, `src/pages/InitTracker.jsx` |
| **Pruebas y manual** | Pruebas E2E de volteo desde el menú, invocaciones por consecuencias, elección de ficha azul, creación de Acompañantes y actualización de README y tutoriales ES/EN. | `tests/e2e/runas-apocalipsis-ajustes.spec.js`, `README.md`, `docs/TUTORIAL.md`, `docs/TUTORIAL.en.md` |

```text
Unit       365 tests
E2E        291 tests
```
## Iteración 477 — Fondos de acto en los retratos de los jinetes

| Cambio | Detalle | Archivos |
|---|---|---|
| **Fondo de acto en el retrato** | `EnemyPortraitBackdrop` acepta `enemyId` y aplica la bandera del acto del jinete como fondo de su imagen en el banner del jefe, el track y la ficha ampliada, con degradado y posición ajustados a la silueta horizontal del jefe. | `src/components/track/EnemyPortraitBackdrop.jsx`, `src/components/track/BossBanner.jsx`, `src/components/track/EnemyCard.jsx`, `src/components/ModalEnemyCard.jsx` |
| **Temas de acto** | Cada tema de Apocalipsis define `portraitGradient` y `portraitPosition`; el banner y el modal reutilizan sus gradientes de acto con la bandera y la posición adaptada. | `src/data/apocalypseActs.js` |
| **Pruebas y manual** | La prueba E2E de escenas comprueba que el retrato del banner y el de la ficha ampliada llevan `data-act-theme` y la bandera del acto; README y tutoriales ES/EN documentan el estilo. | `tests/e2e/escenas-apocalipsis.spec.js`, `README.md`, `docs/TUTORIAL.md`, `docs/TUTORIAL.en.md` |

```text
Unit       365 tests
E2E        291 tests
```

## Iteración 478 — Guarida de la Guerrera: invocación automática y consecuencias

| Cambio | Detalle | Archivos |
|---|---|---|
| **Invocación automática** | Al resolver el turno de la carta, la cara A invoca automáticamente los Espectros de Garoth que correspondan y la cara B invoca según las consecuencias del grupo; los botones manuales se mantienen. | `src/pages/InitTracker.jsx` |
| **Momento de comprobar consecuencias** | La comprobación de las consecuencias Enemiga/Aliada Avernal y Enemigo/Aliado Umbraliano se hace al empezar el turno de la cara B por primera vez, no al voltear la carta desde la cara A ni al pulsar el botón de volteo. | `src/pages/InitTracker.jsx`, `src/components/track/RuneCard.jsx`, `src/components/track/TrackSlot.jsx` |
| **Pruebas y manual** | Nuevas pruebas E2E de invocación automática en caras A y B y del momento de comprobar las consecuencias; README y tutoriales ES/EN actualizados. | `tests/e2e/runas-apocalipsis-ajustes.spec.js`, `README.md`, `docs/TUTORIAL.md`, `docs/TUTORIAL.en.md` |

```text
Unit       365 tests
E2E        294 tests
```

## Iteración 480 — Acto 2 de Apocalipsis

| Cambio | Detalle | Archivos |
|---|---|---|
| **Capítulos 6 a 9** | Añadidos El León y El Cordero (Influencia Creciente A, Batalla por Gil Garoth, 6 runas de cada color, 6 Nodos activos, fichas de generación y enemigos acumulativos), La Caída (Oscuridad de Caza A con ficha de mecánica especial y Nodo activo), Asaltando el Hogar de la Jinete (secuencial, Llamada a las Armas con 2 PNJ heridos, Atroz con Espectro de Garoth y enemigos acumulativos) y El Festival Nefasto (secuencial, Guarida de la Guerrera A, fichas de generación y Jinete de la Guerra Final). | `src/data/scenes.js`, `src/pages/InitTracker.jsx`, `src/context/GameContext.jsx`, `src/i18n/es.json`, `src/i18n/en.json` |
| **Cutscenes** | Cambiando el Curso / Turning The Tide invoca al Jinete de la Guerra Inicial en una escena hija; Sepultura Desenterrada configura Incursión Atroz cara B con Espectro de Garoth y la opción de no voltear; Un Momento Liberador añade al Comandante Lovers con PC 2, multiplicador 2 y baraja estándar. | `src/data/scenes.js` |
| **Pruebas y manual** | Pruebas unitarias de datos y jerarquía del Acto 2 y pruebas E2E para los capítulos 6-9, sus cutscenes y la activación de mecánicas; README y tutoriales ES/EN actualizados. | `src/data/scenes.test.js`, `src/utils/sceneHierarchy.test.js`, `tests/e2e/escenas-apocalipsis.spec.js`, `README.md`, `docs/TUTORIAL.md`, `docs/TUTORIAL.en.md` |

```text
Unit       370 tests
E2E        299 tests
```

## Iteración 479 — Colores de runa en las preguntas del Jinete de la Guerra Final

| Cambio | Detalle | Archivos |
|---|---|---|
| **Botones de color** | Las preguntas de devolución de runas del Jinete de la Guerra - Encuentro Final mapean ahora los cuatro colores a sus estilos (`azul`, `verde`, `naranja` y `rojo`); la segunda pregunta (Pata Herida) muestra los botones Naranja y Rojo con su color correspondiente. | `src/pages/InitTracker.jsx` |
| **Pruebas** | La prueba E2E del Encuentro Final comprueba las clases de color de Azul, Naranja y Rojo. | `tests/e2e/jinete-guerra-final.spec.js` |

```text
Unit       365 tests
E2E        294 tests
```


## Iteración 481 — Gestión del mazo del Jabalí Parpadeante

| Cambio | Detalle | Archivos |
|---|---|---|
| **Robar carta** | El botón Robar del panel del Jabalí abre ahora la carta robada en el modal correspondiente, en lugar de limitarse a descontarla del mazo. | `src/pages/InitTracker.jsx`, `src/components/track/FlickeringBoarCardModal.jsx` |
| **Gestión del mazo** | El panel admite Barajar (reordena las cartas restantes) y Reiniciar (restaura las 8 cartas, limpia descartes y ciclos y conserva el enemigo asociado). | `src/utils/flickeringBoarDeck.js`, `src/context/GameContext.jsx`, `src/components/track/CommanderDeckPanel.jsx`, `src/components/ModalEnemyCard.jsx` |
| **Pruebas** | Pruebas unitarias de barajar/reiniciar y E2E del Jabalí comprobando la apertura de la carta, barajar y reiniciar. | `src/utils/flickeringBoarDeck.test.js`, `tests/e2e/jabali.spec.js` |

```text
Unit       372 tests
E2E        299 tests
```

## Iteración 482 — Monstruos Distraídos, Mazo Monstruos Polimorfos y Hilo de Vida Compartido

| Cambio | Detalle | Archivos |
|---|---|---|
| **Monstruos Distraídos** | Nueva mecánica de Apocalipsis activable desde Eventos. Panel lateral con caras Distraído/Alerta, botón de volteo, opción interna Abatir desactivada por defecto y mazo de Comportamiento Errático. En Distraído los enemigos ocultan sus capacidades en la ficha ampliada y ofrecen robar carta; en Alerta se muestran con normalidad. Si estando en Alerta no quedan enemigos en el track, vuelve automáticamente a Distraído; un cambio manual de cara se respeta aunque el track esté vacío, y el menú de Eventos se cierra al activar las mecánicas para dejar visible el panel lateral. | `src/context/GameContext.jsx`, `src/components/track/UnawareMonstersPanel.jsx`, `src/components/ModalEnemyCard.jsx`, `src/components/track/EnemyCard.jsx`, `src/pages/InitTracker.jsx`, `src/components/TopMenu.jsx` |
| **Mazo Monstruos Polimorfos** | Nuevo mazo de 8 cartas compartido entre Monstruos Distraídos y la mecánica independiente del mismo nombre. Se puede robar desde el panel o desde la ficha de un enemigo; una carta FURIA robada desde la ficha activa a ese Monstruo con +2 de Ataque y +1 de Movimiento. Barajar, reiniciar y quitar desde Eventos. | `src/data/polymorphMonsterDeck.js`, `src/utils/polymorphMonsterDeck.js`, `src/components/track/PolymorphDeckPanel.jsx`, `src/components/track/PolymorphMonsterCardModal.jsx`, `src/pages/InitTracker.jsx` |
| **Hilo de Vida Compartido** | Pasiva de Apocalipsis que marca un snapshot de los enemigos presentes en el track. Los marcados que llegan a 0 de Vida se retienen mientras otro marcado siga vivo; cuando todos los marcados presentes están a 0 se retiran simultáneamente. Los invocados después no se marcan y desactivar la mecánica retira a los retenidos a 0 y restaura las reglas normales. Se añade eliminación agrupada funcional y se centraliza la muerte automática en `finalizeEnemyDeath`. | `src/context/InitEnemiesContext.jsx`, `src/utils/sharedLifeline.js`, `src/components/track/SharedLifelineNotice.jsx`, `src/pages/InitTracker.jsx`, `src/components/TopMenu.jsx` |
| **Versión y registro** | Versión 1.1.0 en `package.json` y `package-lock.json`; nuevo registro de cambios bilingüe con hitos 1.1.0 y 1.0.0 accesible desde un botón del pie de la portada. | `package.json`, `package-lock.json`, `src/data/changelog.js`, `src/components/ChangelogModal.jsx`, `src/components/SiteFooter.jsx`, `src/i18n/es.json`, `src/i18n/en.json` |
| **Pruebas y manual** | 14 pruebas unitarias nuevas y 8 E2E para paneles, volteo, capacidades ocultas, Abatir, auto-volteo, mazo compartido, FURIA, Hilo de Vida Compartido y registro de cambios. README y tutoriales ES/EN actualizados. | `src/utils/polymorphMonsterDeck.test.js`, `src/utils/sharedLifeline.test.js`, `tests/e2e/monstruos-polimorfos.spec.js`, `README.md`, `docs/TUTORIAL.md`, `docs/TUTORIAL.en.md` |

```text
Unit       386 tests
E2E        307 tests
```

## Iteración 483 — Ajustes de Abatir y Hilo de Vida Compartido

| Cambio | Detalle | Archivos |
|---|---|---|
| **Abatir en español** | La etiqueta de la opción interna de Monstruos Distraídos retira el aclarado inglés y queda como Abatir; Take Down se conserva en la interfaz inglesa. | `src/i18n/es.json`, `src/components/track/UnawareMonstersPanel.jsx`, `src/data/changelog.js` |
| **Hilo de Vida Compartido y turnos** | Las muertes automáticas de un marcado ya no dependen de que otro marcado siga vivo: el marcado a 0 se retiene siempre, incluso al llegar su turno o al resolver estados de inicio, y solo la retirada conjunta cuando todos los marcados presentes están a 0 puede eliminarlo. | `src/utils/sharedLifeline.js`, `src/pages/InitTracker.jsx`, `src/components/track/SharedLifelineNotice.jsx`, `src/components/ModalEnemyCard.jsx` |
| **Cartas especiales** | Se excluyen de la marca las cartas especiales sin Vida y los héroes caídos, tanto al activar como al leer insignias, listas, contadores y eliminaciones; los snapshots antiguos con esos UUID tampoco los cuentan. | `src/utils/sharedLifeline.js`, `src/components/TopMenu.jsx`, `src/components/track/SharedLifelineNotice.jsx`, `src/components/ModalEnemyCard.jsx`, `src/pages/InitTracker.jsx` |
| **Pruebas y manual** | 2 pruebas unitarias nuevas y 3 E2E nuevas sobre la retención al inicio del turno, la retención tras estados de inicio y la exclusión de cartas especiales. README y tutoriales ES/EN actualizados con la regla. | `src/utils/sharedLifeline.test.js`, `tests/e2e/monstruos-polimorfos.spec.js`, `README.md`, `docs/TUTORIAL.md`, `docs/TUTORIAL.en.md` |

```text
Unit       388 tests
E2E        310 tests
```

## Iteración 484 — Ayuda contextual de Abatir

| Cambio | Detalle | Archivos |
|---|---|---|
| **Ayuda contextual** | El texto completo de Abatir deja de mostrarse en el panel y se abre desde un pequeño icono de información: al pasar el puntero, al enfocarlo o al pulsarlo. Un clic lo fija y otro clic, Escape o un clic fuera lo cierran. | `src/components/track/UnawareMonstersPanel.jsx`, `src/i18n/es.json`, `src/i18n/en.json` |
| **Pruebas y manual** | 1 prueba E2E nueva para la ayuda al pasar el puntero y fijarla con clic. Registro de cambios, README y tutoriales ES/EN actualizados. | `tests/e2e/monstruos-polimorfos.spec.js`, `src/data/changelog.js`, `README.md`, `docs/TUTORIAL.md`, `docs/TUTORIAL.en.md` |

```text
Unit       388 tests
E2E        311 tests
```

## Iteración 486 — Monstruos Distraídos: cartas de comandante, Incursión Atroz y alerta por jefe

| Cambio | Detalle | Archivos |
|---|---|---|
| **Cartas de ataque ocultas** | En Distraído, las cartas de ataque de comandantes presentes en el track se muestran como carta boca abajo, tanto en la vista normal como en la simplificada. Al abrirlas ofrecen robar del mazo de Monstruos Polimorfos; una carta FURIA sigue aplicando la evolución al comandante de origen. Las cartas de jefe, overlord y héroes caídos no se ocultan. En Alerta todo vuelve a mostrarse con normalidad. | `src/utils/unawareMonsters.js`, `src/components/CommanderCard.jsx`, `src/components/CommanderCardModal.jsx`, `src/components/track/TrackSlot.jsx`, `src/pages/InitTracker.jsx`, `src/i18n/es.json`, `src/i18n/en.json` |
| **Incursión Atroz en Distraído** | Con Monstruos Distraídos activo y la cara Distraído, la Incursión Atroz no ejecuta su efecto: se marca como resuelta, registra un aviso y salta su turno sin voltear la runa; el autoavance se pospone igual que los saltos existentes. En Alerta se juega con normalidad. | `src/utils/unawareMonsters.js`, `src/pages/InitTracker.jsx`, `src/i18n/es.json`, `src/i18n/en.json` |
| **Invocar un jefe** | Al invocar un jefe con la mecánica activa y sin estar ya en Alerta, la cara cambia a Alerta y se muestra un aviso. La comprobación se centraliza en `handleManualEnemyAdd`, por lo que cubre la invocación manual, las escenas, los efectos y las invocaciones en cadena. | `src/pages/InitTracker.jsx`, `src/i18n/es.json`, `src/i18n/en.json` |
| **Pruebas y manual** | 4 pruebas unitarias nuevas para los predicados y 4 E2E para cartas ocultas, salto de Atroz en Distraído, Atroz normal en Alerta y cambio a Alerta al invocar un jefe. Registro de cambios, README y tutoriales ES/EN actualizados. | `src/utils/unawareMonsters.test.js`, `tests/e2e/monstruos-polimorfos.spec.js`, `src/data/changelog.js`, `README.md`, `docs/TUTORIAL.md`, `docs/TUTORIAL.en.md` |

```text
Unit       392 tests
E2E        315 tests
```

## Iteración 485 — Renombrado a Hilo de Vida Compartido

| Cambio | Detalle | Archivos |
|---|---|---|
| **Nombre en español** | La mecánica pasa a llamarse Hilo de Vida Compartido en la interfaz, los avisos, la ficha del enemigo, el mazo de eventos, el registro de cambios y la documentación en español. La insignia de la ficha pasa de VC a HVC. Los textos en inglés Shared Lifeline, las claves y los identificadores internos no cambian. | `src/i18n/es.json`, `src/data/changelog.js`, `src/components/TopMenu.jsx`, `src/components/track/EnemyCard.jsx`, `src/components/track/SharedLifelineNotice.jsx`, `src/components/ModalEnemyCard.jsx`, `src/pages/InitTracker.jsx`, `src/utils/sharedLifeline.js`, `README.md`, `docs/TUTORIAL.md`, `docs/REVISION-ARQUITECTURA.md` |
| **Pruebas** | Descripciones y comprobaciones E2E actualizadas al nuevo nombre, con verificación de la insignia HVC. Sin cambios en las reglas ni en las pruebas unitarias. | `tests/e2e/monstruos-polimorfos.spec.js`, `src/utils/sharedLifeline.test.js` |

```text
Unit       388 tests
E2E        311 tests
```

## Iteración 487 — Jefe Jinete del Hambre

| Cambio | Detalle | Archivos |
|---|---|---|
| **Aura Debilitada** | Nueva aura de las tres variantes del Jinete del Hambre (Inicial, Final y Revancha). El panel de auras del jefe la muestra con su texto y un botón Manifestar; cada acción Recobrar de un héroe manifiesta 1 runa y avisa en el track. Se añade la descripción bilingüe y el catálogo de auras de Apocalipsis pasa a tres. | `src/data/enemies/auras.js`, `src/data/enemies.js`, `src/utils/enemyAuras.js`, `src/components/track/BossAurasPanel.jsx`, `src/pages/InitTracker.jsx`, `src/i18n/es.json`, `src/i18n/en.json` |
| **Ventaja y maniobras evasivas** | Al invocar cualquiera de las variantes se comprueba el estado compartido Ventaja y, si no consta, se pregunta y se guarda con `withEstadoCompartido`. Si está activo, aparece un panel para contar las maniobras evasivas; el contador se guarda con la partida y se reinicia al invocar de nuevo al Jinete. | `src/utils/famineHorseman.js`, `src/context/GameContext.jsx`, `src/components/track/FamineHorsemanPanel.jsx`, `src/pages/InitTracker.jsx`, `src/i18n/es.json`, `src/i18n/en.json` |
| **Mazo de ataque** | Cinco cartas nuevas (Subyugación, Mal de Ojo, Carga Torrencial, Golpe Demoledor y Matar de Hambre) con X+4, mitad de X redondeada hacia arriba, 2 veces X, condiciones y recuperación por Fichas de Recurso descartadas a Alcance 1. Subyugación y Carga Torrencial reutilizan Absorber Nodo. Las variantes Final y Revancha comparten el mazo. El track usa la ilustración del Jinete del Hambre como fondo de las cinco cartas. | `src/data/cartasEspeciales.js`, `src/components/CommanderCard.jsx`, `src/components/CommanderCardModal.jsx`, `src/assets/attack-cards/card-famine-horseman.webp`, `src/utils/cardText.js`, `src/pages/InitTracker.jsx`, `src/i18n/es.json`, `src/i18n/en.json` |
| **Pruebas y manual** | 7 pruebas unitarias nuevas para el aura, la ventaja/contador, las X y las cartas, además de las comprobaciones E2E de aura, ventaja, mazo y Matar de Hambre. README, tutoriales ES/EN y registro de cambios actualizados. | `src/utils/famineHorseman.test.js`, `src/utils/cardText.test.js`, `src/data/cartasEspeciales.test.js`, `tests/e2e/jinete-hambre.spec.js`, `README.md`, `docs/TUTORIAL.md`, `docs/TUTORIAL.en.md`, `src/data/changelog.js` |

```text
Unit       399 tests
E2E        319 tests
```

## Iteración 488 — Hermanos Lorennor y Uldannor

| Cambio | Detalle | Archivos |
|---|---|---|
| **Invocación conjunta** | Los comandantes de escenario Héroe Lorennor y Héroe Uldannor se añaden a la vez: basta seleccionar a uno en el alta manual para que aparezca el otro, el modal de PC muestra ambos nombres, comparten el mismo valor de PC y multiplicador, y si alguno ya está en el track no se vuelven a colocar. Cada Hermano recibe su propio color. | `src/pages/InitTracker.jsx`, `src/i18n/es.json`, `src/i18n/en.json` |
| **Mazo de ataque compartido** | Ambos Hermanos mantienen sincronizados el mazo, el origen y el descarte, de modo que robar, barajar o descartar desde cualquiera de las dos fichas actualiza a los dos. Las cartas colocadas en la mitad superior pertenecen a Lorennor y las de la inferior a Uldannor; el `sourceEnemyUUID` de cada carta se asigna según `runePosition`, para que las consecuencias y efectos recaigan en el Hermano correcto. | `src/utils/commanderDeck.js`, `src/pages/InitTracker.jsx` |
| **Hilo de Vida Compartido automático** | Al invocar a los Hermanos se activa el Hilo de Vida Compartido y ambos UUID se añaden a la marca. Si la mecánica ya estaba activa, se suman a los marcados existentes en lugar de sustituirlos. | `src/pages/InitTracker.jsx` |
| **Pruebas y manual** | 1 prueba unitaria nueva para el mazo compartido y 3 E2E nuevas para invocación conjunta, sincronización al robar e incorporación a un Hilo ya activo; se actualiza la prueba existente de comandantes nuevos. README, tutoriales ES/EN y registro de cambios actualizados. | `src/utils/commanderDeck.test.js`, `tests/e2e/hermanos-lorennor-uldannor.spec.js`, `tests/e2e/enemigos-nuevos.spec.js`, `README.md`, `docs/TUTORIAL.md`, `docs/TUTORIAL.en.md`, `src/data/changelog.js` |

```text
Unit       400 tests
E2E        322 tests
```

## Iteración 489 — Inmunidades efectivas en el track

| Cambio | Detalle | Archivos |
|---|---|---|
| **Inmunidades derivadas de cartas PASIVA** | La tarjeta del track consume las inmunidades efectivas del enemigo, de modo que las ganadas por cartas de ataque con capacidad PASIVA (por ejemplo, la inmunidad a Quemadura de Infierno) se muestran igual que en la ficha ampliada. Se aplica también al banner del jefe y se deduplican las inmunidades. | `src/components/track/TrackSlot.jsx`, `src/components/track/BossBanner.jsx`, `src/pages/InitTracker.jsx` |
| **Pruebas y manual** | Nueva prueba E2E que verifica la inmunidad a Quemadura en la tarjeta del track a partir de una carta de ataque PASIVA. README y tutoriales ES/EN actualizados; el registro de cambios incorpora la corrección. | `tests/e2e/estados.spec.js`, `README.md`, `docs/TUTORIAL.md`, `docs/TUTORIAL.en.md`, `src/data/changelog.js` |

```text
Unit       400 tests
E2E        323 tests
```

## Iteración 490 — Volteo de runas de capítulo, filtros de escenas y anillos del track

| Cambio | Detalle | Archivos |
|---|---|---|
| **Cartas de runa de escenas** | Un helper común reúne las cartas de runa de todas las fuentes (`RUNAS`, `RUNAS_F`, `RUNAS_DESPERTAR`, `RUNAS_APOCALIPSIS` y las cartas de escena) y reconoce el alias entre `runa_base_oscuridad_caza` y `runa2`. Así el volteo manual, el de escenas, el de fin de turno y el automático pueden encontrar la cara opuesta aunque el capítulo empiece en cara A; el volteo automático de turno no incluye las runas de Apocalipsis sin `flipAtTurnEnd` (como Corriente u Ola Devoradora), que no giran. | `src/utils/runeCards.js`, `src/pages/InitTracker.jsx`, `src/components/track/RuneCard.jsx` |
| **Enemigos aleatorios y filtros** | El menú de Eventos transmite al activar una escena las expansiones y los comportamientos seleccionados en el pool aleatorio. En los capítulos, esos filtros se aplican solo a los grupos aleatorios y no a los enemigos fijos de la escena. | `src/components/TopMenu.jsx`, `src/pages/InitTracker.jsx` |
| **Historial por color** | Los enemigos invocados desde una escena reciben ahora un número independiente por color e inicial (N1, G1) en lugar de compartir un contador global. | `src/pages/InitTracker.jsx` |
| **Anillos en la vista ampliada** | El track y la ficha resuelven el color del anillo con la misma utilidad, que acepta los catálogos pequeño y grande para partidas guardadas. La ficha ampliada pinta el anillo en el retrato y el control muestra el color y su nombre aunque provenga del catálogo pequeño. | `src/utils/enemyRings.js`, `src/components/track/EnemyCard.jsx`, `src/components/track/TrackSlot.jsx`, `src/components/ModalEnemyCard.jsx`, `src/components/EnemyRingControl.jsx` |
| **Pruebas y manual** | 6 pruebas unitarias nuevas para cartas de runa y 5 E2E nuevas (volteo manual, volteo al terminar el turno, filtros de expansiones, numeración por color y anillo coincidente en track y ficha), además de expectativas actualizadas del historial. README actualizado. | `src/utils/runeCards.test.js`, `tests/e2e/escenas-runas-filtros.spec.js`, `tests/e2e/escenas-nuevas.spec.js`, `tests/e2e/anillos-grandes.spec.js`, `README.md` |

```text
Unit       406 tests
E2E        328 tests
```

## Iteración 491 — Contraste de la ficha, tarjetas del track y filtros persistentes

| Cambio | Detalle | Archivos |
|---|---|---|
| **Ficha ampliada legible** | La ficha del enemigo pasa a fondo oscuro con paneles de estadísticas, inmunidades y estados en tonos slate; los textos e iconos pasan a colores claros y el chip de categoría elige texto oscuro o claro según el fondo de facción. Los enemigos de facción clara ya no dejan textos negros sobre el fondo oscuro ni fondos claros sobre el modal. | `src/components/ModalEnemyCard.jsx`, `src/components/track/enemyVisuals.js` |
| **Tarjetas del track** | Se mantiene la etiqueta textual de comportamiento debajo del nombre, ahora con tipografía sans sencilla, sin cursiva y más pequeña que el nombre. El nombre de los enemigos blancos conserva su color blanco original. La barra de vida pasa a `h-4` y el número usa sans-serif, seminegrita, cifras tabulares y un tamaño mayor (0.8rem). | `src/components/track/EnemyCard.jsx`, `src/components/track/enemyVisuals.js` |
| **Filtros aleatorios persistentes** | El panel de «Expansiones incluidas» y el de versiones se filtran por los enemigos y comportamientos de la partida; el pool aleatorio queda limitado a los enemigos configurados. Las selecciones se guardan en `randomEnemyFilters` (fuera del estado de partida) y se cruzan con lo permitido al cargar y al cambiar la configuración. | `src/utils/randomEnemyFilters.js`, `src/components/TopMenu.jsx` |
| **Pruebas y manual** | 8 pruebas unitarias nuevas para filtros persistentes y 3 E2E nuevas (persistencia del panel y dos de la tarjeta/ficha), además de actualizar semillas y expectativas del selector aleatorio. Registro de cambios actualizado; recuentos del README actualizados. | `src/utils/randomEnemyFilters.test.js`, `tests/e2e/aleatorios-filtros.spec.js`, `tests/e2e/mejoras-interfaz.spec.js`, `tests/e2e/escenas-runas-filtros.spec.js`, `src/data/changelog.js`, `README.md` |

```text
Unit       414 tests
E2E        331 tests
```

## Iteración 492 — Nombre y anillo de los enemigos invocados en el historial

| Cambio | Detalle | Archivos |
|---|---|---|
| **Historial de escenas** | Las invocaciones de enemigos desde capítulos y escenas muestran ahora el nombre localizado del enemigo en un chip con el color de fondo de su anillo, seguido de su categoría, en lugar del texto «orden N». Se conserva la insignia de orden por color (N1, G1). El registro guarda el nombre, la categoría y el anillo en metadatos `summon` para poder renderizarlos y buscarlos. | `src/pages/InitTracker.jsx`, `src/components/track/HistoryPanel.jsx`, `src/utils/enemyRings.js` |
| **Chip de anillo** | `getEnemyRingChipClass` define las clases de fondo, borde y texto de los 12 anillos, con contraste oscuro o claro según el color; si un anillo no existe se usa el estilo de facción anterior. | `src/utils/enemyRings.js` |
| **Pruebas y registro** | 3 pruebas unitarias nuevas para los anillos y la nueva expectativa E2E del historial de una escena; registro de cambios y recuentos actualizados. | `src/utils/enemyRings.test.js`, `tests/e2e/escenas-runas-filtros.spec.js`, `src/data/changelog.js`, `README.md` |

```text
Unit       417 tests
E2E        332 tests
```

## Iteración 493 — Renombres del Jinete del Hambre y cartas de runa en inglés

| Cambio | Detalle | Archivos |
|---|---|---|
| **Jefe del Hambre** | El `famine_horsemen` pasa a llamarse «Jinete del Hambre - Herido» en español y «Famine Horsemen - Injured» en inglés, incluido el `nombre` base del catálogo, las traducciones del selector de jefe y las pruebas relacionadas. | `src/data/enemies.js`, `src/i18n/es.json`, `src/i18n/en.json`, `src/data/enemiesApocalypse.test.js`, `tests/e2e/jefes-jinetes.spec.js`, `tests/e2e/jinete-hambre.spec.js` |
| **Runas de Apocalipsis en inglés** | Se actualizan los nombres ingleses de las cinco cartas en `nameEn` y en el diccionario `scenarioCard`: Caída del Dominio → Fell Dominance; Guarida del Hambre → Famine's Den; Guarida de la Guerrera → Warrior’s Den; Ola Devoradora → Consuming Tide; Corriente → Flowing. También se actualizan el título de consecuencias de la Guarida de la Guerrera, la descripción del capítulo 9 y la guía en inglés. | `src/data/runasApocalipsis.js`, `src/i18n/en.json`, `src/pages/InitTracker.jsx`, `docs/TUTORIAL.en.md` |
| **Pruebas y manual** | Nueva prueba unitaria para los nombres ingleses de las runas y expectativas actualizadas de los jinetes; README y registro de cambios actualizados. | `src/data/runasApocalipsis.test.js`, `src/data/enemiesApocalypse.test.js`, `src/data/changelog.js`, `README.md` |

```text
Unit       418 tests
E2E        332 tests
```

## Iteración 494 — Bonificación de Guarida del Hambre en las cartas del Jinete

| Cambio | Detalle | Archivos |
|---|---|---|
| **Bonificación de daño** | El contador `hungerDamageBonus` de la cara B de Guarida del Hambre se suma al valor de X de las cartas de ataque del Jinete del Hambre en el track y en su ficha ampliada; Matar de Hambre (`boss_45`) queda exenta. El valor X ahora distingue el contador de runas base y la bonificación del Hambre. | `src/utils/famineHorseman.js`, `src/components/CommanderCardModal.jsx` |
| **Icono informativo** | Las cartas afectadas muestran una insignia con icono y bonificador (+N), con texto de ayuda en la tarjeta del track y en la ficha ampliada. | `src/components/CommanderCard.jsx`, `src/components/CommanderCardModal.jsx`, `src/i18n/es.json`, `src/i18n/en.json` |
| **Persistencia del jefe** | Se conserva `idJefe` al compactar enemigos para guardar la partida y se reconstruye desde el catálogo en partidas guardadas sin ese campo; sin él se perdían el fondo del Jinete del Hambre y su contexto tras recargar. | `src/utils/enemySanitize.js`, `src/context/InitEnemiesContext.jsx` |
| **Pruebas y registro** | Tres pruebas unitarias nuevas (dos de bonificación y una de recuperación de `idJefe`), una aserción de persistencia y una E2E de la bonificación con y sin Matar de Hambre; README, tutoriales, registro de cambios y arquitectura actualizados. | `src/utils/famineHorseman.test.js`, `src/utils/enemySanitize.test.js`, `tests/e2e/jinete-hambre.spec.js`, `src/data/changelog.js`, `README.md`, `docs/TUTORIAL.en.md` |

```text
Unit       421 tests
E2E        333 tests
```

## Iteración 495 — Acto 3: Hambre

| Cambio | Detalle | Archivos |
|---|---|---|
| **Escenas del Acto 3** | Se añaden los capítulos 10 (Sorpresa Arruinada), 11 (La Fortaleza Hambrienta) y 12 (La Liberación de Rionegro), con las escenas 10B (Una Sorpresa Arruinada), 11B (El Ascenso Final), 12B (Un Giro de los Acontecimientos), 12C (Tragarse el Orgullo) y 12D (Los Últimos en Pie). El capítulo 10 activa Monstruos Distraídos en Distraído y coloca Oscuridad de Caza con 6 runas por color; los capítulos 11 y 12 son secuenciales y añaden Ola Devoradora y Guarida del Hambre, respectivamente, con el Jinete del Hambre - Encuentro Final y sus fichas de generación. | `src/data/scenes.js`, `src/i18n/es.json`, `src/i18n/en.json` |
| **Cutscenes y estados** | La cutscene 10B pasa Monstruos Distraídos a Alerta, permite retirar enemigos y Nodos de Oscuridad activos y añade al Jinete del Hambre - Herido conservando el medidor. La 11B retira cartas, incursión, mecánicas y enemigos, invoca a los Hermanos Uldannor y Lorennor y comprueba «Fantasmas de Vidas Pasadas». La 12B aplica 15 de daño por Héroe y HEMORRAGIA 4 permanente; la 12C anota «Tragarse el Orgullo»; la 12D aplica 30 de daño por Héroe. | `src/pages/InitTracker.jsx`, `src/i18n/es.json`, `src/i18n/en.json` |
| **Soporte de reglas** | La retirada de Nodos elimina el nodo del tablero aunque quede sin fichas; al añadir enemigos desde las cutscenes se conserva el medidor y se evita reiniciar el turno; la invocación conjunta espera al modal de PC; el motor de estados respeta el indicador `permanent` para no retirar HEMORRAGIA permanente; al avanzar de la cutscene 10B se busca el Héroe colocado según rol, posición y lado para no saltar a un hueco vacío. | `src/context/GameContext.jsx`, `src/pages/InitTracker.jsx`, `src/utils/statusEngine.js` |
| **Pruebas y manual** | Cinco pruebas unitarias nuevas para el Acto 3 y la permanencia de estados, y cinco E2E nuevas para el grupo, los capítulos 10, 11 y 12 y sus cutscenes. README, tutoriales ES/EN, registro de cambios y esta revisión actualizados. | `src/data/scenes.test.js`, `src/utils/statusEngine.test.js`, `tests/e2e/escenas-acto3.spec.js`, `README.md`, `docs/TUTORIAL.md`, `docs/TUTORIAL.en.md`, `src/data/changelog.js` |

```text
Unit       426 tests
E2E        338 tests
```

## Iteración 496 — Iconos y contadores para enemigos fijos en el historial

| Cambio | Detalle | Archivos |
|---|---|---|
| **Iconos y contadores** | Las invocaciones de enemigos fijos desde escenas muestran en el historial un icono por tipo de enemigo seguido de su contador, con un color distintivo para cada tipo; las invocaciones aleatorias conservan la insignia por color y el nombre. | `src/pages/InitTracker.jsx`, `src/components/track/HistoryPanel.jsx` |
| **Metadatos del historial** | `spawnSceneEnemies` cuenta por tipo las invocaciones fijas y guarda `summon.fixed`, `summon.enemyId` y `summon.count` en el evento; para estos enemigos no se genera insignia por color. El contador se reinicia en cada activación de escena. | `src/pages/InitTracker.jsx` |
| **Iconografía y color** | `fixedEnemyVisuals` asigna un icono y un tono propio a cada uno de los tipos fijos conocidos y usa un icono genérico con color estable derivado del identificador para los tipos sin icono específico. El componente `FixedEnemySummonBadge` renderiza icono y contador con nombre accesible. | `src/utils/fixedEnemyVisuals.js`, `src/components/track/FixedEnemySummonBadge.jsx` |
| **Pruebas y manual** | Dos pruebas unitarias nuevas sobre colores únicos y fallback; actualizadas las expectativas E2E de los capítulos 3 y 4; actualizados el registro de cambios y los tutoriales ES/EN. | `src/utils/fixedEnemyVisuals.test.js`, `tests/e2e/escenas-nuevas.spec.js`, `src/data/changelog.js`, `docs/TUTORIAL.md`, `docs/TUTORIAL.en.md` |

```text
Unit       428 tests
E2E        338 tests
```

## Iteración 497 — Historial fijo, menú superior móvil y Ventaja del Jinete

| Cambio | Detalle | Archivos |
|---|---|---|
| **Historial de invocaciones fijas** | Las invocaciones fijas añaden al icono y su contador el nombre del enemigo sobre el color de fondo de su anillo, conservando la insignia de color; las invocaciones aleatorias no cambian. | `src/components/track/HistoryPanel.jsx` |
| **Ventaja del Jinete** | La pregunta sobre el estado «Ventaja» solo se plantea al activar la escena 10B, que añade al Jinete del Hambre - Herido; las demás invocaciones del Jinete solo inicializan su estado especial. | `src/pages/InitTracker.jsx` |
| **Barra superior en móvil** | Los botones de menús se desplazan horizontalmente en pantallas estrechas dentro de su propio contenedor, sin solaparse con el botón del menú de juego. | `src/components/TopMenu.jsx`, `src/index.css` |
| **Pruebas y manual** | Tres E2E nuevas de la barra superior a 320, 360 y 390 px; actualizadas las E2E de historial fijo y de Ventaja; actualizados el registro de cambios, el README y los tutoriales ES/EN. | `tests/e2e/menu-superior-movil.spec.js`, `tests/e2e/escenas-nuevas.spec.js`, `tests/e2e/escenas-acto3.spec.js`, `tests/e2e/jinete-hambre.spec.js`, `src/data/changelog.js`, `README.md`, `docs/TUTORIAL.md`, `docs/TUTORIAL.en.md` |

```text
Unit       428 tests
E2E        341 tests
```

## Iteración 498 — Panel de maniobras evasivas en todas las variantes del Jinete

| Cambio | Detalle | Archivos |
|---|---|---|
| **Panel de maniobras evasivas** | El panel se muestra siempre que haya cualquier variante del Jinete del Hambre en juego, sin depender de que el grupo tenga anotado el estado compartido «Ventaja»; la pregunta sobre Ventaja sigue apareciendo solo al activar la escena 10B. | `src/components/track/FamineHorsemanPanel.jsx` |
| **Pruebas y manual** | Tres E2E nuevas que comprueban el panel con las variantes Herido, Encuentro Final y Revancha sin Ventaja anotada; actualizados el registro de cambios, el README y los tutoriales ES/EN. | `tests/e2e/jinete-hambre.spec.js`, `src/data/changelog.js`, `README.md`, `docs/TUTORIAL.md`, `docs/TUTORIAL.en.md` |

```text
Unit       428 tests
E2E        344 tests
```

## Iteración 499 — Insignia de los enemigos fijos en el historial y texto blanco en las cartas del track

| Cambio | Detalle | Archivos |
|---|---|---|
| **Insignia de los fijos** | Las invocaciones fijas del historial recuperan la insignia por color (N1, G1, G2) junto al icono de tipo, el contador y el nombre sobre el color del anillo; las aleatorias no cambian. | `src/pages/InitTracker.jsx`, `src/components/track/HistoryPanel.jsx` |
| **Texto de las cartas del track** | El interior de todas las cartas de enemigo usa texto blanco, incluidos los enemigos de escenario, comandantes, esbirros y blancos, con sombra oscura para conservar la lectura sobre fondos claros. | `src/components/track/EnemyCard.jsx`, `src/index.css` |
| **Pruebas y manual** | Actualizadas las E2E de los capítulos 3 y 4 (insignias de fijos) y añadida una E2E de color de texto para escenario, comandante, esbirro y blanco; actualizados el registro de cambios y los tutoriales ES/EN. | `tests/e2e/escenas-nuevas.spec.js`, `tests/e2e/texto-cartas-track.spec.js`, `src/data/changelog.js`, `docs/TUTORIAL.md`, `docs/TUTORIAL.en.md` |

```text
Unit       428 tests
E2E        345 tests
```

## Iteración 500 — Turnos adicionales en el carrusel y botón Añadir Activación

| Cambio | Detalle | Archivos |
|---|---|---|
| **Añadir Activación** | El pie de la ficha ampliada del enemigo incorpora un botón centrado que encola una activación adicional de esa entidad sin cerrar el modal; su texto de ayuda explica que funciona como las activaciones de la carta Aceleración y respeta el orden de pulsación. | `src/components/ModalEnemyCard.jsx`, `src/pages/InitTracker.jsx`, `src/i18n/es.json`, `src/i18n/en.json` |
| **Carrusel de turnos** | El selector de turnos visibles permite mostrar entre 3 y 8 tarjetas (anterior, actual y futuras); el carrusel se amplía automáticamente con los turnos adicionales en cola, que se etiquetan como Adicional y se insertan antes de los turnos normales. | `src/components/track/TurnCarousel.jsx`, `src/pages/InitTracker.jsx`, `src/utils/turnOrder.js` |
| **Cola de turnos** | `addExtraTurn` sigue siendo la única fuente de turnos adicionales; `findUpcomingActiveEntities` extiende la previsualización normal sin cambiar el avance real de turnos. | `src/utils/turnOrder.js`, `src/pages/InitTracker.jsx` |
| **Pruebas y manual** | Dos pruebas unitarias nuevas (430 en total) y tres E2E nuevas (348 en total); actualizados el registro de cambios, el README y los tutoriales ES/EN. | `src/utils/turnOrder.test.js`, `tests/e2e/turnos-adicionales.spec.js`, `src/data/changelog.js`, `README.md`, `docs/TUTORIAL.md`, `docs/TUTORIAL.en.md` |

```text
Unit       430 tests
E2E        348 tests
```

## Iteración 501 — Maniobras evasivas solo con el Jinete del Hambre - Herido e insignia sin letra para enemigos fijos

| Cambio | Detalle | Archivos |
|---|---|---|
| **Panel de maniobras evasivas** | El panel se muestra únicamente cuando en el track está el Jinete del Hambre - Herido (`famine_horsemen`), aunque no conste el estado Ventaja; las variantes Encuentro Final y La Revancha no lo muestran. | `src/utils/famineHorseman.js`, `src/components/track/FamineHorsemanPanel.jsx` |
| **Insignia de enemigos fijos** | La insignia de color de las invocaciones fijas del historial muestra solo su número, sin la letra inicial del color (por ejemplo, 1 o 2 en lugar de N1 o G1); las invocaciones aleatorias mantienen la letra. | `src/pages/InitTracker.jsx` |
| **Pruebas y manual** | Nueva prueba unitaria para la detección del Jinete Herido; actualizadas las E2E del panel (solo visible con Herido, oculto con Encuentro Final y La Revancha) y las de insignias de los capítulos 3 y 4; actualizados el registro de cambios, el README y los tutoriales ES/EN. | `src/utils/famineHorseman.test.js`, `tests/e2e/jinete-hambre.spec.js`, `tests/e2e/escenas-nuevas.spec.js`, `src/data/changelog.js`, `README.md`, `docs/TUTORIAL.md`, `docs/TUTORIAL.en.md` |

```text
Unit       431 tests
E2E        348 tests
```

## Iteración 502 — El primer turno adicional de un monstruo permanece como turno actual

| Cambio | Detalle | Archivos |
|---|---|---|
| **Turno adicional persistente** | El cursor de turnos distingue cuándo un turno adicional está en curso: mientras dura, el efecto del orden normal no reimpone la entidad del turno base. El estado se guarda en las instantáneas de deshacer y se limpia al reanudar la iniciativa, tras el Cañón o al reiniciar la partida. | `src/hooks/useTurnCursor.js`, `src/pages/InitTracker.jsx` |
| **Pruebas y manual** | Nueva E2E del primer turno adicional (permanece tras resolver los efectos de inicio y luego continúa la iniciativa normal); actualizados el registro de cambios y el README. | `tests/e2e/turnos-adicionales.spec.js`, `src/data/changelog.js`, `README.md` |

```text
Unit       431 tests
E2E        349 tests
```

## Iteración 503 — Capítulos secuenciales de base y Luccanor, halo de sucesión y escenas más claras

| Cambio | Detalle | Archivos |
|---|---|---|
| **Nuevos capítulos secuenciales** | Se marcan `sequential: true` los capítulos 5, 11, 12 y 13 del juego base y el capítulo 2 de La Ruina de Luccanor; el resto queda normal y Apocalipsis conserva sus marcas. | `src/data/scenes.js` |
| **Halo de inicio de sucesión** | Un capítulo no secuencial inmediatamente anterior al inicio de una racha secuencial muestra el sello rojo con halo dorado y un tooltip que indica que el siguiente capítulo inicia la sucesión; los secuenciales intermedios conservan el sello normal. Se añade el helper `getSequentialLeadSceneIds` y la animación respeta `prefers-reduced-motion`. | `src/utils/sceneHierarchy.js`, `src/components/TopMenu.jsx`, `src/index.css`, `src/i18n/es.json`, `src/i18n/en.json` |
| **Escenas del menú** | Las escenas hijas del menú Capítulos usan un fondo translúcido más claro que su capítulo, conservan su comportamiento y quedan marcadas con `data-scene-tone="lighter"`. | `src/components/TopMenu.jsx` |
| **Pruebas y manual** | Tres pruebas unitarias nuevas (434 en total) y dos E2E nuevas (351 en total); actualizados los helpers E2E de escenas base y Luccanor, la prueba de iconos secuenciales de Apocalipsis, el registro de cambios, el README y los tutoriales ES/EN. | `src/utils/sceneHierarchy.test.js`, `src/data/scenes.test.js`, `tests/e2e/escenas-base.spec.js`, `tests/e2e/escenas-luccanor.spec.js`, `tests/e2e/escenas-apocalipsis.spec.js`, `src/data/changelog.js`, `README.md`, `docs/TUTORIAL.md`, `docs/TUTORIAL.en.md` |

```text
Unit       434 tests
E2E        351 tests
```

## Iteración 504 — Los enemigos fijos no llevan insignia ni consumen el contador de los aleatorios

| Cambio | Detalle | Archivos |
|---|---|---|
| **Historial de invocaciones** | Las invocaciones de enemigos fijos muestran icono, contador y nombre sobre el color de su anillo, sin lanzar la insignia de color; el historial oculta además la insignia de entradas fijas antiguas. Las invocaciones aleatorias conservan su insignia (N1, G1) y las invocaciones fijas ya no incrementan ese contador por color. | `src/pages/InitTracker.jsx`, `src/components/track/HistoryPanel.jsx` |
| **Pruebas y manual** | Actualizadas las E2E de los capítulos 3 y 4 y añadida una E2E del capítulo 11 con un gris fijo seguido de un gris aleatorio (`G1`); actualizados el registro de cambios, el README y los tutoriales ES/EN. | `tests/e2e/escenas-nuevas.spec.js`, `tests/e2e/escenas-acto3.spec.js`, `src/data/changelog.js`, `README.md`, `docs/TUTORIAL.md`, `docs/TUTORIAL.en.md` |

```text
Unit       434 tests
E2E        352 tests
```

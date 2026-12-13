import { GiRuneStone, GiBrickWall, GiPortal, GiKey, GiPerson } from 'react-icons/gi';
import { useGame } from '@/context/GameContext';
import { useLanguage } from '@/context/LanguageContext';
import { useExpansions } from '@/context/ExpansionContext';
import { OTROS } from '@/data/estadosAlterados';
import pilaRunasIcon from '@/assets/assets_logo/pila-runas.webp';
import { appNotify } from '@/utils/appDialogs';
import useRompenodo from '@/hooks/useRompenodo';

/**
 * Paneles de escenario: pilas de runas, pila concentrada y control de áreas
 * (barricadas, puntos de aparición, claves de runa y rescate).
 *
 * Extraído de `TopMenu` (H8 3/3): consume los mismos contextos, así que no
 * necesita props.
 */
export default function ScenarioPanels() {
  const { translations } = useLanguage();
  const t = translations?.trackerInit || {};
  const { mainBox, previewOtherBoxes } = useExpansions();
  const showCoreContent = mainBox === 'core' || previewOtherBoxes;
  const { openRompenodo, rompenodoDialog } = useRompenodo();

  const {
    availableTiles,
    showTileToast,
    pilas,
    addNewPila,
    activarPila,
    removeTileFromPila,
    addTileToPilaConcentrada,
    addTileToPila,
    pilasConcentrada,
    addNewPilaConcentrada,
    activarPilaConcentrada,
    codigosPilas,
    handleCodigoChange,
    placeTilesFromPilaConcentradaToTrack,
    placeTilesFromPilaToTrack,
    setSpawnPoints,
    spawnPoints,
    initializeSpawnPoints,
    removeSpawnPoint,
    controlPoints,
    setControlPoints,
    initializeControlPoints,
    removeControlPoint,
    setRuneKeys,
    runeKeys,
    initializeRuneKeys,
    removeRuneKey,
    setRescue,
    rescue,
    initializeRescue,
    removeRescue,
  } = useGame();

  const colorMap = {
    rojo: 'state-btn-remove',
    azul: 'bg-blue-700 hover:bg-blue-600',
    verde: 'state-btn-add',
    naranja: 'bg-orange-700 hover:bg-orange-600',
    gris: 'bg-slate-600 hover:bg-slate-500',
  };

  return (
                <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.35fr)]">
                  {/* Sub-bloque: Pilas del juego base */}
                  {showCoreContent && (
                  <div className={`track-surface-raised min-w-0 p-3 shadow-md ${showCoreContent ? '' : 'xl:col-span-2'}`}>
                    <div className="flex items-center gap-2 mb-2 justify-center">
                      <img src={pilaRunasIcon} alt="" className="h-7 w-7 rounded-full" />
                      <span className="font-semibold text-white">{t.gestionPila}</span>
                    </div>
  
                    <div className="flex flex-col md:flex-row gap-4 justify-center">
                      {/* Sub-bloque: Pila Oscuridad Inquieta */}
                      <div className="track-surface-raised flex-1 p-3 shadow-md">
                        <div className="flex items-center gap-2 mb-2 justify-center">
                          <img src={pilaRunasIcon} alt="" className="h-6 w-6 rounded-full" />
                          <span className="font-semibold text-white">{t.gestionPilas}</span>
                        </div>
          
                        <button
                          disabled={!['rojo', 'azul', 'verde', 'naranja', 'gris'].every(c => availableTiles.some(t => t.runa === c))}
                          onClick={addNewPila}
                          className="mb-2 text-xs bg-purple-700 hover:bg-purple-600 text-white px-3 py-1 rounded disabled:opacity-50"
                        >
                          ➕ {t.addPila}
                        </button>
                    
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 justify-center">
                          {pilas.map(pila => (
                            <div key={pila.id} className="track-surface-raised p-2 text-center text-white">
                              
                              {pila.estado === 'reserva' ? (
                                <>
                                  <div className="font-bold mb-2">{t.pila} 🗃️</div>
                                  <button
                                    className="state-btn-add text-white px-3 py-1 rounded text-xs"
                                    onClick={() => activarPila(pila.id)}
                                  >
                                    ✅ {t.activaPila || 'Activar Pila'}
                                  </button>
                                </>
                              ) : (
                                <>
                                  <div className="font-bold mb-1">
                                    <span>{t.pila} 🗃️</span>
                                    <input
                                      type="text"
                                      maxLength={5}
                                      value={codigosPilas[pila.id] || ''}
                                      onChange={(e) => handleCodigoChange(pila.id, e.target.value)}
                                      className="min-h-11 w-[80px] rounded-lg border border-slate-600 bg-slate-900 px-2 text-center text-xs text-white"
                                      placeholder="ABC12"
                                      title={t.codigoPila}
                                    />
                                  </div>
                                  <div className="text-xs text-slate-300 mb-2">
                                    {t.tamano}: {pila.tiles.length}
                                  </div>
                                  <div className="flex flex-col items-center gap-1">
                                    <button
                                      className="state-btn-add text-white px-3 py-1 rounded text-xs"
                                      onClick={() => {addTileToPila(pila.id);}}
                                    >
                                      {t.addRunaToPila}
                                    </button>
                                    <button
                                      className="state-btn-remove text-white px-3 py-1 rounded text-xs"
                                      onClick={() => {
                                        const tilesRemoved = removeTileFromPila(pila.id);
                                        if (tilesRemoved && tilesRemoved.length > 0) {
                                          tilesRemoved.forEach(tile => showTileToast(tile, 'retira'));
                                        } else {
                                          appNotify(t.emptyPila);
                                        }
                                      }}
                                    >
                                      {t.devolver}
                                    </button>
                                    {/* Botón combate estrecho */}
                                    <button
                                      className="bg-red-900 hover:bg-red-800 text-white px-3 py-1 rounded text-xs relative group"
                                      onClick={() => {
                                        const tiles = placeTilesFromPilaToTrack(pila.id);
                                        if (!tiles || tiles.length === 0) {
                                          appNotify(t.emptyPila);
                                          return;
                                        }
                                      }}
                                    >
                                      {t.combateEstrecho_pila}
                                      {/* Helper */}
                                      <span className="absolute left-1/2 -bottom-6 -translate-x-1/2 bg-black text-white text-[0.65rem] rounded px-2 py-1 opacity-0 group-hover:opacity-100 whitespace-nowrap">
                                        {t.helperCombateEstrecho || "Los Token sobrantes irán al medidor de iniciativa"}
                                      </span>
                                    </button>
                                  </div>
                                </>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                
                      {/* Sub-bloque: Pila Oscuridad Concentrada */}
                      <div className="track-surface-raised flex-1 p-3 shadow-md">
                        <div className="flex items-center gap-2 mb-2 justify-center">
                          <img src={pilaRunasIcon} alt="" className="h-6 w-6 rounded-full" />
                          <span className="font-semibold text-white">{t.gestionPilas2}</span>
                        </div>
                  
                        <button
                          onClick={addNewPilaConcentrada}
                          className="mb-2 text-xs bg-purple-700 hover:bg-purple-600 text-white px-3 py-1 rounded disabled:opacity-50"
                        >
                          ➕ {t.addNodo}
                        </button>
                  
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 justify-center">
                          {pilasConcentrada.map(pila => (
                            <div key={pila.id} className="track-surface-raised p-2 text-center text-white">
                              {pila.estado === 'reserva' ? (
                                <>
                                  <div className="font-bold mb-2">{t.nodo || 'Nodo'} 🗃️</div>
                                  <button
                                    className="state-btn-add text-white px-3 py-1 rounded text-xs"
                                    onClick={() => activarPilaConcentrada(pila.id)}
                                  >
                                    ✅ {t.activaNodo || 'Activar Nodo'}
                                  </button>
                                </>
                              ) : (
                                <>
                                  <div className="font-bold mb-1">
                                    <span>{t.nodo || 'Nodo'} 🗃️</span>
                                    <input
                                      type="text"
                                      maxLength={5}
                                      value={codigosPilas[pila.id] || ''}
                                      onChange={(e) => handleCodigoChange(pila.id, e.target.value)}
                                      className="min-h-11 w-[80px] rounded-lg border border-slate-600 bg-slate-900 px-2 text-center text-xs text-white"
                                      placeholder="ABC12"
                                      title={t.codigoPila}
                                    />
                                  </div>
                                  <div className="text-xs text-slate-300 mb-2">
                                    {t.tamano}: {pila.tiles.length}
                                  </div>
                                  <div className="flex flex-col items-center gap-1">
                                    <button
                                      className="state-btn-add text-white px-3 py-1 rounded text-xs"
                                      onClick={() => {addTileToPilaConcentrada(pila.id);}}
                                    >
                                      {t.addRunaToPila}
                                    </button>
                                    <button
                                      className="state-btn-remove text-white px-3 py-1 rounded text-xs"
                                      onClick={() => openRompenodo('niebla', pila)}
                                    >
                                      {t.rompenodo || 'Rompenodo'}
                                    </button>
                                    {/* Botón combate estrecho */}
                                    <button
                                      className="bg-red-900 hover:bg-red-800 text-white px-3 py-1 rounded text-xs relative group"
                                      onClick={() => {
                                        const tiles = placeTilesFromPilaConcentradaToTrack(pila.id);
                                        if (!tiles || tiles.length === 0) {
                                          appNotify(t.emptyPila);
                                          return;
                                        }
                                      }}
                                    >
                                      {t.retirarNodo || 'Retirar Nodo'}
                                      {/* Helper */}
                                      <span className="absolute left-1/2 -bottom-6 -translate-x-1/2 bg-black text-white text-[0.65rem] rounded px-2 py-1 opacity-0 group-hover:opacity-100 whitespace-nowrap">
                                        {t.helperCombateEstrecho || "Los Token sobrantes irán al medidor de iniciativa"}
                                      </span>
                                    </button>
                                  </div>
                                </>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  )}
                
                  {/* Bloque 2: Control de áreas y puntos de aparición */}
                  {showCoreContent && (
                  <div className="track-surface-raised min-w-0 p-3 shadow-md">
                    <div className="mb-3 flex flex-wrap items-center justify-center gap-2 border-b border-cyan-900/60 pb-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-900/60 text-cyan-200">
                        <GiRuneStone className="text-lg" />
                      </span>
                      <span className="font-semibold">{t.controlAreas}</span>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                      {/* Sub-bloque: Barricadas */}
                      <div className="rounded-xl border border-cyan-800/60 bg-slate-950/55 p-3 shadow-md">
                        <div className="mb-2 flex items-center gap-2">
                          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-amber-900/50 text-amber-200">
                            <GiBrickWall className="text-base" aria-hidden="true" />
                          </span>
                          <span className="font-semibold">{t.barricadas}</span>
                        </div>
                        
                        <div className="flex gap-2 flex-wrap justify-start">
                          <button
                            onClick={() => initializeControlPoints()}
                            className="min-h-8 rounded-lg bg-cyan-700 px-2.5 text-xs font-semibold text-white hover:bg-cyan-600"
                          >
                            ➕ {t.addControlAreas}
                          </button>
                          <button
                            onClick={() => setControlPoints([])}
                            className="min-h-8 rounded-lg border border-red-800/70 bg-red-950/50 px-2.5 text-xs font-semibold text-red-100 hover:bg-red-900/60"
                          >
                            ✕ {t.removeCA}
                          </button>
                        </div>
                      </div>
                
                      {/* Sub-bloque: Puntos de aparición */}
                      <div className="rounded-xl border border-cyan-800/60 bg-slate-950/55 p-3 shadow-md">
                        <div className="mb-2 flex items-center gap-2">
                          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-sky-900/50 text-sky-200">
                            <GiPortal className="text-base" aria-hidden="true" />
                          </span>
                          <span className="font-semibold">{t.spawnPoints}</span>
                        </div>
                  
                        <div className="flex gap-2 flex-wrap justify-start">
                          <button
                            onClick={() => initializeSpawnPoints("runa")}
                            className="min-h-8 rounded-lg bg-cyan-700 px-2.5 text-xs font-semibold text-white hover:bg-cyan-600"
                          >
                            ➕ {t.addSpawnPoints} {t.runes}
                          </button>
                          <button
                            onClick={() => initializeSpawnPoints("evento")}
                            className="min-h-8 rounded-lg bg-indigo-700 px-2.5 text-xs font-semibold text-white hover:bg-indigo-600"
                          >
                            ➕ {t.addSpawnPoints} {t.PAevento}
                          </button>
                          <button
                            onClick={() => setSpawnPoints([])}
                            className="min-h-8 rounded-lg border border-red-800/70 bg-red-950/50 px-2.5 text-xs font-semibold text-red-100 hover:bg-red-900/60"
                          >
                            ✕ {t.removeSP}
                          </button>
                        </div>  
                      </div>
  
                      {/* Sub-bloque: LLaves Rúnicas */}
                      <div className="rounded-xl border border-cyan-800/60 bg-slate-950/55 p-3 shadow-md">
                        <div className="mb-2 flex items-center gap-2">
                          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-yellow-900/50 text-yellow-200">
                            <GiKey className="text-base" aria-hidden="true" />
                          </span>
                          <span className="font-semibold">{t.runeKey}</span>
                        </div>
                  
                        <div className="flex gap-2 flex-wrap justify-start">
                          <button
                            onClick={() => initializeRuneKeys()}
                            className="min-h-8 rounded-lg bg-cyan-700 px-2.5 text-xs font-semibold text-white hover:bg-cyan-600"
                          >
                            ➕ {t.addRuneKeys}
                          </button>
                          <button
                            onClick={() => setRuneKeys([])}
                            className="min-h-8 rounded-lg border border-red-800/70 bg-red-950/50 px-2.5 text-xs font-semibold text-red-100 hover:bg-red-900/60"
                          >
                            ✕ {t.removeRK}
                          </button>
                        </div>  
                      </div>
  
                      {/* Sub-bloque: Rescate de Aldeanos */}
                      <div className="rounded-xl border border-cyan-800/60 bg-slate-950/55 p-3 shadow-md">
                        <div className="mb-2 flex items-center gap-2">
                          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-900/50 text-emerald-200">
                            <GiPerson className="text-base" aria-hidden="true" />
                          </span>
                          <span className="font-semibold">{t.rescue}</span>
                        </div>
                  
                        <div className="flex gap-2 flex-wrap justify-start">
                          <button
                            onClick={() => initializeRescue()}
                            className="min-h-8 rounded-lg bg-cyan-700 px-2.5 text-xs font-semibold text-white hover:bg-cyan-600"
                          >
                            ➕ {t.addRescue}
                          </button>
                          <button
                            onClick={() => setRescue([])}
                            className="min-h-8 rounded-lg border border-red-800/70 bg-red-950/50 px-2.5 text-xs font-semibold text-red-100 hover:bg-red-900/60"
                          >
                            ✕ {t.removeRV}
                          </button>
                        </div>  
                      </div>
  
                      {/* Sub-bloque: mostrar botones */}
                      {(controlPoints.length > 0 || spawnPoints.length > 0 || runeKeys.length > 0 || rescue.length > 0) && (
                      <div className="rounded-xl border border-cyan-900/60 bg-slate-950/40 p-3 shadow-md sm:col-span-2 xl:col-span-4">
                      <div className="flex items-center gap-2 mb-2 justify-center flex-wrap">
                        {controlPoints.length > 0 && (
                          <div className="track-surface-raised mt-3 p-2">
                            <div className="text-xs text-yellow-300 mb-2">{t.activeBarricade}</div>
                            <div className="flex gap-2 flex-wrap justify-center">
                              {controlPoints.map(point => (
                                <div
                                  key={point.uuid}
                                  className={`px-3 py-1 rounded text-white ${colorMap[point.runa]} flex items-center gap-2`}
                                >
                                  <span>{t.colores[point.runa]}</span>
                                  <button
                                    onClick={() => removeControlPoint(point.uuid)}
                                    className="bg-red-600 hover:bg-red-500 rounded-full w-5 h-5 flex items-center justify-center text-xs"
                                  >
                                    ✕
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        {spawnPoints.length > 0 && (
                          <div className="track-surface-raised mt-3 p-2">
                            <div className="text-xs text-yellow-300 mb-2">{t.activeSpawnPoints}</div>
                            <div className="flex gap-2 flex-wrap justify-center">
                              {spawnPoints.map(point => {
                                if (point.runa === "evento") {
                                  // Buscar en OTROS la imagen
                                  const evento = OTROS.find(o => o.id === "evento");
                                  return (
                                    <div
                                      key={point.uuid}
                                      className="flex items-center gap-2 rounded-lg bg-slate-800 px-3 py-1 text-white"
                                    >
                                      {evento?.imagen && (
                                        <img 
                                          src={evento.imagen}
                                          alt=""
                                          className="h-6 w-6 object-contain" loading="lazy" decoding="async" />
                                      )}
                                      <span>{t.evento || 'Evento'}</span>
                                      <button
                                        onClick={() => removeSpawnPoint(point.uuid)}
                                        className="bg-red-600 hover:bg-red-500 rounded-full w-5 h-5 flex items-center justify-center text-xs"
                                      >
                                        ✕
                                      </button>
                                    </div>
                                  );
                                }
                        
                                // 🔹 Render normal para runas
                                return (
                                  <div
                                    key={point.uuid}
                                    className={`px-3 py-1 rounded text-white ${colorMap[point.runa]} flex items-center gap-2`}
                                  >
                                    <span>{t.colores[point.runa]}</span>
                                    <button
                                      onClick={() => removeSpawnPoint(point.uuid)}
                                      className="bg-red-600 hover:bg-red-500 rounded-full w-5 h-5 flex items-center justify-center text-xs"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
  
                        {runeKeys.length > 0 && (
                          <div className="track-surface-raised mt-3 p-2">
                            <div className="text-xs text-yellow-300 mb-2">{t.activeRuneKeys}</div>
                            <div className="flex gap-2 flex-wrap justify-center">
                              {runeKeys.map(point => (
                                <div
                                  key={point.uuid}
                                  className={`px-3 py-1 rounded text-white ${colorMap[point.runa]} flex items-center gap-2`}
                                >
                                  <span>{t.colores[point.runa]}</span>
                                  <button
                                    onClick={() => removeRuneKey(point.uuid)}
                                    className="bg-red-600 hover:bg-red-500 rounded-full w-5 h-5 flex items-center justify-center text-xs"
                                  >
                                    ✕
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        {rescue.length > 0 && (
                          <div className="track-surface-raised mt-3 p-2">
                            <div className="text-xs text-yellow-300 mb-2">{t.activeRescue}</div>
                            <div className="flex gap-2 flex-wrap justify-center">
                              {rescue.map(point => (
                                <div
                                  key={point.uuid}
                                  className={`px-3 py-1 rounded text-white ${colorMap[point.runa]} flex items-center gap-2`}
                                >
                                  <span>{t.colores[point.runa]}</span>
                                  <button
                                    onClick={() => removeRescue(point.uuid)}
                                    className="bg-red-600 hover:bg-red-500 rounded-full w-5 h-5 flex items-center justify-center text-xs"
                                  >
                                    ✕
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                      </div>
                      )}
                      
                    </div>
  
                  </div>
                  )}
                {/* FIN BLOQUE */}
                {rompenodoDialog}
                </div>
  );
}

import { useEffect, useId, useState } from 'react';
import { useGame } from '@/context/GameContext';
import { useInitEnemies } from '@/context/InitEnemiesContext';
import { useLanguage } from '@/context/LanguageContext';
import { useTracker } from '@/context/TrackerContext';

export default function PlagueNodeActions({ sourceEnemyUUID, mode = 'both' }) {
  const { translations } = useLanguage();
  const ta = translations.cartas_ataque || {};
  const ti = translations.trackerInit || {};
  const {
    nodosOscuridad,
    addNewNodoOscuridad,
    placeTilesFromNodoOscuridadToTrack,
    unlinkNodoOscuridad,
  } = useGame();
  const { setPlacedEnemies } = useInitEnemies();
  const { trackerData } = useTracker();
  const activeNodes = nodosOscuridad.filter((node) => node.estado === 'activa');
  const [selectedNodeId, setSelectedNodeId] = useState(activeNodes[0]?.id || '');
  const numHeroes = Math.min(trackerData.heroes.length, 5);
  const selectId = useId();

  useEffect(() => {
    const active = nodosOscuridad.filter((node) => node.estado === 'activa');
    if (!active.some((node) => node.id === selectedNodeId)) {
      setSelectedNodeId(active[0]?.id || '');
    }
  }, [nodosOscuridad, selectedNodeId]);

  const selectedNode = activeNodes.find((node) => node.id === selectedNodeId);
  const healing = numHeroes * (selectedNode?.tiles.length || 0);
  const showLink = mode !== 'absorb';
  const showAbsorb = mode !== 'link';

  const linkNode = () => {
    const node = addNewNodoOscuridad({ activate: true });
    if (node) setSelectedNodeId(node.id);
  };

  const healFromTiles = (tiles) => {
    const amount = numHeroes * tiles.length;
    setPlacedEnemies((prev) => prev.map((entry) => {
      if (entry.enemy.uuid !== sourceEnemyUUID) return entry;
      const max = entry.enemy.vidaMax ?? entry.enemy.vida ?? 0;
      return {
        ...entry,
        enemy: {
          ...entry.enemy,
          vida: Math.min(max, (entry.enemy.vida || 0) + amount),
        },
      };
    }));
  };

  const absorbNode = () => {
    if (!selectedNodeId) return;
    const tiles = placeTilesFromNodoOscuridadToTrack(selectedNodeId);
    if (!tiles.length) return;
    healFromTiles(tiles);
    setSelectedNodeId('');
  };

  const unlinkNode = () => {
    if (!selectedNodeId) return;
    const tiles = unlinkNodoOscuridad(selectedNodeId);
    if (!tiles.length) return;
    healFromTiles(tiles);
    setSelectedNodeId('');
  };

  const nodeLabel = (node, index) => (
    (ti.nodoNumero || 'Nodo {n}').replace('{n}', String(node.numPila ?? index + 1))
  );

  return (
    <div
      data-testid="plague-node-actions"
      className="mt-1.5 rounded-lg border border-emerald-700/60 bg-emerald-950/40 p-2 text-[0.66rem] text-emerald-100"
    >
      <p className="font-bold uppercase tracking-wide">
        {showAbsorb && !showLink
          ? (ta.plagueAbsorbTitle || 'Absorber Nodo')
          : (ta.plagueNodeTitle || 'Enlazar / Desenlazar Nodo')}
      </p>
      {activeNodes.length > 0 ? (
        <div className="mt-1">
          <label htmlFor={selectId} className="opacity-80">
            {ta.plagueNodeSelect || 'Nodo activo'}
          </label>
          <select
            id={selectId}
            value={selectedNodeId}
            onChange={(event) => setSelectedNodeId(event.target.value)}
            className="mt-1 min-h-8 w-full rounded border border-emerald-700/60 bg-slate-950 px-2 text-[0.68rem] text-emerald-50"
            data-testid="plague-node-select"
          >
            {activeNodes.map((node, index) => (
              <option key={node.id} value={node.id}>
                {nodeLabel(node, index)} ({node.tiles.length} {ta.plagueNodeRunes || 'runas'})
              </option>
            ))}
          </select>
          <span className="mt-1 block text-emerald-200/80">
            {(ta.plagueNodeHeal || 'Recupera {heal} de vida').replace('{heal}', String(healing))}
          </span>
        </div>
      ) : (
        <p className="mt-1 opacity-80">{ta.plagueNoActiveNodes || 'No hay Nodos de Oscuridad activos.'}</p>
      )}
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {showLink && (
          <button
            type="button"
            data-testid="plague-link-node"
            onClick={linkNode}
            className="rounded border border-emerald-500/60 bg-emerald-800/60 px-2 py-1 font-bold text-emerald-50 hover:bg-emerald-700/60"
          >
            + {ta.plagueLinkNode || 'Enlazar Nodo'}
          </button>
        )}
        {showLink && (
          <button
            type="button"
            data-testid="plague-unlink-node"
            onClick={unlinkNode}
            disabled={!selectedNodeId}
            className="rounded border border-sky-500/60 bg-sky-900/50 px-2 py-1 font-bold text-sky-50 hover:bg-sky-800/60 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {ta.plagueUnlinkNode || 'Desenlazar Nodo'}
          </button>
        )}
        {showAbsorb && (
          <button
            type="button"
            data-testid="plague-absorb-node"
            onClick={absorbNode}
            disabled={!selectedNodeId}
            className="rounded border border-amber-500/60 bg-amber-900/50 px-2 py-1 font-bold text-amber-50 hover:bg-amber-800/60 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {ta.plagueAbsorbNode || 'Absorber Nodo'}
          </button>
        )}
      </div>
    </div>
  );
}

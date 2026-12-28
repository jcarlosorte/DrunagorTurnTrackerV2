/**
 * Agrupa las entradas planas de escenas en la jerarquía Capítulo → Escena.
 * Una escena hija puede declarar `parentId`; si no lo hace y su id termina en
 * una letra (p. ej. `chapter8b`), se asocia al capítulo cuyo id es el mismo
 * sin esa letra (`chapter8`). Las entradas de Apocalipsis como 4A/4B no tienen
 * capítulo padre `4`, por lo que permanecen como capítulos independientes.
 */
export function getSceneParentId(scene, sceneIds) {
  if (!scene) return null;
  if (scene.parentId) return sceneIds.has(scene.parentId) ? scene.parentId : null;
  const id = String(scene.id || '');
  if (!/[a-z]$/.test(id)) return null;
  const candidate = id.slice(0, -1);
  return sceneIds.has(candidate) ? candidate : null;
}

export function buildSceneHierarchy(scenes = []) {
  const sceneIds = new Set(scenes.map((scene) => scene.id));
  const nodes = scenes.map((scene) => ({ scene, children: [] }));
  const byId = new Map(nodes.map((node) => [node.scene.id, node]));
  const roots = [];

  for (const node of nodes) {
    const parentId = getSceneParentId(node.scene, sceneIds);
    if (parentId && parentId !== node.scene.id && byId.has(parentId)) {
      byId.get(parentId).children.push(node.scene);
    } else {
      roots.push(node);
    }
  }

  return roots;
}

/**
 * Devuelve los capítulos no secuenciales que preceden inmediatamente al inicio
 * de una racha de capítulos secuenciales dentro de una misma lista de raíces.
 * Su icono secuencial se muestra con un halo para señalar el inicio de la
 * sucesión; los capítulos que ya forman parte de la racha no se incluyen.
 */
export function getSequentialLeadSceneIds(chapters = []) {
  const leadIds = new Set();

  for (let index = 0; index < chapters.length - 1; index += 1) {
    const current = chapters[index]?.scene;
    const next = chapters[index + 1]?.scene;
    if (current && next?.sequential && !current.sequential) {
      leadIds.add(current.id);
    }
  }

  return leadIds;
}

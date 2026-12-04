/**
 * Selección de la variante de un enemigo en el catálogo.
 *
 * El catálogo repite `id` por categoría y comportamiento, y algunas entradas
 * (apariciones de escenario) no declaran `comportamiento` o no forman parte de
 * la lista configurable de enemigos. Esta función concentra esas reglas para
 * que la invocación manual, por carta o por mecánica use siempre el mismo
 * criterio.
 */

const normalizarComportamiento = (value) => value || 'estandar';

/**
 * Marcas de una aparición de escenario.
 *
 * - `scenario: 'escenario'`: variante que solo usa la preparación/incursión de
 *   un escenario. Es la marca principal y la que consume el selector de
 *   monstruos de escenario.
 * - `scenario: 'comandante'`: variante de comandante que pertenece a un
 *   escenario; sigue siendo una aparición de escenario y no debe sortearse.
 * - `color: 'escenario'`: color visual de la carta (marco/anillo), no un color
 *   jugable. Se usa también en variantes antiguas que no llevan `scenario`.
 * - `tipo: 'especial'`: cartas especiales que no forman parte del catálogo
 *   aleatorio normal.
 *
 * Combinaciones habituales:
 * - `scenario + color:'escenario' + categoria:'escenario'`: monstruo de
 *   escenario puro.
 * - `scenario + color:'esbirro' + categoria:'esbirro'`: esbirro de escenario.
 * - `scenario + color:'comandante' + categoria:'comandante'`: comandante de
 *   escenario.
 * - `color:'escenario' + categoria:'comandante'` sin `scenario`: variante
 *   antigua de comandante de escenario; se excluye por color.
 *
 * Para nuevas entradas, lo recomendable es marcar siempre `scenario` y usar
 * `color:'escenario'` solo como presentación. `categoria:'escenario'` no basta
 * por sí sola: hay esbirros y comandantes de escenario con otras categorías.
 */
export function esEnemigoDeEscenario(entry) {
  if (!entry) return false;
  return Boolean(entry.scenario) || entry.color === 'escenario' || entry.tipo === 'especial';
}

/**
 * @param {Array} catalog lista completa de enemigos
 * @param {object} opciones
 * @param {string} opciones.id identificador del enemigo
 * @param {string} opciones.categoria categoría a colocar
 * @param {string} [opciones.comportamiento] comportamiento pedido
 * @param {string[]} [opciones.enemies] ids configurados en la partida
 * @returns {object|null} variante encontrada
 */
export function findEnemyVariant(catalog, { id, categoria, comportamiento, enemies = [] } = {}) {
  if (!Array.isArray(catalog) || !id) return null;

  const configurados = Array.isArray(enemies) ? enemies : [];

  return catalog.find((entry) => {
    if (!entry || entry.id !== id) return false;
    if (entry.categoria !== categoria) return false;
    // La cara B nunca se coloca: se llega a ella volteando la carta.
    if (entry.cara === 'B') return false;
    // Las apariciones de escenario no están en la lista configurable.
    if (!configurados.includes(entry.id) && !esEnemigoDeEscenario(entry)) return false;
    if (categoria === 'comandante' || categoria === 'jefe' || categoria === 'overlord') return true;
    return normalizarComportamiento(entry.comportamiento) === normalizarComportamiento(comportamiento);
  }) || null;
}
